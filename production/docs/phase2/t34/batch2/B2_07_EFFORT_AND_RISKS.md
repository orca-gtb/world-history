# B2-07 — Estimasi Usaha dan Risiko

Estimasi dalam **sesi kerja Claude** (1 sesi ≈ satu blok kerja dengan render + lembar bukti), bukan jam kalender. Ritme bisa dibagi harian.

## 1. Usaha

| Langkah | Isi | Sesi | Keyakinan estimasi |
|---|---|---|---|
| 1 | spec + validator provenance | 0,5 | tinggi |
| 2 | solver/renderer samping A (tanah datar) | 1 | sedang (glacis berbasis sudut perlu iterasi) |
| 3 | lembar overlay + 3 ukuran + metrik A | 0,5 | tinggi (pola Batch 1 dipakai ulang) |
| 4 | glif D-side + D-top + uji T1–T5 | 1 | sedang (ambang T4 perlu disetel) |
| 5 | kuis 12 glif + lembar review | 0,25 | tinggi |
| — | kalibrasi foto ortogonal (unduh + ukur Bundesarchiv) | 0,5 | rendah (rate limit Wikimedia) |
| **Total A + D** | | **±3,5–4** | |
| B (track dari roda, bump) | nanti | 1,5–2 | rendah |
| 3/4 sinematik | nanti | 3+ | rendah |

Waktu Nanda: review K1 (sekali), kuis glif (±5 menit), review lembar A+D (sekali).

## 2. Risiko

| Risiko | Peluang | Dampak | Mitigasi |
|---|---|---|---|
| Angka F dari 1 foto monumen salah (tank dimodifikasi, perspektif) | sedang | jarak roda/posisi turret meleset 5–10% | toleransi ±8% di spec; kalibrasi foto ke-2 sebelum dibekukan; angka di spec, bukan di poligon |
| Tinggi total salah karena gap 9 | sedang | siluet terlalu tinggi/pendek | rentang lulus 240–252, bukan angka tunggal |
| K1 tertunda | sedang | default atap belum dikunci | parameter `roof`; A dan D tetap bisa dibangun |
| Rate limit Wikimedia | tinggi | foto ortogonal telat | unduh di latar dengan jeda; bukan blokir untuk mulai |
| Anakronisme di video (kubah di adegan sebelum Jun 1943) | sedang | kesalahan historis yang terlihat | matriks tanggal adegan B2-02 §4 jadi bagian checklist QG |
| Episode lama ikut berubah | rendah | regresi render yang sudah tayang | workspace `lab/v3`, ID baru, `t34`/`t34_43`/v1 tidak disentuh |
| Bundler produksi mengambil kode lab | rendah | ukuran bundle/efek samping | `lab/` di luar `src/`; README larangan impor |
| Glif terlalu mirip Sherman/Panzer IV di 48 px | sedang | peta membingungkan | uji T4 + kuis Nanda |
| Foto Parola (hakaristi) atau foto lain bocor ke video | rendah | pelanggaran aturan konten | foto tidak disimpan di repo; hanya JSON ukuran |
| Waktu SMW: lab menunda publikasi World History | sedang | melanggar aturan "build to produce" | A+D kecil (±4 sesi), dikerjakan di sela produksi; tidak ada integrasi sebelum ada adegan yang memakainya |

## 3. Yang sengaja tidak dilakukan di Batch 2

- Tidak ada file kode, aset, atau registry baru.
- Tidak mengubah `wh.py`, governance, episode, render, `assets.json`, v1, atau v2.
- Tidak ada layanan berbayar atau kredit ElevenLabs.
- Foto referensi tetap di scratchpad sesi (tidak di-commit). Yang di-commit hanya JSON ukuran dan diagram tanpa foto.
