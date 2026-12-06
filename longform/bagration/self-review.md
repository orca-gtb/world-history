# Self-review · Bagration long-form (rubrik 4 × 25, order Nanda 6 Des 2026)

Ini skor desain dokumen, belum skor video jadi. Retensi nyata baru bisa diukur di YouTube Studio setelah publish; datanya belum ada, jadi ditulis n/a.

## Putaran 1 (draf pertama, sebelum perbaikan)

| Aspek | Skor | Alasan potongan |
|---|---|---|
| Akurasi sejarah | 20/25 | Ada klaim keliru: "for the first time on this front" soal superioritas udara (Luftwaffe sudah kalah jumlah sejak 1943). Tiga klaim belum dicek: tanggal 8 Jul di kantong Minsk, angka kerugian Soviet, parafrase Grossman. Garis depan peta masih dari ingatan. |
| Sinematografi & layer | 23/25 | Lengkap per adegan, tapi modul peta isometrik belum ada kodenya (masih spesifikasi). |
| Cue suara & prompt | 22/25 | Voice ID Jerman/Rusia masih TBD. Rantai filter belum diuji. |
| Retensi | 19/25 | **Narasi cuma 1.633 kata ≈ 12–13 menit, gagal target 20+ menit.** Tidak ada re-hook antar babak. |
| **Total** | **84/100** | di bawah 95 → wajib perbaiki |

## Perbaikan yang dikerjakan

| # | Masalah | Tindakan | Bukti |
|---|---|---|---|
| 1 | Durasi kurang | Tambah 11 beat bersumber: okupasi/Khatyn, logika selatan, 4 front + Lend-Lease, langit, permintaan mundur ditolak, isi kantong Vitebsk, breakout Bobruisk, Berezina 1812/1944, akhir Fourth Army, tujuan parade, sesudah Bagration, kenapa dilupakan Barat | 2.450 kata, dihitung ulang = **20:17** |
| 2 | Tidak ada re-hook | 4 open loop di pembuka babak 2–5 | `script.md` 2.1 / 3.1 / 4.1 / 5.1 |
| 3 | "For the first time" | Dihapus, diganti klaim yang aman | beat 3.2b |
| 4 | Kantong Minsk | Dicek: breakout 5 Jul, Müller tertangkap 8 Jul, ±40.000 tewas dari ±100.000 (Wikipedia Minsk offensive). Nama tidak dibacakan. | beat 4.3b, status K |
| 5 | Kerugian Soviet | Dicek: resmi 180.040 tewas/hilang + 590.848 luka/sakit (Wikipedia, Hoover); sumber lain 178.507; Zaloga beda | beat 5.2 |
| 6 | Grossman | Teks asli tidak ditemukan online. Parafrase dilunakkan, lalu diberi **GERBANG**: cocokkan dengan buku sebelum VO, kalau tidak cocok baris dihapus. | beat 4.1 |
| 7 | Voice ID TBD | Kandidat dipilih dari library ElevenLabs (hanya daftar, nol kredit) | `cue-sheet.md` §2 |
| 8 | Filter belum diuji | Diuji di ffmpeg: pita 300–3.400 Hz lebih keras 14,5 dB dari pita 50–200 Hz dan 49 dB dari pita 5–12 kHz | `cue-sheet.md` §3a |
| 9 | Penutup ganda | Beat "kenapa dilupakan" dipindah sebelum penutup supaya kalimat terakhir tetap jadi ending | 5.3 → 5.4 |

## Putaran 2 (setelah perbaikan)

| Aspek | Skor | Sisa potongan (jujur) |
|---|---|---|
| Akurasi sejarah | 23/25 | −1: koordinat garis depan F0 masih skematis (wajib dicocokkan dengan peta Glantz/Zaloga sebelum render). −1: baris Grossman bergantung gerbang. |
| Sinematografi & layer | 23/25 | −2: `lab/v4/map/isomap.tsx` dan sekitar 8 layer SVG latar baru belum dibangun. Ini pekerjaan render, bukan dokumen. |
| Cue suara & prompt | 25/25 | Prompt, voice ID, setting, filter teruji, level, dan aturan masuk cue sudah lengkap. Generate tetap keputusan Nanda. |
| Retensi | 24/25 | −1: belum ada data nyata (n/a). Hook pattern-break + crazy math, 4 re-hook, payoff janji di babak 5, end screen ke video berikut. |
| **Total** | **95/100** | lolos ambang 95 → lanjut Prioritas 2 (dokumen produksi = file di folder ini) |

## Cek aturan
- [x] Tidak ada "credited / not proven / confirmed / vanished" di baris VO (grep 0).
- [x] Tidak ada em dash di baris VO.
- [x] Tidak ada simbol Nazi. Tokoh Jerman disebut netral (Busch, satu kali); Müller tidak disebut.
- [x] Dialog berlabel DRAMATISATION, caveat di deskripsi.
- [x] Tidak ada generate ElevenLabs (lisensi pending). Kredit terpakai: 0.
- [x] Tesis berbeda dari S01.
