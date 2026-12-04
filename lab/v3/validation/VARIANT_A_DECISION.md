# Varian A (T-34 obr. 1942, spec a.3): validasi dan keputusan

Tanggal: 4 Des 2026. Tahap ini hanya validasi. Geometri, aset produksi, dan governance tidak diubah.

Status dokumen ini adalah **rekomendasi Claude**. Pembekuan resmi tetap menunggu persetujuan Nanda.

Commit terkait:

| Commit | Isi |
|---|---|
| `f53a207` | v3a/v3d awal |
| `41793ed` | revisi identitas a.3 |
| `5c2251a` | lisensi Q3, level keyakinan, ciri siluet |

Commit validasi ini: `0478ed7`.

## 1. Kuis manusia

- Submission: `quiz_human_submission.json`, dicatat sebelum penilaian.
- Kunci: `v3d_quiz_key.json`, salinan apa adanya dari `out/`, tidak diubah.
- Skor: `quiz_human_scored.json`.

| No | Tampak | Kunci | Nanda | Hasil | Klasifier otomatis |
|---|---|---|---|---|---|
| 1 | samping | kiri | kiri | benar | benar |
| 2 | atas | hull SE, meriam NW | SE, NW | benar | benar |
| 3 | samping | kiri | kiri | benar | benar |
| 4 | atas | hull N, meriam NE | N, NE | benar | benar |
| 5 | samping | kanan | kanan | benar | benar |
| 6 | samping | kiri | kiri | benar | benar |
| 7 | atas | hull SE, meriam S | SE, S | benar | **salah** (meriam W) |
| 8 | samping | kiri | kiri | benar | benar |
| 9 | samping | kiri | kiri | benar | benar |
| 10 | samping | kiri | kiri | benar | benar |
| 11 | atas | hull SE, meriam E | SE, E | benar | **salah** (meriam NW) |
| 12 | atas | hull SW, meriam SE | SW, SE | benar | **salah** (meriam E) |

| Skor | Manusia | Otomatis |
|---|---|---|
| Glif benar penuh | 12/12 | 9/12 |
| Item | 17/17 | 14/17 |
| Arah depan (samping) | 7/7 | 7/7 |
| Arah hull (atas) | 5/5 | 5/5 |
| Arah meriam (atas) | 5/5 | 2/5 |

**Asal kesalahan.**
- Manusia tidak membuat kesalahan.
- Ketiga kesalahan klasifier ada di arah meriam pada tampak atas. Ketiganya terjadi saat meriam diputar menjauh dari arah hull (yaw 315°, 45°, 90°).
- Pola ini konsisten, jadi sumbernya **batas klasifier**: tebakan arah laras dari piksel di luar badan. Manusia membaca glif yang sama dengan benar, jadi ini bukan kegagalan desain glif.

## 2. Keabsahan uji (wajib dibaca sebelum memakai skor di atas)

1. **Kunci pernah terlihat.**
   - Pada sesi sebelumnya, output alat `glyph_recog.py` mencetak jawaban benar nomor 3–12 di log sesi. Itu kesalahan prosedur Claude.
   - Isi kunci juga ada di `out/v3d_quiz_key.json`. Pesan submission dirumuskan sebagai orang ketiga.
   - Jadi tidak bisa dibuktikan bahwa jawaban dibuat tanpa paparan kunci. Skor 12/12 dicatat sebagai **"tidak terverifikasi buta"**.
2. **Desain kuis bias.**
   - 6 dari 7 soal samping jawabannya "kiri". Responden yang selalu menjawab "kiri" sudah mendapat 6/7.
   - Arah hull tampak atas didominasi SE (3/5).
   - Untuk 12 soal, ini lemah secara statistik.
3. **Responden hanya satu orang**, dan orang itu juga pemilik proyek.
4. **Kuis menguji arah, bukan identitas.** Belum ada uji manusia "T-34 atau Sherman?" di 48 px.

Kesimpulan: skor 12/12 tidak membuktikan glif lolos uji pengenalan manusia. Yang bisa disimpulkan hanya dua hal: tidak ada pola kesalahan manusia, dan kesalahan otomatis berasal dari klasifier.

## 3. Kekuatan dan kelemahan desain

**Kuat (bukti A atau B):**
- 5 roda besar tanpa roller atas, sproket belakang (M, R1).
- Glacis 60° dan rasio tinggi : panjang 0,404 (ref 0,411; Sherman v2 0,442).
- Tinggi 240 cm, didukung dua sumber.
- Turret rendah dengan tonjolan palka; tinggi turret didukung dua foto.
- Mekanika track: drift 0,32 cm, tidak menembus tanah.

**Lemah:**
- Posisi-x turret dan mantel: dua foto berbeda 10–20 cm (level C).
- Skala absolut jarak roda: kemungkinan meleset sekitar 5% (C).
- Atap hull: 1 foto (C).
- Lebar turret tampak atas 170 dan dek mesin 190 adalah gaya, tanpa sumber (D).
- Glif 32 px gagal arah (0/4).
- Kubah komandan ditunda (D).

## 4. Keyakinan historis

Lihat `vehicles/packs/ww2/t34_obr42.confidence.json`.

| Level | Jumlah nilai | Isi |
|---|---|---|
| A · tertulis | 18 | umumnya 1 sumber sekunder |
| B · beberapa sumber | 7 | |
| C · 1 foto / estimasi | 29 | |
| D · asumsi | 10 | termasuk gaya glif |

## 5. Keputusan (rekomendasi)

| Representasi | Status | Batasan |
|---|---|---|
| **A. Profil samping, atap 2hatch** | **APPROVED WITH LIMITATIONS** | Dibekukan sebagai representasi T-34 obr. 1942 pabrik umum. Nilai level C wajib tetap berlabel provisional. Atap `hatch+cupola` **tidak** termasuk (kubah ditunda). Tanpa klaim pabrik atau batch tertentu. |
| **B. Profil atas** | **APPROVED WITH LIMITATIONS**, hanya sebagai glif bergaya | Bukan referensi dimensi. Lebar turret 170 dan dek 190 berlabel H-style. Tidak boleh dipakai untuk adegan yang mengukur atau membandingkan ukuran. |
| **C. Glif 48 px ke registry produksi** | **NOT APPROVED** (belum) | Uji manusia belum sah (bagian 2). Uji identitas vs Sherman belum ada. Ukuran minimum 48 px; 32 px gagal. Bisa dinilai ulang setelah uji ulang yang bersih. |

## 6. Pekerjaan tersisa sebelum integrasi produksi

1. **Kuis v2 yang bersih.**
   - Kunci dibuat acak dan tidak pernah dicetak ke log.
   - Arah seimbang: kiri/kanan 50:50, 8 heading masing-masing ≥1.
   - 24 soal ke atas, ditambah bagian identitas T-34 vs Sherman v2 vs Panzer IV v2. Ketiganya glif dengan gaya yang sama, Sherman dan Panzer hanya sebagai pengecoh.
   - Penilaian dari submission yang dikunci dulu.
2. **Perbaikan klasifier otomatis** untuk arah meriam tampak atas (alat uji, bukan glif). Opsional.
3. **Referensi tambahan** (buku atau foto ortogonal lain) untuk naikkan C ke B: posisi-x turret, skala jarak roda, atap hull, dimensi tampak atas.
4. **Sumber kubah komandan** sebelum varian `hatch+cupola` dibuka.
5. **Registry produksi:** entri baru wajib punya `need`, `evidence`, `kpi`. Pintu masuknya lewat mesin produksi, tidak dari lab.
6. **Q3 (CC BY-SA 3.0):** foto dan siluet telusurannya tidak boleh masuk aset produksi. Atribusi dicatat bila angka ukurnya dikutip.

## 7. Keputusan operator (Nanda, order "Validation V2", 4 Des 2026)

| Representasi | Status ditetapkan | Batasan |
|---|---|---|
| A. Profil samping a.3, atap 2 palka | **APPROVED WITH LIMITATIONS** | Kandidat final profil samping. Nilai level C tetap provisional. Tanpa kubah komandan. Tidak mewakili semua varian/batch. **Bukan izin masuk registry produksi.** |
| B. Profil atas | **APPROVED WITH LIMITATIONS** | Glif bergaya saja. Turret 170 cm dan dek 190 cm berlabel asumsi. Tidak untuk perbandingan dimensi historis. |
| C. Glif 48 px | **NOT APPROVED** | Tidak masuk registry. Menunggu validasi arah dan identitas yang layak (kuis v2). Status tidak berubah hanya karena skor otomatis. |

Kuis v2: `quiz_v2/METHOD.md` (metode, distribusi, integritas, rencana evaluasi, ambang yang ditetapkan sebelum hasil).

## 8. Hasil kuis v2 (4 Des 2026)

Rincian: `quiz_v2/RESULTS.md`. Ringkas:

| Ukuran | Samping | Hull | Meriam | T-34 | Sherman | Panzer IV |
|---|---|---|---|---|---|---|
| 48 px | 8/8 | 16/16 | 16/16 | 4/4 | 4/4 | 0/4 (abstain) |
| 32 px | 2/4 | 3/8 | 3/8 | 0/4 | 1/4 | 0/4 |

- Semua ambang pra-registrasi @48 lulus. Status C **belum diubah**; usulan naik ke "APPROVED WITH LIMITATIONS (uji internal), minimum 48 px" menunggu keputusan operator.
- 32 px tidak layak: T-34 dibaca Panzer IV 3/4.
- Klasifikasi: uji internal, satu responden, kerahasiaan kunci prosedural.

## 9. Keputusan operator final (Nanda, 4 Des 2026, setelah kuis v2)

| Representasi | Status | Batas penggunaan |
|---|---|---|
| Profil samping a.3, atap 2 palka | **APPROVED WITH LIMITATIONS** | T-34 obr. 1942 pabrik umum. 29 nilai level C tetap provisional. Tanpa kubah komandan. Tidak mewakili semua varian/batch. Tidak untuk klaim dimensi presisi. |
| Profil atas | **APPROVED WITH LIMITATIONS** | Representasi bergaya saja. Turret 170 cm dan dek 190 cm berlabel asumsi. Tidak untuk perbandingan dimensi historis. Minimum 48 px. |
| Glif 48 px | **APPROVED WITH LIMITATIONS** | Penggunaan internal/terbatas. **Minimum 48 px.** Pembeda jenis hanya terbukti T-34 vs Sherman v2. Tanpa klaim terbaca penonton umum. |
| Glif 32 px | **NOT APPROVED** | Tidak boleh masuk registry produksi. |

### Dasar keputusan: kuis v2 (uji internal)

| Ukuran | Samping | Hull | Meriam | T-34 | Sherman | Panzer IV |
|---|---|---|---|---|---|---|
| 48 px | 8/8 | 16/16 | 16/16 | 4/4 | 4/4 | 0/4 |
| 32 px | 2/4 | 3/8 | 3/8 | 0/4 | 1/4 | 0/4 |

### Keterbatasan yang wajib ikut dikutip bersama hasil

- **Satu responden, yaitu operator yang sudah mengenal aset.** Ini uji internal, **bukan validasi eksternal** dan bukan blind test terverifikasi.
- Kerahasiaan kunci hanya prosedural (Claude punya akses root dan melihat lembar soal untuk cek render).
- Sampel kecil: 4 soal identitas per jenis per ukuran. IK 95% untuk 4/4 = 40–100%, untuk 16/16 = 79–100%.
- **Panzer IV gagal dikenali di semua ukuran (0/8)**: 48 px semua "tidak dikenali", 32 px 1 dibaca Sherman, 1 "tidak dikenali", 2 kosong. Penyebab tidak bisa dipisahkan antara model Panzer IV v2 (belum diaudit) dan keakraban responden. Akibatnya, pembeda jenis hanya terbukti untuk T-34 vs Sherman v2.
- Di 32 px, T-34 dibaca Panzer IV 3 dari 4 kali. Ini dasar larangan 32 px.
- Bagian identitas dikerjakan 32 px dulu, jadi ada kemungkinan efek belajar di 48 px.

Hasil kuis tidak diubah. Rincian: `quiz_v2/RESULTS.md`, `quiz_v2/scored.json`.

### Registry

Entri disiapkan (staging) di `../registry/variant_a.staging.json`: `t34_obr42_side`, `t34_obr42_top_glyph`, `t34_obr42_glyph48`. Tiap entri berisi need, evidence, confidence, limitations, KPI. Glif punya `size_px.min = 48`. Tidak ada entri 32 px.

**Belum digabung ke `production/packs/ww2/assets.json`.** Penghalang: renderer v3 masih di `lab/v3/vehicles/core` dan belum di-port ke pack produksi; port itu pekerjaan terpisah yang menunggu persetujuan. Cek skema di memori (tanpa menulis ke produksi): `python3 -I lab/v3/audit/registry_staging_check.py`.

