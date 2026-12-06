# Order Nanda 6 Des 2026: Bagration AV (pelacak progres)

Sumber order: 4 modul (taktik udara + animasi 2D/2.5D, resep audio, gaya visual, rencana aksi + rekomendasi SFX).
Pengingat otomatis: 10.40 WIB (trig_019EcjQeadEZck6wdK4hUDwQ). Aturan: lab saja, commit+push tiap fase, QG0/QG5 tetap Nanda.

## Fase
- [x] F1 Spesifikasi teknis + cek fakta: `lab/v4/BAGRATION-AV-SPEC.md` (parameter animasi per tipe pesawat, resep EQ/layering, prompt SFX, rekomendasi library + lisensi, rencana aksi)
- [x] F2 Audio prosedural: `lab/audio/bagration_sfx.py` (sirene Jericho + Jumo 211 tukik, DB 605 vs VK-105 flyby, VYa-23 strafing + ricochet + RS-82, T-34-85 & Panther: rantai, diesel, meriam, latar Belarus: artileri jauh, ranting patah, lumpur rawa, angin pinus) -> `audio_output/bagration/`, master -14,8 LUFS / TP <= -2,3
- [x] F3 Visual FX 2.5D: `lab/v4/fx/atmos.tsx` (vignette g-force + guncangan pull-up, partikel debu melayang, bunga api, jelaga foreground, rim light hangat ledakan, recoil + selongsong) dipasang ke adegan staffel (tukik) dan konvoi_il2 (strafing)
- [x] F4 Adegan baru: `AIR3=bnz` (pola "See-Decide-Attack-Break" generik, TANPA nama Hartmann: Bf 109 G dari arah matahari, tembak jarak dekat, zoom climb) dan `AIR3=level` (formasi V He 111, bom beruntun); still + video
- [x] F5 Laporan akhir ke Nanda (tabel), kirim file

## Hasil (6 Des 2026)
| Fase | Output | Verifikasi |
|---|---|---|
| F2 | `audio_output/bagration/` 10 WAV | semua -14,80..-14,91 LUFS, TP -2,43..-2,64 dBTP, PCM_24 48 kHz (`laporan_loudness.json`) |
| F3 | `fx/atmos.tsx` di staffel + konvoi_il2 | still + video ulang: `cine3_staffel/staffel_silent.mp4` (57 dtk), `cine3_konvoi_il2/konvoi_il2_silent.mp4` (15 dtk); backup versi lama disimpan |
| F4 | `AIR3=bnz` (18 dtk), `AIR3=level` (24 dtk) | still + video `cine3_bnz/bnz_silent.mp4`, `cine3_level/level_silent.mp4` |
| Terbuka | audio adegan bnz/level/konvoi_il2 belum di-mix; SFX belum dicek telinga Nanda; pilihan A/B audio tank masih menunggu | |
