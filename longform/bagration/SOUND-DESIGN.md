# Tata suara mikro · Bagration long-form (arahan Dio 7 Des 2026)

**Status (7 Des 2026): DI-GENERATE atas keputusan Nanda ("gunakan ElevenLabs-nya").** Paket Creator aktif. Flow ElevenLabs: "Bagration - SFX mikro & dialog (Dio, 7 Des)" (`jsAKiLsYPvy3a3X2tMyx`). 19 SFX (eleven_text_to_sound_v3, 17 kredit/SFX) + 5 dialog S-04, S-05, R-04, R-05, R-06 (eleven_v3, 1 take). Total ±797 kredit. File lokal: `lab/v4/out/audio/eleven_7des/` (gitignored) + `bagration_eleven_7des.zip`. R-04 = rantai intercom; R-05/R-06 = bandpass 300 Hz–3,4 kHz. Narasi utama BELUM di-generate.
Semua dialog = **DRAMATISASI** (label `DRAMATISATION` di layar selama cue berbunyi). Tabel cue utama tetap `cue-sheet.md`; file ini menambah lapisan SFX mikro + cue dialog baru.

## 1. Koreksi fakta terhadap brief audio Dio

| # | Brief Dio | Masalah | Dipakai |
|---|---|---|---|
| A1 | "selongsong kuningan seberat 40 kg didorong masuk" | ML-20 = **isian terpisah**: yang ±40-an kg adalah **proyektil** (OF-540 ±43,5 kg, dari ingatan → status K, cek sebelum dipakai di VO), didorong dulu; baru sesudahnya **selongsong kuningan berisi isian** (jauh lebih ringan) | Urutan suara: RAM proyektil (THUD berat) → masukkan selongsong (CLINK kuningan) → SLAM-LOCK |
| A2 | "recoil … lalu selongsong kosong terlempar keluar" | Kunci sungsang ML-20 = ulir terputus, **tidak** mengeluarkan selongsong otomatis saat recoil. Selongsong keluar saat kru **membuka** sungsang sesudah tembakan | Visual `art2d`: tembak → recoil → ±1,3 dtk → selongsong kosong jatuh ke lumpur (CLANG-SPLASH). Sudah begitu di klip |
| A3 | Perintah baterai "Прицел 120, угломер 34-15! Осколочно-фугасным… Заряжай!" | Struktur (угломер dua bagian, прицел, jenis peluru) wajar; frasa lengkap biasanya "осколочно-фугасной гранатой, заряд …". Detail nomor = karangan | Dipakai dengan perbaikan tata bahasa, berlabel dramatisasi (S-04) |
| A4 | "По врагу родины… ОГОНЬ!" | Tidak ada sumber bahwa ini perintah baku baterai; terdengar seperti slogan | Diganti "Батарея… огонь!" (S-05). Versi Dio disimpan sebagai alternatif bila Nanda mau |
| A5 | Kru **Panther** di kantong Bobruisk | AGC hampir tanpa Panther Juni 1944 (FACTCHECK #14, STYLE-2D §3) | Kru **Panzer IV H** (pustaka riset `panzer_iv_h`). Baris intercom tetap, kata "Panther" tidak muncul (R-04) |
| A6 | "Achtung, Schwarzer Mann!" = "Perhatian, kawan!" | "Schwarzer Mann" bukan sapaan "kawan" (artinya "orang hitam/hantu"). Julukan Jerman untuk Il-2 yang sering dikutip adalah "Schwarzer Tod", dan itu pun diperdebatkan | Baris diganti tanpa julukan: „Achtung! Iljuschins im Tiefflug über der Rollbahn! Ich greife von oben an!“ (R-05) |
| A7 | "Я — Первый" = "Saya Elang Satu" | Artinya "Ini Satu / Pemimpin" (callsign nomor), tidak ada "Elang" | Terjemahan diperbaiki (R-06) |
| A8 | Ju 87 + sirene Jericho di Bagration | 1944: serang darat Luftwaffe di timur banyak beralih ke Fw 190; sirene banyak dilepas (STYLE-2D §3, status "?") | Prompt sirene tetap dibuat, **dipakai hanya bila Nanda memutuskan adegan Stuka tetap masuk** |
| A9 | "jangan bentuk generik" + daftar unit (T-34/85, Panther, Pz IV, Ju 87, Il-2, ML-20, Pak 40) | Unit riset yang ADA: T-34 terukur (pack v3 + refs), fleet v3 terukur (Panther, StuG III G, StuG IV, Sd.Kfz. 251/250, IS-2, KV-85, ISU-152, SU-152, Tiger II, dll.), ML-20/M-30/Pak 40 (specs artileri), Pz IV H, Il-2, Bf 109G (pustaka), rig Ju 87 (lab/v4/aircraft). **Belum ada: T-34-85** (KV-85 ≠ T-34-85) | Semua adegan memakai salinan riset ("real copy"); T-34-85 tidak digambar generik sampai referensi 3-view ada (keputusan Nanda) |

## 2. SFX mikro per kategori (prompt ElevenLabs Text-to-SFX, bahasa Inggris)

Durasi = panjang generate. "Lokal" = sudah bisa dibuat prosedural di `lab/audio/bagration_sfx.py` tanpa kredit. Kredit SFX per detik: **n/a** (cek `account_get_usage` sebelum generate).

| ID | Kategori | Prompt | Durasi | Lokal? |
|---|---|---|---|---|
| SFX-10 | Artileri: roda elevasi | heavy cast-iron elevation handwheel on a WWII howitzer turned by hand, slow ratcheting gear clicks under great weight, metallic creak, outdoor, close mic | 3 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-11 | Artileri: buka sungsang | large interrupted-screw breech block of a 152mm howitzer swung open by lever, heavy steel clank then short scraping hiss, outdoor | 1.5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-12 | Artileri: rammer proyektil | 43 kg artillery shell rammed into the chamber by two men, deep wooden rammer thud then metallic seat, short grunt-free | 1.5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-13 | Artileri: selongsong isian masuk | brass cartridge case slid into a howitzer chamber, bright brass clink and scrape | 1 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-14 | Artileri: tutup sungsang | heavy steel breech block slammed shut and locked, single hard metallic slam with locking click | 1 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-15 | Artileri: tembakan + recoil | 152mm howitzer firing at dawn, huge concussive boom, pressure wave, hydraulic recoil buffer hiss as the barrel slides back and returns, distant echo off forest | 4 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-16 | Artileri: selongsong kosong jatuh | hot empty brass shell casing dropping onto wet mud, dull metallic clang then soft wet splash | 1.5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-17 | Artileri: peluit komandan | WWII officer's whistle, two short blasts, outdoors with distant rumble | 1.5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-18 | Artileri: telepon lapangan | WWII field telephone hand crank ringing, short ring burst, then receiver lifted | 2 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-20 | Tank: rantai di lumpur | WWII medium tank tracks clanking slowly through mud, steel track pins clinking on drive sprocket, rhythmic clink-clack with squeak, wet suction | 6 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-21 | Tank: suspensi Christie (T-34) | coil spring suspension of a heavy tank compressing over a bump, deep metallic spring groan and thump | 2 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-22 | Tank: putar turret | tank turret traverse inside the hull, electric motor whine mixed with manual gear crank ratchet | 3 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-23 | Tank: tembakan T-34-85 | WWII 85mm tank gun firing outdoors in an open field, sharp heavy crack, short concussive tail, metallic ring of the steel hull, barrel recoil clunk | 4 s | ya (DI-GENERATE 7 Des, dipakai b14 detik 2,0) |
| SFX-30 | Il-2: mesin | low heavy roar of a single-engine WWII ground-attack aircraft (Mikulin AM-38F) passing low overhead, doppler | 5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-31 | Il-2: roket RS-82 | salvo of WWII air-to-ground rockets launching from wings, sharp whoosh then roaring trail | 2.5 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-32 | Il-2: kanon 23 mm | short bursts of twin 23mm aircraft cannon, heavy rapid thumping, impacts on metal truck roofs | 3 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-33 | Ju 87: sirene (opsional, A8) | wind-driven dive siren of a WWII dive bomber rising from low hum to a piercing scream, then bomb release thud and whoosh | 6 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-34 | Bf 109G: lewat | inverted V12 aircraft engine diving and pulling up, high-pitched roar with doppler | 4 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-40 | Radio | WWII field radio static bed, crackle and squelch tail | 4 s | ya (rantai §3a cue-sheet) |
| SFX-41 | Ruang: palu & pasak | wooden mallet hitting a wooden stake in open steppe, wind | 3 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |
| SFX-42 | Ruang: jaring kamuflase | camouflage netting dragged over dry grass and plywood, rustle and creak | 3 s | ya (ElevenLabs 7 Des, `lab/v4/out/audio/eleven_7des/`) |

## 3. Cue dialog baru (lanjutan cue-sheet.md)

| Cue | Beat | Bahasa | Baris (asli) | Subtitle EN | Subtitle ID | Voice (dari cue-sheet §2) | Tag v3 | Durasi |
|---|---|---|---|---|---|---|---|---|
| S-04 | 3.2 gempuran, sebelum S-01 | RU teriak | «Батарея! Прицел сто двадцать, угломер тридцать четыре — пятнадцать! Осколочно-фугасной гранатой… Заряжай!» (Batareya! Pritsel sto dvadtsat', uglomer tridtsat' chetyre — pyatnadtsat'! Oskolochno-fugasnoy granatoy… Zaryazhay!) | "Battery! Sight one-twenty, deflection thirty-four fifteen! High explosive… Load!" | "Baterai! Bidikan 120, sudut 34-15! Peluru HE… Isi!" | Aram `Dd5SDO8GiEVc2Od6pkuc` | `[commanding] [loud]` | 5 dtk |
| S-05 | 3.2, pengganti/penguat S-01 | RU teriak | «Батарея… огонь!» (Batareya… ogon'!) | "Battery... fire!" | "Baterai... tembak!" | Aram | `[shouting]` | 2 dtk |
| R-04 | 4.1 Bobruisk (kru Pz IV, intercom) | DE intercom | „Feindpanzer auf zwei Uhr! T-34 durchbricht die Baumgrenze! Wolfgang, Turm rechts! Panzergranate laden… schnell, schnell!“ | "Enemy tank, two o'clock! T-34 breaking through the treeline! Wolfgang, traverse right! Load AP... quick, quick!" | "Tank musuh arah jam 2! T-34 menembus garis pohon! Wolfgang, kubah ke kanan! Isi peluru penembus... cepat, cepat!" | Ronny Ratze `2F0dLTNYUsy6nI0K85EJ` | `[panicked] [out of breath]` | 5 dtk |
| R-05 | 4.2 jalan ke Berezina (SC-08) | DE radio pilot Bf 109G | „Achtung! Iljuschins im Tiefflug über der Rollbahn! Ich greife von oben an!“ | "Attention! Ilyushins low over the highway! I'm attacking from above!" | "Perhatian! Ilyushin terbang rendah di atas jalan raya! Saya serang dari atas!" | Marek `VatflTWtrbEh3nBzvwpy` | `[urgent]` | 4 dtk |
| R-06 | 4.2 (SC-08), sebelum R-05 | RU radio pilot Il-2 | «Я — Первый, вижу колонну противника на шоссе! Заходим на штурмовку! Прикрой хвост!» (Ya — Pervyy, vizhu kolonnu protivnika na shosse! Zakhodim na shturmovku! Prikroy khvost!) | "This is One, enemy column on the highway! Going in to attack! Cover my tail!" | "Ini Satu, konvoi musuh di jalan raya! Masuk menyerang! Lindungi ekorku!" | Vladik `uvpiNlIfVenoU2clhFbO` | `[shouting]` + deru mesin di bawah | 4 dtk |

Rantai filter: R-04 = radio §3a tapi bandpass 400 Hz–3 kHz + gema logam pendek (`aecho=0.6:0.3:8|17:0.3|0.2`) untuk kesan di dalam baja; R-05/R-06 = §3a + bed mesin SFX-30/34 −18 dB di bawah suara. S-04/S-05 = §3b.
Kredit dialog baru ±420 karakter (n/a sampai dihitung ulang dengan `account_get_usage`).

## 4. Lapisan per adegan MODE B (dipakai di `script-dualmode.md`)

| Adegan | Klip 2D | SFX mikro (urutan) | Dialog | Narator masuk |
|---|---|---|---|---|
| SC-01 rel malam | `b11` | detak jam, angin, ledakan teredam ×3, SFX-40 jauh (opsional) | – | 1,5 dtk setelah ledakan ke-1 |
| SC-01c desa terbakar | `b13b` | angin, kayu berderak sisa (tanpa api hidup), sunyi | – | langsung |
| SC-02 tank papan | `tb2d` | angin padang, SFX-42 jaring, SFX-41 palu (shot balik) | – | langsung |
| SC-04 baterai fajar | `art2d` | SFX-18 telepon → SFX-10 roda elevasi → SFX-11/12/13/14 isi → SFX-17 peluit → SFX-15 tembak → SFX-16 selongsong | S-00, S-04, S-05/S-01 | 3 dtk setelah salvo pertama |
| SC-04b parit Jerman | `trench` | tanah runtuh, debu, dengung telinga, gempuran jauh | – | setelah gempuran reda |
| SC-04c langit (Il-2/bombardir) | belum 2D | SFX-30, SFX-31 | – | – |
| SC-06 rawa (SU-76M) | belum 2D | air rawa, SFX-20 versi ringan, katak | S-03 | – |
| SC-07 Bobruisk | belum 2D | SFX-20, SFX-22, SFX-23, logam terbakar | R-04 | setelah R-04 |
| SC-08 serangan Il-2 | belum 2D | SFX-34, SFX-30, SFX-31, SFX-32 | R-06 → R-05 | setelah R-05 |
| SC-09 kolom T-34 | belum 2D | SFX-20 berat, SFX-21, SFX-22 | S-02 | – |
| SC-10 parade | belum 2D | langkah ribuan kaki di batu, kerumunan, truk penyiram | – | – |

## 5. Urutan generate (SETELAH keputusan Nanda)
1. Narasi dulu (±15.000 karakter) → re-time semua beat dari durasi file asli.
2. Dialog S-/R- (±820 karakter total lama+baru), 1 take per generate.
3. SFX yang "Lokal? = tidak" saja; sisanya dari `lab/audio/bagration_sfx.py`.
4. Mix: master −14 LUFS, true peak ≤ −1 dBTP (cue-sheet §3d).
