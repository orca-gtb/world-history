# Cue sheet radio & teriakan · Bagration long-form (DRAMATISASI)

**Status (7 Des 2026): SEMUA cue sudah di-generate** (R-01–R-06, S-00–S-05), 1 take, transkrip cocok. Detail & generation ID: `vo/audio-manifest.md`. File radio sudah difilter (`R-0x_radio.wav`).
Semua baris di bawah adalah **dramatisasi**, bukan rekaman asli. Di layar muncul label kecil `DRAMATISATION` (pojok kanan bawah, 60% opasitas, selama cue berbunyi); keterangan juga masuk deskripsi.
Waktu = perkiraan dari `script.md` (130 kata/menit). Re-time setelah VO asli ada.

## 1. Tabel cue

| Cue | Waktu (±) | Beat | Bahasa | Baris (asli) | Subtitle EN | Subtitle ID | Durasi | Narasi saat cue | Musik/SFX |
|---|---|---|---|---|---|---|---|---|---|
| R-01 | 02:58 | 1.4 flash-forward | DE radio | „…Front durchbrochen… wir sind eingeschlossen… kommen!“ | "...front broken through... we're surrounded... come in!" | "...front jebol... kami terkepung... jawab!" | 4 dtk | diam | musik −10 dB, statis naik |
| S-00 | 07:40 | 2.5 hitung mundur | RU teriak | «Батарея, к бою!» (Batareya, k boyu!) | "Battery, stand to!" | "Baterai, siap tempur!" | 2 dtk | diam | sunyi total sebelum cue |
| S-01 | 08:21 | 3.2 gempuran | RU teriak | «Огонь!» (Ogon!) | "Fire!" | "Tembak!" | 2 dtk | diam → narasi masuk 3 dtk setelah salvo pertama | gempuran, narasi di-duck −4 dB |
| R-02 | 10:48 | 3.4 Vitebsk | DE radio | „Hier Korps-Gefechtsstand Witebsk. Russen nördlich und südlich durchgebrochen. Wir sind eingeschlossen. Erbitte Befehl zum Ausbruch!“ | "Corps command post, Vitebsk. The Russians are through to the north and south. We are surrounded. Request orders to break out!" | "Pos komando korps, Vitebsk. Rusia tembus di utara dan selatan. Kami terkepung. Minta perintah untuk menerobos keluar!" | 6 dtk | diam | ambience artileri jauh −18 dB |
| S-03 | 11:51 | 4.1 Bobruisk (rawa) | RU bisik | «Тихо… вперёд.» (Tikho… vperyod.) | "Quiet... move." | "Pelan... maju." | 2 dtk | diam | kabut, air rawa, katak/serangga |
| R-03 | 13:42 | 4.2 jalan ke Berezina | DE radio (komandan StuG) | „Panzer, zehn Uhr! Achthundert! … Feuer! … Da kommen noch mehr!“ | "Tanks, ten o'clock! Eight hundred! ... Fire! ... More of them coming!" | "Tank, arah jam sepuluh! Delapan ratus! ... Tembak! ... Masih ada lagi!" | 6 dtk | diam | mesin StuG, tembakan 75 mm saat "Feuer" |
| S-02 | 14:00 | 4.2 kontras skala | RU teriak | «Вперёд, на Минск! За Родину!» (Vperyod, na Minsk! Za Rodinu!) | "Forward, to Minsk! For the Motherland!" | "Maju, ke Minsk! Demi Tanah Air!" | 3 dtk | diam | gemuruh rantai T-34 |

Cue tambahan S-04, S-05, R-04, R-05, R-06 + SFX mikro: lihat `SOUND-DESIGN.md` §3 (arahan Dio 7 Des, sudah dikoreksi).

Perubahan dari brief Dio (alasan di `FACTCHECK.md` #15):
- „HQ, melde Zusammenbruch der Linien!“ → kalimat radio korps yang wajar (pos komando + lokasi + situasi + permintaan).
- Callsign "Vnukovo" dibuang (nama bandara Moskow). Tidak ada callsign Soviet, cukup perintah baterai.
- „Turm klemmt! Richten auf Zehn Uhr!“ → StuG tidak punya turret, dan Army Group Centre lebih banyak memakai StuG. Baris diganti perintah tembak generik tanpa kata "Turm".
- Tidak ada nama orang asli di dialog.

## 2. Prompt ElevenLabs (siap dipakai, BELUM dijalankan)

Voice ID Jerman/Rusia dipilih 6 Des 2026 dari `creative_list_voices` (filter bahasa de/ru, male). Belum didengar dan belum di-generate. Suara yang memakai nama orang sungguhan sengaja tidak dipilih. Lisensi voice library tetap mengikuti status pending ElevenLabs. Tidak ada kloning suara orang dan tidak ada audio game sebagai referensi.

| Peran | Model | Voice | Setting | Tag/arah suara |
|---|---|---|---|---|
| Narator | eleven_multilingual_v2 (atau v3 kalau tersedia di paket) | Liam Dale `w2ZdKT3ghAOcMRbpjC3u` (cadangan Frederick Surrey `j9jfwdrw7BRfcR43Qohk`) | stability 0,50 · similarity 0,80 · style 0,15 · speed 0,95 | Bariton hangat, tenang, tanpa dramatisasi berlebihan. Generate per babak (5 file) supaya mudah di-re-time. |
| Operator radio Jerman (R-01, R-02) | eleven_v3 | Marek `VatflTWtrbEh3nBzvwpy` (DE, middle-aged, raspy) | stability 0,35 · style 0,55 | v3 tag: `[urgent] [out of breath]`; R-01 dipotong di tengah kalimat (pakai "…"). |
| Komandan StuG (R-03) | eleven_v3 | Ronny Ratze `2F0dLTNYUsy6nI0K85EJ` (DE, deskripsi: perintah militer/radio) | stability 0,30 · style 0,65 | `[shouting] [tense]`; jeda tajam di "Feuer!". |
| Komandan baterai Soviet (S-00, S-01) | eleven_v3 | Aram `Dd5SDO8GiEVc2Od6pkuc` (RU, deep, middle-aged) | stability 0,40 · style 0,60 | `[commanding] [loud]`; satu tarikan napas per perintah. |
| Prajurit Soviet (S-02) | eleven_v3 | Vladik `uvpiNlIfVenoU2clhFbO` (RU, young, energetic) | stability 0,30 · style 0,70 | `[shouting]`; mix dengan 3–4 lapis suara yang sama di-pitch ±2 semitone → efek kelompok. |
| Bisikan rawa (S-03) | eleven_v3 | sama dengan S-02 | stability 0,45 · style 0,30 | `[whispering]`. |

Perkiraan kredit: narasi ±2.441 kata ≈ 15.000 karakter; tujuh cue ≈ 400 karakter. Total ±15.400 dari sisa ±105.900 karakter (paket Creator, cek 6 Des 2026). Sisa setelah generate ±90.500.

## 3. Rantai filter

### 3a. Radio lapangan (R-01, R-02, R-03), bandpass 300 Hz–3,4 kHz
```
ffmpeg -i in.wav -filter_complex "\
[0:a]highpass=f=300:poles=2,highpass=f=300:poles=2,lowpass=f=3400:poles=2,lowpass=f=3400:poles=2,\
acompressor=threshold=-24dB:ratio=8:attack=3:release=60:makeup=8,\
asoftclip=type=tanh:threshold=0.6,aresample=8000,aresample=48000[v];\
anoisesrc=color=pink:amplitude=0.035:sample_rate=48000,highpass=f=400,lowpass=f=3000[n];\
[v][n]amix=inputs=2:duration=first:weights=1 0.6,alimiter=limit=0.89[o]" \
-map "[o]" -c:a pcm_s24le out_radio.wav
```
- Highpass/lowpass dua kali = kemiringan ±24 dB/oktaf (rasa radio WWII yang sempit).
- Resample 8 kHz → 48 kHz = kesan pita sempit/kodek analog.
- Tambahkan klik squelch 40 ms (noise burst + ekor statis 150 ms) di awal dan akhir tiap cue. Bisa memakai fungsi di `lab/audio/bagration_sfx.py`, tidak perlu file baru.
- Level: short-term −20 LUFS. Musik di-duck −10 dB selama cue, narasi diam.

Uji 6 Des 2026 (sinus 1 kHz + white noise, 2 dtk): energi rata-rata pita 300–3.400 Hz = 36,9 dB, pita 50–200 Hz = 22,4 dB (−14,5), pita 5–12 kHz = −12,4 dB (−49). Rantai jalan tanpa error di ffmpeg container.

### 3b. Teriakan di lapangan (S-00, S-01, S-02)
```
ffmpeg -i in.wav -af "highpass=f=120,acompressor=threshold=-18dB:ratio=4:attack=5:release=120,\
aecho=0.8:0.5:60|140:0.25|0.12,volume=-2dB" -c:a pcm_s24le out_shout.wav
```
- Gema pendek = ruang terbuka/hutan, bukan ruangan. S-01 "Ogon!" diletakkan 120 ms sebelum transien salvo pertama supaya terdengar sebagai pemicu.

### 3c. Bisikan (S-03)
`highpass=f=150,lowpass=f=7000,volume=-6dB` tanpa gema; panning 30% kiri.

### 3d. Master
Target −14 LUFS integrated, true peak ≤ −1 dBTP (sama dengan aset SFX lab: −14,8 sampai −14,9 LUFS). Tulis sebagai PCM 24-bit.

## 4. Aturan kapan radio/teriakan boleh masuk
1. Maksimal satu cue per 90 detik, supaya tetap jadi aksen, bukan drama audio.
2. Narasi **tidak pernah** tumpang tindih dengan dialog berbahasa asing. Subtitle EN wajib, subtitle ID bisa ditambahkan sebagai track YouTube.
3. Cue hanya muncul di momen yang faktanya V: pengepungan Vitebsk, gempuran, jalan Berezina, rawa Bobruisk. Tidak ada cue di parade Moskow; di sana suaranya langkah kaki saja.
4. Tidak ada salam, slogan, atau lagu Nazi. Tidak ada nama tokoh nyata.
