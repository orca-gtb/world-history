"""lab/audio/siren_v2.py — sirene Ju 87 v2 (cocok-referensi) untuk adegan staffel, digerakkan data tukikan tiap pesawat. LAB SAJA, sintesis sendiri.
Karakter dari stuka_match_params.json (segmen dive_rise): deret harmonik + timbre 32 pita yang berubah sesuai 'drive', denyut 54 Hz.
Pemetaan (sama dengan mapState di StukaAudioEngine): drive = sstep(100,150,v) * sstep(18,60,-h);  f0 = 165*(255/165)^drive;  gain = drive^1.4.
Jarak meniru StukaAudioEngine: delay r/C (Doppler, slew +/-35 %, cut kamera langsung lompat), gain 40/max(r,40), low-pass 12000*e^(-r/900)+600, pan x/r,
plus gema langit 0,42 dtk (umpan balik 0,28).
Level: disamakan ke energi sirene lama (render dengan vs tanpa sirene), jadi mix keseluruhan tidak bergeser.
Pakai: python3 lab/audio/siren_v2.py audio_scene.json ENGINE_DENGAN_SIRENE.wav ENGINE_TANPA_SIRENE.wav OUT.wav"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stuka_match as M

SR, C, RATE = 48000, 343.0, 50
P0 = json.load(open(M.PARAMS))["dive_rise"]
H1 = np.asarray(P0["h1"])      # (W, 32) timbre dari awal (drive rendah) -> akhir (drive tinggi) tukikan
AM_F, AM_D = 54.0, 0.095


def sstep(a, b, v):
    k = np.clip((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)


def load(p):
    sr, x = wavfile.read(p); return x.astype(float).T / 32768


def track_siren(S, n, seed):
    S = np.asarray(S); m = len(S); tt = np.arange(m) / RATE; t = np.arange(n) / SR
    x, y, v, z, h, roll = (S[:, j] for j in range(6))
    drive = sstep(100, 150, v) * sstep(18, 60, -h)
    if drive.max() < 0.02: return None
    dr = np.interp(t, tt, drive); f0 = 165 * (255 / 165) ** dr
    rng = np.random.default_rng(seed)
    kk = np.arange(0, n / SR + 1, 0.08); f0 *= 1 + 0.004 * np.interp(t, kk, rng.standard_normal(len(kk))) + 0.003 * np.sin(2 * np.pi * 6 * t)
    act = np.where(np.convolve(dr > 0.01, np.ones(SR // 2), "same") > 0)[0]; a0, a1 = act[0], act[-1] + 1
    ph = 2 * np.pi * np.cumsum(f0[a0:a1]) / SR; fs = f0[a0:a1]; d = dr[a0:a1]
    wpos = d * (len(H1) - 1); i0 = np.floor(wpos).astype(int); i1 = np.minimum(i0 + 1, len(H1) - 1); fr = wpos - i0
    src = np.zeros(a1 - a0)
    for k in range(1, int(9000 / 165) + 1):
        fk = k * fs
        lv0 = np.array([M.band_interp(H1[w], fk) for w in range(len(H1))])  # (W, len)
        idx = np.arange(len(fk)); db = lv0[i0, idx] * (1 - fr) + lv0[i1, idx] * fr
        src += np.where(fk < 9000, 10 ** (db / 20), 0) * np.sin(k * ph + rng.uniform(0, 2 * np.pi))
    src *= 1 + AM_D * np.sin(2 * np.pi * AM_F * np.arange(a1 - a0) / SR)
    src /= np.sqrt(np.mean(src ** 2)) + 1e-12
    occl = 0.8 + 0.2 * np.cos(np.radians(np.interp(t[a0:a1], tt, roll))) ** 2
    src *= d ** 1.4 * occl
    full = np.zeros(n); full[a0:a1] = src
    # jarak & Doppler (sama dengan StukaAudioEngine.schedule)
    r = np.hypot(np.hypot(x, y), z); dl = np.zeros(m); prev = 0.0
    for i in range(m):
        dd = r[i] / C
        if i == 0 or abs(dd - prev) > 25 / C: dl[i] = dd
        else: dl[i] = prev + np.clip(dd - prev, -0.35 / RATE, 0.35 / RATE)
        prev = dl[i]
    pos = np.clip(t - np.interp(t, tt, dl), 0, None) * SR
    heard = np.interp(pos, np.arange(n), full) * np.interp(t, tt, 40 / np.maximum(r, 40))
    # low-pass jarak, per blok 20 ms
    lpf = np.interp(t, tt, 12000 * np.exp(-r / 900) + 600); out = np.zeros(n); zi = None; B = SR // 50
    for b0 in range(0, n, B):
        fc = float(np.clip(lpf[b0], 200, 20000)); sos = signal.butter(2, fc, fs=SR, output="sos")
        if zi is None: zi = np.zeros((sos.shape[0], 2))
        out[b0:b0 + B], zi = signal.sosfilt(sos, heard[b0:b0 + B], zi=zi)
    pan = np.clip(np.interp(t, tt, x / np.maximum(r, 1)), -0.95, 0.95)
    return np.stack([out * np.cos((pan + 1) * np.pi / 4), out * np.sin((pan + 1) * np.pi / 4)])


def main():
    sc_p, with_p, no_p, out_p = sys.argv[1:5]
    sc = json.load(open(sc_p)); n = int(sc["dur"] * SR)
    sir = np.zeros((2, n))
    for k, tr in enumerate(sc["tracks"]):
        if tr["id"] != "ju87d5": continue
        s = track_siren(tr["s"], n, 87 + k)
        if s is not None: sir += s; print(f"track {k}: sirene aktif")
    # gema langit
    dly = int(0.42 * SR); wet = sir * 0.5; e = np.zeros_like(sir)
    for i in range(1, 6): e[:, dly * i:] += wet[:, :n - dly * i] * 0.28 ** (i - 1)
    e = signal.sosfilt(signal.butter(2, 2500, fs=SR, output="sos"), e, axis=1); sir = sir + e
    W, N = load(with_p), load(no_p); L = min(W.shape[1], N.shape[1], n); W, N, sir = W[:, :L], N[:, :L], sir[:, :L]
    quiet = np.abs(W - N).mean(0) < 1e-3
    g = np.sqrt((W[:, quiet] ** 2).mean() / max((N[:, quiet] ** 2).mean(), 1e-12)) if quiet.sum() > SR else 1.0
    old = W - N * g; act = np.abs(old).mean(0) > 1e-3
    gs = np.sqrt((old[:, act] ** 2).mean() / max((sir[:, act] ** 2).mean(), 1e-12))
    mix = N * g + sir * gs
    pk = np.abs(mix).max(); mix = mix / pk * 0.9
    wavfile.write(out_p, SR, (mix.T * 32767).astype(np.int16))
    print(f"ok {out_p}  engine gain {g:.3f}  sirene v2 gain {gs:.3f}  (energi = sirene lama)")


if __name__ == "__main__":
    main()
