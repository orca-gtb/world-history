# T-34 — Anatomi Kode Sumber (Batch 1, read-only)

Status: audit, tanpa perubahan kode. Diperiksa di repo `orca-gtb/world-history`, branch `ccr-af11a6a5-wrpttp`, basis commit `83b232c`.
Visual pendukung: `t34_v2_anatomy.png`, `t34_v1_v2_reference.png`, `t34_motion_strip.png`, `t34_three_sizes.png`, metrik `t34_metrics.json` (dibuat oleh `scripts/audit/t34.tsx` + `scripts/audit/render-t34.mjs`, keduanya file baru yang hanya mengimpor aset).

## 0. Temuan arsitektur: ada DUA T-34, bukan satu

| Kode | File / fungsi | Dipakai oleh | Status |
|---|---|---|---|
| **v1** | `src/conquer/Diorama.tsx` L86–111, `export const T34` | Diorama Bagration Part 2 (L441 `rot={x/17}` s=0,9 + penumpang; L517 `rot={(t*110)/17}`), `src/ww2/vehicles.tsx` L3/L30 (`t34_76`, w=330) → `src/ww2/Demo.tsx` | Aset episode yang sudah tayang. **Jangan diubah.** |
| **v2** | `src/ww2/v2/Vehicles2.tsx` L75–98, `T34M` (dibungkus `Vehicle` L109–119) | Engine pack: `production/packs/ww2/components/index.tsx` L8–17 → `assets.json` id `t34_43`; juga `src/ww2/v2/Showcase.tsx` L55–62, `Sheet.tsx` L35/L71, `scene-math.ts` L7/L18 | Baseline engine. **Utuh sampai v3-lab disetujui.** |

Asumsi lama "T-34 = satu aset" salah. Dua implementasi punya sistem satuan, geometri, dan gerak yang berbeda.

## 1. Komponen utama dan dependensi

| Item | v1 | v2 |
|---|---|---|
| Komponen | `T34({x,y,s,fill,rot,dir,riders,seed,shot})` | `T34M({c: VTone, s: VState})`, dipanggil via `Vehicle({kind:"t34",t,x,y,px,speed,dist,moving,flip,haze,hazeColor,fireTimes,shadow,rim})` |
| Dependensi | `Soldier` (penumpang), `Flash`, `random` Remotion via `R()` L13, `kit/theme` | `hash`, `mixHex`, tipe `V` dari `src/ww2/v2/math`; React saja |
| Pembungkus pack | tidak ada | `VehicleActor` (pack L8–17): Puffs debu `x − sg·300·px`, asap knalpot `x − sg·290·px, y − 100·px`, lalu `<Vehicle kind={props.model} … speed={speedCmS} dist={distCm}/>` |
| Efek samping impor | mengimpor `Diorama.tsx` ikut memuat `kit/theme` yang memanggil loader font Remotion (gagal di Node, harus diredam; lihat `render-t34.mjs` L5) | bersih |

## 2. Metode geometri

Keduanya **SVG prosedural tangan**: koordinat poligon/path ditulis langsung (bukan dihitung dari spesifikasi). Tidak ada file spesifikasi, tidak ada parameter dimensi, tidak ada sumber per titik.

- v2: helper `poly(p)` L8 (array titik → `M…L…Z`), `F()` L7 bulat 0,1. Satuan **cm**, tanah y=0, y ke atas negatif, menghadap +x (komentar L3).
- v1: path string literal. Satuan "±2 cm per satuan" (komentar L88), tidak ditegakkan kode. Menghadap +x (`dir=1`).

Batasan: mengubah satu dimensi (mis. tinggi glacis) berarti mengedit beberapa titik manual; tidak ada relasi antarkomponen (turret tidak "duduk" di cincin, roda tidak "menggantung" pada lengan).

## 3. Hull

| | v1 (satuan ×2 = cm) | v2 (cm) |
|---|---|---|
| Path | `M-152,-44 L-152,-61 L-62,-63 L68,-63 L98,-80 L114,-82 L148,-47 L148,-31 L-152,-31 Z` (L95) | `poly([[-300,-74],[-304,-104],[-286,-126],[-130,-128],[-110,-134],[-26,-138],[130,-148],[166,-148],[306,-96],[312,-80],[308,-62]])` (L85) |
| Panjang | −152…148 = 300 sat. = **6,00 m** | −304…312 = **6,16 m** |
| Atap | datar di −61…−63, lalu **punuk** naik 17–19 sat. (34–38 cm) di x 68…98 sebelum glacis | naik bertahap 22 cm dari buritan (−126) ke depan (−148) |
| Buritan | vertikal (x=−152) | hampir vertikal (−300,−74)→(−304,−104) ≈ 82° dari horizontal, lalu talang (−304,−104)→(−286,−126) |
| Detail | fender rect 298×3,5; 1 tangki BBM 50×12 (L96–97) | garis highlight L86, fender rect L87, 2 tangki BBM 52×20 di x −244/−184 L88, kotak 40×14 L89 |

## 4. Glacis

Rumus sudut dari horizontal: `atan(|Δy|/|Δx|)`.

| | Segmen | Sudut dari horizontal | Sudut dari vertikal |
|---|---|---|---|
| v1 atas | (114,−82)→(148,−47) | 45,8° | 44,2° |
| v1 bawah | (148,−47)→(148,−31) | 90° (vertikal) | 0° |
| v2 atas | (166,−148)→(306,−96) | **20,4°** | 69,6° |
| v2 bawah | (312,−80)→(308,−62) | 77,5° | 12,5° |

Komentar v1 L86 mengklaim "glacis miring ±30°" — kode tidak cocok dengan komentarnya sendiri. Perbandingan dengan referensi: `T34_GEOMETRY_COMPARISON.md`.

## 5. Turret

| | v1 | v2 |
|---|---|---|
| Bentuk | path 6 titik `M-34,-63 L-44,-78 L-26,-95 L32,-97 L56,-85 L62,-63 Z` (L98) | poligon 8 titik `[[-22,-146],[-34,-166],[-20,-194],[24,-206],[76,-203],[110,-188],[118,-168],[114,-147]]` (L90) |
| Rentang x | −44…62 sat. (−88…124 cm) | −34…118 cm |
| Atas | −97 sat. (194 cm), palka bulat ×2 r5,5 di (−24,−98) dan (20,−100) → puncak −105,5 sat. = 211 cm | −206; kubah 32×18 di (−14,−222) → puncak **222 cm** |
| Palka | 2 lingkaran ("telinga Mickey") + kubah rect 18×8 | 2 garis tegak x=54 dan 62 dari −205 ke −224 (L92; maksud tidak dikomentari, kemungkinan palka terbuka) + kubah |
| Pivot traverse | tidak ada | tidak ada |
| Relasi ke hull | digambar di atas atap, tanpa cincin | sama; turret bawah −146…−147, atap hull di bawahnya −138…−148 (turret "menempel", tidak ada cincin turret) |

## 6. Meriam (gun)

| | v1 | v2 |
|---|---|---|
| Geometri | barrel rect x 70, w146, h5; mantlet 56,−93, 15×16 (L100) | mantlet rect 104,−186, 20×18 rx5; barrel rect x 120…412 (292 cm), tebal 7,6 (L93) |
| Ujung laras | x 216 sat. = 432 cm dari pusat; menjorok dari hidung 68 sat. = **1,36 m** | x 412; menjorok dari hidung (312) **1,00 m** |
| Elevasi | 0, tetap | `rotate(-0.9 - 0.5·rr, 112, -176)`: −0,9° tetap + lompatan −0,5° saat recoil |
| Recoil | `rc = 12·exp(−shot·9)` sat. → maks 24 cm, peluruhan cepat (τ≈0,11 s), translate sumbu x | `recoilOf` L10: naik linear 0,08 s, lalu `exp(−(d−0,08)/0,32)`, jendela 1,4 s; `translate(−rr·20, 0)` → maks **20 cm** sumbu x (bukan sumbu laras; selisih abaikan pada −0,9°) |
| Kilatan | `Flash` di (220−rc, −86) | `flashOn` 0,09 s di (414,−176), **di luar grup hull** (L95) |

## 7. Track, roda jalan, idler, sproket

**v2** (L82–84):
- Track: path statis `M-262,-72 L-190,-84 L120,-84 L262,-78 A38 38 0 0 1 262,-2 L-262,-2 A31 31 0 0 1 -262,-72 Z`, stroke w=8. Overlay dash `7 5` (periode 12 cm) dengan `dashoffset = −dist` (komponen `Track` L17) → pola bergerak 1 cm per cm jarak, searah path (atas ke depan, bawah ke belakang) = arah sirkulasi benar di frame hull.
- Roda jalan: 5× `Wheel` r=41 (Ø82 cm) di x `[-196,-102,-8,86,180]`, jarak rata **94 cm**, cy = `−41 − bump·0,6`, 6 jari (`Wheel` L13–16: lingkaran, rim r·0,86, jari-jari rect di y=−0,78r tinggi 0,5r, hub r·0,2).
- Roda r=37, 8 jari di **x=+262 (depan)**, `ang·0,9`; roda r=31, 12 jari di **x=−264 (belakang)**, `ang·1,1`.
  - Komentar L75 bilang "sproket di belakang". Kalau r37/8-jari dimaksud sproket, kode menaruhnya di depan. Manual 1942 [R1]: sproket di belakang, idler di depan. **Terbalik** (lihat label 3–4 di `t34_v2_anatomy.png`).
- Tanpa roller balik (benar untuk Christie, [R1][R3]).
- Lintasan atas track (y −84…−80) **tertutup hull** (tepi bawah hull −62…−74): di render, run atas track praktis tidak terlihat.

**v1** (L94, L101–106):
- Track path statis `M-139,-38 L129,-38 A19,19 … Z`, tanpa tekstur/gerak.
- Sproket dan idler: 2 lingkaran identik r15 di x −139 dan 129 (tidak dibedakan, tidak berputar).
- 5 roda r19,5 (Ø78 cm) di x `[-108,-57,-6,45,96]`, jarak 51 sat. = **102 cm**, berputar `rotate(rot)`.

## 8. Suspensi

- v2: "suspensi" = offset vertikal per roda `bump[i]·0,6` dengan `bump = terr(x+dist)` (L77). Tidak ada lengan Christie, pegas, atau batas langkah. Track tidak mengikuti roda. `terr` L9 = `3,2 sin(x/63) + 1,8 sin(x/21+1,3) + 1,1 sin(x/9,7+0,4)` (amplitudo maks 6,1 cm). Medan ini **tidak digambar** di layer tanah mana pun.
- v1: tidak ada.
- `assets.json` `t34_43.components` menulis "suspension (per wheel)" — klaim itu hanya offset vertikal, bukan suspensi.

## 9. Layering dan urutan render

v2 `Vehicle` (L109–119), bawah→atas:
1. Bayangan: `translate(x,y) matrix(s·sg, 0, −s·0,95, −s·0,2, 0, 0)`, `T34M` hitam, opacity 0,3 (termasuk laras).
2. Rim light: salinan warna `#d9a860` digeser `(−rimPx, −rimPx·0,8)`, `rimPx = max(0,9, s·1,7)`.
3. Badan: `translate(x,y) scale(s·sg, s)`.

Di dalam `T34M`: track → 5 roda → roda r37 → roda r31 → hull → highlight → fender → tangki BBM → kotak → turret → garis turret → kubah + palka → grup laras; kilatan di luar grup hull.

v1: bayangan elips → track → hull → fender → tangki → turret → palka → kubah → laras → sproket/idler → roda → penumpang → kilatan. **Roda digambar di atas hull** (kebalikan v2).

## 10. Sistem koordinat dan skala

| | v1 | v2 |
|---|---|---|
| Satuan | satuan bebas, komentar "±2 cm" | cm |
| Origin | tengah bawah, tanah y=0 (bayangan cy=2) | tengah, tanah y=0; tepi luar track y=+2 (track **2 cm di bawah tanah** saat diam) |
| Skala layar | `scale(s·dir, s)`, s dari pemanggil | `px` = px per cm dari engine (`ActorLayer` L24 `px={l.scale}`) |
| Flip | `dir = ±1` | `flip` → `sg = −1` (cermin). Engine menentukan flip otomatis dari arah segmen path (`ActorLayer` L19, L22) |

`VEH_INFO.t34.lenCm = 700` (L100–102) dan `assets.json size_cm.length = 700` **tidak dipakai** untuk menggambar, dan tidak cocok dengan geometri (716 cm total, 616 cm hull).

## 11. Pivot

| Pivot | v2 | v1 |
|---|---|---|
| Pitch hull | (0, −60), rotate `pitch` L81 | tidak ada |
| Bounce hull | translate y `−(bump[0]+bump[4])·0,18` | tidak ada |
| Roda | pusat (x, −41−bump·0,6) | pusat (x, −20) |
| Laras | (112, −176) | tidak ada (hanya translate) |
| Turret | **tidak ada** | tidak ada |

## 12. Animasi (yang benar-benar diimplementasikan)

| Kanal | v2 | v1 |
|---|---|---|
| Putar roda jalan | `ang = dist/41` rad, tanpa slip | `rot` dari pemanggil; Diorama `x/17` → slip 3,1% (r efektif 17,55 px) |
| Putar sproket/idler | ×0,9 dan ×1,1 (seharusnya ×1,108 dan ×1,323 untuk r37/r31) | tidak |
| Tekstur track | dash bergerak 1:1 | tidak |
| Suspensi/bump | offset roda ±3,4 cm (metrik) | tidak |
| Pitch/bounce hull | maks 0,22° / 1,88 cm | tidak |
| Recoil | ya | ya |
| Traverse turret, elevasi laras terkendali, belok, mundur, pandangan lain | **tidak** | **tidak** |

Angka maks dari `t34_metrics.json` (5000 sampel, jarak 0–50 m, rumus disalin dari L9/L77–84).

## 13. Registrasi aset dan integrasi pack

- `production/packs/ww2/assets.json` entri `t34_43`: `renderer: "ww2.vehicle"`, `renderer_props.model: "t34"`, `size_cm.length: 700`, `components` (6 klaim), `profiles: [vehicle_advance, vehicle_idle, static]`, `provenance.method: procedural-svg`, `source: src/ww2/v2/Vehicles2.tsx`, **`references: []` (kosong)**, `version 2.0.0`.
- `profiles.json` `vehicle_advance`: base `move_path`; param `speed_kmh` (12, 0–70), `ease`, `terrain` (flat|rough, default rough), `dust`; konversi km/h → px/s di `production/engine/scenes.py` L45 (`speed_kmh · CM_PER_S_PER_KMH · scale`).
- `ActorLayer` L12–24: `vpx = speed_px_s ?? natural·scale`, `d = min(vpx·t, L)` (atau eased), `moving = t ≥ start && !done`, `speedCmS = vpx/scale`, `distCm = d/scale`.
- Gap integrasi:
  - `VehicleActor` tidak mengoper `fireTimes` → tank di engine **tidak bisa menembak**.
  - Flag `terrain` diabaikan → `flat` tetap bergoyang.
  - Tidak ada `naturalSpeedCmS` untuk kendaraan (kecepatan wajib dari profil).
  - Opsi `shadow/rim/haze` tidak bisa diatur dari scene.

## 14. Kompatibilitas renderer

- Murni SVG/React, deterministik (tanpa `Math.random`; `Puffs` pakai `hash`). Aman untuk render Remotion per frame dan untuk `renderToStaticMarkup` (dibuktikan: lembar audit ini dirender di Node).
- v1 bergantung pada konteks Remotion (`random`, font kit). v2 tidak.
- Batasan: hanya profil samping. Tidak ada 3/4, atas, atau depan. Peta skala kecil memakai `Counter` "pz" di `src/conquer/mapkit.tsx` L74 (persegi + elips NATO, 92×60/k), bukan siluet tank.
