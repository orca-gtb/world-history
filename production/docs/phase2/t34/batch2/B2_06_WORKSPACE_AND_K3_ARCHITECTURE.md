# B2-06 — Struktur Workspace Terisolasi, Arsitektur K3, dan Rencana Implementasi

Status: **usulan.** Belum ada file kode yang dibuat. Semua lokasi di bawah baru; tidak ada file lama yang ditimpa.

## 1. K3 — tiga representasi: terpisah, turunan, atau hibrida?

| Representasi | Bisa diturunkan dari data samping? | Keputusan |
|---|---|---|
| 1. Profil samping (gerak mekanis) | ini sumbernya | **Diturunkan dari spec** (solver + renderer) |
| 2. 3/4 sinematik (rekonstruksi close-up) | **tidak**. Butuh lebar, sudut sisi, bentuk heksagon dari atas, pelat fender (data 3D) | **Geometri terpisah**, ditulis tangan, tapi membaca dimensi bersama dari spec yang sama |
| 3. Siluet peta (ukuran kecil) | ya, dengan aturan stilisasi | **Diturunkan + titik penyetelan sendiri** (aturan §3 B2-05) |

**Rekomendasi: hibrida.**

```
t34_obr42.spec.json   ← satu sumber kebenaran (dims, sudut, roda, turret, roof, provenance)
 ├─ side  : solver → renderer SVG        (A, lalu B/C)       = turunan penuh
 ├─ glyph : simplifier(spec) + style.json (D-side, D-top)    = turunan + override
 └─ cine34: geometri 3/4 sendiri + dims dari spec            = terpisah, divalidasi silang
```

Validasi silang: panjang, lebar, tinggi, posisi turret, dan sudut glacis di aset 3/4 dibandingkan otomatis ke spec (toleransi sama dengan A). Kalau spec berubah, ketiganya ditandai "perlu cek ulang".

Kenapa tidak satu model 3D untuk semua: proyek ini SVG/Remotion 2D (keputusan arsitektur Phase 1). Model 3D penuh menambah dependensi dan risiko jadwal tanpa adegan yang menuntutnya sekarang. 3/4 dikerjakan setelah A dan D lulus, dan hanya kalau ada adegan yang membutuhkannya.

## 2. Struktur file yang diusulkan

```
lab/v3/                                   ← workspace eksperimen (P1: v3-lab), di luar src/ dan production/
  README.md                               aturan: tidak diimpor oleh episode/pack
  vehicles/
    core/                                 generik, tanpa WWII
      spec.ts                             tipe spec + validator provenance (M/S/D/F/H/gap)
      solve-side.ts                       posisi roda/hull/turret dari spec (A: datar; B: tanah)
      render-side.tsx                     renderer SVG dari hasil solve
      glyph.ts                            simplifier spec → poligon glif (side/top)
      render-glyph.tsx
      metrics.ts                          kontak, slip, dims vs ref, uji T1–T5
    packs/ww2/
      t34_obr42.spec.json                 data (dari B2-04), tiap angka ber-provenance
      t34_obr42.glyph-style.json          aturan stilisasi (H-style)
      refs/                               ID register (bukan foto) + JSON pengukuran
  audit/
    t34-v3a.tsx                           lembar overlay, 3 ukuran, strip gerak
    t34-v3d.tsx                           lembar glif + kuis 12 glif
    render-v3.mjs                         pola yang sama dengan scripts/audit/render-t34.mjs
  out/                                    PNG/SVG/JSON hasil (di-commit sebagai bukti)
```

Alternatif kalau Nanda ingin semua kode di bawah `src/`: `src/v3lab/...` dengan struktur sama. Rekomendasi tetap `lab/v3/`, supaya bundler Remotion produksi tidak pernah mengambilnya secara tidak sengaja.

## 3. ID aset baru (belum didaftarkan)

| ID | Isi | Status awal |
|---|---|---|
| `t34_obr42_v3a` | profil samping varian A, `roof` parameter | `lab` (tidak masuk `assets.json` sampai disetujui) |
| `t34_obr42_glyph_v3d` | glif side + top | `lab` |
| `t34_obr42_cine34` | 3/4 sinematik | belum dijadwalkan |

Nama memakai **obr42** (nama resmi Soviet untuk turret heksagonal), bukan "43". Label tampilan "T-34/76 (1943)" tetap boleh di video. `t34_43` lama tidak diubah dan tidak dihapus.

## 4. Ketergantungan

| Butuh | Dari | Status |
|---|---|---|
| React/Remotion, esbuild, Playwright | sudah ada di repo/container | ✓ tanpa layanan baru |
| Nilai spec A | B2-04 | ✓ (dengan gap berlabel) |
| Keputusan K1 (default atap) | Nanda | **HOLD**. A bisa dibangun dengan parameter; default dikunci setelah K1 |
| Foto ortogonal | Bundesarchiv 169-series | belum diunduh; dibutuhkan untuk kalibrasi, bukan untuk mulai |
| Layanan berbayar / kredit ElevenLabs | — | tidak dipakai |

## 5. Urutan kerja

| Langkah | Isi | Bukti keluaran | Gerbang |
|---|---|---|---|
| 1 | `core/spec.ts` + validator provenance; `t34_obr42.spec.json` | laporan validator (daftar gap/H) | — |
| 2 | `solve-side` + `render-side` (A, tanah datar) | overlay A vs v2 vs ref; metrik kontak | metrik §2.6 B2-04 lulus |
| 3 | lembar 3 ukuran A | PNG 900/240/48 | — |
| 4 | `glyph.ts` D-side + D-top | lembar glif, `t34_v3d_metrics.json` | T1–T3 lulus |
| 5 | kuis 12 glif | PDF/PNG untuk Nanda | **Nanda 12/12** |
| 6 | review Nanda atas A + D | — | **persetujuan Nanda** |
| 7 | (setelah disetujui, batch terpisah) daftarkan ID di pack, integrasi engine | — | tidak di Batch 2 |

## 6. Perubahan antarmuka engine (hanya usulan, tidak di Batch 2)

| Titik | Sekarang | Usulan (opsional, kompatibel mundur) | Dibutuhkan oleh |
|---|---|---|---|
| `ActorProps` (`src/engine/types.ts`) | `t,x,y,px,flip,props,moving,speedCmS,distCm,flags` | `ground?: (xWorld:number)=>number`, `reverse?: boolean` | B, C |
| Pack wrapper `production/packs/ww2/components/index.tsx` L8–17 | tidak oper `fireTimes`, abaikan `terrain` | oper `fireTimes`, `terrain` | C |
| `ActorLayer` auto-flip (L19, L22) | flip otomatis kalau path ke kiri | hormati `reverse` | C |
| MapLayer | Counter saja | slot glif opsional | D (setelah disetujui) |

A dan D **tidak butuh** perubahan engine untuk prototipe dan uji.
