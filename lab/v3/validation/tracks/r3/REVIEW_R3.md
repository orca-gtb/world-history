# R3: Validasi geometri track berbasis referensi (4 Des 2026, lab saja)

**Status: paket review. Tidak ada yang di-port atau di-merge.** production/, src/, registry produksi, v2, serta semua keluaran r1/r2 tidak disentuh. Render r2 di `lab/v3/out/tracks/` identik sebelum dan sesudah R3 (hash gabungan `4625674a…` tidak berubah). Rekomendasi r2 yang dirender ulang lewat pipeline R3 identik byte dengan r2 (`meta_r3.json: r2_identity`, semuanya true).

Rincian angka:
- `MEASURE_R3.md`: referensi, kelompok varian, dekomposisi galat.
- `VARIANTS_R3.md`: varian vs referensi dan keterbacaan.

## 1. Koreksi metodologi R2 (yang diubah dan alasannya)

| # | Di R2 | Di R3 | Dampak ke kesimpulan |
|---|---|---|---|
| 1 | px→cm lewat D roda bersumber. σ skala 4–5 %, tidak ikut dihitung | Satuan = jarak roda yang terukur **di gambar yang sama** (Panzer IV p, T-34 L = bentang R1–R5/4, Sherman P). cm hanya untuk tampilan, lewat skala aset | Galat skala hilang dari rasio |
| 2 | σ = σ px × cm/px / √n, dihitung kasar | σ per referensi lewat Monte Carlo (N = 4000; hub 1 px, D sesuai D_sig, ujung 4 px, r 3 px, garis 3 px, ujung siluet 2 px) | σ ujung Panzer IV ≈ 0,10 p ≈ 5 cm per ref |
| 3 | P4 (render miniatur) ikut rata-rata ujung, tinggi, dan sudut | P4 hanya dipakai untuk keseragaman jarak dan D/p | — |
| 4 | P1 (F2/G) dan P3 (H) dirata-rata | Kelompok terpisah. Hanya P3 yang menilai aset (aset = Ausf. H). P1 jadi varian sensitivitas | — |
| 5 | Sherman ditulis dalam cm "skala model" tanpa tanda | Rasio terhadap P. cm ditandai "est. skala model". S1 (Firefly, hull dasar tak teridentifikasi) dikeluarkan dari rata-rata M4 | — |
| 6 | T1 (turret cor 1941/42) dan T2/T3 (obr. 1942/43) dirata-rata | Dua kelompok. Aset dinilai terhadap T2/T3 | — |
| 7 | Galat ukur, variasi ilustrator, dan deviasi aset tercampur | Dipisah per besaran: σ ukur (MC), variasi ref (rentang antar ref sekelompok), deviasi aset (status) | — |
| 8 | — | **Bacaan baru:** ujung siluet samping di pita running gear/hull (`read_band_r3.py`). Definisi yang sama dipakai pada render aset | Hubungan running gear ↔ hull kini terukur untuk P1, P3, S2 (T-34 tidak valid: pita kena laras/tepi) |

**Koreksi kesimpulan R2 yang harus kusampaikan terang-terangan.** R2 menulis "sproket lab 6–9 cm terlalu mundur" sebagai BERTENTANGAN. Itu terlalu kuat:
- Penyebabnya: σ rata-ratanya kecil karena memasukkan P4 dan menganggap P1 = P3.
- Dengan metode R3, selisih lab terhadap P3 saja adalah −1,7σ (sproket maju), −1,7σ (idler mundur), dan −1,3σ (tinggi sproket). **Tidak signifikan kalau hanya pakai satu referensi.**
- Arahnya tetap sama di P1 dan P3, dan keduanya saling sepakat dalam 0,35σ. Kalau F2/G dianggap = H, gabungannya −2,1 sampai −2,5σ. Tapi asumsi itu **tidak terverifikasi**, dan P1 sendiri mencatat desain sproket H berbeda.
- Untuk Sherman, "sproket 6,5–9 cm terlalu mundur" sekarang berstatus konsisten (−1,0σ terhadap S2) setelah S1 dikeluarkan.

Data r2 tidak dihapus:
- `refs_r2.json`, `ref_measure.*`, `REVIEW_R2.md` tetap ada.
- Piksel R3 = salinan read2. `measure_r3.py` mengecek kesamaannya lewat assert.

## 2. Dataset referensi R3 (`lab/v3/r3/specs/refs_r3.json`)

| Ref | Kendaraan / varian | Jenis gambar | Keyakinan varian | Dipakai untuk | Dikecualikan dari |
|---|---|---|---|---|---|
| P1 | Panzer IV Ausf. F2/G | ilustrasi | sedang (ciri visual) | kelompok F2/G terpisah | penilaian aset H |
| P2 | Panzer IV H/J | foto arsip, miring | rendah | pola jarak roda saja | semua angka |
| P3 | Panzer IV Ausf. H | ilustrasi (© 2013 Tanks Encyclopedia) | sedang | **kelompok aset** | run atas (tertutup Schürzen) |
| P4 | Panzer IV H/J | render model/miniatur | rendah | jarak roda, D/p | ujung, r, tinggi, sudut |
| S1 | Sherman Firefly, VVSS | ilustrasi | sedang | ditampilkan terpisah | rata-rata M4 |
| S2 | M4 75 mm awal, VVSS | ilustrasi | sedang | **kelompok aset** | — |
| S3 | M4 75 mm, VVSS | ilustrasi | rendah–sedang | **kelompok aset** | sproket (terpotong), hub-tanah, siluet |
| T1 | T-34-76, turret cor 1941/42 | foto cut-out | sedang (turret saja) | kelompok terpisah | penilaian aset, siluet |
| T2 | T-34-76 obr. 1942/43 | ilustrasi vektor | sedang | **kelompok aset** | siluet (tepi/laras) |
| T3 | T-34-76 obr. 1942/43 | ilustrasi | sedang | **kelompok aset** | hub-tanah (fisik mustahil), siluet (laras) |

Semua referensi:
- **level C, provisional**;
- URL n/a (diunggah Nanda), diakses 4 Des 2026;
- lisensi stok/hak cipta: hanya untuk diukur. Gambar tidak di-commit.

Tidak satu pun berupa manual teknis atau gambar dimensi resmi.

## 3. Temuan per tank

### Panzer IV (aset = Ausf. H; dinilai terhadap P3)

| Besaran (satuan p) | P3 (H) | P1 (F2/G) | r2-B | R3-Hp |
|---|---|---|---|---|
| Kemiringan run bawah depan / belakang | 26,2° / 17,8° (±4,8 / 4,5) | 27,3° / 17,3° | 23,8° / 23,1° | **25,3° / 18,3°** |
| Sproket di depan R1 | 1,24 ±0,10 | 1,22 ±0,10 | 1,07 (−1,8σ) | 1,24 |
| Tinggi hub sproket | 0,82 ±0,10 | 0,87 ±0,10 | 0,69 (−1,3σ) | 0,82 |
| Idler di belakang R8 | 1,43 ±0,10 | 1,44 ±0,10 | 1,26 (−1,8σ) | 1,43 |
| Tinggi hub idler | 0,63 ±0,10 | 0,67 ±0,10 | 0,69 (+0,7σ) | 0,63 |
| Siluet depan → hub sproket | 0,98 ±0,10 | 0,92 ±0,11 | **0,76 DEVIASI (−2,2σ)** | 0,99 |
| Panjang siluet pita | ≥ 11,66 (terpotong) | ≥ 11,57 | **11,33 DEVIASI** | 11,74 |
| DEVIASI dari 13 besaran | | | 2 | **0** |

Dua uji yang **tidak** berasal dari ilustrasi:

| Uji | r2-B | R3-H (ujung P3, p = 52) | R3-Hp (proporsi P3, p = 50,2) | R3-FG (ujung P1, p = 52) |
|---|---|---|---|---|
| Panjang sabuk vs 99 link × 12 cm (R-PZ4-RU, tersier) | 99,4 (+0,4 %) | **102,3 (+3,4 %)** | 99,4 (+0,4 %) | **102,4 (+3,4 %)** |
| Tepi depan sproket vs ujung hull v2 (294 cm) | 288 | **296,8, menonjol** | 277,6 | **295,7, menonjol** |

Interpretasi:
- **R3-H dan R3-FG ditolak.** Dengan jarak roda 52 cm, memindahkan ujung ke posisi P3/P1 butuh 3,4 link ekstra (≈40 cm sabuk), dan gigi sproket menembus hidung hull.
- **R3-Hp lolos ketiga uji**:
  - semua besaran P3 konsisten;
  - sabuk 99 link;
  - jarak sproket ke ujung hull sama dengan P3.

  Syaratnya: jarak roda **52 → 50,2 cm**. Angka ini dari D 47 cm (tersier) dibagi D/p P3 (0,936). P3 dan P1 sama-sama memberi D/p 0,936, sedangkan foto P-THUN yang dipakai r2 memberi 0,904. Selisih D/p sendiri tidak signifikan (−0,7σ). Yang membuat p = 50,2 lebih koheren adalah sabuk + hull + ujung yang dinilai bersama.
- Jangkar running gear terhadap hull (`rw1_from_fender_rear_p` = 9,47 p, level D) tidak diubah. Akibatnya di R3-Hp roda depan bergeser 17 cm ke belakang dan sproket 10 cm ke belakang (dalam koordinat hull).
- Overlay di atas P3 **tidak** dihitung sebagai bukti untuk R3-H/R3-Hp. Varian itu dibangun dari P3, jadi kecocokannya otomatis (sirkular).

### Sherman (aset = M4 VVSS; dinilai terhadap S2, S3)

| Besaran (satuan P) | S2 | S3 | r2-G2B | R3-d |
|---|---|---|---|---|
| Jarak roda dalam bogie d/P | 0,572 ±0,009 | 0,555 ±0,007 | **0,600 DEVIASI ASET** | 0,563 |
| Sproket di depan R1 | 0,363 ±0,044 | n/a | 0,319 (−1,0σ) | 0,319 |
| Tinggi hub sproket | 0,407 ±0,043 | n/a | 0,320 (−2,0σ, 1 ref) | 0,320 |
| Siluet depan → hub sproket | 0,251 ±0,047 | n/a (terpotong) | **0,459 DEVIASI (1 ref, +4,4σ)** | 0,455 |
| Hub idler → siluet belakang | 0,46 ±0,047 | n/a | **0,269 DEVIASI (1 ref, −4,0σ)** | 0,267 |
| D/P | 0,381 | 0,284 | 0,385 | 0,380 (variasi ref dominan) |
| Kemiringan depan / belakang | 47,4° / 41,2° | — / 18,9° | 43,3° / 36,5° | 43,3° / 36,5° |
| DEVIASI dari 15 besaran | | | 4 | 3 |

- **R3-d** hanya mengubah d/P (0,600 → 0,563). Ini satu-satunya besaran Sherman dengan status DEVIASI ASET berbasis dua referensi.
- Sabuk tetap 79 link karena P dihitung ulang lewat bisection: 145,65 → 147,22 cm (model).
- Di 48/32 px efeknya hampir tidak terlihat: IoU siluet terhadap G2B 0,998 / 1,000.
- **Pertanyaan terbuka (tidak diterapkan, hanya 1 ref):** S2 menunjukkan seluruh running gear ±0,2 P (≈30 cm skala model) lebih maju terhadap hull daripada aset. Panjang siluet totalnya cocok. S1 Firefly menunjuk arah yang sama, tapi dikeluarkan karena hull-nya berbeda: panjang siluetnya 4,34 P vs M4 4,10 P. Jangkar aset `idler_rear_clear` 6 cm itu level D.
- Tinggi sproket S2 (+0,09 P) juga belum bisa dipastikan. S1 menunjuk arah sebaliknya.

### T-34 (aset = a.3; dinilai terhadap T2, T3). **Tidak ada varian baru.**

Semua 15 besaran T-34 berstatus "dalam variasi ref" atau "konsisten", termasuk keempat celah roda (pola dua celah depan lebih lebar cocok). Posisi roda tetap tidak disentuh.

Selisih yang tampak besar ternyata bisa dijelaskan:

| Selisih | Penjelasan |
|---|---|
| Run atas +6,1 cm (T2) | Hampir seluruhnya tebal track. Run atas T-34 bertumpu di puncak roda. T2 = 0,475 L berarti tebal track ±2 cm, a.3 memakai T = 8 cm. Tebal track tidak bersumber di kedua sisi, jadi ini bukan deviasi posisi |
| Kemiringan depan 18,9° vs T2/T3 25–32° | Masih dalam 2σ. T3 (ujung di bayangan gelap) yang menarik rentangnya ke atas |
| Tinggi sproket +5,3 cm | Dalam variasi ref (T2/T3 sepakat, aset +1,2σ) |

**Celah bukti baru:** T1 adalah satu-satunya foto, dan D/L-nya 0,813 ±0,019. Ilustrasi T2/T3 0,89–0,96, a.3 0,910. Selisih ±5σ ini terhadap kelompok lain. Kemungkinan penyebab:
- varian berbeda (turret cor);
- roda/pegas berbeda;
- perspektif foto cut-out.

Tidak bisa dipastikan tanpa gambar dimensi. Ini **tidak** dipakai untuk mengubah jarak roda (aturan: jarak roda T-34 tidak berubah tanpa referensi).

## 4. Keterbacaan 48/32 px (LOD B untuk semua varian)

| | Roda terbaca 48 px | 32 px | Kemiringan tampak di layar, depan/belakang (48 px) | IoU vs rekomendasi r2 (48/32) |
|---|---|---|---|---|
| Panzer IV v2 | 0/3 dari 8 | 1/3 | 0° / 0° (datar) | 0,852 / 0,879 |
| Panzer IV r2-B | 7/0 | 1/0 | 33,7° / 26,6° | 1 / 1 |
| Panzer IV R3-Hp | 7/0 | 2/0 | 26,6° / 11,3° | 0,977 / 0,978 |
| Sherman r2-G2B | 6/0 dari 6 | 6/0 | 45,0° / 26,6° | 1 / 1 |
| Sherman R3-d | 6/0 | 6/0 | 45,0° / 26,6° | 0,998 / 1,000 |

- Semua varian R3 mempertahankan track miring sampai 32 px; tidak ada yang kembali datar.
- Sudut di layar terkuantisasi kasar (1 px = 11–34°), jadi hanya bermakna sebagai "miring vs datar".
- Kriteria keterbacaan sekunder: tidak ada varian R3 yang lebih buruk dari r2 (roda terbaca sama atau lebih banyak, fragmen ≤ r2).

## 5. Rekomendasi

| Tank | Rekomendasi | Keyakinan | Alasan singkat |
|---|---|---|---|
| Panzer IV | **R3-Hp** sebagai kandidat utama. r2-B tetap fallback/rollback | **C, provisional.** Bukti: 1 ilustrasi varian aset (P3) + 1 ilustrasi varian lain yang sepakat (P1) + 2 angka tersier (D 47 cm, 99 link × 120 mm) | Satu-satunya varian dengan 0 DEVIASI dari 13 besaran yang lolos uji sabuk dan uji hull. R3-H/R3-FG ditolak (sabuk +3,4 %, sproket menonjol). r2-B: 2 DEVIASI (hubungan dengan hull) |
| Sherman | **R3-d** (d/P 0,563) | **C-rendah.** 2 ilustrasi, D/P antar ilustrator tidak sepakat | Satu-satunya perubahan dengan dua ref sepakat. Efek visual 48/32 px nol |
| T-34 | **Tetap A (geometri a.3)** | — | Tidak ada deviasi yang lolos aturan |

Ini **bukan** klaim akurasi historis. Tidak ada satu pun yang divalidasi lewat manual atau gambar dimensi.

## 6. Pertanyaan terbuka dan celah bukti

1. **Panzer IV:** jarak roda 50,2 vs 52 cm. Penentunya D 47 cm dan 99 link × 120 mm (tersier, catatan kaki ru.wikipedia [47] belum dibuka). Kalau ada gambar dimensi Ausf. H (jarak sumbu roda, posisi sproket/idler), R3-Hp vs B bisa diputuskan tanpa ilustrasi.
2. **Panzer IV:** apakah geometri running gear F2/G = H (desain sproket berbeda). Kalau terbukti sama, bukti ujungnya naik ke ±2,2–2,5σ.
3. **Panzer IV:** jangkar running gear terhadap hull v2 (level D) dan H1 (dasar hull 54 vs clearance 40 cm) belum diselesaikan. Butuh izin terpisah, karena menyentuh hull.
4. **Sherman:** posisi running gear terhadap hull (1 ref, ±30 cm skala model) dan tinggi sproket. Butuh referensi M4 VVSS kedua yang ujung hull-nya utuh, sebaiknya foto ortogonal atau gambar TM.
5. **Sherman:** D/P berbeda 0,28 vs 0,38 antar ilustrator. Diameter roda VVSS belum bersumber.
6. **T-34:** D/L foto T1 (0,813) vs ilustrasi/a.3 (0,89–0,96). Selain itu tebal track (a.3 T = 8 cm) tidak bersumber.
7. **Semua:** satuan R3 bebas skala, tapi angka cm aset tetap bergantung pada sumber tersier (D roda, jumlah link).

## 7. Berkas

| Berkas | Isi |
|---|---|
| `lab/v3/r3/specs/refs_r3.json` | dataset referensi terkoreksi (varian, jenis, komponen terlihat, izin pakai, skala, bacaan siluet baru) |
| `lab/v3/r3/specs/proposals_r3.json` | usulan geometri + alasan + z-score per parameter |
| `lab/v3/r3/measure_r3.py`, `read_band_r3.py` | pengukuran MC + bacaan pita |
| `lab/v3/r3/render_r3.tsx`, `render_r3.mjs` | render varian (spec r2 + override, adapter r2) ke `lab/v3/out/tracks_r3/` |
| `lab/v3/r3/review_r3.py` | penilaian varian, sabuk, keterbacaan, lembar |
| `MEASURE_R3.md`, `measure_r3.json` | laporan ukur R3 |
| `VARIANTS_R3.md`, `review_r3.json` | varian vs ref, keterbacaan |
| `{panzer4,sherman}_beforeafter_r3.png` | sebelum/sesudah L + 48/32 px |
| `{panzer4,sherman}_schematic_r3.png` | overlay skema ref vs varian (tanpa gambar berlisensi) |
| `{panzer4,sherman}_readability_r3.png` | 48/32 px ukuran asli + 5× |
| scratchpad `r3/*_overlay_*.png`, `r3/*_refsheet_r3.png` | overlay di atas referensi + lembar referensi beranotasi. **Tidak di-commit** (berlisensi) |

Berhenti di sini. Menunggu keputusan operator sebelum geometri apa pun diintegrasikan.
