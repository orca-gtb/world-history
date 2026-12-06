"""lab/audio/flak_heavy.py — satu tembakan meriam berat (kelas 8,8 cm Flak 18/36) + meriam pesawat BK 3,7. LAB SAJA.
Koreksi Nanda (6 Des 2026): boom berat v3 (vierling 20 mm) "kurang berat, tidak intimidatif"; acuan = Flak 88.
Tidak ada rekaman referensi 88 di container -> disintesis dari fisika ledakan moncong, BUKAN dicocokkan ke rekaman:
  * gelombang kejut moncong: pulsa Friedlander (fase positif td, lalu isap negatif), dilewatkan saturasi (mic kewalahan),
  * dentum badan: sinus menurun 62->31 Hz + sub 24 Hz (ini yang terasa di dada),
  * retak supersonik: semburan derau 1–2 ms di atas 2 kHz (proyektil ±820–840 m/s),
  * mekanik: hentak recoil + blok sungsang (logam berdenting tak harmonis), selongsong jatuh,
  * gemuruh: derau bass yang meluruh ±2,5 dtk + gema medan (pantulan barisan pohon/bukit) 0,4 / 1,1 / 1,9 dtk.
Spesifikasi dari Wikipedia "8.8 cm Flak 18/36/37/41" (kec. awal 820–840 m/s, 15–20 tembakan/menit) dan "BK 3,7".
Pakai: python3 lab/audio/flak_heavy.py OUTDIR"""
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000


def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)


def friedlander(n, td, b=1.8, neg=0.35):
    t = np.arange(n) / SR; p = (1 - t / td) * np.exp(-b * t / td)
    p[p < 0] *= neg / max(1e-9, -p.min()) * 1.0 if p.min() < 0 else 1
    return p


def ring(n, t0, freqs, dec, amp, seed):
    """denting logam tak harmonis mulai t0"""
    g = np.random.default_rng(seed); t = np.arange(n) / SR - t0; y = np.zeros(n); m = t >= 0
    for f, d, a in zip(freqs, dec, amp): y[m] += a * np.sin(2 * np.pi * f * t[m] + g.random() * 6) * np.exp(-t[m] / d)
    return y


def shot(P, seed=1, dur=4.0):
    n = int(dur * SR); t = np.arange(n) / SR; g = np.random.default_rng(seed); o = int(0.02 * SR)
    y = np.zeros(n)
    # 1) gelombang kejut moncong
    fr = friedlander(int(0.25 * SR), P["td"]); y[o:o + len(fr)] += P["blast"] * fr
    nz = g.standard_normal(n) * np.exp(-np.clip(t - 0.02, 0, None) / P["tn"]) * (t >= 0.02)
    y += P["blast"] * P["nz"] * lp(nz, 3500)
    bd = bp(g.standard_normal(n), 110, 700) * np.exp(-np.clip(t - 0.02, 0, None) / P["tbody"]) * (t >= 0.02)
    y += P["body"] * bd / (np.abs(bd).max() + 1e-12)                               # badan dentuman yang terdengar di speaker HP
    # 2) dentum badan (sinus menurun) + sub
    tt = np.clip(t - 0.02, 0, None); f = P["f1"] + (P["f0"] - P["f1"]) * np.exp(-tt / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y += P["thump"] * np.sin(ph) * np.exp(-tt / P["tthump"]) * (t >= 0.02) * np.clip(tt / 0.002, 0, 1)
    y += P["sub"] * np.sin(2 * np.pi * P["fsub"] * tt) * np.exp(-tt / (P["tthump"] * 1.6)) * (t >= 0.02) * np.clip(tt / 0.004, 0, 1)
    # 3) retak supersonik (tiba bersamaan untuk pendengar dekat moncong)
    cr = hp(g.standard_normal(n), 2200) * np.exp(-np.clip(t - 0.02, 0, None) / 0.0012) * (t >= 0.02)
    y += P["crack"] * cr
    # saturasi: mic & telinga kewalahan -> padat, keras
    s = np.abs(y).max() + 1e-12; y = np.tanh(P["drive"] * y / s) / np.tanh(P["drive"]) * s
    # 4) mekanik
    y += P["mech"] * ring(n, 0.02 + P["t_recoil"], [410, 763, 1190, 1870, 2740], [0.09, 0.07, 0.05, 0.04, 0.03], [1, .7, .5, .35, .25], seed + 3)
    y += P["mech"] * 0.6 * lp(g.standard_normal(n), 900) * np.exp(-np.clip(t - 0.02 - P["t_recoil"], 0, None) / 0.03) * (t >= 0.02 + P["t_recoil"])
    if P["case"] > 0:
        for k, (dt, a) in enumerate(((P["t_case"], 1.0), (P["t_case"] + 0.21, 0.45), (P["t_case"] + 0.33, 0.2))):
            y += P["case"] * a * ring(n, dt, [2350, 3610, 5230, 6890], [0.12, 0.09, 0.06, 0.04], [1, .7, .4, .25], seed + 7 + k)
    # 5) gemuruh + gema medan
    rum = lp(g.standard_normal(n), 260, 4) + 0.4 * bp(g.standard_normal(n), 260, 900)
    env = np.clip((t - 0.03) / 0.05, 0, 1) * np.exp(-np.clip(t - 0.03, 0, None) / P["trum"]) * (1 + 0.35 * np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 0.7 * t))
    y += P["rumble"] * rum / (np.sqrt(np.mean(rum ** 2)) + 1e-12) * env * 0.12
    dry = lp(y, 1800)
    for d, a, f in P["echo"]:
        k = int(d * SR); e = lp(dry, f); y[k:] += a * e[:n - k]
    # reverb udara terbuka (tipis, gelap)
    m = int(1.8 * SR); ti = np.arange(m) / SR; ir = lp(g.standard_normal(m), 2500) * np.exp(-ti / 0.45) * (ti > 0.03); ir /= np.sqrt((ir ** 2).sum())
    y = y + P["verb"] * signal.fftconvolve(y, ir)[:n]
    y = y * np.clip((dur - t) / 0.3, 0, 1)
    return y / (np.abs(y).max() + 1e-12)


FLAK88 = dict(td=0.011, tn=0.035, blast=1.0, nz=1.6, body=2.0, tbody=0.11, f0=62, f1=31, thump=0.75, tthump=0.16, sub=0.45, fsub=24, crack=1.0, drive=3.2,
              mech=0.05, t_recoil=0.09, case=0.035, t_case=0.75, rumble=1.0, trum=0.9,
              echo=[(0.42, 0.42, 900), (1.1, 0.28, 600), (1.9, 0.15, 400)], verb=0.25)
BK37 = dict(td=0.005, tn=0.02, blast=1.0, nz=1.4, body=1.6, tbody=0.06, f0=95, f1=48, thump=0.6, tthump=0.08, sub=0.25, fsub=34, crack=0.9, drive=2.6,
            mech=0.07, t_recoil=0.06, case=0.0, t_case=0, rumble=0.55, trum=0.5,
            echo=[(0.35, 0.3, 900), (0.9, 0.16, 600)], verb=0.2)


def stereo(y, w=0.006):
    return np.stack([y, np.roll(lp(y, 9000), int(w * SR))], 1)


def save(path, y, peak_db=-1.0):
    y = y / (np.abs(y).max() + 1e-12) * 10 ** (peak_db / 20); wavfile.write(path, SR, (y * 32767).astype(np.int16))


def describe(y):
    t = np.arange(len(y)) / SR; L = lambda a, b: 10 * np.log10(np.mean(y[int(a * SR):int(b * SR)] ** 2) + 1e-12)
    f, P = signal.welch(y[: int(1.0 * SR)], SR, nperseg=8192); lo = P[f < 120].sum() / P.sum(); band = lambda a, b: round(10 * np.log10(P[(f >= a) & (f < b)].sum() / P.sum()), 1)
    return {"crest_dB": round(20 * np.log10(np.abs(y).max() / np.sqrt(np.mean(y[:int(1.5 * SR)] ** 2))), 1), "porsi_<120Hz": round(float(lo), 2), "dB<120": band(0, 120), "120-600": band(120, 600), "0.6-3k": band(600, 3000), ">3k": band(3000, 24000),
            "0-50ms": round(L(0.02, 0.07), 1), "50-300ms": round(L(0.07, 0.32), 1), "0.3-1s": round(L(0.32, 1.0), 1), "1-2.5s": round(L(1.0, 2.5), 1)}


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name, P, d in (("FLAK88_satu_tembakan", FLAK88, 4.0), ("BK37_satu_tembakan", BK37, 2.5)):
        y = shot(P, 1, d); print(name, describe(y)); save(f"{out}/{name}.wav", stereo(y))
