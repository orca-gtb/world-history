# STAGING REVIEW — T-34 obr. 1942 Varian A

Tanggal: 4 Des 2026. Ruang lingkup: review **read-only** atas `lab/v3/registry/variant_a.staging.json` (commit `42846f3`).
Tidak ada port ke produksi, tidak ada merge registry, tidak ada perubahan aset. File staging **tidak diubah** selama review; koreksi di bawah berupa **usulan**.

Lampiran di folder ini: `evidence_audit.csv` (64 parameter), `PANZER_IV_V2_AUDIT.md`, `pz4_v2_silhouettes.png`, `pz4_v2_color.png`, `pz4_v2_metrics.json`.

## 1. Isi lengkap entri staging

### 1.1 `t34_obr42_side`
```json
{
 "id": "t34_obr42_side",
 "name": "T-34/76 obr. 1942 — profil samping (Varian A, a.3, atap 2 palka)",
 "kind": "vehicle",
 "faction": "soviet",
 "designation": "T-34/76 obr. 1942, pabrik umum, atap turret 2 palka, tanpa kubah",
 "renderer": "ww2.vehicle_v3_side",
 "renderer_props": {
  "spec": "t34_obr42.spec.json",
  "roof": "2hatch"
 },
 "size_cm": {
  "length": 662,
  "hull_length": 592,
  "length_note": "dari spec a.3 (overall_length, hull_length); tingkat keyakinan di confidence.json"
 },
 "components": [
  "hull",
  "turret (P1T)",
  "mantlet group (Q3T)",
  "main gun",
  "road wheels (5)",
  "sprocket",
  "idler",
  "tracks",
  "2 roof hatches (rounded)"
 ],
 "profiles": [
  "static"
 ],
 "version": "3.0.0-a.3",
 "status": "staged",
 "approval": {
  "status": "APPROVED WITH LIMITATIONS",
  "by": "Nanda",
  "date": "2026-12-04"
 },
 "provenance": {
  "method": "procedural-svg (spec-driven solver)",
  "source": "lab/v3/vehicles/packs/ww2/t34_obr42.ts + lab/v3/vehicles/core/solve-side.ts + render-side.tsx",
  "spec": "lab/v3/vehicles/packs/ww2/t34_obr42.spec.json (spec_version a.3; riwayat was_rev1/was_rev2 per nilai)",
  "references": [
   "spec sources R*/P1T/Q3T (lihat spec.sources)",
   "refs/p1_identity_trace.json",
   "refs/q3_outline_trace.json (angka ukur saja)"
  ],
  "audit_trail": [
   "f53a207 batch 2",
   "41793ed revisi identitas a.3",
   "5c2251a lisensi Q3 + confidence",
   "0478ed7 kuis v1",
   "0760892/5e5c77e/52a4435 kuis v2"
  ]
 },
 "license": {
  "status": "owned",
  "note": "digambar dengan kode; tanpa foto pihak ketiga di aset. Atribusi Q3 (Denis Apel, CC BY-SA 3.0) dicatat bila angka ukurnya dikutip."
 },
 "need": "Profil samping T-34 yang terbaca sebagai T-34 (bukan Sherman) untuk adegan sinematik/diagram episode Front Timur.",
 "evidence": [
  "Operator menilai v3a rev1 'terlihat seperti Sherman' (revisi identitas, commit 41793ed).",
  "Ciri siluet a.3 vs Sherman v2: rasio tinggi/panjang 0,404 vs 0,442; puncak turret x 0,596 vs 0,444 (out/identity/identity_features.json).",
  "Episode wh-001 (Minsk) menyebut penjepit tank Soviet (INTAKE_QG0 H5); QG0 belum disetujui, jadi pemakaian nyata belum ada."
 ],
 "confidence": {
  "file": "lab/v3/vehicles/packs/ww2/t34_obr42.confidence.json",
  "counts": {
   "A": 18,
   "B": 7,
   "C": 29,
   "D": 10
  },
  "rule": "level C/D wajib tetap berlabel provisional/asumsi"
 },
 "limitations": [
  "Mewakili T-34 obr. 1942 pabrik umum, bukan semua varian/pabrik/batch.",
  "29 nilai level C tetap provisional.",
  "Tanpa kubah komandan.",
  "Tidak untuk klaim dimensi presisi."
 ],
 "kpi": [
  {
   "metric": "dipakai di episode yang lolos QG5",
   "baseline": 0,
   "target": ">= 1",
   "measured": "n/a"
  },
  {
   "metric": "temuan QA 'salah identitas tank' per episode",
   "baseline": "n/a",
   "target": 0,
   "measured": "n/a"
  },
  {
   "metric": "waktu menempatkan aset di scene (menit)",
   "baseline": "n/a",
   "target": "diukur di pemakaian pertama",
   "measured": "n/a"
  }
 ]
}
```

### 1.2 `t34_obr42_top_glyph`
```json
{
 "id": "t34_obr42_top_glyph",
 "name": "T-34/76 obr. 1942 — glif tampak atas (bergaya)",
 "kind": "glyph",
 "faction": "soviet",
 "designation": "glif bergaya tampak atas, hull + arah meriam independen",
 "renderer": "ww2.glyph_v3_top",
 "renderer_props": {
  "style": "t34_obr42.glyph-style.json"
 },
 "components": [
  "hull",
  "tracks (ujung terlihat)",
  "turret heksagonal",
  "barrel (yaw independen)",
  "rear deck panel"
 ],
 "profiles": [
  "static"
 ],
 "version": "3.0.0-v3d",
 "status": "staged",
 "approval": {
  "status": "APPROVED WITH LIMITATIONS",
  "by": "Nanda",
  "date": "2026-12-04",
  "scope": "representasi bergaya saja"
 },
 "size_px": {
  "min": 48
 },
 "provenance": {
  "method": "procedural-svg glyph",
  "source": "lab/v3/vehicles/core/glyph.tsx (GlyphTop)",
  "style": "lab/v3/vehicles/packs/ww2/t34_obr42.glyph-style.json (kind H-style)",
  "audit_trail": [
   "f53a207 varian D",
   "0478ed7 kuis v1",
   "52a4435 kuis v2"
  ]
 },
 "license": {
  "status": "owned",
  "note": "digambar dengan kode"
 },
 "need": "Menunjukkan arah gerak hull dan arah meriam unit T-34 di peta.",
 "evidence": [
  "Kuis v2 @48 (uji internal): hull 16/16, meriam 16/16.",
  "Kuis v1: klasifier otomatis gagal di arah meriam saat yaw != 0 (keterbatasan alat, bukan glif)."
 ],
 "confidence": {
  "level": "D (asumsi desain)",
  "detail": "lebar turret 170 cm dan dek mesin 190 cm = H-style, belum bersumber"
 },
 "limitations": [
  "Glif bergaya saja; bukan referensi dimensi.",
  "Lebar turret 170 cm dan dek 190 cm berlabel asumsi.",
  "Tidak untuk adegan yang membandingkan ukuran historis.",
  "Ukuran minimum 48 px."
 ],
 "kpi": [
  {
   "metric": "akurasi arah hull/meriam @48 (kuis)",
   "baseline": "16/16, 16/16 (internal, 1 responden)",
   "target": "pertahankan >= 14/16 dan >= 13/16 pada uji berikutnya",
   "measured": "16/16, 16/16"
  },
  {
   "metric": "dipakai di peta episode yang lolos QG5",
   "baseline": 0,
   "target": ">= 1",
   "measured": "n/a"
  }
 ]
}
```

### 1.3 `t34_obr42_glyph48`
```json
{
 "id": "t34_obr42_glyph48",
 "name": "T-34/76 obr. 1942 — glif peta 48 px (samping + atas)",
 "kind": "glyph",
 "faction": "soviet",
 "designation": "glif kecil, digambar natif per ukuran",
 "renderer": "ww2.glyph_v3",
 "renderer_props": {
  "style": "t34_obr42.glyph-style.json",
  "views": [
   "side",
   "top"
  ]
 },
 "components": [
  "siluet samping (GlyphSide)",
  "tampak atas (GlyphTop)"
 ],
 "profiles": [
  "static"
 ],
 "version": "3.0.0-v3d",
 "status": "staged",
 "approval": {
  "status": "APPROVED WITH LIMITATIONS",
  "by": "Nanda",
  "date": "2026-12-04",
  "scope": "penggunaan internal/terbatas"
 },
 "size_px": {
  "min": 48,
  "rule": "render di bawah 48 px DILARANG; 32 px NOT APPROVED"
 },
 "provenance": {
  "method": "procedural-svg glyph, natif per ukuran (bukan model penuh diperkecil)",
  "source": "lab/v3/vehicles/core/glyph.tsx",
  "audit_trail": [
   "f53a207",
   "0478ed7 kuis v1 (tidak terverifikasi buta)",
   "0760892/5e5c77e/52a4435 kuis v2"
  ]
 },
 "license": {
  "status": "owned",
  "note": "digambar dengan kode"
 },
 "need": "Penanda unit T-34 di peta yang arah dan jenisnya terbaca di ukuran kecil.",
 "evidence": [
  "Kuis v2 @48 (uji internal, 1 responden yang sudah mengenal aset): samping 8/8, hull 16/16, meriam 16/16, T-34 4/4, Sherman 4/4, T-34 tertukar 0.",
  "Panzer IV @48: 0/4 (semua 'tidak dikenali').",
  "Kuis v2 @32: gagal (identitas 1/12; T-34 dibaca Panzer IV 3/4) -> dasar batas minimum 48 px."
 ],
 "confidence": {
  "level": "uji internal",
  "detail": "n=1 responden, 4 soal identitas per jenis; IK 95% untuk 4/4 = 40–100%, 16/16 = 79–100%"
 },
 "limitations": [
  "Ukuran minimum 48 px; 32 px dan lebih kecil tidak boleh dipakai.",
  "Penggunaan internal/terbatas; tidak ada klaim terbaca oleh penonton umum.",
  "Diuji oleh satu responden yang sudah mengenal aset; bukan validasi eksternal.",
  "Pembeda jenis hanya terbukti T-34 vs Sherman v2; Panzer IV tidak pernah dikenali (0/8).",
  "Pengecoh adalah model v2 yang belum diaudit."
 ],
 "kpi": [
  {
   "metric": "akurasi arah @48 (samping/hull/meriam)",
   "baseline": "8/8, 16/16, 16/16 (internal)",
   "target": ">= 7/8, >= 14/16, >= 13/16",
   "measured": "8/8, 16/16, 16/16"
  },
  {
   "metric": "identitas T-34 @48, salah tukar",
   "baseline": "4/4, 0",
   "target": "4/4, 0",
   "measured": "4/4, 0"
  },
  {
   "metric": "pemakaian di bawah 48 px",
   "baseline": 0,
   "target": 0,
   "measured": 0
  },
  {
   "metric": "dipakai di peta episode yang lolos QG5",
   "baseline": 0,
   "target": ">= 1",
   "measured": "n/a"
  }
 ]
}
```

Bagian `_meta` file staging (status merge, penghalang, daftar yang dikecualikan) tidak berubah dari `42846f3`.

### 1.4 Temuan atas isi entri (usulan koreksi, belum diterapkan)

| # | Entri | Field | Temuan | Usulan |
|---|---|---|---|---|
| F1 | side | `confidence.counts` | Ditulis A 18, B 7, C 29, D 10 (= 64). Angka itu ikut menghitung 3 nilai `glyph_top.*` (D) yang bukan milik profil samping. Untuk 61 nilai spec: **A 18, B 7, C 29, D 7**. | Perbaiki ke D 7, atau tulis "64 nilai termasuk 3 glif". |
| F2 | side | `confidence` | Level A di sini berarti "ada sumber tertulis", bukan "terverifikasi". 14 dari 18 nilai A berasal dari satu sumber (R3 = ru.wikipedia → Baryatinsky), dan dari kolom **obr. 1943**, bukan obr. 1942. | Tambah catatan ini di `confidence` dan `limitations`. Level tidak dinaikkan atau diturunkan. |
| F3 | side | `confidence` | 7 nilai B dan 11 nilai C dicek silang P1 vs Q3. P1 dan Q3 adalah **tank monumen yang sama** (nomor 300 di Berlin). Itu dua foto, satu objek fisik. | Catat "B = 2 foto, 1 objek" di definisi level. |
| F4 | side | `evidence[2]` | Kebutuhan dari episode Minsk (wh-001) masih spekulatif: QG0 belum disetujui. | Pertahankan kalimatnya, tambahkan "need belum terbukti oleh pemakaian". |
| F5 | glyph48 | `evidence[0]` | Kuis v2 bagian B punya **perancu gaya**: siluet T-34 dari glif (track padat), Sherman dan Panzer IV dari model v2 (celah roda terlihat). Identitas T-34 4/4 @48 mungkin terbantu petunjuk gaya, bukan bentuk. Lihat PANZER_IV_V2_AUDIT.md §5.5. | Tambah limitation: "identitas diuji dengan pengecoh bergaya berbeda; bukti identitas lemah". |
| F6 | glyph48 | `kpi[2]` | "pemakaian di bawah 48 px: measured 0" tidak bisa diukur. Belum ada mekanisme yang mencatat ukuran render. | Ganti `measured` jadi `n/a` sampai ada pemeriksaan di engine. |
| F7 | glyph48 | `approval.scope` | "penggunaan internal/terbatas" belum didefinisikan. Apakah video yang tayang di YouTube termasuk? | Butuh keputusan operator (lihat §6). |
| F8 | top_glyph vs glyph48 | seluruh entri | Keduanya mencakup GlyphTop ≥ 48 px. Ada tumpang tindih; aturan bisa berbeda di dua tempat. | Pilih: gabung, atau tegaskan top_glyph = ukuran > 48 px untuk diagram. |
| F9 | semua | `renderer` | `ww2.vehicle_v3_side`, `ww2.glyph_v3_top`, `ww2.glyph_v3` belum ada di `production/packs/ww2/components/index.tsx` (hanya `ww2.vehicle`). | Penghalang merge yang sudah tercatat; tidak ada perubahan. |
| F10 | glyph48 | `size_px.min` | 48 px di komposisi 1920 × 1080 ≠ 48 px di layar penonton. Video 1080p yang ditonton di 360p mengecilkan glif jadi ±16 px, wilayah yang gagal di kuis. | Tambah limitation soal resolusi tonton; pertimbangkan minimum lebih besar untuk Shorts/mobile. Keputusan operator. |

## 2. Enforceability tiap limitation

Dasar (kode produksi dibaca, tidak diubah):
- `production/engine/registry.py`: hanya mengecek kolom wajib (`ASSET_REQUIRED`) dan nilai `license.status`. Kolom lain (`status`, `size_px`, `need`, `limitations`, `kpi`, `approval`) **lolos tanpa dibaca**.
- `production/engine/scenes.py:35`: lisensi di luar owned/public-domain/cc0/licensed **diblokir** di render final.
- `scenes.py:39`: profil gerak yang tidak terdaftar di aset **ditolak**.
- `scenes.py:41-42`: `scale` (px per cm) wajib > 0, **tanpa batas minimum**.
- `scenes.py:50`: `renderer_props` diambil dari aset; scene **tidak bisa** menimpanya.
- `scenes.py:11`: mode scene `map/cinematic/card/diagram/evidence` ada, tapi tidak ada aturan aset per mode.
- `packs.py`: `limitations` wajib di tingkat **pack**, tidak di tingkat aset. Tidak ada cek periode/tahun per aset.

Kolom "Sekarang" = keadaan hari ini. "Bisa ditegakkan di" = lapisan yang secara teknis bisa (bila disetujui nanti).

| Entri | Limitation | Sekarang | Bisa ditegakkan di | Risiko kalau tidak ditegakkan |
|---|---|---|---|---|
| side | Mewakili obr. 1942 pabrik umum, bukan semua varian/batch | dokumentasi saja | sebagian: scene/episode loader (cek tahun scene vs periode aset) — belum ada kolom periode per aset | Dipakai sebagai "T-34" generik di adegan 1944–45 (era T-34-85) atau diklaim pabrik tertentu → anakronisme di video |
| side | 29 nilai level C provisional | dokumentasi saja | registry (flag `provisional`) + scene loader (blok/peringatan di mode `diagram`/`evidence`) | Angka C dipakai di grafik perbandingan ukuran seolah fakta |
| side | Tanpa kubah komandan | **tertegakkan sebagian**: `renderer_props.roof = "2hatch"` dikunci di aset (scene tidak bisa menimpa) | renderer (port nanti tidak boleh membuka opsi `hatch+cupola`) | Kode lab masih mendukung `hatch+cupola`. Kalau port mengekspos opsi itu, kubah tanpa sumber bisa muncul |
| side | Tidak untuk klaim dimensi presisi | dokumentasi saja | scene loader (blok di mode `diagram`/`evidence`) | Narasi/teks layar memakai siluet sebagai bukti ukuran |
| top_glyph | Bergaya saja, bukan referensi dimensi | dokumentasi saja | scene loader (blok di mode `diagram`/`evidence`) | Dipakai untuk membandingkan ukuran dengan tank lain |
| top_glyph | Turret 170 / dek 190 = asumsi | dokumentasi (berlabel `H-style` di glyph-style.json) | registry (tolak bila tidak ada label) | Label hilang saat port → asumsi terbaca sebagai fakta |
| top_glyph | Tidak untuk perbandingan dimensi historis | dokumentasi saja | sama dengan baris di atas | sama |
| top_glyph | Minimum 48 px | dokumentasi saja (`size_px.min` tidak dibaca engine) | scene loader: lebar layar = panjang (cm) × `scale` ≥ 48 → `scale` ≥ 0,0725 px/cm untuk 662 cm; renderer bisa menolak juga | Dipakai di bawah 48 px → arah meriam salah baca (kuis @32: meriam 3/8, termasuk salah 180°) |
| glyph48 | Minimum 48 px; 32 px dilarang | dokumentasi saja | scene loader (seperti di atas) + renderer (clamp/tolak) | Paling berbahaya: T-34 dibaca Panzer IV 3/4 di 32 px. Juga lihat F10 (resolusi tonton) yang tidak bisa ditegakkan engine sama sekali |
| glyph48 | Penggunaan internal/terbatas | dokumentasi saja, **belum terdefinisi** | episode/QG5 (checklist publish) setelah didefinisikan | Glif tayang di video publik dengan klaim keterbacaan yang tidak didukung uji |
| glyph48 | Diuji 1 responden yang mengenal aset; bukan validasi eksternal | dokumentasi saja | tidak bisa oleh kode; hanya oleh cara mengutip hasil | Hasil kuis dikutip sebagai "terbukti terbaca" |
| glyph48 | Pembeda hanya T-34 vs Sherman v2; Panzer IV 0/8 | dokumentasi saja | scene loader bisa memperingatkan bila glif T-34 dan Panzer IV muncul di scene yang sama tanpa label | Peta Front Timur dengan T-34 vs Panzer IV tanpa label → penonton salah baca kubu |
| glyph48 | Pengecoh model v2 belum diaudit | dokumentasi saja | tidak bisa oleh kode | Bukti identitas dinilai lebih kuat dari sebenarnya (lihat F5) |
| _meta | Glif 32 px tidak masuk registry | **tertegakkan** oleh ketiadaan entri + `registry_staging_check.py` menolak id yang mengandung "32" | — | Rendah, selama aturan minimum di atas juga ditegakkan (tanpa itu, glyph48 bisa dirender di 32 px) |
| _meta | Foto Q3 tidak masuk aset produksi | **tertegakkan secara praktis**: foto tidak di-commit; hanya angka ukur | cek CI: tolak file gambar di pack yang namanya/hash-nya cocok Q3 | Rendah. Kalau foto masuk, pelanggaran CC BY-SA (ShareAlike + atribusi) |

Ringkas: dari 13 limitation per entri, **1 tertegakkan sebagian oleh struktur yang ada** (atap dikunci lewat `renderer_props`), sisanya dokumentasi saja. Batas ukuran minimum, yang paling penting menurut data kuis, **belum ditegakkan apa pun**.

## 3. Audit evidence dan confidence

Tabel lengkap: `evidence_audit.csv` (64 baris = 61 nilai spec + 3 nilai glif tampak atas). Tidak ada level yang dinaikkan atau diturunkan.

| Level | Jumlah | Sumber | Primer/sekunder | Sumber independen |
|---|---|---|---|---|
| A | 18 | R3 ×14, R1 ×3, R7 ×1 | R3: sekunder (Baryatinsky) lewat ensiklopedia; R1: primer (manual NKO 1942, terjemahan); R7: tersier | 1 per nilai. Tidak ada nilai A dengan dua sumber tertulis independen |
| B | 7 | P1/P1T ×5, Q3T ×1, R3/R7 ×1 | primer (foto objek) | 2 foto, **1 objek fisik** (P1 dan Q3 = tank yang sama); tinggi 240: tertulis + foto |
| C | 29 | P1 ×13, P1T ×11, Q3T ×4, R2 ×1 | primer (foto objek; R2 intelijen tidak andal) | 1 foto (atau 2 foto yang tidak sepakat > 5 %) |
| D | 10 | tanpa sumber ×6, V2 ×2, turunan R3 ×1, hipotesis P1T ×1 | tidak ada sumber | 0 |

Kategori: 55 geometri, 3 geometri glif bergaya, 3 kinematika (elevasi, recoil), 3 meta/detail (`track_links`, `photo_vertical_ratio`, `height_ref`).

Temuan:
1. **A tidak sama dengan terverifikasi.** 14 nilai A bersandar pada satu buku yang dikutip satu ensiklopedia, dan dari kolom obr. 1943.
2. **Cek silang foto tidak independen secara objek.** Kalau tank monumen itu hasil restorasi, rakitan campuran, atau batch pabrik tertentu, P1 dan Q3 mewarisi bias yang sama.
3. **Skala jarak roda melingkar.** Skala Q3 dijangkar ke total sproket→idler 512 cm yang berasal dari P1. Jadi Q3 hanya mengonfirmasi **proporsi** jarak roda, bukan ukuran absolut.
4. **Satu nilai C dari R2** (`height_max_with_cupola`, 259), sumber intelijen yang terbukti memuat angka salah. Tidak dipakai di atap 2 palka, tapi tetap ada di spec.
5. **Celah terbesar yang memengaruhi bentuk**: `roof_above_hub` (C, P1 101,6 vs tepi siluet Q3 113–118, selisih ±15 %), posisi x turret (C), jarak roda (C, ±5 % skala).

## 4. Audit Panzer IV v2

Lihat `PANZER_IV_V2_AUDIT.md`. Ringkas:
- Dimensi utama dekat referensi tersier tunggal (hull −0,7 %, total +2,3 %). Laras menonjol +18 %.
- Di 48 px, Panzer IV kehilangan ciri paling banyak: piksel samar 21,6 %, laras 0,6 px, rem moncong 3 × 2 px.
- Penyebab 0/8 tidak bisa dipastikan. Hipotesis terkuat: ciri L/48 hilang, Schürzen mengubah siluet, dan perancu gaya glif vs model v2.
- Perancu gaya juga melemahkan bukti identitas T-34 di glyph48 (F5).

## 5. Integritas

Pembanding: `26fed37` (sebelum lab v3) dan `41793ed` (spec a.3).

| Cek | Hasil |
|---|---|
| Perubahan ter-commit di `production/`, `src/`, `public/`, `assets/`, `scripts/` sejak `26fed37` | tidak ada |
| Perubahan working tree di luar `lab/v3/` | tidak ada |
| Hash `production/packs/ww2/assets.json` | `b87d07c0ae41` = `b87d07c0ae41` |
| Hash `src/ww2/v2/Vehicles2.tsx` (Panzer IV v2) | `52233079b9f8` = `52233079b9f8` |
| Hash `production/tools/wh.py` | `5c409b7dd99a` = `5c409b7dd99a` |
| 61 nilai spec a.3 vs `41793ed` | identik |
| Kode geometri/glif (`vehicles/core`, `t34_obr42.ts`, `glyph-style.json`) sejak `41793ed` | tidak berubah |
| `lab/v3/registry/variant_a.staging.json` sejak `42846f3` | tidak berubah |
| Lokasi semua hasil audit | `lab/v3/validation/staging_review/` dan `lab/v3/audit/pz4_audit.*` |

## 6. Keputusan yang dibutuhkan dari operator (sebelum port/merge)

1. Terima atau tolak koreksi F1–F10 untuk file staging.
2. Definisi "penggunaan internal/terbatas" untuk glyph48 (F7): apakah boleh tayang di video publik?
3. Minimum ukuran untuk resolusi tonton (F10): tetap 48 px komposisi, atau lebih besar untuk Shorts/mobile?
4. Apakah batas minimum ukuran dan blok mode `diagram`/`evidence` wajib ditegakkan oleh engine sebagai syarat port.
5. Status bukti identitas glyph48 setelah temuan perancu gaya (F5).
