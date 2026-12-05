"""lab/audio/air.py — suara sintetis untuk scene udara (lab/v4/aircraft/airscene.tsx). Prosedural, milik sendiri, bebas lisensi. LAB SAJA.
Pendengar = kamera. Mesin: nada baling-baling (rpm × reduksi × jumlah bilah) + harmonik pengapian + derau, dengan efek Doppler,
redaman 1/r dan peredaman frekuensi tinggi oleh jarak. Senjata/ledakan ditaruh per peluru/event dengan jarak & pan dari posisi nyata.
Karakter = PERKIRAAN dari data mesin, belum dibandingkan dengan rekaman asli.
Pakai: python3 lab/audio/air.py lab/v4/out/air/scene_<mode>/audio_scene.json VIDEO_SENYAP.mp4 OUTDIR NAMA"""
import json, os, sys, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from bullets import boom, add
from mixer import _w

SR = S.SR; C = 343.0
# (rpm mesin, reduksi, bilah, silinder) — sumber: spesifikasi umum mesin (AM-38F, VK-105PF, DB 601E, ASh-82FN, BMW 801D)
ENG = {"il2": (2050, 0.732, 3, 12), "yak9": (2600, 0.667, 3, 12), "bf109f4": (2500, 0.645, 3, 12), "la7": (2400, 0.632, 3, 14), "fw190a8": (2400, 0.540, 3, 14)}


def track_arrays(tr, n, depth):
    s = np.array(tr["s"], float); tt = np.arange(len(s)) / 50.0; ts = np.arange(n) / SR
    x = np.interp(ts, tt, s[:, 0]); y = np.interp(ts, tt, s[:, 1]); z = depth / tr["par"]
    r = np.sqrt(x * x + y * y + z * z); return x, y, r


def engine(tr, n, depth, seed):
    rpm, red, bl, cyl = ENG.get(tr["id"], (2400, 0.66, 3, 12))
    x, y, r = track_arrays(tr, n, depth); g = np.random.default_rng(seed)
    vr = np.gradient(r) * SR; dop = C / (C + vr)                       # mendekat -> nada naik
    delay = r / C; dpos = np.clip(np.arange(n) - delay * SR, 0, n - 1)  # waktu tempuh suara
    f_prop = rpm / 60 * red * bl; f_fire = rpm / 60 * cyl / 2
    ph_p = 2 * np.pi * np.cumsum(f_prop * dop * (1 + 0.004 * np.sin(np.arange(n) / SR * 2.1 + seed))) / SR
    ph_f = 2 * np.pi * np.cumsum(f_fire * dop) / SR
    tone = sum(np.sin(k * ph_p + k) / k ** 0.9 for k in range(1, 7)) * 0.6 + sum(np.sin(k * ph_f) / k for k in range(1, 4)) * 0.35
    noise = S.bp(g.standard_normal(n), 120, 2500) * 0.35
    x0 = tone + noise * (1 + 0.5 * np.sin(ph_f))
    x0 = np.interp(dpos, np.arange(n), x0)
    near = 1.0 / np.maximum(r, 30) * 60
    far = np.clip((r - 150) / 900, 0, 1)                               # makin jauh makin tumpul
    xx = x0 * (1 - far) + S.lp(x0, 700) * far
    pan = np.clip(np.interp(dpos, np.arange(n), x / np.maximum(r, 1)), -0.95, 0.95)
    a = xx * near * 0.25 * (0.6 if tr["par"] < 1 else 1)
    return np.stack([a * np.cos((pan + 1) * np.pi / 4), a * np.sin((pan + 1) * np.pi / 4)])


def shot(seed, cal, dist):
    g = np.random.default_rng(seed); m = int(0.35 * SR); t = np.arange(m) / SR
    body = {"37": 70, "20": 95, "12": 140}[cal]
    x = g.standard_normal(m) * np.exp(-t / (0.012 if cal != "37" else 0.02)) + np.sin(2 * np.pi * body * t) * np.exp(-t / 0.06) * 1.2
    d = float(np.clip(dist / 600, 0, 1)); return S.lp(x, 7000 - 5500 * d)


def whoosh(seed, dur=0.9):
    g = np.random.default_rng(seed); m = int(dur * SR); t = np.arange(m) / SR
    return S.bp(g.standard_normal(m), 400, 3500) * np.minimum(1, t / 0.03) * np.exp(-t / 0.5)


def clank(seed):
    g = np.random.default_rng(seed); m = int(0.12 * SR); t = np.arange(m) / SR
    return S.bp(g.standard_normal(m), 1800, 6000) * np.exp(-t / 0.02) + np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.03) * 0.4


def main():
    sc = json.load(open(sys.argv[1])); video, OUT, NAME = sys.argv[2], sys.argv[3], sys.argv[4]; os.makedirs(OUT, exist_ok=True)
    D = sc["dur"]; n = int(D * SR); out = np.zeros((2, n)); depth = 140.0 if sc["mode"] == "attack" else 90.0
    for k, tr in enumerate(sc["tracks"]): out += engine(tr, n, depth, k + 1)

    def where(who, t):
        i = min(int(t * 50), len(sc["cam"]) - 1)
        if who == "flak": return sc["flakx"] - sc["cam"][i], 0.0
        s = sc["tracks"][int(who)]["s"][i]; return s[0], s[1]

    for j, rd in enumerate(sc["rounds"]):
        x, y = where(rd["who"], rd["t"]); par = sc["tracks"][int(rd["who"])]["par"] if rd["who"] != "flak" else 1
        r = np.sqrt(x * x + y * y + (depth / par) ** 2); g = 1.0 / max(r, 30) * 50 * (0.5 if par < 1 else 1)
        add(out, shot(j, rd["cal"], r), rd["t"] + r / C, g * 0.5, float(np.clip(x / r, -0.9, 0.9)))
    for j, e in enumerate(sc["evs"]):
        if e["kind"] == "hit":
            x, y = where(e["tgt"], e["t"]); r = np.sqrt(x * x + y * y + depth ** 2); add(out, clank(j), e["t"] + r / C, 0.5 / max(r, 30) * 60, float(np.clip(x / r, -0.9, 0.9))); continue
        i = min(int(e["t"] * 50), len(sc["cam"]) - 1); x = e["x"] - sc["cam"][i]; y = e["y"]; r = np.sqrt(x * x + y * y + depth ** 2); pan = float(np.clip(x / r, -0.9, 0.9))
        if e["kind"] == "flak88": add(out, boom(100 + j, r, 0.7), e["t"] + r / C, 0.55 / max(r, 40) * 80, pan); continue
        if e["kind"] == "rocket":   # luncur RS-82 dari pesawat
            i0 = min(int((e["t"] - 0.6) * 50), len(sc["cam"]) - 1); xl = e["x0"] - sc["cam"][max(i0, 0)]
            add(out, whoosh(200 + j), max(0, e["t"] - np.hypot(e["x"] - e["x0"], e["y0"]) / 380), 0.35, float(np.clip(xl / 200, -0.9, 0.9)))
        size = {"bomb": 1.6, "rocket": 1.0, "boom": 1.1}[e["kind"]]
        add(out, boom(300 + j, r, size), e["t"] + r / C, 0.9 / max(r, 40) * 120, pan)
    wav = f"{OUT}/{NAME}_air.wav"; out = out / (np.abs(out).max() + 1e-9) * 0.9
    _w(wav, out)
    demo = {"dur": D, "audio": [{"file": os.path.abspath(wav), "stereo": True, "bus": "weapon", "t": 0}], "no_battle_far": sc["mode"] == "dogfight"}
    js = f"{OUT}/{NAME}_mix.json"; json.dump(demo, open(js, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), js, video, OUT, NAME], check=True)


if __name__ == "__main__":
    main()
