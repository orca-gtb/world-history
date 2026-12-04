# B2-01 — Laporan Penutupan Gap Bukti (9 gap Batch 1 + 2 koreksi)

Label: M primer · I intelijen sezaman · P foto arsip/museum · S sekunder · F estimasi foto · D turunan · H hipotesis.
Blok: **G** = geometri, **Mo** = gerak, **V** = desain visual.
Bukti foto: `b2_photo_measurements.json` dan `b2_wheel_spacing_evidence.png` (foto p1 Berlin, CC BY 2.0, hanya untuk ukur).

## Ringkasan

| # | Gap | Status | Blok | Keyakinan |
|---|---|---|---|---|
| 0 | **Varian dan konfigurasi turret** (prioritas) | **Sebagian tertutup**: aturan kubah dari dokumen primer, varian aset tidak bisa diidentifikasi | G, V | Tinggi untuk aturan kubah; rendah untuk sub-tipe pabrik |
| 1 | Foto samping obr. 1942/43 | Sebagian: 1 foto samping (miring) + 1 foto 3/4 terukur | G | Sedang |
| 2 | Gambar pabrik/skala | **Terbuka** | G | — |
| 3 | Dimensi turret heksagonal | Sebagian: posisi pusat turret (F); dimensi absolut n/a | G, V | Rendah–sedang |
| 4 | Jarak roda per pasang | **Sebagian tertutup**: H1 didukung foto (F) | G | Sedang |
| 5 | Diameter sproket/idler | Terbuka | G, Mo | — |
| 6 | Pitch mata rantai | Terbuka; **jumlah mata rantai 1943 dikoreksi** | Mo | — |
| 7 | Panjang recoil F-34 | Terbuka | Mo | — |
| 8 | Sudut glacis khusus 1943 | Terbuka (tetap S umum) | G | Sedang |
| 9 | Tinggi 2,52 m termasuk kubah? | Terbuka; dibantu matriks K1 | G, V | Rendah |
| K | **Koreksi: track 550 mm/74 mata rantai = produksi awal** | Ditutup | G, Mo | Tinggi |

## Rincian per gap

### Gap 0 — Varian dan konfigurasi turret (prioritas Nanda)
- **Kenapa penting:** turret adalah identitas visual T-34 obr. 1942/43. Salah konfigurasi palka/kubah langsung terlihat oleh penonton yang paham.
- **Blok:** G (bentuk atap turret, tinggi total), V (siluet). Tidak memblok Mo.
- **Sumber yang menutup:** perintah NKTP #338ss / dekret GKO #3531ss (Jun 1943), transkripsi Tank Archives (M). Rinciannya di B2-02.
- **Estimasi yang bisa dipertahankan:** ya, untuk aturan "kubah menggantikan palka komandan" dan tanggal mulainya. Tidak, untuk sub-tipe pabrik.
- **Keyakinan:** tinggi (aturan), rendah (sub-tipe). Varian aset `t34_43` **tidak bisa diidentifikasi**, karena aset itu tidak punya referensi.

### Gap 1 — Foto samping
- **Kenapa penting:** satu-satunya cara memeriksa kontur, posisi turret, dan celah roda.
- **Blok:** G.
- **Sumber:**
  - p1 Berlin Tiergarten (CC BY 2.0): samping, kamera rendah, yaw tidak nol;
  - Parola (CC BY-SA 3.0): 3/4;
  - Bundesarchiv Bild 169-0006…0018 dan 101I-277-0836-04 (CC BY-SA 3.0 de): **gagal unduh** karena rate limit. Target berikutnya.
- **Estimasi:** ya, sebagai rasio (fraksi bentang sproket–idler). Tidak sebagai panjang absolut.
- **Keyakinan:** sedang. Ini satu tank monumen; modifikasi pascaperang n/a.

### Gap 2 — Gambar pabrik / skala
- **Kenapa penting:** satu-satunya sumber untuk posisi cincin turret, tinggi atap hull, panjang pelat glacis, dan pivot lengan Christie.
- **Blok:** G (presisi), Mo (lengan suspensi, varian C).
- **Sumber:** Baryatinsky "Средний танк Т-34" (dikutip ru.wiki [51]); album pabrik KhPZ 1940 (ru.wiki [3], primer, tapi untuk 1940); gambar museum Kubinka. Semuanya belum bisa diakses (cetak/berbayar).
- **Estimasi:** tidak. Varian A bisa jalan tanpa gap ini. Varian C diblok.
- **Keyakinan:** —

### Gap 3 — Dimensi turret heksagonal
- **Kenapa penting:** proporsi turret ke hull menentukan siluet di semua ukuran.
- **Blok:** G, V.
- **Sumber yang sudah ada:**
  - turret ring 1.425 mm (S, en.wiki);
  - pusat badan turret di fraksi **0,61 ± 0,03** bentang sproket→idler (F, p1). v2 = 0,58, jadi selisihnya masih di dalam ketidakpastian.
- **Estimasi yang bisa dipertahankan:** posisi, ya. Panjang/tinggi absolut, tidak (foto miring dari bawah).
- **Keyakinan:** sedang (posisi), rendah (ukuran).

### Gap 4 — Jarak roda per pasang (hipotesis H1)
- **Kenapa penting:** ritme roda adalah ciri samping T-34. v2 memakai jarak rata 94 cm.
- **Blok:** G.
- **Sumber:** p1, diukur dalam satuan diameter rim lokal supaya efek perspektif berkurang (F):

| Pasangan (belakang→depan) | Celah / D rim lokal | v2 |
|---|---|---|
| R1–R2 | 1,27 | 94 cm |
| R2–R3 | 1,27 | 94 cm |
| R3–R4 (= roda ke-2/3 dari depan) | **1,45** | 94 cm |
| R4–R5 | 1,35 | 94 cm |

- **Estimasi:** ya, sebagai pola. Celah ke-2/3 dari depan ≈ **14% lebih lebar** dari celah belakang. H1 sekarang = **F didukung 1 foto**, belum M.
- **Keyakinan:** sedang (±8%). Perlu foto ke-2 untuk naik ke "terkorroborasi".

### Gap 5 — Diameter sproket dan idler
- **Kenapa penting:** siluet ujung dan laju rotasi tanpa slip.
- **Blok:** Mo (laju rotasi), G kecil.
- **Sumber:** belum ada angka. Di p1, sproket dan idler sama-sama tampak lebih kecil dari roda jalan (konsisten dengan R1 manual), tapi ukurannya tidak bisa dibaca (tertutup track).
- **Estimasi:** tidak sebagai angka. Rumus tanpa-slip memakai `r_pitch` sebagai parameter. Nilainya ditandai `gap`.
- **Keyakinan:** —

### Gap 6 — Pitch mata rantai
- **Kenapa penting:** ritme tekstur track.
- **Blok:** Mo (hanya tekstur).
- **Sumber:** ru.wiki L1663 (S): track KhPZ awal 550 mm / 74 mata rantai; sejak musim gugur 1941 track cetak 500 mm / **72** mata rantai; sejak 1943 track "waffle" dari dua belahan cetak.
- **Estimasi:** pitch ≈ panjang keliling / 72 = **D**, tapi panjang keliling sendiri n/a. Jadi belum bisa dihitung.
- **Keyakinan:** —

### Gap 7 — Panjang recoil F-34
- **Kenapa penting:** animasi tembak. v2 memakai 20 cm tanpa dasar.
- **Blok:** Mo (varian C saja).
- **Sumber:** manual meriam F-34. Belum ditemukan versi daring.
- **Estimasi:** tidak. Tetap `gap`, dengan nilai v2 sebagai placeholder yang diberi label.
- **Keyakinan:** —

### Gap 8 — Sudut glacis khusus 1943
- **Kenapa penting:** sudut hidung adalah kesalahan terbesar v1 (45,8°) dan v2 (20,4°).
- **Blok:** G.
- **Sumber:** ru.wiki infobox: 60°/53° dari vertikal (S, umum). Tidak ada sumber yang menyebut perubahan sudut di 1943. Tabel obr. 1943 ru.wiki hanya mencatat perubahan tebal (buritan atas 40→45 mm, depan bawah 16→20 mm), bukan sudut.
- **Estimasi:** ya. Sudut 30° dan 37° dari horizontal dipertahankan sebagai **S** sampai ada gambar pabrik. Foto p1 tidak bisa dipakai karena diambil dari bawah.
- **Keyakinan:** sedang.

### Gap 9 — Tinggi 2,52 m termasuk kubah?
- **Kenapa penting:** target tinggi siluet.
- **Blok:** G, V.
- **Sumber:** angka beredar 2,405 (ru.wiki infobox, album 1940), 2,46 (en.wiki, umum), 2,52 (ru.wiki tabel obr. 1943 ← Baryatinsky), 2,59 (I, laporan AS 1942).
- **Estimasi:** ya, dengan aturan. Spec memakai **tinggi atap turret** sebagai parameter. Kubah (kalau ada) ditambahkan di atasnya dan tidak dikunci ke 2,52. Validator mengecek tinggi total di rentang **2,40–2,59 m** (rentang antarsumber), bukan satu angka.
- **Keyakinan:** rendah untuk angka tunggal.

### K — Koreksi register Batch 1
- **Salah di Batch 1:** "74 mata rantai (M, R1)" dan "lebar 0,55 m, terkorroborasi R2+R3" ditulis seolah berlaku untuk obr. 1943.
- **Yang benar:** R1 (manual 1942) dan R2 (intelijen 1942) mendeskripsikan **produksi awal**. Untuk 1943: 500 mm, 72 mata rantai, tipe waffle (S, ru.wiki).
- **Dampak:** lebar track di tampak samping tidak terlihat, jadi geometri varian A tidak berubah. Yang berubah: tekstur track dan tampak 3/4.

## Gap baru yang muncul

| Gap | Kenapa | Blok |
|---|---|---|
| Sisi kubah (kiri/kanan atap) | posisi kubah di siluet samping | V (kalau `hatch+cupola`) |
| Rasio diameter ban karet terhadap rim | konversi ukuran foto (rim) ke 830 mm | G (kalibrasi F) |
| Status monumen p1 (asli 1943 atau dimodifikasi?) | bobot bukti F | semua angka F |
