"""lab/audio/katyusha_synth.py — suara salvo BM-13 "Katyusha" PROSEDURAL (milik sendiri, bebas lisensi). LAB SAJA.

Referensi karakter (DENGAR SAJA, audio tidak diunduh/dipakai): youtu.be/CUDguf8ajqc, dianalisis lewat vidIQ video_watch 5 Des 2026:
  - tiap roket: retak penyalaan tajam -> jeritan/desis menusuk yang naik nadanya -> desis berderak (sizzle), ±1–2 dtk;
  - salvo riak: jeda 0,1–0,3 dtk, bertumpuk jadi lolongan multi-nada kontinu ("organ Stalin");
  - jeda ±1–2 dtk lalu dentuman jauh teredam + gemuruh bergulung.
Fakta yang dipakai: BM-13N = 16 roket M-13 (132 mm), motor roket ±0,7 dtk (Wikipedia "Katyusha rocket launcher"; angka bakar = perkiraan
umum, belum diverifikasi silang). Selebihnya keputusan desain suara, BUKAN rekonstruksi rekaman.

Pakai: python3 lab/audio/katyusha_synth.py OUTDIR [n=16] [dt=0.18] [impact_delay=3.4]
Keluar: salvo.wav (riak peluncuran, stereo), impacts.wav (dentuman jauh), single.wav (1 roket, untuk dengar)."""
import os, sys
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S

SR = S.SR


def shaped_noise(n, r, env_fn, nfft=1024, hop=256):
    """Noise putih dibentuk spektrumnya per frame: env_fn(t_detik, freqs) -> magnitudo. Untuk filter yang bergeser waktu."""
    x = r.standard_normal(n + nfft)
    f, t, Z = signal.stft(x, fs=SR, nperseg=nfft, noverlap=nfft - hop)
    M = np.stack([env_fn(tt, f) for tt in t], axis=1)
    _, y = signal.istft(Z * M, fs=SR, nperseg=nfft, noverlap=nfft - hop)
    return y[:n]


def rocket(seed=1, pitch=1.0, dur=3.2):
    """Satu roket M-13 (v2, dikalibrasi ke 2 rekaman referensi yang diberikan Nanda 5 Des 2026; audionya hanya DIUKUR, tidak dipakai):
    lolongan = pita bernada LEBAR dan bergoyang di ±480–530 Hz (+ harmonik lemah ±1 kHz) di atas gemuruh pita lebar 200–2000 Hz,
    hampir tidak ada energi di atas 4 kHz. v1 (jerit 2,7 kHz + sinus murni) terdengar seperti laser -> dibuang."""
    r = S.rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    crack = S.lp(r.standard_normal(n) * np.exp(-t / 0.006), 3500) * 1.2
    thump = np.sin(2 * np.pi * np.cumsum(55 * (1 + 1.2 * np.exp(-t / 0.04))) / SR) * np.exp(-t / 0.12) * 1.0
    wob = S.lp(r.standard_normal(int(dur * 400) + 400), 4, 1)          # goyang nada lambat (±3–4 Hz), acak per roket
    wob = wob / (np.abs(wob).max() + 1e-9)
    def fc(tt):   # naik singkat 0,25 dtk (motor mencapai tekanan), lalu turun pelan (Doppler menjauh)
        return pitch * (430 + 85 * (1 - np.exp(-tt / 0.12)) - 28 * np.clip(tt - 0.6, 0, None)) * (1 + 0.035 * wob[min(int(tt * 400), len(wob) - 1)])
    def amp(tt):
        return np.clip(tt / 0.06, 0, 1) * np.where(tt < 0.8, 1.0, np.exp(-(tt - 0.8) / 0.9))
    def env(tt, f):
        c = fc(tt); a = amp(tt)
        g = lambda f0, w, k: k * np.exp(-0.5 * ((f - f0) / w) ** 2)
        howl = g(c, 0.09 * c, 1.0) + g(2 * c, 0.08 * 2 * c, 0.35) + g(3 * c, 0.08 * 3 * c, 0.10)
        roar = 0.30 * np.exp(-0.5 * (np.log((f + 1) / 650) / 0.9) ** 2)     # gemuruh semburan: puncak ±650 Hz, lebar
        top = 1 / (1 + (f / 3200) ** 4)                                     # hampir tak ada energi > 4 kHz
        return (howl + roar) * top * a
    body = shaped_noise(n, r, env, nfft=2048, hop=256) * 7.0
    dens = 220 * amp(t)                                                # derak sedikit, teredam
    imp = (r.random(n) < dens / SR) * r.standard_normal(n)
    sizzle = S.bp(signal.lfilter([1], [1, -0.7], imp), 1200, 3500) * 0.25
    body = np.tanh(body * 1.6) / 1.6                                  # saturasi ringan (saran Friday: waveshaper) -> lebih kasar
    return crack + thump + body + sizzle


def salvo(n=16, dt=0.18, seed=10, jit=0.012, verb=False, times=None):
    """16 roket berurutan, tiap roket sedikit beda nada/keras/posisi stereo (rel atas-bawah, kiri-kanan)."""
    r = S.rng(seed); L = int((n * dt + 3.6 + (3.0 if verb else 0)) * SR); out = np.zeros((2, L))
    for j in range(n):
        x = rocket(seed + j * 7, pitch=1.0 + 0.16 * (r.random() - 0.5), dur=3.2)
        g = 0.75 + 0.25 * r.random(); p = 0.35 * (r.random() - 0.5) + 0.15 * (1 if j % 2 else -1)
        tj = times[j] if times is not None else j * dt + jit * r.standard_normal(); i = max(0, int(tj * SR))
        lgain, rgain = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
        m = min(len(x), L - i); out[0, i:i + m] += x[:m] * g * lgain; out[1, i:i + m] += x[:m] * g * rgain
    # gaung lapangan terbuka pendek (pantulan tanah + hutan): 3 tap teredam
    for d, a in [(0.045, 0.30), (0.11, 0.18), (0.23, 0.10)]:
        k = int(d * SR); out[:, k:] += S.lp(out[:, :-k], 2000) * a
    return reverb(out) if verb else out


def reverb(x, rt60=2.4, mix=0.32, seed=77):
    """Gaung lapangan terbuka: IR noise stereo meluruh (RT60 ±2,4 dtk, makin redup di frekuensi tinggi) + 2 gema tepi hutan jauh.
    Ini KEPUTUSAN DESAIN (rekaman referensi terpotong editan, gaungnya tidak bisa diukur)."""
    r = S.rng(seed); n = int(rt60 * 1.3 * SR); t = np.arange(n) / SR
    out = np.zeros((2, x.shape[1] + n))
    for c in range(2):
        ir = r.standard_normal(n) * np.exp(-6.9 * t / rt60)
        ir = S.lp(ir, 2600) * 0.6 + S.lp(ir * np.exp(-t / 0.35), 6000) * 0.4    # ekor gelap, awal sedikit terang
        ir[: int(0.025 * SR)] = 0                                                # pre-delay 25 ms
        for d, a in [(0.38, 0.45), (0.92, 0.25)]:                                # gema tepi hutan / punggung bukit
            k = int((d + 0.02 * c) * SR); ir[k:k + 2400] += S.lp(r.standard_normal(2400), 900) * a * np.exp(-np.arange(2400) / SR / 0.02)
        ir /= np.sqrt((ir ** 2).sum())
        wet = signal.fftconvolve(x[c], ir)
        out[c, :len(wet)] += wet * mix * 6
        out[c, :x.shape[1]] += x[c] * (1 - mix)
    return out


def battery_times(n_launchers=3, n=16, dt=0.5, offsets=(0.0, 0.17, 0.34), jit=0.05, seed=5):
    """Waktu tiap roket (detik, relatif awal salvo) per peluncur. Satu sumber untuk suara DAN gambar."""
    r = S.rng(seed)
    return [[round(max(0.0, offsets[k] + j * dt + (jit * (2 * r.random() - 1) if j else 0)), 3) for j in range(n)] for k in range(n_launchers)]


def battery(n_launchers=3, n=16, dt=0.5, offsets=(0.0, 0.17, 0.34), pans=(-0.55, 0.0, 0.55), seed=100, times=None):
    """Baterai BM-13: tiap peluncur 16 roket. Fakta: salvo penuh 16 roket butuh ±7–10 dtk (Wikipedia "Katyusha rocket launcher"),
    jadi jeda ±0,5 dtk per roket (cocok dengan spesifikasi Friday 0,4 dtk dan durasi peluncuran ±11 dtk di referensi 1).
    3 peluncur digeser 0,17 dtk -> efektif 1 roket tiap ±0,17 dtk, tumpang tindih jadi lolongan rapat."""
    outs = []; times = times or battery_times(n_launchers, n, dt, offsets)
    for k in range(n_launchers):
        x = salvo(n, dt, seed=seed + 31 * k, times=[tt - times[k][0] for tt in times[k]])
        g = np.array([np.cos((pans[k] + 1) * np.pi / 4), np.sin((pans[k] + 1) * np.pi / 4)]) * np.sqrt(2)
        outs.append((x.mean(0)[None, :] * g[:, None], int(times[k][0] * SR)))
    L = max(len(o[0][0]) + i for o in [(a, b) for a, b in outs] for i in [o[1]])
    mix = np.zeros((2, L))
    for x, i in outs: mix[:, i:i + x.shape[1]] += x
    return reverb(mix)


def impacts(n=16, dt=0.15, seed=40, dur=6.0):
    """Dentuman jauh teredam bergulung: ledakan jauh lewat low-pass, jarak antar-hantam acak dekat interval riak."""
    r = S.rng(seed); L = int(dur * SR); out = np.zeros((2, L)); tt = 0.0
    for j in range(n):
        e = S.explosion(seed + j, dist=0.95, dur=2.6).astype(np.float64)
        e = S.lp(e, 380 + 160 * r.random()) * (0.6 + 0.4 * r.random())
        i = int(tt * SR); m = min(len(e), L - i); p = 0.6 * (r.random() - 0.5)
        out[0, i:i + m] += e[:m] * (1 - p) / 2 * 2; out[1, i:i + m] += e[:m] * (1 + p) / 2 * 2
        tt += dt * (0.6 + 0.8 * r.random())
    rumble = S.lp(S.brown(L, r), 70) * np.exp(-np.arange(L) / SR / 2.2) * 0.02
    out += rumble
    return out


def write(path, x):
    import subprocess
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * 0.89
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[0]), "-i", "-", "-c:a", "pcm_s24le", path],
                   input=x.T.astype(np.float32).tobytes(), check=True)


if __name__ == "__main__":
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 16
    dt = float(sys.argv[3]) if len(sys.argv) > 3 else 0.18
    write(f"{OUT}/single.wav", rocket(3))
    write(f"{OUT}/salvo.wav", salvo(n, dt))
    write(f"{OUT}/impacts.wav", impacts(n))
    import json
    T = battery_times()
    json.dump({"_note": "dibuat katyusha_synth.py; waktu roket relatif awal salvo, dipakai suara & gambar", "times": T}, open("lab/v4/artillery/katyusha_times.json", "w"))
    write(f"{OUT}/battery3.wav", battery(times=T))
    write(f"{OUT}/impacts48.wav", impacts(48, dt=0.12, dur=9.0))
    print("ok", OUT)
