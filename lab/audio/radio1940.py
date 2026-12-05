"""lab/audio — efek radio tempur 1940–1945 (dikembangkan dari parameter scripts/ww2-radio.py; skrip itu tidak diubah).
Karakter yang ditiru (perkiraan, bukan rekonstruksi alat tertentu):
- pita sempit AM (soviet 400–2600 Hz, jerman 350–2900, us 300–3300) dengan roll-off curam;
- kompresi + clipping lunak (mikrofon karbon/laringofon, penguat tabung);
- fading pelan dan "flutter" amplitudo (propagasi HF/getaran kendaraan);
- desis pembawa selama tombol ditekan (tanpa squelch), retak acak, dengung dinamotor tipis;
- klik tombol PTT di awal dan akhir.
Pakai: from radio1940 import radio; y = radio(x_mono_48k, nation="su", seed=..)"""
import numpy as np
from scipy import signal
from synth import SR, bp, lp, hp, pink

CH = {"su": (400, 2600, 0.42, -27, 0.30), "de": (350, 2900, 0.55, -30, 0.22), "us": (300, 3300, 0.7, -34, 0.15)}


def click(r, n=400, amp=0.5):
    t = np.arange(n) / SR
    return (r.standard_normal(n) * np.exp(-t / 0.002) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.004)) * amp


def radio(x, nation="su", seed=0, pre=0.35, post=0.45):
    lo, hi, clip, hiss_db, fade = CH[nation]
    r = np.random.default_rng(seed)
    x = x.astype(np.float64); x = x / (np.max(np.abs(x)) + 1e-9)
    y = hp(lp(x, hi, 6), lo, 4)
    y = y * (1 + 0.6 * bp(y, 1200, 2200, 2) / (np.max(np.abs(y)) + 1e-9))      # tonjolan presence mik karbon
    env = signal.filtfilt(*signal.butter(1, 12, fs=SR), np.abs(y)) + 1e-4       # kompresor sederhana
    y = y / np.maximum(env, 0.05) ** 0.55
    y = np.tanh(y / (np.max(np.abs(y)) + 1e-9) / clip) * clip
    n0, n1 = int(pre * SR), int(post * SR); y = np.concatenate([np.zeros(n0), y, np.zeros(n1)]); n = len(y); t = np.arange(n) / SR
    fad = 1 - fade * (0.5 + 0.5 * np.sin(2 * np.pi * (0.4 + 0.3 * r.random()) * t + r.random() * 6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    flut = 1 + 0.05 * np.sin(2 * np.pi * 7.5 * t)
    y = y * fad * flut
    keyed = np.ones(n); keyed[:int(0.05 * SR)] = 0; keyed[-int(0.08 * SR):] = 0
    hiss = hp(lp(pink(n, r), hi + 400, 4), lo - 100, 2); hiss = hiss / (np.std(hiss) + 1e-9) * 10 ** (hiss_db / 20)
    crk = (r.random(n) < 9 / SR).astype(float) * r.standard_normal(n) * 0.5
    crk = bp(signal.lfilter([1], [1, -0.6], crk), 900, hi)
    dyn = np.sin(2 * np.pi * 410 * t + 0.3 * np.sin(2 * np.pi * 3 * t)) * 10 ** ((hiss_db - 8) / 20)
    out = y * 0.7 + (hiss + crk + dyn) * keyed
    out[:400] += click(r); out[-int(0.08 * SR):-int(0.08 * SR) + 400] += click(r, amp=0.35)
    return (out / (np.max(np.abs(out)) + 1e-9) * 0.85).astype(np.float32)
