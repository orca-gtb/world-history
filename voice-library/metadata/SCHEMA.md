# Skema tiga lapis (dipisah file dan status git)
| Lapis | Isi | File | Git |
|---|---|---|---|
| 1. DIALOG ASLI | Teks verbatim dari Scribe + timestamp kata asli + penanda (NO_TEXT, LOW_CONF, STRADDLE, MULTI_SPEAKER, SHORT, OUTSIDE, AUDIO_EVENT, HEURISTIC_CONFLICT) | `reference/transcripts/<sumber>.json` | **di-gitignore** (berhak cipta) |
| 2. INTERPRETASI FUNGSI | Kategori fungsi per segmen (acknowledgment, movement, combat, under fire, reload/prep, casualty, command, special/active, other, **UNKNOWN**) + tingkat keyakinan + alasan berupa PARAFRASE | `metadata/interpretation/<sumber>.json` | masuk git |
| 3. REKOMENDASI KREATIF | Saran untuk identitas World History (original) | `qc/PHASE2-*.md` dan dokumen blueprint | masuk git |
Aturan: `unit` = UNKNOWN sampai ada bukti kuat (kalimat yang menyebut jenis unit, atau konteks yang konsisten); kata tidak jelas tidak diubah menjadi kalimat tebakan; interpretasi tidak boleh ditulis di lapis 1.
