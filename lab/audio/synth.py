"""lab/audio — synth prosedural (milik sendiri, bebas lisensi). Semua fungsi mengembalikan float32 mono/stereo 48 kHz.
Karakter akustik = PERKIRAAN dari fakta mesin (jumlah silinder, rpm, rantai baja vs karet), belum dibandingkan dengan rekaman asli."""
import numpy as np
from scipy import signal

SR = 48000


def rng(seed):
    return np.random.default_rng(seed)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="high", fs=SR, output="sos"), x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return (x / m * peak).astype(np.float32)


def pink(n, r):
    w = r.standard_normal(n)
    b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, w)


def brown(n, r):
    x = np.cumsum(r.standard_normal(n)); return hp(x - x.mean(), 15)


# ---------- mesin ----------
def engine(prof, dur, rpm_curve, seed=1):
    """prof: entri engines. rpm_curve: fungsi t(detik)->rpm. Pulsa pembakaran (frekuensi = rpm/60 * cyl/2) dengan jitter,
    tiap pulsa membunyikan resonansi badan/knalpot; ditambah noise yang dimodulasi pulsa (ketukan diesel)."""
    r = rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    rpm = np.array([rpm_curve(x) for x in t[::480]]); rpm = np.interp(t, t[::480], rpm)
    ff = rpm / 60 * prof["cyl"] / 2
    ph = np.cumsum(ff / SR); idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    imp = np.zeros(n)
    amp = 1 + prof["rough"] * r.standard_normal(len(idx))
    jit = (r.standard_normal(len(idx)) * 0.0012 * SR * prof["rough"]).astype(int)
    imp[np.clip(idx + jit, 0, n - 1)] = np.abs(amp)
    out = np.zeros(n)
    for k, f in enumerate(prof["body_hz"]):
        q = 6 + 4 * k; w0 = 2 * np.pi * f / SR; rr = np.exp(-w0 / (2 * q))
        out += signal.lfilter([1 - rr], [1, -2 * rr * np.cos(w0), rr * rr], imp) * (1.0 / (1 + k))
    knock = hp(r.standard_normal(n), 600) * lp(imp, 300, 1) * 8 * prof["knock"]
    crank = np.sin(2 * np.pi * np.cumsum(rpm / 60 / 2) / SR) * 0.25        # orde setengah (goyang poros)
    x = out + knock + crank * np.abs(lp(imp, 40, 1)) * 30 + 0.04 * lp(pink(n, r), 900)
    return norm(lp(hp(x, 25), 5000), 0.8)


# ---------- rantai / roda ----------
def running_gear(prof, dur, speed_curve, pitch_m=0.17, seed=2):
    """speed_curve: t->m/s. Dentang rantai pada laju speed/pitch (perkiraan pitch mata rantai ±0,17 m)."""
    r = rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    if prof["kind"] == "track":
        sp = np.interp(t, t[::480], [speed_curve(x) for x in t[::480]])
        ph = np.cumsum(sp / pitch_m / SR); idx = np.where(np.diff(np.floor(ph)) > 0)[0]
        idx = np.clip(idx + (r.standard_normal(len(idx)) * 0.004 * SR).astype(int), 0, n - 1)
        imp = np.zeros(n); imp[idx] = 0.4 + 0.6 * r.random(len(idx))
        for f in prof["ring_hz"]:
            f2 = f * (1 + 0.04 * r.standard_normal()); w0 = 2 * np.pi * f2 / SR; rr = np.exp(-1 / (prof["ring_decay"] * SR))
            out += signal.lfilter([1 - rr], [1, -2 * rr * np.cos(w0), rr * rr], imp) * 0.6
        out += lp(signal.lfilter([1], [1, -0.995], imp), 180) * prof["thud"] * 0.05
        sq = bp(r.standard_normal(n), 2200, 4200) * np.clip(lp(r.standard_normal(n), 0.7, 1) * 60, 0, 1) * prof["squeal"]
        out += sq * (sp / (sp.max() + 1e-6))
    if prof.get("tire"):
        sp = np.interp(t, t[::480], [speed_curve(x) for x in t[::480]])
        out += lp(brown(n, r), 400) * 0.002 * prof["tire"] * (sp / (sp.max() + 1e-6))
    if prof.get("rattle"):
        cl = (r.random(n) < 18 / SR).astype(float) * r.random(n)
        out += bp(signal.lfilter([1], [1, -0.97], cl), 500, 3000) * prof["rattle"]
    return norm(hp(out, 30), 0.8)


# ---------- senjata dan dampak ----------
def gun(prof, seed=3, dist=0.0):
    """Tembakan meriam: retak transien + dentum rendah + ekor gema. dist 0 dekat .. 1 jauh."""
    r = rng(seed); d = prof["tail_s"]; n = int(d * SR); t = np.arange(n) / SR
    crack = r.standard_normal(n) * np.exp(-t / 0.006) * prof["crack"]
    f = prof["boom_hz"] * (1.6 * np.exp(-t / 0.05) + 1)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * 1.6
    tail = lp(r.standard_normal(n), 900) * np.exp(-t / (0.5 + 0.3 * dist)) * 0.25
    x = crack + boom + tail
    x = lp(x, 9000 - 7000 * dist)
    return norm(x, 0.95)


def explosion(seed=4, dist=0.3, dur=3.0):
    r = rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    burst = r.standard_normal(n) * (np.exp(-t / 0.03) + 0.35 * np.exp(-t / 0.5))
    rumble = lp(brown(n, r), 120) * np.exp(-t / 0.9) * 0.02
    deb = (r.random(n) < 40 / SR * np.exp(-t / 0.6)).astype(float) * r.random(n)
    deb = bp(signal.lfilter([1], [1, -0.9], deb), 1500, 6000) * 0.6
    x = lp(burst, 5000 - 3800 * dist) + rumble + deb * (1 - dist)
    return norm(hp(x, 25), 0.95)


def mg_burst(seed=5, dur=1.2, rate=10, dist=0.5):
    r = rng(seed); n = int(dur * SR); x = np.zeros(n)
    for k in range(int(dur * rate)):
        i = int((k / rate + 0.005 * r.standard_normal()) * SR)
        if 0 <= i < n - 2400:
            tt = np.arange(2400) / SR; x[i:i + 2400] += r.standard_normal(2400) * np.exp(-tt / 0.008) * (0.7 + 0.3 * r.random())
    return norm(lp(x, 6000 - 4500 * dist), 0.8)


# ---------- lingkungan ----------
def wind(dur, seed=6):
    r = rng(seed); n = int(dur * SR)
    g = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(0.05 + 0.08 * lp(r.standard_normal(n), 0.3, 1) * 30) / SR)
    return norm(bp(pink(n, r), 120, 1600) * g, 0.6)


def battle_far(dur, seed=7, rate=0.5):
    """Gemuruh pertempuran jauh: brown noise + dentuman jauh acak."""
    r = rng(seed); n = int(dur * SR); x = lp(brown(n, r), 90) * 0.01
    tt = 0.3
    while tt < dur - 2:
        e = explosion(seed + int(tt * 10), dist=0.9, dur=2.0); i = int(tt * SR); m = min(len(e), n - i)
        x[i:i + m] += e[:m] * (0.25 + 0.35 * r.random()); tt += r.exponential(1 / rate) + 0.3
    return norm(x, 0.7)


# ---------- musik synth ----------
def music(dur, tempo=64, seed=8, intensity_curve=lambda t: 0.0):
    """Pad minor (Dm-Bb-Gm-A) dari saw detune lewat lowpass + drone D rendah; intensitas menambah denyut perkusi rendah."""
    r = rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    chords = [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]]
    bar = 4 * 60 / tempo * 2; out = np.zeros((2, n))
    def saw(f, ph=0): return 2 * ((t * f + ph) % 1) - 1
    for ci in range(int(dur / bar) + 2):
        ch = chords[ci % 4]; a, b = ci * bar, (ci + 1) * bar + 1.5
        env = np.clip((t - a) / 2.0, 0, 1) * np.clip((b - t) / 1.5, 0, 1)
        if env.max() == 0: continue
        for k, m in enumerate(ch):
            f = 440 * 2 ** ((m - 69) / 12)
            for d, side in ((-0.06, 0), (0.06, 1)):
                out[side] += saw(f * 2 ** (d / 12), r.random()) * env * 0.12
    drone = np.sin(2 * np.pi * 36.71 * t) * 0.35 + np.sin(2 * np.pi * 73.42 * t) * 0.15
    out = np.stack([lp(out[0], 1400), lp(out[1], 1400)]) + drone * 0.6
    it = np.array([intensity_curve(x) for x in t[::480]]); it = np.interp(t, t[::480], it)
    beat = 60 / tempo; pulse = np.zeros(n); k = 0.0
    while k < dur:
        i = int(k * SR); m = min(int(0.6 * SR), n - i); tt = np.arange(m) / SR
        pulse[i:i + m] += np.sin(2 * np.pi * (55 + 60 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.18)
        k += beat * (1 if int(k / beat) % 4 != 3 else 0.5)
    out = out + pulse * it * 0.9
    return (out / (np.max(np.abs(out)) + 1e-9) * 0.7).astype(np.float32)
