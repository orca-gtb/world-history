"""Bangun katalog markdown Phase 1 dari voice-library/metadata/reference-segments.json. Kolom unit/bahasa/fungsi = UNKNOWN sampai ada transkrip."""
import json, os
d = json.load(open("voice-library/metadata/reference-segments.json")); S = d["summary"]; seg = d["segments"]
TITLE = {"wehrmacht": "All Wehrmacht Unit Voiceovers", "ostheer": "All Ostheer Unit Voiceovers", "us": "All U.S. Unit Voiceovers", "soviet": "All Soviet Unit Voiceovers", "active": "Active Skill Voicelines"}
o = ["# Phase 1 — Reference Audio Catalog (OBJEKTIF, tanpa transkripsi)", "",
 "**Status jujur:** kelima file DAPAT diakses dan disegmentasi/diukur secara akustik. Isi ucapan **BELUM ditranskripsi**: tidak ada engine ASR yang bisa dipakai di environment ini (bobot Whisper diblokir proxy jaringan). Karena itu kolom `Unit`, `Bahasa`, `Fungsi`, `Pemicu`, `Kalimat` sengaja **UNKNOWN** — tidak ada dialog yang dikarang.",
 "", "Kolom `Jenis (heuristik)` = tebakan akustik (laju suku kata dan rasio voiced), BUKAN pendengaran: `ucapan`, `tidak pasti`, atau `non-ucapan?` (kandidat musik/efek/intro). Segmen pertama dan terakhir tiap file umumnya intro/outro.", "",
 "## Ringkasan per file", "", "| Sumber | Judul | Durasi | Segmen | ucapan / tidak pasti / non-ucapan? | Korelasi L/R |", "|---|---|---|---|---|---|"]
for k, v in S.items():
    r = [s for s in seg if s["source"] == k]; c = {g: sum(1 for s in r if s["kind_guess"] == g) for g in ("ucapan", "tidak pasti", "non-ucapan?")}
    o.append(f"| {k} | {TITLE[k]} | {v['dur_s']} s | {v['segmen']} | {c['ucapan']} / {c['tidak pasti']} / {c['non-ucapan?']} | {v['L_R_corr']} |")
for k in S:
    o += ["", f"## {TITLE[k]} (`{k}`)", "", "| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |", "|---|---|---|---|---|---|---|---|---|---|"]
    for s in seg:
        if s["source"] == k: o.append(f"| {s['id']} | {s['t_start']:.2f}–{s['t_end']:.2f} | {s['dur_s']} | {s['kind_guess']} | UNKNOWN | UNKNOWN | UNKNOWN | {s['f0_med_hz'] or '-'} | {s['rms_dbfs']} | {s['syl_per_s_proxy']} |")
open("voice-library/qc/PHASE1-REFERENCE-CATALOG.md", "w").write("\n".join(o) + "\n"); print(len(o), "baris")
