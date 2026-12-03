# PHASE 3: Laporan Implementasi Infrastruktur Produksi (2 Des 2026)

> Diperbarui Phase 3.1 (3 Des 2026): lihat `PHASE3_1_CONSISTENCY_REPORT.md` untuk identitas repo, jalur arsip final, cara menjalankan CLI, dan koreksi dokumen. Angka uji di bawah adalah kondisi Phase 3 (61/61); setelah Phase 3.1 menjadi 64/64.

## 1. Apa yang ditemukan
| Temuan audit | Dampak | Keputusan desain |
|---|---|---|
| Artefak produksi tersebar (`jurnal/`, `longform/`, `vo*/`, `upload/`), tanpa identitas episode | Status aset/versi tidak bisa dilacak tanpa riwayat percakapan | Folder kerja per episode + `episode.json` + `audit.jsonl` |
| Kosakata fakta sudah ada (`schema.ts`, D/K/I) | Risiko duplikasi | Dipakai ulang di `claims.json` |
| HQ (`ai-senator-workspace`) punya tahap S0–S9, gerbang QG0–QG6 | Harus kompatibel | Lapisan Studio aditif; langkah `greenlight` ditambahkan; `export-hq` lolos validator HQ |
| Voice Library v1 = referensi dengar internal, ada batasan hak cipta | Risiko kloning/imitasi | Pagar otomatis di validator (lihat §4) |
| Tidak ada validasi otomatis sebelum publish | Pelanggaran aturan konten lolos | Validator per gerbang |

## 2. Apa yang dibangun
- CLI `production/tools/wh.py` (stdlib saja): `new, validate, status, step, gate, qa, export-hq, archive`.
- Workflow 12 langkah dengan prasyarat; voice dan visual paralel setelah script_approval.
- Persetujuan terkunci hash (batal otomatis bila isi berubah); audit trail append-only; arsip membekukan episode dengan manifest hash.
- Pengukuran QA otomatis: durasi, LUFS, true peak (ffmpeg).
- Template episode lengkap, `config.json` (satu tempat aturan), registry narator, registry aset bersama.
- Episode dummy `wh-000-pilot-dummy` (teks saja, tanpa media).

## 3. File dan folder dibuat
| Jalur | Isi |
|---|---|
| `production/tools/wh.py`, `selftest.py` | CLI dan uji end-to-end |
| `production/config.json` | Ambang dan aturan |
| `production/voice/narrators.json` | liam-dale (utama), frederick-surrey, daniel |
| `production/shared/assets.json` | Registry aset lintas episode (kosong) |
| `production/templates/episode/**` | Kerangka 01_research … 07_archive |
| `production/episodes/wh-000-pilot-dummy/` | Pilot dummy |
| `production/docs/` | Arsitektur, Operations Guide, legacy-map, laporan ini |
| `production/README.md` | Pintu masuk |
| `.gitignore`, `CLAUDE.md` | Abaikan video akhir/audio mentah; penunjuk ke dokumen |

Tidak ada artefak Phase 1B, 2, 2.5, atau episode lama yang diubah, dipindah, atau dihapus.

## 4. Validasi
| Pemeriksaan | Hasil |
|---|---|
| `selftest.py` (media sintetis, folder sementara) | **61/61 lulus** |
| `python3 production/tools/wh.py validate` pada repo asli | OK, 1 episode, 0 error, 0 peringatan |
| Pagar Voice Library | 9 jenis pelanggaran ditolak (ID bukan HR, source_audio, clone, speech_to_speech, path reference, dll.) |
| Hash persetujuan | Perubahan pasca-QG ditolak; edit teks intake pasca-QG0 = peringatan; catat tayang pasca-QG5 tidak membatalkan |
| Gerbang QG1–QG5 | Kasus negatif dan positif lulus (klaim, naskah, take, lisensi/still AI/loudness, dummy/Nanda/disclosure/judul) |
| `export-hq` | Record lolos `validate()` asli HQ (`senator.py`), tahap S7 |
| Tamper `audit.jsonl` | Terdeteksi |

Dua bug ditemukan dan diperbaiki lewat uji: tahap HQ salah (S6 saat QG5 lulus) dan hash QG5 yang membatalkan persetujuan saat mencatat status tayang.

## 5. Belum selesai / batasan jujur
- `transcript_check` diisi manual (tanpa ASR).
- Tidak ada pemanggilan ElevenLabs atau generator visual; tidak ada publish otomatis.
- Tidak menulis ke repo HQ (hanya ekspor record).
- Episode lama belum dimigrasi (peta ada di `legacy-map.md`).
- Heuristik gerbang menegakkan aturan tertulis; bukan pengganti penilaian editor.
- Phase 2.5 (hasil dengar Scope A/B) masih menunggu operator; infrastruktur ini tidak bergantung padanya.
- Voice Identity Bible belum dibuat (sesuai batasan).

## 6. Rekomendasi langkah berikutnya
| # | Langkah | Alasan |
|---|---|---|
| 1 | Pakai `python3 production/tools/wh.py new` untuk episode World History berikutnya yang benar-benar akan tayang; QG0 oleh Nanda | Satu episode nyata menguji mesin lebih baik dari uji sintetis |
| 2 | Jalankan satu episode sampai QG4 dengan video asli, lalu catat gesekan | Dasar perbaikan Stage berikutnya |
| 3 | Hubungkan `export-hq` ke `./senator validate` di HQ setelah episode nyata pertama | Menutup loop registry tanpa menulis otomatis |
| 4 | Tambah ASR hanya bila transcript_check manual terbukti memakan waktu | Sesuai prinsip BUILD TO PRODUCE |
| 5 | Lanjutkan Phase 2.5 secara paralel; jangan jadikan blocker | Sesuai brief |
