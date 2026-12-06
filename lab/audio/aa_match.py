"""lab/audio/aa_match.py — cocokkan suara tembakan AA SINTESIS SENDIRI ke rekaman referensi, lalu ukur kemiripannya. LAB SAJA.
Referensi (disediakan Nanda 5 Des 2026; TIDAK di-commit, hanya diukur):
  aa1 = film sejarah Flakvierling 38 (tersaturasi berat), aa2 = cuplikan GAME (FlaK 30/38, Flakvierling, FlaK 37, Flak 41, FlaK 36).
Model per segmen (yang disimpan di aa_match_params.json, tanpa sampel audio):
  - cetakan tembakan: daya 48 pita x 13 irisan waktu (0-600 ms), dB; bunyi latar (bed) 48 pita per 1 dtk,
  - waktu & amplitudo tembakan referensi (hanya untuk uji "sama onset") + kuantil jarak tembak (untuk generator),
  - "click": porsi klik koheren fase-minimum di awal tembakan.
Sintesis: 48 pita derau brick-wall x akar daya model (amplop 2,5 ms) + klik. Dibangkitkan dari nol.
Metrik karakter (score2, berbasis galat dB, 10 dB = 0; tidak butuh penjajaran waktu):
  LTAS 1/3 oktaf, SHAPE spektro-temporal terkunci onset 0-250 ms, ATTACK amplop 1 ms 0-120 ms, RHYTHM sebaran jarak tembak.
Kalibrasi 6 Des 2026: air.shot lama 33-56; rekaman senjata lain 58-88; plafon "orakel" (amplop asli referensi) 87-95;
  hold-out vierling_game paruh-2 85,8 vs referensi paruh-1 terhadap paruh-2 84,6.
Pakai: python3 lab/audio/aa_match.py fit REF_DIR [OUT_DIR]"""
import json, os, sys, copy
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
PARAMS = os.path.join(HERE, "aa_match_params.json")
HOP = 120                                  # frame amplop 2,5 ms
NB = 48
EDGES = np.geomspace(40, 16000, NB + 1)
TSL = np.array([0, 2.5, 5, 10, 17.5, 25, 37.5, 55, 80, 120, 180, 280, 420, 600]) / 1000   # batas irisan waktu cetakan (dtk)
# (nama, file, mulai, selesai, jarak min antar tembakan dtk, label)
SEGS = [
    ("vierling_hist", "aa1.wav", 3.8, 11.5, 0.035, "Flakvierling 38 (film sejarah)"),
    ("flak38", "aa2.wav", 4.5, 7.8, 0.12, "2 cm FlaK 38 (game)"),
    ("vierling_game", "aa2.wav", 10.2, 17.6, 0.035, "2 cm Flakvierling 38 (game)"),
    ("flak37", "aa2.wav", 18.8, 23.3, 0.12, "3,7 cm FlaK 37 (game)"),
]


def load(path, a=None, b=None):
    sr, x = wavfile.read(path); x = x.astype(float)
    if x.ndim > 1: x = x.mean(1)
    if np.abs(x).max() > 2: x /= 32768
    return x if a is None else x[int(a * SR):int(b * SR)]


_M = {}


def masks(n):
    """partisi pita brick-wall (tidak tumpang) untuk FFT sepanjang n -> pita saling independen"""
    if n not in _M:
        f = np.fft.rfftfreq(n, 1 / SR); m = np.zeros((NB, len(f)), bool)
        for b in range(NB): m[b] = (f >= (EDGES[b] if b else 0)) & (f < (EDGES[b + 1] if b < NB - 1 else SR))
        _M.clear(); _M[n] = m
    return _M[n]


def bands(x):
    F = np.fft.rfft(x); return np.fft.irfft(masks(len(x)) * F[None], len(x))


def bandpow(x):
    """daya per pita per frame 2,5 ms (NB, nF); penghalus per pita = max(2 ms, 3 periode pusat)"""
    xb = bands(x) ** 2; c = np.sqrt(EDGES[:-1] * EDGES[1:]); nF = len(x) // HOP; out = np.zeros((NB, nF))
    for b in range(NB):
        L = int(max(0.001, 3 / c[b]) * SR); w = np.hanning(L + 2)[1:-1]; w /= w.sum()
        e = signal.fftconvolve(xb[b], w, "same"); out[b] = e[HOP // 2::HOP][:nF]
    return out


# ── deteksi tembakan ────────────────────────────────────────────────────────────
def detect(x, mind, prom=4.0):
    """onset: energi > 800 Hz, halus 2 ms, resolusi 1 ms; puncak prominensi >= prom dB, jarak >= mind;
    waktu onset = titik naik tercepat <= 10 ms sebelum puncak"""
    h = signal.sosfilt(signal.butter(4, 800, "hp", fs=SR, output="sos"), x) ** 2
    k = int(0.002 * SR); e = 10 * np.log10(np.convolve(h, np.ones(k) / k, "same")[::48] + 1e-12)
    pk, _ = signal.find_peaks(e, prominence=prom, distance=max(1, int(mind * 1000)))
    d = np.diff(e, prepend=e[0]); on = []
    for p in pk:
        a = max(0, p - 10); on.append((a + np.argmax(d[a:p + 1])) / 1000)
    return np.array(on)


def f1(a, b, tol=0.015):
    if len(a) == 0 or len(b) == 0: return 0.0
    used = np.zeros(len(b), bool); tp = 0
    for x in a:
        j = np.argmin(np.abs(b - x) + used * 9)
        if abs(b[j] - x) <= tol and not used[j]: used[j] = True; tp += 1
    p, r = tp / len(a), tp / len(b)
    return 0.0 if tp == 0 else 2 * p * r / (p + r)


def slices(oi, nF):
    """per tembakan per irisan waktu: rentang frame [a,b) sampai tembakan berikutnya"""
    ft = HOP / SR; out = []
    for i, o in enumerate(oi):
        nxt = oi[i + 1] if i + 1 < len(oi) else nF; row = []
        for s in range(len(TSL) - 1):
            a = o + int(round(TSL[s] / ft)); b = min(o + max(int(round(TSL[s + 1] / ft)), int(round(TSL[s] / ft)) + 1), nxt, nF)
            row.append((a, b) if b > a else None)
        out.append(row)
    return out


# ── fitting ─────────────────────────────────────────────────────────────────────
def fit(x, mind):
    Pb = bandpow(x); nF = Pb.shape[1]; ft = HOP / SR; on = detect(x, mind)
    oi = np.clip(np.round(on / ft).astype(int), 0, nF - 1)
    nW = max(1, int(round(len(x) / SR))); L = nF // nW
    bed = np.array([np.percentile(Pb[:, w * L:(w + 1) * L], 10, axis=1) for w in range(nW)])
    nT = len(TSL) - 1; acc = [[] for _ in range(nT)]
    for row in slices(oi, nF):
        for s, ab in enumerate(row):
            if ab: acc[s].append(Pb[:, ab[0]:ab[1]].mean(1))
    T = np.zeros((nT, NB))
    for s in range(nT): T[s] = np.median(np.array(acc[s]), 0) if acc[s] else T[s - 1] * 0.3
    T = np.maximum(T - bed.mean(0), T * 0.05)
    pkE = np.array([Pb[:, o:o + 4].sum() for o in oi]); amp = pkE / np.median(pkE)
    ioi = np.diff(on)
    return dict(T=(10 * np.log10(T + 1e-20)).tolist(), bed=(10 * np.log10(bed + 1e-20)).tolist(), on=on.tolist(), amp=np.clip(amp, 0.1, 10).tolist(),
                ioi_med=float(np.median(ioi)) if len(ioi) else 0.0, ioi_iqr=float(np.subtract(*np.percentile(ioi, [75, 25]))) if len(ioi) > 3 else 0.0)


def hat(x, knots):
    """basis topi (interpolasi linear) pada titik knots -> (len(knots), len(x))"""
    return np.array([np.interp(x, knots, np.eye(len(knots))[j]) for j in range(len(knots))])


def shot_basis(Pm, nF):
    """(nT, nF): jumlah a_i * topi_s(t - t_i) untuk semua tembakan"""
    ft = HOP / SR; tc = (TSL[:-1] + TSL[1:]) / 2; k = np.arange(0, int(TSL[-1] / ft)); H = hat(k * ft, tc)
    H[:, k * ft < tc[0]] = 0; H[0, k * ft < tc[0]] = 1          # sebelum pusat irisan pertama: nilai irisan pertama
    H[:, k * ft > tc[-1]] *= np.clip((TSL[-1] - k[k * ft > tc[-1]] * ft) / (TSL[-1] - tc[-1]), 0, 1)
    M = np.zeros((len(tc), nF))
    for o, a in zip(Pm["on"], Pm["amp"]):
        idx = int(round(o / ft)) + k; ok = (idx >= 0) & (idx < nF)
        M[:, idx[ok]] += a * H[:, ok]
    return M


def bed_basis(nW, nF):
    return hat(np.arange(nF), (np.arange(nW) + 0.5) * nF / nW)


def band_gain(Pm, nF):
    T = 10 ** (np.asarray(Pm["T"]) / 10); bed = 10 ** (np.asarray(Pm["bed"]) / 10)
    return T.T @ shot_basis(Pm, nF) + bed.T @ bed_basis(len(bed), nF)


def kern(b):
    c = np.sqrt(EDGES[b] * EDGES[b + 1]); L = int(max(0.001, 3 / c) * SR); w = np.hanning(L + 2)[1:-1]
    m = max(1, int(round(L / HOP))); kk = np.hanning(m + 2)[1:-1]; return kk / kk.sum()


def solve(Pm, Rb, rounds=4):
    """least-squares tak-negatif berbobot (≈ galat relatif/dB): T & bed per pita, lalu amplitudo tembakan"""
    from scipy.optimize import nnls
    nF = Rb.shape[1]; nW = len(Pm["bed"]); Bb = bed_basis(nW, nF)
    for r in range(rounds):
        Ms = shot_basis(Pm, nF); T = np.zeros((Ms.shape[0], NB)); bed = np.zeros((nW, NB))
        for b in range(NB):
            kk = kern(b); X = np.vstack([Ms, Bb]); X = np.array([np.convolve(row, kk, "same") for row in X])
            w = 1 / (np.convolve(Rb[b], np.ones(9) / 9, "same") + Rb[b].mean() * 1e-3)
            sol, _ = nnls((X * w).T, Rb[b] * w, maxiter=2000)
            T[:, b] = sol[:Ms.shape[0]]; bed[:, b] = sol[Ms.shape[0]:]
        Pm["T"] = (10 * np.log10(T + 1e-20)).tolist(); Pm["bed"] = (10 * np.log10(bed + 1e-20)).tolist()
        # amplitudo: tiap tembakan = satu kolom (cetakan tergeser), semua pita digabung, bobot relatif
        ft = HOP / SR; Tl = T; k = np.arange(0, int(TSL[-1] / ft)); one = dict(on=[0.0], amp=[1.0])
        S1 = Tl.T @ shot_basis(one, len(k))                                   # (NB, len(k))
        resid = Rb - bed.T @ Bb; amps = np.array(Pm["amp"]); w = 1 / (Rb + Rb.mean(1, keepdims=True) * 1e-3)
        cols = []
        for o in Pm["on"]:
            c = np.zeros((NB, nF)); idx = int(round(o / ft)) + k; ok = (idx >= 0) & (idx < nF); c[:, idx[ok]] = S1[:, ok]; cols.append((c * w).ravel())
        A_ = np.array(cols).T; sol, _ = nnls(A_, (resid * w).ravel(), maxiter=3000)
        Pm["amp"] = np.clip(sol, 0.05, 20).tolist()
    return Pm


def minphase(mag):
    """respons impuls fase-minimum dari magnitudo (rfft) via kepstrum"""
    n = 2 * (len(mag) - 1); c = np.fft.irfft(np.log(np.maximum(mag, 1e-9)), n)
    w = np.zeros(n); w[0] = 1; w[1:n // 2] = 2; w[n // 2] = 1
    return np.fft.irfft(np.exp(np.fft.rfft(c * w)), n)


def click(Pm, L=1024):
    """klik koheren: spektrum = cetakan irisan pertama (per pita), fase minimum, dinormalisasi energi 1"""
    T0 = 10 ** (np.asarray(Pm["T"])[0] / 10); f = np.fft.rfftfreq(L, 1 / SR); c = np.sqrt(EDGES[:-1] * EDGES[1:])
    mag = np.sqrt(np.exp(np.interp(np.log(np.clip(f, 20, None)), np.log(c), np.log(T0 + 1e-30))))
    h = minphase(mag) * np.hanning(2 * L)[L:]; return h / np.sqrt((h ** 2).sum() + 1e-20)


def synth(Pm, n, seed=7):
    """sintesis domain waktu: tiap pita = derau pita x sqrt(daya model), amplop 2,5 ms; + klik koheren per tembakan"""
    nF = n // HOP; G = band_gain(Pm, nF); tf = np.arange(nF) * HOP + HOP // 2; ts = np.arange(n)
    nb = bands(np.random.default_rng(seed).standard_normal(n)); nb /= np.sqrt((nb ** 2).mean(1, keepdims=True)) + 1e-12; y = np.zeros(n)
    for b in range(NB): y += nb[b] * np.sqrt(np.interp(ts, tf, G[b]))
    ck = Pm.get("click", 0.0)
    if ck > 0:
        h = click(Pm); e0 = np.sqrt((10 ** (np.asarray(Pm["T"])[0] / 10)).sum() * HOP * 2)
        for o, a in zip(Pm["on"], Pm["amp"]):
            i = int(round(o * SR))
            if 0 <= i < n: m = min(len(h), n - i); y[i:i + m] += ck * np.sqrt(a) * e0 * h[:m]
    return y


# ── utilitas metrik ─────────────────────────────────────────────────────────────
def corr(a, b):
    a = a - a.mean(); b = b - b.mean(); return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-12))


def third_oct(x):
    f, Pw = signal.welch(x, SR, nperseg=8192)
    c = 1000 * 2 ** (np.arange(-14, 12) / 3); c = c[(c >= 50) & (c <= 12000)]
    return np.array([10 * np.log10(Pw[(f >= ci * 2 ** (-1 / 6)) & (f < ci * 2 ** (1 / 6))].sum() + 1e-20) for ci in c])


# ── generator produk (waktu tembak sendiri, bukan salinan pola referensi) ──────────
def rhythm_stats(on):
    ioi = np.diff(on)
    return dict(ioi_q=np.quantile(ioi, np.linspace(0, 1, 21)).tolist() if len(ioi) > 2 else [0.1] * 21)


def gen_times(Pm, dur, seed):
    g = np.random.default_rng(seed); q = np.asarray(Pm["ioi_q"]); t = [g.uniform(0, q[10])]; aq = np.quantile(Pm["amp"], np.linspace(0, 1, 21))
    while t[-1] < dur: t.append(t[-1] + float(np.interp(g.random(), np.linspace(0, 1, 21), q)))
    t = np.array(t[:-1]); amp = np.interp(g.random(len(t)), np.linspace(0, 1, 21), aq)
    return t, amp


def generate(Pm, dur, seed=11):
    t, amp = gen_times(Pm, dur, seed); P2 = dict(Pm, on=t.tolist(), amp=amp.tolist()); return synth(P2, int(dur * SR), seed)


# ── metrik karakter (tanpa penjajaran waktu) ────────────────────────────────────
def locked(x, mind, span=0.25):
    """rata-rata log-daya 32 pita x frame 2,5 ms, terkunci pada onset (0..span)"""
    Pb = bandpow(x); on = detect(x, mind); ft = HOP / SR; m = int(span / ft); acc = []
    for o in on:
        i = int(round(o / ft))
        if i + m <= Pb.shape[1]: acc.append(Pb[:, i:i + m])
    return 10 * np.log10(np.mean(acc, 0) + 1e-20) if acc else np.zeros((NB, m)), on


def env1ms(x, on, span=0.12):
    h = signal.sosfilt(signal.butter(2, 200, "hp", fs=SR, output="sos"), x) ** 2
    k = 48; e = np.convolve(h, np.ones(k) / k, "same")[::48]; m = int(span * 1000); acc = []
    for o in on:
        i = int(round(o * 1000))
        if i + m <= len(e): acc.append(e[i:i + m])
    return 10 * np.log10(np.mean(acc, 0) + 1e-20) if acc else np.zeros(m)


def rhythm_sim(a, b):
    """kemiripan sebaran jarak antar tembakan: 1 - EMD/rata-rata, di skala log"""
    if len(a) < 3 or len(b) < 3: return 0.0
    la, lb = np.log(np.diff(a)), np.log(np.diff(b)); q = np.linspace(0.05, 0.95, 19)
    return float(max(0.0, 1 - np.mean(np.abs(np.quantile(la, q) - np.quantile(lb, q))) / 0.5))


def dbsim(a, b, scale=10.0):
    """1 - galat RMS (dB) setelah samakan rata-rata, dibagi skala (10 dB = 0)"""
    d = (a - a.mean()) - (b - b.mean()); return float(max(0.0, 1 - np.sqrt(np.mean(d ** 2)) / scale))


def score2(ref, syn, mind):
    """metrik karakter: LTAS (1/3 oktaf), SHAPE (spektro-temporal terkunci onset 0-250 ms),
    ATTACK (amplop 1 ms 0-120 ms), RHYTHM (sebaran jarak tembak). Semua berbasis galat dB."""
    syn = syn * np.sqrt(np.mean(ref ** 2) / (np.mean(syn ** 2) + 1e-20))
    m1 = dbsim(third_oct(ref), third_oct(syn))
    Lr, onr = locked(ref, mind); Ls, ons = locked(syn, mind); m2 = dbsim(Lr.ravel(), Ls.ravel())
    m3 = dbsim(env1ms(ref, onr), env1ms(syn, ons))
    m4 = rhythm_sim(onr, ons)
    return dict(LTAS=m1, SHAPE=m2, ATTACK=m3, RHYTHM=m4, skor=100 * float(np.mean([m1, m2, m3, m4])))


# ── koreksi berulang v2 (stabil: hanya gain per pita & bentuk terkunci onset) ──────
def refine2(Pm, ref, mind, iters=6, verbose=True):
    Rb = bandpow(ref); Lr, onr = locked(ref, mind); best = (-1, None)
    for ck in (0.0, 0.5, 1.0, 2.0):
        P = copy.deepcopy(Pm); P["click"] = ck
        for it in range(iters + 1):
            y = synth(P, len(ref)); y *= np.sqrt(np.mean(ref ** 2) / (np.mean(y ** 2) + 1e-20)); q = score2(ref, y, mind)
            if verbose: print(f"  klik {ck} iter {it}: {q['skor']:.2f} " + " ".join(f"{k}={v:.3f}" for k, v in q.items() if k != "skor"), flush=True)
            if q["skor"] > best[0]: best = (q["skor"], copy.deepcopy(P))
            if it == iters: break
            Sb = bandpow(y); g = 10 * np.log10(Rb.mean(1) / (Sb.mean(1) + 1e-30))           # gain per pita
            Ls, _ = locked(y, mind); m = min(Lr.shape[1], Ls.shape[1]); ft = HOP / SR
            Tn = np.asarray(P["T"]) + 0.5 * g[None]; bed = np.asarray(P["bed"]) + 0.5 * g[None]
            for s_ in range(len(TSL) - 1):                                                   # bentuk terkunci onset
                a_, b_ = int(TSL[s_] / ft), max(int(TSL[s_ + 1] / ft), int(TSL[s_] / ft) + 1)
                if b_ <= m:
                    d = (Lr[:, a_:b_].mean(1) - Ls[:, a_:b_].mean(1)); d -= d.mean() * 0       # beda dB
                    Tn[s_] += 0.5 * np.clip(d - g, -8, 8)
            P["T"] = Tn.tolist(); P["bed"] = bed.tolist()
    return best[1]


# ── koreksi berulang ────────────────────────────────────────────────────────────
def refine(Pm, ref, mind, iters=10):
    n = len(ref); Rb = bandpow(ref); nF = Rb.shape[1]; ft = HOP / SR; best = (-1, None)
    for it in range(iters + 1):
        y = synth(Pm, n); y *= np.sqrt(np.mean(ref ** 2) / (np.mean(y ** 2) + 1e-20))
        q = score(ref, y, mind); print(f"  iter {it}: {q['skor']:.2f}  " + " ".join(f"{k}={v:.3f}" for k, v in q.items() if k != "skor"), flush=True)
        if q["skor"] > best[0]: best = (q["skor"], copy.deepcopy(Pm))
        if it == iters: break
        Sb = bandpow(y); oi = np.clip(np.round(np.asarray(Pm["on"]) / ft).astype(int), 0, nF - 1); sl = slices(oi, nF)
        Tn = np.asarray(Pm["T"])
        for s in range(len(TSL) - 1):
            r_ = [Rb[:, ab[0]:ab[1]].mean(1) for row in sl for ab in [row[s]] if ab]
            s_ = [Sb[:, ab[0]:ab[1]].mean(1) for row in sl for ab in [row[s]] if ab]
            if r_: Tn[s] += 0.7 * np.clip(10 * np.log10(np.mean(r_, 0) + 1e-20) - 10 * np.log10(np.mean(s_, 0) + 1e-20), -10, 10)
        Pm["T"] = Tn.tolist()
        bed = np.asarray(Pm["bed"]); nW = len(bed); L = nF // nW
        # bed: bandingkan persentil 10 (lantai) ref vs sintesis
        for w in range(nW):
            sl_ = slice(w * L, (w + 1) * L)
            bed[w] += 0.7 * np.clip(10 * np.log10(np.percentile(Rb[:, sl_], 10, axis=1) + 1e-20) - 10 * np.log10(np.percentile(Sb[:, sl_], 10, axis=1) + 1e-20), -10, 10)
        Pm["bed"] = bed.tolist()
        amp = np.asarray(Pm["amp"])
        for i, o in enumerate(oi):
            amp[i] *= np.clip((Rb[:, o:o + 6].sum() / (Sb[:, o:o + 6].sum() + 1e-20)) ** 0.7, 0.5, 2.0)
        Pm["amp"] = amp.tolist()
    return best[1]


def main():
    cmd, ref_dir = sys.argv[1], sys.argv[2]
    out_dir = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, "..", "v4", "out", "audio", "aa_match")
    os.makedirs(out_dir, exist_ok=True)
    only = sys.argv[4].split(",") if len(sys.argv) > 4 else None
    allp = json.load(open(PARAMS)) if os.path.exists(PARAMS) and (cmd == "score" or only) else {}
    rep = {}
    for name, fn, a, b, mind, label in SEGS:
        if only and name not in only: continue
        ref = load(os.path.join(ref_dir, fn), a, b); print(f"== {name} ({label})", flush=True)
        if cmd == "fit":
            P0 = fit(ref, mind); P0.update(rhythm_stats(detect(ref, mind))); allp[name] = refine2(P0, ref, mind)
        y = synth(allp[name], len(ref)); y = y / (np.abs(y).max() + 1e-12) * 10 ** (-1 / 20)
        wavfile.write(os.path.join(out_dir, f"{name}_ours.wav"), SR, (y * 32767).astype(np.int16))
        rep[name] = dict(sama_onset=score2(ref, y, mind), generator=score2(ref, generate(allp[name], len(ref) / SR), mind)); print(name, {k: {kk: round(vv, 3) for kk, vv in v.items()} for k, v in rep[name].items()}, flush=True)
    if cmd == "fit": json.dump(allp, open(PARAMS, "w"))
    json.dump(rep, open(os.path.join(out_dir, "report.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
