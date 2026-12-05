"""lab/audio/air2.py — suara sintetis untuk scene sinema udara v2 (lab/v4/aircraft/airscene2.tsx). Prosedural, milik sendiri. LAB SAJA.
Pendengar = kamera (camx/camy) di kedalaman `depth` m. Perbedaan dengan air.py (v1):
  * Doppler fisik: sinyal dibuat di waktu-sumber lalu dibaca ulang di waktu-dengar (t - r/c). Tidak dihitung dua kali.
  * Jeda tempuh suara dibatasi laju ubahnya (|d delay/dt| <= 0,6) supaya potongan kamera (cut) tidak memutar ulang suara.
  * Sirene Jericho khusus aktor `siren: true` (hanya Ju 87): sirene baling-baling kecil, nada naik sebanding kecepatan udara,
    keras hanya saat menukik (kecepatan tinggi). Karakter = PERKIRAAN, belum dibandingkan dengan rekaman asli.
  * Desing peluru lewat = whiz_nyata (bullets.py) di titik lintas terdekat, dengan sapuan pan kiri<->kanan.
  * Bom: siulan jatuh (incoming_shell) 2 dtk terakhir + ledakan di titik jatuh; bunyi pelepas bom (klak) di pesawat.
Pakai: python3 lab/audio/air2.py lab/v4/out/air/cine_<mode>/audio_scene.json VIDEO_SENYAP.mp4 OUTDIR NAMA"""
import json, os, sys, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from bullets import boom, add, whiz_nyata, incoming_shell
from air import shot, whoosh, clank
from mixer import _w

SR = S.SR; C = 343.0; CR = 50  # laju kontrol audio_scene (50 sampel/dtk)
# (rpm, reduksi, bilah, silinder). Sumber: spesifikasi umum mesin; Jumo 211J (Ju 87D), M-88B (Il-4) ditambahkan 5 Des 2026.
ENG = {"il2": (2050, 0.732, 3, 12), "yak9": (2600, 0.667, 3, 12), "bf109f4": (2500, 0.645, 3, 12), "la7": (2400, 0.632, 3, 14),
       "fw190a8": (2400, 0.540, 3, 14), "ju87d5": (2600, 0.645, 3, 12), "il4": (2400, 0.660, 3, 14)}


def geometry(tr, cam_n, depth):
    """posisi relatif ke kamera (50 Hz) -> x, r, jeda tempuh (dibatasi lajunya) di 50 Hz."""
    s = np.array(tr["s"], float); x, y, v = s[:, 0], s[:, 1], s[:, 2]
    z = depth / tr["par"]; r = np.sqrt(x * x + y * y + z * z)
    d = r / C; dl = d.copy(); step = 0.6 / CR
    for i in range(1, len(d)): dl[i] = dl[i - 1] + np.clip(d[i] - dl[i - 1], -step, step)
    return x, y, v, r, dl


def up(a, n):
    return np.interp(np.arange(n) / SR, np.arange(len(a)) / CR, a)


def engine_src(tr, n, seed, v):
    """sinyal mesin di waktu-sumber (tanpa Doppler)."""
    rpm, red, bl, cyl = ENG.get(tr["id"], (2400, 0.66, 3, 12)); g = np.random.default_rng(seed); t = np.arange(n) / SR
    load = 1 + 0.06 * np.clip((up(v, n) - 100) / 60, -1, 1)          # rpm naik sedikit saat menukik / kencang
    f_prop = rpm / 60 * red * bl * load * (1 + 0.004 * np.sin(t * 2.1 + seed)); f_fire = rpm / 60 * cyl / 2 * load
    ph_p = 2 * np.pi * np.cumsum(f_prop) / SR; ph_f = 2 * np.pi * np.cumsum(f_fire) / SR
    tone = sum(np.sin(k * ph_p + k) / k ** 0.9 for k in range(1, 7)) * 0.6 + sum(np.sin(k * ph_f) / k for k in range(1, 4)) * 0.35
    noise = S.bp(g.standard_normal(n), 120, 2500) * 0.35
    return tone + noise * (1 + 0.5 * np.sin(ph_f))


def siren_src(n, seed, v):
    """sirene Jericho: rotor sirene kecil diputar angin. Nada ~ kecepatan udara (perkiraan 2,6 Hz per m/s -> ±250 Hz datar, ±420 Hz menukik),
    gelombang kaya harmonik ganjil (lubang rotor = mendekati kotak) + desis udara. Keras ~ (v/160)^3 -> praktis senyap saat terbang datar."""
    g = np.random.default_rng(seed); vv = up(v, n); f = 2.6 * vv * (1 + 0.006 * np.sin(np.arange(n) / SR * 5.3))
    ph = 2 * np.pi * np.cumsum(f) / SR
    wave = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7)) + 0.35 * np.sin(2 * ph)
    air = S.bp(g.standard_normal(n), 800, 4000) * 0.25
    amp = np.clip((vv - 100) / 60, 0, 1.2) ** 3
    return (wave * 0.8 + air) * amp


def render_track(out, tr, n, depth, seed):
    x, y, v, r, dl = geometry(tr, None, depth)
    dpos = np.clip(np.arange(n) - up(dl, n) * SR, 0, n - 1); R = up(r, n); far = np.clip((R - 150) / 900, 0, 1)

    def heard(src):                                                             # Doppler + waktu tempuh + makin jauh makin tumpul
        xx = np.interp(dpos, np.arange(n), src); return xx * (1 - far) + S.lp(xx, 700) * far
    a = heard(engine_src(tr, n, seed, v)) * 0.25 * 60.0 / np.maximum(R, 30) * (0.6 if tr["par"] < 1 else 1)
    if tr.get("siren"):   # sirene = sumber sangat keras & bernada tinggi: redaman jarak dilunakkan supaya tetap terdengar dari darat (efek dramatis)
        a = a + heard(siren_src(n, seed + 50, v)) * 0.14 * 60.0 / np.maximum(R, 30) ** 0.55
    pan = np.clip(up(x / np.maximum(r, 1), n), -0.95, 0.95)
    out[0] += a * np.cos((pan + 1) * np.pi / 4); out[1] += a * np.sin((pan + 1) * np.pi / 4)


def main():
    sc = json.load(open(sys.argv[1])); video, OUT, NAME = sys.argv[2], sys.argv[3], sys.argv[4]; os.makedirs(OUT, exist_ok=True)
    D = sc["dur"]; n = int(D * SR); out = np.zeros((2, n)); depth = float(sc["depth"]); camx, camy = sc["camx"], sc["camy"]
    for k, tr in enumerate(sc["tracks"]): render_track(out, tr, n, depth, k + 1)

    def ci(t): return int(np.clip(t * CR, 0, len(camx) - 1))

    def rel(who, t, frm=None):
        """posisi relatif kamera (x, y, kedalaman) dari aktor (indeks) atau koordinat dunia."""
        if who is not None and str(who).isdigit():
            tr = sc["tracks"][int(who)]; s = tr["s"][min(ci(t), len(tr["s"]) - 1)]; return s[0], s[1], depth / tr["par"]
        if frm is None: return None
        i = ci(t); return frm[0] - camx[i], frm[1] - camy[i], depth

    def place(x, t, xyz, g0=1.0, rmin=30):
        X, Y, Z = xyz; r = float(np.sqrt(X * X + Y * Y + Z * Z)); add(out, x, t + r / C, g0 / max(r, rmin), float(np.clip(X / r, -0.9, 0.9))); return r

    for j, rd in enumerate(sc["rounds"]):
        p = rel(rd["who"], rd["t"], rd.get("from"))
        if p is not None:
            r = float(np.sqrt(sum(c * c for c in p))); place(shot(j, rd["cal"], r), rd["t"], p, 25)
        w = rd.get("whiz")
        if w:                                                                    # desing lewat telinga (whiz_nyata, default)
            y, pre = whiz_nyata(500 + j, miss=min(w["d"] / 10, 4)); g = 0.9 * min(1, 8 / max(w["d"], 8))
            add(out, y, w["t"] - pre, g, -0.8 * w["dir"], 0.8 * w["dir"])
    for j, e in enumerate(sc["evs"]):
        k = e["kind"]
        if k == "hit":
            p = rel(e["tgt"], e["t"]); place(clank(j), e["t"], p, 30); continue
        p = rel(None, e["t"], (e["x"], e["y"]))
        if k == "flak88": place(boom(100 + j, 300, 0.7), e["t"], p, 45, 40); continue
        if k == "rocket":
            p0 = rel(None, e["t"] - 0.5, (e["x0"], e["y0"])); place(whoosh(200 + j), max(0, e["t"] - 0.6), p0, 20)
        r = float(np.sqrt(sum(c * c for c in p))); place(boom(300 + j, r, {"rocket": 1.0, "boom": 1.1}.get(k, 1.0)), e["t"], p, 110, 40)
    for j, b in enumerate(sc["bombs"]):
        ti = b["t"] + b["ti"]; tr = sc["tracks"][int(b["who"])]
        p = rel(b["who"], b["t"]); place(clank(700 + j) * 0.8, b["t"], p, 25)          # pelepas bom
        if ti > D + 0.5: continue                                                 # jatuh di luar klip (pembom: lanjut di klip kota)
        i = ci(ti); pi = (b["x"] - camx[i], -camy[i], depth); r = float(np.sqrt(sum(c * c for c in pi)))
        wd = min(2.0, b["ti"] * 0.8); place(incoming_shell(800 + j, wd), ti - wd, pi, 0.5 * max(r, 60) * 0.02 * 50, 60)   # siulan bom jatuh
        place(boom(900 + j, r, 1.2 + b["kg"] / 400), ti, pi, 140, 40)
    wav = f"{OUT}/{NAME}_air.wav"; out = out / (np.abs(out).max() + 1e-9) * 0.9
    _w(wav, out)
    demo = {"dur": D, "audio": [{"file": os.path.abspath(wav), "stereo": True, "bus": "weapon", "t": 0}], "no_battle_far": sc["env"] == "above"}
    js = f"{OUT}/{NAME}_mix.json"; json.dump(demo, open(js, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), js, video, OUT, NAME], check=True)


if __name__ == "__main__":
    main()
