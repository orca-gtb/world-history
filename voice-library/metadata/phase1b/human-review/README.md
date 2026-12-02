# Hasil Human Audio Review (HUMAN-VERIFIED)

Folder ini HANYA untuk hasil dengar manusia. Berkas sumber (VISUAL, TRANSCRIPT, AUDIO-MEASURED, INFERENCE) tidak pernah ditimpa.

- Nama berkas: `results-YYYY-MM-DD.csv`, salinan dari `HUMAN-REVIEW-RESULTS.csv` di paket dengar setelah diisi. Revisi = berkas baru, bukan menimpa.
- Kolom kunci: `item`, `visual_id`, `scribe_ids`, `type` (disalin dari paket, jangan diubah).
- Kolom HUMAN-VERIFIED: ada_ucapan, jawaban pilihan, yang_terdengar (verbatim, bahasa asli), bahasa_terdengar, detik_ucapan_di_klip, kepastian, catatan, reviewer, tanggal.
- Teks game verbatim di kolom yang_terdengar adalah materi referensi berhak cipta: simpan hasil lengkap lokal; yang di-commit hanya versi tanpa kolom teks (atau setelah keputusan Angie).
- Status CONFIRMED untuk satu baris referensi hanya boleh diberikan dari hasil di folder ini, bukan dari caption atau Scribe.


## Log hasil

| berkas | isi | status |
|---|---|---|
| `listening-reel-results-2026-12-02-PROVISIONAL.csv` | Human Listening Reel, laporan operator klip 1–25 | SEMENTARA. Klip 26–27 belum diperiksa; HR-027 dan HR-005 belum dilaporkan; ada 3 konflik input (HR-042 ganda + nomor klip 16/17, HR-046 ganda). Faksi semua item: BELUM DIKONFIRMASI. Versi lengkap (memuat frasa game) hanya lokal di `reference/phase1b/human-review-local/`. |
| `listening-reel-results-2026-12-02-PROVISIONAL-r2.csv` | Koreksi operator atas r1: HR-042 jelas; HR-045 non-game/meme; HR-027 dan HR-005 jelas; HR-034 tercampur (dikonfirmasi ulang) | SEMENTARA. r1 tidak ditimpa. **Konflik terbuka:** bukti VISUAL + AUDIO-MEASURED menempatkan sisipan meme keras di awal klip 16 (HR-042), bukan klip 17 (HR-045); perlu konfirmasi ulang operator. Klip 26–27 belum diperiksa. |
