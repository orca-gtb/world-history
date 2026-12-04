# Audit read-only — Panzer IV v2 (`src/ww2/v2/Vehicles2.tsx`, aset `ww2:pz4_h`)

Tanggal: 4 Des 2026. Status: **read-only**. Tidak ada aset Panzer IV yang diubah (bukti di STAGING_REVIEW.md §5).
Alat: `lab/v3/audit/pz4_audit.tsx` + `.mjs` (render ulang sumber siluet kuis v2, SVG identik byte-per-byte dengan sumber di folder tersegel) dan `pz4_audit.py` (metrik + lembar).
Keluaran: `pz4_v2_silhouettes.png`, `pz4_v2_color.png`, `pz4_v2_metrics.json` (folder ini).

## 1. Referensi historis yang dipakai

| Kode | Sumber | Jenis |
|---|---|---|
| W1 | en.wikipedia "Panzer IV", infobox "Specifications (Pz. IV Ausf. H, 1943)" dan bagian Development history, dibaca 4 Des 2026 | tersier (ensiklopedia) |

Catatan: de.wikipedia tidak terjangkau dari jaringan container (host tidak resolve). Halaman "Panzer IV variants" 404. Jadi **hanya satu sumber, tersier**. Semua kecocokan di bawah paling tinggi setara level A-lemah (satu sumber tertulis).

## 2. Ciri pengenal utama (dibaca dari kode, satuan cm, depan = +x)

| Ciri | Panzer IV v2 |
|---|---|
| Hull | kotak, pelat depan tegak (x = 294, tinggi 54–132), superstruktur sampai 164 |
| Schürzen hull | 8 slot pelat (1 sengaja hilang, i = 3), tinggi 58–152, sedikit miring acak |
| Turret | kotak, x −64…72, atap 230; 4 pelat Schürzen di sisi; kotak bagasi belakang x −82…−58 |
| Kubah komandan | x −38…−6 (separuh belakang turret), puncak 250; tonjolan bentuk T sampai 266 |
| Meriam | laras 9 cm tebal, moncong x = 424; rem moncong kotak 46 × 24 dengan 3 garis sekat |
| Running gear | 8 roda jalan Ø 48 berpasangan (4 bogie), 4 roller balik, sproket **depan** (x 262, r 29), idler belakang (x −268, r 24) |
| Metadata | `VEH_INFO.lenCm = 700` untuk ketiga tank (bukan ukuran per model) |
| Provenance di registry | `references: []`, "referensi foto/3-view per aset belum dicatat" |

## 3. Kesesuaian dengan referensi

| Ciri | v2 | W1 | Selisih / status |
|---|---|---|---|
| Panjang hull | 588 cm | 5,92 m | −0,7 % ✓ |
| Panjang dengan meriam ke depan | 718 cm | 7,02 m | +2,3 % |
| Meriam menonjol di depan hull | 130 cm | 110 cm (702 − 592, turunan) | +18 % (laras terlalu panjang) |
| Tinggi | 250 (atap kubah) / 266 (tonjolan T) | 2,68 m | −6,7 % / −0,7 %. Titik ukur tinggi W1 tidak didefinisikan |
| Lebar | n/a (tampak samping) | 2,88 m | tidak bisa dinilai |
| Meriam | laras panjang + rem moncong bersekat | KwK 40 L/48, "redesigned multi-baffle muzzle brake" (Apr 1943) | cocok secara kualitatif. Komentar kode menyebut "dua sekat", tetapi tergambar 3 garis |
| Schürzen hull + turret | ada | pameran pertama 19 Mar 1943; Ausf. H: hull 5 mm, turret 8 mm | cocok. Apakah Schürzen turret standar di semua Ausf. H: **tidak ada di halaman** |
| Roda jalan | 8 per sisi, berpasangan | desain awal: "leaf spring double-bogie suspension, with eight rubber-rimmed road wheels per side" | cocok untuk desain dasar; untuk Ausf. H tidak disebut eksplisit |
| Roller balik | 4 | "reduced from four to three" (era akhir/Ausf. J) | konsisten secara tidak langsung (turunan, bukan kutipan Ausf. H) |
| Sproket / idler | depan / belakang | "cast front sprocket and rear idler" (produksi Ausf. H) | cocok ✓ |
| Posisi kubah | belakang turret | Ausf. H: tidak ada di halaman | n/a |
| Posisi turret di hull | kira-kira tengah (pusat x ≈ 4) | Ausf. H: tidak ada di halaman | n/a |
| Sudut pelat depan | tegak | tidak ada di halaman (hanya "single 80-millimetre plate") | n/a |
| Jarak roda | pasangan roda bergeser ke belakang: celah sproket ke pasangan depan ±139 cm, idler ke pasangan belakang ±51 cm | tidak ada data jarak di W1 | **pengamatan visual, belum bersumber**; tampak janggal dibanding foto umum, tapi tidak boleh diklaim salah tanpa referensi |

## 4. Keterbacaan di 48 px dan 32 px

Siluet diproses identik dengan lembar kuis v2 (lebar bbox sama, satu warna).

| Metrik | T-34 a.3 (glif) | Sherman v2 | Panzer IV v2 |
|---|---|---|---|
| bbox (cm) | 663 × 238 | 652 × 263 | 721 × 269 |
| Tinggi/panjang | 0,359 | 0,403 | 0,374 |
| Ukuran tile @48 | 48 × 17 | 48 × 19 | 48 × 18 |
| Ukuran tile @32 | 32 × 12 | 32 × 13 | 32 × 12 |
| Piksel padat @48 | 504 | 469 | **406** |
| Porsi piksel samar @48 | 6,8 % | 13,0 % | **21,6 %** |
| Porsi piksel samar @32 | 11,1 % | 23,7 % | 21,8 % |
| Skala @48 (px per meter) | 7,24 | 7,36 | 6,66 |

Ukuran ciri Panzer IV di layar:

| Ciri | @48 | @32 |
|---|---|---|
| Tebal laras (9 cm) | 0,6 px → abu-abu samar | 0,4 px |
| Rem moncong (46 × 24 cm) | 3,1 × 1,6 px | 2,0 × 1,1 px |
| Celah roda | terlihat sebagai pola "sisir" di bawah | 1–2 px, sebagian menyatu |

IoU siluet berlebar sama (mask ≥ 50 %):

| Pasangan | @48 | @32 |
|---|---|---|
| T-34 ~ Panzer IV | 0,676 | 0,687 |
| T-34 ~ Sherman | 0,759 | 0,751 |
| Sherman ~ Panzer IV | 0,676 | 0,718 |

## 5. Kemungkinan penyebab gagal dikenali (0/8 di kuis v2)

Semua di bawah adalah **hipotesis**, belum diuji. Satu responden tidak cukup untuk memisahkannya.

1. **Ciri paling khas Ausf. H hilang di ukuran kecil.** Laras L/48 dan rem moncong jadi kurang dari 1 px dan 3 px. Panzer IV punya porsi piksel samar tertinggi di 48 px (21,6 %) dan piksel padat terendah (406).
2. **Lebar bbox disamakan menghukum Panzer IV.** Meriamnya paling panjang (menonjol 130 cm, +18 % dari referensi), jadi badannya paling banyak diperkecil (6,66 px/m vs 7,24–7,36).
3. **Schürzen.** Hull dan turret jadi dua "lempeng" kotak. Kalau gambaran Panzer IV di kepala responden adalah versi tanpa Schürzen, siluet ini tidak cocok. Belum diverifikasi.
4. **Proporsi rendah-panjang mirip T-34.** Rasio tinggi/panjang T-34 0,359 dan Panzer IV 0,374 (selisih 0,015), sementara Sherman 0,403. Di 32 px tile T-34 dan Panzer IV sama-sama 32 × 12. Ini cocok dengan temuan "T-34 dibaca Panzer IV 3/4" di 32 px. Tapi IoU tidak mendukung penjelasan "tumpang tindih piksel": T-34 lebih mirip Sherman secara piksel (0,75 vs 0,68). Jadi kebingungan lebih mungkin dipicu ciri tertentu (rendah, panjang, laras panjang) daripada bentuk keseluruhan.
5. **Perancu gaya (temuan baru, berlaku untuk seluruh bagian B kuis v2).** Siluet T-34 berasal dari **glif** (pita track padat, tanpa celah roda). Siluet Sherman dan Panzer IV berasal dari **model v2** (celah antar-roda terlihat sebagai pola sisir). Perbedaan gaya ini bisa jadi petunjuk "yang padat = T-34" tanpa mengenali bentuknya. Ini tidak dilaporkan di RESULTS.md v2. Akibatnya, bukti identitas T-34 4/4 @48 **lebih lemah** dari yang tertulis.
6. **Keakraban responden** dengan siluet Panzer IV tidak diketahui.
7. **Jarak roda bergeser ke belakang** (§3) bisa membuat siluet terasa asing. Belum bersumber.

## 6. Kesimpulan audit

- Dimensi utama Panzer IV v2 dekat dengan referensi tersier (hull −0,7 %, panjang total +2,3 %, tinggi −0,7 % sampai −6,7 % tergantung titik ukur). Laras menonjol terlalu panjang +18 %.
- Ciri Ausf. H (Schürzen, L/48 dengan rem moncong, sproket depan) ada secara kualitatif.
- Di 48 dan 32 px, ciri khas Ausf. H paling banyak hilang dibanding dua model lain.
- **Panzer IV v2 tidak layak jadi pengecoh yang adil** di uji identitas berikutnya tanpa (a) referensi yang dicatat di registry, (b) gaya render yang sama dengan glif yang diuji. Ini rekomendasi, bukan pekerjaan yang dimulai.
