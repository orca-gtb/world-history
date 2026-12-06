"""lab/audio/ww2_sfx.py — generator SFX prosedural PD II sesuai resep Nanda (6 Des 2026). LAB SAJA, 100% sintetis (numpy/scipy).
Master: 48 kHz, WAV float32, -14.8 LUFS terintegrasi (ITU-R BS.1770-4: K-weighting + gating), true peak <= -2.3 dBTP
(puncak diukur pada oversampling 4x, limiter look-ahead + soft clip di akhir rantai).

Generator:
  generate_stuka_flyby()   Ju 87 G: tukik 20° (pitch naik + wind rush 400->1800 Hz) -> pull-up (raungan ujung baling 250-600 Hz,
                           saturasi ringan) -> terbang rendah melewati kamera (Doppler + 1/r). TANPA sirene Jericho.
  generate_bk37_cannon()   BK 3,7 ganda, ±150 tembakan/menit/laras (dua laras bergantian = ±2,5 tembakan/dtk total).
  generate_german_flak88() menggelegar: sub-drop 80->35 Hz, derau resonan 150-400 Hz, crack 3-5 kHz, reverb lembah 1,5-2,5 dtk,
                           kompresi paralel.
  generate_soviet_aa()     52-K 85 mm / 61-K 37 mm: kering, menyalak, potong < 65 Hz, resonansi 600 Hz-2,2 kHz, slapback 40-80 ms metalik.
  generate_allied_bofors() Bofors 40 mm berirama 120 tembakan/menit, punch low-mid 100-250 Hz yang bulat.
  stuka_engine_hook()      mesin resep sebagai pengganti mesin di air3 (ENGINE_BY_ID), dipakai versi B adegan tank.

Pakai: python3 lab/audio/ww2_sfx.py OUTDIR            -> semua file demo + laporan LUFS/TP
       python3 lab/audio/ww2_sfx.py master IN.wav OUT.wav  -> master file apa pun ke -14.8 LUFS / -2.3 dBTP"""
import os, sys, json
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
TARGET_LUFS, TARGET_TP = -14.8, -2.3
C_SOUND = 343.0


# ───────────────────────── utilitas DSP ─────────────────────────
def _sos(kind, f, o=2): return signal.butter(o, f, kind, fs=SR, output="sos")
def lp(x, f, o=2): return signal.sosfilt(_sos("low", f, o), x)
def hp(x, f, o=2): return signal.sosfilt(_sos("high", f, o), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(_sos("band", [lo, hi], o), x)


def reso(x, f, q):
    """filter bandpass resonan (biquad RBJ, gain puncak 0 dB)"""
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = np.array([al, 0, -al]); a = np.array([1 + al, -2 * np.cos(w), 1 - al]); return signal.lfilter(b / a[0], a / a[0], x)


def sweep_bp(x, f0, f1, q=2.0, blk=256):
    """bandpass resonan yang frekuensinya menyapu f0->f1 (array panjang len(x) atau skalar), diproses per blok"""
    n = len(x); fc = np.broadcast_to(np.asarray(f0, float), (n,)) if f1 is None else np.geomspace(f0, f1, n)
    y = np.zeros(n); zi = np.zeros(2)
    for i in range(0, n, blk):
        f = float(fc[min(i + blk // 2, n - 1)]); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
        b = np.array([al, 0, -al]) / (1 + al); a = np.array([1, -2 * np.cos(w) / (1 + al), (1 - al) / (1 + al)])
        y[i:i + blk], zi = signal.lfilter(b, a, x[i:i + blk], zi=zi)
    return y


def pink(n, seed):
    g = np.random.default_rng(seed); X = np.fft.rfft(g.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[1:] /= np.sqrt(f[1:]); X[0] = 0
    y = np.fft.irfft(X, n); return y / (np.std(y) + 1e-12)


def env_exp(n, tau, t0=0.0, att=0.001):
    t = np.arange(n) / SR - t0; return np.where(t < 0, 0, np.clip(t / att, 0, 1) * np.exp(-np.clip(t, 0, None) / tau))


def reverb(x, decay, pre=0.02, lpf=3000, early=(), seed=0, hpf=None):
    """reverb ruang terbuka: pantulan awal diskret + ekor derau meluruh (RT60 = decay)"""
    g = np.random.default_rng(seed); m = int((decay * 1.2 + pre) * SR); t = np.arange(m) / SR
    ir = g.standard_normal(m) * np.exp(-6.91 * t / decay) * (t > pre); ir = lp(ir, lpf)
    for d, a in early:
        k = int(d * SR)
        if k < m: ir[k:k + 48] += a * np.hanning(48) * 6
    if hpf: ir = hp(ir, hpf)
    ir /= np.sqrt((ir ** 2).sum()) + 1e-12; return signal.fftconvolve(x, ir)[:len(x)]


def compress(x, thr_db=-24, ratio=4, att=0.003, rel=0.12):
    e = np.abs(x); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); env = np.zeros_like(e); v = 0.0
    for i in range(len(e)):
        c = a1 if e[i] > v else r1; v = c * v + (1 - c) * e[i]; env[i] = v
    lv = 20 * np.log10(env + 1e-9); gr = np.minimum(0, (thr_db - lv) * (1 - 1 / ratio)); return x * 10 ** (gr / 20)


def sat(x, drive):
    s = np.abs(x).max() + 1e-12; return np.tanh(drive * x / s) / np.tanh(drive) * s


def to_stereo(x, width=0.0007):
    return np.stack([x, np.roll(lp(x, 10000), int(width * SR))])


# ───────────────────── loudness & true peak (BS.1770-4) ─────────────────────
def _kweight(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=-1), axis=-1)


def lufs(x):
    """loudness terintegrasi (LUFS). x: (n,) atau (2, n)"""
    x = np.atleast_2d(x); y = _kweight(x); blk, hop = int(0.4 * SR), int(0.1 * SR)
    if y.shape[1] < blk: y = np.pad(y, ((0, 0), (0, blk - y.shape[1])))
    z = np.array([np.mean(y[:, i:i + blk] ** 2, axis=1).sum() for i in range(0, y.shape[1] - blk + 1, hop)])
    L = -0.691 + 10 * np.log10(z + 1e-15); z = z[L > -70]
    if not len(z): return -70.0
    rel = -0.691 + 10 * np.log10(z.mean()) - 10; L2 = -0.691 + 10 * np.log10(z + 1e-15)
    return float(-0.691 + 10 * np.log10(z[L2 > rel].mean()))


def true_peak_db(x):
    x = np.atleast_2d(x); up = signal.resample_poly(x, 4, 1, axis=-1); return float(20 * np.log10(np.abs(up).max() + 1e-12))


def limiter(x, ceil_db, look=0.0015, rel=0.08):
    """limiter look-ahead pada puncak oversampling 4x + soft clip terakhir (tanh) supaya tidak pernah lewat ceil"""
    x = np.atleast_2d(x).astype(float); c = 10 ** (ceil_db / 20) * 0.985
    pk = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0).reshape(-1, 4).max(1)[:x.shape[1]]
    L = int(look * SR); pk = np.concatenate([pk, np.zeros(L)]); pkm = np.array([pk[i:i + L + 1].max() for i in range(0, x.shape[1])]) if L < 4 else \
        np.maximum.reduce([pk[k:k + x.shape[1]] for k in range(L + 1)])
    g = np.minimum(1.0, c / (pkm + 1e-12)); r = np.exp(-1 / (rel * SR)); gs = np.empty_like(g); v = 1.0
    for i in range(len(g)):
        v = g[i] if g[i] < v else r * v + (1 - r) * g[i]; gs[i] = v
    y = x * gs
    knee = c * 0.9; a = np.abs(y); over = a > knee
    y[over] = np.sign(y[over]) * (knee + (c - knee) * np.tanh((a[over] - knee) / (c - knee)))
    return y


def master(x, target=TARGET_LUFS, tp=TARGET_TP, it=6):
    """gain ke target LUFS -> limiter TP; ulang karena limiter menurunkan loudness. Laporan: dict."""
    x = np.atleast_2d(x).astype(float); g_tot = 0.0
    for _ in range(it):
        L = lufs(x); g = target - L; x = x * 10 ** (g / 20); g_tot += g
        x = limiter(x, tp)
        if abs(lufs(x) - target) < 0.15 and true_peak_db(x) <= tp + 0.05: break
    rep = {"LUFS": round(lufs(x), 2), "TP_dBTP": round(true_peak_db(x), 2), "gain_dB": round(g_tot, 1)}
    if rep["LUFS"] < target - 0.3: rep["catatan"] = "target LUFS tak tercapai tanpa merusak transien (crest terlalu tinggi); TP diutamakan"
    return x, rep


def write(path, x):
    x = np.atleast_2d(x); wavfile.write(path, SR, x.T.astype(np.float32))


# ───────────────────────── 1. Ju 87 G: mesin & flyby ─────────────────────────
def engine_core(fb, seed=0, chug_hz=22.0, sub=0.6):
    """fb: frekuensi dasar sesaat (Hz) per sampel, ±55–85 Hz (lintas-bilah baling-baling Jumo 211).
    subtraktif (sawtooth kaya harmonik -> LP) + FM (modulator 0,5x) + AM chugging 18–28 Hz + sub 40–70 Hz + derau knalpot."""
    n = len(fb); g = np.random.default_rng(seed); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(fb) / SR
    saw = sum(np.sin(k * ph + k * 0.7) / k for k in range(1, 18))                       # sawtooth terbatas pita
    fm = np.sin(ph + 1.3 * np.sin(0.5 * ph + 0.4))                                       # FM: sideband kasar
    core = lp(0.8 * saw + 0.6 * fm, 1500, 4)
    chug = 1 + 0.35 * np.sin(2 * np.pi * np.cumsum(chug_hz * fb / fb.mean()) / SR + g.random() * 6)   # letupan silinder
    rough = 1 + 0.12 * lp(g.standard_normal(n), 40) * 6
    subw = sub * np.sin(0.75 * ph)                                                        # sub ±40–64 Hz
    exh = bp(g.standard_normal(n), 180, 900) * (0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * np.cumsum(chug_hz * 2 * fb / fb.mean()) / SR)) ** 3)
    body = bp(g.standard_normal(n), 60, 160) * 0.4                                       # getar badan
    y = core * chug * rough + subw + 0.55 * exh / (np.std(exh) + 1e-12) * np.std(core) + body * np.std(core)
    return y / (np.std(y) + 1e-12)


def tip_roar(fb, load, seed=1, drive=1.6):
    """raungan ujung baling (tip vortex) 250–600 Hz: derau pita sempit mengikuti harmonik 4–8 lintas-bilah, diberi saturasi ringan.
    load 0..1 = beban baling (naik saat pull-up / terbang cepat rendah)"""
    n = len(fb); g = np.random.default_rng(seed); out = np.zeros(n)
    for k in (4, 5, 6, 7, 8):
        fc = np.clip(k * fb, 250, 600); z = lp(g.standard_normal(n), 25) + 1j * lp(g.standard_normal(n), 25)
        out += np.real(z * np.exp(1j * 2 * np.pi * np.cumsum(fc) / SR)) / k ** 0.5
    out = out / (np.std(out) + 1e-12) * load; return sat(out, drive)


def wind_rush(n, f0, f1, amt, seed=2):
    """wind rush tukik: derau pink lewat bandpass resonan yang menyapu f0->f1 (400->1800 Hz)"""
    x = pink(n, seed); y = sweep_bp(x, f0, f1, q=2.2) + 0.4 * sweep_bp(x, f0 * 2, f1 * 2, q=3.0)
    return y / (np.std(y) + 1e-12) * amt


def doppler_render(src, t_emit_fn, n, dist_fn):
    """render pendengar: y(t) = s(tau) / r(tau), tau diselesaikan dari t = tau + r(tau)/c (iterasi titik tetap)"""
    t = np.arange(n) / SR; tau = t.copy()
    for _ in range(6): tau = t - dist_fn(tau) / C_SOUND
    s = np.interp(tau * SR, np.arange(len(src)), src, left=0, right=0); r = dist_fn(tau)
    return s / np.maximum(r, 15.0), tau


def generate_stuka_flyby(dur_level=2.0, dur_dive=5.0, dur_pull=1.0, dur_flat=7.0, dive_deg=20.0, v_level=95.0, v_dive=115.0,
                         v_flat=108.0, flat_alt=19.0, pass_offset=30.0, pass_time=None, f0_base=70.0, seed=0):
    """Satu Ju 87 G: datar -> tukik -> pull-up -> terbang rendah melewati kamera.
    Kamera di tanah. pass_offset = jarak samping lintasan dari kamera (m) -> menentukan tajamnya Doppler.
    pass_time = detik saat pesawat tepat di samping kamera (default: tengah fase datar)."""
    T = dur_level + dur_dive + dur_pull + dur_flat; tail = 3.0; n = int((T + tail) * SR); t = np.arange(n) / SR
    t1, t2, t3 = dur_level, dur_level + dur_dive, dur_level + dur_dive + dur_pull
    # kecepatan & sudut per waktu (sumber)
    v = np.interp(t, [0, t1, t2, t3, T + tail], [v_level, v_level, v_dive, v_flat * 1.02, v_flat])
    ang = np.interp(t, [0, t1, t1 + 0.8, t2, t3, T + tail], [0, 0, -dive_deg, -dive_deg, 0, 0]) * np.pi / 180
    x = np.cumsum(v * np.cos(ang)) / SR; z = np.cumsum(v * np.sin(ang)) / SR
    z = z - np.interp(t3, t, z) + flat_alt                                                # mendatar di flat_alt
    pt = pass_time if pass_time is not None else t3 + dur_flat * 0.45
    x = x - np.interp(pt, t, x)                                                           # x=0 saat lewat kamera
    # pitch mesin: naik bertahap selama tukik (rpm & beban), turun sedikit saat pull-up, stabil saat datar
    pitch = np.interp(t, [0, t1, t2, t2 + 0.3, t3, T + tail], [1.0, 1.0, 1.12, 1.10, 1.06, 1.05])
    fb = f0_base * pitch
    eng = engine_core(fb, seed)
    load = np.interp(t, [0, t1, t2 - 0.5, t2, t3, t3 + 1.5, T + tail], [0.15, 0.15, 0.35, 0.9, 1.0, 0.75, 0.7])
    roar = tip_roar(fb, load, seed + 1)
    rush_amt = np.interp(t, [0, t1, t2, t3, t3 + 1.2, T + tail], [0.05, 0.1, 0.85, 0.7, 0.45, 0.4])
    rush = wind_rush(n, 400, 1800, 1.0, seed + 2) * rush_amt
    src = eng + 0.55 * roar + 0.5 * rush
    dist = lambda tau: np.sqrt(np.interp(tau, t, x) ** 2 + pass_offset ** 2 + np.interp(tau, t, z) ** 2)
    y, tau = doppler_render(src, None, n, dist)
    # serapan udara: makin jauh makin tumpul (crossfade LP)
    r = dist(tau); far = np.clip((r - 80) / 900, 0, 1); y = y * (1 - far) + lp(y, 1500) * far
    xr = np.interp(tau, t, x); pan = np.clip(xr / np.maximum(r, 1), -0.9, 0.9)
    st = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)])
    st = st + 0.18 * np.stack([reverb(c, 1.4, 0.03, 2500, early=((0.35, 0.5),), seed=seed + i) for i, c in enumerate(st)])
    return st, {"t_dive": t1, "t_pullup": t2, "t_flat": t3, "t_pass": pt, "dur": T + tail}


def stuka_engine_hook(n, ratio, seed=0):
    """pengganti mesin untuk air3.ENGINE_BY_ID: ratio = laju baling relatif Jumo 211 nominal (dari kecepatan/rpm adegan).
    Doppler & jarak sudah dihitung air3; di sini hanya sumber: mesin + raungan ujung (naik dengan ratio) + wind rush."""
    ratio = np.asarray(ratio, float) * np.ones(n); fb = 70.0 * ratio
    eng = engine_core(fb, seed); load = np.clip((ratio - 0.98) / 0.12, 0.15, 1.0)
    roar = tip_roar(fb, load, seed + 1); rush = wind_rush(n, 400, None if False else 1800, 1.0, seed + 2)
    rush = sweep_bp(pink(n, seed + 3), 400 + 1400 * np.clip((ratio - 1.0) / 0.12, 0, 1), None, q=2.2)
    rush = rush / (np.std(rush) + 1e-12) * np.clip((ratio - 1.0) / 0.12, 0.05, 1.0)
    y = eng + 0.55 * roar + 0.45 * rush; return y / (np.std(y) + 1e-12)


# ───────────────────────── 2. BK 3,7 ─────────────────────────
def bk37_shot(seed=0, dur=1.6):
    g = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = 38 + (180 - 38) * np.exp(-t / (0.040 / 3))                                       # 180 -> 38 Hz dalam ±40 ms
    ph = 2 * np.pi * np.cumsum(f) / SR; tri = 2 / np.pi * np.arcsin(np.sin(ph))
    punch = sat((0.7 * np.sin(ph) + 0.3 * tri) * env_exp(n, 0.09, 0, 0.0008), 2.4)
    crack = hp(g.standard_normal(n), 2500, 4) * env_exp(n, 0.015 / 3, 0, 0.0002) * (t < 0.015 * 1.5)
    body = bp(g.standard_normal(n), 150, 900) * env_exp(n, 0.04, 0, 0.0005)
    tm = 0.07 + 0.01 * g.random()                                                         # breech & getar sayap (FM logam)
    fc, fmod = 1700 + 900 * g.random(), 1.41
    mt = np.where(t >= tm, np.sin(2 * np.pi * fc * (t - tm) + 2.2 * np.exp(-(t - tm) / 0.02) * np.sin(2 * np.pi * fc * fmod * (t - tm))), 0) * env_exp(n, 0.035, tm, 0.0005)
    y = 1.0 * punch + 0.55 * crack + 0.45 * body / (np.abs(body).max() + 1e-12) + 0.22 * mt
    y = y + 0.22 * reverb(y, 0.9, 0.025, 3500, early=((0.18, 0.4),), seed=seed, hpf=65)
    return hp(y, 65, 2)                                                                   # dari udara: potong < 65 Hz pada ekor+langsung


def generate_bk37_cannon(n_shots=6, rpm_per_barrel=150, alternate=True, seed=0):
    """dua laras: bergantian (alternate) -> interval 60/(2*rpm); serempak -> 60/rpm dengan dua tembakan menumpuk"""
    dt = 60 / rpm_per_barrel / (2 if alternate else 1); n = int((n_shots * dt + 2.0) * SR); out = np.zeros((2, n))
    for i in range(n_shots):
        s = bk37_shot(seed + i); k = int(i * dt * SR); m = min(len(s), n - k); side = (-0.35 if i % 2 else 0.35) if alternate else 0
        out[0, k:k + m] += s[:m] * np.cos((side + 1) * np.pi / 4); out[1, k:k + m] += s[:m] * np.sin((side + 1) * np.pi / 4)
        if not alternate: out[:, k:k + m] += 0.9 * bk37_shot(seed + 100 + i)[:m]
    return out


# ───────────────────────── 3. AA tiga faksi ─────────────────────────
def generate_german_flak88(seed=0, dur=4.5, decay=2.0):
    g = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = 35 + (80 - 35) * np.exp(-t / 0.12); ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * env_exp(n, 0.45, 0, 0.003)                                          # sub-drop 80 -> 35 Hz, panjang
    lowmid = sum(reso(g.standard_normal(n), fc, 3) for fc in (55, 75, 95)) * env_exp(n, 0.35, 0, 0.002)   # 45–110 Hz padat
    boom = (reso(g.standard_normal(n), 180, 2.5) + reso(g.standard_normal(n), 260, 2.5) + reso(g.standard_normal(n), 370, 2.5)) * env_exp(n, 0.16, 0, 0.001)
    crack = bp(g.standard_normal(n), 3000, 5000, 4) * env_exp(n, 0.006, 0, 0.0002)
    nz = lambda y: y / (np.abs(y).max() + 1e-12)
    dry = 1.0 * nz(sub) + 0.8 * nz(lowmid) + 0.7 * nz(boom) + 0.45 * nz(crack)
    dry = sat(dry, 2.2)
    wet = reverb(dry, decay, 0.04, 1800, early=((0.32, 0.6), (0.71, 0.4), (1.25, 0.25)), seed=seed)   # lembah/ngarai
    mix = dry + 0.55 * wet
    par = compress(mix, -30, 8, 0.002, 0.25); mix = mix + 0.6 * par / (np.abs(par).max() + 1e-12) * np.abs(mix).max()   # kompresi paralel
    return to_stereo(mix)


def generate_soviet_aa(kind="61k", seed=0, n_shots=None):
    """kind '52k' (85 mm, tunggal, lebih besar) atau '61k' (37 mm, klip 5 peluru ±160–170/menit)"""
    big = kind == "52k"; g = np.random.default_rng(seed)
    n_shots = n_shots or (1 if big else 5); dt = 60 / 165; dur = n_shots * dt + (1.6 if big else 1.0); n = int(dur * SR); out = np.zeros(n)
    for i in range(n_shots):
        m = int((1.4 if big else 0.7) * SR); tt = np.arange(m) / SR
        bark = sum(a * reso(g.standard_normal(m), fc, q) for fc, q, a in ((640, 6, 1), (1150, 8, 0.8), (1700, 9, 0.6), (2150, 10, 0.4)))
        bark = bark * env_exp(m, 0.09 if big else 0.05, 0, 0.0004)
        thump = np.sin(2 * np.pi * np.cumsum(90 + 110 * np.exp(-tt / 0.02)) / SR) * env_exp(m, 0.06 if big else 0.035, 0, 0.0005)
        crack = hp(g.standard_normal(m), 3000, 4) * env_exp(m, 0.004, 0, 0.0002)
        s = sat(bark / (np.abs(bark).max() + 1e-12) + 0.6 * thump + 0.35 * crack, 2.0)
        k = int(i * dt * SR); out[k:k + m] += s[:max(0, min(m, n - k))]
    out = hp(out, 65, 4)                                                                     # potong sub
    for d, a in ((0.048, 0.45), (0.071, 0.3)):                                              # slapback metalik 40–80 ms (sisir)
        k = int(d * SR); sb = bp(out, 900, 4000); out[k:] += a * sb[:-k]
    out = out + 0.15 * reverb(out, 0.6 if big else 0.45, 0.01, 4000, seed=seed)             # ekor pendek
    return to_stereo(out)


def generate_allied_bofors(n_shots=8, rpm=120, seed=0):
    dt = 60 / rpm; g = np.random.default_rng(seed); n = int((n_shots * dt + 1.5) * SR); out = np.zeros(n)
    for i in range(n_shots):
        m = int(1.0 * SR); tt = np.arange(m) / SR; j = 1 + 0.03 * g.standard_normal()       # konsisten: variasi kecil
        punch = np.sin(2 * np.pi * np.cumsum(110 * j + 140 * np.exp(-tt / 0.018)) / SR) * env_exp(m, 0.07, 0, 0.0006)   # 250 -> 110 Hz bulat
        lowmid = bp(g.standard_normal(m), 100, 250, 2) * env_exp(m, 0.06, 0, 0.0008)
        crack = hp(g.standard_normal(m), 2800, 4) * env_exp(m, 0.005, 0, 0.0002)
        clank = bp(g.standard_normal(m), 1200, 3000) * env_exp(m, 0.02, 0.12, 0.0005)     # pengisi klip otomatis
        s = sat(punch + 0.7 * lowmid / (np.abs(lowmid).max() + 1e-12) + 0.3 * crack + 0.15 * clank / (np.abs(clank).max() + 1e-12), 1.8)
        k = int(i * dt * SR); out[k:k + m] += s[:max(0, min(m, n - k))]
    out = out + 0.2 * reverb(out, 1.0, 0.03, 3000, early=((0.25, 0.4),), seed=seed)
    return to_stereo(out)


# ───────────────────────── main ─────────────────────────
def main():
    if sys.argv[1] == "master":
        sr, x = wavfile.read(sys.argv[2]); x = x.astype(float) / (32768.0 if x.dtype == np.int16 else 1.0)
        if sr != SR: x = signal.resample_poly(x, SR, sr, axis=0)
        y, rep = master(x.T); write(sys.argv[3], y); print(json.dumps(rep)); return
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); report = {}
    fly, tl = generate_stuka_flyby()
    jobs = {"stuka_g_dive_flat_flyby": fly, "bk37_6_tembakan": generate_bk37_cannon(6), "bk37_1_tembakan": to_stereo(bk37_shot(0)),
            "flak88_jerman": generate_german_flak88(), "aa_soviet_52k_85mm": generate_soviet_aa("52k"), "aa_soviet_61k_37mm": generate_soviet_aa("61k"),
            "bofors40_sekutu_8_tembakan": generate_allied_bofors(8)}
    for name, x in jobs.items():
        y, rep = master(x); write(f"{out}/{name}.wav", y); report[name] = rep; print(name, rep, flush=True)
    report["_timeline_flyby"] = tl; json.dump(report, open(f"{out}/laporan_master.json", "w"), indent=1)


if __name__ == "__main__":
    main()
