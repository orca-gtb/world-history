# B2-04 — Spesifikasi Varian A: Prototipe Profil Samping Terisolasi

Status: **spesifikasi, belum diimplementasikan.** v1 (`src/conquer/Diorama.tsx`) dan v2 (`src/ww2/v2/Vehicles2.tsx`) tidak disentuh. Aset `t34_43` tidak diganti.

Frame: cm, tanah y=0, atas = −y, depan = +x, origin = tengah panjang hull. Label sumber seperti di B2-03.

## 1. Lingkup

| Termasuk | Tidak termasuk (varian lain) |
|---|---|
| posisi sproket/idler, roda jalan | track dibangun dari roda saat bump (B) |
| hull, glacis atas, pelat depan bawah | lengan Christie, traverse turret, elevasi (C) |
| geometri turret (samping) | sub-varian pabrik/roda (E) |
| proporsi laras | tampak 3/4 |
| tinggi dan panjang total | integrasi engine/pack |
| kontak tanah saat diam dan saat jalan di tanah datar | |

## 2. Parameter (semua tercatat di spec JSON, bukan titik poligon)

### 2.1 Panjang dan running gear

| Parameter | Nilai | Kind | Sumber | Toleransi uji |
|---|---|---|---|---|
| `hull_length` | 592 | S | R3 obr. 1943 | ±1% |
| `overall_length` (dengan meriam) | 662 | S | R3 | ±1% |
| `gun_overhang` (ujung laras − hidung hull) | 70 | D | 662 − 592 | ±3 cm |
| `wheel_d` (roda jalan, luar ban) | 83 | S | R3 | ±0,5 cm |
| `n_road_wheels` | 5, tanpa roller balik | M | R1 | tepat |
| `sprocket_pos` | belakang | M | R1 | tepat |
| `idler_pos` | depan | M | R1 | tepat |
| `x_sprocket` | −265 | F | P1 (dua metode, selisih 1%) | ±10 |
| jarak S→R1 | 70 | F | P1 | ±8% |
| jarak R1→R2 | 87 | F | P1 | ±8% |
| jarak R2→R3 | 87 | F | P1 | ±8% |
| jarak R3→R4 (celah lebar, H1) | 99 | F | P1 | ±8% |
| jarak R4→R5 | 92 | F | P1 | ±8% |
| jarak R5→I | 77 | F | P1 | ±8% |
| hasil `x` hub: S, R1…R5, I | −265, −195, −108, −21, 78, 170, 247 | D | dari baris di atas | — |
| `r_sprocket`, `r_idler` | **gap**. Sementara: lebih kecil dari roda jalan, nilai v2 dipakai **dengan label H** (37 dan 31, ditukar posisinya) | H | — | dilaporkan di lembar audit |
| lebar track (tidak terlihat di samping) | 50 | S | R3 L1663 (1943) | — |
| mata rantai | 72, tipe waffle | S | R3 L1663 | — |

Cek fisik: jarak antarroda ≥ `wheel_d` → celah ban 4 / 4 / 16 / 9 cm. Validator menolak tumpang-tindih (celah < 0).

**Perubahan utama dibanding v2:** v2 menaruh roda besar r37 di depan dan r31 di belakang, dengan jarak roda rata 94 cm. A menaruh sproket di belakang, idler di depan, dan memakai ritme jarak dari foto.

### 2.2 Hull

| Parameter | Nilai | Kind | Sumber |
|---|---|---|---|
| `ground_clearance` (perut hull) | 40 | S | R3 infobox (R2: 38) |
| `glacis_upper_angle` dari horizontal | 30° | S | R3 (60° dari vertikal), umum, bukan khusus 1943 |
| `glacis_lower_angle` dari horizontal | 37° | S | R3 (53° dari vertikal) |
| titik temu glacis atas–bawah (hidung) | x = +296, tinggi `nose_y` | — | `nose_y` **gap** |
| tinggi atap hull `roof_y` | **gap** (kalibrasi dari foto ortogonal) | — | — |
| buritan atas / bawah dari vertikal | 40° / 47° (atas), 42° / 45° (bawah) | S | R3 infobox |
| sisi hull di atas track (fender) | garis lurus, tanpa punuk | M/P | R1 + P1 (punuk v1 tidak bersumber) |

Glacis dibangun dari **sudut + `nose_y` + `roof_y`**, bukan titik tetap. Panjang pelat menjadi hasil hitung. Kalau `roof_y` berubah setelah kalibrasi, sudutnya tetap benar.

### 2.3 Turret (samping)

| Parameter | Nilai | Kind | Sumber |
|---|---|---|---|
| `turret_center_x` (pusat badan turret) | +47 | F | P1: fraksi 0,61 ± 0,03 dari S→I (v2: +42) |
| diameter cincin turret | 142,5 | S | R7 (tidak terlihat di samping; batas bawah panjang dasar turret) |
| bentuk | heksagonal obr. 1942: depan sempit miring, sisi + buritan miring kecil | S | R3 teks, R6 |
| atap | parameter `roof: "2hatch" \| "hatch+cupola"`, default `"2hatch"` | M | R8 (kubah menggantikan palka komandan) |
| **dilarang** | 2 palka + kubah | M | R8 |
| tinggi atap turret | lihat 2.5 | — | — |
| mantel + laras | dari node `GunMount` (siap untuk elevasi di C) | — | — |

### 2.4 Laras F-34

| Parameter | Nilai | Kind | Sumber |
|---|---|---|---|
| panjang laras total | 316,2 | S | R3 (41,5 kal) |
| `muzzle_x` | 296 + 70 = **366** | D | hull_length/2 + gun_overhang |
| `trunnion_x` | ditentukan dari muka mantel. Panjang laras yang terlihat = `muzzle_x − mantle_front_x` (D) | D | — |
| elevasi diam | 0° | — | (v2: −0,9° tanpa sumber) |
| diameter laras luar | **gap** (v2 7,6 dipertahankan, label H) | H | — |

v2: laras menjorok 100 cm, v1: 136 cm. Target 70 cm.

### 2.5 Tinggi

| Parameter | Nilai | Kind |
|---|---|---|
| tinggi total tanpa kubah | target 245, **rentang lulus 240–252** | S (rentang R3/R7) |
| tinggi total dengan kubah | ≤ 259 | S/I (batas atas R2) |
| v2 sekarang | 206 (tanpa kubah), 222 (dengan kubah) | kode |

Turret dan atap hull diskalakan vertikal sampai masuk rentang. Rasio tinggi turret terhadap hull diambil dari foto ortogonal saat kalibrasi. Sebelum itu, rasio v2 dipakai dengan label H.

### 2.6 Kontak tanah

| Uji | Target | v2 sekarang |
|---|---|---|
| tepi bawah track saat diam | y = 0 ± 0,5 | +2 (tembus) |
| tepi bawah track saat jalan, tanah datar | ±0,5 | sampai 4,67 tembus |
| roda di atas run bawah track | jarak ≤ 0,5 | 3,36 |
| bump/pitch | **mati** di A (ditunda ke B) | aktif, ad hoc |
| slip roda jalan | ≤ 1% | 0% |
| slip sproket/idler | ≤ 1% dari `r` yang dipakai (meski `r` masih H) | 18,8% / 16,9% |
| kilatan menempel ujung laras | ya | tidak (lepas dari chassis) |

## 3. Bukti visual wajib (aturan P)

1. Lembar overlay: A di atas v2 dan kotak referensi (panjang/tinggi/sudut), dengan label kind per angka.
2. Uji 3 ukuran 900 / 240 / 48 px: A vs v2.
3. Strip gerak 6 frame + zoom kontak roda.
4. `t34_v3a_metrics.json`: semua uji §2.6 + dims vs ref.
5. Daftar parameter `gap`/`H` yang masih dipakai, tercetak di lembar.

## 4. Kalibrasi sebelum dibekukan

Varian A boleh dibangun dengan nilai di atas. Sebelum diusulkan sebagai pengganti aset apa pun, harus ada:
- 1 foto samping hampir ortogonal (target: Bundesarchiv 169-series) untuk `roof_y`, `nose_y`, tinggi turret, dan cek ulang jarak roda;
- keputusan K1 dari Nanda (atap default).
