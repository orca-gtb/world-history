# wh-001 · Log produksi (OBSERVE)

Catatan faktual: waktu, kredit, kegagalan gerbang, pekerjaan manual, hambatan. Lulus semua gerbang **bukan** ukuran sukses. Kualitas konten dan respons audiens dievaluasi terpisah (§3).

## 1. Kejadian
| Waktu (UTC) | Langkah | Kejadian | Durasi / biaya | Manual? | Hambatan? |
|---|---|---|---|---|---|
| 2026-12-03 02:17 | greenlight | `wh.py new … --number 1 --by Claude` → `wh-001-minsk-encirclement-1944-short` | <1 mnt | Tidak | Tidak |
| 2026-12-03 | greenlight | Data intake draf 1: vidIQ keyword research ×2, outliers ×1, channel analytics ×1, channel videos ×2 | **30 kredit vidIQ** (koreksi: sebelumnya tertulis 25) | Ya (dipilih manual) | Ya (H1) |
| 2026-12-03 | greenlight | ElevenLabs account usage (baca saja) | 0 karakter | Tidak | Tidak |
| 2026-12-03 | greenlight | Draf intake ditulis ke `episode.json` dan `INTAKE_QG0.md`; `validate` = 0 error | , | Ya (edit tangan `episode.json`) | Ya (H2) |
| 2026-12-03 | greenlight | Revisi 1 atas arahan Angie: vidIQ keyword research US, GB, "battle of minsk 1944" + audience_geography; ElevenLabs usage diperiksa ulang (tier creator, 12.031/121.617, reset 25 Des); intake dan `INTAKE_QG0.md` ditulis ulang; `chk_QG0` dibaca-saja (bukan persetujuan): rata-rata 6,0 < 7,0 dan slot_available null | **20 kredit vidIQ** (total episode: **50**, saldo 195 → 145); ElevenLabs 0 | Ya (edit tangan JSON dan dokumen) | Ya (H4, H5, H6) |
| , | greenlight | **Menunggu keputusan Nanda**; QG0 tidak dijalankan, `audit.jsonl` tetap 1 baris (`episode_created`) | , | , | , |

## 2. Hambatan
| ID | Langkah | Hambatan | Dampak | Solusi sementara | Usulan (setelah episode) |
|---|---|---|---|---|---|
| H1 | greenlight | Skor intake tidak punya rubrik angka; vidIQ tidak memberi data topik di channel sendiri (belum ada Short Bagration) | Skor subjektif; usulan rata-rata tepat 7,0 (rawan) | Data pendukung + n/a ditulis eksplisit per skor | Rubrik skor berbasis data (mis. ambang volume/kompetisi) |
| H2 | greenlight | Intake diisi dengan edit tangan JSON; perubahan tidak tercatat di `audit.jsonl` | Riwayat revisi skor tidak terlacak | Sumber skor di `intake.notes` + dokumen ini; git commit | Pertimbangkan pencatatan perubahan intake |
| H3 | greenlight | Tidak ada tempat resmi di template untuk berkas bukti intake (dibuat `INTAKE_QG0.md` di root episode) | Kecil; validator tidak menolak | Berkas di root episode | Putuskan lokasi baku |
| H4 | greenlight | Rata-rata skor jujur (6,0) di bawah ambang QG0; gerbang tidak punya jalur "disetujui sebagai eksperimen" selain Nanda mengubah skor sendiri | Risiko skor dibentuk agar lolos | Skor + alasan + rentang di `INTAKE_QG0.md`; keputusan Nanda | Evaluasi setelah episode 1 apakah perlu catatan alasan wajib saat skor di bawah bukti |
| H5 | greenlight | vidIQ: volume pencarian AS = null, EU tidak diukur; benchmark `outliers` berbias penyintas; isi video benchmark tidak terverifikasi dari judul | Skor `audience_impact` dan `search_potential` bersandar data parsial | n/a ditulis eksplisit; bias disebut | Rubrik: n/a harus ditulis per kolom, bukan dihaluskan |
| H6 | greenlight | Pencatatan kredit manual: saya salah hitung kredit vidIQ (25 vs 30 sebenarnya) | Angka log salah sampai dikoreksi | Cek saldo `vidiq_balance` sebelum/sesudah | Catat saldo sebelum dan sesudah tiap sesi data, bukan menjumlah dari ingatan |

## 3. Evaluasi kualitas & audiens (diisi setelah tayang)
| Ukuran | Nilai | Sumber |
|---|---|---|
| Waktu greenlight-ke-publish | n/a | audit.jsonl |
| Kredit vidIQ / ElevenLabs / visual | 25 / n/a / n/a | log ini |
| Percobaan gagal per gerbang | n/a | audit.jsonl (`gate_fail`) |
| Views 48 j / 7 h / 28 h | n/a | Studio |
| Rata-rata % ditonton, swipe-away, subs dari video | n/a | Studio |
| Penilaian kualitas (akurasi, kejelasan tesis, visual) oleh Nanda | n/a | review |
