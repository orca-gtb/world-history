# R4: Turret, kubah, selongsong, dan Schürzen Panzer IV (4 Des 2026, lab saja)

**Status: varian lab untuk dikoreksi operator.** Tidak ada port atau merge. Yang tidak disentuh:
- `src/`, production, registry
- `lab/v3/tracks/bodies.tsx`
- hull v2
- keluaran r1/r2/r3 (hash SVG `out/tracks` + `out/tracks_r3` identik sebelum dan sesudah render R4)

Baseline R4 (semua opsi mati) **identik piksel** dengan R3-Hp_B di L, 48, dan 32 px. Jadi semua selisih di bawah murni datang dari perubahan R4.

## Yang diubah dan sumber ukurnya (`lab/v3/r4/specs/pz4_r4.json`)

Semua titik diukur dalam satuan p dari hub R1, dari grid 0,25 p di P1/P3. Galat baca ±0,05–0,1 p (±3–5 cm). Konversi ke cm: R1 = 181,5, p = 50,21 (gear R3-Hp).

| Bagian | Sumber | v2 | R4 |
|---|---|---|---|
| Badan turret | P1 (F2/G). **Asumsi: turret H tanpa skirt sama dengan G** | trapesium, x −64…72, atap 230 cm | x −115…79, atap 229,5 cm, depan miring sesuai P1 |
| Skirt turret (Ausf. H) | P3 | 4 pelat kecil + kotak −82…−58 | kotak menerus x −170…88, tinggi 174,7–225,4 cm |
| Kubah komandan | P3 dan P1 | kotak 32 cm di x −38…−6, + periskop "T" | cincin 74 cm, drum 69 cm, tutup 59 cm, pusat x −77, puncak 261,6 cm. Periskop "T" dihapus |
| Selongsong + rumah recoil meriam | P3 (tebal 0,58 p) dan P1 (0,51 p) | tidak ada | selongsong x 88…126, tebal 27,6 cm. Rumah recoil 126…181,5, tebal 17,1 cm. Dipusatkan ke sumbu laras v2 |
| Schürzen hull | P3 | 7 pelat terpisah, 1 hilang, 58–152 cm, x −258…213 | satu garis luar menerus, 44,7–173 cm, x −246…273, ujung depan miring, 5 sambungan pelat |
| Laras, rem moncong, hull, gear | — | v2 / R3-Hp | **tidak diubah** |

## Ukur ulang varian

Satuan p. Turret dan kubah dihitung dari siluet atas.

| Varian | Turret (h > 4,3 p) | Panjang | Pusat kubah | Puncak | IoU P3 | IoU P1 |
|---|---|---|---|---|---|---|
| v2 produksi | −2,61…−4,84 | 2,23 | −4,23 | 267 cm (termasuk "T") | 0,677 | 0,696 |
| R3-Hp | −2,27…−4,78 | 2,51 | −4,06 | 267 cm | 0,763 | 0,772 |
| R4-S (Schürzen saja) | sama dengan R3-Hp | 2,51 | −4,06 | 267 | 0,808 | 0,815 |
| R4-TC (turret + kubah) | −1,87…−7,00 | 5,13 | −5,15 | 262 cm | 0,833 | 0,833 |
| R4-TCG (+ selongsong) | sama | 5,13 | −5,15 | 262 | 0,840 | 0,842 |
| **R4-ALL** | −1,87…−7,00 | **5,13** | **−5,15** | **262 cm** | **0,882** | **0,882** |
| R4-ALL di atas gear r2-B | −2,13…−7,09 | 4,96 | −5,30 | 262 | 0,828 | 0,844 |
| Ref P3 / P1 | −1,78…−7,00 / −2,14…−6,86 | 5,22 / 4,72 | −5,12 / −5,00 | 5,21–5,23 p | — | — |

**Peringatan sirkular.** R4 dibangun dari P1/P3, jadi kenaikan IoU terhadap P1/P3 **bukan bukti independen**. Angka itu hanya menunjukkan implementasinya sesuai ukuran.

Cek yang tidak berasal dari P1/P3:
- Tinggi total Ausf. H 2,68 m (tersier, `staging_review/PANZER_IV_V2_AUDIT.md`). R4 = 2,62 m (−2,4 %). v2 = 2,50 m sampai atap kubah (−6,7 %).
- Tidak ada sumber dimensi turret selain kedua ilustrasi itu.

## Keterbacaan 48/32 px (LOD B)

| | v2 | R3-Hp | R4-ALL |
|---|---|---|---|
| Kolom turret di atas 3,5 p, 48 px | 33 | 33 | 38 |
| Kolom turret di atas 3,5 p, 32 px | 23 | 23 | 26 |
| Tinggi siluet 48 / 32 px | 17 / 11 | 17 / 11 | 17 / 12 |

- Turret panjang dan kubah di belakang tetap terbaca sampai 32 px.
- Schürzen menerus menutup ±6 cm puncak roda. Ini sesuai P3, tapi baris roda di 48 px menipis dari ±2,7 px menjadi ±2 px.
- Lembar: `panzer4_beforeafter_r4.png`, `panzer4_readability_r4.png`.

## Rekomendasi
- **R4-ALL di atas gear R3-Hp** jadi kandidat. Keyakinan C, provisional: dua ilustrasi yang sepakat ±0,4 p ditambah satu angka tinggi tersier.
- Kalau gear R3-Hp ditolak, R4-ALL tetap bisa dipasang di atas gear B. IoU turun 0,04–0,05, karena posisi turret di spec berjangkar R1 R3-Hp.

## Belum selesai (butuh keputusan atau izin terpisah)
1. **Hidung hull**: kotak tinggi di depan Schürzen, sekitar +0,25 p dan 0,5 p lebih tinggi dari P3. Juga sudut atas belakang hull. Ini masih memberi kesan kotak. Perubahan hull butuh izin.
2. **Laras**: rem moncong v2 ±27 cm lebih ke depan daripada P3, dan sumbu laras ±5 cm lebih rendah. Belum diubah.
3. **Skirt turret menggantung**: R4-TC (tanpa Schürzen hull) tampak melayang di atas dek v2 yang rendah. Pada R4-ALL ini tertutup Schürzen, sama seperti P3.
4. Kesamaan badan turret G dan H hanya **asumsi**.
