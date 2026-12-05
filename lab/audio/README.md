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
| `scenes/p2_134_190_el.json` | Versi v2: + sampel ElevenLabs (radio L1/L2, mesin+rantai T-34 dekat, tembakan 85 mm, turret, elevasi) |
| `el/` | 12 file ElevenLabs (flow `nEfSumMx4wlNBfP0Yzth`): voice line L1a/b, L2a/b, L3a/b dan 6 SFX. **Lisensi PENDING, diblok dari produksi** |

## Jalankan
`python3 lab/audio/mixer.py lab/audio/scenes/p2_134_190.json out/lab-audio/p2_134 --mux` → `out/lab-audio/p2_134/prototype.mp4` + `qc.json` (folder `out/` tidak di-commit)

## Lisensi
- Semua SFX dan musik di prototype ini dibuat oleh synth prosedural (milik sendiri). Tidak ada aset Mixkit.
- VO memakai master Liam Dale yang sudah dipakai di Part 2.
- Voice line radio dan SFX di `el/`: ElevenLabs (akun Nanda, paket Creator, dibuat 5 Des 2026). Statusnya **pending** sampai syarat lisensi paket dicatat. Tidak boleh masuk `production/` sebelum itu.
- Preset tembakan `fx: "muffled"` = pilihan gaya ("dum"), bukan klaim sejarah. Muzzle brake (mis. 8,8 cm KwK 43 King Tiger) justru cenderung membuat ledakan di samping kendaraan lebih keras; kesan redam biasanya karena jarak/posisi pendengar.

## Hasil v2 (5 Des 2026)
| Metrik | Nilai | Target |
|---|---|---|
| LUFS | −14,6 | −14 ±1 |
| True peak | −1,4 dBTP | ≤ −1 |
| Margin VO p5 (doc / cin) | 12,6 / 11,3 dB | 12 / 10 |
| Margin radio p5 | 7,4 dB | 6 |
| Radio menimpa VO | 0 dtk | 0 |
| Status | PASS | |

## Batasan jujur
- Karakter mesin dan rantai adalah **perkiraan**: diturunkan dari jumlah silinder, rpm, dan jenis rantai, dan belum dibandingkan dengan rekaman asli. Pitch mata rantai ±0,17 m juga perkiraan.
- QC margin mengukur energi pita bicara, bukan pemahaman pendengar. Tetap butuh telinga Nanda.

## el2/ — SFX infanteri + artileri dan komando kru (5 Des 2026)
**Lisensi PENDING (ElevenLabs), diblok dari produksi. LAB SAJA.**

| Isi | Keterangan |
|---|---|
| `el2/*.mp3` (19) | SFX `eleven_text_to_sound_v3`: Kar 98k, Mosin, MG 42, PPSh-41, DP-28, MP 40, langkah sepatu (baris / lari lumpur), howitzer 105 & 152 mm, meriam AT, Nebelwerfer, Katyusha, peluru datang, isi sungsang, selongsong jatuh, Flak 88, mortir pengepung 203 mm, granat |
| `el2/raw/` | 38 take a/b. **Tidak di-commit** (bisa diambil ulang dari sesi di `sessions.json`) |
| `el2/metrics.json` | Metrik pemilihan take |
| `el2/comms/` | 27 baris komando (TTS `eleven_v4`, dipotong pakai word timestamp; `cuts.txt`). Jerman: 8 infanteri + 6 artileri. Rusia: 7 infanteri + 6 artileri. 4 take utuh `*_take.mp3` |

Catatan jujur:
- Take dipilih **dari metrik** (lebih sedikit clipping, transien lebih jelas), **belum didengar**. Telinga Nanda tetap penentu.
- Komando Inggris/US belum dibuat (dua demo = front timur).

## Demo bersuara (mesin: `demo_arty.py`)
`python3 lab/audio/demo_arty.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR [NAMA]`
- Latar diduck −6 dB saat komando (kalau ada). Loudness dikoreksi ulang setelah limiter (maks 3 putaran). QC: LUFS −14 ±1, TP ≤ −1 dBTP, margin komando p5 ≥ 6 dB.

| Demo | Scene | LUFS | TP | Margin p5 / median | Status |
|---|---|---|---|---|---|
| Baterai artileri (24 dtk) | `lab/v4/artillery/demo_scene.json` | −14,4 | −1,4 | 15,8 / 32,5 dB | PASS |
| Regu infanteri (16 dtk) | `lab/v4/infantry/inf_demo.json` | −14,3 | −1,5 | 11,6 / 29,6 dB | PASS |
| Ledakan 4 medan (14 dtk) | `lab/v4/fx/fx_demo.json` | −14,6 | −1,3 | n/a (tanpa komando) | PASS |

## Katyusha prosedural (5 Des 2026) — bebas lisensi
- `python3 lab/audio/katyusha_synth.py lab/audio/synth_out/katyusha` → `single.wav`, `salvo.wav` (16 roket, jeda 0,18 dtk = riak visual), `impacts.wav`.
- Referensi karakter: video YouTube CUDguf8ajqc, dianalisis lewat vidIQ (didengar saja, audionya TIDAK diunduh/dipakai).
- Kenapa ganti dari `el2/katyusha.mp3`: spektrogram take EL = desis pita lebar rata tanpa struktur riak. Versi prosedural punya jerit naik per roket (±0,9→2,8 kHz, harmonik ±5,6 kHz), lolongan bertumpuk, derak, lalu dentuman jauh teredam.
- Demo arty QC: LUFS −14,3 · TP −1,3 dBTP · margin komando p5 15,8 dB · PASS. Salvo RMS −14,2 dB vs tembakan sFH 18 −16,8 dB.
- Status: desain suara, bukan rekonstruksi rekaman. Belum dibandingkan A/B dengan rekaman arsip berlisensi.
- **v2 (5 Des 2026, revisi Nanda: v1 "mirip laser")**: dikalibrasi ke 2 rekaman referensi yang diunggah Nanda (YouTube CUDguf8ajqc dan mcaSEPl2GZ8). Rekaman itu hanya DIUKUR (spektrum, pita, nada), tidak disalin/dicampur, dan tidak di-commit.
  - Temuan ukur: lolongan khas = pita bernada lebar di ±480–530 Hz + harmonik ±1 kHz; energi ref1 per pita 0–200/200–500/500–1k/1–2k/2–4k Hz = 6/33/35/20/5 %. v1 memusatkan jerit di 2,7 kHz + sinus murni, itu penyebab kesan laser.
  - v2 per pita: 3/29/42/23/2 % (mendekati ref1). Demo arty QC: LUFS −14,2 · TP −1,3 · margin komando p5 15,8 dB · PASS. Salvo RMS −13,9 dB vs sFH 18 −14,8 dB.

## Demo baterai Katyusha 3x BM-13 (5 Des 2026)
- Scene: `lab/v4/artillery/katyusha_scene.json` · gambar: `node lab/v4/artillery/render_katyusha.mjs --demo` · suara: `python3 lab/audio/demo_arty.py lab/v4/artillery/katyusha_scene.json lab/v4/out/katyusha/katyusha_silent.mp4 lab/v4/out/katyusha demo_katyusha`.
- Komando radio Soviet: 1 take EL `eleven_v4`, voice Aram (`Dd5SDO8GiEVc2Od6pkuc`), dipotong (`el2/comms/cuts.txt`), filter `radio1940.radio(nation="su")`. Lisensi PENDING. Teriakan komandan "Смерть немецким оккупантам!" juga lewat radio (revisi Nanda: lebih sinematik). Slogan ini umum di propaganda Soviet masa perang; sumber tertulis belum dicatat.
- Roket: `katyusha_synth.battery()` 3 peluncur × 16, jeda ±0,5 dtk (16 roket ±7–10 dtk, Wikipedia), digeser 0,17 dtk, saturasi ringan + gaung lapangan RT60 ±2,4 dtk + 2 gema tepi hutan (desain, tidak terukur). Waktu roket dipakai bersama gambar lewat `katyusha_times.json`.
- QC: LUFS −14,1 · TP −1,3 · margin komando p5 7,4 dB · PASS.
