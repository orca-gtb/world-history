# Kuis v2 — Hasil (uji internal, 1 responden)

Tanggal: 4 Des 2026. Responden: Nanda (operator). Klasifikasi: **uji internal**, bukan blind test terverifikasi.

Urutan integritas:

| Langkah | Bukti |
|---|---|
| Kunci dibuat + hash dikomit sebelum jawaban | `commitment.json` (commit `0760892`), sha256 kunci `0f1d80b8…` |
| Jawaban peserta dicatat verbatim + dikomit sebelum kunci dibuka | `submission.json` (commit `5e5c77e`) |
| Penilai cek hash kunci = commitment, menolak jalan kalau submission belum dikomit | `audit/quiz_v2_score.py` |
| Detail per soal + seed dibuka setelah penilaian | `scored.json` |

Aturan normalisasi (ditulis sebelum penilaian, ada di `submission.json`): "Depan kiri/kanan" → kiri/kanan; "Hull X, meriam Y" → hull X, gun Y; "Belum dijawab" → kosong (dihitung salah); "Tidak dikenali" → dicatat apa adanya (dihitung salah).

## 1. Hasil

### Bagian A — arah

| Metrik | 48 px | 32 px (semua) | 32 px (yang dijawab saja) |
|---|---|---|---|
| Arah samping | **8/8** | 2/4 | 2/3 |
| Arah hull (tampak atas) | **16/16** | 3/8 | 3/6 |
| Arah meriam (tampak atas) | **16/16** | 3/8 | 3/6 |
| Soal kosong | 0 | 3 (no. 34–36) | – |

Kesalahan 32 px (sudut meleset dari jawaban benar):

| Soal | Hull | Meriam | Samping |
|---|---|---|---|
| 30 | 45° | 45° | – |
| 31 | 45° | 135° | – |
| 32 | – | – | terbalik |
| 33 | 45° | **180°** | – |

### Bagian B — identitas

| Jenis | 48 px | 32 px |
|---|---|---|
| T-34 | **4/4** | 0/4 |
| Sherman | **4/4** | 1/4 |
| Panzer IV | 0/4 | 0/4 |
| Total | 8/12 | 1/12 |

Matriks kebingungan (baris = jenis sebenarnya, kolom = jawaban):

**48 px**

| Sebenarnya \ Jawaban | T-34 | Sherman | Panzer IV | Tidak dikenali | Kosong |
|---|---|---|---|---|---|
| T-34 | **4** | 0 | 0 | 0 | 0 |
| Sherman | 0 | **4** | 0 | 0 | 0 |
| Panzer IV | 0 | 0 | 0 | 4 | 0 |

**32 px**

| Sebenarnya \ Jawaban | T-34 | Sherman | Panzer IV | Tidak dikenali | Kosong |
|---|---|---|---|---|---|
| T-34 | 0 | 0 | **3** | 1 | 0 |
| Sherman | 1 | 1 | 0 | 1 | 1 |
| Panzer IV | 0 | 1 | 0 | 1 | 2 |

### Ambang yang ditetapkan sebelum hasil (METHOD.md §5)

| Kriteria @48 | Ambang | Hasil | Status |
|---|---|---|---|
| Arah samping | ≥ 7/8 | 8/8 | lulus |
| Arah hull | ≥ 14/16 | 16/16 | lulus |
| Arah meriam | ≥ 13/16 | 16/16 | lulus |
| Identitas T-34 | 4/4 | 4/4 | lulus |
| T-34 tertukar jenis lain | 0 | 0 | lulus |

32 px: dilaporkan saja, tanpa ambang.

## 2. Keterbatasan metode

1. **Satu responden, dan dia operator/perancang.** Nanda sudah melihat glif ini di putaran sebelumnya. Akrab dengan bentuk = skor cenderung naik. Hasil tidak bisa digeneralisasi ke penonton.
2. **Kerahasiaan kunci prosedural, bukan kriptografis.** Claude punya akses root dan sempat melihat lembar soal saat cek render. Hash membuktikan kunci tidak diganti; tidak membuktikan tidak ada yang mengintip.
3. **Urutan 32 → 48 di bagian B.** 32 px dikerjakan dulu, tanpa umpan balik. Paparan pertama bisa membantu di 48 px (efek belajar bentuk).
4. **Pengecoh model v2 yang belum diaudit.** Sherman dan Panzer IV adalah model produksi v2, bukan referensi sejarah. Yang diuji: T-34 a.3 bisa dibedakan dari dua model itu, bukan dari tank aslinya.
5. **Panzer IV tidak pernah dikenali.** Bagian identitas 48 px praktis jadi T-34 vs Sherman + kategori "tidak tahu". Tidak bisa dipisahkan apakah penyebabnya model Panzer IV v2 yang kurang khas atau responden belum hafal siluet Panzer IV.
6. **Soal kosong di ujung blok 32 px** (A34–36, B10–12). Penyebabnya (lelah, waktu, atau sulit) tidak tercatat.
7. **Sampel kecil.** 4 soal per jenis per ukuran. 4/4 tidak membuktikan akurasi 100%; interval kepercayaan 95% (Clopper-Pearson) untuk 4/4 adalah 40–100%, untuk 16/16 adalah 79–100%.

## 3. Interpretasi

- **48 px bekerja untuk arah.** 40/40 komponen arah benar, tanpa pola salah. Ini memperbaiki masalah kuis v1 (bias kiri, kunci bocor ke log).
- **48 px membedakan T-34 dari Sherman** di sampel ini, dua arah: T-34 tidak pernah disebut Sherman, Sherman tidak pernah disebut T-34.
- **32 px tidak layak.** Arah turun ke ±50%, identitas 1/9 dari yang dijawab (di bawah tebakan acak 1/3).
- **Kesalahan 32 px yang paling penting: T-34 dibaca Panzer IV 3 dari 4 kali.** Ini sistematis, bukan acak. Dugaan penyebab (belum diuji): di lebar 32 px, ciri pembeda T-34 (glacis miring panjang, turret di depan, 5 roda besar) runtuh jadi beberapa piksel; yang tersisa badan memanjang rendah + turret, yang cocok dengan siluet Panzer IV.
- **Kesalahan arah 32 px:** hull selalu meleset 45° (tetangga terdekat), konsisten dengan kuantisasi 8 arah di ukuran kecil. Meriam meleset lebih jauh (135°, 180°). Dugaan: laras setebal 1–2 px sulit dibedakan dari ujung belakang hull, sehingga ujung mana yang "depan" tertukar.

## 4. Rekomendasi (keputusan tetap di operator)

1. **Glif 48 px memenuhi semua ambang yang ditetapkan sebelum hasil.** Menurut aturan METHOD.md §5, status boleh **diusulkan** naik ke "APPROVED WITH LIMITATIONS (uji internal)". Status di dokumen **tidak kuubah**; itu keputusan Nanda.
   Batasan yang kuusulkan bila disetujui: ukuran minimum 48 px; tidak dipakai di 32 px atau lebih kecil; hanya untuk arah + pembeda T-34 vs Sherman; bukan klaim pengenalan penonton umum.
2. **32 px: larang.** Kalau nanti butuh ikon kecil, itu produk terpisah (glif khusus yang menebalkan ciri pembeda), bukan glif 48 px yang diperkecil. Tidak dikerjakan sekarang.
3. **Registry produksi tetap tertutup** sampai operator menyetujui, dan entri wajib `need`/`evidence`/`kpi`.
4. Kalau ingin bukti lebih kuat (opsional): kuis v3 dengan responden yang belum pernah melihat glif ini, dan Panzer IV yang diaudit dulu. Tanpa itu, hasil ini tetap "uji internal".
