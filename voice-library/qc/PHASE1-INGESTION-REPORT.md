# PHASE 1: Laporan Ingestion Transkrip (Scribe)

Status: **ingestion + validasi selesai untuk 5 sumber**. Belum ada status CONFIRMED (butuh verifikasi manusia atas audio). Transkrip Scribe adalah bukti awal, bukan ground truth. Teks asli tidak diubah; anotasi terpisah. Dokumen ini tidak memuat kutipan dialog.

## 1. Integritas berkas

Salinan mentah identik dengan upload (md5 di `metadata/ingestion/raw-integrity.json`). Format: `language_code` null, `segments[].{start_time,end_time,speaker,text,words[]}`, token spasi dipisah, audio event berkurung. Tidak ada `type`/`logprob`, jadi tidak ada skor keyakinan per kata.

| sumber | durasi audio (dtk) | akhir kata terakhir | segmen Scribe | kata | token event | label speaker (teknis) | masalah struktur | melewati durasi audio |
|---|---|---|---|---|---|---|---|---|
| wehrmacht | 342.08 | 342.0 | 30 | 128 | 13 | 3 | 0 | tidak |
| ostheer | 331.88 | 331.82 | 28 | 135 | 17 | 2 | 0 | tidak |
| us | 377.18 | 377.12 | 25 | 161 | 31 | 3 | 0 | tidak |
| soviet | 371.82 | 371.76 | 33 | 116 | 12 | 3 | 0 | tidak |
| active | 226.42 | 226.36 | 24 | 76 | 13 | 19 | 0 | tidak |

Validasi struktur: segmen monoton, tidak ada durasi negatif, semua kata di dalam batas segmennya (toleransi 0,05 dtk), tidak ada token kurung terbelah. Hasil: 0 masalah struktur pada kelima berkas. Label speaker dipakai sebagai label teknis saja; jumlahnya (2 sampai 19) tidak boleh dibaca sebagai jumlah penutur, unit, atau identitas.

## 2. Komposisi per sumber (unit = kalimat/kelompok kata atau satu event)

| sumber | unit | DIALOG | PROMO | LYRICS_LIKELY | MUSIC | SFX | NOISE | VOCAL_NONSPEECH | SPEECH_UNTRANSCRIBED | EVENT_OTHER | waktu dialog (dtk) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| wehrmacht | 50 | 36 | 1 | 0 | 3 | 9 | 0 | 1 | 0 | 0 | 50.4 |
| ostheer | 56 | 39 | 0 | 0 | 2 | 15 | 0 | 0 | 0 | 0 | 47.1 |
| us | 79 | 45 | 1 | 2 | 4 | 22 | 0 | 0 | 0 | 5 | 45.8 |
| soviet | 51 | 38 | 1 | 0 | 3 | 0 | 0 | 0 | 0 | 9 | 44.7 |
| active | 31 | 18 | 0 | 0 | 3 | 4 | 3 | 1 | 2 | 0 | 83.2 |

## 3. Status dan prioritas verifikasi

| sumber | CONFIRMED | NEEDS REVIEW | UNKNOWN | P1 | P2 | P3 (sampel acak 15%) |
|---|---|---|---|---|---|---|
| wehrmacht | 0 | 36 | 14 | 3 | 26 | 7 |
| ostheer | 0 | 39 | 17 | 3 | 31 | 5 |
| us | 0 | 45 | 34 | 8 | 35 | 2 |
| soviet | 0 | 38 | 13 | 2 | 32 | 4 |
| active | 0 | 18 | 13 | 6 | 11 | 1 |

- P1 = unit dialog dengan minimal satu flag berikut (aturan tunggal `p1_rule`, disimpan di tiap anotasi): COLLAPSED, GRAMMAR_SUSPECT, LANG_MINORITY, LONG_UNIT, LONG_WORD, LYRICS_LIKELY, MIXED_LANG_IN_UNIT, NO_ACOUSTIC_MATCH, PARTIAL_ACOUSTIC_MATCH, RATE_TOO_FAST, SEMANTIC_ODD, WORD_OVER_SILENCE, ZERO_DUR. P2: hanya UNVERIFIED atau istilah militer/kendaraan untuk dicek. P3: sampel acak dari unit tanpa flag (kontrol kualitas).
- UNKNOWN = bukan dialog (musik, SFX, noise, vokal non-ucapan, ucapan tak tertranskripsi, promosi YouTube, kandidat lirik) atau tak dapat dinilai.

## 3b. Daftar ID P1 (sumber kebenaran: anotasi)

| sumber | jumlah P1 | ID unit P1 |
|---|---|---|
| wehrmacht | 3 | wehrmacht-u011, wehrmacht-u018, wehrmacht-u047 |
| ostheer | 3 | ostheer-u019, ostheer-u028, ostheer-u041 |
| us | 8 | us-u028, us-u036, us-u045, us-u057, us-u058, us-u068, us-u071, us-u073 |
| soviet | 2 | soviet-u006, soviet-u016 |
| active | 6 | active-u006, active-u007, active-u008, active-u011, active-u022, active-u023 |
| **total** | 22 |  |

Daftar ini identik dengan baris P1 di `PHASE1-VERIFICATION-QUEUE.md` dan katalog verbatim lokal; kesamaannya dicek otomatis (lihat `PHASE1-P1-RECONCILIATION.md`).

## 4. Flag per sumber

| flag | wehrmacht | ostheer | us | soviet | active |
|---|---|---|---|---|---|
| COLLAPSED | 0 | 1 | 0 | 0 | 0 |
| EVENT_LONG | 10 | 12 | 21 | 8 | 4 |
| EVENT_OVER_SILENCE | 5 | 2 | 9 | 5 | 4 |
| GRAMMAR_SUSPECT | 1 | 1 | 1 | 0 | 1 |
| LANG_MINORITY | 1 | 0 | 2 | 1 | 0 |
| LONG_UNIT | 0 | 0 | 0 | 0 | 1 |
| LONG_WORD | 0 | 0 | 0 | 0 | 3 |
| LYRICS_LIKELY | 0 | 0 | 2 | 0 | 0 |
| MANUAL_TERM_CHECK | 8 | 10 | 10 | 4 | 3 |
| MIXED_LANG_IN_UNIT | 0 | 0 | 1 | 0 | 0 |
| PARTIAL_ACOUSTIC_MATCH | 0 | 0 | 0 | 0 | 1 |
| POST_MUSIC_CONTEXT | 2 | 2 | 4 | 3 | 3 |
| PROMO | 1 | 0 | 1 | 1 | 0 |
| RANDOM_SAMPLE | 7 | 5 | 2 | 4 | 1 |
| RATE_TOO_FAST | 0 | 1 | 1 | 0 | 0 |
| RATE_TOO_SLOW | 0 | 0 | 0 | 0 | 1 |
| SEMANTIC_ODD | 2 | 1 | 3 | 0 | 2 |
| SPLIT_END | 1 | 0 | 0 | 0 | 0 |
| SPLIT_PAIR | 1 | 0 | 0 | 0 | 0 |
| SPLIT_START | 1 | 0 | 0 | 0 | 0 |
| UNVERIFIED_ONLY | 18 | 22 | 28 | 26 | 7 |
| WORD_OVER_SILENCE | 0 | 0 | 0 | 0 | 1 |
| ZERO_DUR | 1 | 2 | 3 | 3 | 4 |

Definisi (heuristik, ambang di `thresholds` pada tiap `*-annotations.json`): ZERO_DUR = ada kata berdurasi 0; COLLAPSED = ≥3 kata berstart sama; LONG_WORD = satu kata > 3 dtk; LONG_UNIT = unit > 12 dtk; WORD_OVER_SILENCE = >50% durasi kata jatuh pada audio < -55 dBFS; EVENT_LONG = event SFX/noise/vokal > 4 dtk atau musik > 20 dtk; EVENT_OVER_SILENCE = <30% bingkai event di atas -55 dBFS; NO/PARTIAL_ACOUSTIC_MATCH = unit tidak/sebagian tumpang tindih dengan 219 segmen akustik (toleransi 0,25 dtk); RATE_TOO_FAST/SLOW = karakter per detik > 25 atau < 3; MIXED_LANG_IN_UNIT dan LANG_MINORITY = heuristik stopword (bukan deteksi bahasa sungguhan); SPLIT_START/END = kalimat tampak terpotong di batas event/segmen/jeda; POST_MUSIC_CONTEXT = unit dalam 8 dtk setelah event musik (konteks, bukan vonis); MANUAL_TERM_CHECK = mengandung istilah militer/kendaraan; SEMANTIC_ODD, GRAMMAR_SUSPECT, LYRICS_LIKELY, SPLIT_PAIR = anotasi manual terpisah (`*-manual-annotations.json`), tanpa koreksi teks.

## 5. Bahasa dominan unit dialog (heuristik)

| sumber | sebaran |
|---|---|
| wehrmacht | {'UNK': 10, 'DE': 26, 'EN': 1} |
| ostheer | {'DE': 33, 'UNK': 6} |
| us | {'EN': 32, 'UNK': 11, 'DE': 2, 'MIXED': 1} |
| soviet | {'RU': 38, 'EN': 1} |
| active | {'DE': 9, 'UNK': 2, 'EN': 4, 'RU': 3} |

Catatan: file US memuat unit berbahasa Jerman (termasuk satu baris yang juga muncul di file Ostheer) dan file Wehrmacht/Soviet/US masing-masing berisi satu ajakan like/subscribe. Itu artefak sumber video kompilasi, bukan voice line pasukan.

## 6. Segmen akustik tanpa transkrip

| sumber | jumlah | id (durasi dtk) |
|---|---|---|
| wehrmacht | 0 | - |
| ostheer | 1 | ostheer-001 (10.46) |
| us | 2 | us-022 (0.55), us-023 (0.45) |
| soviet | 2 | soviet-009 (1.1), soviet-042 (3.16) |
| active | 1 | active-001 (11.79) |

## 7. Istilah militer/kendaraan untuk cek manual (jumlah unit per kategori)

| sumber | VEHICLE | WEAPON | UNIT_TYPE | RANK |
|---|---|---|---|---|
| wehrmacht | 3 | 2 | 3 | 0 |
| ostheer | 5 | 4 | 1 | 0 |
| us | 0 | 7 | 3 | 0 |
| soviet | 0 | 0 | 0 | 4 |
| active | 0 | 3 | 0 | 0 |

Daftar istilah per unit ada di katalog verbatim lokal (tidak di-commit). Nama kendaraan yang tertranskripsi (mis. nama tank) tidak boleh dipakai sebagai identitas unit sebelum diverifikasi ke audio dan sumber lain.

## 8. Batas klaim

- Timestamp cocok dengan audio tidak berarti teks benar. Pencocokan 219 segmen hanya mengecek ada/tidaknya suara pada waktu itu.
- Tidak ada teks yang dikoreksi; frasa janggal ditandai, bukan diperbaiki. Tidak ada dialog yang dikarang.
- Speaker ID bukan identitas, pangkat, atau jenis unit.
- Pipeline identik untuk kelima sumber; US, Soviet, dan Active sudah ikut diproses dengan metode yang sama.

## 9. Berikutnya (menunggu tinjauan)
Verifikasi manusia atas antrean P1, lalu P2/P3 (lihat `PHASE1-VERIFICATION-QUEUE.md`). Voice Identity Bible final dan produksi ElevenLabs belum dimulai.
