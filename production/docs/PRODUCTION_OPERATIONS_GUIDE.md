# Panduan Operasi Produksi World History

Semua perintah dari root repo `ww-template`. `wh` = `python3 production/tools/wh.py`. Hanya butuh Python 3 + ffmpeg/ffprobe (QA video).

## 1. Mulai episode baru
```
wh new <slug> "<Judul kerja>" [--format long-form|short] [--by Nama]
```
Hasil: `production/episodes/wh-NNN-<slug>/` (nomor urut otomatis) berisi `episode.json`, `audit.jsonl`, dan folder `01_research … 07_archive` dari template. Flag `--dummy` hanya untuk uji; episode dummy tidak bisa lolos QG5.

## 2. Alur 12 langkah (urut, ada prasyarat)
| # | Langkah | Gerbang | Berkas yang diisi | Siapa |
|---|---|---|---|---|
| 1 | greenlight | QG0 | `episode.json` → `intake` (tesis, skor, audiens) | **Nanda** |
| 2 | research | , | `01_research/notes.md`, `sources.json` | Claude/Nanda |
| 3 | fact_check | QG1 | `claims.json` (status klaim + sumber) | otomatis |
| 4 | outline | , | `02_script/outline.md` | , |
| 5 | script | , | `script.md`, `vo_lines.json` | , |
| 6 | script_approval | QG2 | hash outline+script+vo_lines | otomatis |
| 7 | voice_production | QG3 | `03_voice/voice.json`, `takes.json` | otomatis |
| 8 | visual_production | , | `04_visual/assets.json`, `scenes.json` (paralel dengan 7) | , |
| 9 | editing | , | `05_edit/` | , |
| 10 | quality_assurance | QG4 | `wh qa` mengukur video akhir | otomatis |
| 11 | publishing | QG5 | `06_publish/publish.json` | **Nanda** |
| 12 | archive | QG6 | `06_publish/review.json` (snapshot 48j/7h/28h) | otomatis |

## 3. Perintah harian
| Tujuan | Perintah |
|---|---|
| Lihat status semua / satu episode | `wh status [id]` |
| Ubah status langkah | `wh step <id> <langkah> in_progress\|done [--note ".."]` |
| Jalankan gerbang | `wh gate <id> QG1` (QG0 dan QG5 wajib `--by Nanda`) |
| Ukur video akhir (durasi, LUFS, true peak) | `wh qa <id> --video <file>` |
| Cek berkas + metadata | `wh validate [id]` |
| Rekam kompatibel registry HQ | `wh export-hq <id> [--out file]` |
| Bekukan setelah QG6 | `wh archive <id>` |

## 4. Aturan yang ditegakkan validator
- **Persetujuan terkunci hash.** Ubah isi setelah gerbang lulus → ERROR sampai gerbang dijalankan ulang. Pengecualian: kolom pasca-tayang di `publish.json` (status, tanggal, URL, privasi).
- **Fakta:** `verified` butuh sumber `read_directly=true`; klaim inti harus verified/corroborated; `contested` wajib `uncertainty`.
- **Naskah:** tanpa penanda `[[TODO]]`; kalimat terlarang di narasi (`credited`, `not proven`, `confirmed`) ditolak.
- **Suara:** config hanya boleh merujuk ID `HR-xxx` dari `voice-library/phase2/VOICE_SAMPLE_INDEX.csv`, `reference_use=listening_reference_only`, `faction_claim=none`; kunci `source_audio/reference_audio/clone/speech_to_speech/audio_prompt` dan path `voice-library/reference` ditolak. Narator dari `production/voice/narrators.json`, 1 take per generate.
- **Visual:** still AI hanya `motion: none|cut`; aset berlisensi `unknown`/`cc-by-nc`/`nc-restricted` diblok.
- **QG4:** loudness dalam toleransi `config.json`, checklist semua done. **QG5:** judul ≤ 70 karakter, bab mulai 0:00 menaik, disclosure AI dan made-for-kids eksplisit.
- **Audit:** `audit.jsonl` hanya ditambah. Edit manual terdeteksi.

## 5. Mengubah episode yang sudah disetujui
1. Edit berkasnya. 2. `wh validate <id>` akan menampilkan gerbang mana yang batal. 3. Perbaiki lalu jalankan ulang gerbang itu (QG0/QG5 oleh Nanda). Riwayat tetap ada di `audit.jsonl`.

## 6. Memperbarui aturan
Ambang dan pola ada di satu tempat: `production/config.json`. Setelah ubah, jalankan `python3 production/tools/selftest.py` (harus semua lulus).

## 7. Batasan jujur
- `transcript_check` diisi manual (tidak ada ASR).
- Heuristik gerbang menangkap pelanggaran aturan tertulis, bukan pengganti penilaian editor.
- Tidak ada pemanggilan ElevenLabs atau generator visual otomatis; tidak ada publish otomatis.
- Voice Library tetap referensi dengar internal; Voice Identity Bible belum dibuat.
