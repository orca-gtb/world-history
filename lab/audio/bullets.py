"""lab/audio/bullets.py — suara peluru PROSEDURAL (milik sendiri, bebas lisensi) untuk demo serbuan. LAB SAJA.

Isi: desing lewat ("zip/zing", gaya film), retak supersonik (N-wave), pantulan (ricochet "pee-yow"), kena tanah, kena bata.
Ditaruh dari SCENE.shots / SCENE.impacts / SCENE.listener (assault2.tsx) supaya gambar dan suara satu sumber waktu.

Dua mode timing:
  film  = permintaan Nanda 5 Des 2026: bunyi tembakan di saat kilatan moncong, lalu desing peluru menyusul ±0,1–0,35 dtk kemudian.
  fisik = urutan fisika untuk pendengar di dekat sasaran: peluru supersonik (MG 42/Kar98k ±740–760 m/s, Mosin ±820, PPSh ±490)
          tiba LEBIH DULU (retak tajam), bunyi tembakan menyusul karena suara hanya 343 m/s. Bunyi tembakan digeser t + jarak/343.
Kecepatan moncong = angka dibulatkan dari Wikipedia (MG 42, Karabiner 98k, Mosin–Nagant, PPSh-41); jarak dari posisi kamera.

Pakai: python3 lab/audio/bullets.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR NAMA_DASAR
Keluar: OUTDIR/NAMA_DASAR_film.mp4 dan _fisik.mp4 (+ qc) lewat demo_arty.py; wav peluru di lab/audio/synth_out/bullets/ (di-gitignore)."""
import json, os, sys, subprocess, copy
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S

SR = S.SR
VEL = {"mg42": 740.0, "kar98k": 760.0, "mosin": 820.0, "ppsh": 490.0}
P_NEAR = {"mg42": 0.38, "kar98k": 0.6, "mosin": 0.6, "ppsh": 0.3}
C_AIR = 343.0


def tv_bandnoise(n, r, fc, q=6.0):
    """noise pita sempit dengan frekuensi tengah berubah tiap sampel (biquad diperbarui per blok 64 sampel)."""
    x = r.standard_normal(n); y = np.zeros(n); z = np.zeros(2)
    for i in range(0, n, 64):
        f = float(np.clip(fc[i], 200, SR * 0.45)); b, a = signal.iirpeak(f, q, fs=SR)
        seg, z = signal.lfilter(b, a, x[i:i + 64], zi=z if i else signal.lfilter_zi(b, a) * 0)
        y[i:i + 64] = seg
    return y


def zip_by(seed, f_hi=4200.0, f_lo=1300.0, dur=0.36, tc=0.16, w=0.05, tumble=True):
    """desing lewat: nada + noise sempit yang turun tajam di titik terdekat (kesan Doppler), amplop asimetris (datang pelan, pergi cepat)."""
    r = S.rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    k = 0.5 * (1 - np.tanh((t - tc) / 0.028)); f = f_lo + (f_hi - f_lo) * k
    f = f * (1 + 0.03 * (r.random() - 0.5))
    env = np.where(t < tc, np.exp(-((t - tc) / (w * 1.6)) ** 2), np.exp(-((t - tc) / (w * 0.8)) ** 2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    am = 1 + (0.35 * np.sin(2 * np.pi * (55 + 40 * r.random()) * t) if tumble else 0)
    tone = np.sin(ph) * 0.45 + np.sin(2 * ph) * 0.12
    nz = tv_bandnoise(n, r, f, q=5.0); nz /= (np.abs(nz).max() + 1e-9)
    return (tone + nz * 0.9) * am * env


def whiz_resep(seed):
    """Resep "bullet whiz-by" dari Google AI (diberikan Nanda 5 Des 2026), diterjemahkan dari Web Audio ke numpy:
    L1 = noise putih lewat bandpass Q 8–12, frekuensi tengah turun ±2200 -> ±400 Hz dalam 0,15–0,25 dtk (Doppler "nyuuung").
    L2 = retak 0,03 dtk: noise high-pass > 3 kHz tepat di puncak volume sweep.
    Variasi: pitch ±10 %, durasi acak, Q acak; pan acak dipilih pemanggil (-0,9..0,9)."""
    r = S.rng(seed); p = 0.9 + 0.2 * r.random(); dur = 0.15 + 0.10 * r.random(); q = 8 + 4 * r.random()
    pre, n = 0.12, int((0.12 + dur + 0.08) * SR); t = np.arange(n) / SR - pre; k = np.clip(t / dur, 0, 1)
    fc = p * (400 + 1800 * np.exp(-3.2 * k))                         # turun drastis di awal, melandai ke 400 Hz
    fc = np.where(t < 0, p * 2200, fc)
    env = np.where(t < 0, np.exp(-((t / 0.05) ** 2)), np.exp(-t / (dur * 0.35)))   # puncak di t=0 (peluru melintas)
    l1 = tv_bandnoise(n, r, fc, q=q); l1 /= (np.abs(l1).max() + 1e-9)
    m = int(0.03 * SR); i0 = int(pre * SR); l2 = np.zeros(n)
    l2[i0:i0 + m] = S.hp(r.standard_normal(m), 3000) * np.exp(-np.arange(m) / SR / 0.008)
    return l1 * env * 0.9 + l2 * 0.7, pre


def tv_lp(x, fc):
    """low-pass 2-kutub dengan cutoff berubah tiap blok 64 sampel (pita LEBAR, bukan nada)."""
    y = np.zeros(len(x)); z = None
    for i in range(0, len(x), 64):
        b, a = signal.butter(2, float(np.clip(fc[i], 150, SR * 0.45)), fs=SR)
        if z is None: z = signal.lfilter_zi(b, a) * 0
        y[i:i + 64], z = signal.lfilter(b, a, x[i:i + 64], zi=z)
    return y


def whiz_nyata(seed, miss=2.0):
    """Lesatan peluru versi 'nyata' (perbaikan 5 Des 2026: desing lama terdengar seperti anak ayam).
    Penyebab bunyi anak ayam: komponen NADA (sinus / bandpass Q tinggi) yang meluncur turun = cicitan.
    Peluru supersonik yang lewat dekat telinga aslinya: RETAK tajam (gelombang-N < 1 ms) lalu desis udara pita lebar
    "ffft" yang cepat meredup. Jadi di sini tidak ada nada sama sekali:
      1. desis datang 60 ms sebelum lintasan (noise, low-pass naik 3 -> 9 kHz),
      2. retak supersonik di titik lintas (crack()),
      3. desis pergi: low-pass turun 9 kHz -> ±900 Hz dalam ±0,1 dtk (kesan Doppler tanpa cicit)."""
    r = S.rng(seed); pre = 0.06; n = int((pre + 0.2) * SR); t = np.arange(n) / SR - pre
    dk = 0.035 * (0.8 + 0.5 * r.random())
    fc = np.where(t < 0, 3000 + 6000 * np.exp(t / 0.03), 900 + 8000 * np.exp(-t / dk))
    env = np.where(t < 0, 0.55 * np.exp(t / 0.018), np.exp(-t / (dk * 1.3)))
    nz = S.hp(tv_lp(r.standard_normal(n), fc), 250); nz /= (np.abs(nz).max() + 1e-9)
    y = nz * env * 0.55; c = crack(seed, miss); i0 = int(pre * SR); m = min(len(c), n - i0)
    y[i0:i0 + m] += c[:m] * 1.0
    return y, pre


def crack(seed, miss=2.0):
    """retak supersonik: gelombang-N sangat pendek + pantulan tanah + tamparan lingkungan pendek."""
    r = S.rng(seed); n = int(0.09 * SR); y = np.zeros(n)
    L = max(8, int((0.00025 + 0.00012 * miss) * SR)); nw = np.linspace(1, -1, L)
    y[:L] += nw; k = int((0.003 + 0.002 * r.random()) * SR); y[k:k + L] += nw * 0.45
    slap = S.bp(r.standard_normal(n), 900, 6000) * np.exp(-np.arange(n) / SR / 0.012) * 0.18
    return S.lp(y, 9000) + slap


def ricochet(seed, dur=0.75):
    """pantulan: nada tinggi yang turun dan bergetar ("pee-yow")."""
    r = S.rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = (2600 + 600 * r.random()) * np.exp(-t / 0.45) + 650; f *= 1 + 0.045 * np.sin(2 * np.pi * (18 + 6 * r.random()) * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; env = np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.32)
    nz = tv_bandnoise(n, r, f, q=9.0); nz /= (np.abs(nz).max() + 1e-9)
    hit = S.bp(r.standard_normal(n), 1500, 7000) * np.exp(-t / 0.006) * 0.8
    return (np.sin(ph) * 0.5 + nz * 0.5) * env + hit


def dirt(seed):
    r = S.rng(seed); n = int(0.25 * SR); t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.03) * 0.8
    spray = S.lp(r.standard_normal(n), 1400) * np.exp(-t / 0.05) * 0.6
    grit = (r.random(n) < 900 / SR * np.exp(-t / 0.08)) * r.standard_normal(n); grit = S.bp(grit, 1500, 5000) * 0.6
    return thud + spray + grit


def brick(seed):
    r = S.rng(seed); n = int(0.4 * SR); t = np.arange(n) / SR
    clack = S.bp(r.standard_normal(n), 1200, 6500) * np.exp(-t / 0.008) * 1.0
    crumble = (r.random(n) < 1400 / SR * np.exp(-t / 0.12)) * r.standard_normal(n); crumble = S.lp(crumble, 3200) * 0.7
    return clack + crumble


def incoming_rocket(seed, dur=0.9):
    """roket datang (sintetis): desis-gemuruh pita lebar yang makin keras & naik sedikit lalu putus di saat tumbukan."""
    r = S.rng(seed); n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    nz = tv_bandnoise(n, r, 700 + 900 * k ** 2, q=1.6); nz /= (np.abs(nz).max() + 1e-9)
    rush = S.bp(r.standard_normal(n), 300, 3000); rush /= (np.abs(rush).max() + 1e-9)
    return (nz * 0.6 + rush * 0.5) * (k ** 2.2) * (1 + 0.25 * np.sin(2 * np.pi * 9 * t))


def incoming_shell(seed, dur=1.3):
    """siulan peluru artileri datang (gaya film): nada turun 1,7 kHz -> 650 Hz, makin keras, sedikit desis."""
    r = S.rng(seed); n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    f = 1700 - 1050 * k ** 1.3; ph = 2 * np.pi * np.cumsum(f) / SR
    nz = tv_bandnoise(n, r, f, q=7.0); nz /= (np.abs(nz).max() + 1e-9)
    return (np.sin(ph) * 0.55 + nz * 0.45) * (0.08 + 0.92 * k ** 2.5)


def boom(seed, dist_m, size=1.0):
    """ledakan dekat: transien + dentum rendah (40–70 Hz) + gemuruh + hujan serpihan; jarak meredam frekuensi tinggi."""
    r = S.rng(seed); n = int(3.5 * SR); t = np.arange(n) / SR
    d = float(np.clip(dist_m / 120, 0, 1))
    thump = np.sin(2 * np.pi * np.cumsum(42 + 40 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.35) * 1.1 * size
    x = S.explosion(seed, dist=0.15 + 0.6 * d, dur=3.5) + thump
    rain = (r.random(n) < 120 / SR * np.clip((t - 0.4) / 0.3, 0, 1) * np.exp(-t / 1.1)) * r.standard_normal(n)
    return x + S.bp(signal.lfilter([1], [1, -0.85], rain), 900, 5000) * 0.5 * (1 - d)


def add(out, x, t, gain, pan0, pan1=None):
    i = int(round(t * SR))
    if i >= out.shape[1] or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), out.shape[1] - i); x = x[:m] * gain
    p = np.full(m, pan0) if pan1 is None else np.linspace(pan0, pan1, m)
    out[0, i:i + m] += x * np.cos((p + 1) * np.pi / 4); out[1, i:i + m] += x * np.sin((p + 1) * np.pi / 4)


def listener_fn(sc):
    L = np.array(sc["listener"], dtype=float)
    return lambda t: (float(np.interp(t, L[:, 0], L[:, 1])), float(np.interp(t, L[:, 0], L[:, 2])))


def build(sc, mode, seed=1):
    D = sc["dur"]; out = np.zeros((2, int((D + 1) * SR))); lis = listener_fn(sc); rng = S.rng(seed + (7 if mode == "fisik" else 0))
    n_zip = n_crk = 0
    for s in sc["shots"]:
        Lx, px = lis(s["t"]); x, tx = s["x"], s["tx"]; d = 1 if tx > x else -1
        reach = (Lx - x) * d
        if reach <= 0 or reach > abs(tx - x) + 1500: continue
        p = P_NEAR[s["weapon"]] * float(np.exp(-abs(Lx - tx) / 2600)); h = rng.random()
        if h > p: continue
        miss = 0.5 + 5.0 * rng.random(); g = float(np.clip(1.6 / miss, 0.18, 1.0))
        Dm = float(np.hypot((Lx - x) / 100, 8)); v = VEL[s["weapon"]]
        pan0, pan1 = (0.75, -0.75) if d < 0 else (-0.75, 0.75)
        subsonic = v < C_AIR * 1.05
        if mode == "resep" and s["side"] != "de": continue
        if mode == "resep":
            gap = 0.10 + 0.25 * min(1.0, Dm / 80) + 0.04 * rng.random()
            z, pre = whiz_resep(int(h * 1e6) + 5); pa = float(rng.uniform(-0.9, 0.9)); pb = float(np.clip(-pa + rng.uniform(-0.2, 0.2), -0.9, 0.9))
            add(out, z, s["t"] + gap - pre, g, pa, pb); n_zip += 1; n_crk += 1
            continue
        if mode == "fisik":
            tc = s["t"] + Dm / v
            n_crk += 1
            z, pre = whiz_nyata(int(h * 1e6) + 3, miss); add(out, z, tc - pre, g * 0.9, pan0 * 0.6, pan1 * 0.6); n_zip += 1
        else:
            gap = 0.10 + 0.25 * min(1.0, Dm / 80) + 0.04 * rng.random()
            z, pre = whiz_nyata(int(h * 1e6) + 3, miss)
            add(out, z, s["t"] + gap - pre, g * 0.9, pan0 * 0.6, pan1 * 0.6); n_zip += 1; n_crk += 1
    for k, m in enumerate(sc["impacts"]):
        Lx, px = lis(m["t"]); dist = abs(m["x"] - Lx) / 100
        if dist > 25: continue
        g = float(np.clip(6.0 / max(dist, 3), 0.15, 1.0)); pan = float(np.clip((m["x"] - Lx) * px / 640, -0.9, 0.9))
        dl = dist / C_AIR if mode == "fisik" else 0.0
        if m["kind"] == "ric": add(out, ricochet(900 + k), m["t"] + dl, g * 0.8, pan, -pan)
        elif m["kind"] == "brick": add(out, brick(500 + k), m["t"] + dl, g * 0.55, pan)
        else: add(out, dirt(700 + k), m["t"] + dl, g * 0.6, pan)
    for k, b in enumerate(sc.get("blasts", [])):
        Lx, px = lis(b["t"]); dist = float(np.hypot((b["x"] - Lx) / 100, 8)); pan = float(np.clip((b["x"] - Lx) * px / 640, -0.9, 0.9))
        g = float(np.clip(25.0 / dist, 0.25, 1.0)); dl = dist / C_AIR if mode == "fisik" else 0.0
        if b["kind"] == "rocket":
            z = incoming_rocket(1300 + k); add(out, z, b["t"] - len(z) / SR, g * 0.55, -0.6, pan)
        else:
            z = incoming_shell(1400 + k); add(out, z, b["t"] - len(z) / SR, g * 0.5, pan * 0.5, pan)
        add(out, boom(1500 + k, dist, b["size"]), b["t"] + dl, g * 1.0, pan)
    return out[:, :int(D * SR)], n_zip, n_crk


def main():
    scp, video, OUT, NAME = sys.argv[1:5]
    sc = json.load(open(scp)); lis = listener_fn(sc)
    BD = os.path.join(HERE, "synth_out", "bullets"); os.makedirs(BD, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    S2 = __import__("katyusha_synth")
    for mode in os.environ.get("MODES", "film,fisik").split(","):
        bed, nz, nc = build(sc, mode); wav = os.path.join(BD, f"{NAME}_{mode}.wav"); S2.write(wav, bed)
        v = copy.deepcopy(sc)
        if mode == "fisik":   # bunyi tembakan tiba setelah menempuh jarak sumber -> pendengar
            for a in v["audio"]:
                if a["bus"] == "weapon" and "src" in a: Lx, _ = lis(a["t"]); a["t"] = round(a["t"] + float(np.hypot((a["src"] - Lx) / 100, 8)) / C_AIR, 3)
        v["audio"].append({"t": 0.0, "file": os.path.relpath(wav), "bus": "impact", "gain_db": -3.0, "stereo": True})
        sp = os.path.join(OUT, f"scene_{mode}.json"); json.dump(v, open(sp, "w"), indent=1)
        print(mode, "desing", nz, "retak", nc)
        subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), sp, video, OUT, f"{NAME}_{mode}"], check=True)
        os.replace(os.path.join(OUT, "qc.json"), os.path.join(OUT, f"qc_{mode}.json"))


if __name__ == "__main__":
    main()
