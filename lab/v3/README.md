# lab/v3 — Batch 2 Implementasi: T-34/76 obr. 1942 (Varian A + Varian D)

Status: **LAB. Belum diintegrasikan ke engine produksi.** Menunggu review pemilik + arsitektur.

## 0. Aturan isolasi

- Tidak ada file di luar `lab/v3/` yang diubah. v1, v2, `t34`, `t34_43`, `assets.json`, `wh.py`, governance, episode, dan render lama tetap utuh.
- Kode produksi (`src/`, `production/`) **tidak boleh** mengimpor apa pun dari `lab/`. Arah impor hanya sebaliknya: lab mengimpor v2 `Vehicle` read-only untuk pembanding.
- Tanpa layanan berbayar, tanpa API eksternal, tanpa kredit ElevenLabs.
- Foto referensi (Berlin, CC BY 2.0) tetap di scratchpad sesi dan tidak di-commit. Yang di-commit hanya angka ukur di spec (kind F).

Cara jalan:

```
node lab/v3/audit/render-v3.mjs lab/v3/out        # bundle (esbuild) -> SVG + t34_v3_metrics.json -> PNG (Playwright)
python3 -I lab/v3/audit/glyph_recog.py lab/v3/out  # uji raster glif T1–T4 + klasifier buta kuis 12 glif
npx tsc --noEmit -p .                              # 0 error di lab/ (3 error lama di luar lab tidak berubah)
```

## 1. Inventaris

| ID aset (lab) | Isi | Status |
|---|---|---|
| `t34_obr42_v3a` | profil samping varian A, atap modular `2hatch` / `hatch+cupola` | lab, TIDAK di `assets.json` |
| `t34_obr42_glyph_v3d` | glif side + top (turret/meriam berputar bebas) | lab, TIDAK di `assets.json` |

| File | Fungsi |
|---|---|
| `vehicles/core/spec.ts` | tipe spec + validator provenance (M/S/I/F/D/H/H-style/gap, sumber wajib terdaftar) |
| `vehicles/core/geom.ts` | geometri: sabuk track (tangen luar + busur), poligon, clip |
| `vehicles/core/solve-side.ts` | spec → hull, turret, collar, mantel, laras, roda, track; `poseSide` (gerak tanpa slip) |
| `vehicles/core/render-side.tsx` | renderer SVG profil samping |
| `vehicles/core/glyph.tsx` | glif side + top (aturan ukuran kecil) |
| `vehicles/core/metrics.ts` | metrik geometri, kontak, gerak, slip |
| `vehicles/packs/ww2/t34_obr42.spec.json` | **satu sumber kebenaran**: 54 nilai, tiap angka punya kind + sumber |
| `vehicles/packs/ww2/t34_obr42.glyph-style.json` | aturan stilisasi glif (H-style) |
| `vehicles/packs/ww2/t34_obr42.ts` | adapter spec → input solver; `roofForContext` (aturan atap per konteks) |
| `audit/t34-v3.tsx`, `audit/render-v3.mjs`, `audit/glyph_recog.py` | lembar bukti, render, uji |
| `out/` | semua PNG/SVG, tile uji (77), metrik JSON, kunci kuis, hasil uji iterasi 1–3 |

Arsitektur K3 (hibrida) yang terpasang: spec JSON → (a) solver samping, (b) glif = turunan + `glyph-style.json`. Representasi 3/4 sinematik belum dibuat (di luar Batch 2).

## 2. Provenance spec

Validator: `ok = true`. Hitungan kind: S 16 · F 26 · H 5 · M 3 · D 1 · I 1 · gap 2.

- **26 nilai F berasal dari SATU foto monumen Berlin.** Statusnya **provisional**, toleransi ±8%, bukan dimensi historis terverifikasi.
- **H (asumsi tanpa sumber):** tebal track 8 cm, diameter laras 7,6 cm, tinggi palka 3 cm, diameter kubah 55 cm, tinggi kubah 18 cm.
- **gap (sengaja kosong):** panjang recoil, bentuk collar turret.

## 3. Atap modular (K1)

`roof.default = null`, jadi tidak ada default historis universal. `2hatch+cupola` dilarang.

| Konteks | Diizinkan | Saran |
|---|---|---|
| `pre_jun1943` | 2hatch saja | — |
| `kursk_jul1943` | 2hatch, hatch+cupola | 2hatch |
| `late1943` | keduanya | dipilih per bukti adegan |
| `bagration_jun1944` | keduanya | **ketidakpastian pabrik TINGGI**. Pilih per foto/unit; kalau tidak ada bukti, tulis asumsi di jurnal episode |

Sumber aturan kubah: order NKTP #338ss / GKO #3531ss (Jun 1943), detail di `production/docs/phase2/t34/batch2/B2_02`.

## 4. Metrik geometri (v3a, cm)

| Metrik | 2hatch | hatch+cupola | photo-raw | Target / ref |
|---|---|---|---|---|
| panjang hull | 592 | 592 | 592 | 592 [S] |
| panjang total | 669,5 | 669,5 | 669,5 | 662 [S]; selisih +7,5 = track di sproket menonjol 7,5 di belakang hull (−265 − 30,5 − 8 = −303,5 vs −296) |
| laras menjorok dari hidung | 70 | 70 | 70 | 70 [D] |
| tinggi atap turret | 240 | 240 | 219,9 | 240 [S] |
| tinggi total | 243 | 258 | 222,9 | ≤ 259 dengan kubah [I] |
| glacis atas / bawah (dari horizontal) | 30° / 37°* | sama | sama | 30° / 37° [S] |
| buritan atas / bawah | 43° / 45°* | sama | sama | 43° / 45° [S] |
| hub x: sproket / R1–R5 / idler | −265 / −195, −108, −21, 78, 170 / 247 | sama | sama | F (foto) |
| celah antar ban roda | 4, 4, 16, 9 | sama | sama | > 0 |
| dasar luar track | 0 | 0 | 0 | 0 (tepat di tanah) |
| roda ↔ permukaan dalam track (run bawah) | 0 ×5 | sama | sama | 0 |
| celah run atas di atas roda R1–R5 | 4,2 / 3,2 / 2,2 / 1,06 / 0 | sama | sama | lihat §8 |
| panjang sabuk (mid) | 1239,2 | sama | sama | — |
| pitch link turunan (72 link) | **17,21** | sama | sama | lihat §5 |
| pangkal laras x | 49,8 | sama | sama | ≈ pusat turret 47 (cek silang) |

\* Metrik mencetak 143° dan 135° untuk pelat bawah, yaitu sudut arah vektor. Dari horizontal hasilnya 180 − 143 = 37° dan 180 − 135 = 45°.

## 5. Metrik gerak (tanah datar, s = 0…400 cm, 81 sampel)

| Metrik | Hasil |
|---|---|
| drift dunia link run bawah (23 link dilacak) | maks **0,32 cm** (diskretisasi sampel) |
| link tembus tanah | 0 |
| link terendah melayang | 0 |
| slip roda jalan R1–R5 | 0 / 0 / 0 / 0 / 0 % |
| slip sproket / idler | 0 / 0 % |
| bump / pitch | mati (varian B) |

**Bug yang ditemukan dan diperbaiki di batch ini.** Di versi awal, sabuk membungkus penuh roda R1 karena belokan cekung terbaca sebagai busur ±360°. Dampaknya:
- drift link tercatat 396,65 cm;
- panjang sabuk +286 cm;
- pitch link turunan 21,18 cm.

Perbaikannya: lingkaran yang tidak tersentuh sabuk cembung dibuang (`geom.ts`). Setelah itu:
- pitch turunan = 17,21 cm. Ini dekat dengan pitch T-34 yang sering dikutip, ±172 mm. Tapi angka 172 mm **belum ada di register sumber**, jadi ini cek silang yang belum terverifikasi.
- Metrik `belt_contact_circles` dan `top_run_gap_over_wheel_cm` ditambahkan supaya kasus serupa ketahuan otomatis.

## 6. Uji glif (iterasi 3, desain = iterasi 2)

| Uji | Hasil | Catatan |
|---|---|---|
| T1 arah depan siluet samping, 48 & 64 px | **8/8 lulus** | asimetri 0,19–0,214 (ambang 0,15) |
| T1 di 32 px (hanya dilaporkan) | **0/4** | asimetri 0,162–0,187, tapi aturan kolom tipis gagal |
| T2 arah meriam tampak atas | 5/5 | galat sudut: yaw 0 → 1,7°, 45 → 2,4°, 90 → 1,3°, 135 → 0,1°, 180 → 1,7° |
| T3 laras keluar siluet | 2/2 (yaw 0: 20 px, yaw 90: 55 px) | yaw 180 secara fisik tidak bisa: ujung laras −272 masih di atas hull (−296) |
| T4 beda siluet vs Sherman v2 / Panzer IV v2 (XOR/union) | 0,381 / 0,351 (ambang 0,15) | vs T-34 v2: 0,204 (info) |
| **Kuis 12 glif, klasifier buta** | **9/12 glif benar penuh, 14/17 item** | gagal: #7, #11, #12, semua arah MERIAM tampak atas (hull benar) |
| **Kuis 12 glif, manusia (Nanda)** | **BELUM DIUJI** | `out/v3d_quiz.png`, kunci `out/v3d_quiz_key.json` |

Riwayat iterasi:
- **Iterasi 1:** T1 6/12, T2/T3 4/5, kuis 3/12. Penyebab: laras 1,6 px pecah di dua baris piksel pada yaw 180, dan aturan ambang absolut ≤ 3 px.
- **Iterasi 2:** `minBarrelPx` 2,2, aturan relatif, eksklusi pita depan. Kuis 9/12.
- **Iterasi 3:** klasifier piksel terjauh. Tetap 9/12, dengan salah jawab yang berbeda. Tuning dihentikan supaya tidak overfit.

Klasifier buta ini otomatis dan kasar. Hasil 9/12 **bukan** bukti glif terbaca manusia, dan juga bukan bukti tidak terbaca. Gerbang B2-06 "Nanda 12/12" masih terbuka.

## 7. Perbandingan eksplisit vs v2 (`src/ww2/v2/Vehicles2.tsx` T34M)

| Aspek | v2 (produksi) | v3a (lab) | Arah perbaikan |
|---|---|---|---|
| sproket / idler | roda besar r37 di DEPAN, r31 di belakang | sproket BELAKANG, idler DEPAN [M R1] | salah → benar |
| roda jalan | 6 cakram, pitch rata 94 | 5 roda + sproket + idler, jarak dari foto 87/87/99/92 [F] | struktur benar, jarak provisional |
| panjang hull | 616 | 592 [S] | −24 |
| glacis atas | 20,4° | 30° [S] | lebih curam |
| hidung bawah | 77,5° (hampir vertikal) | 37° [S] | koreksi besar |
| laras menjorok | 100 | 70 [D] | −30 |
| tinggi atap turret / total | 206 / 222 (dengan kubah) | 240 / 243 (2hatch), 258 (kubah) | +34 (kalibrasi ke S) |
| atap | kubah tetap + palka (kombinasi yang dilarang) | modular per konteks, `2hatch+cupola` diblokir | benar |
| track di tanah saat diam | tembus 2 cm, maks 4,67 saat jalan | 0 / 0 | benar |
| slip sproket / idler | 18,8% / 16,9% (rate 0,9 & 1,1 hardcode) | 0 / 0 (ω = s/r) | benar |
| track | garis putus statis | 72 link diskret, pitch turunan 17,21 | baru |
| provenance | angka di poligon | tiap angka di spec ber-kind | baru |
| glif peta | tidak ada (model penuh diperkecil) | glif side + top, turret berputar | baru |

## 8. Celah yang tersisa dan asumsi yang belum terselesaikan

1. **Satu foto.** Semua nilai F (jarak roda, tinggi fender/atap/turret, posisi turret, mantel) dari satu tank monumen yang mungkin sudah dimodifikasi. Butuh foto ortogonal kedua (Bundesarchiv, gagal karena rate limit) sebelum dibekukan.
2. **Kalibrasi tinggi.** Proporsi foto mentah memberi atap turret 220. Angka itu diskalakan ke 240 (S). Selisih 9% ini bisa berasal dari perspektif foto atau dari sumber S-nya; belum diketahui mana.
3. **Turret tampak tinggi/kotak** di profil. Ini wajar untuk turret heksagonal dilihat dari samping, tapi perlu dicek ke foto ortogonal.
4. **Collar** (pita 10 cm antara atap hull dan dasar turret): bentuknya `gap`, digambar sebagai isian polos.
5. **Run atas track lurus.** Lintasan dari sproket ke R5 melayang 1–4 cm di atas R1–R4. T-34 asli melendut menempel ke roda. Lendutan = varian B/C.
6. Nilai H: tebal track, diameter laras, dimensi kubah/palka, proporsi top-view glif (lebar turret, dek belakang).
7. Tidak ada: recoil, tangki bahan bakar luar, kotak peti, pegangan, lampu, nomor taktis.
8. Panjang total 669,5 vs ref 662 (+1,1%). Penyebab: track di sproket menonjol 7,5 cm di belakang hull. Apakah ref 662 mengukur hull atau track, belum dicek di sumber.
9. Glif 32 px gagal T1. Pakai minimal 48 px di peta.
10. Kuis manusia belum dilakukan. Klasifier buta 9/12.
11. Tidak ada bump/pitch medan (varian B), tidak ada gerak mundur atau `fireTimes` (varian C).

## 9. Langkah berikut (butuh keputusan pemilik, tidak dikerjakan)

- Kuis 12 glif oleh Nanda (±5 menit).
- Review lembar A + D.
- Keputusan integrasi: daftarkan ID di pack, slot glif di MapLayer (usulan B2-06 §6). Batch terpisah, setelah disetujui.

## Revisi identitas (spec a.2 → a.3, 4 Des 2026): T-34 vs kesan Sherman

Masih lab. Belum dibekukan, belum masuk mesin produksi. v2 tidak diubah.

### Sumber baru
- **P1T**: telusuran ulang foto P1 (`refs/p1_identity_trace.json`, `audit/p1_trace.py`).
- **Q3T**: foto kedua, tank monumen yang sama, hampir ortogonal (`refs/q3_outline_trace.json`, `audit/q3_trace.py`).
  - Lisensi foto belum dicek, jadi foto tidak di-commit. Yang di-commit hanya titik ukur.
- **R9**: amplop Sherman M4 (en.wikipedia infobox).

### Perubahan bentuk, sumber, dan jenis nilai
F = terukur dari foto, H = asumsi/hipotesis. Nilai lama tersimpan di `was_rev1` / `was_rev2`.

| Bagian | rev1 | a.3 | Sumber · jenis |
|---|---|---|---|
| Tinggi sisi turret | 63,9 | 54,8 | P1T · F (Q3T 56,6, selisih 3%) |
| Inset depan / belakang turret | 23 / – | 29,3 / 18,3 | P1T · F (Q3T belakang 19,5) |
| Tonjolan palka di atas atap | 3 (H) | 17,6, bahu membulat | P1T · F (Q3T 18,5) |
| Kerah di bawah turret | warna badan | pita gelap 10 cm | P1T · F (bentuk asli: gap) |
| Mantel | baji generik | kubah cor r 30 + kotak dudukan berbaut | Q3T · F, x ditambatkan ke P1T (asumsi H: geser x konstan) |
| Sumbu laras | 140,8 | 138,7 | Q3T · F (P1T 140,2) |
| Acuan tinggi 240 cm | tepi atap turret | puncak palka | H (P1 mentah 233,7; Q3 mentah 239,2) |

Koreksi dari rev2: elevasi laras monumen 7,7° yang terbaca di P1 adalah efek perspektif foto oblik. Q3 ortogonal hanya menunjukkan 3,7°. Akibatnya kotak dudukan rev2 ikut miring, dan di a.3 sudah diganti dengan bentuk dari Q3.

### Tidak diubah
- Hull (glacis 30°/37° S, hidung, transisi atas/bawah) tetap sama.
- Running gear tetap sama: pitch 17,21, drift 0,32 cm, roda/sproket belakang/idler depan.

### Temuan terbuka (keputusan Nanda)
1. **Atap hull.** P1T terbaca 101,6 cm di atas hub. Tepi siluet di Q3 ada di sekitar 113–118, dengan garis tepi pelat di sekitar 100. Kemungkinan selisihnya berasal dari perlengkapan dek mesin atau perspektif. Belum dimodelkan.
2. **Skala bidang roda.** Jika Q3 dipetakan dengan sproket→idler 512 cm (F dari P1), hasilnya:
   - panjang belakang→moncong hanya 619 cm, sedangkan S 662;
   - roda terlihat sekitar 4% lebih renggang relatif terhadap diameternya.
   Ini indikasi jarak roda F bisa kurang sekitar 5%. Belum diubah, karena perubahan ini akan menyentuh posisi roda.
3. **Posisi-x fitur turret.** Q3 dan P1 berbeda 8–20 cm (Q3 lebih ke belakang). Toleransi dinaikkan ke 10.
4. **Bentuk heksagonal.** Heksagon adalah fitur tampak atas. Di profil samping ortogonal, bentuk itu terbaca sebagai trapesium miring plus faset pipi di belakang kubah. Penanda samping yang dipakai: atap rendah dan datar, tonjolan palka, kubah dengan kotak dudukan, dan overhang belakang.
5. **Kubah komandan (hatch+cupola).** Dimensinya masih H dan tertutup tonjolan palka. Butuh sumber.

### Uji identitas
Skrip: `audit/identity.mjs` lalu `audit/identity.py`. Hasil di `out/identity/` (`v3a_identity_compare.png`, `v3a_multires.png`, `identity_iou.json`).

IoU siluet dihitung terhadap referensi Q3T dan terhadap Sherman v2. Ini metrik piksel dengan normalisasi bbox (lebar sama), **bukan** uji pengenalan manusia.

| Model | 900 px ref / Sherman | 240 px | 48 px |
|---|---|---|---|
| T-34 v2 | 0,624 / 0,631 | 0,626 / 0,631 | 0,653 / 0,642 |
| v3a rev1 | 0,849 / 0,693 | 0,849 / 0,699 | 0,857 / 0,691 |
| v3a a.3 | 0,821 / 0,722 | 0,820 / 0,724 | 0,861 / 0,713 |
| glif v3d (natif) | 0,865 / 0,748 | 0,870 / 0,742 | 0,844 / 0,699 |

Catatan: a.3 sedikit lebih rendah dari rev1 terhadap referensi pada 900/240 px. Penyebab utamanya adalah atap hull referensi yang lebih tinggi (temuan 1). Kerah rev1 yang berwarna badan kebetulan mengisi area itu. Jadi ini tidak membuktikan rev1 lebih mirip T-34. Sherman v2 sendiri mendapat 0,716 terhadap referensi.

## Validasi pra-pembekuan a.3 (4 Des 2026)

Keputusan Nanda untuk a.3:
- Atap hull tetap. Jarak roda tetap.
- Kubah komandan ditunda (tidak diisi tanpa sumber).
- Q3 tidak masuk aset produksi.

**Lisensi Q3 (dicek lewat Commons API):** CC BY-SA 3.0, Denis Apel, karya sendiri, 24 Mar 2008. Atribusi wajib, ShareAlike berlaku untuk adaptasi.
- Foto tetap tidak di-commit.
- Siluet `identity/ref_q3` adalah telusuran foto, jadi hanya untuk audit lab, **bukan aset**.

**Keyakinan historis per nilai:** `t34_obr42.confidence.json`, dihasilkan oleh `audit/confidence.py` dengan aturan eksplisit.

| Level | Arti | Contoh |
|---|---|---|
| A | Tertulis (S/M) | panjang hull 592, panjang total 662, sudut glacis, 5 roda r 41,5, lebar 300. Umumnya satu sumber sekunder (ruwiki → Baryatinsky), belum dicek silang antarbuku. |
| B | ≥2 sumber, selisih ≤5% | tinggi 240 (S + Q3 mentah 239,2), tinggi atap/dasar turret, puncak palka, sumbu laras, naik sproket/idler |
| C | 1 foto / estimasi | jarak roda absolut, atap hull, fender, hidung/ekor, posisi-x turret, mantel, kubah, inset |
| D | Asumsi desain | tebal track, gun_overhang (D), acuan tinggi = puncak palka, kubah komandan, lebar turret tampak atas 170 (H-style) |

**Ciri siluet:** `out/identity/identity_features.json` (`audit/identity_features.py`). Diukur dari mask, bukan IoU.

**Uji manusia:** kuis 12 glif (`out/v3d_quiz.png`). Hasil Nanda dicatat di sini setelah dijawab.

## Status Varian A (validasi 4 Des 2026)

Laporan lengkap: `validation/VARIANT_A_DECISION.md`. Data: `validation/quiz_human_submission.json`, `quiz_human_scored.json`, `v3d_quiz_key.json`.

| Representasi | Status (ditetapkan operator Nanda, order Validation V2) |
|---|---|
| Profil samping, 2hatch | APPROVED WITH LIMITATIONS |
| Profil atas | APPROVED WITH LIMITATIONS (glif bergaya saja) |
| Glif 48 px ke registry produksi | NOT APPROVED (uji manusia belum sah, perlu kuis v2) |

Kuis manusia: 12/12 glif, 17/17 item. Status: **tidak terverifikasi buta**, karena kunci sempat tercetak di log sesi dan kuis bias 6/7 "kiri". Klasifier otomatis: 9/12, semua kesalahan di arah meriam tampak atas.

Commit: `f53a207` → `41793ed` → `5c2251a` → `0478ed7` (validasi ini).

### Kuis v2 (selesai, uji internal)
- Lembar soal: `validation/quiz_v2/sheet_A_arah.png` (36 soal arah) dan `sheet_B_identitas.png` (24 soal identitas). Metode: `validation/quiz_v2/METHOD.md`.
- Kunci tersegel di luar repo; hash di `commitment.json` (`0760892`). Jawaban dikomit sebelum kunci dibuka (`5e5c77e`).
- Hasil: `validation/quiz_v2/RESULTS.md`, detail per soal `scored.json`.
- 48 px: arah samping 8/8, hull 16/16, meriam 16/16; identitas T-34 4/4, Sherman 4/4, Panzer IV 0/4 (semua "tidak dikenali"). Semua ambang pra-registrasi lulus.
- 32 px: arah 2/4, 3/8, 3/8; identitas 1/12; T-34 dibaca Panzer IV 3/4. Tidak layak.
- Klasifikasi: uji internal (satu responden, operator yang sudah mengenal aset). Bukan blind test terverifikasi, bukan validasi eksternal.

### Status final Varian A (Nanda, 4 Des 2026)
| Representasi | Status | Batas utama |
|---|---|---|
| Profil samping a.3, 2 palka | APPROVED WITH LIMITATIONS | level C provisional, tanpa kubah, pabrik umum |
| Profil atas | APPROVED WITH LIMITATIONS | bergaya saja, turret 170/dek 190 asumsi |
| Glif 48 px | APPROVED WITH LIMITATIONS | internal/terbatas, minimum 48 px, hanya T-34 vs Sherman terbukti |
| Glif 32 px | NOT APPROVED | tidak masuk registry |

- Panzer IV tidak pernah dikenali (0/8); keterbatasan ini ikut dikutip di setiap pemakaian hasil kuis.
- Registry: entri **staging** di `registry/variant_a.staging.json`, cek `audit/registry_staging_check.py`. Belum digabung ke `production/packs/ww2/assets.json` (renderer v3 belum di-port).
- Detail: `validation/VARIANT_A_DECISION.md` §9.


## Track System Refinement (4 Des 2026, lab saja)
- Kode: `lab/v3/tracks/` (solver sabuk, renderer running gear, salinan bodi v2/a.3 yang dicek identik, spec ber-sumber `specs/*.rg.json`).
- Render/metrik: `lab/v3/audit/tracks_render.mjs`, `lab/v3/audit/tracks_metrics.py`.
- Laporan + contact sheet: `lab/v3/validation/tracks/REPORT.md`.
- Rekomendasi sementara: Panzer IV B, T-34 A, Sherman G2-B. Menunggu review visual; belum ada port/merge.

### Track r2: verifikasi T-34 dan bukti referensi (4 Des 2026, lab saja)
- Penyebab label T-34 tertukar: `tracks_metrics.py` meng-hardcode rekomendasi dan pasangan before/after. Sekarang sumber tunggalnya `RECOMMENDED` di `audit/tracks_render.tsx`, ditulis ke `meta.json` beserta cfg dan sha256 tiap SVG. 42 SVG identik byte dengan versi sebelumnya.
- Review r2: `audit/tracks_review_r2.py` menghasilkan `validation/tracks/r2/` (contact sheet, `render_config.json`, `compare_r1.md` dengan 0/130 angka berbeda).
- Ukur referensi: `audit/tracks_refmeasure_r2.py` + `tracks/specs/refs_r2.json`. Gambar referensi tidak di-commit (berlisensi).
- Ujung sproket/idler sempat salah baca (crop sempit). Dikoreksi setelah markup Nanda, dan bacaan lama disimpan sebagai superseded.
- Laporan: `validation/tracks/r2/REVIEW_R2.md`, `HULL_IMPACT_NOTE.md`. Geometri tidak diubah. r1 dan v2 tetap utuh.

### Track r3: validasi geometri berbasis referensi (4 Des 2026, lab saja)
- Dataset referensi terkoreksi: `r3/specs/refs_r3.json` (varian, jenis gambar, komponen terlihat, izin pakai, skala, bacaan siluet). Gambar referensi tidak di-commit.
- Ukur: `r3/measure_r3.py` (satuan = jarak roda di gambar yang sama, σ Monte Carlo per ref, kelompok varian terpisah), `r3/read_band_r3.py`.
- Render varian: `r3/render_r3.tsx` + `render_r3.mjs` ke `out/tracks_r3/` (spec r2 + override `r3/specs/proposals_r3.json`). Render r2 identik byte.
- Review: `r3/review_r3.py` ke `validation/tracks/r3/` (`REVIEW_R3.md`, `MEASURE_R3.md`, `VARIANTS_R3.md`, before/after, skema, keterbacaan 48/32).
- Kandidat: Panzer IV R3-Hp (keyakinan C, provisional; B tetap rollback), Sherman R3-d (C-rendah), T-34 tetap A. Menunggu keputusan operator; belum ada port/merge.

### Track r4: turret, kubah, selongsong, Schürzen Panzer IV (4 Des 2026, lab saja)
- Ukur siluet: `r4/TURRET_HULL_R4.md`, `r4/profile.py`, `r4/sil.py`, `r4/feat_pz4.py`.
- Spec titik terukur: `r4/specs/pz4_r4.json`. Bodi lab: `r4/body_r4.tsx` (hull v2 tidak diubah, opsi per bagian). Render: `r4/render_r4.tsx` + `.mjs` ke `out/tracks_r4/`.
- Review: `r4/review_r4.py` ke `validation/tracks/r4/` (`REVIEW_R4.md`, before/after, keterbacaan). Baseline identik piksel dengan R3-Hp_B.
- Kandidat: R4-ALL (keyakinan C). Hidung hull dan laras belum diubah. Menunggu koreksi Nanda.

### Track r5: hull atas Sherman (4 Des 2026, lab saja)
- Spec dinormalkan ke panjang hull TM 563,9 cm: `r5/specs/sherman_r5.json` (S2, S3, cek TM 9-731A / 9-759).
- Bodi lab: `r5/body_r5.tsx` (`hull=false` = salinan ShermanLab; turret v2 hanya digeser vertikal). Render: `r5/render_r5.tsx` + `.mjs` ke `out/tracks_r5/`.
- Review: `r5/review_r5.py` ke `validation/tracks/r5/` (`REVIEW_R5.md`, before/after, keterbacaan). Baseline identik piksel dengan R3d_B.
- Kandidat: R5-H (keyakinan C). Panjang hull, laras, dan sudut glacis belum diputuskan. Menunggu koreksi Nanda.

### Track r6: Sherman hull TM, laras pendek, gear digeser (4 Des 2026, lab saja)
- Keputusan Nanda: hull dipendekkan ke 563,9 cm, laras dipendekkan, glacis ikut gambar. Spec: `r6/specs/sherman_r6.json`.
- Bodi lab: `r6/body_r6.tsx`. Render: `r6/render_r6.tsx` + `.mjs` ke `out/tracks_r6/`. Baseline identik piksel dengan R5_H.
- Review: `r6/review_r6.py` ke `validation/tracks/r6/` (`REVIEW_R6.md`, before/after, keterbacaan).
- Kandidat: R6-SGX (gear R3-d digeser maju 25 cm, jarak roda sama). Keyakinan C. Menunggu koreksi Nanda.

### Fleet lab: 18 kendaraan dari ref Nanda (4–5 Des 2026, lab saja)
- Pipeline `fleet/` (masks → measure → geom → render → review → watchdog). Jalan: `bash lab/v3/fleet/run_all.sh SCR`.
- Dimensi bersumber di `fleet/dims.json`, parameter gear di `fleet/gear.json`, spec per kendaraan di `fleet/specs/`.
- Render ke `out/fleet/` (tidak di-commit). Review + status watchdog di `validation/fleet/` (`REVIEW_FLEET.md`, `STATUS.md`, lembar render).
- Ref, mask, overlay tetap di scratch. Keyakinan C. Menunggu koreksi Nanda.
