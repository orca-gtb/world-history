# Bagration · naskah VO lengkap + penanda Dual-Mode (Mode A War-Room / Mode B Graphic Novel Ink)

Sumber VO: `script.md` (draf 1, narator British RP, 00:00–20:17), teks VO tidak diubah. File ini menambahkan per beat: penanda MODE, layer 2D, transisi, dan cue suara. Spec: arahan Dio "Hybrid 2D Cinematic System" (7 Des 2026) + `STYLE-2D.md`.

Lapisan suara mikro + dialog (arahan Dio 7 Des, sudah dikoreksi faktanya): `SOUND-DESIGN.md`. Status: prompt saja, belum di-generate.

Catatan jujur terhadap arahan Dio:
- Pembagian waktu babak di naskah (03:05 / 07:42 / 11:50 / 16:12 / 20:17) dipakai, bukan 03/08/13/17/20 dari arahan; isi babak sama.
- Babak 1 dibuka MODE B dengan rel meledak (Rail War 19–22 Jun, bersumber), bukan prajurit di parit; parit muncul di 3.2 (SC-04b).
- "Guyuran hujan" saat parade 17 Jul 1944: **belum ada sumber** → tidak dipakai sampai terverifikasi; yang bersumber = truk penyiram mencuci jalan sesudahnya.
- Angka 5.818 tank+SPG vs 495 AFV, ±300.000 orang, ±57.000 tawanan, gempuran ±2 jam: cocok dengan FACTCHECK (status K/V, "about/around" di VO).
- Hartmann, sirene Stuka, kantong Orsha, Panther: lihat koreksi di `STYLE-2D.md` §3.

# Operation Bagration: The Collapse of Army Group Centre · naskah VO lengkap (draf 1)

- Timestamp dihitung dari jumlah kata @130 kata/menit + jeda 1,5 dtk per beat + durasi cue radio + end screen 20 dtk. **Re-time setelah VO asli di-generate** (pakai durasi file). Total: 20:17.
- Narator: British RP, bariton hangat (Liam Dale `w2ZdKT3ghAOcMRbpjC3u`; cadangan Frederick Surrey `j9jfwdrw7BRfcR43Qohk`). **Belum di-generate** (lisensi ElevenLabs pending, kredit = keputusan Nanda).
- Baris yang dibaca narator diawali `VO |`. Hitung kata: `grep '^VO |' script.md | cut -c6- | wc -w`.
- Status sumber per beat: **V** tertulis di sumber · **K** sumber berbeda/satu sumber · **I** interpretasi. Detail di `FACTCHECK.md`.
- Dialog radio/teriakan = **DRAMATISASI** (lihat `cue-sheet.md`). Kata "credited", "not proven", "confirmed" tidak dipakai di dalam video; caveat ke deskripsi/komentar sematan.
- Tesis (beda dari S01 yang fokus "jebakan"): **bagaimana satu army group dibongkar dalam lima langkah: tipu daya, gempuran, kota benteng yang jadi perangkap, kantong, dan parade.**
- Kode visual: `MAP` = peta isometrik 45° (`visual-blueprint.md` §1), `SC-xx` = adegan 2.5D (`visual-blueprint.md` §3), `R-xx`/`S-xx` = cue radio/teriakan (`cue-sheet.md`).

---

## BABAK 1 · COLD OPEN (00:00–03:05)

### 00:00–00:20 · 1.1 "Tiga malam"
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-01
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: detak jam, angin, ledakan teredam jauh ×3 (bass, tanpa musik).
- SFX MIKRO: rel malam `b11`: detak jam, angin, ledakan teredam ×3 (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: hitam → SC-01 rel kereta di hutan malam, ledakan jauh di balik pepohonan (backlight oranye, siluet pinus). Teks layar detik 0: **22 JUNE 1944**.
- SFX: detak jam, angin, ledakan teredam jauh ×3 (bass, tanpa musik).
- VO | On the twenty-second of June, 1944, the German army in Belarus had spent three nights listening to its own railways explode.
- VO | It was the third anniversary of Germany's invasion of the Soviet Union. The reply was already on its way.
- SRC: Rail War mulai malam 19 Jun (IWM, K); 22 Jun 1941 Barbarossa (V).

### 00:20–01:01 · 1.2 Pattern break (hook WTF tipe 11 + CRAZY MATH, pilar CURIOSITY)
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: ketukan ke-4 dipotong → sunyi 0,8 dtk → teks layar **25 DIVISIONS · ~300,000 MEN · 13 DAYS**.
- MAP: reveal isometrik Eropa Timur → zoom ke "balkon Belarus". Garis depan 1941/1942/1943 muncul berurutan (tiap tahun satu ketukan drum).
- VO | In 1941, Army Group Centre drove to the gates of Moscow.
- VO | In 1942, it held its ground at Rzhev.
- VO | In 1943, after Kursk, it fell back, but it held together.
- VO | In the summer of 1944, in roughly a fortnight, it lost some twenty-five divisions and around three hundred thousand men.
- SFX: ketukan ke-4 dipotong → sunyi 0,8 dtk → teks layar **25 DIVISIONS · ~300,000 MEN · 13 DAYS**.
- VO | Historians still argue over the exact figure. Nobody argues about the result. The force that had held the centre of the Eastern Front for three years was torn open, and the road to Poland lay clear.
- SRC: Glantz & House, 22 Jun–4 Jul (V angka, perkiraan); Rzhev 1942 & Kursk 1943 (V).

### 01:01–01:58 · 1.3 Angka dan arah yang salah
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: dua kolom angka melayang di atas peta (Soviet merah tua, Jerman abu). Panah tebal "harapan Jerman" mengarah ke Ukraina (selatan), berkedip.
- VO | On paper, the Germans knew they were outnumbered. Soviet figures put the attacking force at about one point seven million men, nearly six thousand tanks and self-propelled guns, and close to eight thousand aircraft.
- VO | Army Group Centre had fewer than half a million combat troops at the front, and fewer than five hundred tanks and assault guns ready for action.
- VO | What the Germans did not know was where the blow would land. They were watching Ukraine, to the south, where the Soviet tank armies had fought all spring. Most of their armoured reserves waited there.
- VO | In Belarus, the German line bulged eastward like a balcony hanging over the Soviet positions. Every key town on it was under orders to stand fast.
- SRC: 1,67 jt / 5.818 tank+SPG / 7.799 pesawat vs ±486 rb tempur, 495 AFV (Part 1, K: angka beda antar sumber); cadangan lapis baja di Ukraina (V).

### 01:58–02:36 · 1.3b Apa yang dipertaruhkan
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-01c
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: desa terbakar `b13b`: angin, kayu berderak, sunyi (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-01c desa Belarus yang terbakar, digambar diam (still, tanpa animasi api), lalu potong ke cerobong batu yang tersisa. Tanpa korban digambarkan.
- VO | For the people of Belarus, this was not a line on a map. Minsk had been under German occupation since the end of June 1941.
- VO | In three years, the occupiers and their auxiliaries had burned hundreds of villages in anti-partisan operations, some of them with their inhabitants inside. At Khatyn, in March 1943, one hundred and forty-nine people were killed in a single day.
- VO | Estimates of Belarus's wartime losses run to around a quarter of its population.
- SRC: Minsk diduduki 28 Jun 1941 (V); Khatyn 22 Mar 1943, 149 korban (Wikipedia Khatyn massacre, V); ±¼ populasi (K, perkiraan berbeda).

### 02:36–03:05 · 1.4 Janji + flash-forward
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-02, SC-04, SC-05, SC-07, SC-10
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: tank papan `tb2d`: angin padang, SFX-42 jaring, SFX-41 palu (shot balik) · baterai `art2d`: SFX-18 telepon → SFX-10 roda elevasi → SFX-11/12/13/14 isi sungsang → SFX-17 peluit → SFX-15 tembak+recoil → SFX-16 selongsong ke lumpur · kota terbakar: api, runtuhan · Bobruisk: SFX-20 rantai, SFX-22 turret, SFX-23 tembakan, logam terbakar · parade: langkah ribuan kaki di batu, kerumunan, truk penyiram (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: R-04 (kru Pz IV, intercom), S-00, S-04, S-05/S-01 (narator masuk 3 dtk setelah salvo pertama) (DRAMATISASI)
- VIS: (revisi 7 Des, tanpa kartu) satu pan animasi: baterai ML-20 menembak → kolom T-34 + infanteri maju → Il-2 menembak RS-82 ke kolom Jerman (StuG III G, Sd.Kfz. 251, Pz IV H) yang terbakar → asap → Moskow 17 Jul 1944, kolom tawanan + pengawal + truk penyiram (tanpa wajah).
- VO | This film follows that collapse in five steps. The deception that hid an army. The barrage that opened the line. The fortress cities that became traps. The pockets at Bobruisk and Minsk. And the day Moscow made fifty-seven thousand prisoners march through its streets.
- CUE **R-01** (flash-forward, radio Jerman, 4 dtk) masuk tepat setelah kalimat "...march through its streets.", di atas musik; narasi berhenti.
- VO | It starts with a lie, told well.
- TRANSISI: radio pecah → statis → potong ke peta bersih, judul babak **I. THE LIE**.

---

## BABAK 2 · MASKIROVKA (03:05–07:42)

### 03:05–03:51 · 2.1 Masalah setiap penyerang
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: peta Stavka (kertas tua, lampu meja, chiaroscuro). Dua pilihan panah: selatan (Ukraina) vs tengah (Belarus).
- VO | To understand how it happened, you have to start with what the Germans thought they knew.
- VO | In the spring of 1944, the Soviet high command faced the problem every attacker faces. The summer offensive had to fall where the enemy was weakest, and the enemy had to believe it would fall somewhere else.
- VO | The Red Army had a word for the craft of hiding its intentions: maskirovka. It meant camouflage, but it also meant deception on the scale of whole armies.
- VO | The plan was named Bagration, after a Russian general mortally wounded at Borodino in 1812, fighting Napoleon.
- SRC: maskirovka (DTIC, V); Pyotr Bagration terluka fatal di Borodino 1812 (V).

### 03:51–04:30 · 2.1b Kenapa selatan terlihat masuk akal
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: garis depan Ukraina musim semi 1944 bergerak jauh ke barat (sampai perbatasan Rumania dan Polandia lama). Panah hipotetis dari Ukraina ke utara (menuju Laut Baltik) muncul putus-putus: "the German fear".
- VO | From the German side, the south made sense. Over the spring, the Red Army had driven deep across Ukraine, almost to the old Polish border and into Romania.
- VO | From there, one more great push to the north-west could cut off Army Group Centre and Army Group North together. That was the blow the German high command feared, and it placed its strongest panzer reserves to meet it.
- VO | The Soviet plan was to strike the place the Germans thought was safe.
- SRC: posisi front Ukraina musim semi 1944 (V); ekspektasi OKH serangan dari Ukraina utara, panzer di Army Group North Ukraine (Part 1, V/I).

### 04:30–05:16 · 2.2 Panggung di selatan
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-02
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: tank papan `tb2d`: angin padang, SFX-42 jaring, SFX-41 palu (shot balik) (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-02 padang Ukraina siang: deretan tank tiruan dari kayu dan kanvas, regu kamuflase menarik jaring. Kamera melintas rendah → ternyata tank-nya rata seperti papan (reveal dengan paralaks).
- VO | So the Soviets let the Germans see what they expected to see. Four tank armies were left in the south, in plain view.
- VO | In other sectors, dummy tanks and guns were set out by the hundred, and radio operators sent messages for headquarters that did not exist.
- VO | According to one account, some trains ran to the front at night with real troops, and back again by day loaded with wooden decoys, so that anyone watching from the air saw traffic moving the wrong way.
- VO | Behind the real front in Belarus, units moved at night and hid by day.
- SRC: 4 tank army di selatan (Part 1, V); >800 mock-up + radio palsu (DTIC, V); kereta umpan (Telegraph, K → "according to one account"); gerak malam (I).

### 05:16–05:55 · 2.2b Empat front, dua marsekal
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: empat blok warna Soviet muncul berurutan dari utara ke selatan dengan label: 1st Baltic, 3rd Belorussian, 2nd Belorussian, 1st Belorussian. Garis koordinasi tipis ke dua ikon marsekal (bintang, tanpa wajah).
- VO | The attack would be made by four Soviet fronts at once: the First Baltic, and the Third, Second and First Belorussian, from north to south. Marshals Zhukov and Vasilevsky were sent to coordinate them.
- VO | Behind them came the supplies an offensive of this size needs: fuel, shells, bridging equipment, and thousands of trucks, many of them American-built Studebakers sent under Lend-Lease. Those trucks would matter later, when the Red Army had to keep moving faster than the Germans could retreat.
- SRC: empat front + Zhukov/Vasilevsky (Wikipedia Operation Bagration, V); truk Lend-Lease Studebaker dipakai luas (V umum, angka per operasi tidak dipakai).

### 05:55–07:00 · 2.3 Peringatan yang tidak dipakai
- **[VISUAL: MODE A - Blueprint → MODE B - Graphic Novel Ink]** · adegan: SC-03, SC-01
- LAYER: A: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
  B: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Transisi: Blueprint-to-Reality Zoom (zoom ke simbol kota/divisi, garis skema terisi hitam + lumpur, cross-dissolve 12 frame)
- CUE TIMING: SFX: mesin ketik berhenti, kursi bergeser, jam berdetak.
- SFX MIKRO: ruang intel: jam dinding, kertas, telepon (SFX-18) · rel malam `b11`: detak jam, angin, ledakan teredam ×3 (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-03 ruang intel Jerman (lampu tunggal, asap rokok, peta dengan pin). Tangan memindah pin kembali ke selatan.
- VO | German intelligence did see movement in Belarus. Some officers warned that an attack was coming in the centre.
- VO | But the overall picture still pointed south, and the reserves stayed where they were.
- SFX: mesin ketik berhenti, kursi bergeser, jam berdetak.
- VO | Then, in the nights before the offensive, the forests of Belarus joined in.
- VIS: SC-01 kembali: partisan memasang muatan di rel (siluet, nyala sumbu satu-satunya sumber cahaya).
- VO | Partisan brigades had been preparing for weeks. On the night of the nineteenth of June alone, according to the Imperial War Museum, they set some ten thousand charges on the railways behind Army Group Centre.
- VO | The attacks went on through the following nights. German and Soviet records disagree on the total. What mattered was the timing. The lines were cut just as the Germans would need them to move reserves.
- VO | Trains stopped. Telephone lines went dead. Units that would soon be ordered to plug a gap found the roads behind them blocked.
- MAP: titik ledakan menyala satu per satu di jaringan rel di belakang garis Jerman (ratusan titik, bukan 10.000 — label "schematic").
- SRC: peringatan (Part 1, I/V); 10.000 muatan malam 19 Jun (IWM, K); total beda (Wikipedia Rail War, K); efek logistik (I).

### 07:00–07:32 · 2.4 Rawa yang "tidak bisa dilewati"
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-06
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: rawa SU-76M: air rawa, SFX-20 ringan, katak (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: S-03 (DRAMATISASI)
- VIS: SC-06 rawa Pripyat pagi berkabut: zeni meletakkan balok kayu melintang (corduroy road), prajurit berjalan dengan bantalan kayu di kaki. Kamera setinggi lutut, air bergoyang di FG.
- VO | One more surprise was hidden further south, in the wetlands on the approaches to Bobruisk.
- VO | Much of this ground looked useless for an attack. The Soviet 65th Army, under General Pavel Batov, planned to come through it anyway.
- VO | Engineers laid roads of logs across the bog, and soldiers practised crossing the marsh on wooden swamp shoes.
- VO | Where the Germans expected a quiet flank, there would be an assault.
- SRC: 65th Army/Batov, jalan balok, sepatu rawa (Bobruysk offensive Wikipedia, dossier, V); "useless" = persepsi (I).

### 07:32–07:42 · 2.5 Hitung mundur
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: sunyi total 1,5 dtk → CUE **S-00** (perintah siaga baterai, Rusia, 2 dtk) di detik terakhir beat → transisi ke Babak 3.
- MAP: kalender isometrik membalik 19 → 20 → 21 Juni; seluruh peta meredup biru malam.
- VO | By the evening of the twenty-first of June, everything was in place.
- SFX: sunyi total 1,5 dtk → CUE **S-00** (perintah siaga baterai, Rusia, 2 dtk) di detik terakhir beat → transisi ke Babak 3.

---

## BABAK 3 · THE BARRAGE & THE FORTRESSES (07:42–11:50)

### 07:42–08:21 · 3.1 Bukan satu pukulan
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: kamera isometrik turun ke garis depan; panah kecil "probe" menusuk di banyak titik (22 Jun), lalu tiga panah besar menyala (23 Jun utara/tengah, 24 Jun selatan).
- VO | The deception had worked. Now the Red Army had to break a line the Germans had been digging for nine months.
- VO | The offensive did not open with a single blow. On the twenty-second, Soviet battalions probed the German line in strength, testing where it would give.
- VO | The main assaults came over the next two days. On the twenty-third, in the north and centre, around Vitebsk, Orsha and Mogilev. On the twenty-fourth, in the south, towards Bobruisk.
- VO | Each of them began the same way.
- SRC: 22 Jun reconnaissance in force; 23/24 Jun serangan utama (Wikipedia, IWM, K untuk jam).

### 08:21–09:02 · 3.2 Gempuran
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-04, SC-04b
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: CUE **S-01** ("Ogon!", 2 dtk) di awal beat → tembakan pertama → gempuran berlapis (low-end 30–60 Hz, ducking narasi −4 dB).
- SFX MIKRO: baterai `art2d`: SFX-18 telepon → SFX-10 roda elevasi → SFX-11/12/13/14 isi sungsang → SFX-17 peluit → SFX-15 tembak+recoil → SFX-16 selongsong ke lumpur · parit `trench`: tanah runtuh, debu, dengung telinga, gempuran jauh (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: S-00, S-04, S-05/S-01 (narator masuk 3 dtk setelah salvo pertama) (DRAMATISASI)
- VIS: SC-04 lini meriam saat fajar: satu kru howitzer di FG (siluet), di belakangnya puluhan laras berjajar sampai cakrawala. Muzzle flash bergelombang kiri→kanan. Shake kamera (lihat blueprint §2.4).
- SFX: CUE **S-01** ("Ogon!", 2 dtk) di awal beat → tembakan pertama → gempuran berlapis (low-end 30–60 Hz, ducking narasi −4 dB).
- VO | In the breakthrough sectors, the guns stood almost wheel to wheel. Densities of around two hundred guns and mortars per kilometre of front are cited for this offensive. That is one barrel every few metres.
- VO | The bombardment lasted for around two hours. Then it lifted, and the infantry went forward close behind it, while aircraft attacked anything moving on the roads.
- VIS: SC-04b sisi Jerman: parit runtuh, debu turun dari atap bunker, kabel telepon putus (chiaroscuro: satu lampu minyak bergoyang).
- VO | German soldiers who had held these positions for months found their trenches smashed, their telephone wires cut, and the enemy already among them.
- SRC: 150–200/km di sektor terobosan (K); ±2 jam (K); efek di parit (I).

### 09:02–09:23 · 3.2b Langit
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-04c
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: langit: SFX-30 mesin Il-2, SFX-31 roket (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-04c dari ketinggian rendah di belakang Il-2 (aset lab `konvoi_il2`, kamera udara): asap gempuran di bawah, matahari pagi menembus debu (god rays).
- VO | Above the guns, the Soviet air armies went to work. Over Belarus, the Luftwaffe was hopelessly outnumbered. Many of its fighters had already been pulled back to defend Germany against Allied bombing.
- SRC: superioritas udara Soviet, Luftwaffe ditarik ke Reich (Part 1/IWM, V/I).

### 09:23–10:03 · 3.3 Perangkap kedua, dari Berlin
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: kota-kota benteng menyala sebagai menara kecil isometrik: Vitebsk, Orsha, Mogilev, Bobruisk. Garis rantai menghubungkan mereka.
- VO | Here the second trap closed, and this one had been set in Berlin.
- VO | In March 1944, Hitler ordered that certain towns be designated fortified places, Feste Plätze. Their garrisons were to hold out even if surrounded, pinning down Soviet forces like anchors in the line.
- VO | In Belarus, the list included Vitebsk, Orsha, Mogilev and Bobruisk.
- VO | On a map, it looked like a chain of strongpoints. In practice, divisions that could have pulled back were ordered to stay put, while Soviet armour flowed around them.
- MAP: panah Soviet mengalir di sekitar menara seperti air di sekitar batu (animasi aliran), menara ditinggal di belakang.
- SRC: Führerbefehl Nr. 11, 8 Mar 1944 (V); daftar kota (Part 1, V); efek (I, umum di Glantz & House/Zaloga).

### 10:03–10:31 · 3.3b Minta mundur, ditolak
- **[VISUAL: MODE A - Blueprint]** · adegan: SC-03b (ruang intel = war-room)
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- VIS: SC-03b markas Jerman, malam: telepon medan di meja, satu lampu dari atas (chiaroscuro keras), tangan menutup map. Tanpa wajah, tanpa simbol.
- VO | German commanders on the spot asked again and again for permission to fall back to better lines. The answers from Hitler's headquarters were mostly no, or yes when it was too late to matter.
- VO | Army Group Centre's commander, Field Marshal Ernst Busch, passed the orders down rather than fight them. Within a week he would be dismissed.
- SRC: permintaan mundur ditolak/terlambat (Part 1, Glantz & House; V/I); Busch diganti Model 28 Jun (V).

### 10:31–11:05 · 3.4 Vitebsk
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: dua panah menjepit Vitebsk dari utara dan selatan, bertemu di barat kota. Cincin merah menutup (25 Jun).
- VO | Vitebsk went first. Soviet forces struck to the north and south of the city and met behind it on the twenty-fifth of June.
- VO | Inside the ring was the German LIII Corps, nearly thirty thousand men.
- CUE **R-02** (radio Jerman, Vitebsk, 6 dtk) setelah "...nearly thirty thousand men." Narasi diam, peta zoom ke cincin.
- VO | Permission to break out came too late. Within days the corps had been destroyed, and very few of its men reached German lines.
- SRC: pengepungan 25 Jun (Vitebsk–Orsha offensive, V); LIII Corps ±30 rb (Part 1, V); breakout terlambat & sedikit yang lolos (K).

### 11:05–11:28 · 3.4b Di dalam cincin
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: zoom ke cincin Vitebsk; tiga label unit muncul kecil (LIII Corps, 206th Infantry Division, 4th Luftwaffe Field Division) lalu satu per satu pudar.
- VO | The pocket held infantry divisions and Luftwaffe field troops, airmen turned into foot soldiers. Some tried to fight their way out to the south-west in small groups through the forests.
- VO | Most were caught in the open by Soviet artillery and aircraft before they had gone far.
- SRC: komposisi kantong (Part 1, V); upaya breakout kelompok kecil & nasibnya (K, ringkasan sekunder).

### 11:28–11:50 · 3.5 Orsha, Mogilev
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: menara Orsha (27 Jun) dan Mogilev (28 Jun) runtuh jadi asap; jalan raya Moskow–Minsk menyala sebagai garis emas dari Orsha ke barat.
- VO | Orsha fell on the twenty-seventh of June, opening the highway from Moscow to Minsk. Mogilev, on the Dnieper, fell the next day.
- VO | In less than a week, the northern half of the balcony had given way. And in the south, the marsh had opened.
- SRC: tanggal Orsha/Mogilev (Wikipedia, V/K ±1 hari antar sumber).

---

## BABAK 4 · THE POCKETS (11:50–16:12)

### 11:50–12:50 · 4.1 Bobruisk
- **[VISUAL: MODE A - Blueprint → MODE B - Graphic Novel Ink]** · adegan: SC-06b, SC-07
- LAYER: A: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
  B: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Transisi: Blueprint-to-Reality Zoom (zoom ke simbol kota/divisi, garis skema terisi hitam + lumpur, cross-dissolve 12 frame)
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: rawa: air, langkah di lumpur · Bobruisk: SFX-20 rantai, SFX-22 turret, SFX-23 tembakan, logam terbakar (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: R-04 (kru Pz IV, intercom), S-03 (DRAMATISASI)
- VIS: SC-06b pagi 24 Jun: infanteri dan tank ringan muncul dari kabut rawa di atas jalan balok (POV rendah, kabut MG tebal).
- VO | So far, the Germans had lost cities. In the next ten days, they would lose whole armies.
- CUE **S-03** (bisikan Soviet di rawa, 2 dtk) di awal beat, di atas kabut, sebelum narasi.
- VO | On the twenty-fourth of June, the 65th Army came out of the marsh where the Germans had not expected it.
- MAP: panah 65th Army (dari selatan rawa) dan panah dari timur (Rogachev) menjepit Bobruisk di Berezina; cincin menutup 27 Jun.
- VO | Together with a second thrust from the east, it cut through the German Ninth Army. By the twenty-seventh of June, a large part of that army was surrounded around Bobruisk, on the Berezina River.
- VIS: SC-07 kantong Bobruisk: **Dutch angle 15–20°**, jalan penuh truk, kereta kuda, meriam tertinggal; asap MG, api di BG. Il-2 melintas (siluet) ke arah kamera.
- VO | Inside the pocket, trucks, horses, guns and men jammed the few roads leading west. Soviet aircraft attacked the columns again and again.
- VO | Vasily Grossman, a Soviet war correspondent, reached Bobruisk soon afterwards and described the roads out of the town as a field of wreckage and the dead.
- VO | Bobruisk fell on the twenty-ninth of June.
- SRC: 65th Army keluar dari rawa (V); pengepungan 27 Jun (V/K); serangan udara (dossier, V); Grossman (dossier: *A Writer at War* hlm. 273; bab "The Bobruisk Pocket" juga ada di *The Years of War*) — parafrase, **GERBANG: cocokkan dengan teks buku sebelum generate VO; kalau tidak cocok, hapus baris ini**; jatuh 29 Jun (V).

### 12:50–13:16 · 4.1b Keluar dari kantong
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: dari cincin Bobruisk, satu panah tipis Jerman menembus ke barat laut lalu pecah jadi titik-titik.
- VO | Some of the trapped troops did break out to the north-west, in a desperate column that lost most of its heavy weapons on the way. Those who got through reached German lines with little more than their rifles.
- VO | The Ninth Army, as a fighting force, had been destroyed in less than a week.
- SRC: breakout sebagian ke barat laut (Bobruysk offensive, K angka); "Ninth Army no longer exists" (Adair hlm. 135, K → diparafrase).

### 13:16–14:03 · 4.2 Jalan ke Berezina
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-08, SC-09
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: Il-2 strafing: SFX-34 Bf 109, SFX-30 mesin Il-2, SFX-31 RS-82, SFX-32 kanon 23 mm · kolom T-34: SFX-20 berat, SFX-21 pegas Christie, SFX-22 turret (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: R-06 → R-05 (narator masuk setelah R-05), S-02 (DRAMATISASI)
- VIS: SC-08 jalan hutan menuju Berezina: kolom Jerman bergerak, satu StuG di depan. Langit: Il-2 menukik rendah (aset lab `konvoi_il2`). Malam berikutnya: kolom bergerak tanpa lampu.
- VO | Further north, what remained of the German Fourth Army was trying to get back across the Berezina.
- VO | The roads ran through forest and swamp. By day they belonged to the Soviet air force. Il-2 ground-attack aircraft came in low over the columns, and the Germans moved at night whenever they could.
- CUE **R-03** (komandan StuG, radio Jerman, 6 dtk) setelah "...whenever they could."
- VO | Soviet tank columns, many with the new T-34-85, did not stop to besiege anything. They drove past the strongpoints and deep into the rear, racing for the river crossings.
- VIS: SC-09 **kontras skala**: satu prajurit Jerman di tepi jalan (FG, siluet) menatap kolom T-34-85 yang mengalir sampai cakrawala (BG, debu, matahari rendah).
- CUE **S-02** (teriakan Soviet, 3 dtk) di akhir shot kontras skala, sebelum potong ke peta Minsk.
- SRC: Fourth Army mundur ke Berezina, udara Soviet menguasai jalan siang hari (Part 1, V); T-34-85 dipakai luas (V); kontras skala = gaya visual, bukan klaim jumlah.

### 14:03–14:34 · 4.2b Sungai Berezina, dua kali
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-08b
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: Berezina: air, jembatan kayu berderit, tembakan jauh (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-08b tepi Berezina saat senja, jembatan kayu darurat penuh kendaraan; overlay sangat tipis (5%) sketsa salju dan kereta kuda tahun 1812 di permukaan air, lalu hilang.
- VO | The Berezina had seen this before. In November 1812, the remnants of Napoleon's Grande Armée had crossed it near Borisov, in one of the most desperate retreats in military history.
- VO | Now another invading army was trying to get across the same river, under the codename of a general who had fought Napoleon.
- VO | Borisov fell to the Red Army on the first of July 1944.
- SRC: penyeberangan Berezina Nov 1812 dekat Borisov (V); Borisov dibebaskan 1 Jul 1944 (V).

### 14:34–15:14 · 4.3 Minsk
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: dua panah tank dari timur laut dan tenggara menuju Minsk; bertemu 3 Jul. Wilayah di timur Minsk diarsir: kantong besar.
- VO | The prize was Minsk, the Belarusian capital, in German hands since 1941.
- VO | Soviet tank forces closed on it from the north-east and the south-east. On the third of July 1944, they entered the city.
- VO | East of Minsk, a mass of German troops from the Fourth Army and the wreckage of other formations was now cut off. Estimates put it at around one hundred thousand men. Over the following days, most were killed or captured as they tried to break out to the west.
- SRC: Minsk 3 Jul (V); ±100 rb terjebak (K).

### 15:14–15:45 · 4.3b Akhir Fourth Army
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-09b
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: hutan sunyi: angin, burung jauh, kain berkibar (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-09b hutan timur Minsk, kabut pagi: senapan ditumpuk, bendera putih kecil di dahan (tanpa wajah, tanpa simbol).
- VO | The men in the pocket east of Minsk tried for days to break through, in groups heading north-west and west. By the eighth of July, the general commanding them had been captured, and organised resistance was over. Some forty thousand had been killed. Most of the rest were taken prisoner.
- VO | Of the three German armies that had held the balcony at the start of the offensive, two had now been almost wiped out, and the third had been driven back in pieces.
- SRC: breakout 5 Jul, Müller tertangkap 8 Jul, ±40.000 tewas dari ±100.000 terkepung (Wikipedia Minsk offensive, K: satu sumber utama, cek Glantz *Belorussia 1944*; nama tidak dibacakan); 4th & 9th Army hancur, 3rd Panzer Army terpukul (V/K).

### 15:45–16:12 · 4.4 Lubang di peta
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: zoom out perlahan; celah di front Jerman ditandai garis putus-putus selebar ratusan km; panah Soviet terus ke Lituania dan Vistula (pudar).
- VO | By the fourth of July, the hole in the German front was hundreds of kilometres wide. Army Group Centre's commander had already been replaced, and his successor had no reserves to fill it.
- VO | The offensive would roll on into Lithuania and to the Vistula. But in Belarus, the decisive fighting was over in under two weeks.
- SRC: Busch diganti Model 28 Jun (V); celah ratusan km (K, angka beda); lanjut ke Vistula (V).

---

## BABAK 5 · THE PARADE & THE QUESTION (16:12–20:17)

### 16:12–16:52 · 5.1 Parade of the Vanquished
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-10, SC-10b
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: langkah kaki ribuan (ritme acak), sesekali satu teriakan jauh dari kerumunan (tidak diterjemahkan), lalu sunyi.
- SFX MIKRO: parade: langkah ribuan kaki di batu, kerumunan, truk penyiram · jalan dicuci: semprotan air, sikat (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-10 Moskow, 17 Jul 1944: jalan lebar, barisan tawanan dari kejauhan (tanpa wajah, tanpa simbol), kerumunan di trotoar dalam siluet. Musik berhenti; hanya langkah kaki.
- VO | There was one more act to come, and it was staged far from the battlefield.
- VO | On the seventeenth of July 1944, Moscow staged something new.
- VO | About fifty-seven thousand German prisoners, most of them captured in Belarus, were marched through the city. At their head walked nineteen German generals.
- VO | The columns moved along the Garden Ring and through the streets while Muscovites watched. Several accounts describe the crowds as almost silent.
- SFX: langkah kaki ribuan (ritme acak), sesekali satu teriakan jauh dari kerumunan (tidak diterjemahkan), lalu sunyi.
- VIS: SC-10b truk penyiram jalan lewat di belakang barisan terakhir; air memantulkan langit pucat (shot simetris, low angle).
- VO | Behind the last column came street-cleaning trucks, washing the road. The symbolism was deliberate.
- SRC: Parade of the Vanquished: tanggal, ±57.000, 19 jenderal, truk penyiram, kerumunan diam (Wikipedia, RBTH, V).

### 16:52–17:10 · 5.1b Pesan untuk siapa
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-10c
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: sunyi kota, angin (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: SC-10c fotografer dan kamera newsreel di trotoar (siluet), lensa mengikuti barisan.
- VO | The parade had an audience beyond Moscow. Newsreel cameras filmed it, and the pictures went abroad. The point was that nobody, friend or enemy, could doubt how many prisoners the Red Army had taken.
- SRC: tujuan propaganda + newsreel (Parade of the Vanquished Wikipedia, V/I).

### 17:10–17:55 · 5.2 Seberapa besar?
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: kembali ke peta isometrik 22 Jun vs 4 Jul berdampingan (split screen), rentang angka muncul sebagai batang dengan ujung kabur (bukan satu angka).
- VO | So how big was Bagration?
- VO | German losses for the whole offensive are given across a wide range, from around three hundred and fifty thousand to more than six hundred thousand killed, wounded and captured, depending on the source and the dates counted.
- VO | Soviet losses were severe as well. Official Soviet figures give about one hundred and eighty thousand killed and missing, and close to six hundred thousand wounded and sick.
- VO | Some historians call it the worst defeat in German military history. The Imperial War Museum goes further and calls it the greatest military defeat of all time.
- SRC: 350.000–670.000 (Britannica, K); Soviet resmi 180.040 tewas/hilang + 590.848 luka/sakit (Wikipedia Operation Bagration, Hoover; V, sumber lain 178.507, Zaloga beda); IWM judul (V).

### 17:55–18:39 · 5.2b Yang terjadi sesudahnya
- **[VISUAL: MODE A - Blueprint]**
- LAYER: L-A1 kertas kalkir staf (krem arsip, lipatan, grid koordinat slate blue) · L-A2 garis front + panah vektor + kotak divisi · L-A3 teks mesin tik / skema unit garis putih · L-A4 lampu meja, debu di berkas cahaya
- Masuk/keluar: Artillery Flash Wipe bila beat sebelumnya MODE B
- CUE TIMING: SFX: (lihat cue-sheet.md)
- MAP: panah Soviet berlanjut: Vilnius (13 Jul), Lublin (24 Jul), lalu berhenti di Vistula dekat Warsawa (akhir Jul). Kota Warsawa berdenyut 1 Agt.
- VO | The collapse in Belarus did not stop at its borders. Vilnius was taken on the thirteenth of July. By the end of the month, Soviet forces stood on the Vistula, close to Warsaw.
- VO | On the first of August, the Polish Home Army rose against the Germans in the city. That uprising, and the Red Army's halt outside it, is a story of its own.
- VO | For Germany, the arithmetic was now impossible. It had to rebuild a whole army group in the east while the Allies broke out of Normandy in the west.
- SRC: Vilnius 13 Jul, Lublin 24 Jul, Vistula akhir Jul, Pemberontakan Warsawa 1 Agt (V).

### 18:39–19:03 · 5.3 Kenapa jarang diingat di Barat
- **[VISUAL: MODE B - Graphic Novel Ink]**
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- VIS: rak buku/arsip (siluet), lampu menyapu judul-judul tanpa teks terbaca; lalu peta Belarus pudar ke abu.
- VO | Part of the answer is the Cold War. For decades, Western readers learned the Eastern Front mainly from German memoirs, and the generals who wrote them had little reason to dwell on Belarus.
- VO | Soviet archives stayed largely closed. Detailed studies in English came late, many of them only after 1991.
- SRC: argumen "forgotten battle" (Glantz, I); arsip Soviet tertutup hingga 1991 (V).

---

### 19:03–20:17 · 5.4 D-Day dan ingatan (penutup)
- **[VISUAL: MODE B - Graphic Novel Ink]** · adegan: SC-01, SC-10b
- LAYER: L1 latar depan kabur (rumput/kawat, 1,9×) · L2 bidang aksi unit riset (1,0×) · L3 asap hitam gumpal + api on twos (0,55×) · L4 cakrawala hutan + langit membara (0,1–0,25×)
- Masuk dari MODE A: Blueprint-to-Reality Zoom
- CUE TIMING: SFX: (lihat cue-sheet.md)
- SFX MIKRO: rel malam `b11`: detak jam, angin, ledakan teredam ×3 · jalan dicuci: semprotan air, sikat (detail & prompt: `SOUND-DESIGN.md` §2/§4)
- DIALOG: – (DRAMATISASI)
- VIS: split screen pantai Normandia (kiri, biru dingin) dan jalan Belarus (kanan, kuning debu) → keduanya menyatu jadi satu peta Eropa dengan dua tekanan.
- VO | Bagration is often compared with D-Day, which came just over two weeks earlier.
- VO | The comparison is tempting, but the two fronts depended on each other. Germany could not send the same reserves to Normandy and to Belarus. Pressure in the east helped the landings in the west, and the landings helped the east in turn.
- VO | What can be said is this. In the summer of 1944, the biggest single collapse of the German army happened in Belarus, in a campaign that many people in the West have never heard named.
- VIS: kembali ke SC-01 rel hutan, pagi, sunyi; lalu SC-10b air di jalan Moskow.
- VO | It began with dummy tanks and wooden swamp shoes. It ended with prisoners walking through Moscow, and trucks washing the road behind them.
- END SCREEN (20:30–20:50): kartu video berikut (rencana seri Bagration / video World History terkait) + playlist. Tanpa "smash subscribe".
- SRC: D-Day 6 Jun vs 22 Jun (V); saling ketergantungan front (I, umum di literatur).

## Catatan untuk deskripsi / komentar sematan (bukan di dalam video)
- Angka kerugian adalah perkiraan; sumber berbeda (Glantz & House; Frieser; Britannica; Krivosheev).
- Angka Rail War berbeda antara data Jerman dan Soviet (IWM: ±10.000 muatan malam 19 Jun; Wikipedia: ±40.000 dalam lima malam).
- Kepadatan artileri hanya berlaku di sektor terobosan.
- Dialog radio dan teriakan adalah dramatisasi, bukan rekaman asli.
- Visual 2.5D adalah rekonstruksi ilustratif; peta skematis.
