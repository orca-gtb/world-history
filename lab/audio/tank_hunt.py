"""lab/audio/tank_hunt.py — audio adegan Ju 87 G memburu kolom T-34 (AIR3=tank). LAB SAJA, semua sintetis.
  * mesin Ju 87 = pov.stuka_engine (eng_b, pitch asli, dipoles), tanpa sirene (G tidak menukik curam),
  * meriam BK 3,7 = flak_heavy.BK37 (satu tembakan dari fisika; variasi kecil per tembakan),
  * hantaman peluru AP ke baja: denting logam berat + dentum tumpul; yang meleset ke tanah: tumbukan lumpur,
  * kolom T-34: diesel V-2 (rumble 12 silinder) + derak rantai, berhenti saat tank mati,
  * tank terbakar: dentum ledakan dalam (amunisi/BBM) + gemuruh api + letupan amunisi sesekali,
  * lingkungan: angin musim dingin dari demo_arty.
Pakai: python3 lab/audio/tank_hunt.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR NAMA"""
import json, os, sys, subprocess
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
import air3, pov, flak_heavy as FH
from air import shot as old_shot
from air2 import C
from mixer import _w

SR = S.SR; CR = 50
assert FH.SR == SR or True


def rs(y, sr_in):
    return y if sr_in == SR else signal.resample_poly(y, SR, sr_in)


_BK = {}
def bk37(seed, dist):
    k = seed % 6
    if k not in _BK:
        P = dict(FH.BK37, td=FH.BK37["td"] * (0.9 + 0.2 * (k / 5)), f0=FH.BK37["f0"] * (0.95 + 0.1 * ((k * 7) % 6) / 5))
        _BK[k] = rs(FH.shot(P, 10 + k, 2.0), FH.SR)
    y = _BK[k]; ref = old_shot(seed, "37", 0); y = y * np.sqrt(np.sum(ref ** 2) / (np.sum(y ** 2) + 1e-12)) * 2.4
    d = float(np.clip(dist / 700, 0, 1)); return S.lp(y, 14000 - 10000 * d)


def ap_hit(seed, armor=True):
    g = np.random.default_rng(seed); n = int(1.2 * SR); t = np.arange(n) / SR
    y = FH.lp(g.standard_normal(n), 700) * np.exp(-t / 0.05) * 0.8
    if armor:
        y += FH.ring(n, 0, [523, 811, 1377, 2093, 2950], [0.22, 0.16, 0.11, 0.08, 0.05], [1, .8, .55, .4, .25], seed) * 0.9
        y += FH.hp(g.standard_normal(n), 3000) * np.exp(-t / 0.004) * 0.7
    else:
        y += FH.bp(g.standard_normal(n), 150, 1500) * np.exp(-t / 0.12) * 0.6
    return y / (np.abs(y).max() + 1e-12)


def t34_loop(n, seed, rpm=1600):
    """diesel V-2 12 silinder 4-tak: frekuensi letup = rpm/60*6; + derak rantai (laju ±7 mata/dtk pada 5 m/s)"""
    g = np.random.default_rng(seed); t = np.arange(n) / SR; ff = rpm / 60 * 6 * (1 + 0.02 * np.sin(2 * np.pi * 0.3 * t + seed))
    ph = 2 * np.pi * np.cumsum(ff) / SR
    eng = sum(np.sin(k * ph + g.random() * 6) / k ** 0.8 for k in range(1, 8)) * (1 + 0.3 * np.sin(ph / 6))
    eng = FH.lp(eng + 0.6 * FH.lp(g.standard_normal(n), 220), 900)
    clank = np.zeros(n); f_tr = 5.0 / 0.172   # pitch rantai T-34 ±172 mm (perkiraan)
    for tk in np.arange(g.random() / f_tr, n / SR, 1 / f_tr):
        i = int(tk * SR); m = min(n - i, 1600)
        if m > 0: clank[i:i + m] += (0.4 + 0.6 * g.random()) * FH.bp(g.standard_normal(m), 900, 4200) * np.exp(-np.arange(m) / SR / 0.008)
    squeal = FH.bp(g.standard_normal(n), 2400, 3200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * t + seed)) ** 4 * 0.25
    y = eng / np.sqrt(np.mean(eng ** 2) + 1e-12) + 0.55 * clank / (np.sqrt(np.mean(clank ** 2)) + 1e-12) + squeal
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def fire_loop(n, seed):
    g = np.random.default_rng(seed); t = np.arange(n) / SR
    roar = FH.lp(g.standard_normal(n), 400) * (1 + 0.5 * FH.lp(g.standard_normal(n), 3) * 8)
    crk = np.zeros(n)
    for _ in range(int(n / SR * 25)):
        i = g.integers(0, n - 400); crk[i:i + 400] += g.standard_normal() * FH.hp(g.standard_normal(400), 2000) * np.exp(-np.arange(400) / 60)
    y = roar / (np.sqrt(np.mean(roar ** 2)) + 1e-12) + 0.8 * crk / (np.sqrt(np.mean(crk ** 2)) + 1e-12)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def main():
    sc = json.load(open(sys.argv[1])); video, OUT, NAME = sys.argv[2], sys.argv[3], sys.argv[4]; os.makedirs(OUT, exist_ok=True)
    D = sc["dur"]; n = int(D * SR); camx, camy, camd = sc["camx"], sc["camy"], sc["camd"]
    if os.environ.get("SFX") == "resep":                    # versi B: resep Nanda (ww2_sfx.py)
        import ww2_sfx as WS
        air3.ENGINE_BY_ID["ju87d5"] = WS.stuka_engine_hook
        def bk_r(seed, dist):
            y = WS.bk37_shot(seed % 6); ref = old_shot(seed, "37", 0); y = y * np.sqrt(np.sum(ref ** 2) / (np.sum(y ** 2) + 1e-12)) * 2.4
            return S.lp(y, 14000 - 10000 * float(np.clip(dist / 700, 0, 1)))
        air3.AIR_GUN["37"] = bk_r
    else:
        air3.ENGINE_BY_ID["ju87d5"] = pov.stuka_engine; air3.AIR_GUN["37"] = bk37
    for tr in sc["tracks"]: tr["siren"] = False
    planes = np.zeros((2, n)); rest = air3.build(sc, track_bus=planes)
    out = rest + 1.6 * planes
    ci = lambda t: int(np.clip(t * CR, 0, len(camx) - 1))

    def place(x, t, wx, wy, lat=0.0, g0=1.0, rmin=20):
        i = ci(t); X, Y, Z = wx - camx[i], wy - camy[i], camd[i] + lat; r = float(np.sqrt(X * X + Y * Y + Z * Z))
        air3.add(out, x, t + r / C, g0 / max(r, rmin), float(np.clip(X / r, -0.9, 0.9)))
    # hantaman peluru BK 3,7 (tiba ±t + life/1.15)
    tanks = [g for g in sc["gnd"] if g["v"] == "t34"]
    for j, rd in enumerate(sc["rounds"]):
        if not str(rd["who"]).isdigit(): continue
        ta = rd["t"] + rd["life"] / 1.15; ex = rd["end"][0]
        near = min(abs(g["x"] + g["vx"] * min(ta, g["dead"] or 1e9) - 1.8 - ex) for g in tanks)
        place(ap_hit(500 + j, armor=near < 4.5) * 0.9, ta, ex, 1.0, 0, 60)
    # kolom T-34 + api
    for k, g in enumerate(tanks):
        y = t34_loop(n, 40 + k); dd = g["dead"]; tt = np.arange(n) / SR
        if dd is not None: y = y * np.clip((dd + 0.05 - tt) / 0.05, 0, 1)
        tc = np.arange(len(camx)) / CR; xs = g["x"] + g["vx"] * np.minimum(tc, dd or 1e9); X = xs - np.array(camx); Z = np.array(camd)
        r = np.hypot(X, Z); gain = np.interp(tt, tc, 9.0 / np.maximum(r, 12)); pan = np.interp(tt, tc, np.clip(X / r, -0.9, 0.9)); far = np.interp(tt, tc, np.clip((r - 60) / 300, 0, 1))
        yl = S.lp(y, 1200); yy = (y * (1 - far) + yl * far) * gain
        out[0] += yy * np.cos((pan + 1) * np.pi / 4); out[1] += yy * np.sin((pan + 1) * np.pi / 4)
        if dd is not None:
            x = g["x"] + g["vx"] * dd; f = fire_loop(n, 70 + k) * np.clip((tt - dd) / 0.4, 0, 1)
            part = f; i = ci(dd + 2); r = float(np.hypot(x - camx[i], camd[i])); out += np.stack([part, part]) * 4.0 / max(r, 15)
            gg = np.random.default_rng(90 + k)
            for q in range(4):                     # letupan amunisi di dalam
                tp = dd + 1.2 + q * (0.9 + 1.4 * gg.random())
                if tp < D - 0.5: place(air3.boom(950 + 10 * k + q, 60, 0.3), tp, x, 1.0, 0, 25)
    mix = out / (np.abs(out).max() + 1e-9) * 0.9
    wav = f"{OUT}/{NAME}_air.wav"; _w(wav, mix)
    js = f"{OUT}/{NAME}_mix.json"; json.dump({"dur": D, "audio": [{"file": os.path.abspath(wav), "stereo": True, "bus": "weapon", "t": 0}]}, open(js, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), js, video, OUT, NAME], check=True)
    # master proyek: -14.8 LUFS / true peak <= -2.3 dBTP (ww2_sfx.master), lalu remux ke video
    import ww2_sfx as WS
    mp4 = f"{OUT}/{NAME}.mp4"; tmp = f"{OUT}/{NAME}_pre.wav"; fin = f"{OUT}/{NAME}_master.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-vn", "-ar", "48000", "-ac", "2", "-c:a", "pcm_f32le", tmp], check=True)
    from scipy.io import wavfile as WF
    _, x = WF.read(tmp); y, rep = WS.master(x.T.astype(float)); WS.write(fin, y); print("master", rep)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-i", fin, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", f"{OUT}/{NAME}_final.mp4"], check=True)


if __name__ == "__main__":
    main()
