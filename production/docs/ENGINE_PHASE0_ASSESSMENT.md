# Unified Documentary Production Engine · Phase 0: Audit dan Arsitektur
Tanggal: 3 Des 2026. Penyusun: Claude (Opus). Pemilik/penyetuju: Nanda (Orca).
Status: **laporan, belum ada kode baru.** Tidak ada berkas, episode, atau aset yang diubah atau dihapus.
Semua angka di bawah diukur di container ini hari ini, kecuali yang ditandai `perkiraan` atau `n/a`.

---

## 1. Audit repositori

| Item | Temuan (diukur) |
|---|---|
| Repo | `orca-gtb/world-history`, folder lokal `ww-template`, 102 commit, branch kerja `ccr-af11a6a5-wrpttp` |
| Renderer utama | **Remotion 4.0.543** (React/TSX → Chromium headless, GL lewat ANGLE software). Semua video yang pernah tayang dirender dengan ini |
| Kode visual | `src/` ±10.000 baris TSX/TS dalam 18 subsistem (lihat §3) |
| Skrip | `scripts/` 90 berkas: builder timeline, mixer audio, georef peta, QC, alat Voice Library |
| Infrastruktur produksi | `production/` (Phase 3/3.1): `wh.py` 12 langkah, gerbang QG0–QG6, `audit.jsonl`, `export-hq`; selftest 64/64 |
| Aset | `public/` 337 MB (5 model GLB pesawat, 41 MB still, 135 MB klip adegan, 135 MB audio), `assets-src/` 312 MB (SFX, musik, peta Natural Earth, referensi) |
| VO | 6 folder VO (±19 MB) dari ElevenLabs, dibuat lewat konektor MCP di sesi Claude |
| Output | `out/` **12 GB** render lama (tidak di git) |

## 2. Penilaian infrastruktur yang ada

| Lapisan | Ada | Kualitas | Catatan |
|---|---|---|---|
| Tata kelola (gerbang, audit, approval) | `production/tools/wh.py` | Baik, teruji | **Dipertahankan.** Engine baru menulis artefak ke folder episode; gerbang tetap di `wh.py` |
| Orkestrasi produksi | Tidak ada. Tiap video punya skrip sendiri (`build-part1-timeline.py`, `mix_part1.py`, `build-final.sh`, dst.) | Jalan, tapi terpisah-pisah | Ini celah utama: operator (biasanya aku) merakit 5–10 skrip per video |
| Peta operasional | `src/conquer/mapkit.tsx` + basemap Natural Earth + garis depan bertanggal yang di-morph | **Paling matang** | Proyeksi, panah, counter NATO, kamera zoom, label "positions approximate". Dipakai Part 1–2 |
| Adegan sinematik | `Diorama.tsx` (siluet kode), still AI dari Angie (diam per aturan), `ww2/v2` (rig prajurit + kendaraan) | Sedang | Diorama statis/berulang (keluhan di brief ini benar). `ww2/v2` jauh lebih maju tapi **belum pernah dipakai di video tayang** |
| 3D | `src/three` (three.js di Remotion), 5 GLB pesawat | Ada, terbatas | Hanya pesawat; tanpa tank/lingkungan 3D |
| Narasi | Konektor ElevenLabs MCP di sesi Claude, `production/voice/narrators.json` | Jalan, manual | **Tidak ada API key di repo.** Tidak ada cache per baris berbasis hash |
| Audio | `mix_short.py`, `mix_part1.py`, `soundtrack_*.py`: SFX sinkron event, ducking sidechain, loudnorm | Baik | Tapi satu mixer per format/episode |
| Subtitle | Waktu kata diperkirakan dari proporsi karakter (±0,15 dtk) | Cukup untuk Shorts | Tidak ada forced alignment lokal |
| QC | `qc-final.py` (stream, loudness, sunyi, frame hitam/beku), `verify-video.py` | Baik | Terikat ke long-form Hartmann (`src/longform/timing.json`) |

## 3. Inventaris komponen yang bisa dipakai ulang

| Komponen | Lokasi | Pakai ulang di engine | Tindakan |
|---|---|---|---|
| Proyeksi, panah, counter, kamera peta, `keyed()` interpolasi | `src/conquer/mapkit.tsx` | Modul peta inti (period-free sebagian besar) | Pindahkan bagian netral ke core, counter NATO ke pack WW2 |
| Basemap Natural Earth (sungai, rel, batas) | `scripts/build-basemap-*.py`, `assets-src/ne` | Lapisan geografi inti | Jadikan builder umum (bbox → JSON) |
| Garis depan bertanggal + morph (Chaikin, resample) | `scripts/build-p1-fronts.py`, `research/bagration/fronts-p1.json` | Animasi peta kronologis | Generalisasi jadi "snapshot area/garis per tanggal" |
| Georef dari peta referensi (affine kota) | `scripts/georef-*.py` | Alat sumber posisi | Pertahankan, tambah kolom sumber/ketidakpastian |
| **Rig prajurit 2D + IK + gait** (22 unit, 3 faksi, 10 animasi: idle, walk, run, advance, crouch, aim, fire, reload, hit, fall) | `src/ww2/rig.ts`, `anim.ts`, `v2/gait.ts`, `v2/Soldier.tsx` | Pack WW2: infanteri | Aset terkuat yang belum dipakai. Tinggal diberi registry dan disambung ke scene |
| **Kendaraan v2 berkomponen** (Sherman, Panzer IV H, T-34/43: hull, turret, suspensi per roda mengikuti medan, recoil laras, partikel asap/debu deterministik) | `src/ww2/v2/Vehicles2.tsx` | Pack WW2: kendaraan | Sudah memenuhi sebagian §6.2 brief. Belum ada: rantai bergerak per link, belok, rotasi turret bebas |
| Pesawat 3D GLB + plane 2D | `src/three`, `public/models` | Pack WW2: pesawat | Lisensi GLB perlu dicek di registry |
| Engine Shorts (potong VO per kalimat, caption, kartu) | `scripts/build-short.py`, `src/shorts` | Pola "timeline dari data" | Generalisasi ke timeline multi-track |
| Mixer (SFX dari event adegan, ducking, loudnorm, stem) | `scripts/mix_short.py` | Modul audio inti | Satukan `mix_*` jadi satu mixer berbasis timeline |
| SFX slice + indeks + `SOURCES.md` | `assets-src/sfx` | Pustaka suara pack | Tambah metadata lisensi per berkas |
| QC video/audio | `scripts/qc-final.py`, `verify-video.py` | Modul QA | Lepas ketergantungan ke timing Hartmann |
| Gerbang, audit, export HQ | `production/tools/wh.py` | Persetujuan manusia | Dipakai apa adanya |

**Duplikasi (tidak dihapus, hanya tidak diteruskan):** `mix_proto*.py` ×4, `mix_vo_v5/v6`, `soundtrack_v4/v5/v6`, `src/v4`–`v7`, `conquer/Proto*`. Ini versi per eksperimen. Engine menggantikan fungsinya; berkas lama tetap sebagai arsip.

## 4. Kemampuan visual saat ini (jujur)

| Aspek | Nilai | Bukti |
|---|---|---|
| Peta operasional | Kuat | Frame Part 1 (03:00, 07:00): peta Belarus, garis depan, counter, panah bernomor, label tanggal |
| Adegan sinematik di video tayang | Lemah | Diorama siluet (S01), still AI diam. Gerak = kamera geser + sedikit partikel |
| Rig unit/kendaraan | Kuat tapi menganggur | Showcase `ww2v2-showcase-r3.1.mp4`: infanteri berjalan dengan gait, tank dengan suspensi, tembak, asap |
| Transisi peta ↔ adegan | Ada (dip gelap), bukan zoom ke sektor yang menyambung | `Part1.tsx` |
| Konsistensi gaya | Sedang | Tiga gaya berbeda hidup berdampingan: kertas/dossier, siluet Diorama, still AI |
| Kecepatan produksi | Lambat karena perakitan manual, bukan karena render | Render S01 9:16 1473 frame = **4 mnt 30 dtk** (±5,4 fps, 4 CPU) |

Kesimpulan: masalah utama bukan "tidak bisa menggambar", tapi (1) aset terbaik tidak tersambung ke jalur produksi, (2) tiap video dirakit ulang dari skrip baru, (3) adegan sinematik di video tayang memakai sistem paling sederhana.

## 5. Lingkungan eksekusi

| Sumber daya | Nilai |
|---|---|
| CPU | 4 core |
| RAM | 15 GB |
| GPU | **Tidak ada** (tanpa `nvidia-smi`, tanpa `/dev/dri`) |
| OS | Linux (container cloud sementara) |
| Python | 3.13; ada numpy, Pillow, scipy. **Tidak ada** OpenCV, librosa, geopandas, shapely, moviepy, pytest |
| Node | 22; Remotion 4.0.543, three 0.170, @react-three/fiber 9 |
| FFmpeg | 6.1.1 |
| ImageMagick | ada (`convert`) |
| Blender | **Tidak ada.** `download.blender.org` diblok proxy (403), apt tidak punya paket. `bpy` di PyPI bisa diunduh (Cycles CPU, tanpa GPU) |
| Disk | 12 GB sisa dari jatah; `out/` sudah 12 GB render lama |
| Jaringan | PyPI/npm terbuka; host lain lewat allowlist |
| Persistensi | Container dihapus saat sesi selesai. Yang tidak di-commit hilang. Video (`out/`) tidak di git |

## 6. Rekomendasi arsitektur

Tiga lapisan sesuai brief, dibangun **di atas** Remotion dan `wh.py`, bukan menggantinya.

```
Python orchestrator (production/engine)     ← satu perintah, cache, resume, QA
   │  baca: episode script + scene plan + pack
   │  tulis: timeline.json (multi-track), task graph, laporan QA
   ▼
Renderer TS generik (src/engine)            ← core: layer, kamera, parallax, partikel,
   │                                           peta, transisi, subtitle, kartu (tanpa WWII)
   ▼
Pack (production/packs/ww2)                 ← unit, kendaraan, environment, simbol peta,
                                              palet, profil animasi, SFX + lisensi
```

Prinsip:
1. **Data menggerakkan render.** Satu komposisi Remotion `EngineComp` membaca `timeline.json`. Tidak ada komposisi baru per episode.
2. **Core tidak tahu "tank".** Core mengenal `actor` dengan `rig`, `motion profile`, dan `layer`. Pack WW2 mendaftarkan `rig: tracked_vehicle`. Pack Romawi nanti mendaftarkan `rig: legion_infantry` atau `rig: galley`.
3. **Cache berbasis hash.** Tiap task (VO baris, aset, klip scene, mix, render) punya kunci = hash input. Berubah satu baris → hanya task turunannya yang jalan ulang.
4. **Render per scene, lalu sambung.** Remotion bisa render rentang frame. Scene yang tidak berubah tidak dirender ulang; FFmpeg concat menyambung.
5. **Gerbang tetap manusia.** Engine berhenti di titik persetujuan (rencana scene, VO final, render final) dan mencatat ke `audit.jsonl` lewat `wh.py`.

## 7. Stack teknologi

| Kebutuhan | Pilihan | Alasan | Ditolak / ditunda |
|---|---|---|---|
| Orkestrasi | Python stdlib (+ `jsonschema` opsional) | Sudah dipakai `wh.py`; tanpa database | Airflow/Prefect (berlebihan) |
| Render 2D/2.5D, peta, teks, transisi | **Remotion** (sudah ada) | Semua kode visual dan aset ada di sini; deterministik per frame; render rentang frame | MoviePy (lambat, kualitas teks kalah) |
| 3D | **three.js di Remotion** (sudah ada) untuk pesawat dan shot unggulan | Jalan di CPU lewat ANGLE | **Blender ditunda**: tidak terpasang, situs diblok, Cycles CPU lambat (perkiraan menit per frame untuk adegan sedang) |
| Vektor unit/kendaraan | SVG di TSX (rig yang ada) | Kontrol penuh, konsisten, gratis, bisa dianimasikan per komponen | Gambar AI untuk unit (tidak konsisten antar-shot) |
| Peta | JSON terproyeksi (builder Python yang ada); `shapely`/`pyproj` hanya bila perlu | Natural Earth sudah cukup untuk skala teater | GeoPandas penuh (berat, belum perlu) |
| Audio | FFmpeg filtergraph (pola `mix_short.py`) | Sudah terbukti: ducking, loudnorm, true peak | librosa (belum perlu) |
| Subtitle | Waktu dari panjang karakter (sekarang); opsi forced alignment dengan `faster-whisper` CPU | Gratis, lokal | Butuh keputusan (§12, D7) |
| Tes | `unittest` stdlib (seperti selftest) | Tanpa dependensi baru | pytest opsional |

## 8. Layanan eksternal dan biaya

| Layanan | Fungsi | Status | Biaya | Konsumsi | Risiko |
|---|---|---|---|---|---|
| ElevenLabs Creator | VO (Liam Dale) | Sudah berlangganan | $22/bln (kurs asumsi 16.500 ≈ Rp363.000) | 121.617 kredit/bln, 1 kredit/karakter; reset 25 Des | Engine Python **tidak bisa** memanggilnya sendiri tanpa API key. Sekarang hanya lewat konektor MCP di sesi Claude |
| ElevenLabs gambar/video (konektor kedua) | Gambar/video AI | Tersedia di sesi | Memakai kredit yang **sama** dengan VO | n/a sampai diuji | Bersaing dengan kuota VO. Tidak kurekomendasikan untuk unit/kendaraan |
| Remotion | Renderer | Gratis untuk individu/tim kecil (lisensi perusahaan wajib di atas batas jumlah karyawan) | $0 untuk Nanda solo | n/a | Cek ulang syarat lisensi bila tim membesar |
| Mixkit | SFX/musik | Gratis | $0 | n/a | **Lisensi belum dibaca Nanda (F4).** Engine akan memblok aset berstatus lisensi `unknown` di render final monetisasi |
| Natural Earth | Peta | Domain publik | $0 | n/a | Tidak ada |
| OpenStreetMap (bila dipakai untuk close-up jalan/kota) | Peta detail | ODbL | $0 | wajib atribusi "© OpenStreetMap contributors" | Perlu persetujuan (D6) |
| Container cloud ini | Compute render | Bagian dari paket Claude | $0 tambahan | 4 CPU, sementara | Hilang saat sesi berakhir; disk 12 GB sisa |

Tidak ada layanan berbayar baru yang diusulkan.

## 9. Register risiko

| # | Risiko | Peluang | Dampak | Mitigasi |
|---|---|---|---|---|
| R1 | Render CPU lambat untuk long-form (10 mnt 16:9 = 18.000 frame; 2D ±5 fps → ±1 jam; 3D lebih lambat, `n/a` belum diukur) | Tinggi | Sedang | Render per scene + cache; 3D hanya shot pendek; ukur di Phase 1 |
| R2 | Container hilang, render dan cache ikut hilang | Tinggi | Tinggi | Cache kecil (JSON, VO) di git; video besar di-unggah ke penyimpanan pilihan Nanda (D8) |
| R3 | Disk penuh (12 GB sisa, `out/` 12 GB) | Tinggi | Tinggi | Kebijakan bersih-bersih render lama, hanya dengan izin Nanda (D9) |
| R4 | Aturan "still Angie tidak boleh dianimasikan" bertentangan dengan permintaan parallax/kamera di adegan sinematik | Pasti | Sedang | Keputusan D1 |
| R5 | VO tidak bisa otomatis dari engine tanpa API key | Pasti | Sedang | Keputusan D2: API key atau langkah "VO lewat sesi Claude" yang diimpor engine |
| R6 | "Gerak meyakinkan" adalah penilaian manusia, bukan tes | Pasti | Tinggi | Setiap fase menyerahkan klip, bukan hanya laporan; Nanda menilai |
| R7 | Scope creep (engine jadi proyek tanpa akhir, video berhenti tayang) | Sedang | Tinggi | Phase 7 demo sebagai gerbang tunggal; target YPP akhir Des tetap berjalan (D10) |
| R8 | Klaim visual palsu (posisi unit, model kendaraan) | Sedang | Tinggi | Scene plan wajib menautkan klaim ke `claims.json`; tanpa sumber → visual umum, bukan presisi |
| R9 | Gaya campur (dossier, siluet, rig, still AI) melemahkan identitas | Sedang | Sedang | Satu profil gaya per pack (D3) |
| R10 | Lisensi aset tidak jelas (GLB pesawat, Mixkit) | Sedang | Tinggi | Registry aset dengan kolom lisensi; QA memblok `unknown` |
| R11 | Inauthentic content: engine yang terlalu bertemplat | Sedang | Tinggi | Engine mengotomatiskan produksi, bukan tesis; tiap episode tetap riset dan naskah asli |

## 10. Rencana bertahap

Estimasi dalam **sesi kerja** (satu sesi ≈ satu percakapan panjang), perkiraan kasar, bukan janji.

| Fase | Isi | Bukti selesai (harus berupa klip/berkas nyata) | Estimasi |
|---|---|---|---|
| 0 | Audit ini | Dokumen ini | selesai |
| 1 | Core: struktur proyek episode, pack loader + validasi kompatibilitas, registry aset, skema scene/timeline, task graph + cache + resume, `engine.py produce/resume/render/validate/assets/preview` | Episode uji memuat pack dummy; render 3 scene trivial; matikan proses di tengah lalu `resume` hanya menjalankan sisa task | 2–3 |
| 2 | Pack WW2: bungkus rig yang ada (22 infanteri, 3 tank, truk, artileri, pesawat), simbol peta, palet, profil gaya, lisensi | Lembar kontak pack dirender oleh engine; pack kedua dummy (mis. "ancient-demo" 1 aktor) dimuat tanpa ubah core | 2 |
| 3 | Animasi + peta: profil `vehicle_advance/turn`, rantai bergerak, rotasi turret, debu/asap, `infantry_advance` grup, jalur gerak, garis depan bertanggal, kamera | Klip 10 dtk: kolom T-34 maju, belok, turret berputar, debu; klip peta kronologis 3 tanggal | 2–3 |
| 4 | Sinematik 2.5D: komposisi berlapis (latar, tengah, depan), parallax, kamera tracking, cuaca/atmosfer, transisi peta↔adegan (zoom ke sektor lalu cut/dip) | Satu adegan sinematik 8–10 dtk + transisi dari dan ke peta | 2 |
| 5 | Narasi + suara: segmentasi naskah, arahan, cache VO per baris (hash teks+voice+model), estimasi kredit, impor, sinkron, mixer generik, gerbang lisensi | Ganti satu baris → hanya baris itu yang dihitung ulang; laporan kredit | 1–2 |
| 6 | Editing + render: timeline multi-track, subtitle, profil ekspor 9:16 dan 16:9 dari satu timeline, render per scene, QA generik | Satu timeline → dua ekspor; render gagal di tengah → resume | 2 |
| 7 | Demo end-to-end 20–30 dtk (§11 MVD) | Video nyata kedua format + laporan ukuran waktu/kredit | 1 |
| 8 | Serah terima: dokumentasi operator, pembuatan pack, spesifikasi aset/animasi, troubleshooting, batasan, tes | Produksi kedua dijalankan dari dokumentasi tanpa perbaikan manual | 1 |

Urutan bisa dipadatkan: Fase 2–4 sebagian besar membungkus kode yang sudah ada, bukan menulis dari nol.

## 11. Struktur direktori usulan

```
production/
  engine.py                    # titik masuk: produce | resume | render | validate | assets | preview | status
  engine/                      # paket Python inti (tanpa WWII)
    project.py  packs.py  registry.py  scenes.py  timeline.py
    tasks.py (graph + cache)  voice.py  audio.py  render.py  qa.py
    schemas/                   # pack, asset, scene, timeline (JSON Schema)
  packs/
    ww2/
      pack.json                # id, versi, engine_compat, kapabilitas, batasan
      actors/ (units, vehicles, aircraft)   environments/   maps/
      animations/ (profil)     palettes/    sound/ (+ licenses.json)
      references/              components/ (TSX rig, diimpor renderer)
  episodes/<id>/               # struktur wh.py yang ada + plan/scenes.json, timeline.json, cache/
  tools/wh.py                  # tetap: gerbang dan audit
src/engine/                    # renderer generik: EngineComp, layer, kamera, parallax, partikel,
                               # peta, transisi, subtitle, kartu
```

Kode lama (`src/conquer`, `src/ww2`, `scripts/*`) tidak dipindah atau dihapus. Pack WW2 mengimpor atau menyalin komponen yang dipakai, lalu yang lama menjadi arsip.

## 12. Keputusan yang butuh persetujuan Nanda

| # | Keputusan | Opsi | Rekomendasi |
|---|---|---|---|
| D1 | Still AI Angie dan aturan "tidak boleh dianimasikan" | (a) Aturan tetap. Adegan sinematik dibangun dari aset vektor berlapis yang memang boleh bergerak; still Angie tetap diam. (b) Izinkan parallax/kamera pelan khusus still berlapis | **(a)** |
| D2 | Narasi di engine | (a) Engine menyiapkan daftar baris + estimasi kredit, aku generate lewat konektor di sesi, engine mengimpor. (b) API key ElevenLabs disimpan sebagai rahasia environment, engine generate sendiri | (a) untuk sekarang; (b) bila ingin satu perintah penuh |
| D3 | Identitas visual pack WW2 | (a) Vektor/2.5D bergaya (rig yang ada, palet hangat tanah, tanpa wajah). (b) 3D low-poly. (c) Lukisan AI | **(a)**; 3D hanya untuk pesawat |
| D4 | Blender | (a) Tunda. (b) Uji `bpy` CPU di Phase 4 | **(a)** |
| D5 | Lokasi engine | `production/engine` + `production/packs` + `src/engine` (seperti §11) | Setuju/ubah |
| D6 | Data OpenStreetMap untuk peta close-up | Pakai (dengan atribusi ODbL) / tidak | Pakai bila perlu |
| D7 | Forced alignment subtitle | (a) Estimasi seperti sekarang. (b) `faster-whisper` CPU lokal (gratis, unduhan model ±150 MB) | (b) di Phase 6 |
| D8 | Penyimpanan render besar di luar container | Google Drive / tetap lokal sementara | Butuh pilihanmu |
| D9 | Bersihkan `out/` (12 GB render lama) | Hapus semua kecuali versi final tayang / pindahkan / biarkan | Butuh izinmu; aku **tidak** menghapus apa pun tanpa itu |
| D10 | Jeda produksi vs target YPP akhir Des | (a) Jeda penuh sampai demo. (b) S01 tetap boleh kamu tayangkan (sudah jadi), produksi baru dijeda | **(b)**: S01 sudah selesai, tayang tidak memakan waktu build |
| D11 | Demo memakai VO yang sudah ada (Part 1, 0 kredit) atau VO baru | VO lama / VO baru (±400–600 kredit perkiraan untuk 25 dtk) | VO lama: menguji engine tanpa biaya |

## 13. Jawaban pertanyaan brief

| Pertanyaan | Jawaban |
|---|---|
| Gaya hibrida realistis di lingkungan ini? | **Ya untuk versi 2D/2.5D bergaya** (peta + rig vektor + parallax + partikel + pesawat 3D). **Tidak untuk sinematik fotorealistis**: tanpa GPU, tanpa Blender, dan video AI memakan kredit yang sama dengan VO. Aku tidak akan menjanjikan tampilan film |
| Komponen deterministik dengan kode | Peta, proyeksi, garis depan, counter, panah, timeline, kartu, subtitle, rig infanteri dan kendaraan dengan gerak komponen, partikel (asap, debu, api, hujan, salju, kabut), parallax, kamera, transisi, mixing audio, QA |
| Perlu gambar AI | Opsional: latar lukis untuk establishing shot (diam per aturan D1), thumbnail. **Bukan** unit atau kendaraan (konsistensi antar-shot buruk) |
| Untung dari 3D | Pesawat (sudah ada GLB), nanti kapal. Tank 3D hanya bila ada model berlisensi jelas; rig 2D sekarang sudah punya suspensi dan recoil |
| Tetap manual | Pemilihan topik dan tesis, persetujuan naskah, penilaian sejarah, mendengar VO, menonton render, membaca lisensi, arah seni still Angie, unggah ke YouTube, QG0/QG5 |
| Satu perintah produksi? | **Ya**, dengan dua jeda yang disengaja: persetujuan manusia, dan generate VO bila D2 = (a) |
| Demo minimum (MVD) | 25 dtk, 16:9 dan 9:16 dari satu timeline: peta Belarus 22 Jun (garis depan yang sudah ada) → panah Soviet bergerak di dua jalur → kamera zoom ke sektor → dip ke adegan 2.5D kolom T-34 di jalan (rantai, turret, suspensi, debu, parallax 3 lapis, kamera tracking) → kembali ke peta dengan garis depan bergeser → kalimat penutup. VO: baris "deep battle" dari Part 1 (0 kredit). Bukan klaim sejarah baru |
| Batas teknis | 4 CPU tanpa GPU (±5 fps 2D 1080p, 3D belum diukur); container sementara; 12 GB disk sisa; Blender tidak tersedia; tidak ada forced alignment lokal; penilaian kualitas visual dan audio tetap manusia |
| Batas finansial | Tidak perlu biaya baru. Satu-satunya biaya variabel adalah kredit ElevenLabs (121.617/bln) yang dipakai bersama VO dan gambar/video AI |

## 14. Yang TIDAK akan dilakukan tanpa izin
- Menghapus atau memindahkan render lama, episode, aset, audit, atau dokumen.
- Mengubah repo HQ, `wh.py`, atau gerbang.
- Menambah layanan berbayar atau memakai kredit ElevenLabs untuk build.
- Memulai produksi episode reguler sebelum demo Phase 7 lulus penilaianmu.
