"""lab/audio/aa_single.py — SATU tembakan AA (bukan rentetan), cocok-referensi. LAB SAJA.
Arahan Nanda (6 Des 2026): "buat 1 suara tembakan saja ... cuma boom berat 1/3 dan 1 boom ringan 2/3, rentetannya nanti".
  BERAT  (1/3) <- vierling_hist (aa1, film sejarah Flakvierling 38)
  RINGAN (2/3) <- vierling_game (aa2, game; analisis saja)
Masalah: di referensi tembakan saling tumpang (jarak ±49 ms), tidak ada satu tembakan yang terdengar sendirian.
Cara: dekonvolusi di domain daya-pita. Daya 48 pita referensi (frame 2,5 ms) dimodelkan sebagai
  P_b(t) = sum_i a_i * h_b(t - t_i) + latar_b(t),
dengan t_i, a_i = waktu & kekuatan tiap tembakan yang terdeteksi. h_b (respons SATU tembakan, 0-500 ms, 26 simpul log)
dicari per pita dengan kuadrat-terkecil non-negatif + penghalus. Jarak tembak yang tidak teratur (IQR ±20 ms)
membuat h bisa dipisahkan dari tumpang-tindihnya.
Sintesis satu tembakan: derau pita x akar h_b + dentuman koheren fase-minimum (porsi `coh`) + saturasi (`drive`).
Uji: satu tembakan sintesis ditaruh di waktu tembakan referensi (derau baru tiap tembakan) lalu dibandingkan
dengan referensi: LTAS, SHAPE, ATTACK, AMPDIST, BERAT (RHYTHM tidak dihitung karena waktunya sama).
Hanya angka yang disimpan (aa_single_params.json). Pakai: python3 lab/audio/aa_single.py fit REF_DIR OUT_DIR"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.optimize import nnls
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import aa_match as A
import aa_grain as AG
from mixer import _w

SR = A.SR; NB = A.NB; HOP = A.HOP; FT = HOP / SR
PARAMS = os.path.join(HERE, "aa_single_params.json")
KN = np.concatenate([[0, 0.0025, 0.005, 0.0075, 0.01, 0.0125], np.geomspace(0.016, 0.5, 20)])   # simpul waktu respons
SEGS = {"berat": ("vierling_hist", "aa1.wav", 3.8, 11.5, 0.035), "ringan": ("vierling_game", "aa2.wav", 10.2, 17.6, 0.035)}
LEN = 0.55


def design(on, amp, nF):
    k = np.arange(int(KN[-1] / FT) + 1); H = A.hat(k * FT, KN); M = np.zeros((len(KN), nF))
    for o, a in zip(on, amp):
        idx = int(round(o / FT)) + k; ok = (idx >= 0) & (idx < nF); M[:, idx[ok]] += a * H[:, ok]
    return M


def deconv(x, mind, lam=0.3):
    """latar = persentil-10 per jendela 1 dtk (tetap, seperti aa_match.fit); h dicari dari sisa di atas latar"""
    Pb = A.bandpow(x); nF = Pb.shape[1]; on = A.detect(x, mind); oi = np.clip(np.round(on / FT).astype(int), 0, nF - 1)
    amp = np.array([Pb[:, o:o + 4].sum() for o in oi]); amp = np.clip(amp / np.median(amp), 0.2, 5)
    nW = max(1, int(round(len(x) / SR))); L = nF // nW
    bedw = np.array([np.percentile(Pb[:, w * L:(w + 1) * L], 10, axis=1) for w in range(nW)]); bed = bedw.T @ A.bed_basis(nW, nF)
    M = design(on, amp, nF).T; D2 = np.diff(np.eye(len(KN)), 2, axis=0) * np.linspace(0.2, 1.5, len(KN) - 2)[:, None]
    h = np.zeros((NB, len(KN))); res = []
    for b in range(NB):
        y = np.maximum(Pb[b] - bed[b], 0); s = np.mean(y) + 1e-20
        c, _ = nnls(np.vstack([M, lam * D2 * np.sqrt(len(y) / len(D2))]), np.concatenate([y / s, np.zeros(len(D2))]))
        h[b] = c * s; fit = M @ h[b] + bed[b]; res.append(float(np.sqrt(np.mean((10 * np.log10(fit + 1e-20) - 10 * np.log10(Pb[b] + 1e-20)) ** 2))))
    return h, on, amp, float(np.median(res))


def shot(P, seed=0):
    """satu tembakan (n = LEN dtk) dari parameter"""
    n = int(LEN * SR); h = np.asarray(P["h"]); t = np.arange(n) / SR
    E = np.exp(np.array([np.interp(t, KN, np.log(h[b] + 1e-30)) for b in range(NB)])); E[:, t > KN[-1]] = 0
    E *= np.clip((LEN - t) / 0.05, 0, 1)[None]
    nb = A.bands(np.random.default_rng(seed).standard_normal(n)); nb /= np.sqrt((nb ** 2).mean(1, keepdims=True)) + 1e-12
    y = (nb * np.sqrt(E)).sum(0)
    if P.get("coh", 0) > 0:                                                        # dentuman koheren: spektrum 0-5 ms, fase minimum
        L = 2048; f = np.fft.rfftfreq(L, 1 / SR); c = np.sqrt(A.EDGES[:-1] * A.EDGES[1:]); h0 = h[:, :3].mean(1)
        mag = np.sqrt(np.exp(np.interp(np.log(np.clip(f, 20, None)), np.log(c), np.log(h0 + 1e-30))))
        k = A.minphase(mag) * np.hanning(2 * L)[L:]; k /= np.sqrt((k ** 2).sum()) + 1e-20
        e0 = np.sqrt(h0.sum() * HOP * 2); y[:L] += P["coh"] * e0 * k
    return AG.saturate(y, P.get("drive", 0.0))


def burst(P, on, amp, n, bed=None):
    """uji: tembakan tunggal ditaruh di waktu referensi (derau baru per tembakan; saturasi per tembakan sudah di dalam shot)"""
    y = np.zeros(n); V = [shot(P, s) for s in range(12)]; g = np.random.default_rng(3)
    for o, a in zip(on, amp):
        i = int(round(o * SR)); s = V[g.integers(12)]; m = min(len(s), n - i)
        if m > 0: y[i:i + m] += np.sqrt(a) * s[:m]
    if bed is not None: y = y + bed * np.sqrt(np.mean(y ** 2)) * P.get("bedg", 0.0)
    return y


def score(ref, syn, mind):
    q = AG.score3(ref, syn, mind); keys = ("LTAS", "SHAPE", "ATTACK", "AMPDIST", "BERAT")
    q["skor1"] = 100 * float(np.mean([q[k] for k in keys])); return q


def clean_T(T, tau0=0.145, cut=0.046):
    """cetakan aa_grain: irisan setelah ±46 ms (jarak tembak median 49 ms) tercemar kepala tembakan berikutnya.
    Ganti dengan peluruhan eksponensial yang melanjutkan level irisan 37,5-55 ms. tau0 = peluruhan energi yang
    terukur di ujung rentetan vierling game (17,6-18,6 dtk: ±30 dB/dtk), pita tinggi lebih cepat."""
    T = np.array(T, float); tc = (A.TSL[:-1] + A.TSL[1:]) / 2; c = np.sqrt(A.EDGES[:-1] * A.EDGES[1:])
    tau = np.clip(tau0 * (1000 / c) ** 0.3, 0.04, 0.35); j = int(np.searchsorted(tc, cut)) - 1
    for s_ in range(j + 1, len(tc)):
        dec = T[j] - 10 * np.log10(np.e) * (tc[s_] - tc[j]) / tau
        T[s_] = np.minimum(T[s_], dec)
    return T


def grain_P(name, G, tau0):
    P = dict(G[name], bed_on=False); P["T"] = clean_T(P["T"], tau0).tolist() if tau0 else P["T"]; return P


def main():
    """v2: cetakan aa_grain dibersihkan ekornya (dekonvolusi penuh v1 gagal, lihat README)"""
    ref_dir, out = sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True); allp = {}; G = json.load(open(AG.PARAMS))
    for lab, (name, fn, a, b, mind) in SEGS.items():
        ref = A.load(os.path.join(ref_dir, fn), a, b); n = len(ref); on = A.detect(ref, mind)
        Pb = A.bandpow(ref); oi = np.clip(np.round(on / FT).astype(int), 0, Pb.shape[1] - 1); amp = np.array([Pb[:, o:o + 4].sum() for o in oi]); amp = np.clip(amp / np.median(amp), 0.2, 5)
        bed = A.synth(dict(G[name], on=[], amp=[]), n, 5); bed /= np.sqrt(np.mean(bed ** 2)) + 1e-12; wr, _ = AG.weight(ref, mind)
        res = []
        for tau0 in (None, 0.08, 0.145, 0.25):
            for bedg in (0.0, 0.25, 0.5):
                P = grain_P(name, G, tau0); y = AG.synth(P, n, 7, on.tolist(), amp.tolist()); y = y + bed * np.sqrt(np.mean(y ** 2)) * bedg
                q = score(ref, y, mind); ws, _ = AG.weight(y, mind); res.append((q["skor1"], tau0, bedg, q, ws))
                print(f"  {lab} tau {tau0} bed {bedg}: {q['skor1']:.1f}  " + " ".join(f"{k}={q[k]:.2f}" for k in ("LTAS", "SHAPE", "ATTACK", "AMPDIST", "BERAT")) + f" berat {ws:.2f}/{wr:.2f}", flush=True)
        old = max((r for r in res if r[1] is None), key=lambda r: r[0]); cb = max((r for r in res if r[1] is not None), key=lambda r: r[0]); cl = max(res, key=lambda r: r[0])
        print(f"== {lab}: cetakan utuh {old[0]:.1f}, ekor-bersih terbaik {cb[0]:.1f} (tau {cb[1]}) -> dipakai tau {cl[1]}", flush=True)
        P = grain_P(name, G, cl[1]); allp[lab] = dict(ref=name, T=P["T"], boom=P.get("boom", 0), click=P.get("click", 0), drive=P.get("drive", 0), tau0=cl[1],
                                                      skor1=round(cl[0], 1), skor_lama=round(old[0], 1), berat_ref=round(wr, 3), berat_sin=round(cl[4], 3))
        y = AG.synth(P, int(AG.GL * 1.0), 1001, [0.0], [1.0]); y = y / np.abs(y).max() * 0.7
        pad = np.zeros(int(0.5 * SR)); _w(f"{out}/aa_satu_{lab}.wav", np.stack([np.concatenate([pad, y, pad])] * 2))
    json.dump(allp, open(PARAMS, "w"))


# ── v3: dentuman parametrik (hentakan <=2 ms, 4 kelompok pita meluruh sendiri-sendiri, ekor, dentum koheren, saturasi) ──
GRP = [(0, 250), (250, 1000), (1000, 4000), (4000, 20000)]
PK = ["tau_lo", "tau_lm", "tau_hm", "tau_hi", "g_lm", "g_hm", "g_hi", "tail_db", "tau_tail", "coh", "drive"]
LO = dict(tau_lo=0.015, tau_lm=0.005, tau_hm=0.002, tau_hi=0.001, g_lm=-15, g_hm=-15, g_hi=-15, tail_db=-40, tau_tail=0.05, coh=0, drive=0)
HI = dict(tau_lo=0.25, tau_lm=0.15, tau_hm=0.08, tau_hi=0.05, g_lm=15, g_hm=15, g_hi=15, tail_db=-6, tau_tail=0.6, coh=4, drive=6)


def boom_shot(P, seed=0, n=None):
    n = n or int(LEN * SR); t = np.arange(n) / SR; c = np.sqrt(A.EDGES[:-1] * A.EDGES[1:]); T0 = 10 ** (np.asarray(P["T0"]) / 10)
    nb = A.bands(np.random.default_rng(seed).standard_normal(n)); nb /= np.sqrt((nb ** 2).mean(1, keepdims=True)) + 1e-12
    att = np.clip(t / 0.0015, 0, 1); y = np.zeros(n)
    taus = [P["tau_lo"], P["tau_lm"], P["tau_hm"], P["tau_hi"]]; gs = [0.0, P["g_lm"], P["g_hm"], P["g_hi"]]
    tail = 10 ** (P["tail_db"] / 20) * np.exp(-t / P["tau_tail"])
    for b in range(NB):
        g = next(i for i, (lo, hi) in enumerate(GRP) if lo <= c[b] < hi)
        env = att * np.maximum(np.exp(-t / taus[g]), tail * np.exp(-t * c[b] / 20000)) * 10 ** (gs[g] / 20)
        y += nb[b] * np.sqrt(T0[b]) * env
    if P["coh"] > 0:
        L = 2048; f = np.fft.rfftfreq(L, 1 / SR); mag = np.sqrt(np.exp(np.interp(np.log(np.clip(f, 20, None)), np.log(c), np.log(T0 + 1e-30)))) * (f < 400)
        k = A.minphase(mag + 1e-6) * np.hanning(2 * L)[L:]; k /= np.sqrt((k ** 2).sum()) + 1e-20
        y[:L] += P["coh"] * np.sqrt(T0.sum() * HOP * 2) * k * 0.5
    y *= np.clip((t[-1] - t) / 0.03, 0, 1)
    return AG.saturate(y, P["drive"])


def boom_burst(P, on, amp, n, bed, bedg):
    V = [boom_shot(P, s) for s in range(8)]; y = np.zeros(n); g = np.random.default_rng(3)
    for o, a in zip(on, amp):
        i = int(round(o * SR)); s_ = V[g.integers(8)]; m = min(len(s_), n - i)
        if m > 0: y[i:i + m] += np.sqrt(a) * s_[:m]
    return y + bed * np.sqrt(np.mean(y ** 2)) * bedg


def fit_boom(ref, mind, T0, drive0, on, amp, bed, iters=110, seed=1):
    rng = np.random.default_rng(seed)
    P = dict(T0=T0, tau_lo=0.07, tau_lm=0.03, tau_hm=0.012, tau_hi=0.006, g_lm=0, g_hm=0, g_hi=0, tail_db=-20, tau_tail=0.2, coh=1.0, drive=drive0)
    def ev(P, bedg): return score(ref, boom_burst(P, on, amp, len(ref), bed, bedg), mind)["skor1"]
    best = max(((ev(P, bg), bg) for bg in (0.0, 0.25)), key=lambda r: r[0]); sc, bedg = best; step = 0.35
    for it in range(iters):
        Q = dict(P)
        for k in rng.choice(PK, 3, replace=False):
            lo, hi = LO[k], HI[k]
            if k.startswith("tau"): Q[k] = float(np.clip(Q[k] * np.exp(rng.normal(0, step * 1.2)), lo, hi))
            else: Q[k] = float(np.clip(Q[k] + rng.normal(0, step * (hi - lo) / 4), lo, hi))
        s2 = ev(Q, bedg)
        if s2 > sc: P, sc = Q, s2; print(f"    it {it}: {sc:.1f}", flush=True)
        if it % 30 == 29: step *= 0.7
    return P, sc, bedg


def main3():
    ref_dir, out = sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True); G = json.load(open(AG.PARAMS)); allp = {}
    for lab, (name, fn, a, b, mind) in SEGS.items():
        ref = A.load(os.path.join(ref_dir, fn), a, b); n = len(ref); on = A.detect(ref, mind)
        Pb = A.bandpow(ref); oi = np.clip(np.round(on / FT).astype(int), 0, Pb.shape[1] - 1); amp = np.array([Pb[:, o:o + 4].sum() for o in oi]); amp = np.clip(amp / np.median(amp), 0.2, 5)
        bed = A.synth(dict(G[name], on=[], amp=[]), n, 5); bed /= np.sqrt(np.mean(bed ** 2)) + 1e-12; wr, _ = AG.weight(ref, mind)
        T0 = np.asarray(G[name]["T"])[:3].mean(0).tolist()
        P, sc, bedg = fit_boom(ref, mind, T0, G[name].get("drive", 0.0), on, amp, bed)
        q = score(ref, boom_burst(P, on, amp, n, bed, bedg), mind); ws, _ = AG.weight(boom_burst(P, on, amp, n, bed, bedg), mind)
        print(f"== {lab}: dentuman parametrik {sc:.1f}  " + " ".join(f"{k}={q[k]:.2f}" for k in ("LTAS", "SHAPE", "ATTACK", "AMPDIST", "BERAT")) + f" berat {ws:.2f}/{wr:.2f}  " + " ".join(f"{k}={P[k]:.3g}" for k in PK), flush=True)
        allp[lab] = dict(P, ref=name, bedg=bedg, skor1=round(sc, 1), berat_ref=round(wr, 3), berat_sin=round(ws, 3))
        y = boom_shot(P, 1001); y = y / np.abs(y).max() * 0.7; pad = np.zeros(int(0.5 * SR)); _w(f"{out}/aa_satu_{lab}.wav", np.stack([np.concatenate([pad, y, pad])] * 2))
    json.dump(allp, open(PARAMS, "w"))


if __name__ == "__main__":
    main3() if sys.argv[1] == "boom" else main()
