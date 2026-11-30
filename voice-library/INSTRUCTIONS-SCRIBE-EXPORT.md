# Instruksi untuk operator — transkripsi Scribe (Jalur A)
Syarat: penggunaan dan pemrosesan file referensi harus sesuai ketentuan layanan ElevenLabs (keputusan operator). Hasil dipakai HANYA sebagai bahan analisis desain, bukan aset World History.

Untuk KELIMA file, di ElevenLabs → Speech to Text (Scribe v1):
1. Unggah satu file mp3 utuh (jangan dipotong; timestamp harus sesuai file asli).
2. Pengaturan: **bahasa = otomatis** (jangan dipaksa), **timestamp = per kata**, **tag audio event = ON** (agar musik/efek ditandai, bukan dikarang jadi teks), **diarization = ON** jika tersedia (membantu memisah pembicara/pemeran).
3. Ekspor **JSON** (bukan hanya teks). Pertahankan kunci asli: `language_code`, `language_probability`, `words[]` dengan `text`, `start`, `end`, `type`, `speaker_id`, `logprob`.
4. Beri nama file persis: `wehrmacht.json`, `ostheer.json`, `us.json`, `soviet.json`, `active.json`.
5. Kirim kelimanya ke chat. File asli akan diperlakukan hanya-baca dan disimpan di `voice-library/reference/transcripts_external/` (di-gitignore).
Jangan membersihkan atau memperbaiki teks sebelum dikirim; kata yang salah dikenali harus tetap terlihat agar bisa ditandai.
Pemetaan ke segmentasi 219 segmen: `python3 scripts/voicelib-ingest-scribe.py` → `qc/PHASE1-TRANSCRIPT-MATCH-REPORT.md` dan `qc/PHASE1-VERIFICATION-QUEUE.md` (antrean dengar-manual; semua teks berstatus UNVERIFIED sampai diperiksa manusia).
