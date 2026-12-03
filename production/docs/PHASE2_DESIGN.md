# Phase 2: Rancangan untuk Review (3 Des 2026)

Status: **RANCANGAN. Belum ada implementasi besar.** Yang sudah dikerjakan hanya audit baca-saja: 2 sheet audit + 1 skrip ukur foot-slide. Tidak ada aset lama yang diubah atau dihapus. Kredit ElevenLabs terpakai: 0. Layanan berbayar: 0.

Isi dokumen ini (sesuai permintaan Nanda):
1. Rencana benchmark mapping
2. Audit resep kode siluet tank dan infanteri
3. Daftar referensi historis
4. Rencana eksperimen bentuk dan gerakan
5. Rancangan visual target dan tahapan implementasi

Prinsip yang tetap berlaku:
- Core engine period-independent. WWII hanya content pack.
- Governance lama, `wh.py`, QG0/QG5 tidak disentuh.
- Aset v2 tidak diganti sebelum Nanda setuju. Semua varian baru masuk sebagai `v3-*` di samping v2.

---

## 1. Rencana benchmark mapping

### 1.1 Batasan nyata
YouTube dan `i.ytimg.com` diblokir dari container (403). Aku tidak bisa menonton atau mengambil frame sendiri. Ada dua cara:

| Opsi | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| A (usul) | Nanda kirim 3–6 screenshot atau klip pendek per channel ke `production/docs/phase2/benchmark/inbox/` | Frame persis yang Nanda anggap bagus | Butuh waktu Nanda ±20 menit |
| B | Aku pakai deskripsi teks + artikel tentang teknik mereka | Tanpa kerja Nanda | Lemah. Tidak bisa ukur timing atau warna |

Screenshot hanya dipakai sebagai referensi analisis internal. Tidak masuk ke video dan tidak di-commit sebagai aset. Di repo yang disimpan cuma catatan teknik + skor.

### 1.2 Channel kandidat

| Channel | Yang dipelajari |
|---|---|
| Eastory | Front berubah per hari, timeline cepat, peta wilayah luas |
| Animated War Mapper | Panah serangan, unit bergerak di jalur, kamera mengikuti |
| History on Maps | Label dan kota muncul bertahap, palet bersih |
| Real Time History | Peta + grafis faktual, gaya dokumenter, legenda |
| BazBattles | Blok unit taktis, fase pertempuran, tempo narasi |
| The Armchair Historian | Transisi peta ke ilustrasi/sinematik dan balik lagi |

### 1.3 Checklist teknik (diisi per channel, per klip)

| # | Teknik | Pertanyaan ukur |
|---|---|---|
| T1 | Panah serangan | Bentuk kepala panah? Badan meruncing? Cara muncul (draw-on, wipe, grow)? Durasi muncul (dtk)? |
| T2 | Gerak unit | Unit ikut jalur atau lompat? Kecepatan konstan atau di-ease? Ada jejak? |
| T3 | Garis front | Garis tunggal, area berarsir, atau dua warna? Cara berubah (morph atau ganti)? |
| T4 | Kamera | Pan/zoom per berapa detik? Zoom hanya di momen kunci? Easing? |
| T5 | Simbol militer | NATO APP-6, blok berwarna, atau ikon? Ukuran relatif ke layar? |
| T6 | Label | Kapan muncul? Font? Halo/outline? Berapa label maksimal sekaligus? |
| T7 | Medan | Relief, hutan, rawa, sungai? Seberapa kuat (opacity)? |
| T8 | Timeline | Tanggal di layar? Posisi? Berubah per hari atau per fase? |
| T9 | Palet | Jumlah warna, kontras antar faksi |
| T10 | Kepadatan | Berapa elemen bergerak bersamaan (aturan 1/3) |

### 1.4 Aturan "jangan menyalin identitas"
- Yang diambil: **prinsip teknik dan angka timing**.
- Yang tidak diambil: palet persis, font khas, gaya ikon khas, intro, tata letak logo, tekstur khas.
- Palet, font, dan bentuk panah World History dirancang sendiri.
- Sebelum dipakai, desain dicek dengan uji tukar: apakah frame kita bisa disangka frame mereka? Kalau ya, ubah.

### 1.5 Rubrik skor (dipakai untuk benchmark DAN untuk demo kita)

Skor 1–5 per kriteria:

| Kriteria | Bobot |
|---|---|
| Keterbacaan di layar HP (1080p diperkecil 360p) | 20% |
| Kejelasan arah dan urutan operasi | 20% |
| Kelancaran gerak (panah, unit, kamera) | 15% |
| Akurasi data (front/tanggal bersumber) | 15% |
| Kepadatan informasi pas (tidak penuh, tidak kosong) | 10% |
| Medan membantu, tidak mengganggu | 10% |
| Identitas visual sendiri | 10% |

Target lulus demo mapping: **≥ 4,0 rata-rata tertimbang**, dinilai Nanda berdampingan dengan 2 benchmark terbaik.

---

## 2. Audit resep kode siluet (yang sekarang, v2)

Sheet bukti:
- `production/docs/phase2/audit/tanks.png`: tank pada t=0, grid 50 cm, kotak referensi biru vs ukuran kode merah.
- `production/docs/phase2/audit/infantry.png`: 4 skin × 12 pose, skeleton IK merah di atas siluet.

Skrip yang membuat sheet: `scripts/audit/sheet.tsx` + `scripts/audit/render.mjs`. Ukur foot-slide: `scripts/ww2v2-engine-slide.mjs`.

### 2.1 Tank: `src/ww2/v2/Vehicles2.tsx` (120 baris)

**Konvensi:**
- Satuan cm.
- Tanah y=0, y negatif = atas.
- Menghadap +x.
- Satu fungsi per tank: `Sherman`, `Panzer4`, `T34M`. Tidak ada template bersama, kecuali komponen kecil.

**Komponen bersama:**

| Komponen | Kode | Cara kerja |
|---|---|---|
| `poly(p)` | `"M" + p.join(" L") + " Z"` | Semua hull/turret adalah poligon titik lurus, tanpa kurva (kecuali turret Sherman) |
| `Wheel` | `circle r` + `circle r*0.86` (rim) + 5–12 `rect` jari-jari diputar `ang` | Roda = lingkaran polos + jari-jari. Bukan roda nyata (tanpa ban karet, tanpa baut) |
| `Track` | `path` stroke lebar 7–8 + `strokeDasharray="7 5"`, `dashoffset=-dist` | Rantai = garis tebal + strip putus-putus yang bergeser. Bagian atas ikut maju, bawah diam di tanah (benar secara fisika) |
| `terr(x)` | `3.2 sin(x/63) + 1.8 sin(x/21+1.3) + 1.1 sin(x/9.7+0.4)` | Medan prosedural. Bukan medan dari scene |
| `recoilOf(t, fs)` | naik 0,08 dtk lalu `exp(-(d-0.08)/0.32)` | Laras mundur 20–24 cm + naik 0,4–0,5° |
| `flashOn` | 0,09 dtk setelah tembak | Kilatan moncong = lingkaran + bintang poligon |

**Urutan gambar (contoh T-34):**
1. Rantai
2. Roda jalan
3. Sproket dan idler
4. Hull poligon
5. Garis highlight
6. Tangki/kotak fender
7. Turret
8. Kubah
9. Laras (grup rotate+translate untuk recoil)
10. Kilatan

**Gerak:**
- `dist = speed*t`.
- Sudut roda `= dist/r` rad (T-34 r=41, Sherman r=28, Pz IV r=24).
- Tiap roda turun-naik `terr(x+dist)*0.45–0.6`.
- Hull terangkat `(bump depan+belakang)*0.15–0.18` dan miring `(terr(+200)-terr(-200))*0.07–0.08` derajat.

**Koordinat nyata dari kode:**

| Bagian | T-34 (`T34M`) | Panzer IV (`Panzer4`) | Sherman (`Sherman`) |
|---|---|---|---|
| Hull x | −304 … 312 | −294 … 294 | −294 … 294 |
| Atap hull | y −148 (depan) | y −164 | y −150 |
| Glacis | (166,−148)→(306,−96): **20° dari horizontal** | hampir tegak | (150,−149)→(282,−88): **25° dari horizontal** |
| Turret | heksagon 8 titik, x −34…118, atas y −206 | kotak 6 titik x −64…72, atas −230 | kurva Q, x −110…100, atas −232 |
| Puncak (kubah) | y −222 | y −266 (antena) | y −262 |
| Laras | `rect` x 120…412, tebal 7,6 | x 84…384, tebal 9 + rem moncong 46×24 | x 118…346 + ujung 12×12 |
| Mantlet | `rect` 20×18 rx5 | `rect` 24×34 | `rect` 26×20 |
| Roda jalan | 5 × r41 di x −196,−102,−8,86,180 (jarak sama 94) | 8 × r24 berpasangan, 4 return roller r9 | 6 × r28 (3 bogie VVSS), 3 return roller |
| Sproket | belakang x −264 r31 | depan x 262 r29 | depan x 252 r30 |

**Dibanding referensi** (angka sekunder, lihat bagian 3):

| Tank | Tinggi kode vs ref | Panjang hull | Panjang + laras | Glacis (dari vertikal) |
|---|---|---|---|---|
| T-34/76 m1943 | 2,22 vs 2,45 m (**−23 cm**, ref 2,40–2,60) | 6,16 vs 6,10 ✓ | 7,16 vs 6,75 (**laras ±40 cm terlalu panjang**) | 70° vs 60° (**terlalu landai**) |
| Pz IV H | 2,50 vs 2,68 m (−18 cm) | 5,90 vs 5,92 ✓ | 7,20 vs 7,02 (+18 cm) | ✓ (hampir tegak) |
| M4 Sherman | 2,44 vs 2,74 m (**−30 cm, terbesar**) | 5,94 vs 5,84 | n/a | 65° vs 56° (awal) / 47° (akhir) |

**Simplifikasi generik (jujur):**
1. Semua tank hanya tampak samping. Tidak ada depan, belakang, atau 3/4.
2. Turret tidak bisa berputar. Laras hanya bisa recoil.
3. Tidak ada belok, mundur, rem, atau akselerasi (kecepatan konstan).
4. **Rantai tidak mengikuti roda.** Path rantai tetap, roda naik-turun sendiri. Pada bump besar roda "lepas" dari rantai.
5. `VEH_INFO.lenCm = 700` untuk ketiganya. Tidak dipakai dan tidak akurat.
6. Medan `terr()` tidak terhubung ke medan scene. Tank bergoyang di tanah yang rata secara visual.
7. Jarak roda T-34 sama rata (94). Aslinya ada celah lebih lebar antara roda 2 dan 3 (perlu verifikasi foto).
8. Turret T-34 terlalu kecil dan rendah. Itu sebab tank terlihat "pendek" (selisih 23 cm sebagian besar di turret).
9. Sherman kehilangan ciri khasnya: siluet tinggi.

### 2.2 Infanteri: `gait.ts` (129), `rig2.ts` (49), `Soldier.tsx` (115), `weapons2.tsx` (38), `math.ts` (30)

**Rantai data:**

```
Soldier (props) → solveRig(RigIn) [rig2.ts:18]
   → solvePose(PoseIn) [gait.ts:54]  : posisi pinggul, condong, telapak, pegangan senjata
   → ik2() [math.ts:16]              : lutut & siku (IK dua tulang)
→ figure(rig, skin, tone, anim) [Soldier.tsx:38] : menggambar SVG
```

**Proporsi** (`gait.ts:7–9`, cm sebelum skala faksi):

| Bagian | Kode | Antropometri pria dewasa ±1,72 m | Catatan |
|---|---|---|---|
| Paha | 44 | ±42–45 | ✓ |
| Betis | 43 | ±42–44 | ✓ |
| Pergelangan ke tanah | 8 | ±7–8 | ✓ |
| Torso (pinggul–leher) | 52 | ±50–53 | ✓ |
| Lengan atas | 30 | ±33 | **±10% pendek** |
| Lengan bawah | 27 | ±26–27 | ✓ |

**Skala faksi** (`SKINS[*].hs` + `gir`): US 1,0; DE 1,045 (gir 0,9); SU 0,965 (gir 1,1).

**Gait** (`gait.ts:12`):

```ts
walk: { T: 1.08, S: 120, duty: 0.62, lift: 11, hipH: 86, bob: 2.1, lean: 4, psi0: 16, psi1: 36, fwd: 4 }
run:  { T: 0.64, S: 215, duty: 0.37, lift: 30, hipH: 79, bob: 6,   lean: 15, psi0: 12, psi1: 46, fwd: 2 }
```

- T = periode langkah (dtk).
- S = panjang langkah (cm).
- duty = porsi telapak di tanah.
- Kecepatan badan `speedOf = S/T`: walk 111 cm/dtk (4,0 km/j), run 336 cm/dtk (12,1 km/j). Wajar.

**Fase telapak** (`foot()`, `gait.ts:28`):
- Stance punya 3 sub-fase: tumit sebagai poros (`HEEL [-6,8]`), datar, ujung kaki sebagai poros (`BALL [14,8]`).
- Swing: posisi x pakai kurva Hermite dengan kecepatan −S di kedua ujung, supaya kaki tidak mengerem saat mendarat. Angkat kaki `lift*sin(πs)^1.15`.
- Kaki jauh = fase `u+0.5`.

**Pinggul:**
- `hipH = g.hipH - crouch + bob`.
- Lalu `softmin(hipH, reach(foot), 2.2)` untuk kaki yang sedang stance, supaya kaki tidak pernah melebihi panjang tungkai.

**Condong:**
- `lean = g.lean + traits.lean + crouch*0.5 + osilasi cos(4πu)`.
- Kepala dikompensasi `-lean*0.7`.

**IK** (`ik2`): hukum kosinus.
- `bend` −1 untuk lutut (menekuk ke depan), +1 untuk siku.
- Nilai `over>0` menandai target di luar jangkauan. Saat ini dibaca tapi tidak dipakai untuk koreksi.

**Senjata:**
- `HOLDS[wclass]{carry,port,aim}` = posisi popor dalam bingkai badan + sudut elevasi.
- Tangan diletakkan di `WD[w].rear/fore` (titik pegangan di senjata), lalu siku dari IK.
- Panjang `WD`: Garand 110, Kar98k 111, Mosin 123 (163 dengan bayonet), PPSh 84, Thompson 82, MG42 122 (bipod di 100). **Akurat** terhadap data publik (±2 cm).

**Urutan gambar** (`figure()`):
1. Kaki jauh
2. Gear belakang
3. Torso (profil `PRO_US/DE/SU`)
4. Pelvis
5. Gear depan
6. Sabuk
7. Leher/kepala/helm
8. Lengan jauh
9. Kaki dekat
10. Senjata
11. Lengan dekat
12. Tangan
13. Bahu
14. Bayangan = salinan skew. Rim = salinan offset `#d9a860`.

**Helm** (`HELM`):
- m1: kurva + pinggiran.
- stahl: pelindung leher belakang melebar + visor.
- ssh: kubah.

Bentuknya sudah membedakan faksi dengan baik dari samping.

**Reaksi:**
- `duck`, `fall`.
- `kneel` (terpisah).
- Transisi `blendPose`/`blendStop` (blend di koordinat dunia).

**Temuan dari `infantry.png`:**

| # | Masalah | Bukti | Penyebab di kode |
|---|---|---|---|
| I1 | Lutut sangat tertekuk + badan condong ke depan, bahkan saat idle | kolom idle/walk | `hipH` 86 (walk) vs panjang tungkai 95 → lutut selalu tekuk ±25°. Idle `lean` 3 + offset hold |
| I2 | Run u=0: kaki belakang terangkat sangat tinggi, telapak tertekuk ekstrem | kolom run u=0 | `lift 30` + `psi1 46` terlalu besar untuk prajurit berbeban |
| I3 | Fall t+1,2: kaki terangkat dan kusut; Mosin/MG42 menembus bawah garis tanah | kolom fall t+1,2 | reaksi `fall` tidak punya batas tanah (ground clamp) untuk senjata dan tungkai |
| I4 | Fire = aim | kolom fire +0,03 | ambang flash 0,75 belum tercapai; tidak ada recoil bahu/kepala |
| I5 | Tidak ada reload, crouch-walk, prone, lempar granat | — | tidak ada di `AnimId` |
| I6 | Foot-slide di engine: SU ±1,9 cm, DE ±2,2 cm per langkah | `scripts/ww2v2-engine-slide.mjs` | wrapper pack: `naturalSpeedCmS = speedOf(gait)` tanpa dikali `hs` |
| I7 | Kneel aim: telapak kaki belakang menukik, tidak rata di tanah | kolom kneel | pose kneel tidak memakai `BALL` pivot |
| I8 | Lengan atas pendek → senjata terlihat "dipeluk", bukan dibidik | kolom aim | `ARM.upper` 30 |

**Hasil ukur foot-slide** (`scripts/ww2v2-engine-slide.mjs`):
- Posisi dunia telapak dekat selama stance datar.
- Rumus: `x = v_engine*t + px*hs*ankle.x`.

| Faksi | hs | Walk (cm) | Run (cm) |
|---|---|---|---|
| US | 1,000 | 0,14 | 0,08 |
| DE | 1,045 | **2,14** | **2,27** |
| SU | 0,965 | **1,85** | **1,89** |

Ambang yang kuusulkan: ≤ 0,5 cm per stance. Perbaikannya satu baris (kalikan `hs`), tapi **belum diterapkan**. Ditahan supaya ada before/after dan persetujuanmu.

**Simplifikasi generik infanteri:**
- 2D samping saja.
- Tanah selalu datar (y=0).
- Tidak ada variasi seragam per individu kecuali skin.
- Wrapper engine belum mengekspos aim/fire/react/kneel/traits/tempo/fireTimes, jadi dari engine prajurit hanya bisa jalan/lari.

---

## 3. Daftar referensi historis

### 3.1 Bobot jenis sumber

| Jenis | Bobot | Dipakai untuk | Risiko |
|---|---|---|---|
| Foto periode (arsip: Bundesarchiv, RIA Novosti/Sputnik, US Signal Corps/NARA, IWM) | **5** | Bentuk, detail, pose nyata | Lensa/perspektif mendistorsi proporsi |
| Manual/dokumen teknis periode (manual servis T-34 1942, US War Dept TM-E30-451, TM 9-731) | **5** | Dimensi, jumlah roda, sudut | Kadang varian berbeda |
| Gambar teknik/blueprint terukur | **4** | Proporsi, sudut, 3-view | Banyak hasil gambar ulang; cek asalnya |
| Kendaraan museum (Kubinka, Parola, Bovington, Saumur, Aberdeen dulu) | **4** | Detail 3D, sudut pandang lain | Restorasi bisa salah varian |
| Buku sejarawan (Zaloga/Osprey, Jentz/Panzer Tracts, Hunnicutt) | **4** | Angka + identifikasi varian | Hak cipta: kutip angka saja |
| Ilustrasi teknis modern | **2** | Bantu baca bentuk | Interpretasi seniman |
| Rekonstruksi modern / reenactor | **2** | Pose dan perlengkapan infanteri | Bisa anakronistis |
| Data game (War Thunder dll.) | **1** | Cek silang angka saja | Bukan sumber sejarah |
| Ensiklopedia web (Wikipedia, onwar, historyofwar, afvdatabase) | **2** | Titik awal; ikuti rujukannya | Sekunder |

Aturan:
- Angka final butuh minimal 1 sumber bobot ≥4, atau 2 sumber bobot ≥2 yang sepakat.
- Kalau sumber bertentangan, catat rentangnya (contoh: tinggi T-34 2,40–2,60 m) dan pakai nilai tengah dari sumber terkuat.

### 3.2 Per objek

Status: ✅ sudah ditemukan dan dicatat, 🔎 perlu dicari, ⚖️ lisensi perlu dicek.

| Objek | Sumber | Jenis/bobot | Status | Lisensi |
|---|---|---|---|---|
| **T-34/76 m1943** | Manual servis T-34 1942 (allworldwars.com, terjemahan) | manual / 5 | ✅ | dokumen periode; kutip angka |
| | Wikipedia "T-34", onwar, historyofwar | web / 2 | ✅ | CC BY-SA (teks) |
| | losthistory.net (jarak roda) | web / 2 | ✅ (perlu dikonfirmasi foto) | kutip saja |
| | Foto RIA Novosti di Wikimedia Commons | foto / 5 | 🔎 ⚖️ | per berkas (sebagian CC BY-SA 3.0) |
| | Kubinka / Parola (foto museum) | museum / 4 | 🔎 | foto Commons per berkas |
| | Zaloga, *T-34-76 Medium Tank 1941–45* (Osprey) | buku / 4 | 🔎 | kutip angka |
| | War Thunder | game / 1 | ✅ | cek silang saja |
| **Panzer IV H** | US War Dept TM-E30-451 via lonesentry.com | manual / 5 | ✅ | domain publik (dok. pemerintah AS) |
| | Wikipedia, historyofwar (5,92 / 7,02 / 2,68 m) | web / 2 | ✅ | CC BY-SA |
| | Foto Bundesarchiv (Bild 101I) di Commons | foto / 5 | 🔎 ⚖️ | CC BY-SA 3.0 DE, wajib atribusi |
| | Jentz, *Panzer Tracts 4* | buku / 4 | 🔎 | kutip angka |
| | Bovington / Saumur (foto museum) | museum / 4 | 🔎 | per berkas |
| **M4 Sherman** | afvdatabase, Wikipedia (5,84 / 2,74 m; glacis 56° awal, 47° akhir) | web / 2 | ✅ | CC BY-SA |
| | TM 9-731 seri M4 (manual US Army) | manual / 5 | 🔎 | domain publik |
| | Foto US Signal Corps / NARA | foto / 5 | 🔎 | domain publik (karya pemerintah AS) |
| | Hunnicutt, *Sherman* | buku / 4 | 🔎 | kutip angka |
| **Infanteri Soviet** (helm SSh-40, gimnastyorka, skatka, Mosin 91/30, PPSh-41, sidor) | Foto RIA Novosti / arsip Rusia di Commons | foto / 5 | 🔎 ⚖️ | per berkas |
| | Manual infanteri Soviet (BUP-42) | manual / 5 | 🔎 | kutip |
| | Rekonstruksi reenactor | rekonstruksi / 2 | 🔎 | hanya acuan perlengkapan |
| **Infanteri Jerman** (Stahlhelm M35/M40, Feldbluse, Kar98k, MG42, A-frame, kantong peluru) | Foto Bundesarchiv di Commons | foto / 5 | 🔎 ⚖️ | CC BY-SA 3.0 DE |
| | TM-E30-451 bab infanteri | manual / 5 | ✅ (sumber sama) | domain publik |
| **Antropometri** (proporsi tubuh) | Data antropometri militer AS (ANSUR) / literatur ergonomi | data / 4 | 🔎 | angka saja |
| **Gerak** (gait, lari berbeban) | Literatur biomekanika gait (siklus, duty factor) | ilmiah / 4 | 🔎 | angka saja |
| **Peta Bagration** | Glantz & House; Zaloga *Bagration 1944* (Osprey); peta US Army CMH / West Point Atlas | buku / peta / 4–5 | 🔎 | peta West Point: cek lisensi; data front ditulis ulang, bukan disalin |

**Catatan akses:** Wikimedia sempat membalas 429 (rate limit). Pengambilan foto dilakukan pelan (1 permintaan per beberapa detik) dan hanya metadata + thumbnail untuk acuan.

**Penggunaan:**
- Foto tidak masuk video.
- Foto hanya dipakai sebagai acuan bentuk di sheet internal.
- Kalau nanti ingin dipakai di video, ikut aturan lama: domain publik atau berlisensi, sumber dicatat.

---

## 4. Rencana eksperimen bentuk dan gerakan

### 4.1 Aturan versi (rollback)

```
src/ww2/v2/           ← TIDAK DIUBAH (baseline, rollback)
src/ww2/v3-lab/       ← varian eksperimen (tank_a, tank_b, …, soldier_a, …)
production/docs/phase2/catalog/  ← sheet perbandingan + skor
```

- Registry pack tetap menunjuk v2 sampai Nanda menyetujui varian.
- Setelah disetujui, varian naik jadi `ww2:t34_43@v3`. Entri v2 tetap ada dengan status `superseded`, bukan dihapus.

### 4.2 Eksperimen bentuk tank (per tank: T-34/43, Pz IV H, Sherman)

| Varian | Pendekatan | Isi |
|---|---|---|
| A (baseline) | v2 apa adanya | pembanding |
| B | v2 dikoreksi angka | tinggi, glacis, laras, turret, jarak roda dibetulkan; struktur kode sama |
| C | Rasio | semua titik dari tabel rasio (panjang hull = 1) yang diturunkan dari referensi; satu sumber kebenaran per tank |
| D | Komponen berlapis | hull, turret, mantlet, laras, fender, roda, rantai = komponen terpisah dengan titik engsel (turret pivot, gun pivot), siap rotasi turret dan 3/4 |
| E | Kontur sederhana | siluet minim titik, untuk jarak jauh (ukuran < 120 px) |

Kriteria (skor 1–5, dinilai di sheet berdampingan):

| Kriteria | Bobot | Cara ukur |
|---|---|---|
| Autentisitas | 30% | selisih dimensi vs referensi (cm, %) + overlay ke foto/blueprint |
| Mudah dikenali di ukuran video | 25% | sheet 3 ukuran: 600 px, 200 px, 80 px; tes "siluet hitam" |
| Konsisten gaya | 15% | berdampingan dengan infanteri dan peta |
| Efisiensi render | 10% | ms/frame (rata-rata 300 frame) |
| Mudah dianimasikan | 10% | jumlah titik engsel yang tersedia |
| Reuse | 10% | bisa dipakai untuk varian lain (T-34/85, Pz IV F2, M4A3)? |

Ambang angka (lulus autentisitas):
- Tinggi ±3%.
- Panjang hull ±2%.
- Panjang dengan laras ±3%.
- Sudut glacis ±4°.
- Jumlah roda tepat.

### 4.3 Eksperimen gerak tank

| Uji | Sekarang | Rencana | Ukuran |
|---|---|---|---|
| Rantai ikut roda | path tetap | path rantai bawah dihitung dari posisi roda tiap frame (rantai melilit roda) | celah roda–rantai = 0 px di semua frame |
| Maju/mundur | maju saja | `speed` bertanda, akselerasi ease | roda berputar balik; tidak ada lompatan |
| Belok | tidak ada | 2D: pivot di pusat + skala x mengecil (ilusi rotasi) untuk belok kecil; 3/4 view untuk belok besar (varian D) | n/a sampai varian D |
| Putar turret | tidak ada | turret di varian D: rotasi samping dengan foreshortening laras (panjang laras × cos θ) | panjang laras sesuai cos θ |
| Recoil | ada | tambah goyangan hull ke belakang 0,5–1° + debu di depan moncong | — |
| Suspensi/medan | `terr()` acak | medan dari layer environment scene (satu fungsi tinggi tanah dipakai tank DAN infanteri) | roda selalu menyentuh tanah (±1 px) |
| Debu/asap | `Puffs` | debu dari kontak rantai belakang, intensitas ∝ kecepatan; asap knalpot | — |

### 4.4 Eksperimen bentuk infanteri

| Varian | Isi |
|---|---|
| A | v2 baseline |
| B | proporsi dikoreksi: lengan atas 33, `hipH` walk 90 (lutut lebih lurus), idle lebih tegak |
| C | B + perlengkapan diverifikasi foto (skatka, A-frame, kantong peluru, sekop) |
| D | siluet sederhana untuk jarak jauh (< 60 px tinggi) |

### 4.5 Eksperimen gerak infanteri

| Gerak | Ada? | Rencana |
|---|---|---|
| idle, walk, run, aim | ✅ | koreksi I1, I2, I8 |
| fire | ⚠️ sama dengan aim | recoil bahu 2–3 cm + kepala 1–2°, flash 2 frame |
| advance (jalan sambil siaga, senjata port/aim) | ⚠️ via traits | jadikan preset |
| crouch / crouch-walk | ❌ | `crouch` + gait khusus (hipH ±70, langkah pendek) |
| reload | ❌ | sekuens tangan per senjata (bolt Kar98k/Mosin, ganti magazen PPSh) |
| hit | ⚠️ `duck` | sentakan arah tembakan + lutut tertekuk |
| fall | ⚠️ ada bug I3 | batas tanah untuk tubuh dan senjata, urutan lutut → pinggul → badan, tanpa kaki terangkat |
| prone | ❌ | pose tiarap + transisi |

**Cara implementasi:**
- Phase/timing tetap pakai `u = frac(t/T + phase)`.
- Pose baru = keyframe dalam bingkai badan, lalu `ik2` untuk lutut/siku.
- Transisi pakai `blendPose`.
- Batas tanah: setelah pose diselesaikan, semua titik (kecuali yang memang di bawah) di-clamp ke y ≤ 0. Senjata diputar di titik pegangan sampai ujungnya tidak menembus tanah.

**Ukuran foot-slide (wajib di tiap varian):**
- Skrip `ww2v2-engine-slide.mjs` diperluas ke semua gait, faksi, dan tempo.
- Ambang lulus: ≤ 0,5 cm per stance.
- Laporan before/after: v2 (angka di §2.2) vs varian.

### 4.6 Katalog perbandingan (bisa direview tanpa baca kode)

Satu halaman PNG per objek: `production/docs/phase2/catalog/<objek>.png`. Isinya:
1. Referensi (thumbnail foto/blueprint + sumber + lisensi).
2. Versi sekarang (v2).
3. Varian B–E berdampingan, skala sama, grid 50 cm.
4. Overlay siluet varian di atas referensi.
5. Tabel angka: selisih dimensi per varian.
6. Pose/gerak: strip frame + GIF/MP4 pendek per gerak.
7. Resep kode singkat per varian (pendekatan, jumlah titik, engsel).
8. Skor rubrik + rekomendasi.

Ditambah 1 MP4 perbandingan per objek: v2 vs rekomendasi, berjalan bersamaan.

---

## 5. Rancangan visual target dan tahapan

### 5.1 Demo mapping Bagration (20–30 dtk), storyboard

Data historis yang dipakai (perlu diverifikasi ke Glantz/Zaloga sebelum render final; di demo diberi `uncertainty` bila belum):
- Operasi dimulai 22–23 Juni 1944.
- 4 front Soviet (1st Baltic, 3rd, 2nd, 1st Belorussian) melawan Army Group Centre.
- Poros: Vitebsk, Orsha, Mogilev, Bobruisk → Minsk.
- Minsk direbut 3 Juli 1944.

| Waktu | Visual | Teknik yang diuji |
|---|---|---|
| 0–3 dtk | Peta Belarus timur, front 22 Juni (garis tebal + arsir sisi Jerman), sungai Dnieper/Berezina tipis, kota utama muncul bertahap. Tanggal di pojok | T6 label bertahap, T7 medan tipis, T8 tanggal |
| 3–6 dtk | Simbol 4 front Soviet + Army Group Centre muncul (simbol militer sederhana, bukan swastika/lambang) | T5 simbol |
| 6–12 dtk | Panah utara (Vitebsk) dan selatan (Bobruisk) tumbuh mulus dengan kepala panah. Kamera meluncur tanpa zoom | T1 panah, T4 pan |
| 12–16 dtk | Pengepungan Vitebsk dan Bobruisk: panah bertemu, kantong berarsir. Tanggal maju per hari | T3 front berubah, T8 |
| 16–22 dtk | Unit bergerak di jalur menuju Minsk (kecepatan dari tanggal), front bergeser ke barat (morph) | T2 unit di jalur, T3 morph |
| 22–26 dtk | Zoom (momen kunci) ke Minsk, 3 Juli. Label besar | T4 zoom hanya momen kunci |
| 26–30 dtk | Zoom out: perbandingan front 22 Juni vs awal Juli (garis lama samar) = dampak operasi | T3 jejak front |

**Gaya:**
- Palet sendiri. Kertas hangat dipertahankan dari Phase 1: Soviet merah bata, Jerman abu kebiruan, air biru pucat, hutan hijau zaitun 15% opacity, rawa pola titik.
- Font tetap dari `production/engine/public/fonts`.
- Panah: badan meruncing, kepala segitiga sedikit melengkung, outline gelap tipis, muncul 0,8–1,2 dtk ease-out.

**Data:**
- Front per tanggal disimpan sebagai `fronts.json` di proyek demo.
- Tiap garis punya `date`, `source`, `uncertainty`.
- Engine core hanya tahu "garis bertanggal". Itu generik (period-independent). Pack WW2 hanya menyediakan simbol dan palet.

### 5.2 Tahapan implementasi (setelah rancangan ini disetujui)

Setiap tahap berhenti untuk review visual Nanda. Tidak lanjut otomatis.

| Tahap | Isi | Bukti/hasil | Kriteria lulus visual |
|---|---|---|---|
| **A1** | Benchmark: isi checklist §1.3 dari frame kiriman Nanda | `phase2/benchmark/BENCHMARK.md` + skor | Nanda setuju teknik yang diambil |
| **A2** | Engine core: layer `arrow` (path + kepala, draw-on), `front` (garis bertanggal + morph), `unit` (jalur + kecepatan + waktu), `label` (muncul per cue), kamera (pan/zoom/track, aturan zoom-hanya-kunci), `terrain` (relief/hutan/rawa/sungai tipis) | selftest + sheet layer | — (teknis) |
| **A3** | Demo Bagration 20–30 dtk | MP4 + sheet frame + skor rubrik vs 2 benchmark | skor ≥ 4,0, Nanda setuju |
| **B1** | Varian bentuk tank B–E + katalog | `catalog/t34.png`, `pz4.png`, `sherman.png` | ambang angka §4.2 + pilihan Nanda |
| **B2** | Varian infanteri + gerak baru + perbaikan foot-slide (before/after) | `catalog/infantry-*.png` + MP4 + tabel slide | slide ≤ 0,5 cm; I1–I8 tertangani; pilihan Nanda |
| **B3** | Gerak tank (rantai ikut roda, mundur, turret, belok kecil) | MP4 perbandingan v2 vs v3 | celah roda–rantai 0; Nanda setuju |
| **C** | Environment: medan Belarus (rumput, hutan, rawa), langit, parallax 3–5 lapis, haze jarak, satu fungsi tanah bersama untuk tank + infanteri, debu/jejak | sheet + MP4 10 dtk | terbaca sebagai satu ruang; dinilai berdampingan dengan episode lama |
| **D** | Benchmark integrasi Bagration: peta → transisi gelap perlahan → sinematik (tank + infanteri baru + environment + kamera) → kembali ke peta (dampak) | MP4 ±60 dtk + skor | lebih bagus dari v1 dan episode lama, berdampingan; Nanda setuju |

Urutan ini sesuai permintaan: **A dan B dulu, C dan D setelahnya.** A dan B bisa jalan bergantian harian (ritme fleksibel), karena tidak saling bergantung.

### 5.3 Biaya dan risiko

| Item | Perkiraan |
|---|---|
| Kredit ElevenLabs | 0 (demo bisu) |
| Layanan berbayar | 0 |
| Render | CPU 4 core; demo 30 dtk ±1 menit (Phase 1: ±17 fps) |
| Risiko 1 | Benchmark lemah kalau frame tidak ada (YouTube diblokir) |
| Risiko 2 | Data front harian Bagration butuh sumber buku; versi demo bisa memakai fase (bukan harian) dengan `uncertainty` |
| Risiko 3 | Tampak 3/4 tank (varian D) adalah lompatan besar. Kalau gagal di ambang, tetap samping + belok kecil |
| Risiko 4 | Foto Commons rate-limit (429): pengambilan lambat |

---

## 6. Keputusan yang kubutuhkan dari Nanda

| # | Keputusan | Usulanku |
|---|---|---|
| P1 | Setujui rancangan ini (atau koreksi) | — |
| P2 | Kirim 3–6 frame per channel benchmark (opsi A §1.1)? | Ya |
| P3 | Terapkan perbaikan foot-slide `hs` (1 baris) setelah before/after? | Ya, di tahap B2 |
| P4 | Data front demo: per fase (cepat) atau per hari (butuh buku)? | Per fase dulu, ditandai `uncertainty` |
| P5 | (Lama) S01 `yuvj420p`: render ulang atau biarkan? | Masih menunggu |
| P6 | (Lama, D8) Pembersihan cache bundle lama (42 MB/versi) | Perintah `prune` di Phase 2, tanpa hapus `out/` |

---

## 7. Revisi R1: syarat persetujuan Nanda (3 Des 2026)

Status: **P1 disetujui bersyarat. P3 disetujui. P4 diputuskan: per fase.** Ketentuan di bawah ini mengikat dan mengalahkan bagian 1–6 kalau ada yang bertentangan.

### 7.1 Standar referensi (menggantikan sebagian §3.1)

1. **Angka dari Wikipedia/sumber sekunder bukan ground truth.** Statusnya hanya "angka awal" sampai dicocokkan dengan sumber primer.
2. **Varian dikunci dulu sebelum mengukur.** Satu aset = satu varian, lengkap dengan pabrik/periode produksinya bila diketahui. Tidak boleh mencampur dimensi atau bentuk antar varian.
3. **Urutan prioritas sumber:** manual teknis periode → blueprint/gambar teknik terukur → foto arsip → kendaraan museum (varian terverifikasi) → buku spesialis → sekunder web.
4. **Sherman:** varian harus dipilih eksplisit. Kandidat yang relevan dengan konteks channel:
   - **M4A1** (hull cor, sisi membulat).
   - **M4A3** (hull las, mesin Ford GAA).
   - **M4A2** (diesel; dipakai Lend-Lease Soviet, relevan untuk Front Timur).

   Glacis, bentuk hull, suspensi (VVSS/HVSS), turret (75 mm/76 mm), dan tinggi diambil dari varian itu saja. **Keputusan varian Sherman: menunggu Nanda** (usulanku M4A2 75 mm VVSS bila untuk Front Timur, M4A1 75 mm untuk Barat).
5. **T-34:** kunci "T-34/76 obr. 1943" dengan turret heksagonal ("gaika"). Catat pabriknya, karena bentuk turret dan roda berbeda antar pabrik (contoh: Pabrik 183, UTZ, Krasnoye Sormovo).
6. **Panzer IV:** kunci "Ausf. H" (Schürzen, laras KwK 40 L/48). Pisahkan dari Ausf. G/J.

### 7.2 Evaluasi komponen, bukan hanya dimensi total

Tabel per komponen wajib ada di katalog. Komponen yang dievaluasi: hull, glacis, turret, mantlet, laras, kubah, fender, roda jalan, sproket, idler, return roller, rantai.

| Ukuran | Contoh |
|---|---|
| Proporsi relatif | panjang turret / panjang hull; tinggi turret / tinggi total; diameter roda / tinggi hull |
| Posisi | pusat turret dari depan hull (% panjang); posisi mantlet |
| Kontur | sudut tiap muka; lengkung tepi (cor vs las); overlay garis tepi di atas blueprint/foto |
| Jumlah dan jarak | roda, return roller, celah antar roda |

**Hubungan antar komponen** (evaluasi tank tambahan):
- Turret duduk di cincin yang benar.
- Rantai melilit roda dan sproket.
- Suspensi meneruskan gerak roda ke hull.
- Laras berputar di trunnion mantlet.
- Recoil menggerakkan hull.

### 7.3 Uji 3 ukuran (semua varian tank dan infanteri)

| Ukuran | Tank (panjang) | Infanteri (tinggi) | Pertanyaan |
|---|---|---|---|
| Besar (close-up) | ±900 px | ±600 px | Detail dan kontur benar? |
| Normal dalam adegan | ±240 px | ±120 px | Bentuk dan gerak terbaca? |
| Kecil (simbol peta) | ±48 px | ±24 px | Masih bisa dibedakan antar tipe/faksi? |

### 7.4 Infanteri: karakter gerak (ditambahkan ke §4.5)

| Gerak | Syarat lulus |
|---|---|
| Idle | Tegak natural. Condong < 3°, lutut hampir lurus, napas/sway halus. Tidak selalu membungkuk |
| Walk/run | Perpindahan berat terlihat: pinggul bergeser ke kaki tumpu, bahu berlawanan, badan stabil (osilasi vertikal kepala walk 2–4 cm, run 5–8 cm) |
| Aim vs fire | Dua aksi berbeda: fire punya recoil bahu, sentakan kepala, kilat moncong, dan (untuk bolt-action) gerak bolt sesudahnya |
| Reload, crouch-walk, prone | **Wajib diimplementasikan** (sekarang belum ada) |
| Fall | Tidak ada titik tubuh/senjata di bawah tanah (uji otomatis per frame) |

**Ukuran tambahan di samping foot-slide** (dihitung otomatis dari rig, per frame):
- Slide telapak ≤ 0,5 cm per fase stance (baseline v2 dipertahankan: US 0,14/0,08, DE 2,14/2,27, SU 1,85/1,89 cm).
- Penetrasi tanah: titik terendah tubuh/senjata ≥ 0 (toleransi 0,5 cm).
- Kontak kaki: saat stance, tinggi telapak ≤ 0,5 cm; saat swing, tidak menyeret (≥ 2 cm di tengah swing).
- Stabilitas badan: jitter kepala frame-ke-frame (turunan kedua posisi) di bawah ambang.
- Perpindahan berat: proyeksi pusat massa berada di antara/di atas kaki tumpu selama stance.

### 7.5 Data frontline per fase (P4)

Skema wajib tiap fase di `fronts.json`:

```json
{
  "phase": "1: terobosan Vitebsk dan Bobruisk",
  "date_from": "1944-06-22", "date_to": "1944-06-28",
  "geometry": "…",
  "source": ["Ziemke, Stalingrad to Berlin (CMH Pub 30-5), Map …"],
  "certainty": "tinggi | sedang | rendah",
  "nature": "dari peta sumber | rekonstruksi | estimasi",
  "note": "posisi di antara kota-kota bertanggal diinterpolasi"
}
```

- **Tidak ada data harian buatan.** Animasi antar fase memakai morph yang diberi label rentang tanggal, bukan tanggal harian palsu.
- Sumber utama yang diusulkan (domain publik): Ziemke, *Stalingrad to Berlin* (US Army CMH Pub 30-5), dan atlas WWII USMA (West Point). Glantz & House serta Frieser untuk tanggal kota.

### 7.6 Batas pengerjaan

- Urutan tetap: A1 → A2 → A3, B1 → B2 → B3, lalu C, lalu D.
- Review visual di tiap checkpoint. Tidak ada ekspansi aset baru (truk, artileri, pesawat) sebelum mapping, siluet, dan animasi dasar lulus.
- Tiap tahap menghasilkan bukti visual yang bisa diperiksa langsung (PNG sheet + MP4), bukan hanya laporan dan unit test.
