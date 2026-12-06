"""bagration_sfx.py — generator SFX prosedural Operasi Bagration (Juni 1944). Order Nanda 6 Des 2026. LAB SAJA.
Spesifikasi + koreksi fakta: lab/v4/BAGRATION-AV-SPEC.md (Modul 2). Semua sintetis (numpy/scipy), tanpa sampel/rekaman/layanan suara.
Keluaran: audio_output/bagration/*.wav, 48 kHz / 24-bit, -14,8 LUFS, TP <= -2,3 dBTP (master_write dari generate_battle_audio).

Parameter yang bisa diubah (lihat docstring tiap fungsi):
  ju87d_dive_siren(siren=True, dive_deg=75, release_alt=650)  sirene opsional (1944 banyak dicopot, lihat SPEC §0)
  fighter_flyby(engine="db605"|"vk105", v=150, alt=40, offset=25) Doppler tajam = offset kecil / v besar
  il2_strafing_run(n_pairs=14, rockets=2)                       VYa-23 ±600/mnt per senjata
  tank_move(kind="t34_85"|"panther", speed=5.5)                 rantai + mesin + sub sintetis 40–80 Hz (T-34)
  tank_cannon(kind="zis_s_53"|"kwk42")                          dentum + desis/kipas ekstraktor + selongsong
  belarus_ambience(dur=40)                                      angin pinus, burung jarang, artileri jauh berguling
Pakai: python3 lab/audio/bagration_sfx.py [OUTDIR]"""
import json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ww2_sfx as WS
from ww2_sfx import SR, lp, hp, bp, reso, env_exp, reverb, sat, to_stereo, pink, sweep_bp, engine_core, tip_roar, wind_rush, doppler_render
import flak_heavy as FH
from generate_battle_audio import master_write, ap_impact, TARGET_LUFS, TARGET_TP, REPO

nz = lambda y: y / (np.abs(y).max() + 1e-12)
rms = lambda y: np.sqrt(np.mean(y ** 2)) + 1e-12


def _place(src, t, x, z, off, seed, rev=0.18):
    """render sumber bergerak (x(t), z(t)) dilihat pendengar di (0, 0, off): Doppler + 1/r + serapan udara + pan + ruang"""
    n = len(src); dist = lambda tau: np.sqrt(np.interp(tau, t, x) ** 2 + off ** 2 + np.interp(tau, t, z) ** 2)
    y, tau = doppler_render(src, None, n, dist); r = dist(tau)
    far = np.clip((r - 80) / 1200, 0, 1); y = y * (1 - far) + lp(y, 1400) * far
    pan = np.clip(np.interp(tau, t, x) / np.maximum(r, 1), -0.9, 0.9)
    st = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)])
    return st + rev * np.stack([reverb(c, 1.6, 0.03, 2500, early=((0.4, 0.4),), seed=seed + i) for i, c in enumerate(st)])


def _boom(seed, size=1.0, dur=3.5):
    """ledakan (bom / roket / peluru HE): pakai fisika ledakan flak_heavy, gema medan lebih panjang untuk yang besar"""
    P = dict(FH.FLAK88, td=0.009 + 0.006 * size, f0=70 - 15 * size, f1=30, crack=0.6, case=0.0, mech=0.0, trum=0.6 + 0.5 * size,
             echo=[(0.45, 0.35 * size, 800), (1.2, 0.2 * size, 500)])
    return FH.shot(P, seed, dur)


# ───────────────────────── 1. mesin pesawat + sirene ─────────────────────────
def jericho_siren(v, seed=0):
    """sirene Jericho (wind-driven: baling kecil di kaki roda -> nada mengikuti kecepatan udara). Stilisasi (I):
    dua osilator sawtooth detune ±0,7 %, f = 4,2·v Hz (90 m/s ≈ 380 Hz -> 165 m/s ≈ 690 Hz) + resonator 0,6–1,8 kHz, amplitudo ∝ v²"""
    n = len(v); f = 4.2 * v; out = np.zeros(n)
    for det in (0.993, 1.007):
        ph = 2 * np.pi * np.cumsum(f * det) / SR; out += sum(np.sin(k * ph) / k for k in range(1, 12))
    out = sum(a * reso(out, fc, q) for fc, q, a in ((700, 3, 1.0), (1150, 4, 0.7), (1750, 5, 0.45))) + 0.3 * out
    amp = np.clip((v - 70) / 90, 0, 1) ** 2
    return sat(nz(out) * amp * 1.4, 1.6)


def ju87d_dive_siren(siren=True, dive_deg=75.0, release_alt=650.0, alt0=3500.0, seed=0):
    """Ju 87 D: datar -> pushover -> tukik 70–80° (rem tukik membatasi ±160 m/s) -> lepas bom -> pull-up 5–6 g -> rendah menjauh.
    Pendengar di sasaran (tanah). Bom meledak setelah ±jatuh; mesin Jumo 211 mid-low + sirene (opsional) + angin tukik."""
    dt = 1e-3; ts, xs, zs, vs = [], [], [], []; x, z, v, ang, t = 0.0, alt0, 90.0, 0.0, 0.0; ph = 0; t_rel = None
    while t < 30:
        if ph == 0 and t > 2.5: ph = 1
        if ph == 1: ang = max(-dive_deg, ang - 60 * dt); v += (9.8 * np.sin(-ang * np.pi / 180) - 0.006 * max(0, v - 120) ** 1.6 * 9.8 / 20) * dt   # rem tukik
        if ph == 1 and z <= release_alt: ph = 2; t_rel = t
        if ph == 2: ang = min(8, ang + (5.5 * 9.8 / max(v, 60)) * 180 / np.pi * dt); v -= 9.8 * 0.5 * dt * (ang > -40)
        if ph == 2 and ang >= 8: ph = 3
        if ph == 3: ang = max(0, ang - 4 * dt); v += (125 - v) * 0.3 * dt
        x += v * np.cos(ang * np.pi / 180) * dt; z += v * np.sin(ang * np.pi / 180) * dt
        ts.append(t); xs.append(x); zs.append(max(z, 15)); vs.append(v); t += dt
    ts, xs, zs, vs = map(np.array, (ts, xs, zs, vs))
    x_rel = np.interp(t_rel, ts, xs); xs = xs - x_rel - release_alt / np.tan(dive_deg * np.pi / 180)   # garis tukik membidik sasaran (x=0)
    T = 22.0; n = int(T * SR); t = np.arange(n) / SR
    v = np.interp(t, ts, vs); x = np.interp(t, ts, xs); z = np.interp(t, ts, zs)
    fb = 68 * np.interp(v, [80, 170], [1.0, 1.16])
    src = engine_core(fb, seed) + 0.5 * tip_roar(fb, np.clip((v - 90) / 70, 0.15, 1), seed + 1)
    rush = sweep_bp(pink(n, seed + 2), 400 + 1400 * np.clip((v - 90) / 75, 0, 1), None, q=2.2); src += 0.6 * nz(rush) * np.clip((v - 85) / 70, 0, 1) * 3
    if siren: src += 1.1 * jericho_siren(v, seed + 3) * 3
    out = _place(src, t, x, z, 30.0, seed)
    # bom SC 250/500: jatuh dari titik lepas (balistik kasar, sudut ikut tukik), meledak di sasaran
    t_imp = t_rel + 0.5 * (np.sqrt(4 * release_alt / 9.8 + 1) - 1) + 1.6
    b = _boom(seed + 9, 1.6, 5.0); i = int(t_imp * SR); m = min(len(b), n - i)
    out[:, i:i + m] += 1.6 * np.stack([b[:m], b[:m]]) * rms(out[:, :i]) / rms(b) * 3
    return out


def _fighter_engine(n, kind, ratio, seed):
    """DB 605 (Bf 109 G): injeksi -> halus + desing supercharger 2–4 kHz naik dengan rpm (pembeda, I).
    VK-105 (Yak-9): karburator -> letupan kasar (jitter fase), harmonik ganjil lebih banyak, tanpa desing."""
    g = np.random.default_rng(seed); fb = (74 if kind == "db605" else 70) * ratio
    if kind == "vk105": fb = fb * (1 + 0.025 * lp(g.standard_normal(n), 30) * 8)
    eng = engine_core(fb, seed, chug_hz=24 if kind == "db605" else 21, sub=0.5)
    if kind == "vk105":
        ph = 2 * np.pi * np.cumsum(fb * 1.5) / SR; eng = eng + 0.45 * lp(np.sign(np.sin(ph)) * (1 + 0.3 * g.standard_normal(n) * 0.2), 1200)
    else:
        fsc = 2600 * ratio; ph = 2 * np.pi * np.cumsum(fsc) / SR
        eng = eng + 0.12 * (np.sin(ph) + 0.4 * np.sin(2 * ph)) * (1 + 0.2 * lp(g.standard_normal(n), 8))
    return eng + 0.5 * tip_roar(fb, 0.8 * np.ones(n), seed + 1)


def fighter_flyby(engine="db605", v=150.0, alt=40.0, offset=25.0, dur=9.0, seed=0):
    """lintasan lurus melewati kamera (tengah durasi). Rasio Doppler (c+v)/(c−v): 150 m/s ≈ 2,6 (turun ±1,6 oktaf saat lewat)"""
    n = int(dur * SR); t = np.arange(n) / SR; x = v * (t - dur * 0.45); z = np.full(n, alt)
    src = _fighter_engine(n, engine, np.ones(n) * 1.08, seed); src += 0.5 * nz(wind_rush(n, 900, 900, 1.0, seed + 5)) * 0.6
    return _place(src, t, x, z, offset, seed, rev=0.12)


# ───────────────────────── 1b. strafing Il-2 ─────────────────────────
def vya23_shot(seed):
    """VYa-23 23 mm: thump (sweep 160->60 Hz 30 ms) + crack 2,5 kHz + mekanik/getar sayap"""
    g = np.random.default_rng(seed); m = int(0.5 * SR); tt = np.arange(m) / SR
    th = np.sin(2 * np.pi * np.cumsum(60 + 100 * np.exp(-tt / 0.01)) / SR) * env_exp(m, 0.045, 0, 0.0004)
    cr = hp(g.standard_normal(m), 2500, 4) * env_exp(m, 0.004, 0, 0.0001)
    bd = bp(g.standard_normal(m), 200, 800) * env_exp(m, 0.03, 0, 0.0003)
    mech = bp(g.standard_normal(m), 1200, 3500) * env_exp(m, 0.015, 0.03, 0.0003)
    return sat(th + 0.5 * cr + 0.6 * nz(bd) + 0.12 * nz(mech), 2.2)


def rs82_motor(n, seed):
    """desis motor roket RS-82 (propelan padat, terbakar ±0,7 s, perkiraan) lalu meluncur diam"""
    g = np.random.default_rng(seed); t = np.arange(n) / SR
    return bp(g.standard_normal(n), 800, 6000) * (1 + 0.3 * lp(g.standard_normal(n), 60) * 5) * np.clip(t / 0.02, 0, 1) * np.clip((0.75 - t) / 0.08, 0, 1)


def il2_strafing_run(n_pairs=14, rockets=2, v=100.0, alt=25.0, seed=0):
    """pendengar di pinggir jalan konvoi. Il-2 (AM-38) datang rendah dari kiri; 2 x VYa-23 menembak berpasangan ±10/s (600/mnt per
    senjata, D), garis hantaman berjalan di tanah ±5 m per pasang menuju pendengar, ricochet acak; 2 roket RS-82 (desis + whoosh +
    ledakan 82 mm); lalu pesawat melintas di atas kepala dan menjauh."""
    D = 13.0; n = int(D * SR); t = np.arange(n) / SR; g = np.random.default_rng(seed)
    tp = 7.0; x = v * (t - tp); z = alt + np.clip(-x, 0, None) * np.tan(np.radians(8))   # tukik dangkal 8° lalu sapuan rendah
    eng = engine_core(66 * np.ones(n) * 1.06, seed, chug_hz=20, sub=0.7) + 0.6 * tip_roar(66 * np.ones(n), 0.9 * np.ones(n), seed + 1)
    out = _place(eng, t, x, z, 18.0, seed, rev=0.15)
    lvl = rms(out[:, int((tp - 1) * SR):int((tp + 1) * SR)])
    def add(sig, t0, gain, pan):
        sig = np.atleast_2d(sig); sig = np.vstack([sig, sig]) if sig.shape[0] == 1 else sig; i = int(t0 * SR); m = min(sig.shape[1], n - i)
        if m <= 0 or i < 0: return
        out[0, i:i + m] += gain * np.cos((pan + 1) * np.pi / 4) * sig[0, :m] * 1.41; out[1, i:i + m] += gain * np.sin((pan + 1) * np.pi / 4) * sig[1, :m] * 1.41
    t_fire0 = tp - 3.6
    for k in range(n_pairs):
        tf = t_fire0 + k * 0.1 + 0.004 * g.standard_normal(); xs = v * (tf - tp)
        r = np.hypot(xs, np.hypot(np.interp(tf, t, z), 18)); add(vya23_shot(seed + k) * lvl * 6 / max(r, 20) * 20, tf + r / 343, 1.0, np.clip(xs / r, -0.9, 0.9))
        xi = xs + 320 * np.cos(np.radians(9)); ri = np.hypot(xi, 6); ta = tf + 320 / 900 + ri / 343   # peluru ±900 m/s (perkiraan), tiba di tanah
        add(ap_impact(seed + 50 + k, armor=g.random() < 0.3, ricochet=g.random() < 0.25) * lvl * 3.0 * 12 / max(ri, 8), ta, 1.0, np.clip(xi / max(ri, 1), -0.9, 0.9))
    for q in range(rockets):
        tl = t_fire0 - 0.6 + 0.35 * q; xs0 = v * (tl - tp); rt = np.arange(int(2.0 * SR)) / SR; xr = xs0 + (v + 330) * rt; zr = np.full_like(rt, 30.0) * np.clip(1 - rt / 1.1, 0, 1) + 1
        mot = rs82_motor(len(rt), seed + 70 + q); st = _place(mot * 4, rt, xr, zr, 14 + 6 * q, seed + 70, rev=0.1); add(st * lvl / rms(st) * 0.8, tl, 1.0, 0)
        ti = tl + 1.1; xi = xs0 + (v + 330) * 1.1; ri = np.hypot(xi, 14 + 6 * q); b = _boom(seed + 80 + q, 0.7, 3.0)
        add(b * lvl * 2.2 * 25 / max(ri, 12) / rms(b[:int(0.3 * SR)]) * 0.25, ti + ri / 343, 1.0, np.clip(xi / max(ri, 1), -0.9, 0.9))
    return out


# ───────────────────────── 2. lapis baja ─────────────────────────
def tank_move(kind="t34_85", speed=5.5, dur=14.0, offset=12.0, seed=0):
    """tank lewat di depan pendengar. T-34-85: diesel V-2-34 (letup rpm/60·6 ≈ 170 Hz) + sub sintetis 40–80 Hz (keputusan sound
    design, SPEC §0), rantai pitch ±172 mm. Panther: Maybach HL 230 bensin (lebih halus & tinggi, rpm lebih tinggi), rantai lebih rapat
    (pitch ±150 mm, perkiraan ?). Ranting patah & lumpur sesekali (jalan hutan/rawa Belarus)."""
    n = int(dur * SR); t = np.arange(n) / SR; g = np.random.default_rng(seed)
    t34 = kind == "t34_85"; rpm = (1700 if t34 else 2600) * (1 + 0.03 * np.sin(2 * np.pi * 0.25 * t)); ff = rpm / 60 * 6
    ph = 2 * np.pi * np.cumsum(ff) / SR
    eng = sum(np.sin(h * ph + g.random() * 6) / h ** (0.7 if t34 else 1.1) for h in range(1, 9)) * (1 + (0.35 if t34 else 0.15) * np.sin(ph / 6))
    eng = lp(eng + (0.7 if t34 else 0.3) * lp(g.standard_normal(n), 250), 1000 if t34 else 1600)
    if t34: eng = eng + 0.9 * np.sin(2 * np.pi * np.cumsum(48 + 12 * np.sin(2 * np.pi * 0.25 * t)) / SR) * (1 + 0.4 * np.sin(ph / 6))   # sub 40–80 Hz
    pitch = 0.172 if t34 else 0.150; ft = speed / pitch; clank = np.zeros(n)
    for tk in np.arange(g.random() / ft, dur, 1 / ft):
        i = int(tk * SR); m = min(n - i, 2400)
        if m > 0: clank[i:i + m] += (0.4 + 0.6 * g.random()) * (bp(g.standard_normal(m), 600, 4200) + 0.5 * np.sin(2 * np.pi * (1300 + 500 * g.random()) * np.arange(m) / SR)) * np.exp(-np.arange(m) / SR / 0.012)
    wheel = bp(g.standard_normal(n), 120, 500) * (1 + 0.5 * np.sin(2 * np.pi * speed / 2.6 * t))    # roda jalan baja bergulir
    src = eng / rms(eng) + 0.7 * clank / rms(clank) + 0.35 * wheel / rms(wheel)
    for k in range(3):                                                                              # ranting patah tergilas + lumpur
        tb = dur * (0.25 + 0.25 * k) + g.random(); i = int(tb * SR); m = int(0.4 * SR)
        snap = (hp(g.standard_normal(m), 1500) * env_exp(m, 0.006, 0, 0.0001) + 0.6 * reso(g.standard_normal(m), 1800 + 900 * g.random(), 12) * env_exp(m, 0.03, 0, 0.0002))
        src[i:i + m] += 2.5 * nz(snap)
        mud = bp(g.standard_normal(m), 100, 600) * env_exp(m, 0.12, 0.05, 0.02) * (1 + np.sin(2 * np.pi * 9 * np.arange(m) / SR)); src[i:i + m] += 1.2 * nz(mud)
    x = speed * (t - dur / 2); r = np.hypot(x, offset); y = src * offset / r
    far = np.clip((r - offset) / 60, 0, 1); y = y * (1 - far) + lp(y, 1200) * far; pan = np.clip(x / r, -0.9, 0.9)
    st = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)])
    return st + 0.12 * np.stack([reverb(c, 1.2, 0.02, 2500, seed=seed + i) for i, c in enumerate(st)])


def tank_cannon(kind="zis_s_53", seed=0):
    """meriam tank: ledak moncong (flak_heavy fisika) + desis/hembusan + kipas ekstraktor turret (derau 300 Hz–3 kHz ±0,6 s) +
    denting selongsong jatuh di lantai turret (teredam). KwK 42 L/70 (Panther): crack lebih tajam (kecepatan awal tinggi);
    ZiS-S-53 85 mm (T-34-85): dentum lebih bulat-berat. Pendengar di luar, ±30 m."""
    P = dict(FH.FLAK88) if kind == "zis_s_53" else dict(FH.FLAK88, td=0.008, crack=1.5, body=1.6, f0=72, thump=0.6, drive=3.6)
    P.update(case=0.0, mech=0.04, echo=[(0.5, 0.35, 900), (1.3, 0.2, 600)])
    y = FH.shot(P, seed, 4.0); n = len(y); g = np.random.default_rng(seed); t = np.arange(n) / SR
    hiss = bp(g.standard_normal(n), 300, 3000) * env_exp(n, 0.25, 0.35, 0.08) * 0.12
    fan = bp(g.standard_normal(n), 400, 2500) * (1 + 0.3 * np.sin(2 * np.pi * 140 * t)) * np.clip((t - 0.6) / 0.2, 0, 1) * np.clip((2.4 - t) / 0.4, 0, 1) * 0.04
    case = np.zeros(n)
    for k, (tc, a) in enumerate(((0.9, 1.0), (1.15, 0.5), (1.3, 0.25))):
        case += a * FH.ring(n, tc, [890, 1530, 2410], [0.08, 0.05, 0.03], [1, .6, .3], seed + k)
    return to_stereo(y + hiss + fan + 0.05 * lp(case, 2500))


# ───────────────────────── 3. latar Belarus ─────────────────────────
def belarus_ambience(dur=40.0, seed=0):
    """sepi sebelum serangan: angin hutan pinus (pink bp 300 Hz–2 kHz, modulasi 0,05–0,2 Hz), burung jarang (kicau FM pendek),
    artileri jauh berguling terus-menerus (ledakan di LPF 400 Hz, gema 3–5 s, 0,3–2 per detik dalam gugus), ranting jatuh sesekali."""
    n = int(dur * SR); t = np.arange(n) / SR; g = np.random.default_rng(seed)
    wind = np.stack([bp(pink(n, seed + i), 300, 2000) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.06 + 0.05 * i) * t + i) * np.sin(2 * np.pi * 0.17 * t)) for i in range(2)])
    wind = wind / rms(wind) * 0.35
    birds = np.zeros((2, n))
    for _ in range(int(dur / 3)):
        tb = g.random() * (dur - 1); m = int(0.25 * SR); tt = np.arange(m) / SR; f0 = 2800 + 1500 * g.random()
        ch = np.sin(2 * np.pi * np.cumsum(f0 + 600 * np.sin(2 * np.pi * (25 + 15 * g.random()) * tt)) / SR) * np.sin(np.pi * np.clip(tt / 0.22, 0, 1)) ** 2
        p = g.uniform(-0.8, 0.8); i = int(tb * SR); birds[0, i:i + m] += ch * np.cos((p + 1) * np.pi / 4) * 0.05; birds[1, i:i + m] += ch * np.sin((p + 1) * np.pi / 4) * 0.05
    arty = np.zeros(n); tq = 0.5
    while tq < dur - 0.5:
        m = int(1.2 * SR); tt = np.arange(m) / SR; b = np.sin(2 * np.pi * np.cumsum(35 + 50 * np.exp(-tt / 0.08)) / SR) * env_exp(m, 0.35, 0, 0.02) + 0.6 * nz(lp(g.standard_normal(m), 300)) * env_exp(m, 0.4, 0, 0.03)
        i = int(tq * SR); mm = min(m, n - i); arty[i:i + mm] += b[:mm] * (0.4 + 0.6 * g.random()); tq += (0.15 + 0.5 * g.random()) if g.random() < 0.7 else (1.5 + 2.5 * g.random())
    arty = lp(arty, 400, 4); arty = arty + 1.4 * reverb(arty, 4.0, 0.08, 600, seed=seed); arty = arty / rms(arty) * 0.3
    out = wind + birds + np.stack([arty, np.roll(arty, int(0.011 * SR))])
    for _ in range(3):
        i = int(g.random() * (n - SR)); m = int(0.3 * SR); s = hp(g.standard_normal(m), 1500) * env_exp(m, 0.005, 0, 0.0001); out[:, i:i + m] += 0.08 * s
    return out


JOBS = {
    "B01_ju87d_tukik_sirene_jericho":  lambda: ju87d_dive_siren(True),
    "B01_ju87d_tukik_tanpa_sirene":    lambda: ju87d_dive_siren(False),
    "B02_bf109g_db605_flyby":          lambda: fighter_flyby("db605", seed=0),
    "B02_yak9_vk105_flyby":            lambda: fighter_flyby("vk105", seed=1),
    "B03_il2_strafing_vya23_rs82":     lambda: il2_strafing_run(seed=0),
    "B04_t34_85_lewat_rantai_diesel":  lambda: tank_move("t34_85", seed=0),
    "B04_panther_lewat_rantai_maybach": lambda: tank_move("panther", seed=1),
    "B05_t34_85_meriam_zis_s_53":      lambda: tank_cannon("zis_s_53", 0),
    "B05_panther_meriam_kwk42":        lambda: tank_cannon("kwk42", 1),
    "B06_belarus_latar_hutan_artileri": lambda: belarus_ambience(40.0, 0),
}


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "audio_output", "bagration"); os.makedirs(out, exist_ok=True); rows = []
    for name, fn in JOBS.items():
        r = master_write(fn(), os.path.join(out, name + ".wav")); r["lolos"] = abs(r["LUFS"] - TARGET_LUFS) <= 0.5 and r["TP_dBTP"] <= TARGET_TP; rows.append(r)
        print(f'{r["file"]:42s} {r["dur_s"]:6.2f}s {r["LUFS"]:7.2f} LUFS {r["TP_dBTP"]:6.2f} dBTP {r["bit"]} {"OK" if r["lolos"] else "GAGAL"}', flush=True)
    json.dump(rows, open(os.path.join(out, "laporan_loudness.json"), "w"), indent=1)
    bad = [r["file"] for r in rows if not r["lolos"]]; print("SEMUA LOLOS" if not bad else f"GAGAL: {bad}"); return 0 if not bad else 1


if __name__ == "__main__":
    sys.exit(main())
