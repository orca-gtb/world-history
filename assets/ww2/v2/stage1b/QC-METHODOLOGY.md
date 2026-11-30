# Metodologi QC WW2 v2 — tiga lapis yang TIDAK saling menggantikan
0. **Validasi timeline scene** — `scripts/ww2v2-scenevalidate.mjs`: mengukur foot sliding (titik telapak), kontinuitas senjata/sendi, kausalitas, memakai `scene-cast.ts` + `solveRigScene` (modul yang sama dengan video).
1. **Kebenaran kode** — apakah sistem bekerja sesuai implementasinya? `scripts/ww2v2-test.mjs` (gait, jangkauan lengan/kaki, foot-planting semua mode, ciri individu, reaksi duck/fall) dan `tsc`.
2. **QC teknis** — apakah keluaran memenuhi metrik? `ww2v2-smalltest.py`, `ww2v2-vehtest.py`, `ww2v2-vehtest2.py`, `ww2v2-audioqc.py`.
3. **Persepsi manusia** — apakah terlihat/terdengar meyakinkan? `blind-faction-test.png` (+KEY, jangan dibuka dulu), `audio-manual-checklist.md`, tinjauan Angie/Dio. TIDAK digantikan oleh angka lapis 1–2.

**Wajib sebelum evaluasi visual:** `python3 scripts/verify-video.py <file.mp4>` (nama, ukuran, md5, resolusi, durasi, luminansi frame 0, cocokkan `MANIFEST.json`). R1 dan R2 pernah tertukar.

## Kelemahan metode yang diakui (temuan audit Angie + temuan sendiri)
| Skrip | Kelemahan | Status |
|---|---|---|
| audioqc | `ra = 0.0` dipaksa di dalam loop: kolom `audio_rise_dB` selalu 0 (bug nyata) | DIPERBAIKI: kenaikan dihitung dari audio final |
| audioqc | `isolated_onset()` melingkar (render ulang cue dengan t0 yang sama lalu dibandingkan dengan t0) | DIHAPUS: onset kini diukur pada audio FINAL yang di-decode dari MP4 |
| audioqc | deteksi kilatan memakai piksel terang global; tidak membuktikan kilatan itu dari moncong | DIPERBAIKI: dibatasi di sekitar posisi layar event yang dihitung `scene-math.ts` (bukan bukti identitas piksel, tapi lokasi dan waktu cocok) |
| audioqc | event yang bertumpuk dengan suara lain membuat onset ambigu | Ditandai kolom `ambigu`; T-34 dan beberapa dampak TIDAK bisa dibuktikan |
| smalltest | ±60 sampel/kondisi; kNN; bukan persepsi; "bentuk+nada" bukan bukti siluet mandiri | Laporan memakai angka BENTUK-SAJA sebagai klaim; uji buta manusia ditambahkan |
| vehtest | acuan bersih sama dengan uji; oklusi = fitur diabaikan, bukan oklusi visual | DIGANTI `vehtest2.py`: oklusi digambar (prajurit+asap), templat dari kondisi berbeda, IoU berpergeseran. Tetap hanya pandangan samping |
| gait test | hanya walk/run; idle/aim/fire/kneel tidak diuji dan memang bergeser (bug) | DIPERBAIKI dan diuji: sebelum 4,8 cm (idle) / 1,92 cm (aim, fire), sesudah 0 cm |
| bug | `.gitignore` berisi `*.mp4`: video R1/R2 tidak pernah ter-push ke GitHub | DIPERBAIKI: pengecualian `assets/ww2/v2/**/*.mp4` |
