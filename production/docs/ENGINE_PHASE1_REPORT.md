# Engine Phase 1: Laporan (3 Des 2026)

Status: **Phase 1 selesai, menunggu review Nanda sebelum Phase 2.**
Demo teknis, bukan episode. WH-001, `wh.py`, governance HQ: tidak disentuh. Kredit ElevenLabs terpakai: 0.

## A. Yang dibangun

| Komponen | Lokasi | Isi |
|---|---|---|
| Core orkestrator (period-free) | `production/engine/` | `packs.py`, `registry.py`, `profiles.py`, `scenes.py`, `timeline.py`, `tasks.py`, `render.py`, `qa.py`, `project.py`, `cli.py` |
| Renderer generik | `src/engine/` | 1 komposisi data-driven `EngineScene` (layer: background, map, actor, text, shape; kamera; transisi dip) + `EngineCatalog` |
| Pack WW2 v0.1.0 | `production/packs/ww2/` | `pack.json`, `assets.json` (9 aset), `animations/profiles.json` (4 profil), `components/index.tsx`, `licenses/` |
| Struktur proyek episode | `<proyek>/engine/` | `project.json`, `scenes.json`, `timeline.json`, `state.json`, `run.log.jsonl`, `cache/`, `out/` |
| CLI | `python3 production/tools/engine_cli.py` | `new`, `validate`, `status`, `packs`, `assets [--sheet]`, `produce`, `resume`, `render --scene`, `preview` |
| Selftest engine | `python3 production/engine/tests/run.py` | 18 test |
| Demo | `production/demos/engine-p1/` | 3 scene, 21 dtk, 1080p30 |
| Inventaris `out/` (D9) | `production/docs/OUT_INVENTORY.md` + `out-inventory.json` | 734 berkas, 12,66 GB, SHA-256 per berkas. Tidak ada yang dihapus/dipindah |

Graf tugas per proyek: `validate → pack-sync → bundle → timeline → render:<scene>… → concat → qa`.

## B. Yang terbukti jalan (dengan bukti)

| Syarat Phase 1 | Bukti |
|---|---|
| Episode memuat pack | `validate` demo: `pack: ww2@0.1.0, aset 9, profil 7` |
| Engine membaca scene plan | 3 scene (map, cinematic, card) dirender dari `scenes.json`, bukan kode per scene |
| Aset terdaftar dan dirujuk | Aktor merujuk `ww2:t34_43`, `ww2:su_rifleman`, `ww2:su_smg`; aset tak terdaftar ditolak (test) |
| Tugas dilacak | `state.json` + `run.log.jsonl` per tugas (status, kunci, durasi) |
| Proses terputus bisa dilanjut | (1) kill injeksi `ENGINE_FAIL_AFTER=2` → exit 137 → `resume` lanjut. (2) `kill -9` dari luar di tengah render → tugas tertinggal `running`, berkas lama utuh, `resume` mengerjakan 4 tugas, 5 dari cache. Lock basi diambil alih. Tidak ada proses yatim |
| Cache | Run tanpa perubahan: 0,04 dtk (9/9 dari cache). Ubah 1 scene: 9,5 dtk, hanya `validate, render:title_card, concat, qa` |
| Profil gerak reusable | `vehicle_advance` (path, speed_kmh, terrain, dust), `infantry_advance` (path, gait walk/run, start, phase). Kecepatan km/j dikonversi ke px/dtk dari skala aktor; infanteri pakai kecepatan gait supaya kaki tidak meluncur |
| Pack non-WWII di engine yang sama | Test: pack periode lain pakai `core.marker` + profil `march` jalan tanpa mengubah core |
| Pack tidak cocok ditolak | Test: rentang engine salah, schema salah, id tidak cocok, semua ditolak dengan alasan |
| Aturan sumber peta | Garis/kota tanpa `source`/`uncertainty` ditolak. Panah demo diberi `uncertainty: diagram arah umum` |
| Lisensi | Aset `unknown`/`restricted` diblokir di mode final (test) |
| QA teknis | resolusi, fps, durasi ±1 frame, pix_fmt, color range, laporan segmen hitam |

## C. Pengujian

| Uji | Hasil |
|---|---|
| Selftest engine baru | 18/18 lulus |
| Selftest produksi lama (`production/tools/selftest.py`) | 64/64 lulus (tidak berubah) |
| QA video demo | 6/6 lulus. SHA-256 final dicatat di `engine/out/qa.json` |
| Cek frame visual | `production/docs/engine-evidence/p1-demo-frames.png` |

**Temuan QA yang menyangkut produksi lama:** render pertama keluar `yuvj420p` (full range). S01 final (`out/shorts/s01.mp4`) juga `yuvj420p`/`pc`. Engine sekarang memaksa `yuv420p`, range TV, BT.709. Risiko ke S01: pergeseran kontras/warna setelah diproses YouTube. Belum diukur di YouTube; keputusan render ulang S01 ada di Nanda.

## D. Belum selesai / batasan (jujur)

1. **Secara visual demo ini BELUM lebih bagus dari episode yang sudah ada.** Phase 1 = fondasi. Scene sinematik masih latar polos dua warna, peta tanpa kepala panah, belum ada relief/hutan/rawa.
2. Narasi, musik, SFX, subtitle: skema track ada, tapi belum dirender (Phase 4-5). Demo bisu.
3. Kendaraan hanya tampak samping, tanpa belok. Pesawat, truk, artileri belum masuk registry (Phase 2).
4. Referensi foto/3-view per aset belum dicatat di registry (kolom `references` kosong, ditandai).
5. Foot-slide infanteri belum diukur numerik, baru dicek mata pada frame.
6. Bundle lama tidak otomatis dibersihkan (42 MB per versi kode di `production/engine/.cache/`). Perlu perintah `prune` sebelum produksi skala besar (terkait D8).
7. Typecheck TypeScript (`tsc`) belum dijalankan khusus untuk `src/engine`; bundle webpack lulus.

## E. Bukti visual

| Berkas | Isi |
|---|---|
| `production/docs/engine-evidence/p1-ww2-asset-catalog.png` | Katalog 9 aset WW2 dirender engine dari registry (ID, faksi, designation, profil, komponen, sumber, lisensi, versi) |
| `production/docs/engine-evidence/p1-preview-sheet.png` | Perintah `preview`: frame tengah tiap scene |
| `production/docs/engine-evidence/p1-demo-frames.png` | Frame dari video final + crop 2x T-34 |
| `production/demos/engine-p1/engine/out/engine-p1-demo.mp4` | Video demo 21 dtk (tidak di-git, *.mp4 diabaikan) |

## F. Biaya dan resource (terukur, CPU 4 core, tanpa GPU)

| Item | Angka |
|---|---|
| Produce penuh demo (21 dtk, 630 frame, 1080p) | 37 dtk (≈17 fps) |
| Per scene | map 14,2 dtk / 240 frame; cinematic 13,0 dtk / 240; card 7,9 dtk / 150 |
| Ubah 1 scene | 9,5 dtk |
| Tanpa perubahan | 0,04 dtk |
| Bundle pertama | ≈20 dtk, 42 MB |
| Katalog aset | ≈2 dtk setelah bundle ada |
| Disk demo | cache 6,9 MB + out 6,8 MB |
| Kredit ElevenLabs | 0 |
| Layanan berbayar baru | 0 |

## G. Dampak ke produksi

- Positif sekarang: perubahan 1 scene tidak lagi memaksa render ulang seluruh video; render terputus bisa dilanjut; QA teknis menangkap cacat warna yang lolos di produksi lama.
- Positif sekarang: aset rig WW2 yang dulu cuma di showcase kini bisa dipanggil dari data (`asset + profile + params`).
- Belum ada dampak ke kualitas visual episode. Itu target Phase 2 (environment, peta lebih kaya, aset tambahan) dan Phase 3 (gerak kendaraan lanjutan).
- Produksi reguler tetap jeda sesuai D10. S01 boleh jalan sendiri setelah review Nanda + cek lisensi Mixkit (F4), ditambah keputusan soal temuan `yuvj420p`.

## H. Usulan Phase 2 (menunggu persetujuan)

1. Environment layer: medan (rumput, hutan, rawa Belarus), langit, parallax berlapis, haze jarak.
2. Peta: kepala panah, unit/front sebagai layer data bersumber, label sungai, relief tipis.
3. Registry: truk (GAZ/Opel Blitz), artileri, pesawat dari `src/aces/Profiles.tsx` dengan referensi per aset diisi.
4. Perintah `prune` cache + keputusan penyimpanan (D8).
5. Benchmark: scene sinematik demo dinilai berdampingan dengan scene episode lama, oleh Nanda.
