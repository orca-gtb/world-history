"""lab/audio/stuka_dive_v2.py — suara Ju 87 menukik 8 dtk, versi "cocok-referensi" (5 Des 2026). LAB SAJA, sintesis milik sendiri.
Beda dengan stuka_dive.py (v1, dari brief 200->1150 Hz): v2 memakai parameter hasil ukur 3 rekaman referensi (stuka_match.py):
  - sirene = deret harmonik nada dasar ~205 -> 255 Hz (bukan 1150 Hz); harmonik terdengar sampai +/-2,5 kHz,
  - timbre (EQ 32 pita) per detik diambil dari segmen 'dive_rise' (ref1 4-14 dtk), di-resample ke 8 dtk,
  - sirene kedua (pesawat lain dalam Kette) ~0,75 x nada utama, lebih pelan,
  - denyut amplitudo ~50 -> 58 Hz (baling-baling/mesin), kedalaman 8-11 %,
  - pull-out: nada jatuh ke ~170 Hz dalam 1,5 dtk (ref1 14-16 dtk: 243 -> 166 Hz).
Kontur volume dibuat sendiri (bukan salinan rekaman).
Pakai: python3 lab/audio/stuka_dive_v2.py [OUT.wav]   (default lab/v4/out/audio/stuka_dive_v2.wav)"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stuka_match as M

DUR, T_DIVE = 8.0, 6.5
P0 = json.load(open(M.PARAMS))["dive_rise"]


def resample_windows(W, n):
    W = np.asarray(W); x0 = np.linspace(0, 1, len(W)); x1 = np.linspace(0, 1, n)
    return np.array([[np.interp(v, x0, W[:, b]) for b in range(W.shape[1])] for v in x1]).tolist()


def make(dur=DUR, t_dive=T_DIVE, seed=87):
    """suara dive v2 (mono, belum dinormalisasi). t_dive = saat pull-out mulai; nada naik 205->255 Hz sampai t_dive, lalu jatuh ke ~170 Hz."""
    tk = np.arange(0, dur + 0.25, 0.25)
    f_main = np.where(tk <= t_dive, 205 * (255 / 205) ** (tk / t_dive), 170 + 85 * np.exp(-(tk - t_dive) / 0.45))
    env_t = np.arange(0, dur, M.EK) + M.EK / 2
    lvl = np.where(env_t <= t_dive, -22 + 22 * (env_t / t_dive) ** 0.8, -6 * (1 - np.exp(-(env_t - t_dive) / 0.4)))
    lvl = lvl + np.minimum(0, 20 * np.log10(np.clip(env_t / 0.35, 1e-3, 1)))  # fade-in pendek
    P = dict(p1=[tk.tolist(), f_main.tolist()], p2=[tk.tolist(), (0.75 * f_main).tolist()],
             h1=resample_windows(P0["h1"], 8), h2=(np.asarray(resample_windows(P0["h2"], 8)) - 8).tolist(),
             noise=resample_windows(P0["noise"], 8), env=(lvl - 12).tolist(), mix=[1.0, 1.0, 1.0], am=[54.0, 0.095])
    x = M.synth(P, dur, seed=seed)
    return x * np.minimum(1, (dur - np.arange(len(x)) / M.SR) / 0.25)


if __name__ != "__main__":
    pass
else:
    x = make()
    d = int(0.011 * M.SR)
    L = x.copy(); R = np.concatenate([np.zeros(d), x[:-d]]) * 0.92 + x * 0.08  # stereo: geser 11 ms di kanal kanan
    st = np.stack([L, R], 1); st = st / np.max(np.abs(st)) * 10 ** (-1 / 20)
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(M.HERE, "..", "v4", "out", "audio", "stuka_dive_v2.wav")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    wavfile.write(out, M.SR, (st * 32767).astype(np.int16))
    print(f"ok {os.path.abspath(out)}  {DUR:.0f} dtk  {M.SR} Hz stereo  puncak {20*np.log10(np.max(np.abs(st))):.2f} dBFS  "
          f"clip {(np.abs(st) >= 1).sum()} sampel")
