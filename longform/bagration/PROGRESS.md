# Bagration long-form 20+ menit · checkpoint (order Nanda 6 Des 2026, brief dari Dio / YT Studio Ask)

Pengingat otomatis: 00.01 WIB 7 Des 2026 (trig_01FgY6emLNU6NWEjN93GCgUs). Kalau sesi terhenti, lanjut dari item pertama yang belum dicentang.
Aturan: fakta bersumber (status V/K/I seperti `research/bagration-part1-script.md`), dialog radio = DRAMATISASI berlabel, ElevenLabs hanya prompt (tanpa generate), QG0/QG5 tetap Nanda, tanpa simbol Nazi, tokoh Nazi netral/kritis.

- [x] P0 Prioritas 1 (order pertama, aset AV): sudah tuntas di `lab/v4/BAGRATION-AV-PLAN.md` (F1–F5, commit 09d1b44)
- [x] P1 Cek fakta brief Dio -> `FACTCHECK.md`
- [x] P2 Naskah VO lengkap British RP, 5 babak, timestamp + cue visual/peta/SFX -> `script.md`
- [x] P3 Cue sheet radio Wehrmacht / teriakan Red Army + prompt ElevenLabs + rantai filter -> `cue-sheet.md`
- [x] P4 Blueprint peta strategis 2.5D + breakdown layer per adegan kunci -> `visual-blueprint.md`
- [x] P5 Self-review jujur (rubrik 4 × 25) + perbaikan -> `self-review.md`
- [x] P6 Laporan ke Nanda
- Hasil: 84 → 95/100 (lihat self-review.md). Sisa: peta isomap + layer SVG belum dibangun; gerbang Grossman; cocokkan garis depan F0.
- Trigger 00.01: semua item selesai. Cukup cek ulang, tidak perlu mengerjakan ulang.

## Fase 2 (perintah Nanda 6 Des 2026: kerjakan terus sampai limit; trigger 00.01 tetap aktif)
Kalau sesi terhenti, lanjut dari item pertama yang belum dicentang.
- [ ] Q1 (tertunda: Wikimedia rate-limit 429 pada 6 Des pagi; coba lagi nanti, cukup 1 permintaan thumbnail) — update 6 Des siang: pencarian lolos, kandidat peta di Commons: `Operation bagration overview 22 june 1944 to 29 august 1944 ru.png`, `Operation bagration battle wizebsk 1944 june 22-27.png`, `Operation bagration-bobruisk operation-june 24-27 1944.png`, `Operation bagration minsk pocket 1944 june 29-july 03.png`; permintaan imageinfo kedua kena 429 lagi. Lisensi belum dicek; peta ini hanya acuan, tidak masuk video. Cocokkan garis depan F0 (22 Jun) dengan sumber peta → update `visual-blueprint.md` §1.3
- [x] Q2 Bangun `lab/v4/map/isomap.tsx` + renderer still/demo (F0–F4)
- [x] Q3 Lanjutkan isomap F5–F11 + guncangan gempuran + render video peta
- [x] Q4 Layer SVG latar baru: `lab/v4/scenes/bagsc.tsx` (SC-04 lini meriam, SC-07 kantong Bobruisk Dutch angle 17°, SC-09 kontras skala), 3 video bisu 10 dtk di `lab/v4/out/scenes/<sc>/`
- [ ] Q5 Laporan ke Nanda
