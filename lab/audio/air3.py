"""lab/audio/air3.py — suara sintetis untuk scene sinema udara v3 (lab/v4/aircraft/airscene3.tsx). Prosedural, milik sendiri. LAB SAJA.
Dibangun di atas air2.py (Doppler fisik, jeda tempuh dibatasi lajunya). Tambahan v3 (5 Des 2026, keluhan "suara kureng"):
  * Kedalaman per pesawat dari kolom ke-4 track `s` (jarak lateral nyata ke kamera), bukan depth/par.
  * Mesin lebih tebal: gemuruh sub (35–90 Hz), letupan knalpot (impuls acak sefase dengan pengapian), raungan angin
    yang naik ~ (v/150)^3 saat menukik.
  * Sirene Jericho: 3 suara sedikit dilaras berbeda (chorus), penekanan formant ±900/±2400 Hz, naik bersama kecepatan.
    Beberapa pesawat menukik bergiliran -> sirene saling tumpang (sesuai brief "air terjun").
  * Flak: DShK 12,7 mm (ketukan cepat) + 61-K 37 mm (dentum + ledakan udara di ujung lintasan jika `airburst`).
  * Bom SC250 lebih besar: dentum sub tambahan + gemuruh panjang. Ledakan `far` (Kette lain) teredam jarak.
Karakter semua bunyi = PERKIRAAN sintetis, belum dibandingkan dengan rekaman asli.
Pakai: python3 lab/audio/air3.py lab/v4/out/air/cine3_<mode>/audio_scene.json VIDEO_SENYAP.mp4 OUTDIR NAMA [--stuka WAV]
  --vl WAV    : voice line pilot/kru dari lab/audio/vl.py.
  --stuka WAV : mesin + sirene Ju 87 diambil dari StukaAudioEngine (lab/v4/audio/render_stuka.mjs), bukan sintesis internal.
                Levelnya disamakan dengan RMS versi internal supaya imbang terhadap bom/flak."""
import json, os, sys, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from bullets import boom, add, incoming_shell
from air import shot, whoosh, clank
from aa_shot import aa_shot
import engine_ref   # mesin umum dari model mesin Ju 87 cocok-referensi (6 Des 2026); ENGINE_OLD=1 -> sintesis lama   # tembakan AA cocok-referensi (5 Des 2026); AA_OLD=1 -> air.shot lama
from air2 import ENG, up, CR, C, siren_src as _unused  # noqa: F401  (ENG/up/CR/C dipakai ulang)
from mixer import _w

SR = S.SR
AIR_GUN = {}       # kaliber -> fungsi(seed, jarak) untuk meriam PESAWAT (dipakai tank_hunt.py: BK 3,7 dari flak_heavy)
ENGINE_BY_ID = {}   # id pesawat -> fungsi(n, ratio, seed) pengganti mesin umum (dipakai pov.py: Stuka = eng_b dipoles)


def geometry(tr, depth):
    s = np.array(tr["s"], float); x, y, v = s[:, 0], s[:, 1], s[:, 2]
    z = s[:, 3] if s.shape[1] > 3 else np.full(len(s), depth / tr["par"])
    r = np.sqrt(x * x + y * y + z * z); d = r / C; dl = d.copy(); step = 0.6 / CR
    for i in range(1, len(d)): dl[i] = dl[i - 1] + np.clip(d[i] - dl[i - 1], -step, step)
    return x, y, v, r, dl


def engine_src(tr, n, seed, v):
    rpm, red, bl, cyl = ENG.get(tr["id"], (2400, 0.66, 3, 12)); g = np.random.default_rng(seed); t = np.arange(n) / SR
    vv = up(v, n); load = 1 + 0.06 * np.clip((vv - 100) / 60, -1, 1)
    f_prop = rpm / 60 * red * bl * load * (1 + 0.004 * np.sin(t * 2.1 + seed)); f_fire = rpm / 60 * cyl / 2 * load
    ph_p = 2 * np.pi * np.cumsum(f_prop) / SR; ph_f = 2 * np.pi * np.cumsum(f_fire) / SR
    tone = sum(np.sin(k * ph_p + k) / k ** 0.9 for k in range(1, 7)) * 0.6 + sum(np.sin(k * ph_f) / k for k in range(1, 4)) * 0.35
    noise = S.bp(g.standard_normal(n), 120, 2500) * 0.35 * (1 + 0.5 * np.sin(ph_f))
    sub = S.lp(g.standard_normal(n), 90) * 2.2 * (1 + 0.6 * np.sin(ph_f / 2))                 # gemuruh badan pesawat
    pop = (np.sin(ph_f) > 0.985) * (g.random(n) < 0.35) * g.standard_normal(n)                 # letupan knalpot
    pop = S.bp(pop, 300, 3000) * 2.5
    wind = S.bp(g.standard_normal(n), 250, 2200) * np.clip(vv / 150, 0, 1.3) ** 3 * 0.9       # raungan angin saat menukik
    body = tone + noise + sub + pop
    if os.environ.get("ENGINE_OLD") != "1":                                                   # karakter Jumo 211 referensi, pitch per tipe
        ratio = f_prop / engine_ref.JUMO_BPF; fn = ENGINE_BY_ID.get(tr["id"])
        ref = fn(n, ratio, seed) if fn else engine_ref.engine(n, ratio, seed); body = ref * np.sqrt(np.mean(body ** 2))       # level sama dengan versi lama
    return body + wind


def siren_src(n, seed, v):
    g = np.random.default_rng(seed); vv = up(v, n); t = np.arange(n) / SR; out = np.zeros(n)
    for dt, a in ((1.0, 1.0), (1.016, 0.6), (0.987, 0.5)):                                   # chorus 3 suara
        f = 2.6 * vv * dt * (1 + 0.006 * np.sin(t * 5.3 + dt * 9)); ph = 2 * np.pi * np.cumsum(f) / SR
        out += a * (sum(np.sin(k * ph) / k for k in (1, 3, 5, 7, 9)) + 0.35 * np.sin(2 * ph))
    out = out * 0.5 + S.bp(out, 700, 1100) * 0.8 + S.bp(out, 2000, 2800) * 0.5                 # formant
    air = S.bp(g.standard_normal(n), 800, 4000) * 0.3
    return (out * 0.8 + air) * np.clip((vv - 100) / 60, 0, 1.2) ** 3


def render_track(out, tr, n, depth, seed):
    x, y, v, r, dl = geometry(tr, depth)
    dpos = np.clip(np.arange(n) - up(dl, n) * SR, 0, n - 1); R = up(r, n); far = np.clip((R - 150) / 1200, 0, 1)

    def heard(src):
        xx = np.interp(dpos, np.arange(n), src); return xx * (1 - far) + S.lp(xx, 600) * far
    a = heard(engine_src(tr, n, seed, v)) * 0.25 * 60.0 / np.maximum(R, 30)
    if tr.get("siren"): a = a + heard(siren_src(n, seed + 50, v)) * 0.16 * 60.0 / np.maximum(R, 30) ** 0.55
    pan = np.clip(up(x / np.maximum(r, 1), n), -0.95, 0.95)
    out[0] += a * np.cos((pan + 1) * np.pi / 4); out[1] += a * np.sin((pan + 1) * np.pi / 4)


def big_boom(seed, r, kg):
    x = boom(seed, r, 1.3 + kg / 300); m = len(x); t = np.arange(m) / SR; g = np.random.default_rng(seed)
    sub = np.sin(2 * np.pi * np.cumsum(30 + 25 * np.exp(-t / 0.1)) / SR) * np.exp(-t / 0.6) * (kg / 250) * 1.4
    roll = S.lp(g.standard_normal(m), 160) * np.exp(-t / 1.4) * 1.5 * np.clip(t / 0.15, 0, 1)
    return x + sub + roll


def load_wav(path, n):
    """baca WAV apa pun (int16/float) lewat ffmpeg -> stereo SR, dipotong/ditambal ke n sampel"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float).reshape(-1, 2).T; y = np.zeros((2, n)); m = min(n, x.shape[1]); y[:, :m] = x[:, :m]; return y


def build(sc, stuka=None, vl=None, track_bus=None):
    """seluruh lapisan adegan -> out (2, n). track_bus: array (2, n) terpisah untuk mesin/sirene pesawat (dipakai pov.py)."""
    D = sc["dur"]; n = int(D * SR); out = np.zeros((2, n)); depth = float(sc["depth"]); camx, camy = sc["camx"], sc["camy"]
    camd = sc.get("camd") or [depth] * len(camx)
    ju = np.zeros((2, n)) if stuka else (out if track_bus is None else track_bus)
    for k, tr in enumerate(sc["tracks"]): render_track(ju if tr["id"] == "ju87d5" else (out if track_bus is None else track_bus), tr, n, depth, k + 1)
    if stuka:                                                                   # ganti Ju 87 internal dengan StukaAudioEngine, RMS disamakan
        st = load_wav(stuka, n); g = np.sqrt((ju ** 2).mean() / max((st ** 2).mean(), 1e-12)); out += st * g
        print(f"stuka WAV dipakai, gain {g:.3f}")

    def ci(t): return int(np.clip(t * CR, 0, len(camx) - 1))

    def rel(who, t, frm=None, lat=0.0):
        if who is not None and str(who).isdigit():
            tr = sc["tracks"][int(who)]; s = tr["s"][min(ci(t), len(tr["s"]) - 1)]
            return s[0], s[1], (s[3] if len(s) > 3 else depth / tr["par"])
        if frm is None: return None
        i = ci(t); return frm[0] - camx[i], frm[1] - camy[i], camd[i] + lat

    def place(x, t, xyz, g0=1.0, rmin=30):
        X, Y, Z = xyz; r = float(np.sqrt(X * X + Y * Y + Z * Z)); add(out, x, t + r / C, g0 / max(r, rmin), float(np.clip(X / r, -0.9, 0.9))); return r

    for j, rd in enumerate(sc["rounds"]):
        p = rel(rd["who"], rd["t"], rd.get("from"))
        if p is not None:
            r = float(np.sqrt(sum(c * c for c in p))); gun = shot if os.environ.get("AA_OLD") == "1" else (lambda a, c, d: aa_shot(a, c, d, ground=not str(rd["who"]).isdigit()))
            if str(rd["who"]).isdigit() and rd["cal"] in AIR_GUN: place(AIR_GUN[rd["cal"]](j, r), rd["t"], p, 30)
            else: place(gun(j, rd["cal"], r) * (1.6 if rd["cal"] == "37" else 1.0), rd["t"], p, 30)
        if rd.get("airburst") and rd.get("end"):                                     # ledakan udara 37 mm di ujung lintasan
            te = rd["t"] + rd.get("life", 1.0); e = rel(None, te, rd["end"])
            place(boom(400 + j, float(np.sqrt(sum(c * c for c in e))), 0.35), te, e, 40, 40)
    for j, e in enumerate(sc["evs"]):
        k = e["kind"]; p = rel(None, e["t"], (e["x"], e["y"]), e.get("lat", 0.0))
        if k == "rocket":
            p0 = rel(None, e["t"] - 0.5, (e["x0"], e["y0"])); place(whoosh(200 + j), max(0, e["t"] - 0.6), p0, 25)
        r = float(np.sqrt(sum(c * c for c in p))); place(boom(300 + j, r, {"rocket": 1.0, "boom": 1.4}.get(k, 1.0) * (e.get("size", 1) ** 0.3)), e["t"], p, 120, 40)
    for j, b in enumerate(sc["bombs"]):
        ti = b["t"] + b["ti"]
        p = rel(b["who"], b["t"]); place(clank(700 + j) * 0.9, b["t"], p, 25)
        if ti > D + 0.5: continue
        i = ci(ti); pi = (b["x"] - camx[i], -camy[i], camd[i]); r = float(np.sqrt(sum(c * c for c in pi)))
        wd = min(2.0, b["ti"] * 0.8); place(incoming_shell(800 + j, wd), ti - wd, pi, max(r, 60) * 0.5, 60)
        place(big_boom(900 + j, r, b["kg"]), ti, pi, 160, 40)
    if vl:                                                                      # VL (lab/audio/vl.py): radio pilot ±setara RMS adegan, kru darat sudah -18 dB di dalam file
        v = load_wav(vl, n); act = np.abs(v).max(0) > 0.02 * np.abs(v).max()
        g = 1.1 * np.sqrt((out ** 2).mean()) / max(np.sqrt((v[:, act] ** 2).mean()), 1e-9); out += v * g; print(f"VL dipakai, gain {g:.3f}")
    return out


def main():
    args = sys.argv[1:]; stuka = None
    if "--stuka" in args: i = args.index("--stuka"); stuka = args[i + 1]; del args[i:i + 2]
    vl = None
    if "--vl" in args: i = args.index("--vl"); vl = args[i + 1]; del args[i:i + 2]
    sc = json.load(open(args[0])); video, OUT, NAME = args[1], args[2], args[3]; os.makedirs(OUT, exist_ok=True)
    D = sc["dur"]; out = build(sc, stuka, vl)
    wav = f"{OUT}/{NAME}_air.wav"; out = out / (np.abs(out).max() + 1e-9) * 0.9
    _w(wav, out)
    demo = {"dur": D, "audio": [{"file": os.path.abspath(wav), "stereo": True, "bus": "weapon", "t": 0}], "no_battle_far": sc["env"] == "above"}
    js = f"{OUT}/{NAME}_mix.json"; json.dump(demo, open(js, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), js, video, OUT, NAME], check=True)


if __name__ == "__main__":
    main()
