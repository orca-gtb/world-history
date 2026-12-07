# Bagration long-form 20+ menit · checkpoint (order Nanda 6 Des 2026, brief dari Dio / YT Studio Ask)

Pengingat otomatis: 00.01 WIB 7 Des 2026 (trig_01FgY6emLNU6NWEjN93GCgUs). Kalau sesi terhenti, lanjut dari item pertama yang belum dicentang.
Aturan: fakta bersumber (status V/K/I seperti `research/bagration-part1-script.md`), dialog radio = DRAMATISASI berlabel, ElevenLabs hanya prompt (tanpa generate), QG0/QG5 tetap Nanda, tanpa simbol Nazi, tokoh Nazi netral/kritis.

- [x] P0 Prioritas 1 (order pertama, aset AV): sudah tuntas di `lab/v4/BAGRATION-AV-PLAN.md` (F1–F5, commit 09d1b44)
- [x] P1 Cek fakta brief Dio -> `FACTCHECK.md`
- [x] P2 Naskah VO lengkap British RP, 5 babak, timestamp + cue visual/peta/SFX -> `script.md`
- [x] P3 Cue sheet radio Wehrmacht / teriakan Red Army + prompt ElevenLabs + rantai filter -> `cue-sheet.md`
- [x] P4 Blueprint peta strategis 2.5D + breakdown layer per adegan kunci -> `visual-blueprint.md`
- [x] P5 Self-review jujur (rubrik 4 × 25) + perbaikan -> `self-review.md`
- [x] P6 Laporan ke Nanda
- Hasil: 84 → 95/100 (lihat self-review.md). Sisa: peta isomap + layer SVG belum dibangun; gerbang Grossman; cocokkan garis depan F0.
- Trigger 00.01: semua item selesai. Cukup cek ulang, tidak perlu mengerjakan ulang.

## Fase 2 (perintah Nanda 6 Des 2026: kerjakan terus sampai limit; trigger 00.01 tetap aktif)
Kalau sesi terhenti, lanjut dari item pertama yang belum dicentang.
- [x] Q1 (selesai via teks Wikipedia, lihat blueprint §1.3; sebelumnya tertunda: Wikimedia rate-limit 429 pada 6 Des pagi; coba lagi nanti, cukup 1 permintaan thumbnail) — update 6 Des siang: pencarian lolos, kandidat peta di Commons: `Operation bagration overview 22 june 1944 to 29 august 1944 ru.png`, `Operation bagration battle wizebsk 1944 june 22-27.png`, `Operation bagration-bobruisk operation-june 24-27 1944.png`, `Operation bagration minsk pocket 1944 june 29-july 03.png`; permintaan imageinfo kedua kena 429 lagi. Lisensi belum dicek; peta ini hanya acuan, tidak masuk video. Cocokkan garis depan F0 (22 Jun) dengan sumber peta → update `visual-blueprint.md` §1.3
- [x] Q2 Bangun `lab/v4/map/isomap.tsx` + renderer still/demo (F0–F4)
- [x] Q3 Lanjutkan isomap F5–F11 + guncangan gempuran + render video peta
- [x] Q4 Layer SVG latar baru: `lab/v4/scenes/bagsc.tsx` (SC-04 lini meriam, SC-07 kantong Bobruisk Dutch angle 17°, SC-09 kontras skala), 3 video bisu 10 dtk di `lab/v4/out/scenes/<sc>/`
- [ ] Q5 Laporan ke Nanda

## Fase 3 (perintah Nanda 6 Des 2026 sore: lanjut sampai limit; trigger 00.01 tetap)
Status brief Dio ±45% (A dokumen 100%, B peta 90%, C adegan ±30%, D audio ±25%, E rakit 0%). VO/cue butuh keputusan kredit Nanda.
- [x] R1 SC-07 rapikan (v2: jalan berkelok, bangkai sampai 11 m dari as jalan; v1 disimpan): bangkai menyebar, ada yang dekat kamera
- [x] R2 SC-01 rel hutan malam: partisan siluet bertopi + sumbu menyala, 3 ledakan jauh (t 2,0/5,0/7,8) di balik pinus 3 lapis
- [x] R3 SC-08b tepi Berezina: jembatan kayu darurat, truk + kereta kuda + pejalan kaki merayap ke barat, pantulan air, kabut sungai (overlay sketsa 1812 tidak dibuat: butuh gambar berlisensi)
- [x] R4 SC-06 rawa Pripyat: kabut per-kedalaman, jalan gelondong, 2 zeni memikul balok, regu infanteri + tank muncul dari kabut (tank = T-34/76 aset lab; T-70 belum ada)
- [x] R5 Q1 via skill wikipedia:fetch: F0 cocok di 5 titik uji, tidak perlu ubah peta
- [x] R7 SC-08 jalan hutan siang: kolom Jerman mundur ke barat + StuG III G (Balkenkreuz di sisi), Il-2 menukik, ledakan RS di jalan
- [x] R8 SC-04b parit Jerman: lampu minyak berayun (chiaroscuro), 7 gempuran, kilat dari bukaan, tanah jatuh, 2 prajurit merunduk
- [x] R8b Koreksi: unit riset dipakai (StuG III G, Sd.Kfz. 251 fleet v3; SU-76M pustaka src/ww2). T-34-85 belum diriset → tugas baru R10
- [x] R10a SC-09 kini memakai T-34 terukur pack v3 (`t34_obr42`, turret heksagonal + kubah = sah Jun 1944 per B2_02), roda/rantai beranimasi lewat poseSide
- [ ] R10 T-34-85 ke fleet terukur (butuh referensi 3-view + spesifikasi seperti specs/*.measure.json), lalu ganti siluet SC-09
- [x] R9a SC-02 tank tiruan (papan T-34 dari pustaka riset t34_76, kamera memutar 150° → sisi belakang triplek + reng + tiang penyangga; regu menarik jaring)
- [x] R9 Sisa adegan: SC-03 (pin merah menumpuk di depan balkon Belarus), SC-03b (markas Jerman: pin + panah di selatan, mengira pukulan di Ukraina), SC-09b (senapan ditumpuk + kain putih, kabut, tanpa korban), SC-10/10b (kolom tawanan lewat kiri→kanan, kerumunan, truk penyiram ZiS-5 mencuci aspal). Sumber fakta 03b/10: artikel Wikipedia Operation Bagration (ekspektasi OKH di Ukraina) dan parade tawanan Moskow 17 Juli 1944 (± 57.000 tawanan, jalan dicuci sesudahnya)
- [x] R6 Laporan ke Nanda (fase 3)

## Serah-terima untuk sesi trigger 00.01 WIB (6 Des 2026)
- Status terakhir: SC-08 v3 disetujui Nanda ("bagus sekali"), commit d7eca7e. Progres brief Dio ±63% (A 100, B 100, C ±70, D ±25, E 0).
- Langkah berikut, urut:
  1. R9 SC-02 tank tiruan (blueprint baris SC-02): mode baru `sc02` di `lab/v4/scenes/bagsc.tsx`, siang pucat, jaring kamuflase, tank kayu pipih yang terungkap saat kamera melintas. Cek pustaka unit riset dulu (fleet v3 `lab/v3/fleet/specs`, `src/ww2/vehicles.tsx`) sebelum menggambar apa pun.
  2. SC-03/03b ruang intel, SC-09b hutan timur Minsk, SC-10 parade Moskow.
  3. R10 T-34-85: menunggu referensi 3-view dari Nanda.
- Alur render: `BSC=<mode> node lab/v4/scenes/bagsc.mjs --still a,b` → cek still → `--demo --part k/6` ×6 paralel → `--encode`. Versi lama diganti nama `_vN`, jangan dihapus.
- Keputusan Nanda yang masih terbuka: generate VO ElevenLabs (±15.400 karakter), cek kutipan Grossman ke buku, film 20 menit vs seri 4 bagian.

## Fase 2D murni (spec Nanda 7 Des 2026) — acuan: `STYLE-2D.md`
- [x] S1 Spec 2D dicatat + koreksi fakta (Hartmann, Stuka/sirene, kantong Orsha, Panther, T-34-85)
- [x] S2 Pilot `p2d`: T-34 terukur menembak (recoil laras, hentak suspensi, debu), StuG fleet terbakar, multiplane 4 lapis, garis tinta, palet flat, FX on twos
- [ ] S3 Persetujuan gaya pilot oleh Nanda
- [ ] S4 Konversi SC-01…SC-10 ke 2D murni
- [ ] S5 Peta top-down kertas staf (ganti isomap)
- [ ] S6 Il-2 strafing side-scroll + Bf 109G dive-zoom (smear frames)

## Dual-Mode (arahan Dio 7 Des 2026: Mode A War-Room + Mode B Graphic Novel Ink)
- [x] D1 `script-dualmode.md`: naskah VO lengkap 00:00–20:17 (teks VO tidak diubah) + penanda [VISUAL: MODE A/B] per beat, layer 2D, transisi, cue suara. 34 beat MODE A, sisanya MODE B / A→B
- [x] D2 Pilot MODE A `wra`: kertas staf + grid, angka mesin tik (5.818 vs 495, label 'Soviet figures'), skema garis putih T-34 dari geometri terukur, garis ukur 5,92 m
- [x] D3 Pilot MODE B `p2d` (lihat bagian 2D murni)
- [x] D4 Pilot disetujui implisit ("Lanjutkan", 7 Des) → konversi mulai dari Babak 1
- [x] D5 Transisi: `trzoom` (A→B, peta → simbol divisi Vitebsk terisi hitam + lumpur → parit Wehrmacht siluet), `trzoomv` (A→B ke Khatyn → desa terbakar 1.3b), `trflash` (B→A, kilatan tembakan T-34 p2d → putih → peta front awal Juli, F0 hantu + divisi X)
- [x] D7 Mesin peta staf top-down `lab/v4/scenes/war2d.tsx` (StaffMap): kertas krem + lipatan + grid derajat berlabel, sungai/rawa/kota dari isomap, front tinta merayap (pathLength + filter tinta + titik tinta di ujung), kotak divisi (inf X / panzer oval) stempel → kedip → X hitam, debu di berkas lampu
- [x] D8 Babak 1: `b11` (1.1 rel malam, 22 JUNE 1944, ledakan jauh + rel putus), `b12` (1.2 front 1941/42/43 skematis + 25 kotak divisi jadi X + teks 25 DIVISIONS · ~300,000 MEN · 13 DAYS), `wra` (1.3 angka), `b13` (1.3 panah harapan OKH ke Ukraina, cadangan panzer selatan, balkon diarsir, 5 Feste Plätze), `b13b` (1.3b desa terbakar DIAM + potong ke cerobong), `b14` (1.4 montase + statis R-01 + judul I. THE LIE)
- [x] D9 `b14` (koreksi Nanda 7 Des): montase kartu 2 dtk DIHAPUS. Diganti flash-forward animasi nyambung: Shot A pan panjang (2 ML-20 + kru, 4 T-34 terukur roda/track berputar, 6 infanteri lari, Il-2 tembak RS-82, StuG III G + Sd.Kfz. 251 fleet + Pz IV H kena & terbakar) → asap → Shot B Moskow 17 Jul 1944 (tawanan tanpa helm/senjata/wajah, 2 pengawal, truk penyiram ZiS-5 roda berputar) → statis R-01 → I. THE LIE. `b11` ditambah Sd.Kfz. 251 + 2 penjaga rel Jerman (jalan → jongkok saat ledakan).
- [x] D14 Pack terukur T-34-85 dari referensi Nanda 7 Des (gambar di scratchpad, tidak di-commit). Siluet fleet; tinggi −8,8% vs sumber, 1 ref → kepercayaan C. Dipakai di b14.
- [x] D15 Fisika keras 2D (arahan Dio 7 Des, `lab/v4/scenes/phys2d.ts`): b14 (inersia, rem menukik, short-halt + urutan tembak 15 frame, lumpur, Il-2 lurus), p2d (pitch pegas-peredam + urutan tembak), sc06 (SU-76M 3,5 m/s, infanteri 1,4 m/s), sc08 (pull-out Il-2 ±4,5G, bukan ±10G), sc09 (kolom T-34 tidak lagi naik-turun). art2d/sc04 sudah memakai recoil GunView; b11/tb2d tanpa unit bergerak.
- [x] D16 SFX b14 disinkron ulang (flashforward_sfx_v2.mp4) + SFX-23 tembakan 85 mm baru (17 kredit).
- [x] D17 sc06: zeni kini berdiri DI DALAM air rawa (tenggelam 0,45 m, kaki terpotong garis air + riak), balok di ketinggian tangan. sc09: kolom T-34 kini bergerak ke kiri searah hadap siluet (jalan menyamping dihapus), lajur kedua digeser setengah jarak. Pz IV b14 masih bentuk library (sisa).
- [x] D18 Pack dari foto Nanda 7 Des (`lab/v4/aircraft/refcheck.py` + `refcheck.json`, angka saja; ref di scratchpad):
  - Ju 87 D-5: IoU 0,76–0,84 vs 5 tampilan. Roda utama −18 cm ke depan (3 ref sepakat). Dagu TIDAK diubah: ref berlabel "D-5" cocok dengan blueprint #13; dua profil berwarna kemungkinan varian B.
  - Il-2: IoU 0,88 (profil atas); profil bawah 0,62 (dua-kursi/garis ref tak tertutup) → tidak diubah, sirip bertentangan antar ref.
  - Bf 109 G-2/G-4 (spec baru `bf109g`): geometri F-4 terukur, IoU 0,884 vs ref G. Beulen G-6 belum (tidak terlihat di ref). Swastika ref tidak digambar.
  - PaK 40: as→sekop 3,6 D di 2 ref (lama 4,4 D) → trail −70 cm; laras ke belakang (bk 55→85); sumbu laras 72→92 cm (1 ref jelas).
  - ML-20: sumbu laras 1,56–1,57 D di 2 ref → trunnion 125→205 cm (cocok tinggi Wikipedia 2,27 m); trail 560→510 cm.
  - D-30 ditolak (pascaperang). StuG III awal dilewati (bukan G).
- [x] D19 Kru ML-20 art2d + b14 kini BERDIRI (sungsang ±160 cm), kaki di tanah (y − lift·k), skala = meriam.
- [x] D11 Koreksi Nanda 7 Des: formasi artileri terlalu rapi → `art2d` (SC-04 2D murni): 3 baris kedalaman selang-seling 5-4-3 (M-30 jauh, ML-20 tengah/dekat), jarak & elevasi tak seragam, tembakan gelombang tak rata, kru (pengisi, pembawa peluru, juru bidik), selongsong kosong jatuh ke lumpur 1,3 dtk setelah tembak
- [x] D12 `tb2d` (SC-02 2D murni): papan T-34 (pustaka t34_76) 3 baris selang-seling, miring tak seragam, satu ditopang tiang, regu tarik jaring; potong ke sudut balik (triplek, reng, tiang) karena 2D murni tak bisa memutar kamera. `b14` kini memakai tb2d + art2d (tanpa filter posterize)
- [x] D13 `SOUND-DESIGN.md`: 9 koreksi fakta brief audio Dio, 21 prompt SFX mikro, 5 cue dialog baru (S-04, S-05, R-04, R-05, R-06), lapisan suara per adegan; 15 beat MODE B di script-dualmode diberi baris SFX MIKRO + DIALOG. Belum di-generate (lisensi pending)
- [ ] D10 Babak 2–5: konversi adegan ke 2D + peta staf (pakai StaffMap/trzoom/trflash)
- [x] D6 Audio (7 Des): VO 33 beat Liam Dale 15:34 (QA transkrip lolos), 12 cue dialog, 19 SFX pesanan Dio, 7 ambience. Lihat `vo/audio-manifest.md`.
- Catatan: 'guyuran hujan' saat parade tidak bersumber → tidak dipakai
- [x] D20 (8 Des) Warna lab asli dikembalikan di semua adegan (filter siluet/tone override diganti grade cahaya penjaga rona). Lihat `lab/v4/LESSONS.md` L2.
- [x] D21 (8 Des) Audit skala otomatis: `calib.mjs` (satuan intrinsik terukur piksel) + `utag.tsx` + `bagsc.mjs --audit`, jalan otomatis di `lab/v4/scenes/renderall.sh`. Anomali diperbaiki: ML-20 b14 (−21 %), SU-76M sc06 (+45 %), Pz IV b14 (+20 %, diganti StuG IV fleet), papan T-34 sc02 (+17 %), ZiS-5 sc10 (−14 %). Semua adegan 0 FAIL.
- [x] D22 (8 Des) Protokol mekanis Dio: recoil 1f mundur/6f kembali teredam, getaran tanah per jarak, lintas rintangan (p2d gundukan 22 cm, b14 bibir kawah 30 cm), roda p2d sinkron (dulu 83×), Il-2 piringan baling-baling transparan + getaran sayap + jejak knalpot (b14, sc07, sc08), sc08 Il-2 masuk dari sisi kanan + pull-out ≤3G, helper bom parabola.
- [x] D23 (8 Des) FILM UTUH (keputusan Nanda: satu film, bukan seri). Perakitan:
  - `lab/v4/scenes/mapbeats.tsx`: 25 beat peta MODE A di atas StaffMap (panah tumbuh, cincin kepungan, arsir kantong, tanggal ketik, titik ledakan rel). Waktu tiap elemen diikat ke kata di naskah VO (`vo_timing.json`). Tanpa stempel (aturan repo), zoom hanya di momen kunci (kepungan, Khatyn, Moskow).
  - `bagsc.mjs`: `BSC_TS` (gerak lambat dirender ulang mulus), `BSC_RANGE` (render sebagian), `BSC_SUF`.
  - `lab/v4/film/edl.py` → `edl.json`: panjang beat = 0,6 + VO + 1,2 dtk; 6 jeda dialog DRAMATISATION (narasi diam) di beat 1.1, 3.2, 3.4, 4.1, 4.1b, 4.2. Total 17:54.
  - `lab/v4/film/assemble.py video|audio|mux`: segmen + subtitle EN + label DRAMATISATION, mix numpy (VO −16, dialog −17, bed −30 + duck −8 dB saat bicara), loudnorm 2-pass −14 LUFS / TP −1.
  - Belum ada (jujur): SC-04c langit, SC-06b, SC-10b/c truk penyiram (diganti teks peta + AMB-04), rak arsip 5.3 (diganti sc03b + peta). Klip yang dipakai ulang: sc03b ×4, sc08 ×2, sc10 ×3, b11 ×2.
- [x] D24 (7 Des) TARGET 20+ MENIT (permintaan Nanda: "minggu ini upload 1 video 20m+"). Film 17:54 → **20:25,8**, ditambah isi bersumber (bukan jeda kosong):
  - 4 beat VO baru Liam Dale, 1 take tiap beat (2.199 kredit): 2.4b dua pukulan Rokossovsky (32,0 dtk), 4.1a 20th Panzer ditarik dua arah (40,8), 4.1c Busch→Model + Rokossovsky Marsekal (37,0), 4.5 parade partisan Minsk 16 Jul (35,2). Transkrip kata ElevenLabs = naskah. Sumber: FACTCHECK #16–19.
  - Mode peta baru: `twoblows`, `reserve`, `model`, `partisans`. QA still: perbaikan zoom (unit terlalu kecil), label bertumpuk 20th Pz/Bobruisk, dan kotak hipodrom yang tampil seolah selebar 150 km di peta → diubah jadi INSET berlabel SCHEMATIC.
  - Urutan beat: `ORDER` di edl.py (beat baru bernomor 35–38, file `out/vo/vo_35..38.mp3`). b11 kini dipakai ×3 (callback partisan di 4.5).
- [x] D25 (7 Des) RAKIT FINAL v2: `lab/v4/out/film/bagration_film_v2.mp4` (tidak di-commit). 1280×720 30 fps, **1.225,8 dtk (20:25,8)**, video = EDL (selisih 0,01 dtk), 74 segmen, −14,02 LUFS / TP −1,0. QA: 0 layar hitam ≥0,5 dtk, 0 sunyi ≥3 dtk, still tiap segmen dicek, VO 4 beat baru terdengar (−16 s/d −18 dB).
  - Anomali v1 → v2: cutaway b11 di 4.5 menampilkan kartu "22 JUNE 1944" di beat bertanggal 16 Juli → titik masuk digeser ke 4,0 dtk (setelah kartu hilang). v1 disimpan, tidak dihapus.
  - Sisa kekurangan jujur: klip dipakai ulang (sc03b ×4, sc10 ×3, b11 ×3); b11 menampilkan patroli Jerman di rel (ledakan partisan di latar), bukan partisan.
