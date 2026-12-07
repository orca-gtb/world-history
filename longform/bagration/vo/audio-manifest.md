# Manifest audio Bagration (ElevenLabs) · 7 Des 2026

Flow: `US8Z9cEsmRM17Di9Bh0h` ("Bagration VO film utuh (Liam Dale)"). File audio TIDAK di-commit (gitignored); lokasi lokal di bawah. Semua dialog = DRAMATISASI (label di layar).

## Narasi (33 beat)
- `out/vo/vo_01..33.mp3`, Liam Dale `w2ZdKT3ghAOcMRbpjC3u`, eleven_v4, 1 take. Total 934,1 dtk (15:34), 14.117 karakter.
- Peta beat → generation: `gens.tsv`. Teks: `sections.json`. Durasi: `out/vo/durs.txt`.
- QA: transkrip Scribe beat 22 & 31 (laju tercepat, 184/178 kpm) cocok kata per kata dengan naskah (0 selisih).

## Dialog cue (lokasi `lab/v4/out/audio/eleven_7des/`)
| Cue | Suara | Durasi | Kredit | Generation | Catatan |
|---|---|---|---|---|---|
| R-01 | Marek `VatflTWtrbEh3nBzvwpy` | 3,08 | 62 | 9mXyoRU3jTPKHQOd9Y25 | + `R-01_radio.wav` (filter §3a) |
| R-02 | Marek | 7,39 | 140 | 7XVAPe2lghodo9AlfGQG | + `R-02_radio.wav` |
| R-03 | Ronny Ratze `2F0dLTNYUsy6nI0K85EJ` | 5,07 | 73 | ObU1DhEbQyRxH2LPgw8g | + `R-03_radio.wav` |
| S-00 | Aram `Dd5SDO8GiEVc2Od6pkuc` | 1,96 | 35 | M02oz1WlsoxcZ27YSAMc | |
| S-01 | Aram | 1,07 | 17 | x2CErWULMbXMZcS5xvfZ | |
| S-02 | Aram | 2,93 | 39 | joCmVy5uAPtzXZUnCdlS | |
| S-03 | Vladik `uvpiNlIfVenoU2clhFbO` | 1,80 | 26 | HAAuFWnHqbVKoDh4UjUG | bisik |
| S-04, S-05, R-04–R-06 | (lihat SOUND-DESIGN §3) | | | | sudah ada sejak 7 Des pagi |

Kata per kata semua cue cocok dengan teks cue-sheet (dari timestamp kata ElevenLabs).

## SFX mikro pesanan Dio (SOUND-DESIGN §2): SFX-10..18, 20..23, 30..34, 41, 42 → sudah ada (19 file). SFX-40 radio = lokal.

## Ambience adegan (baru, eleven_text_to_sound_v2)
| File | Adegan | Durasi | Loop | LUFS | Kredit | Generation |
|---|---|---|---|---|---|---|
| AMB-01_rel_malam | SC-01 b11 | 20 | tidak | −65,2 (sangat pelan; naikkan di mix, ledakan pakai `_boom` lokal) | 67 | CG85LWZ2KfJGeQyC2KsZ |
| AMB-02_mesin_tik | semua MODE A | 20 | ya | −20,8 | 67 | 0aDZ4fyi18Uq09wapgun |
| AMB-03_parade | SC-10 | 30 | ya | −32,6 | 100 | QsOjQGoHAwG7lIufWEa2 |
| AMB-04_truk_penyiram | SC-10b | 15 | tidak | −17,5 | 50 | zv5APTD4Uq1hSWVt6lLS |
| AMB-05_rawa | SC-06 | 30 | ya | −40,2 | 100 | NEXCwx50Tt72S4xouR1s |
| AMB-06_bunker | SC-04b trench | 20 | tidak | −10,1 | 67 | xjSlYxoziVLKwA6WF9ds |
| AMB-07_desa_hangus | SC-01c b13b | 30 | ya | −51,4 | 100 | tHwASyywVyWTu7rRo0IE |

Kesalahan dicatat: percobaan pertama ambience dibuat TANPA `duration_seconds` → keluar 1 dtk tiap file (7 × 17 = ±117 kredit terbuang). Disimpan di `_gagal_1dtk/` (tidak dihapus). Pelajaran: node sfx WAJIB diset `duration_seconds` sebelum run (lihat LESSONS L11).

## Kredit
- Sebelum dialog+ambience: 30.762 / 121.617 terpakai. Dialog 392 + ambience 551 + gagal 117 ≈ 1.060.
