# First Real Episode: prosedur, intake QG0, log hambatan

Tujuan: menjalankan satu episode sungguhan lewat CLI dari awal sampai arsip, lalu mencatat hambatan yang **benar-benar muncul**. Prioritasnya PRODUCE, OBSERVE, IMPROVE. Selama episode ini berjalan, infrastruktur tidak diubah. Hambatan dicatat dulu di §5, lalu diperbaiki sesudahnya.

Singkatan: `WH` = `python3 production/tools/wh.py`, dijalankan dari root repo (`orca-gtb/world-history`, folder lokal `ww-template`).

## 1. Keputusan Nanda sebelum mulai
| # | Keputusan | Isi |
|---|---|---|
| 1 | Topik + format | lihat opsi di §2 |
| 2 | Slug (huruf kecil, tanda hubung) | mis. `bagration-cauldron-short` |
| 3 | Judul kerja | boleh berubah nanti; judul final diperiksa di QG5 |
| 4 | Isi intake QG0 | lembar §3 |
| 5 | Persetujuan QG0 | dijalankan sendiri oleh Nanda (§4 langkah 4) |

## 2. Opsi topik (data dari registry HQ, 3 Des 2026)
| Opsi | Format | Kondisi sekarang | Plus | Minus |
|---|---|---|---|---|
| **A. Short baru** dari materi Bagration atau topik WW2 lain | short | Sejalan dengan keputusan Nanda 26 Nov: "fokus Shorts dulu" | Siklus 12 langkah selesai paling cepat, jadi hambatan cepat terlihat; biaya kredit kecil | Uji QG4/QG5 untuk long-form (bab, durasi panjang) belum tersentuh |
| **B. Bagration Part 3: The Cauldron (Minsk)** | long-form | HQ: `bagration-p3` tahap S1, QG0 HQ pass, **status DITAHAN** (`hold: true`) | Riset awal sudah ada (`research/bobruisk/src/*.wiki`); jalur long-form = jalur jam tonton YPP | Harus mencabut penahanan dulu; siklus panjang |
| C. Short dari `bagration-shorts-s1` (sudah tahap S5, VO sudah ada) | short | Sedang berjalan di luar `production/` | , | **Tidak disarankan**: sudah lewat riset/naskah, jadi tidak menguji alur dari awal |

**Rekomendasi Claude: A.** Alasannya, opsi ini konsisten dengan keputusanmu sendiri (Shorts dulu), dan satu siklus penuh yang cepat menghasilkan data hambatan lebih banyak per hari dibanding satu long-form yang berhenti di tengah. Opsi B layak jadi episode kedua begitu penahanan dicabut. Keputusan tetap di tanganmu.

## 3. Lembar intake QG0 (isi di `episode.json` → `intake`)
Validator QG0 memeriksa: `thesis` tidak kosong, empat skor berupa angka 0–10 dengan **rata-rata ≥ 7,0**, dan `slot_available` bernilai `true`.

| Kolom | Isi | Panduan |
|---|---|---|
| `thesis` | 1–2 kalimat sudut analisis asli video ini | Wajib unik per video (risiko *inauthentic content*). Uji: apakah kalimat ini bisa ditempel ke video channel lain tanpa diubah? Kalau bisa, terlalu umum |
| `scores.audience_impact` | 0–10 | Seberapa kuat untuk audiens US/UK/EU. Dasar: data vidIQ/Studio, bukan feeling |
| `scores.brand_fit` | 0–10 | Cocok dengan World History (WW2, analisis, sumber jelas) |
| `scores.search_potential` | 0–10 | Volume/kompetisi kata kunci (vidIQ keyword research) |
| `scores.credit_cost` | 0–10 | **Konvensi: 10 = paling hemat kredit.** Validator hanya merata-rata angka, jadi arahnya harus konsisten. Perkiraan: jumlah karakter VO × take ElevenLabs |
| `slot_available` | `true`/`false` | `true` hanya kalau ada kapasitas harian untuk mengerjakannya tanpa menunda publikasi yang sudah siap |
| `notes` | bebas | Sumber angka skor (mis. "vidIQ 3 Des: volume X, kompetisi Y") supaya keputusan bisa diaudit |

Kerangka siap salin (ganti nilainya; `null` sengaja agar QG0 gagal kalau lupa diisi):
```json
"intake": {
  "thesis": "",
  "scores": {"audience_impact": null, "brand_fit": null, "search_potential": null, "credit_cost": null},
  "slot_available": null,
  "notes": ""
}
```

## 4. Prosedur CLI langkah demi langkah
| # | Siapa | Perintah / tindakan | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Nanda/Claude | `WH new <slug> "<judul kerja>" --format short --by <yang menjalankan: Nanda atau Claude>` (atau `--format long-form`) | Folder `production/episodes/wh-001-<slug>/`. Nomor 001 karena 000 dipakai dummy |
| 2 | Nanda/Claude | `WH status wh-001-<slug>` | `siap dimulai: greenlight` |
| 3 | Nanda (Claude boleh menyiapkan draf) | Isi `intake` sesuai §3, lalu `WH validate wh-001-<slug>` | 0 error |
| 4 | **Nanda saja** | `WH gate wh-001-<slug> QG0 --by Nanda` | `QG0 PASS`, langkah `greenlight` otomatis done. Kalau gagal, CLI menulis masalahnya; perbaiki lalu ulangi |
| 5 | Claude | `WH step wh-001-<slug> research in_progress` → isi `01_research/` → `WH step … research done` | |
| 6 | Claude | Isi `claims.json` → `WH gate … QG1` | Klaim inti verified/corroborated |
| 7 | Claude | outline → script → `vo_lines.json` (step in_progress/done tiap langkah) → `WH gate … QG2` | Naskah terkunci hash |
| 8 | Claude | Generate VO (Liam Dale, 1 take/generate), catat di `takes.json` → `WH gate … QG3`. **Paralel:** visual (`assets.json`, `scenes.json`) | |
| 9 | Claude/Nanda | editing → render video akhir → `WH qa … --video <file>` → `WH gate … QG4` | Loudness −16 ± 1 LUFS, true peak ≤ −1 dB |
| 10 | Claude menyiapkan, **Nanda menyetujui** | Isi `06_publish/publish.json` → `WH gate … QG5 --by Nanda` → upload manual → catat status/URL → `WH step … publishing done` | Tidak ada publish otomatis |
| 11 | Claude | 48 jam / 7 hari / 28 hari: isi `07_archive/review.json` → `WH gate … QG6` → `WH archive …` | Episode beku dengan manifest hash |
| 12 | Claude | `WH export-hq … --out <file>` | Record siap untuk registry HQ (disalin manual; HQ tidak ditulis otomatis) |

Claude **tidak** menjalankan langkah 4 dan persetujuan QG5 di langkah 10.

## 5. Log hambatan (OBSERVE)
Catat setiap kali workflow memperlambat, membingungkan, atau memaksa jalan pintas. Satu baris per kejadian. Perbaikan dikerjakan setelah episode selesai (IMPROVE), kecuali hambatan yang memblokir total.

| Tanggal | Langkah | Hambatan (apa yang terjadi) | Dampak (menit / blokir?) | Solusi sementara | Usulan perbaikan |
|---|---|---|---|---|---|
| 2026-12-03 | persiapan (dry-run) | `--by` berupa teks bebas, bukan login: siapa pun yang mengetik `--by Nanda` lolos | Risiko tata kelola, tidak memblokir | Aturan: Claude tidak pernah memakai nama Nanda/Orca; jejak di `audit.jsonl` | Putuskan setelah episode 1 apakah perlu konfirmasi tambahan |
| 2026-12-03 | persiapan (dry-run) | Mengisi `intake` lewat edit tangan `episode.json` tidak tercatat di audit (yang tercatat hanya hasil gerbang) | Kecil | Tulis sumber skor di `intake.notes` | Evaluasi setelah episode 1 |
| 2026-12-03 | persiapan | Arah skor `credit_cost` tidak didefinisikan di kode/HQ | Bisa salah isi | Konvensi di §3 (10 = hemat) | Tetapkan resmi bila konvensi dipakai terus |

Ketiga baris di atas berasal dari dry-run di folder sementara, bukan dari episode nyata.

## 6. Ukuran evaluasi setelah episode 1 (sesuai SMW)
Waktu riset-ke-publikasi, kredit AI terpakai (`export-hq` → `credits_used`), jumlah percobaan per gerbang (dari `audit.jsonl`: `gate_fail` vs `gate_pass`), jumlah hambatan di §5 per langkah. Data yang belum ada ditulis `n/a`.
