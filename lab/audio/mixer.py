"""lab/audio — mixer berbasis adegan dengan dua mode (Documentary / Cinematic), ducking otomatis dari VO, dan penjaga kejernihan narasi.
Mengembangkan pola scripts/mix_part2.py + ww2v2-mix.py (cue per kejadian, sidechain dari VO, loudnorm) menjadi modul data-driven; skrip lama tidak diubah.
Pakai: python3 lab/audio/mixer.py lab/audio/scenes/p2_134_190.json OUTDIR [--mux]
Bus: vo, radio, engine, track, weapon, impact, env, music. Tiap bus punya gain per mode; mode berpindah lewat rampa 1,2 dtk.
Keluaran: OUTDIR/mix.wav, OUTDIR/stems/*.wav, OUTDIR/qc.json, (--mux) OUTDIR/prototype.mp4"""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from radio1940 import radio as radio_fx

SR = S.SR
PROF = json.load(open(f"{HERE}/profiles.json"))
# gain bus (dB) per mode. Documentary: narasi di depan, semua lain latar. Cinematic: kendaraan/senjata naik.
MODE_DB = {
    "documentary": {"engine": -8, "track": -10, "weapon": -3, "impact": -4, "env": -12, "music": -10, "radio": -6},
    "cinematic":   {"engine": -5,  "track": -6, "weapon": 0,  "impact": -2,  "env": -12, "music": -9, "radio": -3},
}
# kedalaman ducking saat VO bicara (dB), per mode
DUCK_DB = {
    "documentary": {"engine": -9, "track": -10, "weapon": -9, "impact": -9, "env": -6, "music": -11, "radio": -30},
    "cinematic":   {"engine": -10, "track": -11, "weapon": -10, "impact": -10, "env": -6, "music": -10, "radio": -30},
}
TARGET_MARGIN = {"documentary": 12.0, "cinematic": 10.0}   # VO minimal sekian dB di atas latar pada pita bicara 300–4000 Hz
RADIO_MARGIN = 6.0
BUSES = ["engine", "track", "weapon", "impact", "env", "music"]


def load(path, ss=0.0, dur=None):
    a = ["ffmpeg", "-v", "error", "-ss", str(ss)] + (["-t", str(dur)] if dur else []) + ["-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).copy()


def trim_sil(x, thr_db=-45):
    h = 480; n = len(x) // h
    if n == 0: return x
    db = 10 * np.log10(np.mean(x[:n * h].reshape(n, h) ** 2, 1) + 1e-12); a = np.where(db > db.max() + thr_db)[0]
    return x[max(a[0] - 1, 0) * h:min(a[-1] + 2, n) * h] if len(a) else x


def sample(path, ss=0.0, dur=None, kind="peak", lvl=0.9, loop_to=None):
    """Sampel luar (ElevenLabs, lisensi PENDING). kind=peak: transien dinormalkan ke puncak; kind=rms: suara kontinu ke RMS (dBFS)."""
    x = load(path, ss, dur).astype(np.float64)
    if loop_to and len(x) < loop_to * SR:                    # sambung berulang dengan crossfade 0,5 dtk
        xf = int(0.5 * SR); y = x.copy()
        while len(y) < loop_to * SR:
            r = np.linspace(0, 1, xf); y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + x[:xf] * r, x[xf:]])
        x = y
    if loop_to: x = x[:int(loop_to * SR)]
    if kind == "rms": return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 10 ** (lvl / 20)
    return x / (np.max(np.abs(x)) + 1e-9) * lvl


def muffle(x):
    """Preset gaya 'dum' (opsi, BUKAN klaim sejarah): potong frekuensi atas + lunakkan transien, seolah didengar dari jauh/balik tanah."""
    y = S.lp(x, 700, 4); env = S.lp(np.abs(y), 30, 1) + 1e-4
    return y / np.maximum(env / (env.max() + 1e-9), 0.25) ** 0.3


def pan2(x, p):
    th = (p + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


def place(bus, x, t, T0):
    i = int(round((t - T0) * SR)); n = bus.shape[1]
    if i < 0: x = x[:, -i:]; i = 0
    m = min(x.shape[1], n - i)
    if m > 0: bus[:, i:i + m] += x[:, :m]


def fades(x, fi, fo):
    n = x.shape[-1]; e = np.ones(n)
    a, b = int(fi * SR), int(fo * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if b: e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    return x * e


def env_follow(x, att=0.04, rel=0.45, win=0.03):
    w = int(win * SR); r = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, mode="same"))
    a, b = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = np.zeros_like(r); s = 0.0
    step = 48; out = np.zeros(len(r[::step]))
    for i, v in enumerate(r[::step]):
        c = a ** step if v > s else b ** step; s = c * s + (1 - c) * v; out[i] = s
    return np.interp(np.arange(len(r)), np.arange(len(out)) * step, out)


def speech_band(x):
    return S.bp(x, 300, 4000, 4)


def band_db(x, hop):
    y = speech_band(x); n = len(y) // hop
    return 10 * np.log10(np.mean(y[:n * hop].reshape(n, hop) ** 2, 1) + 1e-12)


def main():
    spec = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(f"{OUT}/stems", exist_ok=True)
    T0, T1 = spec["t0"], spec["t1"]; D = T1 - T0; N = int(D * SR); t = T0 + np.arange(N) / SR
    bus = {k: np.zeros((2, N)) for k in BUSES + ["vo", "radio"]}
    # ---- VO (master Liam Dale, sama dengan produksi: +2 dB) ----
    for v in spec["vo"]:
        a0 = max(v["start"], T0); a1 = min(v["start"] + v["dur"], T1)
        if a1 <= a0: continue
        x = load(v["file"], v["ss"] + (a0 - v["start"]), a1 - a0) * 10 ** (2 / 20)
        x = fades(x, 0.005, 0.06 if a1 < T1 else 0.8); place(bus["vo"], np.stack([x, x]), a0, T0)
    # ---- radio (voice line + efek 1940-an) ----
    for i, r in enumerate(spec.get("radio", [])):
        y = radio_fx(trim_sil(load(r["file"])), r.get("nation", "su"), seed=11 + i, pre=r.get("pre", 0.35), post=r.get("post", 0.45))
        place(bus["radio"], pan2(y, r.get("pan", 0.0)), r["t"], T0)
    # ---- kendaraan: mesin + rantai/roda per kategori/faksi ----
    for k, v in enumerate(spec["vehicles"]):
        cat = dict(PROF["categories"][v["category"]]); cat.update(PROF["faction_overrides"].get(v["faction"], {}).get(v["category"], {}))
        eng, gear = PROF["engines"][cat["engine"]], PROF["running_gear"][cat["gear"]]
        d = v["t1"] - v["t0"]; dist = v["dist"]
        rpm = lambda x, e=eng, d=d: e["rpm_idle"] + (e["rpm_run"] - e["rpm_idle"]) * min(1, x / 1.5) * (0.92 + 0.08 * np.sin(x * 0.7))
        sp = lambda x, s=v["speed_ms"]: s * min(1, x / 2.0)
        sm = v.get("sample", {})
        e0 = sample(sm["engine"], sm.get("engine_ss", 0), kind="rms", lvl=-16, loop_to=d) if "engine" in sm else S.engine(eng, d, rpm, seed=20 + k)
        g0 = sample(sm["track"], sm.get("track_ss", 0), kind="rms", lvl=-20, loop_to=d) if "track" in sm else S.running_gear(gear, d, sp, seed=30 + k)
        e = S.lp(e0, 6000 - 4000 * dist) * 10 ** (-dist * 10 / 20)
        g = S.lp(g0, 7000 - 5000 * dist) * 10 ** (-dist * 14 / 20)
        place(bus["engine"], fades(pan2(e, v["pan"]), 1.5, 1.5), v["t0"], T0)
        place(bus["track"], fades(pan2(g, v["pan"]), 1.5, 1.5), v["t0"], T0)
    for k, f in enumerate(spec["fire"]):
        x = sample(f["sample"], f.get("ss", 0.0), lvl=0.95) if "sample" in f else S.gun(PROF["weapons"][f["weapon"]], seed=40 + k, dist=f["dist"])
        if "sample" in f: x = S.lp(x, 12000 - 8000 * f["dist"])
        if f.get("fx") == "muffled": x = muffle(x); x = x * 0.95 / (np.max(np.abs(x)) + 1e-9)
        x = x * 10 ** (-f["dist"] * 8 / 20)
        place(bus["weapon"], pan2(x, f["pan"]), f["t"], T0)
    for k, f in enumerate(spec["impacts"]):
        place(bus["impact"], pan2(S.explosion(seed=60 + k, dist=f["dist"]) * 10 ** (-f["dist"] * 8 / 20), f["pan"]), f["t"], T0)
    for k, f in enumerate(spec.get("mg", [])):
        place(bus["weapon"], pan2(S.mg_burst(seed=70 + k, dur=f["dur"], dist=f["dist"]) * 0.5, f["pan"]), f["t"], T0)
    for f in spec.get("samples", []):
        x = sample(f["file"], f.get("ss", 0.0), f.get("dur"), lvl=0.9) * 10 ** (f.get("gain_db", 0) / 20)
        if f.get("lp"): x = S.lp(x, f["lp"])
        place(bus[f["bus"]], fades(pan2(x, f.get("pan", 0.0)), f.get("fi", 0.02), f.get("fo", 0.3)), f["t"], T0)
    bus["env"] += np.stack([S.wind(D, 6), S.wind(D, 9)]) * spec["env"]["wind"]
    bus["env"] += pan2(S.battle_far(D, 7), 0.0) * 0.8 * spec["env"]["battle_far"]
    # ---- kurva mode: m(t) 0 = documentary, 1 = cinematic; intensitas per adegan ----
    M = spec["modes"]; mt = np.zeros(N); it = np.zeros(N)
    for i, s in enumerate(M):
        a = int((s["t"] - T0) * SR); b = int((M[i + 1]["t"] - T0) * SR) if i + 1 < len(M) else N
        mt[max(a, 0):b] = 1.0 if s["mode"] == "cinematic" else 0.0; it[max(a, 0):b] = s["intensity"]
    k = int(1.2 * SR); ker = np.ones(k) / k
    mt = np.convolve(np.pad(mt, (k, k), mode="edge"), ker, "same")[k:-k]; it = np.convolve(np.pad(it, (k, k), mode="edge"), ker, "same")[k:-k]
    bus["music"] = S.music(D, intensity_curve=lambda x: float(np.interp(x, np.arange(0, D, 0.1), mt[::int(0.1 * SR)][:len(np.arange(0, D, 0.1))])))
    # ---- gain mode + intensitas ----
    for b in BUSES + ["radio"]:
        gdb = MODE_DB["documentary"][b] * (1 - mt) + MODE_DB["cinematic"][b] * mt + (it - 0.5) * 6 * (b != "radio")
        bus[b] = bus[b] * 10 ** (gdb / 20)
    # ---- ducking dari VO (dan dari radio untuk latar) ----
    vo_m = bus["vo"].mean(0); ev = env_follow(vo_m); pres = np.clip(ev / (np.percentile(ev[ev > 1e-4], 50) if (ev > 1e-4).any() else 1) , 0, 1)
    rd_m = bus["radio"].mean(0); er = env_follow(rd_m); prs_r = np.clip(er / (np.percentile(er[er > 1e-4], 50) if (er > 1e-4).any() else 1), 0, 1)
    for b in BUSES + ["radio"]:
        dd = DUCK_DB["documentary"][b] * (1 - mt) + DUCK_DB["cinematic"][b] * mt
        g = dd * pres + (-8 * prs_r if b in BUSES else 0)
        bus[b] = bus[b] * 10 ** (g / 20)
    # ---- penjaga kejernihan: paksa margin VO vs latar di pita bicara ----
    hop = int(0.05 * SR)
    def guard(fg_m, target, who):
        bed = sum(bus[b] for b in BUSES).mean(0) + (bus["radio"].mean(0) if who == "vo" else 0)
        fdb, bdb = band_db(fg_m, hop), band_db(bed, hop); act = fdb > (fdb.max() - 30)
        need = np.where(act, np.clip(target - (fdb - bdb), 0, 15), 0)
        need = maximum_filter1d(need, size=7)                                          # look-ahead/hold ±150 ms: turun SEBELUM transien
        need = np.clip(signal.filtfilt(*signal.butter(1, 3.0, fs=1 / 0.05), need) * 1.15, 0, 18)
        g = np.interp(np.arange(N), np.arange(len(need)) * hop + hop / 2, need)
        for b in BUSES + (["radio"] if who == "vo" else []): bus[b] = bus[b] * 10 ** (-g / 20)
        return float(need.max())
    tgt = np.interp(np.arange(len(band_db(vo_m, hop))) * hop, np.arange(N), TARGET_MARGIN["documentary"] * (1 - mt) + TARGET_MARGIN["cinematic"] * mt)
    g_vo = guard(vo_m, tgt, "vo"); g_vo = max(g_vo, guard(vo_m, tgt, "vo"))  # dua lintasan
    g_rd = guard(rd_m, RADIO_MARGIN, "radio") if np.abs(rd_m).max() > 0 else 0.0
    # ---- master ----
    mix = sum(bus[b] for b in bus); mix = fades(mix, 0.5, 1.0)
    for b in bus: S_ = bus[b]; _w(f"{OUT}/stems/{b}.wav", S_)
    _w(f"{OUT}/pre.wav", mix)
    lufs = _lufs(f"{OUT}/pre.wav"); gain = -14.0 - lufs
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/pre.wav", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=0", "-ar", str(SR), "-c:a", "pcm_s24le", f"{OUT}/mix.wav"], check=True)
    # ---- QC ----
    vdb = band_db(vo_m, hop); bed = sum(bus[b] for b in BUSES).mean(0) + bus["radio"].mean(0); bdb = band_db(bed, hop)
    act = vdb > (vdb.max() - 30); mg = (vdb - bdb)[act]
    mt_h = mt[::hop][:len(act)]
    qc = {"lufs_I": _lufs(f"{OUT}/mix.wav"), "true_peak_dBTP": _tp(f"{OUT}/mix.wav"),
          "vo_margin_db": {"p5": round(float(np.percentile(mg, 5)), 1), "median": round(float(np.median(mg)), 1), "min": round(float(mg.min()), 1),
                           "p5_documentary": round(float(np.percentile((vdb - bdb)[act & (mt_h < 0.5)], 5)), 1) if (act & (mt_h < 0.5)).any() else None,
                           "p5_cinematic": round(float(np.percentile((vdb - bdb)[act & (mt_h >= 0.5)], 5)), 1) if (act & (mt_h >= 0.5)).any() else None,
                           "target": TARGET_MARGIN},
          "guard_max_extra_db": {"vo": round(g_vo, 1), "radio": round(g_rd, 1)},
          "radio_over_vo_s": round(float(((np.abs(rd_m) > 1e-3) & (pres > 0.2)).sum() / SR), 2)}
    if np.abs(rd_m).max() > 0:
        rdb = band_db(rd_m, hop); bb = band_db(sum(bus[b] for b in BUSES).mean(0), hop); ar = rdb > (rdb.max() - 25)
        qc["radio_margin_db"] = {"p5": round(float(np.percentile((rdb - bb)[ar], 5)), 1), "target": RADIO_MARGIN}
    qc["pass"] = bool(qc["vo_margin_db"]["p5"] >= 9.0 and abs(qc["lufs_I"] + 14) <= 1.0 and qc["true_peak_dBTP"] <= -1.0 and qc["radio_over_vo_s"] == 0)
    json.dump(qc, open(f"{OUT}/qc.json", "w"), indent=1); print(json.dumps(qc, indent=1))
    if "--mux" in sys.argv:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(T0), "-t", str(D), "-i", spec["video"], "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a",
                        "-vf", f"fade=t=out:st={D - 1.0}:d=1.0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", f"{OUT}/prototype.mp4"], check=True)
        print("mp4", f"{OUT}/prototype.mp4")


def _w(path, x):
    x = np.asarray(x, np.float32); x = x if x.ndim == 2 else np.stack([x, x])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", path], input=x.T.astype(np.float32).tobytes(), check=True)


def _lufs(path):
    o = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in o.splitlines() if l.strip().startswith("I:")][-1].split()[1])


def _tp(path):
    o = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in o.splitlines() if l.strip().startswith("Peak:")][-1].split()[1])


if __name__ == "__main__":
    main()
