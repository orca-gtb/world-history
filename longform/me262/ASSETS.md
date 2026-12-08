# Me 262 · Daftar aset & adegan per beat (8 Des 2026)

Kode adegan: `lab/v4/scenes/m262/{kit,blueprint,archive,maps,combat}.tsx`, entry `lab/v4/scenes/me262film.tsx`, renderer `lab/v4/scenes/m262render.mjs`, perakit `lab/v4/film/m262_assemble.py`.
Mode: **A** = Living Archive (kertas cetak biru), **B** = tinta tempur di langit, **M** = peta staf / grafik, **T** = terowongan Kahla. Pergantian mode = dip hitam 0,3 dtk; mode sama = cut.
Tidak ada klip dipakai ulang lebih dari 1× (tiap beat digambar sendiri dari kata VO), cold open dipakai 1×.

| Beat | Mode | Isi visual (teks layar diketik, tanpa stempel) | Audio non-VO |
|---|---|---|---|
| B01 | cold | formasi B-17 → Me 262 lewat (render lama `cold_me262`) + subtitle DRAMATISATION | drone B-17, angin, radio B-17 (DRAMATISATION), lintasan jet |
| B02 | B | siluet jet di langit kosong, ≈870 vs ≈700 km/h, desaturasi di "did not change" | lintasan jet, drone, angin |
| B03 | M | Eropa (garis pantai NE 50m), pengeboman, kilang terbakar, panah skematis Barat/Timur | ledakan jauh, musik |
| B04–B11 | A | mitos dicoret, 3 pertanyaan, desain 1938, uji 18 Jul 1942, sayap 18,5°, warna RLM, Jumo cutaway, MK 108, balistik | mesin tik, spool jet (B06) |
| B12, B13b | B | lintasan Galland di atas awan; Mosquito PRU dikejar di atas Munich | lintasan jet |
| B13 | M | garis waktu Mei–Nov 1944, peran bomber vs fighter, "beberapa minggu" (Price) | musik |
| B14–B16 | A | zoom kunci ke turbin (nikel/kromium), 10–25 jam vs 100+ jam, tuas + grafik suhu + flameout | mesin tik, spool |
| B17, B17b | B | pemburu di 20.000 ft → mendarat roda turun; diagram "jangan adu belok" | spool, angin |
| B18, B19 | M → T | Jerman → Kahla → kontur Walpersberg → terowongan (siluet tanpa wajah), angka asosiasi peringatan | ambience terowongan, musik diturunkan |
| B20, B23 | A | tabel pilot; kartu indeks kerugian Kommando Nowotny | mesin tik |
| B21, B22 | M | grafik bensin pesawat 175.000 → 5.000 t; Achmer/Hesepe | musik |
| B24–B27, B29 | B | serangan dari belakang + MK 108; R4M rak → salvo; 18 Mar 1945 kotak 1.000+ vs lusinan; P-51 menunggu di pangkalan; landasan dibom → jalur hutan & autobahn | MK 108, salvo roket, piston, ledakan |
| B28, B29b, B30, B32 | M | Rheine-Hopsten lorong flak + Tempest; KG 51; batang hitungan; langit Eropa penuh titik Sekutu | flak, piston, musik |
| B31–B35 | A | ringkasan sebab, "what if", F-86/MiG-15 planform 35° vs 18,5°, pelajaran, penghormatan korban | mesin tik |
| B36 | B | formasi senja, bayangan jet lewat, kartu akhir "WORLD HISTORY · Sources in the description" | drone, lintasan jet |

## Audio baru (ElevenLabs, 1 take, 8 Des 2026) — file di `lab/v4/out/audio/m262/` (tidak di-commit)
| File | Model | Kredit | Durasi |
|---|---|---|---|
| JET_PASS | sound v3 | 17 | 8 s |
| MK108 | sound v3 | 17 | 3 s |
| B17_DRONE | sound v3 | 17 | 20 s |
| WIND_HI | sound v3 | 17 | 20 s |
| TUNNEL | sound v3 | 17 | 20 s |
| FLAK | sound v3 | 17 | 8 s |
| JET_SPOOL | sound v3 | 17 | 10 s |
| MUSIC_UNDERSCORE | music v2 | 900 | 180 s (cek transkrip: tanpa vokal) |
| RADIO_B17 (Callum `N2lVS1w4EtoT3dr4eOWO`, dari creative_list_voices) | eleven v4 | 125 | 6,3 s |
| cek vokal musik | scribe v1 | 990 | — |
| **Total** | | **≈2.134** | |
Dipakai ulang dari 7 Des: AMB-02 mesin tik, SFX-15 ledakan, SFX-31 salvo roket, SFX-34 lintasan piston.
