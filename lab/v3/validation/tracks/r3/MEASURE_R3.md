# R3: pengukuran referensi bebas-skala + dekomposisi galat (4 Des 2026)

Dataset: `lab/v3/r3/specs/refs_r3.json` (piksel = salinan r2 read2, diverifikasi identik). Gambar referensi tidak di-commit.
Semua referensi tetap **level C, provisional**. Tidak ada manual teknis atau gambar dimensi resmi.

## Koreksi metodologi terhadap R2

| # | R2 | R3 | Akibat |
|---|---|---|---|
| 1 | Skala px->cm lewat D roda bersumber (σ skala 4-5 %) | Satuan = jarak roda terukur di gambar yang sama (σ 0,3-1 %); cm hanya lewat skala aset | Galat skala hilang dari perbandingan rasio |
| 2 | P4 (miniatur) ikut rata-rata Panzer IV, termasuk tinggi dan sudut | P4 hanya untuk keseragaman jarak dan D/p | Rata-rata tidak tercemar sproket/idler yang diperbesar |
| 3 | P1 (F2/G) dan P3 (H) dirata-rata | Dua kelompok terpisah; usulan geometri hanya dari P3 (varian aset). P1 = varian sensitivitas | Asumsi 'F2/G = H' tidak dipakai diam-diam |
| 4 | Sherman dalam cm 'skala model' tanpa tanda | Rasio terhadap P; cm ditandai ESTIMASI skala model. S1 Firefly dikeluarkan dari rata-rata M4 | Tidak ada cm Sherman yang tampil sebagai ukuran fisik |
| 5 | T1 (turret cor) dan T2/T3 (obr. 1942/43) dirata-rata | Dua kelompok; aset dibanding dengan T2/T3 | Bukti per varian terpisah |
| 6 | σ = σ px × cm/px / √n (perkiraan), variasi ilustrator tidak dipisah | σ Monte Carlo per ref; variasi referensi = rentang antar ref sekelompok; deviasi aset dinilai terhadap keduanya | Tiga sumber selisih terpisah |

Aturan klasifikasi per besaran (kelompok varian aset):
- **n = 1:** `DEVIASI (1 ref)` kalau |aset − ref| > 2σ_ukur ref itu; selain itu `konsisten (1 ref)`. Satu ref tidak membuktikan apa pun, hanya menunjuk.
- **n ≥ 2:** `dalam variasi ref` kalau aset ada di [min − 2σ, max + 2σ]; selain itu `DEVIASI ASET`. Kalau rentang antar ref > 4σ_ukur rata-rata, ditandai `variasi ref dominan` (ilustrator/varian tidak sepakat).

## panzer4

Satuan **p**. unit = jarak roda p terukur di gambar yang sama (rata-rata 7 celah). cm = rasio x p aset (52 cm, level C dari P-THUN). Cek silang: D 47 cm (R-PZ4-RU, tersier).

### Kelompok pz4_H: Ausf. H (varian aset) (P3)

| Besaran (p) | P3 (±σ) | v2 | lab | Rentang ref | Deviasi aset lab (p / cm aset) | Status |
|---|---|---|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 26.2 ±4.7 | 0.4 | 23.8 | 26.2–26.2 | -2.4° | konsisten (1 ref) |
| Kemiringan run bawah BELAKANG (deg) | 17.8 ±4.5 | 0.0 | 23.1 | 17.8–17.8 | +5.3° | konsisten (1 ref) |
| D roda | 0.936 ±0.047 | 0.988 | 0.904 | 0.936–0.936 | -0.032 / -1.7 cm | konsisten (1 ref) |
| CV jarak roda (0 = seragam) | 0.008 ±0.011 | 0.346 | 0.000 | 0.008–0.008 | -0.008 | konsisten (1 ref) |
| Sproket: hub di depan R1 | 1.238 ±0.096 | 2.862 | 1.069 | 1.238–1.238 | -0.169 / -8.8 cm | konsisten (1 ref) |
| Sproket: hub di atas hub roda | 0.817 ±0.096 | 0.123 | 0.692 | 0.817–0.817 | -0.124 / -6.5 cm | konsisten (1 ref) |
| Sproket: r ujung gigi | 0.655 ±0.070 | 0.597 | 0.654 | 0.655–0.655 | -0.001 / -0.1 cm | konsisten (1 ref) |
| Idler: hub di belakang R8 | 1.428 ±0.096 | 1.050 | 1.256 | 1.428–1.428 | -0.172 / -8.9 cm | konsisten (1 ref) |
| Idler: hub di atas hub roda | 0.630 ±0.096 | 0.000 | 0.692 | 0.630–0.630 | +0.063 / +3.3 cm | konsisten (1 ref) |
| Idler: r | 0.632 ±0.072 | 0.494 | 0.596 | 0.632–0.632 | -0.036 / -1.9 cm | konsisten (1 ref) |
| Hub roda di atas tanah | 0.482 ±0.072 | 0.494 | 0.519 | 0.482–0.482 | +0.037 / +1.9 cm | konsisten (1 ref) |
| Puncak run atas di atas hub | n/a | 0.999 | 1.490 | n/a | n/a | n/a |
| Siluet DEPAN -> hub ujung depan (pita) | 0.983 ±0.104 | n/a | n/a | n/a | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | 1.006 ±0.104 | n/a | n/a | n/a | n/a | n/a |
| Panjang siluet pita | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, terpotong) | 11.655 ±0.086 | n/a | n/a | n/a | n/a | n/a |

### Kelompok pz4_F2G: Ausf. F2/G (pembanding, BUKAN varian aset) (P1)

| Besaran (p) | P1 (±σ) | v2 | lab |
|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 27.3 ±4.9 | 0.4 | 23.8 |
| Kemiringan run bawah BELAKANG (deg) | 17.3 ±4.5 | 0.0 | 23.1 |
| D roda | 0.936 ±0.038 | 0.988 | 0.904 |
| CV jarak roda (0 = seragam) | 0.009 ±0.011 | 0.346 | 0.000 |
| Sproket: hub di depan R1 | 1.216 ±0.101 | 2.862 | 1.069 |
| Sproket: hub di atas hub roda | 0.866 ±0.101 | 0.123 | 0.692 |
| Sproket: r ujung gigi | 0.681 ±0.073 | 0.597 | 0.654 |
| Idler: hub di belakang R8 | 1.437 ±0.100 | 1.050 | 1.256 |
| Idler: hub di atas hub roda | 0.671 ±0.101 | 0.000 | 0.692 |
| Idler: r | 0.681 ±0.072 | 0.494 | 0.596 |
| Hub roda di atas tanah | 0.520 ±0.075 | 0.494 | 0.519 |
| Puncak run atas di atas hub | 1.473 ±0.076 | 0.999 | 1.490 |
| Siluet DEPAN -> hub ujung depan (pita) | 0.924 ±0.109 | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | n/a | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | 0.997 ±0.106 | n/a | n/a |
| Panjang siluet pita | n/a | n/a | n/a |
|   (batas bawah, terpotong) | 11.573 ±0.089 | n/a | n/a |

### Kelompok pz4_HJ_model: H/J miniatur (jarak roda saja) (P4)

| Besaran (p) | P4 (±σ) | v2 | lab |
|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 13.7 ±6.9 (dikecualikan) | 0.4 | 23.8 |
| Kemiringan run bawah BELAKANG (deg) | -1.7 ±7.5 (dikecualikan) | 0.0 | 23.1 |
| D roda | 0.897 ±0.048 | 0.988 | 0.904 |
| CV jarak roda (0 = seragam) | 0.012 ±0.014 | 0.346 | 0.000 |
| Sproket: hub di depan R1 | 1.230 ±0.132 (dikecualikan) | 2.862 | 1.069 |
| Sproket: hub di atas hub roda | 0.762 ±0.132 (dikecualikan) | 0.123 | 0.692 |
| Sproket: r ujung gigi | 0.897 ±0.097 (dikecualikan) | 0.597 | 0.654 |
| Idler: hub di belakang R8 | 1.281 ±0.133 (dikecualikan) | 1.050 | 1.256 |
| Idler: hub di atas hub roda | 0.378 ±0.131 (dikecualikan) | 0.000 | 0.692 |
| Idler: r | 0.865 ±0.097 (dikecualikan) | 0.494 | 0.596 |
| Hub roda di atas tanah | n/a | 0.494 | 0.519 |
| Puncak run atas di atas hub | n/a | 0.999 | 1.490 |
| Siluet DEPAN -> hub ujung depan (pita) | 1.057 ±0.143 (dikecualikan) | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | 1.537 ±0.141 (dikecualikan) | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | n/a | n/a | n/a |
| Panjang siluet pita | 12.104 ±0.119 (dikecualikan) | n/a | n/a |
|   (batas bawah, terpotong) | n/a | n/a | n/a |

Referensi: **P1** illustration, Ausf. F2/G (laras panjang, tanpa Schürzen) (keyakinan varian: sedang: ciri visual saja (laras panjang + tanpa Schürzen); F2 vs G tidak dibedakan). Bukan varian aset (aset = Ausf. H). Dipakai hanya sebagai kelompok F2/G terpisah; tidak dirata-rata dengan P3 tanpa bukti bahwa geometri running gear F2/G = H.; **P2** archival photograph, Ausf. H/J (Schürzen); Ausf. tidak bisa dipastikan (keyakinan varian: rendah). Perspektif miring kuat: hanya uji pola keseragaman jarak roda (tanpa angka cm).; **P3** illustration, Ausf. H (Schürzen, nomor 824) (keyakinan varian: sedang: ilustrasi berlabel penerbit, bukan dokumen teknis). Run atas dan roller balik tertutup Schürzen -> n/a.; **P4** model render, Ausf. H/J (miniatur, nomor 412) (keyakinan varian: rendah). DIKELUARKAN dari ujung/r/tinggi/kemiringan (R3): miniatur memperbesar sproket/idler (r terukur bersama lilitan track), kamera sedikit dari atas. Tetap dipakai untuk keseragaman jarak roda dan D/p.

## sherman

Satuan **P**. unit = P, jarak antar-pusat bogie. cm = rasio x P model G2 (145,65 cm, diturunkan dari sabuk 79 x 6 in). Ini ESTIMASI skala model, bukan ukuran fisik terverifikasi.

### Kelompok sherman_M4_vvss: M4 VVSS (keluarga aset) (S2, S3)

| Besaran (P) | S2 (±σ) | S3 (±σ) | v2 | lab | Rentang ref | Deviasi aset lab (P / cm aset) | Status |
|---|---|---|---|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 47.4 ±5.6 | n/a | 0.9 | 43.3 | 47.4–47.4 | -4.1° | konsisten (1 ref) |
| Kemiringan run bawah BELAKANG (deg) | 41.2 ±5.1 | 18.9 ±4.3 | 1.3 | 36.6 | 18.9–41.2 | +6.5° | dalam variasi ref; variasi ref dominan |
| D roda | 0.381 ±0.015 | 0.284 ±0.012 | 0.463 | 0.385 | 0.284–0.381 | +0.052 / +7.6 cm (est. skala model) | dalam variasi ref; variasi ref dominan |
| Jarak roda dalam bogie d | 0.572 ±0.009 | 0.555 ±0.007 | 0.430 | 0.600 | 0.555–0.572 | +0.037 / +5.3 cm (est. skala model) | DEVIASI ASET |
| Sproket: hub di depan R1 | 0.363 ±0.044 | n/a | 1.066 | 0.319 | 0.363–0.363 | -0.044 / -6.4 cm (est. skala model) | konsisten (1 ref) |
| Sproket: hub di atas hub roda | 0.407 ±0.043 | n/a | 0.033 | 0.320 | 0.407–0.407 | -0.087 / -12.7 cm (est. skala model) | DEVIASI (1 ref) |
| Sproket: r | 0.198 ±0.031 | n/a | 0.248 | 0.206 | 0.198–0.198 | +0.008 / +1.1 cm (est. skala model) | konsisten (1 ref) |
| Idler: hub di belakang R6 | 0.461 ±0.044 | 0.532 ±0.034 | 0.719 | 0.430 | 0.461–0.532 | -0.067 / -9.7 cm (est. skala model) | dalam variasi ref |
| Idler: hub di atas hub roda | 0.386 ±0.044 | 0.209 ±0.034 | 0.008 | 0.310 | 0.209–0.386 | +0.013 / +1.9 cm (est. skala model) | dalam variasi ref; variasi ref dominan |
| Idler: r | 0.177 ±0.031 | 0.167 ±0.025 | 0.223 | 0.185 | 0.167–0.177 | +0.013 / +1.9 cm (est. skala model) | dalam variasi ref |
| Hub roda di atas tanah | 0.198 ±0.033 | 0.188 ±0.026 (dikecualikan) | 0.240 | 0.227 | 0.198–0.198 | +0.028 / +4.1 cm (est. skala model) | konsisten (1 ref) |
| Puncak run atas di atas hub | 0.637 ±0.033 | 0.522 ±0.026 | 0.467 | 0.564 | 0.522–0.637 | -0.015 / -2.2 cm (est. skala model) | dalam variasi ref |
| Siluet DEPAN -> hub ujung depan (pita) | 0.251 ±0.047 | n/a | n/a | n/a | n/a | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | 0.460 ±0.047 | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | n/a | 0.242 ±0.036 (dikecualikan) | n/a | n/a | n/a | n/a | n/a |
| Panjang siluet pita | 4.104 ±0.036 | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, terpotong) | n/a | 3.931 ±0.029 (dikecualikan) | n/a | n/a | n/a | n/a | n/a |

### Kelompok sherman_firefly: Firefly (terpisah, tidak dirata-rata) (S1)

| Besaran (P) | S1 (±σ) | v2 | lab |
|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 26.3 ±7.0 (dikecualikan) | 0.9 | 43.3 |
| Kemiringan run bawah BELAKANG (deg) | 33.6 ±5.8 (dikecualikan) | 1.3 | 36.6 |
| D roda | 0.370 ±0.019 (dikecualikan) | 0.463 | 0.385 |
| Jarak roda dalam bogie d | 0.572 ±0.008 (dikecualikan) | 0.430 | 0.600 |
| Sproket: hub di depan R1 | 0.382 ±0.041 (dikecualikan) | 1.066 | 0.319 |
| Sproket: hub di atas hub roda | 0.178 ±0.041 (dikecualikan) | 0.033 | 0.320 |
| Sproket: r | 0.175 ±0.029 (dikecualikan) | 0.248 | 0.206 |
| Idler: hub di belakang R6 | 0.424 ±0.041 (dikecualikan) | 0.719 | 0.430 |
| Idler: hub di atas hub roda | 0.247 ±0.039 (dikecualikan) | 0.008 | 0.310 |
| Idler: r | 0.156 ±0.029 (dikecualikan) | 0.223 | 0.185 |
| Hub roda di atas tanah | n/a | 0.240 | 0.227 |
| Puncak run atas di atas hub | 0.378 ±0.031 (dikecualikan) | 0.467 | 0.564 |
| Siluet DEPAN -> hub ujung depan (pita) | 0.322 ±0.044 (dikecualikan) | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | 0.638 ±0.044 (dikecualikan) | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | n/a | n/a | n/a |
| Panjang siluet pita | 4.337 ±0.035 (dikecualikan) | n/a | n/a |
|   (batas bawah, terpotong) | n/a | n/a | n/a |

Referensi: **S1** illustration, Sherman Firefly (17-pdr), VVSS (keyakinan varian: sedang (meriam 17-pdr jelas)). DIKELUARKAN dari rata-rata M4 (R3). Firefly dibangun di atas beberapa hull Sherman; hull dasar ilustrasi ini tidak teridentifikasi, jadi kesamaan jarak bogie dengan M4 aset tidak bisa diasumsikan. Angka ditampilkan terpisah.; **S2** illustration, M4 75 mm awal, VVSS, roda berjari (keyakinan varian: sedang: ciri visual). ; **S3** illustration, M4 75 mm, VVSS (keyakinan varian: rendah-sedang: ciri visual; tipe bogie tidak bisa dibedakan pada resolusi ini). D/P (0,284) jauh di bawah S2 (0,381): ukuran roda tidak konsisten antar ilustrator.

## t34

Satuan **L**. unit = L, rata-rata jarak hub R1-R5 / 4. cm = rasio x L aset a.3 (91,25 cm). Cek silang: D 83 cm (R-T34-RU, tersier).

### Kelompok t34_obr42_43: obr. 1942/43 (keluarga aset) (T2, T3)

| Besaran (L) | T2 (±σ) | T3 (±σ) | a3 | Rentang ref | Deviasi aset lab (L / cm aset) | Status |
|---|---|---|---|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 25.3 ±4.5 | 31.9 ±4.9 | 18.9 | 25.3–31.9 | -9.7° | dalam variasi ref |
| Kemiringan run bawah BELAKANG (deg) | 20.8 ±4.7 | 14.0 ±5.1 | 21.7 | 14.0–20.8 | +4.3° | dalam variasi ref |
| D roda | 0.958 ±0.037 | 0.890 ±0.028 | 0.910 | 0.890–0.958 | -0.015 / -1.3 cm | dalam variasi ref |
| Celah R1-R2 | 1.041 ±0.016 | 1.085 ±0.018 | 1.008 | 1.041–1.085 | -0.055 / -5.0 cm | dalam variasi ref |
| Celah R2-R3 | 1.092 ±0.018 | 1.063 ±0.020 | 1.085 | 1.063–1.092 | +0.008 / +0.7 cm | dalam variasi ref |
| Celah R3-R4 | 0.929 ±0.017 | 0.934 ±0.021 | 0.953 | 0.929–0.934 | +0.022 / +2.0 cm | dalam variasi ref |
| Celah R4-R5 | 0.939 ±0.015 | 0.917 ±0.018 | 0.953 | 0.917–0.939 | +0.025 / +2.3 cm | dalam variasi ref |
| Idler (depan): hub di depan R1 | 0.827 ±0.051 | 0.834 ±0.060 | 0.844 | 0.827–0.834 | +0.013 / +1.2 cm | dalam variasi ref |
| Idler: hub di atas hub roda | 0.170 ±0.049 | 0.311 ±0.059 | 0.120 | 0.170–0.311 | -0.120 / -10.9 cm | dalam variasi ref |
| Idler: r | 0.279 ±0.036 | 0.269 ±0.043 | 0.296 | 0.269–0.279 | +0.022 / +2.0 cm | dalam variasi ref |
| Sproket (belakang): hub di belakang R5 | 0.813 ±0.051 | 0.834 ±0.059 | 0.767 | 0.813–0.834 | -0.056 / -5.1 cm | dalam variasi ref |
| Sproket: hub di atas hub roda | 0.121 ±0.051 | 0.113 ±0.058 | 0.175 | 0.113–0.121 | +0.058 / +5.3 cm | dalam variasi ref |
| Sproket: r | 0.303 ±0.036 | 0.353 ±0.043 | 0.334 | 0.303–0.353 | +0.006 / +0.5 cm | dalam variasi ref |
| Hub roda di atas tanah | 0.546 ±0.039 | 0.438 ±0.045 | 0.542 | 0.438–0.546 | +0.050 / +4.6 cm | dalam variasi ref |
| Puncak run atas di atas hub | 0.475 ±0.039 | n/a | 0.542 | 0.475–0.475 | +0.067 / +6.1 cm | konsisten (1 ref) |
| Siluet DEPAN -> hub ujung depan (pita) | n/a | n/a | n/a | n/a | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | n/a | n/a | n/a | n/a | n/a | n/a |
| Panjang siluet pita | n/a | n/a | n/a | n/a | n/a | n/a |
|   (batas bawah, terpotong) | n/a | n/a | n/a | n/a | n/a | n/a |

### Kelompok t34_cast1941_42: turret cor 1941/42 (terpisah) (T1)

| Besaran (L) | T1 (±σ) | a3 |
|---|---|---|
| Kemiringan run bawah DEPAN (deg) | 15.2 ±4.3 | 18.9 |
| Kemiringan run bawah BELAKANG (deg) | 15.7 ±4.7 | 21.7 |
| D roda | 0.813 ±0.020 | 0.910 |
| Celah R1-R2 | 1.008 ±0.017 | 1.008 |
| Celah R2-R3 | 1.103 ±0.019 | 1.085 |
| Celah R3-R4 | 0.943 ±0.018 | 0.953 |
| Celah R4-R5 | 0.947 ±0.016 | 0.953 |
| Idler (depan): hub di depan R1 | 0.875 ±0.053 | 0.844 |
| Idler: hub di atas hub roda | 0.107 ±0.053 | 0.120 |
| Idler: r | 0.280 ±0.038 | 0.296 |
| Sproket (belakang): hub di belakang R5 | 0.798 ±0.053 | 0.767 |
| Sproket: hub di atas hub roda | 0.132 ±0.053 | 0.175 |
| Sproket: r | 0.318 ±0.038 | 0.334 |
| Hub roda di atas tanah | 0.529 ±0.040 | 0.542 |
| Puncak run atas di atas hub | 0.463 ±0.040 | 0.542 |
| Siluet DEPAN -> hub ujung depan (pita) | n/a | n/a |
| Hub ujung belakang -> siluet BELAKANG | n/a | n/a |
|   (batas bawah, tepi gambar terpotong) | n/a | n/a |
| Panjang siluet pita | n/a | n/a |
|   (batas bawah, terpotong) | n/a | n/a |

Referensi: **T1** photograph (cut-out, background removed), T-34-76 turret cor membulat (gaya 1941/42), roda bersalut karet (keyakinan varian: sedang: turret saja; pabrik/tahun tidak terkonfirmasi). Kelompok terpisah dari obr. 1942/43 (turret beda). Running gear Christie 5 roda satu keluarga, tetapi kesamaan geometri ujung belum terbukti.; **T2** illustration (vector), T-34-76 obr. 1942/43 (turret heksagonal) (keyakinan varian: sedang: ciri turret; ilustrator tak dikenal). ; **T3** illustration, T-34-76 obr. 1942/43 (turret heksagonal, nomor 20) (keyakinan varian: sedang). Hub-ke-tanah < D/2 (tidak mungkin secara fisik): hub_above_ground DIKELUARKAN. Ujung di bayangan gelap -> rendah keyakinan.

## Usulan geometri yang diturunkan (proposals_r3.json)

```json
{
 "_doc": "Diturunkan otomatis oleh measure_r3.py. Hanya besaran dengan status DEVIASI yang diusulkan diubah; lainnya tetap nilai lab r2.",
 "panzer4": {
  "R3H": {
   "source_ref": "P3",
   "group": "pz4_H",
   "role": "kandidat utama (varian aset H)",
   "status": "KANDIDAT UJI VISUAL: tidak ada parameter > 2σ terhadap satu ref",
   "overrides": {
    "sprocket_ahead_p": 1.238,
    "idler_behind_p": 1.428,
    "sprocket_hub_above_rw_hub": 42.5,
    "idler_hub_above_rw_hub": 32.7
   },
   "z_lab_vs_ref": {
    "sprocket_ahead_p": -1.76,
    "idler_behind_p": -1.79,
    "sprocket_hub_above_rw_hub": -1.3,
    "idler_hub_above_rw_hub": 0.65
   },
   "why": {
    "sprocket_ahead_p": "P3 front_ahead = 1.238±0.096 p; lab r2 1.069 p; selisih -1.8σ (≤2σ: TIDAK signifikan sendirian)",
    "idler_behind_p": "P3 rear_behind = 1.428±0.096 p; lab r2 1.256 p; selisih -1.8σ (≤2σ: TIDAK signifikan sendirian)",
    "sprocket_hub_above_rw_hub": "P3 front_h = 0.817±0.096 p; lab r2 0.692 p; selisih -1.3σ (≤2σ: TIDAK signifikan sendirian)",
    "idler_hub_above_rw_hub": "P3 rear_h = 0.630±0.096 p; lab r2 0.692 p; selisih +0.7σ (≤2σ: TIDAK signifikan sendirian)",
    "sprocket_tip_r": "TETAP: selisih -0.0σ",
    "idler_r": "TETAP: selisih -0.5σ"
   }
  },
  "R3FG": {
   "source_ref": "P1",
   "group": "pz4_F2G",
   "role": "sensitivitas (F2/G, BUKAN varian aset)",
   "status": "KANDIDAT UJI VISUAL: tidak ada parameter > 2σ terhadap satu ref",
   "overrides": {
    "sprocket_ahead_p": 1.216,
    "idler_behind_p": 1.437,
    "sprocket_hub_above_rw_hub": 45.0,
    "idler_hub_above_rw_hub": 34.9
   },
   "z_lab_vs_ref": {
    "sprocket_ahead_p": -1.45,
    "idler_behind_p": -1.82,
    "sprocket_hub_above_rw_hub": -1.71,
    "idler_hub_above_rw_hub": 0.21
   },
   "why": {
    "sprocket_ahead_p": "P1 front_ahead = 1.216±0.101 p; lab r2 1.069 p; selisih -1.5σ (≤2σ: TIDAK signifikan sendirian)",
    "idler_behind_p": "P1 rear_behind = 1.437±0.100 p; lab r2 1.256 p; selisih -1.8σ (≤2σ: TIDAK signifikan sendirian)",
    "sprocket_hub_above_rw_hub": "P1 front_h = 0.866±0.101 p; lab r2 0.692 p; selisih -1.7σ (≤2σ: TIDAK signifikan sendirian)",
    "idler_hub_above_rw_hub": "P1 rear_h = 0.671±0.101 p; lab r2 0.692 p; selisih +0.2σ (≤2σ: TIDAK signifikan sendirian)",
    "sprocket_tip_r": "TETAP: selisih -0.4σ",
    "idler_r": "TETAP: selisih -1.2σ"
   }
  },
  "R3Hp": {
   "source_ref": "P3 + D 47 cm (R-PZ4-RU, tersier)",
   "group": "pz4_H",
   "role": "uji hipotesis: proporsi P3 penuh, skala dari D bersumber",
   "status": "KANDIDAT UJI: mengubah jarak roda 52 -> 50.21 cm (selisih D/p P3 vs lab = +0.7σ, tidak signifikan)",
   "overrides": {
    "sprocket_ahead_p": 1.238,
    "idler_behind_p": 1.428,
    "sprocket_hub_above_rw_hub": 41.0,
    "idler_hub_above_rw_hub": 31.6,
    "wheel_pitch": 50.21
   },
   "why": {
    "wheel_pitch": "47 / D/p(P3 0.936) ; lab r2 p = 52 dari P-THUN (D/p 0,904)",
    "rw1_from_fender_rear_p": "TETAP 9,47 p (jangkar ujung belakang hull v2, level D) -> seluruh gear bergeser"
   }
  },
  "_conditional_P1_P3": {
   "assumption": "geometri running gear F2/G = H (TIDAK terverifikasi; P1 mencatat desain sproket H berbeda)",
   "per_param": {
    "front_ahead": {
     "mean_p": 1.227,
     "sig_p": 0.069,
     "z_lab": -2.28,
     "P1_minus_P3_sigma": -0.16
    },
    "rear_behind": {
     "mean_p": 1.432,
     "sig_p": 0.069,
     "z_lab": -2.55,
     "P1_minus_P3_sigma": 0.07
    },
    "front_h": {
     "mean_p": 0.84,
     "sig_p": 0.07,
     "z_lab": -2.12,
     "P1_minus_P3_sigma": 0.35
    },
    "rear_h": {
     "mean_p": 0.649,
     "sig_p": 0.07,
     "z_lab": 0.62,
     "P1_minus_P3_sigma": 0.3
    }
   }
  }
 },
 "sherman": {
  "R3d": {
   "source_ref": "S2,S3",
   "group": "sherman_M4_vvss",
   "role": "kandidat: satu-satunya besaran Sherman dengan status DEVIASI ASET (n=2)",
   "status": "DEVIASI ASET pada d/P (S2, S3 sepakat dalam 1,4σ)",
   "overrides": {
    "pair_ratio_dP": 0.563
   },
   "why": {
    "pair_ratio_dP": "S2/S3 rata-rata 0.563 (keluarga M4 VVSS sama, asumsi dicatat); lab 0,600: DEVIASI ASET",
    "sprocket_ahead_P": "TETAP (konsisten (1 ref))",
    "idler_behind_P": "TETAP (dalam variasi ref)",
    "sprocket_hub_above_rw_hub_P": "TETAP (DEVIASI (1 ref)): hanya 1 ref (S2); S1 Firefly (dikecualikan) menunjuk arah berlawanan -> PERTANYAAN TERBUKA",
    "idler_hub_above_rw_hub_P": "TETAP (dalam variasi ref; variasi ref dominan)"
   }
  }
 },
 "t34": {
  "_none": "Tidak ada usulan: semua besaran T-34 berstatus konsisten/dalam variasi, atau deviasinya dijelaskan oleh tebal track (run atas) atau keterbatasan ukur. Lihat MEASURE_R3.md."
 }
}
```

