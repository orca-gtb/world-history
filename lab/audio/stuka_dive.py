"""lab/audio/stuka_dive.py — suara Ju 87 Stuka menukik, 8 detik, sintesis penuh (numpy + scipy). LAB SAJA, milik sendiri.
Brief Nanda 5 Des 2026. Dua layer:
  1. Mesin Jumo 211 V12 + baling-baling: sawtooth 55 -> 75 Hz (naik pelan), harmonik pengapian V12, brown noise
     ber-low-pass (angin + knalpot berat), tremolo 25 -> 30 Hz = "propeller chop".
  2. Sirene Jericho ("suara neraka"): 2 sawtooth sedikit di-detune + sine, naik eksponensial 200 -> 1150 Hz selama 6,5 dtk,
     turun cepat 1,5 dtk terakhir (pull-out). Vibrato LFO, jitter mekanis, distorsi tanh, resonansi corong, desis udara.
     Volume ikut naik bersama frekuensi.
Karakter = PERKIRAAN sintetis, belum dibandingkan dengan rekaman asli.
Pakai: python3 lab/audio/stuka_dive.py [OUT.wav]   (default lab/v4/out/audio/stuka_dive.wav)"""
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR, DUR, T_DIVE = 48000, 8.0, 6.5
rng = np.random.default_rng(87)
t = np.arange(int(SR * DUR)) / SR


def sos(kind, f, order=4):
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")


def filt(x, kind, f, order=4):
    return signal.sosfilt(sos(kind, f, order), x)


def phase(freq):
    """integrasi frekuensi -> fase (rad); sweep tanpa klik"""
    return 2 * np.pi * np.cumsum(freq) / SR


def smooth_noise(rate, depth, seed):
    """jitter acak halus (rate Hz) untuk ketidaksempurnaan mekanis"""
    g = np.random.default_rng(seed); k = np.arange(int(DUR * rate) + 2) / rate
    return np.interp(t, k, g.standard_normal(len(k))) * depth


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


# ── 1. Mesin Jumo 211 + baling-baling ────────────────────────────────────────────
f_eng = 55 + 20 * (t / DUR) ** 1.3                              # 55 -> 75 Hz, naik seiring tukikan
f_eng = f_eng * (1 + smooth_noise(6, 0.006, 1))                 # RPM tidak pernah benar-benar rata
ph = phase(f_eng)
engine = (signal.sawtooth(ph) * 1.0                             # deru piston
          + signal.sawtooth(ph * 1.5 + 0.7) * 0.45              # harmonik pengapian V12 (urutan tak simetris)
          + np.sin(ph * 0.5) * 0.6                              # sub: putaran poros engkol
          + signal.sawtooth(ph * 3.0 + 1.9) * 0.18)
engine = filt(engine, "lowpass", 950)                           # badan pesawat meredam harmonik tinggi
pulse = np.clip(np.sin(ph * 3.0), 0, 1) ** 6                    # letupan knalpot per ledakan silinder
exhaust = filt(rng.standard_normal(len(t)), "bandpass", [120, 1800]) * pulse * (0.6 + 0.6 * rng.random(len(t)) ** 4)

brown = np.cumsum(rng.standard_normal(len(t))); brown = filt(brown, "highpass", 18, 2)   # brown noise, buang drift DC
brown = norm(filt(brown, "lowpass", 380))
wind_amt = 0.35 + 0.9 * (t / T_DIVE).clip(0, 1) ** 2            # angin mengeras saat kecepatan naik
wind = brown * wind_amt + norm(filt(rng.standard_normal(len(t)), "bandpass", [300, 2400])) * 0.12 * wind_amt ** 2

f_chop = 25 + 5 * (t / DUR)                                     # baling-baling 25 -> 30 Hz
chop = 1 - 0.55 * (0.5 + 0.5 * np.sin(phase(f_chop))) ** 2.2   # tremolo bersudut: "wop-wop-wop"
engine_layer = (norm(engine) * 0.9 + norm(exhaust) * 0.35) * chop + wind * 0.55
engine_layer *= 0.55 + 0.45 * (t / DUR)                         # mendekat: makin keras

# ── 2. Sirene Jericho ("suara neraka") ───────────────────────────────────────────
f0, f1, f_end = 200.0, 1150.0, 330.0
f_sir = np.where(t <= T_DIVE, f0 * (f1 / f0) ** (t / T_DIVE),                            # naik eksponensial
                 f_end + (f1 - f_end) * np.exp(-(t - T_DIVE) / 0.38))                  # pull-out: jatuh cepat
vib = 1 + 0.012 * np.sin(phase(np.full_like(t, 5.8))) + smooth_noise(14, 0.004, 2)     # vibrato LFO + goyang baling-baling sirene
fs = f_sir * vib
ps = phase(fs)
siren = (signal.sawtooth(ps) * 1.0
         + signal.sawtooth(phase(fs * 1.007) + 0.4) * 0.8       # detune ±7 ‰ -> beat kasar, disonan
         + np.sin(ps) * 0.5
         + signal.sawtooth(ps * 2.0 + 1.1) * 0.25)              # oktaf atas: jeritan
siren = np.tanh(2.4 * norm(siren)) / np.tanh(2.4)               # distorsi ringan: mekanis, kasar
siren = (filt(siren, "bandpass", [700, 1600], 2) * 1.2           # resonansi corong (formant)
         + filt(siren, "bandpass", [2000, 3200], 2) * 0.6
         + siren * 0.45)
siren = filt(siren, "lowpass", 7000)
air = norm(filt(rng.standard_normal(len(t)), "bandpass", [900, 5000])) * 0.18          # desis udara lewat sirene
lvl = ((f_sir - f0) / (f1 - f0)).clip(0, 1)                     # fade-in mengikuti frekuensi
amp = lvl ** 1.6 * np.where(t <= T_DIVE, 1.0, 0.45 + 0.55 * np.exp(-(t - T_DIVE) / 0.5))
siren_layer = (norm(siren) + air) * amp

# ── mix, normalisasi, simpan ─────────────────────────────────────────────────────
mix = engine_layer * 0.8 + siren_layer * 0.95
fade = np.minimum(1, np.minimum(t / 0.05, (DUR - t) / 0.25))   # tanpa klik di ujung
mix *= fade
d = int(0.011 * SR)                                             # stereo: sedikit lebar (dekorelasi 11 ms pada udara/angin)
left = mix + np.concatenate([np.zeros(d), (wind * 0.08)[:-d]])
right = mix - np.concatenate([np.zeros(d), (wind * 0.08)[:-d]])
st = np.stack([left, right], 1)
st = st / np.max(np.abs(st)) * 10 ** (-1 / 20)                  # puncak -1 dBFS: tidak clipping
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "v4", "out", "audio", "stuka_dive.wav")
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
wavfile.write(out, SR, (st * 32767).astype(np.int16))
print(f"ok {os.path.abspath(out)}  {DUR:.0f} dtk  {SR} Hz stereo  puncak {20*np.log10(np.max(np.abs(st))):.2f} dBFS")
