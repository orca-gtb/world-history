"""lab/audio/aa_grain.py — tembakan AA v2: tiap tembakan = butir bunyi tersendiri (dentuman + krak + ekor) + saturasi. LAB SAJA.
Koreksi dari telinga Nanda (6 Des 2026): versi aa_match grafik energinya cocok, tapi bunyinya seperti mesin, karena
satu aliran derau kontinu dipakai untuk semua tembakan (pola acak derau mendominasi; bentuk gelombang vierling film dan game
versi kita hampir identik). Di sini:
  * butir per tembakan: derau baru per butir, dibentuk cetakan spektro-temporal (T dari aa_match_params.json),
  * dentuman koheren: denyut fase-minimum dari spektrum irisan awal pita < 400 Hz, diberi bobot "boom",
  * saturasi: y = tanh(drive*y)/tanh(drive), drive dicari supaya faktor puncak (crest) & sebaran amplitudo sama dengan rekaman,
  * indeks berat dentuman (0 = sangat berat, 1 = sangat ringan) dari pusat-massa spektrum dentuman + panjang ekor bass.
Hanya angka yang disimpan (aa_grain_params.json). Pakai: python3 lab/audio/aa_grain.py fit REF_DIR"""
import json, os, sys, copy
import numpy as np
from scipy import signal
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import aa_match as A

SR = A.SR; NB = A.NB; TSL = A.TSL; PARAMS = os.path.join(HERE, "aa_grain_params.json")
GL = int(0.45 * SR)                                         # panjang butir


def grain_env(T):
    """(NB, GL) amplop daya per pita untuk satu tembakan (interpolasi log antar pusat irisan)"""
    t = np.arange(GL) / SR; tc = (TSL[:-1] + TSL[1:]) / 2; Tl = np.log(10 ** (np.asarray(T) / 10) + 1e-30)
    E = np.exp(np.array([np.interp(t, tc, Tl[:, b]) for b in range(NB)]))
    E[:, t > TSL[-1] - 0.05] *= np.clip((TSL[-1] - t[t > TSL[-1] - 0.05]) / 0.05, 0, 1)[None]; return E


def grains(Pm, k=12, seed=5):
    """k butir berbeda (derau baru tiap butir) + dentuman koheren"""
    E = grain_env(Pm["T"]); out = []; boom = Pm.get("boom", 0.0); h = A.click(Pm) if boom > 0 else None
    e0 = np.sqrt((10 ** (np.asarray(Pm["T"])[0] / 10)).sum() * A.HOP * 2)
    for j in range(k):
        nb = A.bands(np.random.default_rng(seed * 100 + j).standard_normal(GL)); nb /= np.sqrt((nb ** 2).mean(1, keepdims=True)) + 1e-12
        g = (nb * np.sqrt(E)).sum(0)
        if h is not None: m = min(len(h), GL); g[:m] += boom * e0 * h[:m] * (1 + 0.1 * np.random.default_rng(j).standard_normal())
        out.append(g)
    return out


def saturate(y, drive):
    if drive <= 0.05: return y
    s = np.abs(y).max() + 1e-12; return np.tanh(drive * y / s) / np.tanh(drive) * s


def synth(Pm, n, seed=7, on=None, amp=None):
    on = Pm["on"] if on is None else on; amp = Pm["amp"] if amp is None else amp
    G = grains(Pm, seed=seed); y = np.zeros(n); rng = np.random.default_rng(seed)
    for o, a in zip(on, amp):
        i = int(round(o * SR)); g = G[rng.integers(len(G))]
        if 0 <= i < n: m = min(GL, n - i); y[i:i + m] += np.sqrt(a) * g[:m]
    if Pm.get("bed_on", True):                                                       # bunyi latar kontinu (hanya untuk uji)
        P2 = dict(Pm, on=[], amp=[]); y += A.synth(P2, n, seed + 1)
    return saturate(y, Pm.get("drive", 0.0))


def generate(Pm, dur, seed=11, bed=False):
    t, a = A.gen_times(Pm, dur, seed); return synth(dict(Pm, bed_on=bed), int(dur * SR), seed, t.tolist(), a.tolist())


# ── ukuran tambahan yang mengikuti telinga ─────────────────────────────────────
def crest(x):
    return 20 * np.log10(np.abs(x).max() / (np.sqrt(np.mean(x ** 2)) + 1e-12))


def ampdist(x):
    """sebaran amplitudo |x|/rms (kuantil) -> menangkap saturasi/padatnya bunyi"""
    return np.quantile(np.abs(x) / (np.sqrt(np.mean(x ** 2)) + 1e-12), np.linspace(0.05, 0.995, 25))


def bass_duty(x):
    lo = signal.sosfiltfilt(signal.butter(4, 250, fs=SR, output="sos"), x)
    el = 10 * np.log10(np.convolve(lo ** 2, np.ones(480) / 480, "same")[::480] + 1e-12); return float(np.mean(el > np.percentile(el, 95) - 6))


def weight(x, mind=None):
    """indeks berat dentuman 0 (sangat berat) .. 1 (sangat ringan) = rata-rata dua ciri yang memisahkan
    vierling film (berat) dari vierling game (ringan) menurut telinga Nanda: faktor puncak 4..20 dB dan
    porsi waktu bass < 250 Hz menyala 0,8..0,2. (Indeks lama berbasis pusat frekuensi gagal: 0,23 vs 0,27.)"""
    c = crest(x); d = bass_duty(x)
    return float(np.mean([np.clip((c - 4) / 16, 0, 1), np.clip((0.8 - d) / 0.6, 0, 1)])), c


def score3(ref, syn, mind):
    q = A.score2(ref, syn, mind); syn = syn * np.sqrt(np.mean(ref ** 2) / np.mean(syn ** 2))
    q["AMPDIST"] = A.dbsim(20 * np.log10(ampdist(ref)), 20 * np.log10(ampdist(syn)), 6.0)
    wr, _ = weight(ref, mind); ws, _ = weight(syn, mind); q["BERAT"] = float(max(0, 1 - abs(wr - ws) / 0.25))
    q["skor"] = 100 * float(np.mean([q[k] for k in ("LTAS", "SHAPE", "ATTACK", "RHYTHM", "AMPDIST", "BERAT")])); return q


def fit(ref, mind, P0):
    best = (-1, None)
    for boom in (0.0, 1.0, 2.5, 5.0):
        for drive in (0.0, 1.0, 2.0, 3.5, 6.0):
            P = dict(copy.deepcopy(P0), boom=boom, drive=drive)
            # level T/bed sudah dari aa_match; samakan ulang gain pita global sekali (butir mengubah tumpang-tindih)
            for _ in range(2):
                y = synth(P, len(ref)); Rb, Sb = A.bandpow(ref).mean(1), A.bandpow(y * np.sqrt(np.mean(ref ** 2) / np.mean(y ** 2))).mean(1)
                g = 10 * np.log10(Rb / (Sb + 1e-30)); P["T"] = (np.asarray(P["T"]) + 0.7 * g[None]).tolist(); P["bed"] = (np.asarray(P["bed"]) + 0.7 * g[None]).tolist()
            q = score3(ref, synth(P, len(ref)), mind)
            print(f"  boom {boom} drive {drive}: {q['skor']:.1f}  " + " ".join(f"{k}={v:.2f}" for k, v in q.items() if k != "skor"), flush=True)
            if q["skor"] > best[0]: best = (q["skor"], P)
    return best[1]


def main():
    ref_dir = sys.argv[2]; old = json.load(open(A.PARAMS)); allp = {}
    for name, fn, a, b, mind, label in A.SEGS:
        ref = A.load(os.path.join(ref_dir, fn), a, b); wr, cr = weight(ref, mind)
        print(f"== {name} ({label})  berat ref {wr:.2f}  crest {crest(ref):.1f} dB", flush=True)
        q0 = score3(ref, A.synth(old[name], len(ref)), mind); print("  versi lama (aa_match):", round(q0["skor"], 1), {k: round(v, 2) for k, v in q0.items()})
        allp[name] = fit(ref, mind, old[name])
    json.dump(allp, open(PARAMS, "w"))


if __name__ == "__main__":
    main()
