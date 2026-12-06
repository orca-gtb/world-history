# Spesifikasi AV: Operasi Bagration (Juni 1944) untuk animasi 2D/2.5D

Order Nanda 6 Des 2026. Dokumen kerja lab, bukan teks layar. Status fakta: D = didukung sumber, K = sumber sekunder/dipertentangkan, I = interpretasi/keputusan gaya, ? = belum terverifikasi.
Pelacak progres: `BAGRATION-AV-PLAN.md`. Medan: `fx/BAGRATION-TERRAIN.md`.

## 0. Koreksi jujur atas order (baca dulu)

| Poin di order | Masalah | Keputusan |
|---|---|---|
| "Taktik Hartmann" di film Bagration | Hartmann (JG 52) pada Juni 1944 bertempur di sektor selatan (Rumania), bukan Army Group Center. Unit Bf 109 di Belarus terutama JG 51. Status ? (perlu cek Weal 2001 / Bergstrom) | Pakai **pola** See-Decide-Attack-Break sebagai doktrin "boom and zoom" generik pilot Jerman berpengalaman. **Jangan** menampilkan/menyebut Hartmann di adegan Bagration. |
| Sirene Jericho pada Ju 87 1944 | Banyak sumber: sirene dicopot dari banyak pesawat karena hambatan udara (kecepatan turun ±5–10 %, angka beda-beda); varian akhir tanpa sirene, diganti peluit di bom. Tidak ada tanggal/serial pasti. Status K | Sirene = **opsi** (`siren=True`) untuk Ju 87 D; default Bagration **mati**. Ju 87 G tetap tanpa sirene (aturan lama). |
| Pe-2 menukik "70–80°" seperti Stuka | Pe-2 maksimal ±70° (dibatasi rem tukik); banyak sortie justru bom datar cepat. Status K | Pe-2: tukik 50–70°, sering pendekatan datar. Ju 87: 70–80° (D, Wikipedia). |
| He 111 / IL-4 bom karpet siang formasi V | 1944 di Timur: He 111 lebih banyak malam/transport karena superioritas udara Soviet; IL-4 milik ADD (pembom jarak jauh) umumnya malam. Status K | Adegan level bomber: **malam/senja** atau siang dengan catatan "ilustratif". Formasi V tetap boleh (keputusan gaya I). |
| Diesel V-2-34 "sub-bass 40–80 Hz" | Fisika: frekuensi letup 12 silinder 4-tak = rpm/60×6 → 1.700 rpm ≈ 170 Hz; poros engkol ±28 Hz. Pita 40–80 Hz adalah **pilihan sound design** (dorongan dada), bukan nada asli mesin. Status I | Layer sub sintetis 40–80 Hz ditambahkan di atas nada asli 150–200 Hz. |
| Il-2 "tree-top level" | Il-2 sering menyerang dari tukik dangkal 400–1.000 m dan pola lingkaran; sapuan sangat rendah juga terjadi. Status K | Strafing rendah tetap dipakai (dramatis), variasikan dengan tukik dangkal 20–30°. |

Sumber cek fakta 6 Des 2026: [Junkers Ju 87 (Wikipedia)](https://en.wikipedia.org/wiki/Junkers_Ju_87), [War History Online: Trumpets of Jericho](https://www.warhistoryonline.com/instant-articles/trumpets-jericho-luftwaffe.html), [Petlyakov Pe-2 (Wikipedia)](https://en.wikipedia.org/wiki/Petlyakov_Pe-2), [Air & Space Forces Magazine Jan 2014 (Pe-2)](https://airandspaceforces.com/PDF/MagazineArchive/Magazine%20Documents/2014/January%202014/0114classics.pdf), [VYa-23 (Wikipedia)](https://en.wikipedia.org/wiki/Volkov-Yartsev_VYa-23), [Ilyushin Il-2 (Wikipedia)](https://en.wikipedia.org/wiki/Ilyushin_Il-2), [DB 605 (Wikipedia)](https://en.wikipedia.org/wiki/Daimler-Benz_DB_605), [Klimov M-105 (Wikipedia)](https://en.wikipedia.org/wiki/Klimov_M-105). Doktrin See-Decide-Attack-Break dan jarak tembak ±20 m: `jurnal/hartmann-longform.md` #6 (D, Spick 1988 hlm. 105) dan #7 (K, Spick 1996 hlm. 201).

---

## MODUL 1: Taktik tempur udara + parameter animasi 2D/2.5D

Satuan: meter, detik, derajat. Kamera = rig `Cam {cx, cy, S, hz, f, roll, hand, blur, dof}` di `airscene3.tsx`; proyeksi z = (D + lat)/D.

### 1.1 Fighter: Bf 109 G (DB 605) vs Yak-9 (VK-105) / La-5 (ASh-82)
Pola "See – Decide – Attack – Break" (boom and zoom, bukan dogfight berputar):

| Fase | Durasi | Kinematika | Kamera / efek |
|---|---|---|---|
| See | 2–3 s | penyerang tinggi +800–1.500 m di atas, arah matahari di belakangnya | telefoto f 3.200, silau matahari (flare lembut), target kecil di frame |
| Decide | 0,5–1 s | roll 90–120°, hidung turun | potong cepat; DoF ke penyerang |
| Attack | 3–5 s | tukik 30–45°, 160 → 190 m/s; tahan tembak sampai jarak < 100 m (catatan Hartmann ±20 m, K) | getaran naik `hand` 1 → 2,5; motion blur latar dari kecepatan pan; recoil saat tembak |
| Break | 2–3 s | zoom climb 50–60°, kecepatan turun ke 120 m/s; **tanpa** belok mengejar | vignette g ringan (3–4 g), pesawat target berasap jatuh di latar |

Recoil meriam MK 108 30 mm / MG 151/20 20 mm (Bf 109 G-6): getar badan pesawat amplitudo 0,04–0,08 m (skala pesawat), frekuensi = laju tembak (MG 151/20 ±700/mnt ≈ 11,7 Hz; MK 108 ±650/mnt ≈ 10,8 Hz; status ?: dari ingatan, belum dicek sesi ini), selongsong terlempar dari bawah sayap/badan: partikel kuningan 0,08 m, kecepatan awal 4–7 m/s ke bawah-belakang, gravitasi 9,8.

### 1.2 Dive bomber: Ju 87 D / Pe-2
| Fase | Ju 87 D | Pe-2 |
|---|---|---|
| Pendekatan | 3.500–4.500 m, Kette echelon | 3.000–4.000 m, kelompok 9 |
| Roll masuk | inverted roll 180° lalu tarik | roll 90–120° |
| Sudut tukik | 70–80° (D) | 50–70° (K) |
| Rem tukik | terbuka (bilah berputar 90°), kecepatan stabil ±540–600 km/j | rem berlubang di bawah sayap |
| Lepas bom | 450–700 m | 1.000–2.000 m |
| Pull-up | 5–6 g, 1,5–2 s, lalu terbang rendah (aturan CLAUDE.md) | 4–5 g |

Animasi: skala objek darat membesar sebanding 1/jarak (tanah di proyeksi 2.5D otomatis membesar); vignette g = gelap tepi `opacity = clamp((g-3)/4, 0, 0,55)`, desaturasi tepi; guncangan pull-up `trauma` 0,6 meluruh 0,4 s.

### 1.3 Level bomber: He 111 H / IL-4
Formasi V 3–9 pesawat, jarak sayap 30–40 m, ketinggian 3.000–5.000 m, kecepatan 300–350 km/j. Pintu bom terbuka serentak (0,8 s), bom lepas beruntun tiap 0,15–0,25 s per pesawat (string, karpet). Kamera: dolly lambat 2–4 % per detik, multiplane 5 lapis, telefoto untuk memadatkan formasi. Lihat koreksi §0 (malam/senja).

### 1.4 Strafing: Il-2 Sturmovik
Pendekatan 15–40 m di atas tanah atau tukik dangkal 20–30°, kecepatan 330–400 km/j (92–110 m/s). Senjata: 2 × VYa-23 (±600/mnt, D), 2 × ShKAS 7,62 mm, RS-82/RS-132 (D; akurasi rendah, K).
- Jejak hantaman: garis tumbukan di tanah maju dengan kecepatan pesawat, jarak antar-tumbukan = v/laju = 100 / (2 × 10) ≈ 5 m per pasangan peluru 23 mm; ShKAS jauh lebih rapat (±0,6 m).
- Tiap tumbukan: semburan debu 0,6–1,2 m (ladang) / lumpur gelap + percikan air (rawa), bunga api 4–8 partikel jika kena logam.
- RS-82: kecepatan ±340–380 m/s (perkiraan), jejak asap putih tebal 0,4–0,6 m lebar, memudar 2–3 s, sedikit berliku.
- Latar: motion blur horizontal = kecepatan pan / 60 / 2,2 px (sudah ada `mbx` di adegan tank).

---

## MODUL 2: Resep audio (layering + EQ). Implementasi: `lab/audio/bagration_sfx.py`

Patokan master semua file: 48 kHz / 24-bit, -14,8 LUFS, TP ≤ -2,3 dBTP.

| Suara | Lapisan | Low (< 200 Hz) | Mid (200 Hz–2 kHz) | High (> 2 kHz) | Catatan |
|---|---|---|---|---|---|
| Jumo 211 + sirene Jericho | mesin V12 subtraktif + chug 20–28 Hz; sirene = dua osilator sawtooth detune ±0,7 % lewat resonator 0,6–1,8 kHz, nada naik 1,5x mengikuti kecepatan udara; angin tukik | +3 dB 60–90 Hz | sirene 600–1.800 Hz, sedikit saturasi | angin bp 2–6 kHz | sirene **opsional** (§0) |
| DB 605 (Bf 109 G) | V12 rpm 2.600–2.800 → letup ±270 Hz; injeksi = halus; **desing supercharger** 2–4 kHz naik dengan rpm; BPF baling-baling 3 bilah | 80–120 Hz bulat | 250–600 Hz | supercharger 2–4 kHz tipis | pembeda = desing turbin (I) |
| VK-105 (Yak-9) | V12 karburator: letup lebih kasar (jitter fase 2–3 %), lebih banyak harmonik ganjil, tanpa desing | 70–110 Hz | 300–900 Hz lebih "parau" | sedikit | pembeda = kasar/parau (I) |
| Flyby Doppler | render waktu-pancar τ = t − r(τ)/c; jarak lewat 15–40 m; rasio frekuensi (c+v)/(c−v) pada 150 m/s ≈ 2,6 | hilang cepat setelah lewat | puncak tepat lewat | swoosh 1–4 kHz | tajam = jarak lewat kecil |
| VYa-23 strafing | thump 23 mm (sweep 160→60 Hz 30 ms) + crack 2,5 kHz + mekanik; ritme 10 Hz (dua senjata) | thump | badan 200–800 Hz | crack | disusul tumbukan tanah + ricochet |
| RS-82 | desis motor roket (derau bp 800 Hz–6 kHz, 0,7 s) + whoosh Doppler + ledak 82 mm | ledak | desis | desis | |
| T-34-85 / Panther rantai | klik per mata rantai (T-34 pitch ±172 mm), denting resonan baja 1–4 kHz, gesek roda | – | gemeretak 600–1.500 Hz | denting | kecepatan 5–8 m/s |
| Diesel V-2-34 | nada letup 150–200 Hz + **sub sintetis 40–80 Hz** (§0) + derau intake | sub +4 dB | 150–400 Hz | – | Panther = bensin Maybach HL 230 (lebih halus, lebih tinggi) |
| Meriam 85 mm ZiS-S-53 / 75 mm KwK 42 | Friedlander + sub-drop + crack; lalu desis/hembusan + kipas ekstraktor turret (derau 300–3 kHz 0,6 s) + denting selongsong | sub-drop 35–80 Hz | badan 120–600 Hz | crack 3–5 kHz | KwK 42 L/70 = crack lebih tajam (kecepatan awal tinggi) |
| Latar Belarus | artileri jauh berguling (ledakan 30–200 Hz di LPF 400 Hz, reverb 3–5 s, acak 0,3–2/s); angin pinus (derau pink bp 300–2 kHz dimodulasi 0,05–0,2 Hz); ranting patah (impuls + resonansi kayu 1–3 kHz); lumpur rawa (gelembung + hisap 100–600 Hz) | gemuruh | angin | ranting | |

### Rekomendasi library SFX (cek lisensi dulu, aturan proyek: aset berlisensi pending diblok dari produksi)
| Sumber | Lisensi untuk YouTube berpenghasilan | Pakai untuk |
|---|---|---|
| Sintesis sendiri (numpy/scipy, repo ini) | milik sendiri, aman | semua di atas (default) |
| Sonniss "GDC Game Audio Bundle" | royalti-free, komersial boleh (baca EULA tiap tahun) | ambience hutan, angin, lumpur |
| Freesound.org | per file: **hanya CC0 / CC-BY** (catat atribusi); hindari CC-BY-NC | ranting patah, lumpur |
| BBC Sound Effects (RemArc) | **hanya non-komersial**; komersial lewat lisensi berbayar (Pro Sound Effects) | jangan dipakai tanpa lisensi |
| Pro Sound Effects / Boom Library / Soundly Pro | berbayar, komersial | tank, artileri (kalau ada anggaran) |
| ElevenLabs Sound Effects | status lisensi **pending** di proyek ini | lab saja |

Prompt pencarian/generasi SFX (untuk library):
- "WWII inline V12 aircraft engine flyby close, Doppler, no music, dry" · "diesel tank engine idle and move, heavy track clatter, steel road wheels, mud" · "distant artillery barrage rolling thunder, forest, 5 km" · "pine forest wind, calm, birds sparse, summer" · "branch snap under heavy vehicle, wood crack" · "thick mud squelch splash, boots and wheels, swamp" · "23mm aircraft cannon burst, rhythmic, ground impacts, ricochet".

---

## MODUL 3: Gaya visual realistis 2D/2.5D

| Unsur | Parameter |
|---|---|
| Palet | olive hijau 4A5235 → 6B7247 (desaturasi 35–45 %), feldgrau 5D6152, tanah basah 3F3428, asap minyak 141210 → 5F5A53 |
| Grade | `feColorMatrix saturate 0,6` + matriks sedikit dingin; musim panas Bagration: hangat-kusam (bukan dingin seperti salju) |
| Cahaya | arah matahari tetap per adegan; sel shadow 2 tingkat pada kendaraan; rim light hangat dari ledakan = gradien radial oranye FFB46A, opacity = 0,5·exp(−jarak/15 m)·exp(−usia/0,4 s) |
| Partikel | debu melayang (0,5–2 px, drift 3–8 px/s, z acak untuk paralaks), bunga api (gravitasi, umur 0,4–0,9 s), jelaga foreground (blob besar buram DoF, 2–4 per frame, lewat cepat) |
| Kedalaman | 5 lapis: langit, awan jauh, awan tengah (paralaks 1,5–3×), subjek, foreground blur |

---

## MODUL 4: Rencana aksi (ritme fleksibel; tiap langkah = 1 sesi kerja, bisa dipecah)

| # | Langkah | Keluaran | Status |
|---|---|---|---|
| 1 | Spesifikasi + koreksi fakta (dokumen ini) | `BAGRATION-AV-SPEC.md` | selesai |
| 2 | Generator audio Bagration | `lab/audio/bagration_sfx.py` → `audio_output/bagration/*.wav` | lihat PLAN |
| 3 | Modul partikel + vignette g + rim light + recoil | `lab/v4/fx/atmos.tsx` dipasang di adegan staffel & konvoi_il2 | lihat PLAN |
| 4 | Adegan fighter boom-and-zoom + level bomber | `AIR3=bnz`, `AIR3=level` | lihat PLAN |
| 5 | Mix adegan (audio dari langkah 2) + QC loudness | mp4 -14,8 LUFS / TP ≤ -2,3 setelah AAC | |
| 6 | Review Nanda → koreksi → trailer | Nanda memegang QG5 | |
