# Order Nanda 6 Des 2026: Bagration AV (pelacak progres)

Sumber order: 4 modul (taktik udara + animasi 2D/2.5D, resep audio, gaya visual, rencana aksi + rekomendasi SFX).
Pengingat otomatis: 10.40 WIB (trig_019EcjQeadEZck6wdK4hUDwQ). Aturan: lab saja, commit+push tiap fase, QG0/QG5 tetap Nanda.

## Fase
- [x] F1 Spesifikasi teknis + cek fakta: `lab/v4/BAGRATION-AV-SPEC.md` (parameter animasi per tipe pesawat, resep EQ/layering, prompt SFX, rekomendasi library + lisensi, rencana aksi)
- [ ] F2 Audio prosedural: `lab/audio/bagration_sfx.py` (sirene Jericho + Jumo 211 tukik, DB 605 vs VK-105 flyby, VYa-23 strafing + ricochet + RS-82, T-34-85 & Panther: rantai, diesel, meriam, latar Belarus: artileri jauh, ranting patah, lumpur rawa, angin pinus) -> `audio_output/bagration/`, master -14,8 LUFS / TP <= -2,3
- [ ] F3 Visual FX 2.5D: `lab/v4/fx/atmos.tsx` (vignette g-force + guncangan pull-up, partikel debu melayang, bunga api, jelaga foreground, rim light hangat ledakan, recoil + selongsong) dipasang ke adegan staffel (tukik) dan konvoi_il2 (strafing)
- [ ] F4 Adegan baru: `AIR3=bnz` (pola "See-Decide-Attack-Break" generik, TANPA nama Hartmann: Bf 109 G dari arah matahari, tembak jarak dekat, zoom climb) dan `AIR3=level` (formasi V He 111, bom beruntun); still + video
- [ ] F5 Laporan akhir ke Nanda (tabel), kirim file
