# R5: Hull atas Sherman dari referensi S2/S3 + TM (4 Des 2026, lab saja)

**Status: varian lab untuk dikoreksi operator.** Tidak ada port atau merge. Yang tidak disentuh:
- `src/`, production, registry
- `lab/v3/tracks/bodies.tsx`
- turret v2 (bentuk dan posisi x sama persis; hanya digeser vertikal utuh)
- keluaran r1–r4 (hash SVG `out/tracks*` identik sebelum dan sesudah render R5)

Baseline R5 (`hull=false`, viewBox lama) **identik piksel** dengan R3d_B di L, 48, dan 32 px. Jadi semua selisih di bawah murni datang dari perubahan R5.

## Metode

- Dua referensi samping (S2, S3) memakai skala P yang tidak cocok satu sama lain (D/P 0,38 vs 0,28). Karena itu semua ukuran dinormalkan ke **panjang hull L**, lalu dikali panjang TM **563,9 cm**. Hidung disejajarkan di x = 294.
- S2 dan S3 cocok setelah dinormalkan: atap turret 0,478 vs 0,479 L → 269,5 cm. TM 9-731A: tinggi 266,7 cm (selisih ±1%).
- Titik ukur disimpan di `lab/v3/r5/specs/sherman_r5.json` (rasio S2, S3, rata-rata, dan cm).

## Sumber cek independen

| Sumber | Nilai | Catatan |
|---|---|---|
| TM 9-731A (M4A1) | tinggi 266,7 cm | Label baris disimpulkan dari urutan baris TM 9-759 (halaman gambar archive.org diblokir 403) |
| TM 9-759 (M4A3) | tinggi 283,2 cm, panjang 590,6 cm | Varian berbeda, hanya pembanding kasar |

## Yang diubah

| Bagian | v2 | R5-H |
|---|---|---|
| Atap hull | 150 cm | 191,4 cm |
| Dek belakang | datar rendah, 135,5 cm di x −200 | miring dari ujung belakang (167,2 cm) ke awal atap x −121; 180,7 cm di x −200 |
| Glacis | ±25° dari horizontal, x 150→282 | ±42° (41,6°), x 173,9→246,1 |
| Hidung / tutup transmisi | runcing rendah | membulat, puncak 115,6 cm |
| Garis sponson | tidak ada | garis tipis di 116,2 cm (S2 0,214 L / S3 0,198 L) |
| Turret + laras | atap 232 cm | **bentuk sama**, naik 41,4 cm → atap 271,1 cm |
| Gear, panjang hull, laras | R3-d / v2 | **tidak diubah** |

## Ukur ulang

| Varian | Puncak (dgn pintle MG) | Atap @x60 | Atap turret | Dek @x−200 | Glacis @x210 | Tinggi 48 px | Tinggi 32 px | IoU S2 | IoU S3 |
|---|---|---|---|---|---|---|---|---|---|
| SEBELUM (v2 + R3-d) | 262 cm | 224,7 | 229,6 | 135,5 | 192,3 | 18 px | 13 px | 0,621 | 0,668 |
| R5-H | 303,5 cm | 266,2 | 271,1 | 180,7 | 233,3 | 21 px | 14 px | **0,812** | **0,837** |
| R5-H di atas gear r2-G2B | 303,5 cm | 266,2 | 271,1 | 180,7 | 233,3 | 21 px | 14 px | 0,814 | 0,839 |

Lebar 48 px / 32 px tidak berubah (46 / 32 px).

## Caveat (jujur)

1. **IoU sebagian sirkular.** R5-H dibangun dari S2/S3, jadi IoU naik wajar. Cek independen hanya tinggi TM (266,7 cm vs atap turret 271,1 cm, +1,6%).
2. **Panjang hull aset 588 cm vs TM 563,9 cm (+24 cm).** Masalah v2, tidak diubah (ubah panjang = ubah gear/jarak roda, butuh izin terpisah). Terlihat sebagai kelebihan biru di belakang pada mask.
3. **Panjang laras belum pasti.** Moncong S2 di belakang hidung, S3 sedikit di depan; aset 58 cm di depan hidung. Tidak diubah.
4. **Sudut glacis.** Ilustrasi S2/S3 memberi 39–44°. Angka pelat yang sering dikutip (sumber tersier) 56° dari vertikal = 34° dari horizontal. R5-H mengikuti ilustrasi.
5. **Label TM 9-731A disimpulkan** dari urutan baris, bukan dibaca langsung.
6. **Bentuk hidung/transmisi perkiraan.** Masih ada sedikit "bibir" di bawah glacis.
7. Puncak 303,5 cm termasuk pintle MG di atas kubah; tanpa itu puncak kubah ±285 cm (ref hatch 286,5 cm).

## Rekomendasi

- Kandidat: **R5-H, keyakinan C.** Siluet sekarang terbaca "Sherman tinggi" (hull tinggi, glacis curam, turret duduk di atas atap), bukan tank rendah generik.
- Butuh keputusan Nanda: panjang hull (+24 cm), panjang laras, sudut glacis (ilustrasi vs angka pelat).
- Belum ada port ke produksi. Menunggu koreksi dan persetujuan operator.

## File

- Spec: `lab/v3/r5/specs/sherman_r5.json`
- Bodi lab: `lab/v3/r5/body_r5.tsx` (`hull=false` = salinan ShermanLab)
- Render: `lab/v3/r5/render_r5.tsx` + `.mjs` → `lab/v3/out/tracks_r5/` (tidak di-commit, `out/` di-ignore)
- Review: `lab/v3/r5/review_r5.py` → `review_r5.json`, `sherman_beforeafter_r5.png`, `sherman_readability_r5.png`
- Mask overlay referensi tetap di scratchpad (berlisensi, tidak di-commit).
