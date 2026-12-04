# Fleet lab: 18 kendaraan dari referensi Nanda (4–5 Des 2026, lab saja)

**Status: varian lab untuk dikoreksi operator.** Tidak ada port ke produksi, tidak ada perubahan `src/`, registry, v2, atau r1–r6.
Hash SVG `out/tracks*` dicek watchdog terhadap baseline (identik).

## Cara kerja (ukur lewat grid)

1. **masks.py**: siluet tiap ref (latar = median piksel tepi; foto pakai GrabCut), dibalik supaya depan menghadap kanan. Peringatan kalau siluet menyentuh tepi gambar.
2. **measure.py**: laras dipisah dari badan (kolom "hanya laras" dari depan; laras pendek = komponen tipis mendatar di depan-atas). Skala tiap ref dari satu dimensi bersumber (`anchor`: H, L_hull, atau L_over di `dims.json`), panjang badan = median antar ref, lalu semua ref masuk grid 1 cm. Konsensus = mayoritas ref. Cek silang leave-one-out (LOO).
3. **geom.py**: kontur konsensus disederhanakan (eps 0,6% panjang, 32–66 titik) dan dipotong di tinggi hub roda. Posisi roda/sproket/idler diukur dari pita bawah konsensus; jumlah roda, jari-jari, dan sisi penggerak dari `gear.json`.
4. **render_fleet.tsx/.mjs**: siluet datar tanpa marking/lambang, gear tracked pakai `RunningGearView` yang sama dengan Sherman/Pz IV lab. LOD laras: tebal minimal 1,1 px.
5. **review_fleet.py**: render dibandingkan lagi dengan ref di grid cm, keterbacaan 48/32 px, kemiripan berpasangan.
6. **watchdog.py**: cek otomatis (lihat `STATUS.md`), log perubahan tiap run di `watchdog_log.md`. Satu perintah: `bash lab/v3/fleet/run_all.sh SCR`.

## Hasil

| Kendaraan | Ref | Anchor | IoU vs ref | LOO | H render / sumber (cm) | Panjang total (cm) | 48 px | 32 px |
|---|---|---|---|---|---|---|---|---|
| grille | 1 | H | 0.919 | n/a | 251 / 247 (+1.6%) | 512 | 46×23 | 30×15 |
| is2 | 3 | H | 0.914 | 0.85 | 277 / 273 (+1.5%) | 990 | 47×13 | 30×9 |
| isu152 | 4 | H | 0.874 | 0.921 | 243 / 248 (-2.0%) | 929 | 46×12 | 32×8 |
| jagdpz4 | 3 | H | 0.925 | 0.904 | 193 / 185 (+4.3%) | 664 | 46×14 | 30×9 |
| kv1s | 2 | L_hull | 0.900 | 0.925 | 266 / 260 (+2.3%) | 685 | 45×18 | 31×12 |
| kv85 | 2 | L_over | 0.907 | 0.913 | 287 / 283.5 (+1.2%) | 846 | 46×16 | 30×10 |
| nashorn | 3 | L_over | 0.954 | 0.95 | 279 / 265 (+5.3%) | 843 | 46×16 | 31×10 |
| panther | 2 | L_hull | 0.929 | 0.928 | 314 / 299 (+5.0%) | 870 | 46×17 | 31×11 |
| puma | 2 | L_hull | 0.934 | 0.89 | 250 / 219.5 (+13.9%) | 679 | 44×17 | 30×11 |
| rso | 1 | L_hull | 0.955 | n/a | 259 / 256.5 (+1.0%) | 441 | 44×26 | 30×18 |
| sdkfz250 | 2 | L_hull | 0.936 | 0.904 | 180 / 182.0 (-1.1%) | 454 | 44×19 | 29×12 |
| sdkfz251 | 2 | L_hull | 0.943 | 0.738 | 200 / 175 (+14.3%) | 572 | 45×17 | 30×11 |
| stug3g | 3 | H | 0.909 | 0.808 | 217 / 216 (+0.5%) | 669 | 44×15 | 30×10 |
| stug4 | 2 | H | 0.933 | 0.923 | 219 / 220 (-0.5%) | 634 | 44×16 | 30×11 |
| stuh42 | 2 | H | 0.915 | 0.881 | 220 / 216 (+1.9%) | 545 | 44×19 | 30×13 |
| su152 | 1 | H | 0.923 | n/a | 261 / 245 (+6.5%) | 921 | 46×13 | 31×9 |
| tiger2 | 5 | L_hull | 0.953 | 0.881 | 325 / 309 (+5.2%) | 1006 | 46×15 | 31×10 |
| valentine | 1 | L_hull | 0.913 | n/a | 214 / 227.3 (-5.9%) | 538 | 45×18 | 29×11 |

Watchdog terakhir: **WARN** (PASS 96, WARN 11, FAIL 0). Rincian di `STATUS.md`.

## Koreksi yang sudah dilakukan watchdog/overlay malam ini

| Masalah | Bukti | Koreksi |
|---|---|---|
| Jagdpanzer IV: tinggi 236 vs 185 cm | anchor L_over 850 (angka IV/70) | anchor H. Laras lalu memberi panjang 665 cm = cocok L/48 (6,85 m), jadi ref adalah L/48 |
| Skala tiap ref beda-beda | panjang badan antar ref beda sampai 20% | panjang badan = median antar ref |
| Tinggi terdistorsi antena/MG/kepala figur | puncak mentah | tinggi diukur dari baris yang cukup lebar (≥6% panjang) |
| RSO 37408 | dua tampilan bertumpuk, crop memotong terpal/track | ref di-skip |
| Sd.Kfz. 250 37401a | crop ikut bingkai gambar | ref di-skip, LOO naik 0,651 → 0,904 |
| KV-1S, Valentine tanpa laras | laras pendek terbuang sebagai "benda tipis" | deteksi laras pendek |
| Laras panjang hilang di 32 px (Tiger II lebar 23 px) | review keterbacaan | LOD laras tebal ≥1,1 px → 31 px |
| Roda RSO hampir bersentuhan | banding sisi ref vs render | r 42 → 37 cm (4 roda/sisi, Wikipedia) |
| IS-2 37367: LOO 0,768 | garis skala di bawah gambar ikut masuk mask, tanah turun | crop bawah 0,33 → 0,315; LOO 0,768 → 0,85, panjang total 990 = sumber |
| ISU-152 37361: spread skala 0,22 | halo latar tipis (thr 18) menggemukkan siluet | thr 18 → 30; spread 0,22 → 0,18 (masih WARN, lihat caveat) |

## Caveat (jujur)

1. **IoU sebagian sirkular.** Geometri dibangun dari ref yang sama. Cek independen hanya: tinggi/panjang vs sumber tertulis, dan LOO antar ref.
2. **4 kendaraan hanya 1 ref** (Grille, RSO, SU-152, Valentine): tidak ada cek silang.
3. **Konflik sumber vs gambar:** Puma 250 vs 210 cm (+14%), Sd.Kfz. 251 200 vs 175 cm (+14%). Dua ref Puma dan dua ref 251 sama-sama memberi angka tinggi itu; tidak dipaksa ke angka Wikipedia. Butuh keputusan Nanda.
4. **ISU-152:** dua ref kemungkinan ISU-122/gambar hull saja, skala antar ref menyebar 22%. Panjang total render 929 vs 918 cm (+1%) tetap cocok.
5. **Gear perkiraan (keyakinan C):** jumlah roda dari ref (dicek Wikipedia untuk ISU/SU-152, RSO, Valentine), jari-jari roda dari ingatan/gambar, belum bersumber. Bentuk bogie/sproket generik.
6. **Poligon badan kasar** (eps 0,6% L): detail kecil (kubah, rak, ban serep) hilang atau bergerigi.
7. **Mirip di 48 px:** Jagdpanzer IV vs StuG IV (IoU 0,917), ISU-152 vs SU-152 (0,876). Di dunia nyata memang mirip; kalau dipakai di video yang sama perlu ciri pembeda (warna, label, posisi).
8. Gambar ref, mask, overlay, dan lembar banding sisi **tetap di scratch** (berlisensi), tidak di-commit. Yang di-commit: angka ukur, poligon sederhana, kode, lembar render saja.

**Catatan 5 Des 04:40 WIB:** sisa spread ISU-152 bukan cacat mask. Dua ref (37360/37362, kemungkinan ISU-122) memberi rasio H/L ≈760 cm, dua ref ISU-152 (37361/37363) ≈630–650 cm. Butuh sumber panjang hull ISU-152 untuk memilih; median 704 cm tetap dipakai, panjang total 929 vs sumber 900–918 cm (+1–3%).

## Rekomendasi

- Kandidat lab untuk 18 kendaraan, **keyakinan C**. Siluet sudah terbaca per tipe di 48/32 px.
- Butuh keputusan Nanda: tinggi Puma dan Sd.Kfz. 251 (gambar vs sumber), dan apakah poligon disederhanakan boleh dianggap "angka ukur" (bukan jiplakan).
- Belum ada port ke produksi. Menunggu koreksi dan persetujuan operator.
