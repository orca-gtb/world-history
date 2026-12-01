# FACTION VOICE INVENTORY

Phase 1B · World History Faction Voice Library · referensi internal Road to Valor: WWII (bukan materi produksi; dialog World History wajib orisinal).

Label sumber: **VISUAL** = dibaca dari frame video · **AUDIO** = diukur dari sinyal audio (bukan didengar) · **TRANSCRIPT** = Scribe/katalog Phase 1 · **INFERENCE** = klasifikasi/kesimpulan saya.

Versi **redaksi**: teks game diganti `[redaksi]`; versi lengkap ada lokal (gitignored).

## Sumber video

| faksi | berkas (upload operator) | md5 | resolusi | durasi | voice line terbaca |
|---|---|---|---|---|---|
| Wehrmacht | 9546b928-YTDown.com_YouTube_Media_WMiiBTpR-f4_All-Wehrmacht-Unit-Voiceovers-Road-To-Valor-WWII_003_360p.mp4 | ef44b383663e | 640×360 | 342.1 dtk | 36 |
| Ostheer | eb697f95-YTDown.com_YouTube_Media_ZkiZZfpXbWQ_All-Ostheer-Unit-Voiceovers-RTV-WWII_003_360p.mp4 | b74f7173d38c | 640×360 | 331.9 dtk | 39 |
| US | 16baa7ce-YTDown.com_YouTube_Media_xQhAQeOx-Dw_All-U-S-Unit-Voiceovers-RTV-WWII_003_360p.mp4 | 9d5149207995 | 640×360 | 377.2 dtk | 42 |
| Soviet / Russian | c105e641-YTDown.com_YouTube_Media_HE3DBH4QQ_M_All-Soviet-Unit-Voiceovers-Road-to-Valor-WWII_003_360p.mp4 | cd7d434e1dd7 | 640×360 | 371.8 dtk | 38 |
| Active Skill | 45f4e75d-YTDown.com_YouTube_Media_zMMXNLKnHFc_Active-Skill-Voicelines-Road-To-Valor-WWII_003_360p.mp4 | 0c5f9350ca98 | 640×360 | 226.4 dtk | 18 |

Catatan: nama berkas di brief (37064–37067.mp4) tidak sama dengan berkas yang diterima. Pemetaan faksi memakai judul di nama berkas dan layar judul di video (VISUAL). Audio kelima video identik dengan MP3 Phase 1 (offset 0 ms, korelasi amplop 1,000; AUDIO), jadi semua timestamp berada di sumbu waktu yang sama dengan katalog dan Scribe.

## Metode jalur visual

1. Deteksi pergantian caption otomatis (beda terhadap latar, ambang Otsu bertingkat, 5 fps), divalidasi pada Wehrmacht: 36/36 caption tertangkap, 0 terpecah, 0 tergabung.
2. Frame tengah tiap segmen dibaca satu per satu (lembar kontak 640×360).
3. Pindai seluruh celah per 0,5 dtk + cek rapat per 1 dtk pada celah panjang. Ini menemukan **6 caption yang terlewat** deteksi otomatis (font tipis di latar terang/teks kecil): Ostheer 1, US 2, Active 2, plus 1 di Wehrmacht v1→v2. Semua sudah masuk inventaris.
4. Teks dicatat persis seperti di layar, termasuk salah ketik, tanpa koreksi. Kepastian baca: HIGH = jelas; MED = huruf kecil/kontras rendah, masih terbaca; tidak ada yang UNREADABLE sebagai caption utuh.
5. Identitas unit = UNKNOWN kecuali nama tertulis di layar. Deskripsi gambar kartu bukan identitas pembicara.

## Ringkasan isi video (VISUAL)

| faksi | VOICELINE | CARD_NO_CAPTION | CARD_NO_CAPTION+MEME | MEME_INSERT | CREATOR_NOTE | TITLE | INTRO | CREDITS | OUTRO | OTHER |
|---|---|---|---|---|---|---|---|---|---|---|
| Wehrmacht | 36 | 0 | 1 | 0 | 0 | 1 | 5 | 0 | 1 | 0 |
| Ostheer | 39 | 1 | 0 | 0 | 2 | 1 | 0 | 0 | 1 | 1 |
| US | 42 | 0 | 0 | 1 | 2 | 1 | 0 | 1 | 1 | 2 |
| Soviet / Russian | 38 | 1 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 3 |
| Active Skill | 18 | 0 | 0 | 3 | 4 | 1 | 0 | 0 | 1 | 1 |

## Wehrmacht

Video: `9546b928-YTDown.com_YouTube_Media_WMiiBTpR-f4_All-Wehrmacht-Unit-Voiceovers-Road-To-Valor-WWII_003_360p.mp4`

| ID | waktu (dtk) [VISUAL] | label bahasa [VISUAL] | teks asli [VISUAL] | terjemahan di video [VISUAL] | label aksi [VISUAL] | unit (nama di layar) [VISUAL] | kartu [VISUAL] | situasi komunikasi [INFERENCE] | kepastian baca | catatan |
|---|---|---|---|---|---|---|---|---|---|---|
| wehrmacht-vS07 | 35.6–37.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 1 · Lv 9 | Command | HIGH | - |
| wehrmacht-vS08 | 45.8–47.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 10 | Reload / Preparation | HIGH | - |
| wehrmacht-vS09 | 49.8–51.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Combat, Command | HIGH | - |
| wehrmacht-vS10 | 54.8–56.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 10 | Enemy Spotted / targeting | HIGH | - |
| wehrmacht-vS11 | 60.4–63.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 10 | Combat | HIGH | [redaksi] |
| wehrmacht-vS12 | 66.8–69.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Combat, Command | HIGH | - |
| wehrmacht-vS13 | 94.0–97.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 10 | Reload / Preparation | HIGH | - |
| wehrmacht-vS14 | 100.4–103.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Acknowledgment | HIGH | - |
| wehrmacht-vS15 | 107.0–110.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 4 · Lv 10 | Command | HIGH | - |
| wehrmacht-vS16 | 114.8–117.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Combat, Command | HIGH | - |
| wehrmacht-vS17 | 120.2–123.6 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Combat, Active Skill | HIGH | [redaksi] |
| wehrmacht-vS18 | 127.4–130.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Other / Unknown | HIGH | [redaksi] |
| wehrmacht-vS19 | 133.2–136.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Combat, Command | HIGH | - |
| wehrmacht-vS20 | 139.8–143.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 6 · Lv 11 | Reload / Preparation, Vehicle Communication | HIGH | - |
| wehrmacht-vS21 | 147.6–154.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 6 · Lv 10 | Reload / Preparation | HIGH | - |
| wehrmacht-vS22 | 160.0–164.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 11 | Acknowledgment, Vehicle Communication | HIGH | - |
| wehrmacht-vS23 | 168.6–173.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 10 | Reload / Preparation, Vehicle Communication | HIGH | - |
| wehrmacht-vS24 | 179.8–183.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | bangunan/tenda/bunker · biaya 7 · Lv 11 | Enemy Spotted / targeting | HIGH | [redaksi] |
| wehrmacht-vS25 | 186.8–190.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 1 · Lv 9 | Command, Movement | HIGH | - |
| wehrmacht-vS26 | 193.6–196.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 9 | Reload / Preparation, Casualty / medis | HIGH | - |
| wehrmacht-vS27 | 199.4–203.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 9 | Command, Movement | HIGH | - |
| wehrmacht-vS28 | 205.8–208.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 10 | Movement | HIGH | - |
| wehrmacht-vS29 | 210.0–214.6 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 10 | Combat, Active Skill | HIGH | [redaksi] |
| wehrmacht-vS30 | 219.8–222.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Reload / Preparation | HIGH | - |
| wehrmacht-vS31 | 225.0–228.4 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Under Fire, Active Skill | HIGH | [redaksi] |
| wehrmacht-vS32 | 231.8–234.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 10 | Combat | HIGH | [redaksi] |
| wehrmacht-vS33 | 237.8–243.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Enemy Spotted / targeting, Combat | HIGH | - |
| wehrmacht-vS34 | 247.8–252.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Enemy Spotted / targeting, Reload / Preparation | HIGH | [redaksi] |
| wehrmacht-vS35 | 256.6–260.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 5 · Lv 9 | Command | HIGH | - |
| wehrmacht-vS36 | 262.4–264.4 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 5 · Lv 9 | Combat, Active Skill | HIGH | [redaksi] |
| wehrmacht-vS37 | 270.0–273.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 5 · Lv 10 | Enemy Spotted / targeting | HIGH | - |
| wehrmacht-vS38 | 277.8–282.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 9 · Lv 10 | Reload / Preparation, Vehicle Communication | HIGH | - |
| wehrmacht-vS39 | 286.0–288.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Enemy Spotted / targeting | HIGH | - |
| wehrmacht-vS40 | 290.0–296.4 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Reinforcement, Active Skill | HIGH | [redaksi] |
| wehrmacht-vS41 | 299.6–303.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 5 · Lv 10 | Combat, Command | HIGH | [redaksi] |
| wehrmacht-vS42 | 306.2–309.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 6 · Lv 10 | Acknowledgment | HIGH | - |

Elemen non-voice-line:

| ID | waktu | jenis | keterangan |
|---|---|---|---|
| wehrmacht-vS01 | 3.6–4.8 | INTRO | judul game |
| wehrmacht-vS02 | 4.8–12.8 | INTRO | kredit pembuat video |
| wehrmacht-vS03 | 12.8–13.2 | INTRO | kredit (fade) |
| wehrmacht-vS04 | 13.2–14.6 | INTRO | judul game |
| wehrmacht-vS05 | 14.6–16.4 | INTRO | teks pengantar video |
| wehrmacht-vS06 | 22.2–31.4 | TITLE | judul bagian faksi |
| wehrmacht-vX01 | 311.0–323.0 | CARD_NO_CAPTION+MEME | kartu "?" bergambar dokumen berjudul BEFEHL DES GENERALS bercap VERTRAULICH (bingkai ungu); 311.0-323.0s |
| wehrmacht-vS43 | 324.8–342.0 | OUTRO | layar promosi like/comment/subscribe |

## Ostheer

Video: `eb697f95-YTDown.com_YouTube_Media_ZkiZZfpXbWQ_All-Ostheer-Unit-Voiceovers-RTV-WWII_003_360p.mp4`

| ID | waktu (dtk) [VISUAL] | label bahasa [VISUAL] | teks asli [VISUAL] | terjemahan di video [VISUAL] | label aksi [VISUAL] | unit (nama di layar) [VISUAL] | kartu [VISUAL] | situasi komunikasi [INFERENCE] | kepastian baca | catatan |
|---|---|---|---|---|---|---|---|---|---|---|
| ostheer-vS02 | 14.8–18.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 1 · Lv 8 | Acknowledgment | HIGH | - |
| ostheer-vS03 | 21.8–25.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 8 | Casualty / medis | HIGH | - |
| ostheer-vS04 | 29.0–32.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 10 | Combat, Movement | HIGH | - |
| ostheer-vS05 | 35.4–39.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | bangunan/tenda/bunker · biaya 2 · Lv 10 | Other / Unknown | HIGH | - |
| ostheer-vS06 | 42.4–46.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Acknowledgment | HIGH | - |
| ostheer-vS07 | 49.0–54.0 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Combat, Active Skill | HIGH | [redaksi] |
| ostheer-vS08 | 57.4–61.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Command, Movement | HIGH | - |
| ostheer-vS09 | 64.2–68.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | bangunan/tenda/bunker · biaya 3 · Lv 10 | Reload / Preparation | HIGH | [redaksi] |
| ostheer-vS10 | 77.4–81.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 10 | Movement | HIGH | - |
| ostheer-vS11 | 84.2–88.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Enemy Spotted / targeting | HIGH | [redaksi] |
| ostheer-vS12 | 91.2–94.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Reload / Preparation | HIGH | - |
| ostheer-vS13 | 96.4–101.4 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Combat, Active Skill | HIGH | [redaksi] |
| ostheer-vS14 | 104.6–108.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 4 · Lv 9 | Reload / Preparation | HIGH | - |
| ostheer-vS15 | 110.8–114.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Movement | MED | [redaksi] |
| ostheer-vS16 | 116.2–121.2 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 10 | Combat, Active Skill | HIGH | [redaksi] |
| ostheer-vS17 | 124.0–127.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Combat | HIGH | - |
| ostheer-vS18 | 130.6–134.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Reload / Preparation, Command | HIGH | - |
| ostheer-vS19 | 137.8–142.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 4 · Lv 9 | Reload / Preparation, Command | HIGH | - |
| ostheer-vS20 | 145.6–149.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 5 · Lv 9 | Enemy Spotted / targeting | MED | [redaksi] |
| ostheer-vS21 | 152.6–156.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 10 | Acknowledgment, Movement | HIGH | - |
| ostheer-vS22 | 164.0–166.8 | German | [redaksi] | [redaksi] | - | Wurfrahmen 40 | bangunan/tenda/bunker · biaya 7 · Lv 9 | Combat | HIGH | [redaksi] |
| ostheer-vS23 | 173.4–178.2 | German | [redaksi] | [redaksi] | - | Sd Kfz 234/2 | bangunan/tenda/bunker · biaya 7 · Lv 9 | Enemy Spotted / targeting | MED | [redaksi] |
| ostheer-vS24 | 181.4–185.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 9 · Lv 10 | Reload / Preparation, Vehicle Communication | MED | [redaksi] |
| ostheer-vS25 | 188.0–192.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 9 | Reinforcement | HIGH | - |
| ostheer-vS26 | 195.0–198.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 9 | Reload / Preparation | HIGH | - |
| ostheer-vS27 | 201.4–205.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 9 | Enemy Spotted / targeting | MED | [redaksi] |
| ostheer-vS28 | 208.4–211.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Reload / Preparation | MED | [redaksi] |
| ostheer-vS29 | 218.6–223.0 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Combat, Active Skill | MED | [redaksi] |
| ostheer-vS30 | 225.8–229.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Combat | HIGH | - |
| ostheer-vS31 | 232.6–236.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Movement, Vehicle Communication | HIGH | - |
| ostheer-vS32 | 238.8–243.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 5 · Lv 10 | Reload / Preparation | HIGH | - |
| ostheer-vS33 | 247.4–251.2 | German | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 5 · Lv 10 | Combat, Active Skill | HIGH | [redaksi] |
| ostheer-vS34 | 253.6–258.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 5 · Lv 10 | Command, Movement | HIGH | - |
| ostheer-vS35 | 261.2–265.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 6 · Lv 9 | Acknowledgment, Movement | MED | [redaksi] |
| ostheer-vS36 | 268.0–272.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 10 | Reload / Preparation, Vehicle Communication | MED | [redaksi] |
| ostheer-vS37 | 275.2–278.6 | German | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 3 · Lv 10 | Other / Unknown | MED | [redaksi] |
| ostheer-vS38 | 281.6–285.0 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 10 | Command, Movement | MED | [redaksi] |
| ostheer-vS38b | 287.5–292.5 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 10 | Command, Combat | MED | [redaksi] |
| ostheer-vS39 | 294.0–298.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 9 · Lv 11 | Acknowledgment, Vehicle Communication | HIGH | - |

Elemen non-voice-line:

| ID | waktu | jenis | keterangan |
|---|---|---|---|
| ostheer-vS01 | 0.0–1.0 | OTHER | layar hitam awal |
| ostheer-vT01 | 1.5–11.0 | TITLE | judul faksi "ALL OSTHEER UNIT VOICEOVERS" (1.5-11s) |
| ostheer-vX01 | 70.0–75.0 | CARD_NO_CAPTION | tenda/kendaraan medis berpalang merah; tampil 70.0-75.0s |
| ostheer-vS40 | 299.6–307.6 | CREATOR_NOTE | catatan pembuat video + 2 kartu (biaya 7 dan 4, Level 7) |
| ostheer-vS41 | 311.0–313.2 | CREATOR_NOTE | catatan pembuat video |
| ostheer-vS42 | 313.2–331.8 | OUTRO | layar promosi like/comment/subscribe |

## US

Video: `16baa7ce-YTDown.com_YouTube_Media_xQhAQeOx-Dw_All-U-S-Unit-Voiceovers-RTV-WWII_003_360p.mp4`

| ID | waktu (dtk) [VISUAL] | label bahasa [VISUAL] | teks asli [VISUAL] | terjemahan di video [VISUAL] | label aksi [VISUAL] | unit (nama di layar) [VISUAL] | kartu [VISUAL] | situasi komunikasi [INFERENCE] | kepastian baca | catatan |
|---|---|---|---|---|---|---|---|---|---|---|
| us-vS02 | 18.6–22.0 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 1 · Lv 8 | Reload / Preparation | HIGH | [redaksi] |
| us-vS03 | 34.8–35.6 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 6 | Reload / Preparation, Casualty / medis | HIGH | [redaksi] |
| us-vS02b | 38.5–43.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 2 · Lv 8 | Other / Unknown | HIGH | [redaksi] |
| us-vS04 | 46.2–48.2 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 2 · Lv 6 | Command | HIGH | - |
| us-vS05 | 53.0–56.0 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 7 | Combat | HIGH | - |
| us-vS06 | 60.0–60.8 | English | [redaksi] | - | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 3 · Lv 6 | Combat | HIGH | [redaksi] |
| us-vS07 | 65.8–69.2 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 5 · Lv 10 | Combat | HIGH | - |
| us-vS08 | 72.4–76.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 6 · Lv 9 | Combat | HIGH | - |
| us-vS09 | 79.2–82.6 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 7 | Enemy Spotted / targeting | HIGH | - |
| us-vS10 | 85.4–90.4 | English | [redaksi] | - | [redaksi] | UNKNOWN | infanteri/regu · biaya 2 · Lv 7 | Combat, Active Skill | HIGH | [redaksi] |
| us-vS11 | 93.4–97.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 3 · Lv 8 | Enemy Spotted / targeting, Combat | HIGH | - |
| us-vS11b | 99.5–104.0 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 8 | Enemy Spotted / targeting | HIGH | [redaksi] |
| us-vS12 | 107.0–108.8 | English | [redaksi] | - | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 4 · Lv 9 | Combat | HIGH | - |
| us-vS13 | 114.8–116.8 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Other / Unknown, Reload / Preparation, Casualty / medis | HIGH | [redaksi] |
| us-vS14 | 118.4–123.0 | English | [redaksi] | - | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Combat, Active Skill | HIGH | - |
| us-vS15 | 126.4–130.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 5 · Lv 9 | Other / Unknown | HIGH | [redaksi] |
| us-vS17 | 136.8–140.2 | English | [redaksi] | - | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 5 · Lv 9 | Other / Unknown | HIGH | - |
| us-vS18 | 160.2–164.0 | English | [redaksi] | - | - | UNKNOWN | bangunan/tenda/bunker · biaya 6 · Lv 9 | Enemy Spotted / targeting | HIGH | [redaksi] |
| us-vS19 | 167.2–175.8 | English | [redaksi] | - | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 7 · Lv 9 | Combat, Reload / Preparation | HIGH | - |
| us-vS20 | 178.8–182.6 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 8 · Lv 9 | Acknowledgment, Vehicle Communication | HIGH | - |
| us-vS21 | 185.2–190.0 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Other / Unknown | HIGH | - |
| us-vS22 | 195.0–200.0 | English | [redaksi] | - | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Combat, Active Skill | HIGH | - |
| us-vS23 | 202.8–206.4 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Reload / Preparation | HIGH | - |
| us-vS24 | 210.6–215.4 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Command, Movement | HIGH | - |
| us-vS25 | 218.6–222.0 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Other / Unknown | HIGH | [redaksi] |
| us-vS26 | 224.2–226.0 | English | [redaksi] | - | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Combat, Active Skill | HIGH | [redaksi] |
| us-vS27 | 229.4–233.6 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 3 · Lv 9 | Other / Unknown | HIGH | - |
| us-vS28 | 236.8–237.6 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Reload / Preparation | HIGH | - |
| us-vS33 | 248.4–253.2 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Acknowledgment, Movement | HIGH | - |
| us-vS34 | 256.4–259.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Movement | HIGH | - |
| us-vS35 | 265.0–269.2 | English | [redaksi] | - | - | Grenadiers | kendaraan · biaya 4 · Lv 9 | Enemy Spotted / targeting, Combat, Active Skill | HIGH | [redaksi] |
| us-vS36 | 272.0–275.4 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Other / Unknown | HIGH | [redaksi] |
| us-vS38 | 283.8–287.2 | English | [redaksi] | - | - | UNKNOWN | infanteri/regu · biaya 6 · Lv 9 | Command, Movement | HIGH | - |
| us-vS39 | 289.6–294.6 | English | [redaksi] | - | [redaksi] | UNKNOWN | infanteri/regu · biaya 6 · Lv 9 | Combat, Active Skill | HIGH | - |
| us-vS40 | 297.4–301.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 9 · Lv 9 | Reload / Preparation, Vehicle Communication | HIGH | - |
| us-vS41 | 304.0–307.6 | English | [redaksi] | - | - | UNKNOWN | kartu potret bingkai ungu · biaya 3 · Lv 10 | Acknowledgment, Movement | HIGH | - |
| us-vS42 | 310.4–312.8 | English | [redaksi] | - | - | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Command | HIGH | - |
| us-vS43 | 315.2–321.6 | English | [redaksi] | - | - | Grenadiers / Lewarly Chilton (ejaan belum pasti) | kartu potret bingkai ungu · biaya 4 · Lv 10 | Combat, Movement | MED | [redaksi] |
| us-vS44 | 324.4–325.8 | English | [redaksi] | - | - | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Movement | HIGH | - |
| us-vS45 | 327.8–332.4 | English | [redaksi] | - | [redaksi] | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Combat, Active Skill | HIGH | - |
| us-vS46 | 335.6–339.2 | English | [redaksi] | - | - | UNKNOWN | kartu potret bingkai ungu · biaya 5 · Lv 10 | Command, Movement | HIGH | - |
| us-vS47 | 342.0–347.0 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 7 · Lv 10 | Command, Movement | HIGH | - |

Elemen non-voice-line:

| ID | waktu | jenis | keterangan |
|---|---|---|---|
| us-vS01 | 0.0–1.2 | OTHER | layar hitam awal |
| us-vT01 | 1.5–15.0 | TITLE | judul "ALL U.S. UNIT VOICEOVERS" (1.5-15s) |
| us-vS16 | 130.8–133.6 | CREATOR_NOTE | catatan pembuat video |
| us-vX01 | 238.0–245.0 | MEME_INSERT | sisipan video meme (wajah orang, cahaya) menimpa kartu us-vS28; 238.0-245.0s |
| us-vS37 | 276.4–280.8 | CREATOR_NOTE | catatan pembuat video |
| us-vS48 | 348.4–357.0 | CREDITS | ucapan terima kasih + daftar nama |
| us-vS49 | 357.8–375.2 | OUTRO | layar promosi like/comment/subscribe |
| us-vS50 | 375.4–377.2 | OTHER | layar hitam akhir |

## Soviet / Russian

Video: `c105e641-YTDown.com_YouTube_Media_HE3DBH4QQ_M_All-Soviet-Unit-Voiceovers-Road-to-Valor-WWII_003_360p.mp4`

| ID | waktu (dtk) [VISUAL] | label bahasa [VISUAL] | teks asli [VISUAL] | terjemahan di video [VISUAL] | label aksi [VISUAL] | unit (nama di layar) [VISUAL] | kartu [VISUAL] | situasi komunikasi [INFERENCE] | kepastian baca | catatan |
|---|---|---|---|---|---|---|---|---|---|---|
| soviet-vS04 | 30.4–34.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 1 · Lv 8 | Acknowledgment | HIGH | [redaksi] |
| soviet-vS05 | 37.0–40.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 8 | Command, Movement | HIGH | - |
| soviet-vS06 | 43.6–48.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Movement, Under Fire | MED | [redaksi] |
| soviet-vS07 | 50.4–55.4 | Russian | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 3 · Lv 8 | Combat, Active Skill | HIGH | [redaksi] |
| soviet-vS08 | 58.4–62.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 9 | Reload / Preparation | HIGH | - |
| soviet-vS09 | 65.2–68.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 7 | Combat | HIGH | - |
| soviet-vS10 | 74.0–76.8 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | bangunan/tenda/bunker · biaya 3 · Lv 8 | Acknowledgment | HIGH | [redaksi] |
| soviet-vS11 | 85.8–89.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Acknowledgment | MED | [redaksi] |
| soviet-vS12 | 91.8–95.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 5 · Lv 8 | Acknowledgment | HIGH | - |
| soviet-vS13 | 98.6–101.8 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 2 · Lv 9 | Command, Movement | MED | - |
| soviet-vS14 | 104.0–106.8 | Russian | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 2 · Lv 9 | Under Fire, Active Skill | HIGH | - |
| soviet-vS15 | 108.8–113.8 | Russian | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 2 · Lv 9 | Combat, Active Skill | HIGH | - |
| soviet-vS16 | 126.6–131.4 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 3 · Lv 8 | Reload / Preparation | HIGH | - |
| soviet-vS17 | 135.6–140.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Enemy Spotted / targeting | HIGH | - |
| soviet-vS18 | 144.4–149.4 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 3 · Lv 9 | Acknowledgment | HIGH | - |
| soviet-vS19 | 153.2–158.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 9 | Reload / Preparation | HIGH | - |
| soviet-vS20 | 162.2–167.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 8 | Reinforcement, Acknowledgment | MED | [redaksi] |
| soviet-vS21 | 171.2–176.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 9 | Acknowledgment | HIGH | - |
| soviet-vS22 | 180.2–185.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 5 · Lv 9 | Acknowledgment, Vehicle Communication | MED | [redaksi] |
| soviet-vS23 | 188.8–193.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | meriam/senjata tarik/pos senjata · biaya 5 · Lv 8 | Acknowledgment | MED | - |
| soviet-vS24 | 197.4–202.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 9 | Acknowledgment | HIGH | [redaksi] |
| soviet-vS25 | 205.0–209.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 2 · Lv 9 | Command | HIGH | - |
| soviet-vS26 | 212.6–217.6 | Russian | [redaksi] | [redaksi] | [redaksi] | Truck | kendaraan · biaya 3 · Lv 9 | Reinforcement | HIGH | [redaksi] |
| soviet-vS27 | 219.0–222.6 | Russian | [redaksi] | [redaksi] | [redaksi] | DEPLOYED CONSCRIPTS | kendaraan · biaya 3 · Lv 9 | Acknowledgment, Reinforcement, Active Skill | HIGH | [redaksi] |
| soviet-vS28 | 224.0–228.6 | Russian | [redaksi] | [redaksi] | [redaksi] | DEPLOYED GRENADIERS | kendaraan · biaya 3 · Lv 9 | Reload / Preparation, Reinforcement, Active Skill | HIGH | - |
| soviet-vS29 | 231.2–235.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 3 · Lv 9 | Command, Movement | HIGH | - |
| soviet-vS30 | 239.2–244.0 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Acknowledgment, Reload / Preparation | MED | [redaksi] |
| soviet-vS31 | 245.8–250.8 | Russian | [redaksi] | [redaksi] | [redaksi] | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Combat, Active Skill | HIGH | - |
| soviet-vS32 | 253.8–258.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 4 · Lv 9 | Command, Movement | MED | [redaksi] |
| soviet-vS33 | 261.8–266.8 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | infanteri/regu · biaya 5 · Lv 9 | Reload / Preparation | HIGH | - |
| soviet-vS34 | 270.2–275.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 6 · Lv 9 | Enemy Spotted / targeting | HIGH | - |
| soviet-vS35 | 278.0–282.8 | Russian | [redaksi] | [redaksi] | - | Guardian Squad / Shock Trooper Squad | infanteri/regu · biaya 7 · Lv 9 | Acknowledgment, Reload / Preparation, Command, Movement | MED | [redaksi] |
| soviet-vS36 | 284.2–289.2 | Russian | [redaksi] | [redaksi] | - | Guardian Squad / Shock Trooper Squad | infanteri/regu · biaya 7 · Lv 9 | Combat | MED | [redaksi] |
| soviet-vS37 | 298.6–303.4 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 10 · Lv 9 | Reload / Preparation | HIGH | [redaksi] |
| soviet-vS38 | 306.4–309.6 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 4 · Lv 10 | Command | HIGH | - |
| soviet-vS39 | 312.8–318.0 | Russian | [redaksi] | [redaksi] | - | Nikolas Makarov / Guardian Squad | kartu potret bingkai ungu · biaya 4 · Lv 10 | Other / Unknown, Acknowledgment, Reload / Preparation | MED | [redaksi] |
| soviet-vS40 | 319.4–325.6 | Russian | [redaksi] | [redaksi] | [redaksi] | Nikolas (label skill) | kartu potret bingkai ungu · biaya 4 · Lv 10 | Command, Active Skill | HIGH | [redaksi] |
| soviet-vS41 | 328.2–333.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 7 · Lv 10 | Combat, Command | HIGH | - |

Elemen non-voice-line:

| ID | waktu | jenis | keterangan |
|---|---|---|---|
| soviet-vS01 | 0.0–2.0 | OTHER | layar hitam awal |
| soviet-vS02 | 2.0–18.2 | CREDITS | ucapan terima kasih pembuat video di atas gambar tank |
| soviet-vS03 | 18.4–20.8 | OTHER | layar hitam |
| soviet-vT01 | 21.0–29.0 | TITLE | judul "ALL SOVIET UNIT VOICEOVERS" (sekitar 21-29s) |
| soviet-vX01 | 77.5–83.5 | CARD_NO_CAPTION | kendaraan/alat berat beroda rantai dengan lengan (bengkel); tampil 77.5-83.5s |
| soviet-vS42 | 338.4–339.6 | MEME_INSERT | kartu bendera merah ditimpa klip film (prajurit berteriak, pertempuran); 338.4-351.8s |
| soviet-vS55 | 351.8–354.0 | OTHER | layar hitam |
| soviet-vS56 | 354.2–371.8 | OUTRO | layar promosi like/comment/subscribe + logo kanal |

## Active Skill

Video: `45f4e75d-YTDown.com_YouTube_Media_zMMXNLKnHFc_Active-Skill-Voicelines-Road-To-Valor-WWII_003_360p.mp4`

| ID | waktu (dtk) [VISUAL] | label bahasa [VISUAL] | teks asli [VISUAL] | terjemahan di video [VISUAL] | label aksi [VISUAL] | unit (nama di layar) [VISUAL] | kartu [VISUAL] | situasi komunikasi [INFERENCE] | kepastian baca | catatan |
|---|---|---|---|---|---|---|---|---|---|---|
| active-vS02 | 15.6–20.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 2 · Lv - | Combat, Active Skill | HIGH | [redaksi] |
| active-vS03 | 23.6–28.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 2 · Lv - | Command, Movement, Active Skill | HIGH | [redaksi] |
| active-vS04 | 31.6–36.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 2 · Lv - | Other / Unknown, Active Skill | MED | [redaksi] |
| active-vS05 | 39.6–44.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 1 · Lv - | Combat, Active Skill | HIGH | - |
| active-vS06 | 47.6–53.2 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 3 · Lv - | Enemy Spotted / targeting, Movement, Combat, Active Skill | MED | [redaksi] |
| active-vS07 | 56.8–61.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 4 · Lv - | Enemy Spotted / targeting, Active Skill | HIGH | - |
| active-vS08 | 64.8–69.4 | German | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 5 · Lv - | Combat, Active Skill | MED | [redaksi] |
| active-vS09 | 72.6–78.4 | English | [redaksi] | - | - | UNKNOWN | ikon skill aktif · biaya 2 · Lv - | Reinforcement, Command, Reload / Preparation, Active Skill | HIGH | [redaksi] |
| active-vS10 | 81.8–86.2 | English | [redaksi] | - | - | UNKNOWN | ikon skill aktif · biaya 3 · Lv - | Acknowledgment, Active Skill | HIGH | - |
| active-vS11 | 89.6–95.4 | English | [redaksi] | - | - | UNKNOWN | ikon skill aktif · biaya 4 · Lv - | Reload / Preparation, Combat, Active Skill | HIGH | - |
| active-vS12 | 98.4–103.0 | (tanpa label) | [redaksi] | - | - | UNKNOWN | ikon skill aktif · biaya 1 · Lv - | Combat, Active Skill | HIGH | [redaksi] |
| active-vS21 | 120.0–121.8 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 2 · Lv - | Combat, Active Skill | HIGH | [redaksi] |
| active-vS28 | 138.6–143.4 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 3 · Lv - | Combat, Active Skill | MED | [redaksi] |
| active-vS29 | 146.6–151.4 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 3 · Lv - | Acknowledgment, Movement, Vehicle Communication, Active Skill | MED | [redaksi] |
| active-vS30 | 154.8–159.2 | Russian | [redaksi] | [redaksi] | - | UNKNOWN | ikon skill aktif · biaya 4 · Lv - | Reload / Preparation, Vehicle Communication, Active Skill | MED | [redaksi] |
| active-vS31b | 169.5–175.5 | German | [redaksi] | [redaksi] | - | UNKNOWN | kendaraan · biaya 4 · Lv 10 | Acknowledgment | HIGH | [redaksi] |
| active-vS32 | 178.8–183.8 | German | [redaksi] | [redaksi] | - | UNKNOWN | kartu potret bingkai ungu · biaya 6 · Lv 11 | Command, Combat | HIGH | [redaksi] |
| active-vS32b | 187.0–191.5 | English | [redaksi] | - | - | UNKNOWN | kendaraan · biaya 7 · Lv 9 | Other / Unknown | HIGH | [redaksi] |

Elemen non-voice-line:

| ID | waktu | jenis | keterangan |
|---|---|---|---|
| active-vS01 | 0.0–1.0 | OTHER | layar hitam awal |
| active-vT01 | 1.5–12.0 | TITLE | judul "ACTIVE SKILL VOICELINES" (sekitar 1.5-12s) |
| active-vS13 | 103.2–104.6 | MEME_INSERT | klip film/arsip bertint merah + palu arit; tanda air "HelloMotto"; 103.2-~110s |
| active-vS19 | 109.4–117.0 | MEME_INSERT | lanjutan klip bertint merah (109.4-117.0s) lalu efek layar rusak/color bar (117.0-118.4s) |
| active-vS22 | 122.2–127.8 | MEME_INSERT | klip bertint merah + palu arit, tanda air "HelloMotto"; 122.2-136.6s |
| active-vS31 | 161.4–166.6 | CREATOR_NOTE | catatan pembuat video |
| active-vS33 | 194.0–199.6 | CREATOR_NOTE | catatan pembuat video |
| active-vS34 | 199.6–205.6 | CREATOR_NOTE | catatan pembuat video |
| active-vS35 | 205.6–209.2 | CREATOR_NOTE | catatan pembuat video |
| active-vS36 | 209.2–226.4 | OUTRO | layar promosi like/comment/subscribe |

