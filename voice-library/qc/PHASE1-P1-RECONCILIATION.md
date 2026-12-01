# PHASE 1: Rekonsiliasi Distribusi P1

Tanpa kutipan dialog. Transkrip mentah tidak diubah (md5 di `metadata/ingestion/raw-integrity.json` tetap).

## 1. Sumber selisih (hasil audit)

Selisih 'laporan 5/4 vs katalog 3/6' berasal dari **tabel ringkasan di pesan chat saya**, bukan dari berkas. Tabel itu saya ketik dari keluaran konsol dua jalankan antara yang berbeda: Ostheer dari keadaan A (heuristik bahasa lama masih salah menandai dua kalimat Jerman sebagai campuran bahasa, anotasi manual sudah ada) dan Active dari keadaan B (anotasi manual belum ada). Keduanya tidak pernah ada bersamaan. Kebetulan jumlahnya sama-sama 22, sehingga selisih tidak terlihat dari total. Berkas laporan, antrean, dan katalog yang diterima Angie sudah konsisten satu sama lain (3/3/8/2/6) sejak commit `9b71e10`.

Keadaan A dan B direproduksi ulang di folder scratch (tanpa menyentuh berkas asli) untuk membuktikan asal angka.

| keadaan | Wehrmacht | Ostheer | US | Soviet | Active | total | catatan |
|---|---|---|---|---|---|---|---|
| keadaan yang dikutip Angie sebagai 'laporan' (tabel di pesan chat saya) | 3 | 5 | 8 | 2 | 4 | 22 | tidak pernah ada sebagai satu keadaan; campuran dua jalankan berbeda |
| A: heuristik bahasa lama + anotasi manual (jalankan antara) | 3 | 5 | 8 | 2 | 6 | 24 | Ostheer 5 berasal dari sini |
| B: heuristik bahasa baru, tanpa anotasi manual (jalankan antara) | 1 | 1 | 5 | 2 | 4 | 13 | Active 4 berasal dari sini |
| FINAL (anotasi, laporan, antrean, katalog) | 3 | 3 | 8 | 2 | 6 | 22 | sumber kebenaran |

Akar masalah kedua yang ditemukan saat audit: sampel acak P3 diundi hanya untuk unit tanpa flag, sehingga urutan undian bergeser setiap kali ada flag baru dan keanggotaan P3 ikut berubah diam-diam (15 pertukaran P2/P3 antara keadaan B dan final). P1 tidak terpengaruh, tetapi antrean bisa berbeda antar jalankan. Perbaikan: sampel P3 dibekukan di `metadata/ingestion/p3-sample-frozen.json` (isi = keadaan yang diterima Angie); jalankan ulang tidak mengubah keanggotaan.

## 2. Pemeriksaan generator dan klasifikasi

- Aturan P1 sekarang satu definisi: konstanta `P1_FLAGS` di `voicelib-ingest-scribe2.py`, disalin ke `p1_rule` pada tiap anotasi dan dikutip di laporan.
- Aturan: COLLAPSED, GRAMMAR_SUSPECT, LANG_MINORITY, LONG_UNIT, LONG_WORD, LYRICS_LIKELY, MIXED_LANG_IN_UNIT, NO_ACOUSTIC_MATCH, PARTIAL_ACOUSTIC_MATCH, RATE_TOO_FAST, SEMANTIC_ODD, WORD_OVER_SILENCE, ZERO_DUR. Kelas non-dialog (musik, SFX, noise, promo, kandidat lirik) bukan P1 (status UNKNOWN).
- Prioritas dihitung ulang secara independen dari flag + kelas untuk seluruh 267 unit: 0 selisih dengan nilai tersimpan.
- Laporan dan antrean membaca sumber yang sama (`*-annotations.json`), tidak lagi dari ringkasan yang diketik manual.

## 3. Distribusi P1 yang ditetapkan (sumber kebenaran)

| sumber | jumlah P1 | ID unit P1 |
|---|---|---|
| wehrmacht | 3 | wehrmacht-u011, wehrmacht-u018, wehrmacht-u047 |
| ostheer | 3 | ostheer-u019, ostheer-u028, ostheer-u041 |
| us | 8 | us-u028, us-u036, us-u045, us-u057, us-u058, us-u068, us-u071, us-u073 |
| soviet | 2 | soviet-u006, soviet-u016 |
| active | 6 | active-u006, active-u007, active-u008, active-u011, active-u022, active-u023 |
| **total** | 22 |  |

## 4. Hasil gerbang konsistensi (dijalankan tiap generasi laporan)

| pemeriksaan | jumlah P1 | hasil |
|---|---|---|
| ringkasan JSON (counts) | 22 | LULUS |
| laporan: tabel jumlah | 22 | LULUS |
| laporan: daftar ID | 22 | LULUS |
| antrean: daftar ID eksplisit | 22 | LULUS |
| antrean: baris tabel P1 | 22 | LULUS |
| katalog verbatim: baris P1 | 22 | LULUS |

Generator berhenti dengan kode error jika ada yang GAGAL.

## 5. Unit yang berpindah prioritas

**Pada berkas yang diterima Angie (commit `9b71e10`) ke keadaan final sekarang: tidak ada unit yang berpindah.** Anotasi final identik per unit sebelum dan sesudah rekonsiliasi (diverifikasi otomatis); hanya ditambah kunci `p1_rule`.

Perpindahan yang terjadi di antara jalankan antara (sebab perbedaan angka yang dikutip), untuk dokumentasi:

| dari keadaan | unit | perpindahan | alasan |
|---|---|---|---|
| A | ostheer-u045 | P1 -> P2 | heuristik bahasa lama menghitung kata fungsi ambigu (Jerman/Inggris) sebagai Inggris, sehingga salah menandai MIXED_LANG_IN_UNIT; diperbaiki |
| A | ostheer-u053 | P1 -> P2 | sama dengan di atas |
| A | ostheer-u050, ostheer-u052 | P2 <-> P3 | pertukaran sampel acak akibat undian bergeser (bukan perubahan isi) |
| B | wehrmacht-u011, wehrmacht-u018 | P2 -> P1 | anotasi manual SEMANTIC_ODD ditambahkan |
| B | ostheer-u028 | P2 -> P1 | anotasi manual GRAMMAR_SUSPECT |
| B | ostheer-u041 | P2 -> P1 | anotasi manual SEMANTIC_ODD |
| B | us-u028, us-u036, us-u045 | P2 -> P1 | anotasi manual SEMANTIC_ODD |
| B | active-u006 | P2 -> P1 | anotasi manual GRAMMAR_SUSPECT |
| B | active-u011 | P2 -> P1 | anotasi manual SEMANTIC_ODD |
| B | us-u051, us-u052 | P2 -> UNKNOWN | anotasi manual LYRICS_LIKELY (kandidat lirik, bukan dialog); tidak masuk antrean verifikasi dialog |
| B | 15 unit (wehrmacht 10, ostheer 2, active 3) | P2 <-> P3 | pertukaran sampel acak akibat undian bergeser (bukan perubahan isi) |

Ringkas: 9 unit masuk P1 karena anotasi manual, 2 unit keluar dari P1 karena perbaikan heuristik bahasa; P1 final = 22.

## 6. Batas
Tidak ada Phase 2 final, Voice Identity Bible final, atau produksi ElevenLabs. Verifikasi audio oleh operator belum dimulai; antrean P1 di atas yang dipakai.
