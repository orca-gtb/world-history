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
