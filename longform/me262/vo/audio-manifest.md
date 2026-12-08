# Manifest audio Me 262 (ElevenLabs) · 8 Des 2026

Flow: `MBc40RZKLzmBS0SAgU3s` ("Me 262 VO film utuh (Liam Dale)"). Audio TIDAK di-commit (`out/` gitignored).

## Narasi
- `out/vo_01_B02.mp3` … `out/vo_40_B36.mp3`, Liam Dale `w2ZdKT3ghAOcMRbpjC3u`, eleven_v4, 1 take per beat, 0 gagal, 0 ulang.
- 40 beat (B01 = cold open, tanpa narator). Total **1.180,2 dtk (19:40,2)**, 17.209 karakter/kredit.
- Peta beat → generation: `gens.tsv`. Teks: `../vo_sections.json`. Timestamp kata: `out/*.words.json`.
- Estimasi film: 1.180,2 + cold open 16 + 40 × jeda 1,8 = **±21:08** (syarat ≥ 20 mnt terpenuhi).

## QA (otomatis)
| Cek | Hasil |
|---|---|
| Kata per kata vs naskah (timestamp kata ElevenLabs) | 40/40 cocok, 0 selisih |
| Laju | 138–180 kpm (rata ±158); **B36 197 kpm** (terlalu cepat untuk penutup) |
| Loudness | −22,1 s/d −20,0 LUFS, puncak ≤ −1,1 dBFS (seragam; normalisasi ke −14 LUFS saat mix) |
| Jeda internal terpanjang | 0,64 dtk (tidak ada hening aneh) |

Perbaikan tanpa kredit: `out/vo_40_B36_slow090.mp3` (atempo 0,9 → ±177 kpm, nada tetap). Asli tidak dihapus. Pilih saat mix.

## Kredit
- Sebelum: 34.022 / 121.617. VO: 17.209. Sesudah: ±51.231 (sisa ±70.386).
