"""PHASE 1 (bagian objektif): segmentasi + pengukuran akustik voice line referensi (Road to Valor: WWII). TIDAK ada transkripsi di sini (tidak ada engine ASR di environment).
Keluaran: voice-library/metadata/reference-segments.json (+ .csv), klip lokal voice-library/reference/_clips/ (di-gitignore: materi berhak cipta, hanya analisis internal).
Pakai: python3 scripts/voicelib-analyze.py"""
import subprocess, numpy as np, glob, os, json, csv, wave
D = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; SR = 16000; HOP = 160
SRC = {"wehrmacht": ("c28e5b45", "All Wehrmacht Unit Voiceovers"), "ostheer": ("94cc69d4", "All Ostheer Unit Voiceovers"), "us": ("0dbf8f05", "All U.S. Unit Voiceovers"), "soviet": ("86546caa", "All Soviet Unit Voiceovers"), "active": ("7dd063ad", "Active Skill Voicelines")}
OUT = "voice-library"; CL = f"{OUT}/reference/_clips"; os.makedirs(CL, exist_ok=True)
def pcm(f, ch=1, sr=SR): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", str(ch), "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
def frames_db(x): n = len(x) // HOP; e = np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(axis=1) + 1e-12); return 20 * np.log10(e)
def segment(db, thr=-55.0, merge=0.12, minlen=0.2):
    act = db > thr; segs = []; i = 0; n = len(act)
    while i < n:
        if act[i]:
            j = i
            while j < n and act[j]: j += 1
            segs.append([i, j]); i = j
        else: i += 1
    out = []
    for s in segs:   # gabung jeda sangat pendek (< merge)
        if out and (s[0] - out[-1][1]) * HOP / SR < merge: out[-1][1] = s[1]
        else: out.append(s)
    return [(a, b) for a, b in out if (b - a) * HOP / SR >= minlen]
def f0_track(x, e_db):
    w = 640; n = (len(x) - w) // HOP; idx = np.arange(w)[None, :] + HOP * np.arange(n)[:, None]; fr = x[idx] * np.hanning(w)[None, :]
    F = np.fft.rfft(fr, 2 * w, axis=1); ac = np.fft.irfft(np.abs(F) ** 2, axis=1)[:, :w]; ac = ac / (ac[:, :1] + 1e-12)
    lo, hi = SR // 400, SR // 60; seg = ac[:, lo:hi]; k = seg.argmax(axis=1); pk = seg.max(axis=1)
    f0 = SR / (k + lo); vo = (pk > 0.45) & (e_db[:n] > -45); f0[~vo] = np.nan; return f0, pk
def feats(x, a, b):
    s = x[a * HOP:b * HOP]; db = frames_db(s); act = db > db.max() - 40; dur = len(s) / SR
    f0, pk = f0_track(s, db) if len(s) > 1400 else (np.array([np.nan]), np.array([0.0])); v = f0[~np.isnan(f0)]
    S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; fr = np.fft.rfftfreq(len(s), 1 / SR); c = np.cumsum(S) / S.sum()
    cen = float((S * fr).sum() / S.sum()); r85 = float(fr[np.searchsorted(c, 0.85)]); bw99 = float(fr[np.searchsorted(c, 0.99)]); hi = float(S[(fr >= 4000)].sum() / S[(fr >= 100) & (fr < 4000)].sum())
    # laju suku kata (PROKSI): puncak amplop 300-3000 Hz
    from scipy.signal import butter, sosfilt, find_peaks
    bp = sosfilt(butter(4, [300, 3000], "band", fs=SR, output="sos"), s); env = np.sqrt(np.convolve(bp ** 2, np.ones(640) / 640, "same") + 1e-12); ed = 20 * np.log10(env[::HOP] + 1e-9)
    pks, _ = find_peaks(ed, prominence=6, distance=12); syl = len(pks) / max(dur, 0.1)
    # jeda internal: dip > 120 ms di bawah (puncak-35 dB)
    low = db < db.max() - 35; pauses = 0; run = 0
    for q in low:
        if q: run += 1
        else:
            if run * HOP / SR >= 0.12: pauses += 1
            run = 0
    return {"dur_s": round(dur, 2), "rms_dbfs": round(float(db[act].mean()), 1), "peak_dbfs": round(float(20 * np.log10(np.abs(s).max() + 1e-9)), 1), "dyn_db": round(float(np.percentile(db, 95) - np.percentile(db, 10)), 1),
            "f0_med_hz": None if len(v) < 5 else round(float(np.median(v)), 1), "f0_p10": None if len(v) < 5 else round(float(np.percentile(v, 10)), 1), "f0_p90": None if len(v) < 5 else round(float(np.percentile(v, 90)), 1),
            "f0_span_st": None if len(v) < 5 else round(float(12 * np.log2(np.percentile(v, 90) / np.percentile(v, 10))), 1), "voiced_ratio": round(float((~np.isnan(f0)).mean()), 2),
            "centroid_hz": round(cen), "rolloff85_hz": round(r85), "bw99_hz": round(bw99), "hi_lo_ratio": round(hi, 4), "syl_per_s_proxy": round(syl, 2), "internal_pauses": pauses}
def split_long(db, a, b, maxlen=5.0, dip=30.0, mindip=0.18, minsub=0.35):
    if (b - a) * HOP / SR <= maxlen: return [(a, b)]
    seg = db[a:b]; low = seg < seg.max() - dip; cuts = []; i = 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            if (j - i) * HOP / SR >= mindip: cuts.append((i, j))
            i = j
        else: i += 1
    out = []; cur = 0
    for c0, c1 in cuts:
        if (c0 - cur) * HOP / SR >= minsub: out.append((a + cur, a + c0))
        cur = c1
    if (len(seg) - cur) * HOP / SR >= minsub: out.append((a + cur, b))
    return out or [(a, b)]
allseg = []; summary = {}
for key, (pre, title) in SRC.items():
    f = glob.glob(D + pre + "*.mp3")[0]; x = pcm(f); st = pcm(f, 2).reshape(-1, 2); corr = float(np.corrcoef(st[:, 0], st[:, 1])[0, 1]); db = frames_db(x); segs = [q for (a0, b0) in segment(db) for q in split_long(db, a0, b0)]
    os.makedirs(f"{CL}/{key}", exist_ok=True); rows = []; prev_end = 0.0
    for n, (a, b) in enumerate(segs, 1):
        t0, t1 = a * HOP / SR, b * HOP / SR; ft = feats(x, a, b); ft['kind_guess'] = ('ucapan' if (ft['syl_per_s_proxy'] >= 1.3 and ft['voiced_ratio'] >= 0.25) else 'non-ucapan?' if (ft['syl_per_s_proxy'] < 0.9 or ft['voiced_ratio'] < 0.1) else 'tidak pasti'); ft.update({"id": f"{key}-{n:03d}", "source": key, "source_title": title, "t_start": round(t0, 2), "t_end": round(t1, 2), "gap_before_s": round(t0 - prev_end, 2)}); prev_end = t1; rows.append(ft)
        i0, i1 = max(0, int((t0 - 0.08) * 22050)), int((t1 + 0.12) * 22050); y = pcm(f, 1, 22050)[i0:i1] if n == 1 else None  # klip ditulis di bawah
    y_all = pcm(f, 1, 22050)
    for r in rows:
        i0, i1 = max(0, int((r["t_start"] - 0.08) * 22050)), int((r["t_end"] + 0.12) * 22050)
        with wave.open(f"{CL}/{key}/{r['id']}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes((np.clip(y_all[i0:i1], -1, 1) * 32767).astype("<i2").tobytes())
    allseg += rows; gaps = np.array([r["gap_before_s"] for r in rows[1:]])
    summary[key] = {"file": os.path.basename(f), "dur_s": round(len(x) / SR, 1), "L_R_corr": round(corr, 3), "segmen": len(rows), "durasi_segmen_s": {"p10": round(float(np.percentile([r["dur_s"] for r in rows], 10)), 2), "median": round(float(np.median([r["dur_s"] for r in rows])), 2), "p90": round(float(np.percentile([r["dur_s"] for r in rows], 90)), 2), "maks": max(r["dur_s"] for r in rows)},
        "gap_s": {"p10": round(float(np.percentile(gaps, 10)), 2), "median": round(float(np.median(gaps)), 2), "p90": round(float(np.percentile(gaps, 90)), 2), "maks": round(float(gaps.max()), 2)}}
    print(key, summary[key], flush=True)
json.dump({"summary": summary, "segments": allseg}, open(f"{OUT}/metadata/reference-segments.json", "w"), indent=1, ensure_ascii=False)
with open(f"{OUT}/metadata/reference-segments.csv", "w", newline="") as fh: w = csv.DictWriter(fh, fieldnames=list(allseg[0].keys())); w.writeheader(); w.writerows(allseg)
print("total segmen", len(allseg))
