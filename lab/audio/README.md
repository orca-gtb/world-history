# lab/audio: Audio Engine kendaraan dan soundscape (lab saja, 5 Des 2026)

Status: **prototype lab, belum diintegrasikan**. Produksi, `src/`, `scripts/`, registry, dan governance tidak diubah.

## Audit sebelum membangun
| Yang sudah ada | Dipakai ulang sebagai |
|---|---|
| `scripts/mix_part2.py`, `ww2v2-mix.py` (cue per kejadian, sidechain dari VO, loudnorm) | Pola dasar mixer. Di sini dijadikan data-driven, bukan satu skrip per episode |
| `scripts/ww2-radio.py` (karakter radio per faksi) | Parameter pita frekuensi per faksi. `radio1940.py` menambah fading, flutter, desis pembawa, retak, dengung dinamotor, dan klik PTT |
| `production/engine` (track audio di skema, gerbang lisensi) | Target integrasi nanti (Phase 4–5). Perlu izin Nanda |

## Isi
| File | Fungsi |
|---|---|
| `profiles.json` | Profil 6 kategori (tank, tank destroyer, SPG, half-track, armored car, logistik), dengan override per faksi. Ada 4 mesin, 4 jenis rantai/roda, dan 4 senjata |
| `synth.py` | Synth prosedural: mesin, rantai/roda, meriam, MG, ledakan, angin, pertempuran jauh, dan musik pad minor. Semuanya milik sendiri |
| `radio1940.py` | Efek radio tempur 1940–1945 |
| `mixer.py` | 8 bus, mode Documentary/Cinematic per segmen dengan intensitas, ducking dari VO, penjaga kejernihan (VO ≥ 12 dB / 10 dB di atas latar pada pita 300–4000 Hz), loudness −14 LUFS, dan QC |
| `scenes/p2_134_190.json` | Prototype Bagration Part 2 detik 134–190 |
| `vl/` | Voice line radio (ElevenLabs). Belum diunduh: izin unduh di sesi ini diblok |

## Jalankan
`python3 lab/audio/mixer.py lab/audio/scenes/p2_134_190.json out/lab-audio/p2_134 --mux` → `out/lab-audio/p2_134/prototype.mp4` + `qc.json` (folder `out/` tidak di-commit)

## Lisensi
- Semua SFX dan musik di prototype ini dibuat oleh synth prosedural (milik sendiri). Tidak ada aset Mixkit.
- VO memakai master Liam Dale yang sudah dipakai di Part 2.
- Voice line radio: ElevenLabs (akun Nanda, paket Creator). Statusnya **pending** sampai syarat lisensi paket dicatat.

## Batasan jujur
- Karakter mesin dan rantai adalah **perkiraan**: diturunkan dari jumlah silinder, rpm, dan jenis rantai, dan belum dibandingkan dengan rekaman asli. Pitch mata rantai ±0,17 m juga perkiraan.
- QC margin mengukur energi pita bicara, bukan pemahaman pendengar. Tetap butuh telinga Nanda.
