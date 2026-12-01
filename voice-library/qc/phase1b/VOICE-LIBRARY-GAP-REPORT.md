# VOICE LIBRARY GAP REPORT

Phase 1B · World History Faction Voice Library · referensi internal Road to Valor: WWII (bukan materi produksi; dialog World History wajib orisinal).

Label sumber: **VISUAL** = dibaca dari frame video · **AUDIO** = diukur dari sinyal audio (bukan didengar) · **TRANSCRIPT** = Scribe/katalog Phase 1 · **INFERENCE** = klasifikasi/kesimpulan saya.

Versi **redaksi**: teks game diganti `[redaksi]`; versi lengkap ada lokal (gitignored).

Pembanding: katalog 219 segmen akustik Phase 1 (AUDIO) dan unit Scribe Phase 1 (TRANSCRIPT). Data mentah sebelumnya **tidak diubah**.
Caption video BUKAN ground truth (pembuat video sendiri menulis tanda tanya di beberapa baris), dan Scribe juga bukan ground truth. Kalau keduanya berbeda, yang memutuskan adalah pendengaran manusia.

## 1. Status pencocokan per faksi (voice line VISUAL vs TRANSCRIPT)

| status | Wehrmacht | Ostheer | US | Soviet / Russian | Active Skill | total |
|---|---|---|---|---|---|---|
| MATCH_ALIGNED — tercatat, waktu cocok | 31 | 35 | 26 | 30 | 6 | 128 |
| CONTAINED — tercatat, digabung Scribe dgn baris lain | 0 | 1 | 2 | 1 | 0 | 4 |
| MATCH_SHIFTED — teks ada di Scribe, waktu bergeser (bisa baris lain dgn teks sama) | 0 | 1 | 1 | 0 | 1 | 3 |
| TEXT_DIFFERS — teks mirip tapi berbeda | 2 | 2 | 6 | 3 | 2 | 15 |
| TEXT_CONFLICT — teks berbeda pada waktu sama | 1 | 0 | 5 | 1 | 3 | 10 |
| PARTLY_CONFLICT — sebagian konflik | 0 | 0 | 0 | 0 | 1 | 1 |
| PARTLY_NOT_FOUND — sebagian belum tercatat | 0 | 0 | 1 | 0 | 1 | 2 |
| NOT_IN_TRANSCRIPT — belum tercatat di Scribe (audio ada) | 2 | 0 | 1 | 3 | 4 | 10 |
| NOT_IN_TRANSCRIPT_NO_AUDIO — belum tercatat, segmen audio tak terdeteksi | 0 | 0 | 0 | 0 | 0 | 0 |

Metode [INFERENCE]: tiap bagian caption (dipecah di `|` dan `+`) dicari pasangan teks terbaik di Scribe dalam ±15 dtk (1–3 unit berurutan). Skor ≥0,85 = cocok; teks utuh di dalam unit Scribe yang lebih panjang = CONTAINED; 0,5–0,85 = mirip-berbeda; <0,5 = tidak ditemukan. Cocok di waktu yang sama = ALIGNED (−2,5 dtk s/d akhir caption). Tidak ditemukan tetapi ada teks Scribe lain di jendela yang sama = TEXT_CONFLICT.

## TEXT_CONFLICT: teks berbeda pada waktu sama (10)

Tindakan: dengar; tentukan caption atau Scribe yang benar (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| wehrmacht-vS39 | 286.0–288.4 | [redaksi] | wehrmacht-u041 | [redaksi] | konflik (skor terbaik lain: 0.345) | -0.34 |
| us-vS09 | 79.2–82.6 | [redaksi] | us-u015 | [redaksi] | konflik (skor terbaik lain: 0.448) | -0.16 |
| us-vS18 | 160.2–164.0 | [redaksi] | us-u033 | [redaksi] | konflik (skor terbaik lain: 0.4) | -0.06 |
| us-vS25 | 218.6–222.0 | [redaksi] | us-u045 | [redaksi] | konflik (skor terbaik lain: 0.263) | +1.48 |
| us-vS35 | 265.0–269.2 | [redaksi] | us-u057, us-u058 | [redaksi] | konflik (skor terbaik lain: 0.435, 0.444) | +0.42, +0.50 |
| us-vS36 | 272.0–275.4 | [redaksi] | us-u059 | [redaksi] | konflik (skor terbaik lain: 0.464) | -0.06 |
| soviet-vS15 | 108.8–113.8 | [redaksi] | soviet-u016 | [redaksi] | konflik (skor terbaik lain: 0.375) | +1.10 |
| active-vS06 | 47.6–53.2 | [redaksi] | active-u006, active-u007 | [redaksi] | konflik (skor terbaik lain: 0.344, 0.383, 0.421) | +0.94, +1.90 |
| active-vS32 | 178.8–183.8 | [redaksi] | active-u029 | [redaksi] | konflik (skor terbaik lain: 0.364) | +0.32 |
| active-vS32b | 187.0–191.5 | [redaksi] | active-u030 | [redaksi] | konflik (skor terbaik lain: 0.216) | -0.04 |

## PARTLY_CONFLICT: sebagian konflik (1)

Tindakan: dengar per bagian (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| active-vS11 | 89.6–95.4 | [redaksi] | active-u019, active-u022 | [redaksi] | konflik (skor terbaik lain: 0.8, 0.348, 0.231) | +1.02, +3.68 |

## TEXT_DIFFERS: teks mirip tapi berbeda (15)

Tindakan: dengar; pilih ejaan yang benar (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| wehrmacht-vS18 | 127.4–130.2 | [redaksi] | wehrmacht-u016 | [redaksi] | 0.7 | -0.14 |
| wehrmacht-vS29 | 210.0–214.6 | [redaksi] | wehrmacht-u030, wehrmacht-u031 | [redaksi] | 0.839 | 0.76 |
| ostheer-vS05 | 35.4–39.4 | [redaksi] | ostheer-u006 | [redaksi] | 0.5 | 0.28 |
| ostheer-vS33 | 247.4–251.2 | [redaksi] | ostheer-u048 | [redaksi] | 0.818 | 0.58 |
| us-vS08 | 72.4–76.0 | [redaksi] | us-u013 | [redaksi] | 0.5 | -0.34 |
| us-vS15 | 126.4–130.0 | [redaksi] | us-u027, us-u028 | [redaksi] | 0.531 | -4.38 |
| us-vS20 | 178.8–182.6 | [redaksi] | us-u036 | [redaksi] | 0.815 | -0.22 |
| us-vS22 | 195.0–200.0 | [redaksi] | us-u039 | [redaksi] | 0.837 | -0.02 |
| us-vS27 | 229.4–233.6 | [redaksi] | us-u047 | [redaksi] | 0.75 | -0.14 |
| us-vS42 | 310.4–312.8 | [redaksi] | us-u067 | [redaksi] | 0.583 | -0.24 |
| soviet-vS06 | 43.6–48.6 | [redaksi] | soviet-u004, soviet-u006 | [redaksi] | 0.8 | 0.22 |
| soviet-vS35 | 278.0–282.8 | [redaksi] | soviet-u037 | [redaksi] | 0.667, 0.667 | -0.28, -0.28 |
| soviet-vS39 | 312.8–318.0 | [redaksi] | soviet-u043 | [redaksi] | 0.8, 0.592 | -0.54, -0.54 |
| active-vS09 | 72.6–78.4 | [redaksi] | active-u011, active-u012 | [redaksi] | 0.78, 0.653, 0.8 | -0.18, 3.14, 3.14 |
| active-vS31b | 169.5–175.5 | [redaksi] | active-u027 | [redaksi] | 0.762 | 0.42 |

## NOT_IN_TRANSCRIPT: belum tercatat di Scribe (audio ada) (10)

Tindakan: tambahkan ke katalog setelah didengar (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| wehrmacht-vS31 | 225.0–228.4 | [redaksi] | wehrmacht-u035 | [redaksi] | 0.375 | 13.08 |
| wehrmacht-vS36 | 262.4–264.4 | [redaksi] | wehrmacht-u040 | [redaksi] | 0.316 | 15.08 |
| us-vS26 | 224.2–226.0 | [redaksi] | us-u043 | [redaksi] | 0.154 | -13.74 |
| soviet-vS07 | 50.4–55.4 | [redaksi] | soviet-u006 | [redaksi] | 0.435 | 8.26 |
| soviet-vS31 | 245.8–250.8 | [redaksi] | soviet-u031 | [redaksi] | 0.286 | -14.46 |
| soviet-vS36 | 284.2–289.2 | [redaksi] | soviet-u036, soviet-u039 | [redaksi] | 0.316, 0.429 | -13.92, -4.98 |
| active-vS12 | 98.4–103.0 | [redaksi] | - | [redaksi] | 0.0 | None |
| active-vS21 | 120.0–121.8 | [redaksi] | - | [redaksi] | 0.0 | None |
| active-vS28 | 138.6–143.4 | [redaksi] | active-u023 | [redaksi] | 0.293 | 8.16 |
| active-vS30 | 154.8–159.2 | [redaksi] | active-u023 | [redaksi] | 0.433 | -8.04 |

## PARTLY_NOT_FOUND: sebagian belum tercatat (2)

Tindakan: dengar per bagian (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| us-vS13 | 114.8–116.8 | [redaksi] | us-u023, us-u021 | [redaksi] | 1.0, 0.261 | -0.14, -8.02 |
| active-vS29 | 146.6–151.4 | [redaksi] | active-u023 | [redaksi] | 0.596, 0.255 | 0.16, 0.16 |

## MATCH_SHIFTED: teks ada di Scribe, waktu bergeser (bisa baris lain dgn teks sama) (3)

Tindakan: cek: baris dengan teks sama di waktu lain atau timestamp Scribe bergeser (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| ostheer-vS13 | 96.4–101.4 | [redaksi] | ostheer-u023 | [redaksi] | 0.944 | 20.0 |
| us-vS03 | 34.8–35.6 | [redaksi] | us-u004 | [redaksi] | 1.0 | -2.9 |
| active-vS05 | 39.6–44.4 | [redaksi] | active-u008 | [redaksi] | 1.0 | 12.76 |

## CONTAINED: tercatat, digabung Scribe dgn baris lain (4)

Tindakan: pecah unit Scribe saat verifikasi (NEEDS HUMAN AUDIO REVIEW).

| ID | waktu caption | caption [VISUAL] | unit Scribe | teks Scribe [TRANSCRIPT] | skor | Δt Scribe−caption (dtk) |
|---|---|---|---|---|---|---|
| ostheer-vS14 | 104.6–108.2 | [redaksi] | ostheer-u019 | [redaksi] | 0.8 | 0.24 |
| us-vS43 | 315.2–321.6 | [redaksi] | us-u069, us-u071 | [redaksi] | 1.0, 0.8 | 2.52, 9.1 |
| us-vS44 | 324.4–325.8 | [redaksi] | us-u071 | [redaksi] | 0.8 | -0.1 |
| soviet-vS08 | 58.4–62.2 | [redaksi] | soviet-u006 | [redaksi] | 0.8 | 0.26 |

## Kartu tampil tanpa caption (VISUAL) dengan suara (AUDIO)

| ID | waktu | kartu [VISUAL] | segmen suara [AUDIO] | unit Scribe | teks Scribe [TRANSCRIPT] |
|---|---|---|---|---|---|
| wehrmacht-vX01 | 311.0–323.0 | kartu "?" bergambar dokumen berjudul BEFEHL DES GENERALS bercap VERTRAULICH (bingkai ungu); 311.0-323.0s | wehrmacht-048 | wehrmacht-u047 | [redaksi] |
| ostheer-vX01 | 70.0–75.0 | tenda/kendaraan medis berpalang merah; tampil 70.0-75.0s | ostheer-011 | - | [redaksi] |
| soviet-vX01 | 77.5–83.5 | kendaraan/alat berat beroda rantai dengan lengan (bengkel); tampil 77.5-83.5s | soviet-011 | - | [redaksi] |

Baris ini kemungkinan voice line yang tidak diberi caption oleh pembuat video [INFERENCE]; teksnya hanya ada dari Scribe sehingga **belum boleh dianggap tercatat**.

## Hanya di Scribe: unit dialog tanpa pasangan caption (TRANSCRIPT)

| faksi | unit | mulai (dtk) | kelas | teks |
|---|---|---|---|---|
| wehrmacht | wehrmacht-u047 | 317.32 | DIALOG | [redaksi] |
| wehrmacht | wehrmacht-u049 | 326.48 | PROMO | [redaksi] |
| ostheer | ostheer-u010 | 53.16 | DIALOG | [redaksi] |
| us | us-u051 | 238.04 | LYRICS_LIKELY | [redaksi] |
| us | us-u052 | 241.98 | LYRICS_LIKELY | [redaksi] |
| us | us-u068 | 313.74 | DIALOG | [redaksi] |
| us | us-u073 | 330.16 | DIALOG | [redaksi] |
| us | us-u078 | 361.36 | PROMO | [redaksi] |
| soviet | soviet-u039 | 279.22 | DIALOG | [redaksi] |
| soviet | soviet-u040 | 292.00 | DIALOG | [redaksi] |
| soviet | soviet-u047 | 334.96 | DIALOG | [redaksi] |
| soviet | soviet-u050 | 356.26 | PROMO | [redaksi] |
| active | active-u005 | 39.30 | DIALOG | [redaksi] |

Sebagian adalah promosi like/subscribe dan kandidat lirik (bukan voice line). Sisanya baris yang Scribe dengar, tetapi caption di layar berbeda atau tidak ada.

## Segmen akustik katalog tanpa caption (AUDIO)

| faksi | jumlah | segmen (durasi, tebakan jenis Phase 1) |
|---|---|---|
| wehrmacht | 7 | wehrmacht-001 (15.2s, non-ucapan?), wehrmacht-002 (11.65s, ucapan), wehrmacht-005 (1.93s, non-ucapan?), wehrmacht-011 (2.67s, non-ucapan?), wehrmacht-012 (1.82s, non-ucapan?), wehrmacht-013 (3.41s, ucapan), wehrmacht-049 (16.11s, tidak pasti) |
| ostheer | 3 | ostheer-001 (10.46s, non-ucapan?), ostheer-035 (1.8s, non-ucapan?), ostheer-049 (30.98s, non-ucapan?) |
| us | 7 | us-001 (14.41s, tidak pasti), us-003 (2.04s, non-ucapan?), us-004 (0.7s, ucapan), us-018 (4.16s, non-ucapan?), us-019 (0.39s, non-ucapan?), us-020 (3.29s, tidak pasti), us-048 (27.51s, ucapan) |
| soviet | 7 | soviet-001 (16.63s, ucapan), soviet-002 (7.22s, non-ucapan?), soviet-017 (0.45s, non-ucapan?), soviet-018 (2.27s, non-ucapan?), soviet-043 (1.82s, non-ucapan?), soviet-049 (17.92s, non-ucapan?), soviet-050 (16.12s, tidak pasti) |
| active | 3 | active-001 (11.79s, non-ucapan?), active-016 (1.2s, non-ucapan?), active-023 (30.5s, ucapan) |

Umumnya intro/outro musik, sisipan meme, dan ekor efek; dicek bersama human audio review.

## Duplikasi teks (VISUAL)

| jumlah | ID | teks |
|---|---|---|
| 3 | soviet-vS04, soviet-vS10, soviet-vS27 | [redaksi] |
| 2 | wehrmacht-vS10, wehrmacht-vS24 | [redaksi] |
| 2 | ostheer-vS07, active-vS05 | [redaksi] |
| 2 | ostheer-vS13, ostheer-vS16 | [redaksi] |
| 2 | ostheer-vS17, ostheer-vS22 | [redaksi] |
| 2 | ostheer-vS23, ostheer-vS27 | [redaksi] |
| 2 | us-vS09, us-vS18 | [redaksi] |
| 2 | us-vS34, us-vS44 | [redaksi] |
| 2 | us-vS39, us-vS45 | [redaksi] |
| 2 | soviet-vS08, soviet-vS37 | [redaksi] |
| 2 | soviet-vS15, soviet-vS31 | [redaksi] |
| 2 | soviet-vS16, soviet-vS19 | [redaksi] |
| 2 | soviet-vS21, soviet-vS24 | [redaksi] |
| 2 | soviet-vS28, soviet-vS33 | [redaksi] |

Duplikat lintas kartu berbeda = satu voice line dipakai beberapa unit; untuk library World History dihitung sekali per fungsi.

## Fungsi komunikasi yang belum/kurang terwakili [INFERENCE]

| kategori | Wehrmacht | Ostheer | US | Soviet / Russian | Active Skill | catatan |
|---|---|---|---|---|---|---|
| Acknowledgment | 3 | 5 | 3 | 14 | 3 |  |
| Movement | 3 | 9 | 9 | 6 | 3 |  |
| Combat | 11 | 10 | 15 | 6 | 9 |  |
| Under Fire | 1 | 0 | 0 | 2 | 0 | **kosong di ≥1 faksi** |
| Reload / Preparation | 9 | 10 | 7 | 9 | 3 |  |
| Casualty / medis | 1 | 1 | 2 | 0 | 0 | **kosong di ≥1 faksi** |
| Command | 10 | 6 | 6 | 9 | 3 |  |
| Enemy Spotted / targeting | 6 | 4 | 5 | 2 | 2 | tipis (≤2 di ≥1 faksi) |
| Vehicle Communication | 4 | 4 | 2 | 1 | 2 | tipis (≤2 di ≥1 faksi) |
| Reinforcement | 1 | 1 | 0 | 4 | 1 | **kosong di ≥1 faksi** |
| Active Skill | 5 | 5 | 7 | 7 | 15 |  |
| Other / Unknown | 1 | 2 | 8 | 1 | 2 | tipis (≤2 di ≥1 faksi) |

Celah yang paling jelas:

- **Casualty**: tidak ada ucapan terluka, kesakitan, atau gugur di kelima video. Yang ada hanya baris medis.
- **Under Fire**: sangat tipis (berlindung/tiarap, kebanyakan saat skill). Tidak ada reaksi ditembaki, panik, atau mundur.
- **Reload**: tidak ada ucapan isi ulang amunisi. Kategori Preparation diisi ucapan "siap".
- **Retreat / mundur, minta bantuan medis, laporan korban, radio/artileri** (selain 1 permintaan bombardemen Wehrmacht): tidak ada.
- Hampir semua baris adalah ucapan saat **kartu dipilih/diturunkan**. Video ini katalog barker kartu, bukan percakapan pertempuran. Library World History perlu dialog orisinal untuk situasi yang tidak ada di sini.

## Ketidaksesuaian di layar (VISUAL)

- Terjemahan tidak cocok dengan teks asli: soviet-vS07 (teks Rusia menyebut molotov, terjemahan Inggris adalah perintah tiarap); soviet-vS06 (dua frasa Rusia, satu terjemahan).
- Pembuat video ragu dan menulis dua kemungkinan: us-vS15, us-vS36.
- Urutan terjemahan berbeda dari urutan baris asli: active-vS06.
- Salah ketik di layar dibiarkan apa adanya (contoh pola: huruf hilang, umlaut hilang).

## Langkah berikut yang diusulkan (menunggu persetujuan Angie)

1. Human audio review untuk TEXT_CONFLICT, TEXT_DIFFERS, NOT_IN_TRANSCRIPT, kartu tanpa caption (bisa dibuat pack dengar seperti P1).
2. Setelah itu baru putuskan teks final per baris referensi dan tandai CONFIRMED.
3. Voice Identity Bible belum dimulai; celah fungsi di atas menjadi daftar kebutuhan dialog orisinal.
