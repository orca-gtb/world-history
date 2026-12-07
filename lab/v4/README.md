# lab/v4 — artileri + infanteri (LAB SAJA)

Batas: tidak mengubah `src/` (rig v2 hanya diimpor), tidak menyentuh registry produksi, tidak ada aset referensi foto yang di-commit. Kendaraan Jerman memakai Balkenkreuz (pilihan Nanda 5 Des 2026); tetap tanpa swastika, rune SS, atau elang. Warna faksi: Jerman abu `#4f565f`, Soviet merah `#7e261f`, Sekutu biru `#2b4a73`.

## Artileri (`artillery/`)
- `gun.tsx`: mesin parametrik tampak samping (cm, titik asal = tanah di bawah as roda): recoil, hop, kilatan, asap.
- `bm13.tsx`: BM-13N di Studebaker US6, **diukur** dari gambar teknik tampak samping (ref #224, tidak di-commit). Skala dari ban 7.50-20 + wheelbase 148 in (1 unit = 1,16 cm); rel terukur 506 cm vs 5 m di manual. Rel berputar di pivot belakang, penopang elevasi tetap di dudukan, roket hilang satu per satu saat ripple.
- `specs.ts`: 22 meriam (12 Jerman, 9 Soviet, bonus BM-13). Dimensi dari Wikipedia (URL per spek), bentuk detail = perkiraan ±10%.
  - Tanpa foto referensi: NbW 42, PM-38, MT-13. Panjang laras PM-38 belum dicek ulang.
- `render_arty.mjs`: `sheet.png` + strip 48/32 px; `--anim` siklus tembak; `--demo` demo baterai 24 dtk (`demo_scene.json`).

## Infanteri (`infantry/`)
- `inf.tsx`: 11 skin lab di atas rig v2 (Schütze, MG-Schütze, mantel, smock kamuflase tanpa lambang, Kanonier; Strelok, Avtomatchik, shinel, Artillerist; US rifleman, US radio) + pose kru (bawa/masukkan peluru via IK).
  - Belum ada: helm Brodie Inggris, art MP 40 (smock sementara pakai Kar 98k).
- `render_inf.mjs`: `sheet.png`; `--demo` demo regu 16 dtk (`inf_demo.json`).

## Efek ledakan lapangan (`fx/`)
- `blast.tsx`: `FieldBlast` per medan (`field`, `road`, `marsh`, `forest`, `river`): kilatan, cincin kejut, inti kolom + 9 jari semburan, partikel balistik, serpihan kayu, kolom air + riak, awan debu yang terbawa angin, kawah.
- `render_fx.tsx` + `fx_demo.json`: 4 medan Bagration (hutan pinus/birch, ladang barley + jalan tanah, rawa + jalan log, tepi sungai), 11 tumbukan 14 dtk, kamera meluncur tanpa zoom.
- `BAGRATION-TERRAIN.md`: riset medan bersumber + daftar yang TIDAK ditemukan.

## Jalankan
```
node lab/v4/artillery/render_arty.mjs --demo
python3 lab/audio/demo_arty.py lab/v4/artillery/demo_scene.json lab/v4/out/arty/demo_silent.mp4 out/lab-audio/demo_arty
node lab/v4/infantry/render_inf.mjs --demo
python3 lab/audio/demo_arty.py lab/v4/infantry/inf_demo.json lab/v4/out/inf/demo_silent.mp4 out/lab-audio/demo_inf demo_inf
node lab/v4/fx/render_fx.mjs --demo
python3 lab/audio/demo_arty.py lab/v4/fx/fx_demo.json lab/v4/out/fx/demo_silent.mp4 out/lab-audio/demo_fx demo_fx
```
Output ke `lab/v4/out/` dan `out/` (tidak di-commit).

## Warna faksi + lambang (5 Des 2026, revisi Nanda: merah/biru terlalu kaku)
- Artileri (`gun.tsx` TINT) pakai warna cat asli (nilai tengah perkiraan): Jerman Dunkelgrau RAL 7021 · Soviet hijau 4BO · US Olive Drab No. 9 · Inggris SCC No. 2 (1941–44; SCC No. 15 sejak 1944).
- Infanteri (`inf.tsx` SIDE_TINT): feldgrau · khaki Soviet · OD/M1941 US.
- Lambang (`Insignia`): Soviet bintang merah tepi putih · US bintang putih dalam lingkaran (1944) · Inggris roundel (1940–42) atau bintang putih Sekutu (1944–45) · Jerman: Balkenkreuz inti hitam + sayap putih (opsi 2, dipilih Nanda 5 Des 2026). Lambang hanya di kendaraan; meriam tarik dan seragam infanteri tetap tanpa lambang (sesuai foto era perang).
- Lambang hanya di kendaraan (BM-13: pintu kabin) dan helm Soviet. Meriam tarik default tanpa lambang (jarang berlambang di foto era perang); posisi bisa diisi lewat `Spec.mark`.
- **Kendaraan semua adegan (7 Des 2026, koreksi Nanda):** `scenes/faction.tsx` — Soviet 4BO + bintang merah (sisi turret/kasemat; truk: pintu kabin); Jerman 1944 Dunkelgelb RAL 7028 + loreng Olivgrün/Rotbraun + Balkenkreuz (sisi lambung). Dipakai `FleetVehicle`, `SideVehicle` (T-34 terukur), pustaka `libDraw(id,"faction")`, truk `fx/real.tsx`. Bangkai: `b-burnt` sRGB.
- Lembar referensi: `node lab/v4/artillery/render_arty.mjs` → `lab/v4/out/arty/faksi_warna_lambang.png`.

## Opsi penanda Jerman (5 Des 2026, untuk dipilih Nanda)

Permintaan Nanda: coba Balkenkreuz / Iron Cross / Divisional Insignia. Lembar: `out/arty/opsi_penanda_jerman.png` (render `node lab/v4/artillery/render_arty.mjs`). Komponen: `DeInsignia` di `artillery/gun.tsx`. **Keputusan 5 Des 2026: opsi 2 (Balkenkreuz standar) jadi default `Insignia side="de"`.** Opsi lain tetap ada di lembar untuk referensi.

| # | Opsi | Era | Status akurasi |
|---|---|---|---|
| 1 | Salib putih polos | Polandia Sep 1939 | akurat |
| 2 | Balkenkreuz inti hitam + sayap putih | Apr 1940–1945 | akurat (standar) |
| 3 | Balkenkreuz garis putih tanpa inti | akhir perang | akurat |
| 4 | Eisernes Kreuz lengan melebar | pola PD I / medali | TIDAK akurat untuk kendaraan PD II |
| 5 | Daun ek putih, 1. Panzer-Division | divisi tsb. | akurat |
| 6 | Helm putih, Großdeutschland | dari 1942 | akurat |

Tetap dilarang: swastika, rune SS, elang. Trisula 2. Pz-Div belum terverifikasi, tidak dibuat. Meriam tarik umumnya polos.
Sumber: en.wikipedia.org/wiki/Balkenkreuz; panzerworld.com/german-armor-balkenkreuz; panzerworld.com/german-unit-insignia; handgrenadedivision.com/vehicles/markings.htm; mikesresearch.com/2022/04/24/grosdeutschland-panzers-1942-45.

## Demo #2: serbuan ke tepi kota + suara peluru (5 Des 2026)

Permintaan Nanda: jarak antar-unit lebih jauh, ganti karung pasir dengan medan tepi kota, Jerman bertahan di bangunan dan reruntuhan, ada suara peluru melesat, dan cover lebih detail. `assault.tsx` (demo #1) tetap ada, tidak dihapus.

File:
- `infantry/town.tsx`: properti medan, semua digambar dari bentuk dasar.
  - rumah bata 2 lantai hancur, tampak potong-samping: dinding ujung berjendela, plester terkelupas, bekas peluru, jelaga di atas jendela, lantai atas patah, usuk atap;
  - tumpukan puing (bata, plester, balok), gerobak kayu terbalik, bibir kawah;
  - tembok kebun patah, pohon hangus, tiang telegraf, pagar sisa, kuda-kuda kawat;
  - siluet kota jauh dengan kubah gereja rusak dan asap.
- `infantry/assault2.tsx` + `assault2.mjs`: adegan 23 dtk → `out/inf/assault2/`.
- `../audio/bullets.py`: suara peluru sintetis (milik sendiri, bebas lisensi) + 2 versi mix.

Tata letak (cm dunia):

| Objek | Posisi |
|---|---|
| Regu Soviet mulai | −2180 … −1500 |
| Kawah / gerobak / tembok kebun (cover Soviet) | −500 / 40 / 900 |
| Puing G4, puing G1 | 4600, 4840 |
| Rumah A: G2 MG 42 (jendela bawah), G3 (lantai atas) | 5240 … 6050 |
| Jarak awal S1 → MG 42 | ±68 m (demo #1: ±33 m) |

Suara peluru (`bullets.py`), dua versi untuk dibandingkan:

| Versi | Urutan | Catatan |
|---|---|---|
| `_film` | bunyi tembakan → desing "ziiing" 0,10–0,35 dtk kemudian | sesuai permintaan Nanda (gaya film) |
| `_fisik` | retak peluru dulu → bunyi tembakan menyusul (jarak/343 m/dtk) | urutan fisika untuk pendengar di dekat sasaran: peluru supersonik lebih cepat dari suara |

Rincian `bullets.py`:
- Desing (sejak 5 Des 2026: `whiz_nyata`, tanpa nada) = desis pita lebar + retak supersonik. Panning bergerak sesuai arah peluru.
- Desing hanya muncul bila kamera (pendengar) berada di jalur peluru. Peluang per tembakan: MG 0,38, senapan 0,6, PPSh 0,3.
- Kecepatan moncong (dibulatkan dari Wikipedia): MG 42 ±740, Kar98k ±760, Mosin ±820, PPSh ±490 m/dtk.
- Tambahan: pantulan, kena tanah, kena bata. Semuanya dari `SCENE.impacts`, jadi waktunya sama dengan debu/serpih bata di gambar.

Batas: penembak MG 42 berdiri membidik (rig belum punya pose senjata di atas bipod/ambang jendela). Rumah digambar potong-samping supaya penembak di dalam terlihat (konvensi 2D, bukan tampak nyata).

### Tambahan 5 Des 2026 (lanjutan): helm terpental + medan sesuai lokasi peta

Helm & headshot (`man.ts`):
- Saat peluru kena kepala, helm bisa terpental ke belakang (menjauhi penembak), berputar, lalu jatuh dan diam, kadang terbalik. Peluangnya `HELMET_OFF_P` = 0,4 (keputusan desain lab, bukan statistik sejarah). Bisa dipaksa per prajurit lewat `helmetOff`.
- Kepala tanpa helm digambar dengan rambut.
- Headshot dikurangi:
  - Demo #2 kini hanya 1 headshot (S2, helm terpental). G3 diganti luka beruntun perut → dada.
  - `HIT_WEIGHTS` + `rollPart()` untuk luka acak: kepala 6%, dada 22%, perut 18%, paha 18%, lengan 16%, betis 12%, lutut 8%.

Medan (`infantry/biome.tsx`): adegan sama, latar diganti. Pilih lewat `BIOME=kota|hutan|padang|desa node lab/v4/infantry/assault2.mjs ...`. Di produksi, medan dipilih dari tag terrain lokasi di peta lewat `biomeFor(terrain)`.

| Medan | Tag terrain | Cover Soviet | Posisi Jerman | Latar jauh |
|---|---|---|---|---|
| kota | urban edge / suburb | kawah, gerobak, tembok kebun | puing + rumah bata (jendela bawah & lantai atas) | siluet kota, gereja rusak, asap |
| hutan | forest | kawah, batang tumbang, tunggul + semak | batang tumbang + bunker kayu (celah tembak) | dua lapis garis pinus |
| padang | steppe / farmland | kawah, tumpukan jerami, bangkai kendaraan generik | parit + parapet + kawat | kincir angin, elevator gandum |
| desa | village | kawah, gerobak, jerami | pagar anyaman + izba kayu | atap desa, gereja kecil |

Bangkai kendaraan di padang = siluet generik tanpa tanda, bukan tipe tertentu.

Suara komando tidak lagi diredam jarak (QC sebelumnya gagal: margin p5 1,3 dB). Sekarang hanya digeser stereo dan diredupkan frekuensi tingginya bila jauh.

## Rig infanteri MAN (5 Des 2026, permintaan Nanda: gerak lebih halus & realistis, kulit, jarak lebih jauh, reaksi luka)

Rig baru di `infantry/man.ts` (mesin) + `infantry/man_draw.tsx` (gambar). Rig v2 (`src/ww2/v2`) TIDAK diubah, hanya math & data senjata yang diimpor.

| Masalah lama (v2) | Perbaikan MAN |
|---|---|
| Lari aneh: kaki dibentuk dari jalur pergelangan + IK, lutut/pinggul terlihat dipaksa | Kaki digerakkan kurva sudut pinggul, lutut, dan pergelangan per fase langkah (interpolasi Hermite periodik). Bentuk kurva mengikuti pola umum gait: lutut menekuk ±60° saat jalan dan ±105° saat lari. Ini disetel visual, bukan data motion-capture |
| Kaki bisa meluncur | Posisi badan diturunkan dari titik kontak telapak yang "dikunci" ke tanah. Saat lari ada fase melayang |
| Warna seragam menyatu dengan wajah/tangan | Kulit dipisah (wajah, telinga, leher, tangan), 6 variasi warna kulit. Sepatu bot, helm, dan perlengkapan punya warna sendiri |
| Jarak unit dekat (±8 m) | Demo baru ±32 m, kamera mengikuti regu, potong ke gambar lebar saat baku tembak |

Kecepatan hasil simulasi:
- jalan siaga ±1,1 m/dtk;
- lari tempur ±2,6 m/dtk;
- sprint lebih cepat.

Sistem luka (`SEV` di man.ts):

| Bagian | Bobot |
|---|---|
| kepala | 1,0 (mati seketika) |
| dada | 0,6 |
| perut | 0,38 |
| paha | 0,3 |
| lutut | 0,24 |
| betis | 0,17 |
| lengan | 0,12 |

Bobot luka dijumlahkan:
- jumlah ≥ 1, atau kena kepala: mati seketika (lemas, tersungkur ke depan bila sedang lari);
- jumlah ≥ 0,55, atau kena dada: sekarat. Gerakan melemah eksponensial. Makin besar jumlahnya, makin cepat mati (τ 3,2 → 0,7 dtk);
- di bawah itu: terluka tapi sadar, menggeliat sambil memegang luka.

Pose akhir per bagian:

| Bagian | Pose akhir |
|---|---|
| paha | terlentang meringkuk, pegang paha |
| lutut | terlentang, lutut ditarik, pegang lutut |
| betis | duduk bersandar, kaki lurus, raih betis |
| perut | meringkuk tengkurap, pegang perut |
| dada | tengkurap sekarat (saat lari) / terhempas terlentang (saat berlutut) |
| kepala | tersungkur, atau rebah di atas lutut |

Gerak dan efek tambahan:
- Kena saat lari: kaki tertekuk → badan terlempar ke depan → tersungkur dengan momentum → (bila keluarga "terlentang") berguling.
- Tiap luka baru memberi hentakan.
- Senjata terlepas dan jatuh sendiri.
- Bekas luka berupa noda gelap kecil, tanpa cipratan darah (aman iklan).

Berkas:
- `infantry/assault.tsx` + `assault.mjs`: demo penyerbuan 20,5 dtk. Suara di `assault_scene.json`, dicampur lewat `lab/audio/demo_arty.py`.
- `infantry/wound_reel.tsx` + `wound_reel.mjs`: klip close-up 8 panel reaksi luka.
- `infantry/man_test.tsx`: lembar siklus jalan/lari/sprint + pose.
- `man_fam.tsx`: zoom pose luka dan filmstrip jatuh.

Batasan yang diketahui:
- Tampak samping 2D tidak bisa menampilkan "rebah miring". Meringkuk digambar sebagai terlentang atau tengkurap.
- Guling dibuat dengan refleksi cepat terhadap sumbu badan (±0,4 dtk).
- Inggris (helm Brodie) belum ada.

## Demo #3: bombardemen artileri / Katyusha ke posisi Jerman (5 Des 2026)

Permintaan Nanda: ledakan artileri di pos Jerman, kehancuran unit & objek, infanteri terpental dan terluka parah oleh serpihan/ledakan, tergantung siapa yang menyerang.

| Bagian | Isi |
|---|---|
| Pemilihan | env `ARTY=katyusha` atau `ARTY=howitzer` (kosong = demo #2 lama, tidak berubah). `ATTACKER="su"`: serangan Soviet → artileri Soviet menembak pos Jerman. Arah datang roket mengikuti penyerang. Adegan serangan Jerman (artileri Jerman ke Soviet) belum dibuat. |
| Katyusha | 11 roket jatuh dalam ±2,3 dtk (13,55–15,85 dtk), jejak asap + titik api menukik dari kiri atas. Dipadatkan untuk demo; salvo BM-13 asli 16 roket dalam 7–10 dtk per peluncur, sebaran ratusan meter. |
| Howitzer | 5 peluru 122 mm (13,3 · 14,0 · 15,0 · 15,9 · 17,2 dtk), siulan datang 1,3 dtk sebelum kena. Juga dipadatkan. |
| Efek (`fx_blast.tsx`) | kilat, bola api tak rata (inti terang → merah → asap hitam), gelombang kejut debu, paku-paku tanah/bata, 18 serpihan balistik, asap tebal ±7 dtk, kawah hangus menetap, guncangan kamera. |
| Kehancuran objek | ledakan yang menghantam tembok (y > 60 cm) melubangi lapisan bangunan lewat mask + onggok puing baru tumbuh di kaki tembok. Generik untuk semua medan. |
| Korban (`man.ts`, `Hit.blast`) | dilempar balistik menjauhi titik ledak (vx 180–800 cm/dtk, vy 160–680), anggota badan terlempar, salto bila power > 0,8, mendarat ke pose akhir, senjata & helm ikut terpental. `drop` = jatuh dari lantai atas yang runtuh. |

Keparahan (keputusan desain lab, bukan data medis):

| power | Hasil | Di demo |
|---|---|---|
| > 0,8 | tewas seketika, salto | G4 (0,95) |
| 0,5–0,8 | sekarat (τ 2,6 dtk), menggeliat lalu diam | G2 (0,7) |
| < 0,5 | roboh terluka, masih bergerak | G3 (0,45, jatuh dari lantai atas) |

Batas sengaja: tanpa potongan tubuh / darah muncrat. Luka serpihan = noda kecil seperti luka peluru. Alasan: konten grafis bisa kena batasan umur YouTube dan iklan terbatas, padahal target kita YPP + RPM US/UK.

Suara: roket datang (desis-gemuruh naik), siulan peluru artileri, ledakan (dentum 40–70 Hz + gemuruh + hujan serpihan). Semua sintetis milik sendiri (`lab/audio/bullets.py`), bebas lisensi. Mode `fisik` menunda dentum sesuai jarak/343 m/dtk.

### Desing peluru versi "resep Google AI" (5 Des 2026)

Resep dari Nanda (aslinya Web Audio API) diterjemahkan ke Python di `bullets.py` (`whiz_resep`, mode `resep`), karena video kita dirender offline: Web Audio hanya bunyi live di browser, tidak masuk MP4.

| Spek resep | Implementasi |
|---|---|
| L1 bandpass noise Q 8–12, sweep 2200 → 400 Hz dalam 0,15–0,25 dtk | ya (Q, durasi, pitch ±10 % diacak per peluru) |
| L2 retak 0,03 dtk high-pass > 3 kHz di puncak volume | ya |
| Pan acak −0,9..0,9 | ya, dan bergerak ke sisi seberang (melintas kiri↔kanan) |
| Dipicu acak saat Jerman menembak | ya, hanya tembakan Jerman yang lewat dekat kamera |

Pakai: `MODES=resep python3 lab/audio/bullets.py SCENE VIDEO OUTDIR NAMA` (default tetap `film,fisik`).

### Perbaikan desing "anak ayam" + visual lesatan peluru (5 Des 2026)

Keluhan Nanda: desing peluru terdengar seperti anak ayam. Penyebabnya: desing lama berisi **nada** (sinus + noise pita sempit Q 5–12) yang meluncur turun = cicitan. Peluru supersonik asli yang lewat dekat telinga bunyinya **retak tajam + desis udara pita lebar**, tanpa nada.

| Versi | Isi | Spectral flatness (0 = nada murni, 1 = noise) |
|---|---|---|
| lama `film` (`zip_by`) | sinus + noise Q 5, 4,2 → 1,3 kHz | 0,14 |
| lama `resep` (`whiz_resep`) | noise bandpass Q 8–12, 2200 → 400 Hz | 0,33 |
| **baru (`whiz_nyata`)** | desis datang (low-pass naik 3 → 9 kHz) + retak gelombang-N + desis pergi (low-pass turun 9 kHz → 900 Hz) | **0,56** |

Mode `film` dan `fisik` kini memakai `whiz_nyata`. Mode `resep` dibiarkan apa adanya untuk perbandingan.

Visual lesatan (`assault2.tsx`): semua tembakan (dua pihak) menggambar garis tipis bergradasi (ekor transparan → kepala terang), lebar 0,9 px. Tracer MG 42 (tiap peluru ke-3) dibuat oranye, lebar 1,5 px. Panjang garis = jarak tempuh peluru selama ¼ frame (rana 90° gaya film aksi). Contoh: MG 42 740 m/dtk @30 fps → ±6 m. Dengan begitu peluru tampak 2–4 frame lalu sampai, secepat kecepatan moncong sebenarnya.

### Efek tekstur (5 Des 2026)

`fx/texture.tsx`, semua prosedural (`feTurbulence`), tanpa aset luar → tanpa masalah lisensi. Matikan dengan env `TEX=0`.

| Lapisan | Isi | Kekuatan |
|---|---|---|
| Noda cat | noise frekuensi rendah, soft-light | 22 % |
| Serat kertas | noise halus statis, multiply | 16 % |
| Butir film | noise sangat halus, berganti tiap frame | 8 % |
| Vinyet | gelap lembut di sudut | 22 % |
| Permukaan pesawat | noda cuaca/jelaga memanjang searah aliran udara + cat terkelupas halus | 35 % / 25 % |

Dipasang di adegan serbuan (`assault2.tsx`) dan rig pesawat (`plane.tsx`). Judul/teks digambar di atas tekstur supaya tetap tajam. Biaya: render adegan 23 dtk naik dari ±2,3 ke ±7,3 menit.

## Pesawat (lab/v4/aircraft) — status 5 Des 2026

Rig pesawat tampak samping dari blueprint kiriman Nanda (batch 1: 18 gambar, 17 pesawat). Titik dibaca manual dari grid zoom (piksel blueprint, ±1 px), dikalibrasi ke panjang resmi (Wikipedia), dicek dengan overlay garis merah di atas blueprint. Blueprint, crop, zoom, overlay **hanya di scratchpad, tidak di-commit**.

Render: `node lab/v4/aircraft/render_air.mjs [id ...]` → `lab/v4/out/air/<id>.png` (60 px/m, semua skala sama) + `<id>_wire.png` (outline untuk overlay).

| id | Pesawat | Panjang (m) | Blueprint | Catatan |
|---|---|---|---|---|
| yak9 | Yak-9 | 8,55 | #02 | overlay cocok |
| yak9p | Yak-9P (1946) | 8,55 | #03 | baling & roda dari rasio Yak-9 |
| la7 | La-7 | 8,6 | #04 | overlay cocok |
| la5fn | La-5FN | 8,67 | #05 (profil warna) | roda dari rasio La-7 |
| il2 | Il-2 | 11,6 | #01 (kecil) | ±8 cm/px |
| p39 | P-39 (VVS) | 9,2 | #06 | roda tiga (slot tail = roda hidung) |
| tu2 | Tu-2 | 13,8 | #07 | identifikasi perkiraan; roda perkiraan |
| pe2 | Pe-2 | 12,66 | #08 | skala blueprint cocok ±2 % |
| il4 | Il-4 | 14,76 | #09 | roda turun perkiraan |
| po2 | Po-2 (varian kabin S-2) | 8,17 | #10 | bukan Po-2 kokpit terbuka standar |
| fw190a8 | Fw 190 A-8 | 9,0 | #11 | overlay cocok |
| bf109f4 | Bf 109 F-4 | 8,94 | #12 (kecil, dicerminkan) | roda perkiraan |
| ju87d5 | Ju 87 D-5 | 11,5 | #13 | spat roda tetap; bentang D-5 perlu cek |
| hs129b2 | Hs 129 B-2 | 9,75 | #14 | |
| he111 | He 111 H | 16,4 | #15 (gambar padat) | ±2 px |
| ju88g6 | Ju 88 G-6 | 15,5 (airpages.ru) | #16 (decal sheet buram) | antena FuG 220 belum; roda perkiraan |
| fw189 | Fw 189 A | 12,03 | #18 (+#17 cek kanopi) | twin-boom: boom dekat + gondola |

Aturan: tanpa swastika/SS/elang; pesawat Jerman hanya Balkenkreuz di badan, sirip polos.
Sisa: kerangka kanopi, knalpot, antena radar Ju 88, boom jauh Fw 189, animasi terbang (pitch/bank), batch blueprint berikutnya.

## Animasi pesawat (5 Des 2026)

File: `lab/v4/aircraft/airscene.tsx` + `airscene.mjs` (render), audio `lab/audio/air.py` (sintetis, lewat `demo_arty.py`: LUFS −14, true peak ≤ −1 dBTP).
Pakai: `AIR=attack|dogfight node lab/v4/aircraft/airscene.mjs --demo --clean`, lalu
`python3 lab/audio/air.py lab/v4/out/air/scene_<mode>/audio_scene.json lab/v4/out/air/scene_<mode>/<mode>_silent.mp4 lab/v4/out/air/scene_<mode> <mode>`.

| Scene | Durasi | Isi |
|---|---|---|
| `attack` | 16 dtk | 2× Il-2 menukik dangkal ±25° dari 190 m ke ±60 m, kanon ke flak 2 cm (t 5,9–6,9), RS-82 ke 2 truk (6,5–7,8), bom lepas t 7,3 (titik jatuh balistik = posisi Pak 40), flak 2 cm membalas + kepulan 88 mm |
| `dogfight` | 18 dtk | Yak-9 mengejar Bf 109 F-4: tembakan pertama meleset (2,2 dtk), Bf 109 Immelmann (setengah loop + roll), tembakan kedua kena (9,0–9,6), asap 9,3, api 10,3, Bf 109 jatuh menukik; Yak-9 menanjak menjauh. Latar paralaks 0,5: La-7 vs Fw 190 |

Model mesin:
- Jalur terbang = integrasi segmen {durasi, kecepatan m/s, laju belok °/dtk, roll}. Roll digambar lewat scaleY = cos(roll); terbang ke kiri tegak = roll 180°.
- Peluru: garis tipis sepanjang jarak tempuh selama rana 90° (0,25/FPS), tracer tiap peluru ke-2, kilat moncong 0,05 dtk.
- Asap/api pesawat rusak = sampel posisi masa lalu sepanjang lintasan (jejak ikut melengkung), tanpa gore.
- Audio: nada baling-baling (rpm × reduksi × bilah) + harmonik pengapian + derau, Doppler dari laju perubahan jarak, waktu tempuh suara r/343, peredaman 1/r dan peredaman treble oleh jarak.

**Kejujuran skala (wajib disebut kalau dipakai di video):** posisi dan kecepatan pakai m/s nyata, tetapi sprite diperbesar (serangan 3×, dogfight 2×) dan jarak antar pesawat/durasi manuver dipadatkan supaya terbaca. Bukan rekonstruksi pertempuran tertentu. Karakter suara mesin = perkiraan dari data mesin, belum dibandingkan dengan rekaman asli.
Belum: tanpa narasi; latar La-7 vs Fw 190 hanya sekilas; belum ada kru/penembak flak; tidak ada lambang selain Balkenkreuz di badan.

## Scene sinema udara v2 (5 Des 2026) — `lab/v4/aircraft/airscene2.tsx`, `lab/v4/fx/cine.tsx`, `lab/audio/air2.py`

Permintaan Nanda: lebih zoom, latar semi-realistis (awan, langit, sinematik 2D), aturan kamera per jenis serangan, asap knalpot, desing `whiz_nyata`, suara khusus Stuka.

| Scene (`AIR2=`) | Dur | Lingkungan | Kamera | Suara khusus |
|---|---|---|---|---|
| `dogfight` | 17 dtk | di atas awan ±3.200 m, **tanpa tanah** (lautan awan perspektif) | ikut pasangan Yak-9/Bf 109, lalu ikut Bf yang jatuh | desing `whiz_nyata` saat peluru lewat < 45 m dari kamera |
| `attack` | 15 dtk | darat (ladang perspektif) | zoom ke Il-2, lalu tahan di target | roket RS-82, bom kecil, flak, 37 mm |
| `stuka` | 15 dtk | darat + kumulus | shot 1 ikut Stuka (roll-in), potong ke darat, dorong-masuk pelan sampai bom jatuh | **sirene Jericho** (hanya aktor `siren: true`), nada naik dengan kecepatan; DShK menembak ke atas |
| `bomber` | 9,3 dtk + 7 dtk kota | di atas awan ±4.200 m | sorot formasi 3× Il-4 dulu (ruang bom terbuka), tilt turun, putih → **transisi ke kota** | klak pelepas bom; di kota: siulan bom + ledakan FAB-100 beruntun (assault2 `ARTY=bomb`) |

Render: `AIR2=<m> node lab/v4/aircraft/airscene2.mjs --demo --clean --part k/4` (4 proses, k=0..3) lalu `--encode --clean`.
Audio: `python3 lab/audio/air2.py lab/v4/out/air/cine_<m>/audio_scene.json <m>_silent.mp4 OUTDIR NAMA`.
Klip kota: `ARTY=bomb node lab/v4/infantry/assault2.mjs --clean --range 12.6,19.6 [--part k/4]` lalu `--range 12.6,19.6 --encode`.

Catatan jujur:
- Ukuran pesawat dipaksa minimal 120–170 px di layar (bukan skala asli) dan jarak kejar dogfight dipadatkan (±75 m) supaya terbaca.
- Waktu jatuh bom pembom (±28 dtk dari 4.200 m) dipadatkan lewat potongan ke kota.
- Klip kota masih gaya infanteri flat 2D; disamakan hanya lewat letterbox + grade warna + vignette, belum semi-realistis penuh.
- Karakter sirene Jericho dan mesin = PERKIRAAN dari spesifikasi (rpm, reduksi, bilah), belum dibandingkan dengan rekaman asli.
- Semua audio udara sintetis milik sendiri; klip kota memakai SFX/VO ElevenLabs (lisensi pending → lab saja).

## Scene sinema udara v3 "Realistic 2D" (5 Des 2026) — `lab/v4/aircraft/airscene3.tsx`, `lab/v4/fx/real.tsx`, `lab/audio/air3.py`

Perintah: `AIR3=konvoi|staffel node lab/v4/aircraft/airscene3.mjs --demo --clean --part k/4` (k = 0..3 paralel), lalu `--encode --clean`.
Suara: `python3 lab/audio/air3.py lab/v4/out/air/cine3_<m>/audio_scene.json <m>_silent.mp4 OUT NAMA`.

| Bagian | Isi |
|---|---|
| Kamera | Model lensa nyata: f (px) / S (px/m) = jarak ke subjek; lateral -> kedalaman z. Skala darat:udara tetap 1:1 (Ju 87 11,1 m, T-34 6,7 m, Opel 6,0 m). |
| `real.tsx` | Tanah realistis: petak ladang trapesium perspektif (juga dari ketinggian 2 km), barisan pohon berlapis, desa izba, tiang telegraf, jalan tanah beralur, kabut cakrawala, rumput DOF di depan. Kendaraan: Opel Blitz, ZiS-5, T-34/76 1943, Flak 38, 61-K, DShK. |
| Konvoi (15 dtk) | Il-2 menembak dari moncong meriam (bug "tembak dari buntut" diperbaiki: kilatan di posisi senjata saat ini, ekor tracer tidak boleh di belakang moncong), roket, 5 truk bergerak. |
| Staffel (43 dtk) | 4 Kette x 3 Ju 87 D-5. Kette 1: V -> echelon, rem tukik, roll terbalik, tukik 72/80/88°, garpu bom, lepas ±650 m, pull-out, turun -28° ke ketinggian pohon, zig-zag, kumpul. Giliran tiap 3,5 dtk. Kette 2–4 dipadatkan di latar. |
| `air3.py` | Kedalaman nyata per pesawat, mesin + sub + letupan knalpot + angin tukik, sirene chorus 3 suara + formant, DShK/37 mm + ledakan udara, SC250 dengan dentum sub. |

Catatan jujur: tetap 2D tampak samping (foreshortening 3D penuh tidak ada), lentur sayap saat pull-out tidak ditampilkan, Kette 2–4 dipadatkan, semua suara sintetis perkiraan. Video referensi (mp4) dari Nanda belum diterima di container.

## Update 5 Des 2026: StukaAudioEngine, rig Ju 87 2.5D, unit AA

| File | Isi |
|---|---|
| `lab/v4/audio/StukaAudioEngine.ts` | Web Audio API. Mesin Jumo 211 (saw + triangle 45–110 Hz → lowpass 250 Hz Q 2,2, noise coklat knalpot, noise pink baling-baling). Sirene Jericho (2 saw, detune +4..8 Hz, 350 → 1.600 Hz eksponensial, tremolo 15–25 Hz, gema konvolusi + delay 0,42 dtk). Doppler = DelayNode r/c (dibatasi lajunya, lompat saat cut). Input: airspeed, diveAngle, roll, posisi relatif kamera. Mode real-time `update()` dan offline `schedule()`. |
| `lab/v4/audio/render_stuka.mjs` | Render offline (OfflineAudioContext di Chromium) dari `audio_scene.json` → WAV. |
| `lab/audio/air3.py --stuka WAV` | Mesin/sirene Ju 87 diganti WAV di atas, RMS disamakan dengan versi internal. |
| `lab/v4/aircraft/ju87rig.tsx` | Rig multi-bagian: badan, sayap kiri/kanan W terbalik, ekor, kanopi, rem tukik, roda; roll/yaw/elevasi. Uji: `node lab/v4/aircraft/test/rigsheet.mjs`. |
| `lab/v4/fx/aa.tsx` | 13 unit AA tampak samping (FlaK 38, Flakvierling 38, 3.7 cm FlaK 36/37, 8.8 cm FlaK 36, Sd.Kfz. 10/4, Sd.Kfz. 7/1, Möbelwagen, Wirbelwind, 72-K, 61-K, 52-K, DShK tripod, M17). Traverse + elevasi dijepit per senjata, kilatan moncong sinkron jadwal tembakan. Uji: `node lab/v4/fx/test/aasheet.mjs [aim,..] [fire]`. |

Catatan jujur: ukuran AA = perkiraan dari dimensi umum, belum dicocokkan garis per garis dengan 3-view. Referensi gambar Nanda hanya dipakai untuk proporsi, tidak disimpan di repo. ZSU-37 tidak dibuat (produksi 1945, praktis tidak bertempur di PD II). Möbelwagen/Wirbelwind = 1944, jangan dipasang di adegan 1941–43.

## Audio Stuka cocok-referensi (5 Des 2026)

`lab/audio/stuka_match.py` mengukur 3 rekaman referensi (disediakan Nanda; **tidak di-commit**, hanya dipakai untuk analisis) lalu membangkitkan ulang sirene dengan sintesis sendiri (aditif + noise ber-EQ). Yang disimpan hanya parameter ringkas di `lab/audio/stuka_match_params.json`.

- `python3 lab/audio/stuka_match.py fit <dir_ref>`: fitting + WAV hasil ke `lab/v4/out/audio/match/` + `report.json`.
- `python3 lab/audio/stuka_dive_v2.py`: versi 8 dtk siap pakai (`lab/v4/out/audio/stuka_dive_v2.wav`).

Metrik (segmen target, mono, RMS disamakan): LTAS (korelasi pita 1/3 oktaf), MEL (korelasi log-mel per 100 ms), F0 (% frame dalam ±50 cent), ENV (korelasi loudness 100 ms). Skor = rata-rata ×100.

| Segmen | Sumber | LTAS | MEL | F0 | ENV | Skor |
|---|---|---|---|---|---|---|
| dive_rise | ref1 4–14 dtk | 0,996 | 0,940 | 92,3 % | 0,997 | **96,4** |
| scream_a | ref3 15–25 dtk | 0,984 | 0,913 | 100 % | 0,940 | **95,9** |
| scream_b | ref2 21–26 dtk | 0,968 | 0,902 | 100 % | 0,994 | **96,6** |

Kalibrasi kejujuran: stuka_dive.wav v1 vs segmen yang sama 24–59; rekaman asli vs rekaman asli lain 53; rekaman yang sama digeser 0,3 dtk MEL 0,92–0,95 (plafon MEL). Uji hold-out (ref3 25–35, tidak dipakai fitting): LTAS 0,972, MEL 0,900, F0 94,6 %, tapi ENV −0,41 → timbre dan nada terbawa, kontur volume spesifik segmen. ref2 hold-out gagal (LTAS 0,52, ganti adegan).

Temuan: nada dasar sirene di rekaman ±205→255 Hz (harmonik sampai ±2,5 kHz), bukan 200→1150 Hz seperti brief v1. Ada sirene kedua ±0,7–0,8× (pesawat lain) dan denyut amplitudo 50–77 Hz.

## Tembakan AA cocok-referensi (6 Des 2026) — `lab/audio/aa_match.py`, `aa_shot.py`
Referensi dari Nanda (film Flakvierling 38 + cuplikan game; TIDAK di-commit, hanya diukur). Yang di-commit hanya parameter ringkas `aa_match_params.json`.

| Segmen | Skor (sama onset) | Generator (waktu tembak sendiri) | Plafon orakel |
|---|---|---|---|
| Flakvierling 38, film | 95,8 | 94,7 | 95,0 |
| 2 cm FlaK 38, game | 89,6 | 88,9 | 89,6 |
| 2 cm Flakvierling, game | 94,8 | 94,3 | 93,7 |
| 3,7 cm FlaK 37, game | 90,2 | 88,1 | 86,9 |

Kalibrasi: `air.shot` lama 33–56; rekaman senjata lain 58–88. Hold-out: model dari paruh-1 Flakvierling game vs paruh-2 = 85,8; paruh-1 asli vs paruh-2 asli = 84,6.
Target 97 tidak tercapai: model sudah setara plafon orakel. Melewatinya butuh menyalin sampel audio referensi (aset game/berhak cipta), jadi tidak dilakukan.
Pemetaan di `air3.py`: "37" ← FlaK 37, "20" dari darat ← FlaK 38. DShK 12,7 mm dan meriam pesawat tetap `air.shot` lama (tidak ada referensi). `AA_OLD=1` = versi lama untuk A/B.

## Mesin umum dari mesin Ju 87 cocok-referensi (6 Des 2026) — `lab/audio/engine_match.py`, `engine_ref.py`, `ju_engine_ref.py`
Referensi = 3 short Stuka yang sama dengan referensi sirene (tidak di-commit). Jendela tanpa sirene & tanpa narasi:
eng_a ref2 0,15–4,4 dtk (f0 ≈ 91 Hz), eng_b ref3 3,3–9,0 dtk (f0 ≈ 71 Hz). Dikecualikan: nada tetap 270/311/498 Hz yang identik di dua video (kemungkinan musik latar) dan bagian bernarasi.

| Uji (metrik sirene: LTAS, MEL, F0, ENV) | eng_a | eng_b |
|---|---|---|
| Fit penuh (termasuk kontur level referensi) | 98,1 | 95,9 |
| Loop generik, timbre (rata-rata LTAS+MEL) | 96,6 | 94,5 |

Mesin umum = loop eng_a diputar dengan laju = rasio frekuensi lintas-bilah pesawat terhadap Jumo 211J (83,9 Hz): Yak-9 1,034, Bf 109F 0,962, Il-4 0,945, La-7 0,904, Il-2 0,895, Fw 190A 0,773. Suaranya sama, hanya pitch beda.
Geser harmonik dengan EQ bodi tetap diuji dan lebih jauh dari referensi (eng_b −12%: 86,4), jadi tidak dipakai.
`air3.py`: semua mesin pakai `engine_ref` (level sama dengan versi lama, angin tukik tetap). `ENGINE_OLD=1` = versi lama.
Staffel: `ju_engine_ref.py` → `siren_v2.py ... stuka_engine_v3.wav ju_engine_ref.wav` (argumen ke-6 = mesin pengganti) → `air3.py --stuka stuka_engine_v3.wav`.

### AA v2 "butir" (6 Des 2026, koreksi telinga Nanda) — `lab/audio/aa_grain.py`
Keluhan: grafik cocok tapi bunyi beda; vierling film = "boom boom" berat dan sangat cepat, vierling game = ringan, sedangkan versi aa_match terdengar seperti mesin.
Penyebab: satu aliran derau kontinu untuk semua tembakan, sehingga bentuk gelombang versi kita untuk film dan game hampir identik, tanpa saturasi.
Perbaikan: tiap tembakan jadi butir sendiri (derau baru + cetakan), dentuman koheren opsional, dan saturasi tanh yang dicocokkan ke sebaran amplitudo.
Indeks berat (0 berat … 1 ringan) = rata-rata faktor puncak (4–20 dB) dan porsi waktu bass < 250 Hz menyala (0,8–0,2). Indeks pertama berbasis pusat frekuensi gagal memisahkan (0,23 vs 0,27).

| Segmen | Berat asli | aa_match | aa_grain | Skor aa_grain (6 metrik) |
|---|---|---|---|---|
| Flakvierling film | 0,08 | 0,55 | 0,11 | 93,3 (aa_match 74,9) |
| Flakvierling game | 0,77 | 0,68 | 0,71 | 89,8 |
| FlaK 38 game | 0,81 | 0,82 | 0,81 | 79,7 |
| FlaK 37 game | 0,71 | 0,61 | 0,71 | 88,9 |

6 metrik = LTAS, SHAPE, ATTACK, RHYTHM + AMPDIST (sebaran amplitudo) + BERAT. `aa_shot.py` sekarang memakai aa_grain.

## Konvoi v2: POV musuh, 3 Stuka (6 Des 2026)
Arahan Nanda: audiens = musuh yang diserang. Il-2 dikeluarkan dari adegan ini (versi lama tetap ada: `AIR3=konvoi_il2`).
- Visual (`airscene3.tsx` KONVOI): kamera numpang truk ekor kolom Soviet. Satu Kette Ju 87 D-5 tukik landai 30° dari 470 m, lepas SC 250 di ±110 m, lewat di atas kepala. Bom menghantam kepala kolom (±160 m di depan) **1,50 dtk** setelah pesawat #1 lewat. Jeda antar-ledakan acak berbenih: **0,89 dtk** dan **1,25 dtk**. Jarak lateral dinamis (makin dekat makin besar).
- Audio (`lab/audio/pov.py`):
  - mesin Stuka khusus = eng_b pada pitch asli (~71 Hz lintas-bilah), dihaluskan + derau bernada (harmonik 1–4 + rengekan baling-baling);
  - whoosh lewat kepala, gema tertinggal (pantulan pohon 0,35 dtk, ekor ±1,6 dtk);
  - filter gelap di semua bunyi: bass +3 dB, treble −5 dB, LP 6,5 kHz, saturasi, reverb gelap, drone detik kecil 55/58,3 Hz + sub 38 Hz sampai bom pertama, "telinga budek" LP 700 Hz ±1,8 dtk.
- Kemiripan timbre mesin dipoles vs eng_b ref (LTAS/MEL/F0):

  | Versi | LTAS | MEL | F0 |
  |---|---|---|---|
  | Mentah | 0,962 | 0,928 | 1,00 |
  | Dipoles 0,35 | 0,963 | 0,928 | 1,00 |

  ENV tidak dipakai karena loop sengaja diratakan.
- QC: konvoi −13,3 LUFS / −2,0 dBFS; trailer −13,8 LUFS / −1,5 dBFS.
- Pakai: `python3 lab/audio/pov.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR NAMA` (`pov.py score REF_DIR` untuk skor mesin).

## Konvoi v3: pos pertahanan Soviet + formasi utuh (6 Des 2026)
Koreksi Nanda: tanah latar terlalu kosong, adegan AA kurang berkesan, formasi Stuka pecah.
- Target darat jadi pos pertahanan (`lab/v4/fx/post.tsx`, prosedural):
  - truk ZiS-5 parkir di bawah jaring kamuflase, T-34 parkir;
  - bunker kayu-tanah, parit + karung pasir, tenda, drum BBM, peti;
  - cincin karung pasir untuk 61-K & DShK;
  - izba + hutan cemara/birch berlapis di belakang.
  - Opel Blitz (truk Jerman) dikeluarkan dari pihak Soviet.
- Formasi: Kette echelon rapat 25 m sampai giliran. #1 mendorong hidung dulu, #2 menyusul 0,89 dtk kemudian, #3 menyusul 1,25 dtk setelah #2. Titik tukik ikut bergeser, jadi tiap bom kena sasaran berbeda: truk parkir, bunker, pos AA belakang.
- Shot:
  1. establishing pos;
  2. close-up 61-K menembak (pos AA depan, kamera di sini);
  3. dongak ke Kette + tracer & ledakan 37 mm;
  4. lewat di atas kepala;
  5. kamera mengejar tiap ledakan;
  6. sisa pos terbakar.
- QC: konvoi −14,3 LUFS / −2,0 dBFS; trailer −13,9 / −1,5.

### AA satu tembakan (6 Des 2026, lab/audio/aa_single.py)
- Permintaan Nanda: 1 tembakan saja (bukan rentetan): boom berat (vierling_hist, aa1) dan boom ringan (vierling_game, aa2). Rentetan dibuat SETELAH dua tembakan ini disetujui.
- Referensi tidak punya tembakan terisolasi (jeda terpanjang 0,1 dtk). Dekonvolusi v1 gagal (h datar). Cetakan lama aa_grain ternyata tanpa serangan (datar ±120 ms).
- v3 = boom parametrik 4 pita (0-250, 250-1k, 1k-4k, 4k+), dicocokkan dengan pencarian acak pada skor3 (LTAS, SHAPE, ATTACK, AMPDIST, BERAT) dengan tembakan diletakkan di onset referensi. Hanya angka disimpan (aa_single_params.json); audio referensi tidak di-commit.
- Skor: ringan 89,9 (indeks berat 0,77 = ref 0,77). Berat 68,4 (indeks berat 0,53 vs ref 0,08: masih terlalu ringan, karena "berat" di referensi sebagian berasal dari bass yang terus menyala di rentetan).
- Hasil WAV/MP3 di scratchpad (aa_single/), tidak di-commit.

## AA berat: Flak 88 satu tembakan (6 Des 2026, `lab/audio/flak_heavy.py`)
Koreksi Nanda: boom berat v3 (vierling 20 mm) kurang berat, tidak intimidatif. Acuan baru = 8,8 cm Flak.
- Tidak ada rekaman referensi 88 → disintesis dari fisika (bukan dicocokkan): pulsa Friedlander + saturasi, dentum sinus 62→31 Hz + sub 24 Hz, badan 110–700 Hz (supaya terdengar di speaker HP), retak supersonik, hentak recoil + blok sungsang, selongsong, gemuruh ±2,5 dtk, gema medan 0,42/1,1/1,9 dtk.
- Pita energi 1 dtk pertama: <120 Hz −2,3 dB, 120–600 −5,3, 0,6–3k −9,5, >3k −22,9. Ekor: 0,3–1 dtk −14,5 dB, 1–2,5 dtk −24,4 dB.
- File dipisah: `FLAK88_satu_tembakan` (berat) dan `VIERLING_RINGAN_satu_tembakan` (ringan, tetap v3). Rentetan menunggu persetujuan.
- Sumber spesifikasi: Wikipedia "8.8 cm Flak 18/36/37/41" (820–840 m/s, 15–20 tembakan/menit).

## Ju 87 G memburu kolom T-34 (6 Des 2026, `AIR3=tank`)
- Medan no man's land musim dingin (`RealGround snow`): salju tipis berlumpur, langit mendung, kawah, pohon gundul/patah, kawat berduri, bangkai Jerman tanpa marka (Panzer IV, Sd.Kfz. 251, Opel Blitz; `post.tsx` wpz4/wht/wtruck).
- Kolom 5 T-34 maju 5 m/s. Kette 3 Ju 87 G (gondola BK 3,7 di bawah sayap) datang dari belakang dalam echelon, tukik landai 20° bergiliran (1,17 dtk), tembak 420→160 m, 2,6 tembakan/dtk; tiap pesawat mengincar T-34 berbeda (belakang, tengah, kepala). Tembakan ke-4 menembus dek mesin → tank terbakar dari dalam (bola api, bunga api, asap hitam).
- Audio `lab/audio/tank_hunt.py`: mesin eng_b dipoles (tanpa sirene), BK 3,7 dari `flak_heavy.BK37`, hantaman AP ke baja/lumpur, diesel V-2 + rantai T-34, api + letupan amunisi.
- Perkiraan tanpa sumber primer: sudut tukik 20°, kec. peluru ±1.100 m/s, laju tembak. Sumber jarak tembak dekat & "beberapa tembakan per lintasan": The Armory Life "Tank-Busting Stuka: The Ju 87G". Jumlah peluru per laras diperdebatkan (6 vs 12).
- Render: `AIR3=tank node lab/v4/aircraft/airscene3.mjs --demo --clean --part k/4` lalu `--encode --clean`; suara `python3 lab/audio/tank_hunt.py lab/v4/out/air/cine3_tank/audio_scene.json lab/v4/out/air/cine3_tank/tank_silent.mp4 lab/v4/out/air/cine3_tank tank_cine3`.

### Update 6 Des 2026: flatting + resep SFX Nanda (`lab/audio/ww2_sfx.py`)
- Ju 87 G setelah menembak: pull-out ke datar ±18–20 m dan terbang rendah di atas kolom dengan liuk kecil (sebelumnya naik lagi).
- `ww2_sfx.py`: generator per resep Nanda: `generate_stuka_flyby`, `generate_bk37_cannon`, `generate_german_flak88`, `generate_soviet_aa`, `generate_allied_bofors`, plus `stuka_engine_hook` untuk adegan. Master BS.1770-4 (K-weighting + gating) ke −14,8 LUFS, limiter look-ahead pada puncak oversampling 4x, TP ≤ −2,3 dBTP. Semua 7 file demo lolos (−14,8…−15,0 LUFS, TP −2,4…−2,9).
- Adegan tank dua versi: A (mesin eng_b cocok-referensi + BK37 flak_heavy) dan B (resep). `SFX=resep python3 lab/audio/tank_hunt.py ...`; master akhir lewat `ww2_sfx.master`.
- Catatan: encoder AAC menaikkan puncak 1–4 dB pada materi yang dilimit keras, jadi ceiling sebelum encode diturunkan (A −6,5, B −3,5) supaya MP4 akhir ≤ −2,3 (A −14,9 LUFS / −2,8 dBTP, B −14,9 / −3,0).
- Karakter AA "per faksi" (Soviet kering-metalik, Sekutu bulat) = pilihan desain suara supaya mudah dibedakan, bukan klaim akustik historis.

### Update 6 Des 2026 (2): sinematografi medan + generator audio tempur
**Visual (`lab/v4/fx/terrain.tsx`, `terrain_tex.py`; aktif hanya di mode `snow`/AIR3=tank)**
- Tanah "anti-flat": petak ladang diganti tekstur PBR yang dibake (`python3 lab/v4/fx/terrain_tex.py`): fBm periodik multi-skala sebagai peta tinggi -> normal -> difus matahari rendah (azimut 325°, elevasi 16°) + specular Blinn-Phong dari roughness. Lumpur basah berkilau, salju/debu matte. Ditempel sebagai pattern dunia (meter) di ±60 pita kedalaman (rasio 1,09) dengan foreshortening nyata, LOD jauh, dan detail dekat (kerak salju, gumpal, rumput kering stepa) via soft-light.
- Catatan teknis: filter lighting SVG langsung (feDiffuseLighting) GAGAL di sini karena skala anisotropik pita perspektif (normal dihitung per piksel layar -> garis-garis). Jadi shading dibake di Python.
- Detail mikro dunia: kawah (bibir, lumpur, genangan), jejak rantai tank, semak, rumpun hutan gundul dari udara (siluet garis hutan dimatikan saat kamera > 60 m).
- Atmosfer: haze satu gradien kontinu, 3 lapis kabut tipis hanyut (paralaks), cahaya rendah hangat menembus mendung, bayangan panjang tank/bangkai.
- Asap: kolom asap hitam bervolume (30 puff gradien lembut + displacement turbulensi, angin ke kanan) untuk T-34 terbakar dan ±3 bangkai Jerman yang masih membara (terlihat juga dari udara).
- Kamera: getaran mendadak per tembakan BK 3,7 (sebanding jarak kamera ke moncong), handheld naik saat menukik, motion blur latar dari kecepatan pan (rana 180°), DoF tipis di shot telefoto, motion blur bilah baling-baling (8 sampel sudut, sapuan ±97° pada 1.500 rpm). Grade dokumenter: desaturasi ±45 %, dingin.
**Audio (`lab/audio/generate_battle_audio.py`)**
- 15 WAV 48 kHz/24-bit ke `audio_output/` (tidak di-commit), semuanya -14,8 ±0,2 LUFS dan TP <= -2,43 dBTP, diukur ulang dari file 24-bit (cek silang ffmpeg ebur128 cocok).
- Baru: Flak 38 20 mm, M1 90 mm, AP ricochet, kolom T-34 lewat (diesel V-2 + rantai), api + cook-off, montase 22 dtk. Laju tembak = perkiraan (Wikipedia), belum sumber primer.

## Order Bagration AV (6 Des 2026) — pelacak: `lab/v4/BAGRATION-AV-PLAN.md`, spesifikasi + cek fakta: `lab/v4/BAGRATION-AV-SPEC.md`
- **Audio** `python3 lab/audio/bagration_sfx.py` -> `audio_output/bagration/` (10 WAV 48 kHz/24-bit, -14,8 LUFS, TP <= -2,3; laporan `laporan_loudness.json`). Sintesis sendiri, tanpa sampel.
- **Atmosfer 2.5D** `lab/v4/fx/atmos.tsx`: vignette G (dihitung dari lintasan: n = v·dθ/dt/g + cos θ, dibagi cos roll), guncangan pull-up, debu 3 lapis, bunga api balistik, rim light hangat (blend screen), jelaga + abu foreground, recoil + selongsong 20/23 mm. Aktif di `AIR3=staffel|konvoi_il2|bnz|level` (`ATMOS=0` mematikan). Asap unit terbakar di adegan ini memakai `SmokeColumn` (volumetrik) dari `terrain.tsx`.
- **Adegan baru**
  - `AIR3=bnz` (18 dtk): boom-and-zoom generik See–Decide–Attack–Break. Bf 109 (siluet F-4 sebagai pengganti G-6) dari arah matahari, push-over, tukik 30°, pull-out ±4–5 G, rentetan ±0,75 dtk dari ±110 m, zoom climb. Yak-9 kena, berasap, turun. Tanpa nama pilot.
  - `AIR3=level` (24 dtk): Kette He 111 formasi V, 8 × SC 50 per pesawat berselang 0,12 dtk, ledakan berjalan (carpet). Grade senja. Ketinggian dipadatkan ke 700 m; Juni 1944 serangan bomber Jerman umumnya malam (ilustratif).
- Batasan jujur: tampak samping 2.5D (bukan 3D penuh); recoil 0,12 m dilebihkan supaya terbaca; rim light = tumpahan cahaya radial, bukan normal per piksel.

## Peta isometrik Bagration (6 Des 2026)
`node lab/v4/map/isomap.mjs --still 0,12.8` atau `--demo --part k/N` + `--encode` → `lab/v4/out/map/isomap_silent.mp4` (44 dtk). Spesifikasi: `longform/bagration/visual-blueprint.md` §1. Garis depan skematis (status K) sampai Q1 dicocokkan dengan peta operasional.

## Adegan 2.5D Bagration SC-04 / SC-07 / SC-09 (6 Des 2026) — `lab/v4/scenes/bagsc.tsx`
`BSC=sc04|sc07|sc09 node lab/v4/scenes/bagsc.mjs --still 1.5,6` atau `--demo --part k/N` lalu `--encode` → `lab/v4/out/scenes/<sc>/<sc>_silent.mp4` (10 dtk, 30 fps, bisu).
| Adegan | Isi | Catatan jujur |
|---|---|---|
| SC-04 | 15 M-30 telefoto (f 1800), terdekat besar di kiri, baris menyusut ke cakrawala; 3 gelombang salvo kiri→kanan; kilatan baterai jauh; kru tanpa senapan (pengisi jongkok + pembawa peluru) | asap masih "bola" di meriam jauh (blur ikut skala) |
| SC-07 | jalan pinggir hutan penuh 44 bangkai (Opel/ZiS-5, leFH 18/sFH 18 tertinggal, kereta kuda), kolom asap, Il-2 melintas rendah t 4,6–7,4; Dutch angle 0→17° (0,3–1,2 dtk) | bangkai menumpuk di tengah (jalan lurus ke kedalaman) |
| SC-09 | satu prajurit Jerman siluet FG (tangan kosong) vs 2 lajur T-34-85 menyusut ke cakrawala, matahari rendah, debu | prajurit ±37% tinggi frame (blueprint minta 55%); T-34-85 = siluet sederhana proporsi nyata |
Bug yang diperbaiki: `style transformOrigin` + atribut `transform` dobel memutar layer Dutch (sudut putih terbuka) → kini translate-rotate-scale-translate.
| SC-01 | rel hutan malam: partisan siluet bertopi menyalakan sumbu, 3 ledakan jauh di balik pinus 3 lapis, bintang, kabut tanah | rel 1520 mm; bantalan agak "bertangga" di dekat kamera |
| SC-06 | rawa Pripyat: kabut per-kedalaman, jalan gelondong, 2 zeni memikul balok (siklus 3,2 dtk), regu infanteri + tank muncul dari kabut | tank = T-34/76 (blueprint: tank ringan, aset T-70 belum ada); kaki zeni tampak sedikit melayang |
| SC-08b | Berezina senja: jembatan kayu darurat, truk Opel + kereta kuda + pejalan kaki merayap ke barat, pantulan air beriak, kabut sungai | overlay sketsa 1812 tidak dibuat (butuh gambar berlisensi) |
| SC-08 | jalan hutan siang berasap: kolom Jerman (truk, prajurit, StuG III G siluet proporsi nyata) mundur ke barat; Il-2 menukik t 3,2–6,0; ledakan RS t 5,0 + kolom asap | prajurit berjalan memanggul senapan; lantai depan kosong |
| SC-04b | parit Jerman: lampu minyak berayun (satu sumber, gelap 85–95%), 7 gempuran dengan kilat dari bukaan atap, tanah jatuh, kabel putus, 2 prajurit merunduk | latar papan agak rata/berulang |

**Koreksi 6 Des (teguran Nanda): pakai unit hasil riset, bukan gambar ulang.** SC-08 kini memakai StuG III G + Sd.Kfz. 251 dari fleet lab v3 terukur (`lab/v3/fleet/fleet_vehicle.tsx`, dipisah dari `render_fleet.tsx` tanpa mengubah output: sha256 18 kendaraan identik). SC-06 memakai SU-76M dari `src/ww2/vehicles.tsx` (font Remotion di-stub saat bundling lab). T-34-85 belum ada di pustaka riset → siluet SC-09 masih buatan sendiri (perlu diukur dari referensi seperti fleet). Video lama disimpan `*_silent_v1.mp4`.

| SC-02 | `sc02` | tank tiruan: papan bergambar T-34 (pustaka `t34_76`), kamera memutar 150° (t 2,5–8,5) sampai terlihat sisi belakang triplek, reng, tiang penyangga; regu menarik jaring kamuflase |
| SC-03 / 03b | `sc03`, `sc03b` | ruang intel chiaroscuro, tangan tanpa wajah memasang pin: Soviet (merah, depan balkon Belarus) vs Jerman (biru + panah di selatan) |
| SC-09b | `sc09b` | hutan berkabut timur Minsk: senapan ditumpuk berdiri, kain putih di dahan, kamera meluncur pelan |
| SC-10 / 10b | `sc10` | parade tawanan Moskow: kolom 10×20 lewat kiri→kanan tanpa senjata, kerumunan, truk penyiram (ZiS-5 + tangki) mencuci aspal; desaturasi |
| Babak 1 dual-mode | `b11` `b12` `b13` `b13b` `b14` | 2D murni (war2d.tsx): rel malam · front 1941–43 + 25 divisi X · harapan OKH ke selatan + balkon + Feste Plätze · desa terbakar diam · flash-forward animasi unit lab (ML-20, T-34 terukur, Il-2, StuG III G/Sd.Kfz. 251 fleet, Pz IV H, tawanan Moskow) + judul I. THE LIE |
| Transisi | `trzoom` `trzoomv` `trflash` | A→B Blueprint-to-Reality Zoom (ke parit / ke Khatyn) · B→A Artillery Flash Wipe (ke front awal Juli) |
| SC-04 2D | `art2d` | baterai fajar 2D murni: formasi selang-seling 3 baris (M-30 + ML-20 riset), recoil, kru, selongsong jatuh ke lumpur |
| SC-02 2D | `tb2d` | tank papan 2D murni: 3 baris selang-seling, jaring, potong ke sudut balik (triplek + reng + tiang) |
