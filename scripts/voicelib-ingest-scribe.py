"""Masukkan transkrip ElevenLabs Scribe ke segmentasi yang SUDAH ADA tanpa mengubah timestamp asli Scribe maupun hasil segmentasi sebelumnya.
Masukan (hanya dibaca, tidak pernah ditimpa): voice-library/reference/transcripts_external/<sumber>.json  (sumber: wehrmacht|ostheer|us|soviet|active)
Keluaran: voice-library/reference/transcripts/<sumber>.json (DIALOG VERBATIM, di-gitignore) dan voice-library/qc/PHASE1-TRANSCRIPT-MATCH-REPORT.md (hanya angka dan penanda, tanpa kutipan dialog).
Aturan: kata tidak jelas TIDAK dijadikan kalimat tebakan; kata ber-logprob rendah ditandai LOW_CONF dan teksnya dipertahankan apa adanya dari Scribe. Unit = UNKNOWN."""
import json, os, glob, sys, collections
SEG = json.load(open("voice-library/metadata/reference-segments.json"))["segments"]; SRCS = ("wehrmacht", "ostheer", "us", "soviet", "active")
IN, OUT = "voice-library/reference/transcripts_external", "voice-library/reference/transcripts"; os.makedirs(OUT, exist_ok=True); LOWLP = -1.0
def overlap(a0, a1, b0, b1): return max(0.0, min(a1, b1) - max(a0, b0))
report = ["# Phase 1 — Laporan kecocokan transkrip Scribe ↔ segmentasi", "", "Angka dan penanda saja (tanpa kutipan dialog). Timestamp kata = asli dari Scribe, tidak diubah. Penanda: **NO_TEXT** segmen tanpa kata; **AUDIO_EVENT** hanya penanda non-ucapan Scribe; **LOW_CONF** ada kata ber-logprob < −1,0 (berpotensi salah dikenali); **STRADDLE** kata melintasi batas segmen (ditetapkan ke segmen dengan tumpang tindih terbesar); **MULTI_SPEAKER** lebih dari satu pembicara terdeteksi dalam satu segmen (kemungkinan beberapa line menyatu); **SHORT** ≤2 kata; **OUTSIDE** kata di luar semua segmen.", ""]
for src in SRCS:
    f = f"{IN}/{src}.json"
    if not os.path.exists(f): report.append(f"## {src}\nTRANSKRIP BELUM ADA ({f}).\n"); continue
    J = json.load(open(f)); W = [w for w in J.get("words", []) if w.get("type", "word") in ("word", "audio_event")]; segs = [s for s in SEG if s["source"] == src]; per = {s["id"]: [] for s in segs}; outside = []; straddle = set()
    for w in W:
        best = max(((overlap(w["start"], w["end"], s["t_start"] - 0.05, s["t_end"] + 0.05), s["id"]) for s in segs), default=(0, None))
        covered = [s["id"] for s in segs if overlap(w["start"], w["end"], s["t_start"] - 0.05, s["t_end"] + 0.05) > 0]
        if best[0] <= 0: outside.append(w)
        else:
            per[best[1]].append(w)
            if len(covered) > 1: straddle.add(best[1])
    res = {}
    for s in segs:
        ws = per[s["id"]]; words = [w for w in ws if w.get("type", "word") == "word"]; ev = [w for w in ws if w.get("type") == "audio_event"]; fl = []
        if not ws: fl.append("NO_TEXT")
        elif not words: fl.append("AUDIO_EVENT")
        if any((w.get("logprob") is not None and w["logprob"] < LOWLP) for w in words): fl.append("LOW_CONF")
        if s["id"] in straddle: fl.append("STRADDLE")
        if len({w.get("speaker_id") for w in words if w.get("speaker_id")}) > 1: fl.append("MULTI_SPEAKER")
        if 0 < len(words) <= 2: fl.append("SHORT")
        if s["kind_guess"] == "ucapan" and "NO_TEXT" in fl: fl.append("HEURISTIC_CONFLICT")
        if s["kind_guess"] == "non-ucapan?" and words and "SHORT" not in fl: fl.append("HEURISTIC_CONFLICT")
        res[s["id"]] = {"t_start": s["t_start"], "t_end": s["t_end"], "kind_guess": s["kind_guess"], "unit": "UNKNOWN", "language_code": J.get("language_code"), "language_probability": J.get("language_probability"),
                        "text_verbatim": " ".join(w["text"].strip() for w in words), "audio_events": [w["text"] for w in ev], "words": [{"w": w["text"], "t0": w["start"], "t1": w["end"], "speaker": w.get("speaker_id"), "logprob": w.get("logprob")} for w in ws], "flags": fl}
    json.dump(res, open(f"{OUT}/{src}.json", "w"), indent=1, ensure_ascii=False)
    c = collections.Counter(x for r in res.values() for x in r["flags"]); nt = sum(1 for r in res.values() if r["text_verbatim"])
    report += [f"## {src}", f"- Bahasa terdeteksi Scribe (tingkat file): **{J.get('language_code')}** (p={J.get('language_probability')})", f"- Segmen: {len(segs)}; berisi kata: {nt}; kata Scribe di luar semua segmen (OUTSIDE): **{len(outside)}**", f"- Penanda: {dict(c)}", ""]
    if outside: report.append("  - OUTSIDE (potensi ucapan yang terlewat oleh segmentasi, atau halusinasi Scribe): waktu " + ", ".join(f"{w['start']:.1f}" for w in outside[:20]) + (" ..." if len(outside) > 20 else "") + "\n")
open("voice-library/qc/PHASE1-TRANSCRIPT-MATCH-REPORT.md", "w").write("\n".join(report) + "\n"); print("\n".join(report))
