# Batch 1 — Ringkasan Eksekutif: Resep T-34/76 & Blueprint Teknis

Mode: audit read-only. Tidak ada file produksi, aset, `wh.py`, governance, episode, atau render yang diubah. Tidak ada kredit ElevenLabs atau layanan berbayar yang dipakai.

## Dokumen

| # | File | Isi |
|---|---|---|
| 1 | `T34_SOURCE_CODE_ANATOMY.md` | 14 butir anatomi (v1 + v2 + pack), dengan file/baris |
| 2 | `T34_HISTORICAL_REFERENCE_REGISTER.md` | 5 sumber (3 terpakai, 2 gagal), nilai bertipe M/S/D, 9 gap |
| 3 | `T34_GEOMETRY_COMPARISON.md` | tabel diskrepansi + severity |
| 4 | `T34_MOTION_RECIPE.md` | kanal implemented vs statis, hierarki pivot, rumus |
| 5 | `T34_VARIANT_DESIGN_PROPOSAL.md` | 5 varian (A–E) + 3 keputusan untuk Nanda |
| 6 | `T34_REUSABLE_ARCHITECTURE.md` | skema spec → solver → renderer, generik vs spesifik |
| 7 | file ini | |

Visual: `t34_v2_anatomy.png`, `t34_v1_v2_reference.png`, `t34_motion_strip.png`, `t34_three_sizes.png` (+ SVG) dan `t34_metrics.json`. Generator: `scripts/audit/t34.tsx`, `scripts/audit/render-t34.mjs` (`node scripts/audit/render-t34.mjs production/docs/phase2/t34`).

## 1. Ditemukan

- Ada **dua** T-34: v1 (`Diorama.tsx`, dipakai episode Bagration Part 2) dan v2 (`Vehicles2.tsx`, dipakai engine). Beda satuan, geometri, dan gerak.
- v2: roda besar r37 ada di **depan**, roda kecil r31 di belakang. Manual servis 1942 menyebut sproket di belakang, idler di depan. Komentar kode bilang "sproket di belakang", tapi kodenya sebaliknya.
- Track v2 statis, padahal roda naik-turun ±3,36 cm. Tepi bawah track tembus tanah sampai 4,67 cm (2 cm sudah saat diam).
- Glacis: v2 20,4° dan v1 45,8° dari horizontal, referensi 30°. Hidung bawah keduanya hampir vertikal, referensi 37°.
- Laras menjorok: v1 1,36 m dan v2 1,00 m, referensi turunan 0,70 m.
- v1 punya punuk atap +38 cm tanpa dasar sumber.
- Pack engine tidak mengoper `fireTimes`, jadi tank di engine tidak bisa menembak. Flag `terrain` diabaikan.
- `assets.json` `references: []` kosong. `lenCm 700` tidak dipakai.
- Kubah komandan menurut ru.wiki tidak tersebar luas di obr. 1943, padahal kedua aset memasangnya.

## 2. Terverifikasi

| Klaim | Bukti |
|---|---|
| Sproket belakang / idler depan, 5 roda, tanpa roller balik, 74 mata rantai | R1 manual 1942 (M) |
| Lebar track ±0,55 m | R2 + R3, dua sumber independen |
| Semua angka kode (glacis, panjang, tinggi, laju rotasi) | dihitung dari baris kode, lihat dokumen 1 |
| Metrik gerak | `t34_metrics.json`, 5000 sampel dengan rumus disalin dari kode |
| Render apa adanya | 4 PNG dirender langsung dari komponen asli |

## 3. Belum pasti

- Sudut glacis khusus obr. 1943: angka 60°/53° berasal dari infobox umum.
- Tinggi 2,52 m: belum jelas termasuk kubah atau tidak.
- Posisi dan dimensi turret, jarak tiap roda (hipotesis lama "celah roda 2–3" **belum terbukti**), panjang pelat glacis, diameter sproket/idler, pitch track, panjang recoil F-34.
- **Belum ada satu pun foto arsip yang diukur**, jadi tidak ada angka estimasi-foto.
- R2 (intelijen AS 1942) terbukti memuat angka lapis baja yang salah, jadi dipakai hanya sebagai pembanding.
- Sumber tanks-encyclopedia (404) dan tankarchives (gagal unduh) tidak terpakai.

## 4. Dipertahankan

- v1 dan v2 utuh. v1 tetap jadi aset episode yang sudah tayang.
- Yang bisa dipakai ulang dari v2:
  - frame cm, tanah y=0, menghadap +x;
  - roda jalan tanpa slip;
  - arah sirkulasi dash track;
  - bentuk kurva recoil;
  - pola render deterministik;
  - urutan rim/bayangan;
  - kontrak `ActorProps`.

## 5. Didesain ulang (di v3-lab, setelah disetujui)

- Posisi sproket/idler.
- Glacis atas/bawah dan buritan.
- Proporsi laras.
- Tinggi.
- Track dibangun dari roda.
- Pitch/heave dari kontak.
- Tanah bersama layer environment.
- Node turret/elevasi.
- Kilatan menempel laras.
- Integrasi pack (`fireTimes`, `terrain`, `reverse`).
- Glif skala peta.

## 6. Urutan implementasi yang diusulkan

1. Nanda putuskan K1 (kubah), K3 (tampilan).
2. Cari 2–3 foto samping obr. 1943 berlisensi untuk menutup gap posisi turret/roda.
3. Varian A, lalu D, lalu B, lalu C, lalu E (rinciannya di dokumen 5).

Tiap langkah wajib punya lembar before/after di 900/240/48 px dan metrik JSON.

## 7. Kompleksitas

| Varian | Kompleksitas | Ketergantungan data |
|---|---|---|
| A koreksi profil | Rendah | R1, R3 (sudah ada) |
| D glif peta | Rendah | A |
| B running gear konsisten | Sedang | antarmuka tanah engine |
| C rig lengkap | Tinggi | panjang lengan, cincin turret, recoil (gap) |
| E sub-varian | Sedang | foto arsip (gap) |

## 8. Risiko dan ketergantungan

- **Sumber:** angka sudut dan tinggi masih S dari satu sumber sekunder. Risiko koreksi ulang setelah foto masuk. Mitigasi: angka disimpan sebagai data spec, bukan titik poligon.
- **Regresi:** v2 dipakai Showcase/Sheet/scene-math dan pack. Mengganti `t34` langsung bisa mengubah render lama. Mitigasi: model baru dengan id baru, bukan menimpa.
- **Engine:** varian B/C butuh perluasan `ActorProps` (opsional, kompatibel mundur).
- **Lisensi foto:** foto referensi hanya untuk pengukuran. Kalau dipakai di video, wajib domain publik/berlisensi (aturan CLAUDE.md).
- **Waktu:** tidak boleh menunda publikasi World History yang sudah siap (aturan SMW).

## 9. File diperiksa dan dibuat

Diperiksa (read-only):
- `src/ww2/v2/Vehicles2.tsx`
- `src/conquer/Diorama.tsx` (L86–111, L441, L517)
- `src/conquer/mapkit.tsx` (L55, L74)
- `src/ww2/vehicles.tsx`
- `src/ww2/Demo.tsx`
- `src/ww2/v2/{Showcase,Sheet,scene-math}.tsx|ts`
- `production/packs/ww2/components/index.tsx`
- `production/packs/ww2/assets.json`
- `production/packs/ww2/animations/profiles.json`
- `production/engine/scenes.py` (L45)
- `production/engine/profiles.py`
- `src/engine/layers/ActorLayer.tsx`
- `src/engine/motion.ts`
- `src/engine/types.ts`
- `scripts/audit/sheet.tsx`
- `scripts/audit/render.mjs`

Dibuat (semua baru):
- `production/docs/phase2/t34/`: 7 dokumen, 4 SVG + 4 PNG, `t34_metrics.json`
- `scripts/audit/t34.tsx`
- `scripts/audit/render-t34.mjs`

Halaman sumber disimpan di scratchpad (tidak di-commit).

## 10. Git

Commit dan push ke `ccr-af11a6a5-wrpttp`. Hash commit dicantumkan di laporan chat.

**Berhenti di sini.** Implementasi menunggu review dan persetujuan batch berikutnya dari Nanda.
