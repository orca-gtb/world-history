# wh-001 · Log produksi (OBSERVE)

Catatan faktual: waktu, kredit, kegagalan gerbang, pekerjaan manual, hambatan. Lulus semua gerbang **bukan** ukuran sukses. Kualitas konten dan respons audiens dievaluasi terpisah (§3).

## 1. Kejadian
| Waktu (UTC) | Langkah | Kejadian | Durasi / biaya | Manual? | Hambatan? |
|---|---|---|---|---|---|
| 2026-12-03 02:17 | greenlight | `wh.py new … --number 1 --by Claude` → `wh-001-minsk-encirclement-1944-short` | <1 mnt | Tidak | Tidak |
| 2026-12-03 | greenlight | Data intake: vidIQ keyword research ×2, outliers ×1, channel analytics ×1, channel videos ×2 | **25 kredit vidIQ** (saldo 195 → ±170) | Ya (dipilih manual) | Ya (lihat H1) |
| 2026-12-03 | greenlight | ElevenLabs account usage (baca saja) | 0 karakter | Tidak | Tidak |
| 2026-12-03 | greenlight | Draf intake ditulis ke `episode.json` dan `INTAKE_QG0.md`; `validate` = 0 error | , | Ya (edit tangan `episode.json`) | Ya (H2) |
| , | greenlight | **Menunggu QG0 dari Nanda** | , | , | , |

## 2. Hambatan
| ID | Langkah | Hambatan | Dampak | Solusi sementara | Usulan (setelah episode) |
|---|---|---|---|---|---|
| H1 | greenlight | Skor intake tidak punya rubrik angka; vidIQ tidak memberi data topik di channel sendiri (belum ada Short Bagration) | Skor subjektif; usulan rata-rata tepat 7,0 (rawan) | Data pendukung + n/a ditulis eksplisit per skor | Rubrik skor berbasis data (mis. ambang volume/kompetisi) |
| H2 | greenlight | Intake diisi dengan edit tangan JSON; perubahan tidak tercatat di `audit.jsonl` | Riwayat revisi skor tidak terlacak | Sumber skor di `intake.notes` + dokumen ini; git commit | Pertimbangkan pencatatan perubahan intake |
| H3 | greenlight | Tidak ada tempat resmi di template untuk berkas bukti intake (dibuat `INTAKE_QG0.md` di root episode) | Kecil; validator tidak menolak | Berkas di root episode | Putuskan lokasi baku |

## 3. Evaluasi kualitas & audiens (diisi setelah tayang)
| Ukuran | Nilai | Sumber |
|---|---|---|
| Waktu greenlight-ke-publish | n/a | audit.jsonl |
| Kredit vidIQ / ElevenLabs / visual | 25 / n/a / n/a | log ini |
| Percobaan gagal per gerbang | n/a | audit.jsonl (`gate_fail`) |
| Views 48 j / 7 h / 28 h | n/a | Studio |
| Rata-rata % ditonton, swipe-away, subs dari video | n/a | Studio |
| Penilaian kualitas (akurasi, kejelasan tesis, visual) oleh Nanda | n/a | review |
