# PRODUCTION INFRASTRUCTURE ARCHITECTURE

World History · Phase 3 · Stage 1 (rancangan) · berlaku untuk repo Studio `ww-template`.

Dokumen ini menjelaskan *mengapa* strukturnya begini. Cara memakainya ada di `PRODUCTION_OPERATIONS_GUIDE.md`; hasil implementasi dan validasi di `PHASE3_IMPLEMENTATION_REPORT.md`.

## 1. Temuan audit yang membentuk desain

| temuan | akibat ke desain |
|---|---|
| HQ (`ai-senator-workspace`) sudah punya tahap **S0–S9**, gerbang **QG0–QG6**, `registry/projects/<id>.json`, `registry/studios/wh.json`, dan CLI `senator` | Phase 3 **tidak membuat pipeline baru**. Alur 11 langkah di brief ditambah `greenlight` (wajib di HQ) menjadi 12 langkah, dipetakan ke S0–S9/QG0–QG6; `episode.json` bisa diekspor menjadi record registry HQ |
| QG0 (greenlight) dan QG5 (publish) adalah satu-satunya gerbang manusia, hanya Nanda; tidak ada publish otomatis | Diterapkan apa adanya di validator dan CLI. Identitas penyetuju: **Nanda**; `Orca` diterima CLI hanya sebagai alias Nanda (orang yang sama, dikonfirmasi Nanda 3 Des 2026), bukan pihak berwenang tambahan. Alur brief tidak menyebut greenlight; ditambahkan sebagai langkah 0 karena HQ mewajibkannya sebelum riset |
| Setiap video sekarang tersebar: `longform/` (satu episode), `research/`, `vo*/` (6 folder iterasi), `jurnal/`, `upload/`, `shorts/`, `public/` | Tidak dipindah (non-destruktif). Episode baru memakai satu folder sendiri; artefak lama dipetakan lewat `legacy_paths` dan `legacy-map.md` |
| Sudah ada vokabulari fakta yang konsisten: status `verified / corroborated / contested / unverified` (`src/episodes/schema.ts`) dan kategori `D / K / I` (`longform/source-ledger.md`) | Dipakai ulang persis di `claims.json`, bukan vokabulari baru |
| Sudah ada: `scripts/qc-final.py`, mixer ffmpeg, spesifikasi `vo.json` | Tidak ditulis ulang. Validator hanya memeriksa hasil dan mencatat metriknya di `qa.json` |
| Belum ada: konvensi folder per episode, manifest status, klaim/sumber yang bisa dibaca mesin, manifest aset + lisensi, pemeriksaan naskah/VO otomatis, prosedur arsip, tautan voice library → produksi | Inilah isi Phase 3 |
| Voice Reference Library v1 adalah referensi **dengar**; faksi/timbre/aksen belum terverifikasi; audio game berhak cipta dan gitignored | Integrasi satu arah dan dijaga validator (§6): library hanya boleh dirujuk lewat ID, tidak pernah sebagai input audio |

## 2. Prinsip

1. **Aditif.** Tidak ada berkas lama yang diubah, dipindah, atau dihapus. Satu-satunya perubahan pada berkas lama: tambahan baris di `.gitignore` dan satu bagian pendek di `CLAUDE.md`.
2. **Satu sumber kebenaran per hal.** Status hidup di `episode.json`; teks yang diucapkan di `vo_lines.json`; klaim di `claims.json`; aset di `assets.json`. Dokumen lain (`script.md`, `notes.md`) adalah draf manusia dan tidak dibaca mesin kecuali untuk hash.
3. **JSON + stdlib.** Tanpa dependensi baru. Operator bisa membaca dan mengedit berkas dengan editor biasa.
4. **Validator bukan formalitas.** Gerbang memeriksa isi (klaim bersumber, teks VO = naskah, lisensi aset, loudness terukur), bukan sekadar keberadaan berkas.
5. **Persetujuan terikat pada isi.** Setiap persetujuan menyimpan hash. Mengubah naskah setelah QG2, atau take setelah QG3, membatalkan persetujuan secara otomatis (validator menyatakan ERROR).
6. **Jejak audit.** Semua perubahan status lewat CLI tercatat di `audit.jsonl` (append-only). Persetujuan yang tidak punya catatan audit terdeteksi.
7. **Hindari overengineering.** 12 langkah, 7 gerbang, 1 CLI, 1 template. Belum ada database, dashboard, atau antrean.

## 3. Struktur folder

```
production/
├── config.json                  ambang dan aturan (satu tempat)
├── docs/                        dokumen ini, panduan operasi, laporan, legacy-map
├── templates/episode/           kerangka episode (disalin oleh `python3 production/tools/wh.py new`)
├── tools/
│   ├── wh.py                    CLI: new · validate · status · step · gate · qa · export-hq · archive
│   └── selftest.py              uji end-to-end pada episode sementara
├── voice/narrators.json         konfigurasi narator (dari CLAUDE.md dan studio wh.json)
├── shared/assets.json           aset yang dipakai lintas episode (hindari duplikasi)
└── episodes/
    └── wh-NNN-slug/             satu folder per episode
        ├── episode.json         identitas, status langkah, gerbang, intake
        ├── audit.jsonl          jejak audit (append-only)
        ├── 01_research/         notes.md · sources.json · claims.json
        ├── 02_script/           outline.md · script.md · vo_lines.json · REVISIONS.md
        ├── 03_voice/            voice.json · takes.json · audio/
        ├── 04_visual/           scenes.json · assets.json · prompts/ · refs/
        ├── 05_edit/             timeline.json · checklist.json · qa.json · final/
        ├── 06_publish/          publish.json · thumbnail/ · subtitles/
        └── 07_archive/          review.json · archive.json (dibuat saat arsip)
```

Folder per episode **bukan** tempat kode Remotion. Kode adegan tetap di `src/` (mis. `src/conquer/`), dan `episode.json` menyimpan penunjuknya di `paths.code`.

## 4. Enam domain dan berkasnya

| domain (brief) | berkas | isi | dijaga oleh |
|---|---|---|---|
| **A. Historical Research** | `01_research/notes.md`, `sources.json`, `claims.json` | catatan; sumber (primer/sekunder, kutipan, tanggal akses, **dibaca langsung atau tidak**); klaim dengan `status`, `kind`, `core`, `uncertainty`, rujukan sumber | QG1 |
| **B. Script Development** | `outline.md`, `script.md`, `vo_lines.json`, `REVISIONS.md` | outline; draf; **teks yang diucapkan** (narator dan dialog karakter, tiap baris merujuk klaim); riwayat revisi manusia | QG2 + hash |
| **C. Voice Production** | `voice.json`, `takes.json`, `audio/`; global `production/voice/narrators.json` | narator + karakter; mode generate yang diizinkan; rujukan ke Voice Library (hanya ID); setiap take dengan voice, model, pengaturan, hash file, hash teks, versi, kredit | QG3 + hash |
| **D. Visual Production** | `scenes.json`, `assets.json`, `prompts/`, `refs/` | adegan dan shot list; manifest aset dengan **sumber, lisensi, atribusi, flag AI**; prompt generasi | QG4 |
| **E. Editing & Assembly** | `timeline.json`, `checklist.json`, `qa.json`, `final/` | urutan adegan; rujukan baris VO dan aset; musik/SFX; instruksi gerak; checklist rakit; metrik terukur | QG4 |
| **F. Publishing** | `publish.json`, `thumbnail/`, `subtitles/` | judul, deskripsi, bab, tag, thumbnail, subtitle, sumber dan kredit, **disclosure AI / made-for-kids**, metadata platform, status | QG5 (Nanda) |

## 5. Workflow dan pemetaan ke HQ

Langkah di brief → tahap/gerbang HQ. Langkah boleh paralel selama prasyaratnya `done` (tidak harus linear).

| # | langkah | prasyarat | tahap HQ | gerbang | penyetuju |
|---|---|---|---|---|---|
| 0 | `greenlight` *(ditambahkan; wajib di HQ)* | – | S0 | **QG0** | **Nanda** |
| 1 | `research` | greenlight | S1 | – | – |
| 2 | `fact_check` | research | S1 | **QG1** | otomatis |
| 3 | `outline` | fact_check | S2 | – | – |
| 4 | `script` | outline | S2 | – | – |
| 5 | `script_approval` | script | S2 | **QG2** | otomatis + penandatangan (`--by`) |
| 6 | `voice_production` | script_approval | S4 | **QG3** | otomatis |
| 7 | `visual_production` | script_approval | S5 | – | – |
| 8 | `editing` | voice_production, visual_production | S6 | – | – |
| 9 | `quality_assurance` | editing | S6 | **QG4** | otomatis |
| 10 | `publishing` | quality_assurance | S7–S8 | **QG5** | **Nanda** |
| 11 | `archive` | publishing | S9 | **QG6** (`07_archive/review.json`) | otomatis |

S3 (kemasan) ada di `publish.json` (opsi judul) dan diperiksa di QG5. Status langkah: `not_started`, `in_progress`, `blocked`, `done`. Langkah ber-gerbang hanya bisa `done` jika gerbangnya `pass`.

## 6. Integrasi Voice Reference Library (dengan pagar)

```
voice-library (referensi dengar, gitignored audio)        production (produksi)
  phase2/VOICE_SAMPLE_INDEX.csv  ──ID saja (HR-xxx)──►  voice.json: characters[].reference_samples
  Production Guidelines v1       ──arahan teks────────►  voice.json: characters[].design_text (ditulis original)
                                  ✗ audio, path, clone, speech-to-speech
```

Validator **menolak**: kunci `source_audio / reference_audio / clone / speech_to_speech / audio_prompt`; mode generate selain `preset_voice` dan `voice_design_text`; path apa pun yang memuat `voice-library/reference`; `reference_samples` yang bukan ID sah di indeks (status REFERENCE-V1 atau CAUTION); klaim faksi pada karakter (`faction_claim` harus `none`). `reference_use` harus `listening_reference_only`.

Narator memakai konfigurasi yang sudah ada (Liam Dale, cadangan Frederick Surrey dan Daniel; model `eleven_v4`; 1 take per generate), dibaca dari `production/voice/narrators.json`, bukan diketik ulang per episode.

## 7. Gerbang: apa yang diperiksa

| gerbang | pemeriksaan otomatis (inti) |
|---|---|
| **QG0** | `intake.thesis` terisi; skor intake (rata-rata 4 nilai 0–10) ≥ 7; slot kapasitas tersedia; disetujui Nanda |
| **QG1** | semua klaim punya status, kind, ≥ 1 sumber yang ada di `sources.json`; klaim inti harus `verified/corroborated`; klaim `contested` wajib `uncertainty` |
| **QG2** | outline/script tidak lagi berisi penanda `[[TODO]]`; `vo_lines.json` tidak kosong; **tidak ada kalimat produksi** di teks VO (pola di config); rujukan klaim valid; klaim yang dirujuk bukan `unverified` kecuali baris ditandai `hedged`; hash naskah dicatat |
| **QG3** | tiap baris VO punya tepat 1 take `selected`; file ada dan hash cocok; hash teks take = teks baris saat ini (bukan stale); `transcript_check` = pass; konfigurasi voice lolos pagar; kredit tercatat |
| **QG4** | timeline berurutan tanpa tumpang tindih; rujukan baris VO dan aset valid; aset berlisensi jelas (bukan `unknown`/NC); **still AI tidak dianimasi**; checklist selesai; `qa.json` terukur: durasi ≈ target, −16 ± 1 LUFS, true peak ≤ −1 dBTP |
| **QG5** | judul ≤ 70 karakter; bab mulai 0:00, menaik, dalam durasi; deskripsi, sumber dan kredit, thumbnail, subtitle (atau justifikasi); disclosure AI dan made-for-kids **eksplisit**; episode `dummy` tidak boleh lolos; disetujui Nanda |
| **QG6** | `07_archive/review.json`: snapshot metrik 48 jam / 7 hari / 28 hari dan satu pelajaran tercatat; setelah lulus, `archive` menulis `07_archive/archive.json` (manifest hash) |

Heuristik (mis. pola kalimat produksi) dinyatakan sebagai heuristik; gerbang tidak menggantikan penilaian editor.

## 8. Audit trail dan versi

- `audit.jsonl`: `{ts, actor, event, detail}` per perubahan lewat CLI (episode dibuat, langkah berubah, gerbang pass/fail, QA terukur, ekspor, arsip).
- Hash persetujuan di `episode.json.gates[QGn].hash`: QG2 = outline + script + vo_lines; QG3 = take terpilih; QG4 = video akhir; QG5 = publish.json.
- Validator mencocokkan: setiap gerbang `pass` harus punya event audit; hash saat ini harus sama dengan hash saat persetujuan.
- Git adalah riwayat isi; audit trail adalah riwayat keputusan.
- Episode yang sudah diarsipkan dibekukan: `archive.json` menyimpan hash semua berkas; perubahan setelahnya = ERROR.

## 9. Kompatibilitas HQ

`python3 production/tools/wh.py export-hq <id>` menghasilkan record yang memenuhi kontrak `registry/projects/<id>.json` HQ (kunci wajib, tahap S, status gerbang, aturan "gerbang sebelum tahap"). Phase 3 **tidak menulis ke repo HQ**; operator (atau langkah lanjutan yang disetujui) menyalin hasil ekspor. Uji kompatibilitas menjalankan validator HQ pada hasil ekspor.

## 10. Yang sengaja belum dibangun

Database/dashboard, penjadwal otomatis, pemanggil ElevenLabs atau generator visual, penerbitan otomatis (dilarang oleh aturan HQ), transkripsi otomatis untuk `transcript_check` (butuh ASR; saat ini diisi operator/Claude setelah membandingkan), sinkronisasi dua arah dengan HQ, migrasi episode lama. Alasannya ada di laporan; semuanya bisa ditambahkan di atas struktur ini tanpa mengubahnya.
