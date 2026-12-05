"""lab/audio/stuka_match.py — cocokkan sintesis sirene Stuka MILIK SENDIRI ke rekaman referensi, lalu ukur kemiripannya.
LAB SAJA. Rekaman referensi tidak pernah di-commit; yang disimpan hanya parameter ringkas hasil ukur (stuka_match_params.json):
  - kurva f0 (polinomial derajat 2) tiap sumber sirene,
  - kurva timbre 32 pita (EQ, dB) untuk harmonik dan untuk noise,
  - kontur level (1 titik / 0,5 dtk).
Audio dibangkitkan ulang dari nol (aditif + noise ber-EQ). Tidak ada sampel referensi yang disalin.

Pakai:
  python3 lab/audio/stuka_match.py fit   REF_DIR            -> tulis params json + wav hasil + laporan metrik
  python3 lab/audio/stuka_match.py score REF_DIR OUT_DIR    -> hanya ukur ulang
Metrik (dihitung di segmen target, mono, RMS disamakan):
  M1 LTAS   : korelasi Pearson level pita 1/3 oktaf (50 Hz-8 kHz, dB)
  M2 MEL    : rata-rata korelasi Pearson per frame (100 ms) spektrum log-mel 64 pita  -> mirip "susunan nada per waktu"
  M3 F0     : % frame yang nada dasarnya dalam +/-50 cent dari referensi
  M4 ENV    : korelasi kontur loudness (frame 100 ms)
  Skor      : rata-rata M1..M4 (x100). Target >= 95.
"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
PARAMS = os.path.join(HERE, "stuka_match_params.json")
# segmen target: (nama, file, mulai, selesai, rentang cari f0 sumber utama, sumber kedua)
SEGS = [
    ("dive_rise", "ref1.wav", 4.0, 14.0, (195, 265), (170, 240)),
    ("scream_a", "ref3.wav", 15.0, 25.0, (235, 262), (165, 190)),
    ("scream_b", "ref2.wav", 21.0, 26.0, (235, 262), (125, 145)),
]
NB = 32
BAND_EDGES = np.geomspace(60, 9000, NB + 1)
BAND_C = np.sqrt(BAND_EDGES[:-1] * BAND_EDGES[1:])


def load(path, a=None, b=None):
    sr, x = wavfile.read(path)
    x = x.astype(float)
    if x.ndim > 1: x = x.mean(1)
    x /= 32768.0 if np.abs(x).max() > 2 else 1.0
    if a is not None: x = x[int(a * sr):int(b * sr)]
    return x


# ── analisis ────────────────────────────────────────────────────────────────────
def stft_mag(x, nper=16384, hop=0.1):
    f, t, S = signal.stft(x, SR, nperseg=nper, noverlap=nper - int(hop * SR), boundary=None)
    return f, t, np.abs(S)


def sieve(col, f, lo, hi, fmax=2500, exclude=None):
    df = f[1]; c = np.log1p(col / (np.median(col) + 1e-12)); best = (-9.0, lo)
    for f0 in np.arange(lo, hi, 0.25):
        hs = f0 * np.arange(1, int(fmax / f0) + 1)
        if exclude is not None:  # jangan ambil sumber yang sama (kelipatan dekat)
            r = f0 / exclude
            if abs(r - round(r)) < 0.07 or abs(1 / r - round(1 / r)) < 0.07: continue
        s = c[np.round(hs / df).astype(int)].mean() - c[np.round((hs - f0 / 2) / df).astype(int)].mean()
        if s > best[0]: best = (s, f0)
    return best[1], best[0]


def robust_poly(t, y, w, deg=2, it=4):
    m = np.ones_like(y, bool)
    for _ in range(it):
        p = np.polyfit(t[m], y[m], deg, w=w[m])
        r = np.abs(y - np.polyval(p, t)); s = np.median(r[m]) * 2.5 + 1.5
        m = r < s
    return p, m


KN = 0.5   # jarak knot kurva f0 (dtk)
WIN = 1.0  # jarak jendela kurva timbre (dtk)
EK = 0.1   # jarak titik kontur level (dtk)


def knots_fit(t, y, w, dur):
    m = np.abs(y / signal.medfilt(y, 5) - 1) < 0.025   # buang lompatan tracker (oktaf/sumber lain)
    p, _ = robust_poly(t, y, w, 2)
    tk = np.arange(0, dur + KN / 2, KN); v = []
    for c in tk:
        sel = m & (np.abs(t - c) <= KN * 0.75)
        v.append(np.average(y[sel], weights=w[sel]) if sel.sum() >= 2 else np.polyval(p, c))
    return [tk.tolist(), v], m


def f0_curve(spec, t):
    tk, v = spec
    return np.interp(t, tk, v)


def fit_segment(x, lo1, hi1, lo2, hi2):
    f, t, A = stft_mag(x)
    tr = []
    for j in range(A.shape[1]):
        f1, s1 = sieve(A[:, j], f, lo1, hi1)
        f2, s2 = sieve(A[:, j], f, lo2, hi2, exclude=f1)
        tr.append((f1, s1, f2, s2))
    tr = np.array(tr)
    p1, m1 = knots_fit(t, tr[:, 0], np.clip(tr[:, 1], 0.1, None), len(x) / SR)
    p2, m2 = knots_fit(t, tr[:, 2], np.clip(tr[:, 3], 0.1, None), len(x) / SR)
    # level harmonik per pita (pakai puncak parsial), noise floor per pita
    nW = max(1, int(round(len(x) / SR / WIN)))
    df = f[1]; hl = [[[] for _ in range(NB)] for _ in range(nW)]; hl2 = [[[] for _ in range(NB)] for _ in range(nW)]; nl = [[[] for _ in range(NB)] for _ in range(nW)]
    for j in range(A.shape[1]):
        P = A[:, j] ** 2; mask = np.zeros_like(P, bool)
        wj = min(int(t[j] // WIN), nW - 1)
        for p, store in ((p1, hl[wj]), (p2, hl2[wj])):
            f0 = f0_curve(p, t[j])
            for k in range(1, int(9000 / f0) + 1):
                fk = k * f0; i = int(round(fk / df)); lo, hi = max(i - 3, 0), i + 4
                b = np.searchsorted(BAND_EDGES, fk) - 1
                if 0 <= b < NB: store[b].append(P[lo:hi].sum())
                mask[max(i - 6, 0):i + 7] = True
        for b in range(NB):
            sel = (f >= BAND_EDGES[b]) & (f < BAND_EDGES[b + 1]) & ~mask
            if sel.any(): nl[wj][b].append(np.percentile(P[sel], 40))
    g = lambda L: np.array([10 * np.log10(np.median(v) + 1e-20) if v else -150.0 for v in L])
    # kontur level 0,5 dtk
    n = len(x); k = int(EK * SR); env = [np.sqrt(np.mean(x[i:i + k] ** 2) + 1e-12) for i in range(0, n, k)]
    fill = lambda W: [g(L).tolist() for L in W]
    e = np.abs(signal.hilbert(x)); e = signal.sosfilt(signal.butter(4, 120, fs=SR, output="sos"), e)[::100]
    e = e / e.mean() - 1; fe, Pe = signal.welch(e, SR / 100, nperseg=min(4096, len(e))); mm = (fe > 15) & (fe < 80)
    am_f = float(fe[mm][np.argmax(Pe[mm])])
    bp = signal.sosfiltfilt(signal.butter(2, [am_f * 0.9, am_f * 1.1], btype="band", fs=SR / 100, output="sos"), e)
    am_d = float(np.sqrt(2) * bp.std())
    return dict(p1=p1, p2=p2, h1=fill(hl), h2=fill(hl2), noise=fill(nl),
                env=(20 * np.log10(np.array(env))).tolist(), mix=[1.0, 1.0, 1.0], am=[am_f, am_d],
                f0_track=tr[:, 0].tolist(), f0_ok=m1.tolist(), t=t.tolist())


# ── sintesis (milik sendiri) ────────────────────────────────────────────────────
def band_interp(db, freqs):
    return np.interp(np.log(np.clip(freqs, 1, None)), np.log(BAND_C), np.asarray(db))


def tv_interp(db, freqs, t):
    db = np.asarray(db)
    if db.ndim == 1: return band_interp(db, freqs)
    nW = len(db); dur = t[-1] + 1 / SR; wc = (np.arange(nW) + 0.5) * dur / nW
    lv = np.array([band_interp(db[w], freqs) for w in range(nW)])  # (nW, n)
    pos = np.clip(np.interp(t, wc, np.arange(nW)), 0, nW - 1); i0 = np.floor(pos).astype(int); i1 = np.minimum(i0 + 1, nW - 1); fr = pos - i0
    idx = np.arange(len(t))
    return lv[i0, idx] * (1 - fr) + lv[i1, idx] * fr


def eq_noise(db, n, seed):
    rng = np.random.default_rng(seed)
    w = rng.standard_normal(n)
    F = np.fft.rfft(w); fr = np.fft.rfftfreq(n, 1 / SR)
    F *= 10 ** (band_interp(db, fr) / 20) * (fr > 30)
    return np.fft.irfft(F, n)


def synth(P, dur, seed=87):
    n = int(dur * SR); t = np.arange(n) / SR; rng = np.random.default_rng(seed)
    out = np.zeros(n)
    df_stft = SR / 16384
    for key_p, key_h, gk, sd in (("p1", "h1", 0, 1), ("p2", "h2", 1, 2)):
        f0 = f0_curve(P[key_p], t)
        # goyang mekanis kecil: jitter halus + vibrato baling-baling sirene
        kk = np.arange(0, dur + 1, 0.08)
        jit = np.interp(t, kk, np.random.default_rng(sd).standard_normal(len(kk)))
        f0 = f0 * (1 + 0.004 * jit + 0.003 * np.sin(2 * np.pi * 6.0 * t))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        src = np.zeros(n)
        for k in range(1, int(9000 / np.min(f0)) + 1):
            fk = k * f0
            a_db = tv_interp(P[key_h], fk, t)
            a = np.sqrt(10 ** (a_db / 10) * 2) / (16384 * 0.375) * 2  # dari daya bin STFT (hann) ke amplitudo
            a = np.where(fk < 9000, a, 0)
            src += a * np.sin(k * ph + rng.uniform(0, 2 * np.pi))
        out += src * P["mix"][gk]
    nz = np.asarray(P["noise"]); nW = len(nz); noise = np.zeros(n)
    wc = (np.arange(nW) + 0.5) * dur / nW
    for w in range(nW):  # crossfade linier antar jendela
        gw = np.clip(1 - np.abs(t - wc[w]) / (dur / nW), 0, 1)
        if w == 0: gw[t < wc[0]] = 1
        if w == nW - 1: gw[t > wc[-1]] = 1
        noise += eq_noise(nz[w], n, seed + 5 + w) * gw
    noise *= np.sqrt(10 ** (0 / 10)) / np.sqrt(SR / df_stft) * np.sqrt(2) * 16384 / (16384 * 0.375) / 4  # kalibrasi kasar, dikoreksi iterasi EQ
    out += noise * P["mix"][2]
    # denyut amplitudo (chop baling-baling/mesin), laju & kedalaman hasil ukur
    if "am" in P:
        out *= 1 + P["am"][1] * np.sin(2 * np.pi * P["am"][0] * t * (1 + 0.003 * np.sin(2 * np.pi * 0.7 * t)))
    # kontur level
    env = 10 ** (np.asarray(P["env"]) / 20)
    tk = (np.arange(len(env)) + 0.5) * EK
    g_ref = np.interp(t, tk, env)
    k = int(EK * SR); cur = np.sqrt(np.convolve(out ** 2, np.ones(k) / k, "same") + 1e-12)
    out *= g_ref / cur
    return out


# ── metrik ──────────────────────────────────────────────────────────────────────
def third_oct(x):
    f, Pw = signal.welch(x, SR, nperseg=8192)
    c = 1000 * 2 ** (np.arange(-14, 10) / 3); c = c[(c >= 50) & (c <= 8000)]
    return np.array([10 * np.log10(Pw[(f >= ci * 2 ** -(1 / 6)) & (f < ci * 2 ** (1 / 6))].sum() + 1e-20) for ci in c])


def melspec(x, nb=64, hop=0.1):
    f, t, S = signal.stft(x, SR, nperseg=4096, noverlap=4096 - int(hop * SR), boundary=None)
    P = np.abs(S) ** 2
    mel = lambda h: 2595 * np.log10(1 + h / 700)
    e = 700 * (10 ** (np.linspace(mel(60), mel(8000), nb + 2) / 2595) - 1)
    fb = np.zeros((nb, len(f)))
    for i in range(nb):
        l, c, r = e[i], e[i + 1], e[i + 2]
        fb[i] = np.clip(np.minimum((f - l) / (c - l), (r - f) / (r - c)), 0, None)
    return 10 * np.log10(fb @ P + 1e-12)


def corr(a, b):
    a = a - a.mean(); b = b - b.mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-12))


def f0_of(x, lo, hi):
    f, t, A = stft_mag(x, hop=0.25)
    return np.array([sieve(A[:, j], f, lo, hi)[0] for j in range(A.shape[1])])


def score(ref, syn, lo, hi):
    n = min(len(ref), len(syn)); ref, syn = ref[:n], syn[:n]
    syn = syn * np.sqrt(np.mean(ref ** 2) / np.mean(syn ** 2))
    m1 = corr(third_oct(ref), third_oct(syn))
    Mr, Ms = melspec(ref), melspec(syn)
    m2 = float(np.mean([corr(Mr[:, j], Ms[:, j]) for j in range(Mr.shape[1])]))
    fr, fs = f0_of(ref, lo, hi), f0_of(syn, lo, hi)
    # hanya frame referensi yang andal (tracker setuju dengan tetangganya, beda < 2%)
    ok = np.abs(fr / signal.medfilt(fr, 5) - 1) < 0.02
    cents = 1200 * np.abs(np.log2(fs / fr))[ok]
    m3 = float(np.mean(cents <= 50))
    k = int(0.1 * SR)
    lv = lambda x: 10 * np.log10(np.array([np.mean(x[i:i + k] ** 2) for i in range(0, n - k, k)]) + 1e-12)
    m4 = corr(lv(ref), lv(syn))
    return dict(LTAS=m1, MEL=m2, F0=m3, ENV=m4, F0_median_cent=float(np.median(cents)), F0_frames=f"{int(ok.sum())}/{len(ok)}",
                skor=100 * float(np.mean([m1, m2, m3, m4])))


# ── iterasi EQ: koreksi kurva timbre sampai LTAS menempel ──────────────────────
def band_levels(x):
    f, Pw = signal.welch(x, SR, nperseg=8192)
    return np.array([10 * np.log10(Pw[(f >= BAND_EDGES[b]) & (f < BAND_EDGES[b + 1])].mean() + 1e-20) for b in range(NB)])


def refine(P, ref, lo, hi, iters=9):
    dur = len(ref) / SR
    import copy
    fr = f0_of(ref, lo, hi); best = (-1, None)
    for it in range(iters + 1):
        syn = synth(P, dur); syn *= np.sqrt(np.mean(ref ** 2) / np.mean(syn ** 2))
        q = score(ref, syn, lo, hi)["skor"]
        print(f"  iter {it}: skor {q:.2f}", flush=True)
        if q > best[0]: best = (q, copy.deepcopy(P))
        if it == iters: break
        sm = lambda d: np.convolve(np.pad(np.clip(d, -12, 12), 1, mode="edge"), [0.25, 0.5, 0.25], "valid")
        nW = len(P["h1"]); L = len(ref) // nW
        for w in range(nW):
            d = sm(band_levels(ref[w * L:(w + 1) * L]) - band_levels(syn[w * L:(w + 1) * L]))
            P["h1"][w] = (np.asarray(P["h1"][w]) + 0.6 * d).tolist()
            P["h2"][w] = (np.asarray(P["h2"][w]) + 0.6 * d).tolist()
            P["noise"][w] = (np.asarray(P["noise"][w]) + 0.6 * d).tolist()
        if 2 <= it <= 5:  # salience: kalau di jendela ini sirene kedua 'mengalahkan' sirene utama (beda dengan referensi), turunkan
            fs = f0_of(syn, lo, hi); tt = np.arange(len(fs)) * 0.25
            for w in range(nW):
                sel = (tt >= w * dur / nW) & (tt < (w + 1) * dur / nW)
                near2 = np.abs(fs[sel] / f0_curve(P["p2"], tt[sel]) - 1) < 0.05
                if sel.any() and np.median(np.abs(1200 * np.log2(fs[sel] / fr[sel]))) > 80 and near2.mean() > 0.5:
                    P["h2"][w] = (np.asarray(P["h2"][w]) - 4).tolist()
    return best[1]


def main():
    cmd, ref_dir = sys.argv[1], sys.argv[2]
    out_dir = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, "..", "v4", "out", "audio", "match")
    os.makedirs(out_dir, exist_ok=True)
    allp = json.load(open(PARAMS)) if (cmd == "score" and os.path.exists(PARAMS)) else {}
    report = {}
    for name, fn, a, b, (lo1, hi1), (lo2, hi2) in SEGS:
        ref = load(os.path.join(ref_dir, fn), a, b)
        if cmd == "fit":
            P = fit_segment(ref, lo1, hi1, lo2, hi2)
            P = refine(P, ref, lo1, hi1)
            for k in ("f0_track", "f0_ok", "t"): P.pop(k, None)
            allp[name] = P
        P = allp[name]
        syn = synth(P, len(ref) / SR)
        syn = syn / np.max(np.abs(syn)) * 10 ** (-1 / 20)
        wavfile.write(os.path.join(out_dir, f"{name}_ours.wav"), SR, (syn * 32767).astype(np.int16))
        report[name] = score(ref, syn, lo1, hi1)
        print(name, {k: (round(v, 3) if isinstance(v, float) else v) for k, v in report[name].items()})
    if cmd == "fit":
        json.dump(allp, open(PARAMS, "w"), indent=1)
    json.dump(report, open(os.path.join(out_dir, "report.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
