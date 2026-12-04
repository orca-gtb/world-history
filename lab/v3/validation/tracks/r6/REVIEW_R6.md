# R6: Sherman dengan hull panjang TM, laras pendek, dan gear digeser (4 Des 2026, lab saja)

**Status: varian lab untuk dikoreksi operator.** Keputusan Nanda dari R5: hull dipendekkan, laras dipendekkan (alasannya: kalau tetap panjang, siluetnya terbaca Firefly), glacis ikut gambar (±42°, sama dengan R5).

Yang tidak disentuh:
- `src/`, production, registry, `lab/v3/tracks/bodies.tsx`
- bodi dan keluaran R5 (R6 punya bodi sendiri: `lab/v3/r6/body_r6.tsx`)
- jarak antar roda gear R3-d
- keluaran r1–r5 (hash SVG `out/tracks*` sama sebelum dan sesudah render R6)

Baseline R6 (semua opsi mati) **identik piksel** dengan R5_H di L, 48, dan 32 px.

## Yang diubah (`lab/v3/r6/specs/sherman_r6.json`)

| Bagian | R5-H | R6 | Sumber |
|---|---|---|---|
| Panjang hull | 588 cm (x −294…294) | 563,9 cm (x −269,9…294), dipotong di belakang | TM 9-731A, 18 ft 6 in |
| Moncong laras | x 352 (58 cm di depan hidung) | x 290 (4 cm di belakang hidung), laras −62 cm | S2: 272,5. S3: ≥ 297,5 (terpotong tepi gambar). Diambil di antaranya, ±10 cm |
| Posisi gear | R3-d | R3-d digeser maju 25 cm, **jarak roda sama** | korelasi pita bawah (0–60 cm) vs ref: S2 +34,2 cm, S3 +15,8 cm, rata-rata 25 |
| Hidung, glacis, atap, turret | — | tidak diubah | R5 |

### Kenapa gear ikut digeser

Kalau hull cuma dipotong di belakang (R6-SG), roda idler dan sabuk nongol ±24 cm di luar ujung belakang hull. Di ref S2, ujung sabuk depan dan belakang sama-sama ±30–40 cm lebih maju dari aset. Artinya gear R3-d sejak awal duduk terlalu ke belakang relatif ke hidung, dan kelebihan 24 cm di hull v2 selama ini menutupi masalah itu.

Uji visual: geser 34 cm (S2 saja) membuat sproket keluar melewati hidung. Geser 25 cm (rata-rata S2/S3) membuat idler hampir rata dengan ujung belakang hull.

## Ukur ulang

| Varian | Panjang total | Ujung belakang | Ujung depan | IoU S2 | IoU S3 | 48 px (t × l) | 32 px (t × l) |
|---|---|---|---|---|---|---|---|
| R5-H (sebelum) | 645 cm | −293,5 | 351,6 (laras) | 0,812 | 0,837 | 21 × 46 | 14 × 32 |
| R6-S: hull TM saja | 645,1 | −293,5 (idler) | 351,6 | 0,818 | 0,840 | 21 × 46 | 14 × 32 |
| R6-SG: + laras pendek | 587,1 | −293,5 (idler) | 293,6 | 0,820 | 0,841 | 21 × 42 | 14 × 29 |
| **R6-SGX: + gear maju 25 cm** | **570,0** | −276,4 (kotak belakang) | 293,6 | **0,838** | **0,843** | 21 × 41 | 14 × 28 |

Tinggi (puncak 303,5 cm, atap turret 271,1 cm) sama dengan R5.

## Caveat

1. **IoU sebagian sirkular** (dibangun dari S2/S3 yang sama). Cek independen tetap tinggi TM dan panjang TM.
2. **Panjang laras tidak punya angka resmi.** Hasil pencarian hanya memberi panjang tanpa laras 230 in untuk M4 (afvdatabase), bukan M4A1, dan tidak ada panjang total dengan laras 75 mm yang terverifikasi. Moncong 290 adalah titik tengah S2/S3.
3. **Geser gear 25 cm adalah kompromi.** S2 dan S3 tidak sepakat (34 vs 16). Tepi belakang gambar S3 terpotong di x −279, jadi S3 lebih lemah.
4. Gear R3-d sendiri masih keyakinan C-rendah dari R3. Yang diubah hanya posisinya, bukan jaraknya.
5. Turret, kubah, dan glacis sama dengan R5 (lihat `r5/REVIEW_R5.md`).

## Rekomendasi

- Kandidat: **R6-SGX, keyakinan C.** Hull sesuai TM, laras tidak lagi terbaca Firefly, dan gear tidak nongol di belakang.
- Kalau Nanda tidak mau gear digeser, pakai R6-SG (konsekuensinya idler nongol 24 cm).
- Belum ada port ke produksi. Menunggu koreksi dan persetujuan operator.

## File

- Spec: `lab/v3/r6/specs/sherman_r6.json`
- Bodi lab: `lab/v3/r6/body_r6.tsx`. Render: `lab/v3/r6/render_r6.tsx` + `.mjs` → `lab/v3/out/tracks_r6/` (tidak di-commit)
- Review: `lab/v3/r6/review_r6.py` → `review_r6.json`, `sherman_beforeafter_r6.png`, `sherman_readability_r6.png`
- Overlay ref ada di scratchpad (berlisensi, tidak di-commit).

Sumber pencarian panjang laras: [afvdatabase M4 Sherman](https://afvdatabase.com/usa/m4sherman.html).
