"""generate_battle_audio.py — generator audio prosedural adegan Ju 87 G "Kanonenvogel" vs kolom T-34 (arahan Nanda 6 Des 2026). LAB SAJA.

Semua suara disintesis dari nol (numpy/scipy). Tidak ada rekaman, sampel game, atau layanan suara.
Keluaran: WAV 48 kHz / 24-bit PCM (soundfile) di folder audio_output/ (di root repo, tidak ikut git),
tiap file dimaster ke -14,8 LUFS terintegrasi (ITU-R BS.1770-4) dengan true peak <= -2,3 dBTP
(limiter look-ahead pada sinyal oversampling 4x di akhir rantai), lalu diukur ULANG setelah dikuantisasi 24-bit.

Modul:
  1  mesin Ju 87 G (Jumo 211, tanpa sirene): tukik 20° -> pull-out -> flatting + Doppler   (ww2_sfx.generate_stuka_flyby)
  2  meriam BK 3,7 (±150 rpm/laras, sub-punch 180->38 Hz, crack, breech, HPF 65 Hz)         (ww2_sfx.generate_bk37_cannon)
  3  AA per faksi: Jerman Flak 88 + Flak 38 (baru), Soviet 52-K + 61-K, Sekutu Bofors + M1 90 mm (baru)
  4  efek tempur: hantaman AP ke baja (+ ricochet, baru), diesel V-2 + rantai T-34 (lewat, baru), api + cook-off
  5  montase 22 dtk: semua lapisan dalam satu adegan (untuk cek mix)
Pakai:  python3 lab/audio/generate_battle_audio.py [OUTDIR]       (default: <repo>/audio_output)
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ww2_sfx as WS                                     # DSP dasar + master BS.1770 + generator resep
from ww2_sfx import SR, lp, hp, bp, reso, env_exp, reverb, compress, sat, to_stereo

TARGET_LUFS, TARGET_TP = -14.8, -2.3
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
nz = lambda y: y / (np.abs(y).max() + 1e-12)


# ───────────────────────── 3b. AA tambahan ─────────────────────────
def generate_german_flak38(n_shots=10, rpm=200, seed=0):
    """2 cm Flak 38 (AA ringan Jerman). Laju praktis ±180–220/menit (siklik 420–480; Wikipedia, perkiraan).
    Karakter: tajam cepat, crack 20 mm kuat, badan 150–600 Hz, sedikit sub, ekor medan pendek."""
    g = np.random.default_rng(seed); dt = 60 / rpm; n = int((n_shots * dt + 1.4) * SR); out = np.zeros(n)
    for i in range(n_shots):
        m = int(0.6 * SR); tt = np.arange(m) / SR; j = 1 + 0.04 * g.standard_normal()
        pop = np.sin(2 * np.pi * np.cumsum(70 * j + 160 * np.exp(-tt / 0.012)) / SR) * env_exp(m, 0.03, 0, 0.0004)
        body = bp(g.standard_normal(m), 150, 600) * env_exp(m, 0.035, 0, 0.0003)
        crack = hp(g.standard_normal(m), 2600, 4) * env_exp(m, 0.003, 0, 0.0001)
        bolt = bp(g.standard_normal(m), 1800, 4200) * env_exp(m, 0.012, 0.06, 0.0003)    # baut/gerak mekanik
        s = sat(0.9 * pop + 0.8 * nz(body) + 0.6 * crack + 0.12 * nz(bolt), 2.4)
        k = int(i * dt * SR); out[k:k + m] += s[:max(0, min(m, n - k))]
    out = out + 0.3 * reverb(out, 1.2, 0.03, 2500, early=((0.21, 0.4), (0.55, 0.25)), seed=seed)
    return to_stereo(out)


def generate_allied_m1_90mm(n_shots=3, rpm=24, seed=0):
    """90 mm M1 (AA berat Sekutu/AS). Laju ±22–25/menit (perkiraan). Karakter: bulat & penuh, punch 80–250 Hz,
    lebih 'rapi' dari Flak 88 (tanpa saturasi keras), ekor lapang sedang. Pola ritmis per tembakan."""
    g = np.random.default_rng(seed); dt = 60 / rpm; n = int(((n_shots - 1) * dt + 3.2) * SR); out = np.zeros(n)
    for i in range(n_shots):
        m = int(3.0 * SR); tt = np.arange(m) / SR
        punch = np.sin(2 * np.pi * np.cumsum(60 + 160 * np.exp(-tt / 0.03)) / SR) * env_exp(m, 0.22, 0, 0.002)
        round_ = bp(g.standard_normal(m), 90, 260, 2) * env_exp(m, 0.14, 0, 0.001)
        crack = hp(g.standard_normal(m), 2800, 4) * env_exp(m, 0.005, 0, 0.0002)
        s = sat(punch + 0.8 * nz(round_) + 0.35 * crack, 1.5)
        s = s + 0.5 * reverb(s, 1.6, 0.04, 2200, early=((0.4, 0.45), (0.95, 0.25)), seed=seed + i)
        k = int(i * dt * SR); out[k:k + m] += s[:max(0, min(m, n - k))]
    return to_stereo(out)


# ───────────────────────── 4. efek tempur ─────────────────────────
def ap_impact(seed=0, armor=True, ricochet=False):
    """hantaman peluru AP 37 mm: tumbukan tumpul + denting baja tak harmonis (mode pelat tebal) + semburan logam pijar.
    ricochet=True: peluru memantul -> desing menurun (Doppler, 3,2 -> 1,1 kHz) setelah denting."""
    g = np.random.default_rng(seed); n = int(1.6 * SR); t = np.arange(n) / SR
    y = lp(g.standard_normal(n), 700) * env_exp(n, 0.05, 0, 0.0003) * 0.9
    if armor:
        for f, d, a in ((523, 0.22, 1), (811, 0.16, 0.8), (1377, 0.11, 0.55), (2093, 0.08, 0.4), (2950, 0.05, 0.25)):
            y += 0.35 * a * np.sin(2 * np.pi * f * t + g.random() * 6) * np.exp(-t / d)
        y += 0.7 * hp(g.standard_normal(n), 3000) * env_exp(n, 0.004, 0, 0.0001)
        y += 0.25 * bp(g.standard_normal(n), 2500, 7000) * env_exp(n, 0.18, 0.02, 0.005) * (1 + 0.6 * np.sin(2 * np.pi * 23 * t))   # percik logam
    else:
        y += 0.6 * nz(bp(g.standard_normal(n), 150, 1500)) * env_exp(n, 0.12, 0, 0.0005)
    if ricochet:
        t0 = 0.035; m = t >= t0; tt = np.where(m, t - t0, 0); f = 1100 + 2100 * np.exp(-tt / 0.18)
        wh = np.sin(2 * np.pi * np.cumsum(f) / SR) * m * env_exp(n, 0.35, t0, 0.003)
        y += 0.45 * (wh + 0.4 * bp(g.standard_normal(n), 1500, 4500) * m * env_exp(n, 0.25, t0, 0.003))
    return nz(y)


def t34_column_pass(dur=12.0, n_tanks=3, spacing_s=2.6, seed=0):
    """kolom T-34 lewat di depan pendengar (jarak lateral 25 m, 5 m/s): diesel V-2 12 silinder (letupan rpm/60*6 Hz)
    + derak rantai (±29 mata/dtk pada 5 m/s, pitch ±172 mm) + decit roda; gain 1/r + LPF udara + pan."""
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((2, n)); g = np.random.default_rng(seed)
    for k in range(n_tanks):
        rpm = 1550 + 120 * g.random(); ff = rpm / 60 * 6 * (1 + 0.02 * np.sin(2 * np.pi * 0.3 * t + k)); ph = 2 * np.pi * np.cumsum(ff) / SR
        eng = sum(np.sin(h * ph + g.random() * 6) / h ** 0.8 for h in range(1, 8)) * (1 + 0.3 * np.sin(ph / 6))
        eng = lp(eng + 0.6 * lp(g.standard_normal(n), 220), 900)
        clank = np.zeros(n); ft = 5.0 / 0.172
        for tk in np.arange(g.random() / ft, dur, 1 / ft):
            i = int(tk * SR); m = min(n - i, 1600)
            if m > 0: clank[i:i + m] += (0.4 + 0.6 * g.random()) * bp(g.standard_normal(m), 900, 4200) * np.exp(-np.arange(m) / SR / 0.008)
        sq = bp(g.standard_normal(n), 2400, 3200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * t + k)) ** 4 * 0.25
        src = eng / np.sqrt(np.mean(eng ** 2)) + 0.55 * clank / (np.sqrt(np.mean(clank ** 2)) + 1e-12) + sq
        x = 5.0 * (t - dur / 2 - (k - (n_tanks - 1) / 2) * spacing_s); r = np.hypot(x, 25.0)
        gain = 25.0 / r; far = np.clip((r - 25) / 80, 0, 1); src = src * (1 - far) + lp(src, 1200) * far
        pan = np.clip(x / r, -0.9, 0.9); y = src * gain
        out[0] += y * np.cos((pan + 1) * np.pi / 4); out[1] += y * np.sin((pan + 1) * np.pi / 4)
    return out


def fire_and_cookoff(dur=10.0, seed=0):
    """T-34 terbakar: dentum dalam (BBM/amunisi) di awal, gemuruh api (derau rendah termodulasi) + gemeretak,
    letupan amunisi acak (cook-off) tiap ±0,9–2,3 dtk."""
    g = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    roar = lp(g.standard_normal(n), 400) * (1 + 4 * lp(g.standard_normal(n), 3)) * np.clip(t / 0.6, 0, 1)
    crk = np.zeros(n)
    for _ in range(int(dur * 25)):
        i = g.integers(0, n - 400); crk[i:i + 400] += g.standard_normal() * hp(g.standard_normal(400), 2000) * np.exp(-np.arange(400) / 60)
    y = 0.6 * roar / np.sqrt(np.mean(roar ** 2)) + 0.4 * crk / (np.sqrt(np.mean(crk ** 2)) + 1e-12)
    def boom(s, big):
        m = int(1.5 * SR); tt = np.arange(m) / SR; gg = np.random.default_rng(s)
        b = np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt / 0.04)) / SR) * env_exp(m, 0.3 if big else 0.12, 0, 0.002)
        b += 0.8 * nz(bp(gg.standard_normal(m), 120, 900)) * env_exp(m, 0.2 if big else 0.08, 0, 0.001) + 0.3 * hp(gg.standard_normal(m), 2500) * env_exp(m, 0.005, 0, 0.0002)
        return sat(b, 2.0) * (3.0 if big else 1.6)
    ev = [(0.0, True)]; tp = 1.2
    while tp < dur - 1: ev.append((tp, False)); tp += 0.9 + 1.4 * g.random()
    for k, (te, big) in enumerate(ev):
        b = boom(seed * 10 + k, big); i = int(te * SR); m = min(len(b), n - i); y[i:i + m] += b[:m]
    y = y + 0.25 * reverb(y, 1.4, 0.03, 2500, seed=seed)
    return to_stereo(y)


# ───────────────────────── 5. montase ─────────────────────────
def battle_montage(seed=0):
    """22 dtk: flyby Ju 87 G (tukik->flatting), 2 rentetan BK 3,7 di jendela tembak, hantaman AP (1 pantul),
    kolom T-34 di latar, brew-up + cook-off setelah tembakan ke-4, Flak 38 sisa unit Jerman di kejauhan tidak dipakai
    (konteks adegan: yang menembak balik pihak Soviet, 61-K jauh)."""
    D = 22.0; n = int(D * SR); mix = np.zeros((2, n))
    def add(x, t0, gain=1.0, pan=0.0):
        x = np.atleast_2d(x); x = np.vstack([x, x]) if x.shape[0] == 1 else x; i = int(t0 * SR); m = min(x.shape[1], n - i)
        if m <= 0: return
        L, R = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        mix[0, i:i + m] += gain * L * x[0, :m]; mix[1, i:i + m] += gain * R * x[1, :m]
    fly, _ = WS.generate_stuka_flyby(dur_level=2.0, dur_dive=5.0, dur_pull=1.0, dur_flat=8.0, pass_time=8.6, seed=seed)
    add(fly / (np.abs(fly).max() + 1e-12), 0.5, 0.9)
    col = t34_column_pass(D, 3, 2.6, seed); add(col / np.abs(col).max(), 0.0, 0.25)
    shots = [5.2, 5.4, 5.6, 5.8, 6.0, 6.2]
    for i, ts in enumerate(shots): s = WS.bk37_shot(seed + i); add(nz(s), ts, 0.8, -0.2 if i % 2 else 0.2)
    for i, ts in enumerate(shots): add(ap_impact(seed + 40 + i, armor=i % 3 != 1, ricochet=i == 2), ts + 0.42, 0.45, 0.1)
    fc = fire_and_cookoff(D - 6.7, seed + 7); add(fc / np.abs(fc).max(), 6.7, 0.7, 0.1)
    aa = WS.generate_soviet_aa("61k", seed + 3, 5); add(nz(aa), 11.5, 0.22, -0.6)
    return mix


# ───────────────────────── master + tulis 24-bit ─────────────────────────
def master_write(x, path):
    x = np.atleast_2d(np.asarray(x, float))
    if x.shape[0] == 1: x = np.vstack([x, x])
    y, rep = WS.master(x, TARGET_LUFS, TARGET_TP)
    for _ in range(3):                                   # ukur ulang SETELAH kuantisasi 24-bit (dither TPDF 1 LSB)
        q = np.round(y * 2 ** 23 + (np.random.default_rng(1).random(y.shape) - np.random.default_rng(2).random(y.shape))) / 2 ** 23
        tp = WS.true_peak_db(q)
        if tp <= TARGET_TP: break
        y = y * 10 ** ((TARGET_TP - 0.05 - tp) / 20)
    sf.write(path, q.T, SR, subtype="PCM_24")
    chk, sr = sf.read(path, always_2d=True)                # verifikasi dari file yang benar-benar tertulis
    return {"file": os.path.basename(path), "sr": sr, "bit": sf.info(path).subtype, "dur_s": round(chk.shape[0] / sr, 2),
            "LUFS": round(WS.lufs(chk.T), 2), "TP_dBTP": round(WS.true_peak_db(chk.T), 2), "gain_dB": rep["gain_dB"]}


JOBS = {
    "01_ju87g_jumo211_tukik_flatting":  lambda: WS.generate_stuka_flyby(seed=0)[0],
    "02_bk37_1_tembakan":               lambda: WS.bk37_shot(0),
    "02_bk37_rentetan_6":               lambda: WS.generate_bk37_cannon(6, 150, True, 0),
    "03_aa_jerman_flak88":              lambda: WS.generate_german_flak88(0),
    "03_aa_jerman_flak38_20mm":         lambda: generate_german_flak38(10, 200, 0),
    "03_aa_soviet_52k_85mm":            lambda: WS.generate_soviet_aa("52k", 0),
    "03_aa_soviet_61k_37mm":            lambda: WS.generate_soviet_aa("61k", 0),
    "03_aa_sekutu_bofors40":            lambda: WS.generate_allied_bofors(8, 120, 0),
    "03_aa_sekutu_m1_90mm":             lambda: generate_allied_m1_90mm(3, 24, 0),
    "04_ap_hantam_baja":                lambda: ap_impact(0, True, False),
    "04_ap_ricochet":                   lambda: ap_impact(1, True, True),
    "04_ap_meleset_tanah":              lambda: ap_impact(2, False, False),
    "04_t34_diesel_rantai_lewat":       lambda: t34_column_pass(12.0, 3, 2.6, 0),
    "04_t34_api_cookoff":               lambda: fire_and_cookoff(10.0, 0),
    "05_montase_pertempuran":           lambda: battle_montage(0),
}


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "audio_output"); os.makedirs(out, exist_ok=True)
    rows = []
    for name, fn in JOBS.items():
        r = master_write(fn(), os.path.join(out, name + ".wav")); r["lolos"] = abs(r["LUFS"] - TARGET_LUFS) <= 0.5 and r["TP_dBTP"] <= TARGET_TP
        rows.append(r); print(f'{r["file"]:42s} {r["dur_s"]:6.2f}s  {r["LUFS"]:7.2f} LUFS  {r["TP_dBTP"]:6.2f} dBTP  {r["bit"]}  {"OK" if r["lolos"] else "GAGAL"}')
    json.dump(rows, open(os.path.join(out, "laporan_loudness.json"), "w"), indent=1)
    bad = [r["file"] for r in rows if not r["lolos"]]
    print("SEMUA LOLOS" if not bad else f"GAGAL: {bad}"); return 0 if not bad else 1


if __name__ == "__main__":
    sys.exit(main())
