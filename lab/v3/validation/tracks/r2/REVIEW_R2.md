# Track Refinement: tindak lanjut review r2 (4 Des 2026)

Status: **lab saja.** Tidak ada perubahan di `production/`, `src/`, registry produksi, atau aset lama. Tidak ada port/merge. v2 tetap rollback.
Hasil r1 (`validation/tracks/*.png`, `metrics.json`, `REPORT.md`) **tidak ditimpa**; semua keluaran r2 ada di folder ini.
Geometri tidak diubah: 42/42 SVG render byte-identik sebelum dan sesudah perubahan konfigurasi (dicek sha256).

| Kandidat (keputusan Nanda) | Status |
|---|---|
| Panzer IV B | provisional lab candidate |
| Sherman G2-B | provisional lab candidate |
| T-34 A | provisional, menunggu verifikasi visual |

---

## 1. Ketidaksesuaian T-34 (REPORT.md = A, overview = B)

**Penyebab (dicek di kode, bukan dari label):**
- `audit/tracks_metrics.py` (r1) baris 67 dan 107 meng-hardcode `REC = {..., "t34": "B"}` dan `pairs = [..., ("t34", "a3", "B")]`. Keduanya ditulis sebelum keputusan akhir.
- Gambar overview r1 **benar-benar merender varian B**, jadi label "REKOMENDASI" di gambar sesuai dengan isinya. Yang salah adalah status rekomendasinya. REPORT.md memilih A belakangan, dan skrip tidak ikut diperbarui.
- Akibat ikutan: set IoU lintas tank yang di REPORT §4 disebut "kombinasi rekomendasi" sebenarnya tidak pernah dihitung. r1 hanya menghitung alt_A/B/C.

**Perbaikan:**
- `audit/tracks_render.tsx` sekarang memegang **satu sumber kebenaran**: `RECOMMENDED = { panzer4: "B", sherman: "G2B", t34: "A" }`.
- Nilai itu ditulis ke `meta.json`, bersama `cfg` per varian (adapter gear + mode LOD), flag `recommended`, dan sha256 tiap SVG.
- `audit/tracks_review_r2.py` membaca label dan rekomendasi dari meta. Skrip akan gagal (`assert`) kalau baris rekomendasi di contact sheet tidak sama dengan config.

**Bukti identitas varian:** `render_config.json`. Tiap tile contact sheet r2 mencetak `gear=…`, `lod=…`, dan sha256 SVG 48/32 px yang benar-benar dirasterisasi.

| T-34 | gear | LOD | sha256 SVG 48 px | Peran r2 |
|---|---|---|---|---|
| a3 | bodi asli | – | 5ce451c0bb… | SEBELUM |
| **A** | t34Gear(a3 geo) | A | 3daaec1003… | **REKOMENDASI** |
| B | t34Gear(a3 geo) | B | d6bc1614d6… | pembanding |
| C | t34Gear(a3 geo) | C | 6d3c7cc56f… | pembanding |

**Perbandingan angka dengan REPORT.md** (`compare_r1.md`):
- 130 angka metrik per varian (48/32 px) dicek ulang dan **0 berbeda**.
- IoU lintas tank set rekomendasi yang sebenarnya (T-34 A): **0,733 / 0,731** (48/32 px). REPORT §4 hanya menyebut "di antara A dan B" (0,689–0,742). Klaim itu benar, tapi angkanya baru sekarang dihitung.

## 2. Status evidence (TIDAK ada level yang dinaikkan)

Referensi r2 semuanya **level C**: ilustrasi, render model, atau foto tanpa keterangan varian. Karena itu tidak ada parameter yang naik ke A.
Kolom "r2" hanya menyatakan apakah nilai aset **berada di dalam rentang min–maks referensi r2** ("dalam") atau di luar ("BERTENTANGAN"). Detail angka: `ref_measure.md`.

> **Koreksi (markup Nanda, 4 Des 2026):** bacaan pertama sproket/idler memakai crop terlalu sempit. Pusat terbaca terlalu rendah, dan di P3 idler meleset 9 px horizontal, 10 px vertikal. Akibatnya draft awal menyimpulkan "idler lab terlalu tinggi" dan "tinggi sproket sesuai". Kalau diikuti, kesimpulan itu akan **meratakan** track, padahal kemiringan run depan/belakang adalah ciri khasnya. Semua ujung dibaca ulang dari crop lebar 4×. Bacaan lama disimpan sebagai `*_read1_superseded` di `refs_r2.json`. Tabel di bawah memakai bacaan ulang.

Ditambah besaran baru **kemiringan run bawah** (derajat; garis singgung bawah roda ujung ke sproket/idler), yaitu ukuran langsung "track miring".

### Panzer IV (lab G2). Ref utama P1/P3; P4 (miniatur) tidak andal untuk r dan sudut
| Parameter | Lab | Level | r2 (rentang ref) |
|---|---|---|---|
| Jarak roda seragam (bukan berpasangan) | ya | C | dalam (P1/P3/P4 CV ≤ 0,012; P2 rasio celah ganjil/genap 1,02 vs ~0,5 kalau berpasangan) |
| Jarak roda p / D/p | 52 cm / 0,904 | C | dalam (50,2–52,4 / 0,897–0,936) |
| **Kemiringan run bawah DEPAN** | 23,8° | turunan | **lebih landai 2–3,5°** (P1/P3 26,1–27,3°). v2: 0,4° = datar |
| **Kemiringan run bawah BELAKANG** | 23,1° | turunan | **lebih curam 5–6°** (P1/P3 17,3–17,8°). v2: 0° = datar |
| Sproket di depan R1 | 55,6 cm | C | **BERTENTANGAN**: ref 61–64,5 cm (lab 6–9 cm terlalu mundur) |
| Sproket hub di atas hub roda | 36 cm | C | **BERTENTANGAN**: ref 40–43,5 cm (lab 4–7,5 cm terlalu rendah) |
| Sproket r ujung gigi | 34 cm | C | dalam (P1/P3 32,9–34,2) |
| Idler di belakang R8 | 65,3 cm | C | di luar: ref 67–72 cm (lab 2–7 cm terlalu dekat) |
| Idler hub di atas hub roda | 36 cm | C | P1/P3 31,6–33,7 cm: lab +2–4 cm, dalam ketidakpastian (σ ±3 cm). P4 19,8 cm = pencilan. **Kesimpulan draft "idler terlalu tinggi" DICABUT** |
| Idler r | 31 cm | C | dalam/batas (P1/P3 31,7–34,2) |
| Puncak run atas di atas hub | 77,5 cm | C | dalam σ (hanya P1: 74) |
| Posisi roller balik, jari-jari idler | – | C | n/a (tertutup Schürzen / tidak diukur) |
| Jangkar fender = ujung hull v2, tebal track, kendur, braket bogie, cleat | – | D | n/a (tetap D) |

### Sherman (lab G2, skala P dari sabuk primer)
| Parameter | Lab | Level | r2 (rentang ref) |
|---|---|---|---|
| Jarak dalam bogie d/P | 0,60 | C | **BERTENTANGAN lemah**: ref 0,555–0,572 (lab +5–8 %); v2 0,43 jauh lebih buruk |
| Kemiringan run bawah depan / belakang | 43,3° / 36,6° | turunan | dalam (26–47° / 19–41°; sebaran antar-ilustrator besar). v2: 0,9° / 1,3° = datar |
| Sproket di depan roda 1 | 46,5 cm (0,319 P) | C | **BERTENTANGAN**: ref 53–56 cm (lab 6,5–9 cm terlalu mundur) |
| Sproket hub di atas hub roda | 46,6 cm (0,32 P) | C | dalam (S1 Firefly 26, S2 59; sebaran sangat besar) |
| Idler di belakang roda 6 | 62,6 cm (0,43 P) | C | dalam, batas bawah (62–78) |
| Idler hub di atas hub roda | 45,2 cm (0,31 P) | C | dalam (30–56) |
| Puncak run atas di atas hub | 82,2 cm | C | dalam (55–93) |
| r roda 28 cm | – | D (v2) | D/P 0,384 di batas atas ref (0,28–0,38). Hub di atas tanah 33 vs ref 27–29 **mengarah** ke r lebih kecil, belum bersumber |
| r sproket/idler/roller, jarak idler ke ujung hull | – | D | n/a |
| Pitch 6 in, 79 blok, sabuk 1204 cm | – | A (primer) | tidak berubah |

### T-34 (posisi a.3, tidak diubah)
| Parameter | a.3 | Level | r2 (rentang ref) |
|---|---|---|---|
| Jarak roda depan→belakang | 92/99/87/87 cm | lab a.3 | dalam. Pola dua celah depan lebih lebar terlihat di ketiga ref (rata-rata 98/102/88/88) |
| Kemiringan run bawah depan / belakang | 18,9° / 21,7° | turunan | dalam (15–32°) / sedikit di atas (14–21°) |
| Idler (depan) di depan roda 1 / tinggi / r | 77 / 11 / 27 cm | lab a.3 | dalam (72–89) / dalam (T1/T2 11–15; T3 29 pencilan) / dalam (24–28,5) |
| Sproket (belakang) di belakang roda 5 / r | 70 / 30,5 cm | lab a.3 | batas bawah (70–81) / dalam (26–33) |
| Sproket hub di atas hub roda | 16 cm | lab a.3 | di atas: ref 10,5–13,5 cm (a.3 2,5–5,5 cm lebih tinggi; ≤2σ) |
| Hub di atas tanah | 49,5 cm | lab a.3 | dalam (41–54) |
| Puncak run atas di atas hub | 49,5 cm | lab a.3 | **di luar** ref 41–47 (2–8 cm lebih tinggi) |
| Pitch link 17,27 cm | turunan | C | tidak bisa diuji (tidak ada sumber pitch) |

**T-34 tetap provisional.** Satu-satunya foto (T1) memperlihatkan turret cor bergaya 1941/42, bukan turret heksagonal aset. T2 dan T3 adalah ilustrasi.

## 3. Pengukuran referensi (ringkas; tabel lengkap `ref_measure.md`, data `../../tracks/specs/refs_r2.json`)

**Metode:**
- Pusat roda: NCC + simetri kiri-kanan, σ ≈ 1 px.
- D roda: overlay lingkaran yang dicek visual, σ 1,5–3 px.
- Sproket/idler/tanah/run atas: dibaca manual dari crop bergrid 4×.
- Pusat simetri-putar otomatis juga dicoba, tapi skornya < 0,5 di hampir semua kasus, jadi tidak dipakai.
- Bacaan pertama ujung sproket/idler salah (crop sempit) dan dikoreksi setelah markup Nanda. σ ujung sekarang ±4 px.

**Normalisasi:**
- Panzer IV: D 47 cm (tersier).
- T-34: D 83 cm (tersier).
- Sherman: P = 145,65 cm, yaitu skala model G2 dari sabuk primer. Ini **bukan** ukuran independen.

| Ref | Tank | Jenis | Asal (watermark) | Varian vs aset | Dipakai untuk |
|---|---|---|---|---|---|
| T1 | T-34 | foto cut-out | alamy 2JA86NM | turret beda (cor 1941/42) | semua besaran, bobot tertinggi T-34 |
| T2 | T-34 | ilustrasi vektor | shutterstock 1149176045 | keluarga 1942/43 | semua |
| T3 | T-34 | ilustrasi | – | keluarga 1942/43 | semua; hub/tanah meragukan (NCC min 0,29) |
| S1 | Sherman | ilustrasi | shutterstock 27739834 | **Firefly** (hull beda) | running gear saja |
| S2 | Sherman | ilustrasi | shutterstock 27739831 | M4 75 mm VVSS | semua |
| S3 | Sherman | ilustrasi | – (U.S.A. 3033434) | M4 75 mm VVSS | tanpa sproket (terpotong) |
| P1 | Panzer IV | ilustrasi | – | **Ausf. F2/G**, bukan H | suspensi |
| P2 | Panzer IV | foto arsip miring | World War Photos | H/J | uji pola jarak saja |
| P3 | Panzer IV | ilustrasi | © 2013 Tanks Encyclopedia | Ausf. H | semua |
| P4 | Panzer IV | render miniatur | – | H/J | suspensi; tanah n/a |

Prioritas sumber menurut addendum: belum ada manual teknis atau gambar dimensi resmi (prioritas 1). Belum ada foto museum dengan varian teridentifikasi (prioritas 2). P2 dan T1 masuk prioritas 3–4, sisanya prioritas 4.
Lisensi: semua gambar stok/berhak cipta. **Gambar tidak di-commit**, hanya angka. Versi beranotasi dikirim langsung ke Nanda dari scratchpad.

## 4. Evaluasi terpisah per aturan keputusan (bukan skor keterbacaan saja)

| Sumbu | Panzer IV B | Sherman G2-B | T-34 A |
|---|---|---|---|
| Geometri historis (vs r2, level C) | Tata letak seragam didukung 4 ref (v2 berpasangan dan datar dibantah semua). Track sudah miring (23,8°/23,1° vs v2 0,4°/0°). Selisih terbuka: sproket 6–9 cm kurang maju dan 4–7,5 cm terlalu rendah (run depan 2–3,5° lebih landai); idler 2–7 cm terlalu dekat (run belakang 5–6° lebih curam) | Lebih dekat ke ref daripada v2 di semua besaran yang diuji; kemiringan dalam rentang. Selisih terbuka: sproket 6,5–9 cm kurang maju; d/P sedikit besar | Posisi a.3 dalam rentang ref kecuali tinggi sproket (+2,5–5,5 cm) dan run atas (+2–8 cm) |
| Kewajaran mekanis | Sabuk 1192 cm vs 99 × 12 = 1188 (+0,4 %) | Sabuk = 79 × 6 in (dibangun); sproket/idler tidak lagi 3 cm di atas tanah | Run atas bertumpu di 4 roda (r1). Panjang link turunan, tidak teruji |
| Identitas siluet | IoU vs v2 0,852 (48 px). Lintas tank set rekomendasi 0,733 | IoU vs v2 0,865 | IoU vs a.3 0,998 |
| Keterbacaan | 48 px cakram 7/8; 32 px gagal | 48 dan 32 px cakram 6/6 | 48 px 5/5; 32 px 3/5 (sama dengan a.3) |

**Kesimpulan:**
- Rekomendasi kandidat tidak berubah. Selisih yang ditemukan dicatat sebagai **item terbuka**, tidak diperbaiki, karena geometri yang sudah disetujui tidak boleh diubah di r2.
- Koreksi posisi sproket/idler butuh keputusan Nanda dan sebaiknya menunggu sumber prioritas 1–2. Kalau nanti dikoreksi, arah yang ditunjukkan referensi untuk Panzer IV adalah sproket **lebih maju dan lebih tinggi** (run depan lebih curam), bukan lebih datar.
- Bukti yang ada sekarang (ilustrasi, σ ujung ±5–7 cm, ilustrator berbeda-beda, dan bacaan pertama terbukti bisa meleset) **belum cukup** untuk mengklaim posisi mana yang historis benar.

## 5. Keterbatasan

- Tidak ada validasi historis final. Semua referensi provisional.
- Ilustrasi dan render bisa menyederhanakan proporsi. Sebaran antar-ilustrator (mis. sproket Sherman 23–43 cm) lebih besar dari galat ukur.
- Gambar beresolusi rendah (lebar 450–590 px; D roda 28–83 px). Ujung sproket/idler σ ±5,5 px ≈ ±7–9 cm.
- Sherman tidak punya skala independen (D roda tak bersumber), jadi angka cm-nya bergantung pada skala G2. Rasio (d/P, D/P) independen dari skala.
- Foto P2 terlalu miring untuk ukuran metrik. URL asli semua referensi `n/a` (diberikan lewat unggahan).
- Pencarian referensi web tambahan **tidak dilakukan** di r2. Run sebelumnya terkena blokir Wikimedia 400/429, dan Nanda menyediakan referensi di sesi ini.

## 6. Isu hull/turret

Lihat `HULL_IMPACT_NOTE.md`. H1–H3 tidak diubah.

## 7. Berkas r2

| Berkas | Isi | Commit |
|---|---|---|
| `render_config.json` | identitas varian + sha256 | ya |
| `metrics_r2.json`, `compare_r1.md` | metrik ulang + selisih dengan r1 | ya |
| `panzer4_contact_r2.png`, `sherman_contact_r2.png`, `t34_contact_r2.png`, `overview_r2.png` | contact sheet terkoreksi (48/32 px) | ya |
| `ref_measure.json`, `ref_measure.md` | tabel ukur referensi vs v2 vs lab | ya |
| `*_schematic_r2.png` | skema lingkaran ref/v2/lab tanpa gambar referensi | ya |
| referensi asli + beranotasi, `*_compare.png`, `*_ends.png` | berisi gambar berlisensi | **tidak** (scratchpad, dikirim langsung) |

Render ulang:
```
node lab/v3/audit/tracks_render.mjs
python3 lab/v3/audit/tracks_review_r2.py
python3 lab/v3/audit/tracks_refmeasure_r2.py [scratch_dir]
```
