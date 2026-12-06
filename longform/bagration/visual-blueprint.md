# Blueprint visual · peta isometrik 45° + layer 2.5D per adegan (Bagration long-form)

Style: **realistic animation** (keputusan Nanda 5 Des 2026). Animasi bergaya realistis, bukan foto. Mesin: lab v4 (SVG prosedural → Playwright → ffmpeg). Peta = modul baru (belum ada kodenya); adegan udara dan darat memakai adegan lab yang sudah ada.
Aturan repo yang berlaku di sini:
- Zoom hanya untuk momen penting (angka hook, cincin Vitebsk, kantong Minsk). Selebihnya kamera meluncur tanpa mengubah skala.
- Gambar still dari Angie tetap diam (boleh di-crop, tanpa animasi).
- Transisi peta↔gambar: redup ±0,7 dtk → hitam ±0,2 dtk → terang ±0,7 dtk, bukan crossfade.
- Tanpa swastika/SS/elang. Balkenkreuz hanya di badan kendaraan/pesawat.

---

## 1. Peta strategis isometrik

### 1.1 Proyeksi
Kerangka lokal berpusat di 54°N, 29°E (km):
```
x = (lon − 29) · 111,32 · cos(54°) = (lon − 29) · 65,43
y = (lat − 54) · 111,0
```
Kamera isometrik: yaw ψ = 45°, pitch θ = 45° (sesuai brief), skala k px/km, ketinggian z (km, untuk asap/menara):
```
u = ( x·cosψ − y·sinψ) · k
v = −( x·sinψ + y·cosψ) · sinθ · k − z · cosθ · k
layar = (W/2 + u − panU, H/2 + v − panV)
```
- k awal 3,2 px/km (seluruh Belarus timur di 1920×1080). Saat zoom ke cincin: 9–12 px/km.
- DoF: layer peta di belakang titik fokus diberi blur `stdDeviation = 0,9 · |Δv|/200` (maksimum 4 px), meniru tilt-shift. Titik fokus = kota yang sedang dibahas.
- Atmosfer: kabut biru-abu 8–14% ke arah tepi atas (jauh), sesuai atmospheric perspective.

### 1.2 Titik (koordinat kota, V)
| Kota | Lat | Lon | Peran |
|---|---|---|---|
| Vitebsk | 55,19 | 30,20 | Fester Platz, cincin 25 Jun |
| Polotsk | 55,49 | 28,78 | sayap utara |
| Orsha | 54,51 | 30,42 | Fester Platz, jatuh 27 Jun, ujung jalan raya Moskow–Minsk |
| Mogilev | 53,90 | 30,33 | Fester Platz di Dnieper, jatuh 28 Jun |
| Bobruisk | 53,14 | 29,22 | Fester Platz di Berezina, cincin 27 Jun, jatuh 29 Jun |
| Rogachev | 53,09 | 30,05 | titik serang timur ke Bobruisk |
| Borisov | 54,23 | 28,50 | penyeberangan Berezina (1812 & 1944), jatuh 1 Jul |
| Minsk | 53,90 | 27,56 | ibu kota, masuk 3 Jul |
| Vilnius | 54,69 | 25,28 | 13 Jul (Babak 5) |

### 1.3 Garis depan per keyframe (**skematis**, status K; cocokkan dengan peta Glantz & House/Zaloga sebelum render final)

**Cek Q1 (6 Des 2026, Wikipedia "Operation Bagration", raw wikitext, bagian Vitebsk–Orsha, Mogilev, Bobruisk):** F0 di `isomap.tsx` cocok dengan deskripsi teks di resolusi peta skematis:
| Titik uji | Deskripsi sumber | F0 kita | Hasil |
|---|---|---|---|
| Vitebsk | front membentuk salient mengelilingi Vitebsk, rawa di utara | busur 26–42 km di timur kota (55,35/30,6 → 55,1/30,85) | cocok |
| Orsha | sektor di utara jalan Moskow–Minsk, dipegang 4th Army | ±40 km timur Orsha (54,55/31,05) | cocok |
| Mogilev | 4th Army di ujung tonjolan, jembatan dangkal di timur Dnieper | ±40 km timur Mogilev (53,95/30,95) | cocok |
| Rogachev | serangan Soviet 3rd Army **dari** Rogachev (kota di pihak Soviet) | garis lewat 53,05/29,93, Rogachev (30,05) di sisi timur | cocok |
| Parichi | serangan kelompok 65th/28th Army dari arah Parichi | garis lewat 52,65/29,6 → 52,45/29,2 | cocok (skematis) |
Status tetap **K** (sumber sekunder, teks bukan peta). Peta Commons `Operation bagration overview 22 june 1944 to 29 august 1944 ru.png` belum terbaca karena rate-limit Commons; lisensi belum dicek, hanya acuan.
| Key | Tanggal | Garis depan / kejadian | Animasi |
|---|---|---|---|
| F0 | 22 Jun | Garis "balkon": (55,6/29,6) → timur Vitebsk (55,2/30,6) → timur Orsha (54,5/30,9) → timur Mogilev (53,9/30,7) → Rogachev (53,1/30,2) → Zhlobin (52,9/30,1) → rawa (52,4/29,4) | garis abu tebal 4 px, bergetar halus (noise 0,5 px) = tegang |
| F1 | 23 Jun | panah utara dan tengah menyala (1st Baltic + 3rd Belorussian, 2nd Belorussian) | panah tumbuh 1,6 dtk, ease-out (0,05, 0,7, 0,1, 1) |
| F2 | 24 Jun | panah selatan 65th Army keluar dari rawa + panah dari Rogachev | panah rawa muncul dari bawah kabut (opacity + y) |
| F3 | 25 Jun | **cincin Vitebsk** menutup di barat kota | lingkaran merah r ≈ 20 km digambar 1,2 dtk; zoom (momen penting) |
| F4 | 27 Jun | Orsha jatuh (menara runtuh jadi asap); **cincin Bobruisk** r ≈ 25 km | jalan raya Moskow–Minsk menyala emas dari Orsha ke barat |
| F5 | 28 Jun | Mogilev jatuh | menara runtuh |
| F6 | 29 Jun | Bobruisk jatuh; panah breakout tipis ke barat laut, pecah jadi titik | titik pudar 2 dtk |
| F7 | 1 Jul | Borisov; panah tank ke Berezina | overlay 1812 opasitas 5% di sungai (SC-08b) |
| F8 | 3 Jul | panah timur laut + tenggara bertemu di Minsk; **kantong timur Minsk** (elips ±60 × 40 km, pusat 53,85/28,3) | arsiran diagonal merah tua; zoom (momen penting) |
| F9 | 4 Jul | celah ratusan km ditandai garis putus-putus | zoom out pelan, kamera meluncur ke barat |
| F10 | 8 Jul | kantong Minsk padam | arsiran memudar ke abu |
| F11 | 13–31 Jul | Vilnius, Lublin, Vistula (Babak 5) | panah tipis, peta skala Eropa |

Bahasa visual:
- Merah tua `#8e1b16` = Soviet.
- Abu-biru `#5d6670` = Jerman.
- Emas `#c9a24a` = jalan/sorotan.
- Menara Fester Platz = prisma isometrik kecil setinggi z = 6 km dengan bayangan jatuh 45°.
- Panah pincer = kurva Bézier kubik dengan ujung trapesium. Ketebalan sebanding ukuran pasukan, tapi tanpa angka di layar.

### 1.4 Guncangan gempuran di peta (Babak 3.2)
- Trauma T: naik ke 1,0 pada tiap salvo, meluruh `T ← T · e^(−3,2·dt)`. Offset = `T² · 6 px · noise(t·18 Hz)` untuk x dan y (seed berbeda), rotasi `T² · 0,4° · noise`. Ini sama dengan pola `gShake` di `lab/v4/fx/atmos.tsx`, hanya dipakai pada kamera peta.
- Kepulan debu kecil (3–5 px, krem 35%) muncul acak di sepanjang garis F0 sektor terobosan, 40–60 per detik selama 6 dtk, lalu turun ke 10 per detik.
- Kilat cakrawala: strip oranye tipis di tepi timur garis, opasitas berkedip 0,1–0,35 mengikuti salvo.

### 1.5 Kode (DIBANGUN 6 Des 2026)
`lab/v4/map/isomap.tsx` + `isomap.mjs`. Render: `node lab/v4/map/isomap.mjs --still 0,12.8` atau `--demo --part k/N` lalu `--encode` → `lab/v4/out/map/isomap_silent.mp4` (44 dtk, 1280×720, 30 fps, F0–F11). Isinya: proyeksi affine ground plane, garis depan berinterpolasi (F0→F4→F8) dengan gigi, 10 panah 2.5D (bayangan jatuh) yang tumbuh ease-out lalu memudar, cincin Vitebsk dan Bobruisk, kantong Minsk berarsir, 5 menara Fester Platz runtuh jadi asap, debu dan guncangan gempuran, titik breakout Bobruisk, DoF tilt-shift, tekstur kertas/grain, kartu tanggal, label "Schematic map".

### 1.5a Rencana awal (arsip)
`lab/v4/map/isomap.tsx`, berisi:
- `project(lat, lon, z)`
- `FrontLine({key, t})` (interpolasi titik antar keyframe)
- `Pincer`
- `Ring`
- `Pocket`
- `FortressTower`
- `BarrageShake`

Render memakai pola `--still`/`--demo` yang sama dengan `airscene3.mjs`. Estimasi usaha: 1 sesi untuk F0–F4, 1 sesi untuk F5–F11.

---

## 2. Bahasa kamera dan cahaya

| Teknik | Di mana | Parameter |
|---|---|---|
| Dutch angle | SC-07 kantong Bobruisk saja | 15–20° rotasi kamera, masuk 0,6 dtk ease-in-out; kembali lurus saat potong ke peta |
| Kontras skala | SC-09 | FG satu prajurit (tinggi 55% frame, siluet, blur 2 px) vs kolom T-34-85 di BG (skala 2–4% tinggi frame, 40–80 unit dengan debu). Tanpa angka di narasi. |
| Chiaroscuro | SC-03, SC-03b, SC-04b | satu sumber cahaya keras (lampu minyak / lampu meja), sisi lain hitam 85–95%; key:fill ≈ 8:1 |
| Telefoto | SC-04 lini meriam | focal panjang: laras berjajar ditekan rapat, DoF dangkal di FG |
| Wide | SC-08 udara Il-2 | wide, paralaks tanah cepat (adegan lab `konvoi_il2`) |
| Guncangan | SC-04, SC-04b, SC-07 | trauma Perlin yang meluruh (lihat 1.4), maksimum 10 px di adegan darat |

---

## 3. Breakdown layer 2.5D per adegan kunci

Urutan layer dari belakang ke depan: **BG** (cakrawala/langit) → **MG** (asap, terrain, struktur) → **SUBJ** (siluet subjek) → **FG** (partikel, jelaga, vegetasi dekat). Paralaks relatif terhadap SUBJ = 1,0.

| Adegan | Beat | BG (paralaks) | MG | SUBJ | FG | Cahaya / grade | Mesin lab |
|---|---|---|---|---|---|---|---|
| SC-01 rel hutan malam | 1.1, 2.3, 5.4 | langit biru malam + bintang pudar (0,1) | pinus berlapis 3 kedalaman (0,3/0,5/0,8), kabut tanah | rel + bantalan kayu; partisan berjongkok (siluet) | rumput tinggi blur 3 px (1,8), percikan sumbu `Sparks` | backlight oranye ledakan jauh, `RimSpill` di siluet | terrain + `atmos.tsx` (Dust, Sparks, RimSpill) |
| SC-01c desa terbakar | 1.3b | **still (tanpa animasi)** | – | – | – | grade abu kehangatan rendah | still, transisi gelap-perlahan |
| SC-02 tank tiruan | 2.2 | langit siang pucat, cakrawala datar (0,1) | jaring kamuflase, deretan tank kayu (0,6) | regu kamuflase menarik jaring | debu `Dust` strength 0,4 | siang datar; reveal: kamera melintas, tank ternyata pipih (sisi tipis terlihat) | layer SVG baru (sederhana) |
| SC-03 / 03b ruang intel / markas | 2.3, 3.3b | dinding gelap | peta dinding + pin, asap rokok melayang | tangan, telepon medan (tanpa wajah) | debu halus di berkas cahaya | chiaroscuro 8:1, lampu tunggal | layer SVG baru |
| SC-04 lini meriam | 3.2 | langit fajar merah-jingga, cakrawala rendah (0,05) | puluhan laras berjajar (telefoto, 0,4–0,9), asap tembakan bergelombang | satu kru howitzer di FG-tengah (siluet) | selongsong `Casing`, jelaga `SootFG`, debu | muzzle flash = `lights` → `RimSpill`; trauma per salvo | `atmos.tsx` + sprite meriam baru |
| SC-04b parit Jerman | 3.2 | langit tertutup debu | dinding parit runtuh, kabel putus | prajurit merunduk (siluet) | tanah/serpih jatuh, debu dari atap | lampu minyak berayun (chiaroscuro) + kilat dari luar | layer SVG baru |
| SC-04c langit Il-2 | 3.2b | matahari pagi + god rays (0,05) | asap gempuran di tanah (0,3) | formasi Il-2 | jelaga tipis | `CineDefs sun` | `airscene3` mode `konvoi_il2` (kamera udara) |
| SC-06 / 06b rawa Pripyat | 2.4, 4.1 | kabut pagi putih-hijau tebal (0,1) | alang-alang dan pohon birch mati (0,4), jalan balok kayu | zeni meletakkan balok; lalu infanteri + tank ringan muncul dari kabut | air bergoyang setinggi lensa (blur 4 px, 1,6), serangga | backlight lembut, saturasi rendah | layer SVG baru + `Dust` |
| SC-07 kantong Bobruisk | 4.1 | api dan asap kota di cakrawala (0,1) | kolom asap `SmokeColumn`, kendaraan terbakar | truk, kereta kuda, meriam tertinggal di jalan (siluet) | jelaga `SootFG` k = 0,8, abu jatuh | **Dutch angle 15–20°**, grade oranye-hitam, `RimSpill` dari api | `SmokeColumn` (airscene3) + layer jalan baru |
| SC-08 jalan hutan ke Berezina | 4.2 | langit siang berasap | hutan (0,3–0,8) | kolom Jerman + satu StuG | debu jalan | siang: Il-2 menukik (dari lab); malam: tanpa lampu, bulan | `airscene3` mode `konvoi_il2` (kamera darat) |
| SC-08b tepi Berezina | 4.2b | senja jingga | jembatan kayu darurat, sungai; overlay sketsa 1812 opasitas 5% di air | kendaraan berdesakan di jembatan | kabut sungai | senja (dusk grade seperti mode `level`) | layer SVG baru + dusk overlay |
| SC-09 kontras skala | 4.2 | cakrawala lebar, matahari rendah di belakang kolom (0,05) | debu kolom T-34-85 sampai cakrawala (0,3) | **satu prajurit Jerman** di tepi jalan (FG-subjek, siluet) | rumput + debu blur | kontras siluet, god rays menembus debu | sprite tank (dari mode `tank`) diperkecil + `Dust` |
| SC-09b hutan timur Minsk | 4.3b | kabut pagi | hutan | senapan ditumpuk, kain putih di dahan | embun/kabut | sunyi, dingin | layer SVG baru |
| SC-10 / 10b / 10c parade Moskow | 5.1 | gedung Moskow skematik (tanpa landmark ikonik yang salah tempat), langit pucat (0,1) | kerumunan di trotoar (siluet, 0,6) | barisan tawanan dari jauh (tanpa wajah), truk penyiram (10b), kamera newsreel (10c) | air di aspal memantulkan langit (10b) | flat, desaturasi 35%, shot simetris low angle | layer SVG baru |

Catatan produksi:
- Adegan dengan mesin lab yang sudah ada: SC-04c, SC-08, sebagian SC-07 dan SC-09. Sisanya butuh layer SVG baru, kira-kira 8 komponen latar.
- Semua siluet manusia tanpa wajah dan tanpa lambang unit. Balkenkreuz hanya di StuG/kendaraan.
- Penggambaran korban: tidak ada tubuh yang terlihat jelas. Kehancuran disampaikan lewat kendaraan, asap, dan suara (narasi Grossman).
