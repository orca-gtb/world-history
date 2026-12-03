# PHASE 3.1: Consistency & Repository Verification (3 Des 2026)

Tidak ada fitur baru. Hanya identitas repo, konsistensi jalur, dokumentasi CLI, dan regresi.

## 1. Identitas repository (terverifikasi)
| Bukti | Nilai |
|---|---|
| Remote `origin` folder lokal `/home/user/ww-template` | `https://github.com/orca-gtb/world-history` |
| Commit `54b0627` (Phase 3) | Ada di branch `ccr-af11a6a5-wrpttp` repo itu (`git ls-remote` = `54b0627d…`) |
| Repo GitHub | `orca-gtb/world-history`, id 1461501232, dibuat 17 Nov 2026 14:10:21 UTC, deskripsi "Repo project channel World History" |
| Commit akar | `5ba45a8` "Initial commit: World History Remotion studio", 17 Nov 2026 14:05:50 UTC, dibuat lokal (reflog: `commit (initial)`) |
| `package.json` | `"name": "ww-template"` (nama default template Remotion) |
| Repo `orca-gtb/ww-template` | Tidak ada di daftar repo akun (`list_repos`, 10 repo) |

**Kesimpulan:** `world-history` dan `ww-template` adalah **satu repo yang sama**, bukan hasil rename. `ww-template` adalah nama folder lokal + nama paket npm. Repo GitHub `world-history` dibuat 4,5 menit setelah commit akar lokal, lalu folder itu di-push ke sana. Seluruh perubahan Phase 3 dan 3.1 ada di repo World History Studio yang benar. Tidak ada push ke repo lain.

### Kompatibilitas HQ ↔ Studio
| Hal | Status |
|---|---|
| Record `export-hq` vs `validate()` HQ (`tools/senator/senator.py`) | Lolos (episode uji tahap S7 dan dummy tahap S0) |
| Unit test HQ (`tools/senator/tests`, unittest) | 10/10 OK |
| Versi validator HQ | Hanya ada di branch HQ `ccr-af11a6a5-wrpttp` (sinkron dengan origin); **belum ada di `main` HQ** |
| `registry/studios/wh.json` HQ | Menyebut `"repo": "ww-template"` (nama folder, bukan nama GitHub) dan `paths` belum menunjuk `production/` |

Dua catatan terakhir **tidak diubah** di tahap ini (di luar scope; HQ repo lain). Usulan perbaikan ada di §6.

## 2. Jalur arsip final
| Berkas | Lokasi final | Dipakai oleh |
|---|---|---|
| Review pasca-tayang (QG6) | `07_archive/review.json` | `wh.py` (`F["review"]`, `chk_QG6`, hash QG6), template, selftest |
| Manifest arsip | `07_archive/archive.json` | `wh.py archive` |

Sumber ketidakkonsistenan: hanya Operations Guide (menaruh review QG6 di folder `06_publish`). Kode, template, arsitektur, dan selftest sudah benar. Diperbaiki, dan dijaga uji baru T0 (kode, template, dan semua dokumen harus merujuk lokasi yang sama).

## 3. Cara menjalankan CLI yang benar
Tidak ada alias, symlink, atau executable `wh`. Berkas tidak bit-executable. Perintah sebenarnya:
```
python3 production/tools/wh.py <perintah> [argumen]      # dari root repo
python3 production/tools/wh.py --help
python3 production/tools/selftest.py
```
Skrip menemukan folder `production/` dari lokasinya sendiri, jadi path absolut juga bekerja dari folder mana pun (diuji dari `/tmp`). `ffmpeg`/`ffprobe` hanya untuk `qa`.

## 4. File yang diperbaiki
| File | Perubahan |
|---|---|
| `production/docs/PRODUCTION_OPERATIONS_GUIDE.md` | Jalur QG6 → `07_archive/review.json`; bagian "Cara menjalankan CLI"; `wh` jadi singkatan dokumen eksplisit; status langkah lengkap (`not_started/in_progress/blocked/done`); `--by Nanda` (`Orca` = alias Nanda, bukan penyetuju tambahan; diklarifikasi 3 Des 2026); **koreksi klaim keliru**: kata `credited/not proven/confirmed` ternyata **tidak** dicek otomatis (yang dicek = pola kalimat produksi/petunjuk panggung) |
| `production/docs/PRODUCTION_INFRASTRUCTURE_ARCHITECTURE.md` | "11 langkah" → 12 langkah (11 brief + `greenlight`); jalur QG6/arsip disebut eksplisit; perintah lengkap |
| `production/docs/PHASE3_IMPLEMENTATION_REPORT.md`, `legacy-map.md` | Perintah lengkap; catatan pembaruan 3.1 |
| `production/README.md` | Identitas repo, cara menjalankan, lokasi review/arsip |
| `production/tools/wh.py` | Hanya teks: `--help`/usage dan pesan error menampilkan `python3 production/tools/wh.py ...`. Logika tidak berubah |
| `production/tools/selftest.py` | Uji T0 (3 pemeriksaan konsistensi jalur arsip) |

## 5. Hasil regresi
| Uji | Hasil |
|---|---|
| `selftest.py` | **64/64 lulus** (61 lama + 3 T0) |
| `wh.py validate` di repo | OK, 1 episode, 0 error, 0 peringatan |
| `export-hq` → validator HQ asli | Lolos (S7 di selftest, S0 untuk dummy) |
| Approval hash | Lulus: stale QG2/QG3, audio take diubah, judul diubah pasca-QG5, intake pasca-QG0 |
| Audit trail | Lulus: gate pass hasil edit manual terdeteksi (T11); arsip membekukan dan menolak perubahan (T10) |
| Artefak Phase 1B/2/2.5/episode lama | `git diff fbc340e` di luar `production/`, `.gitignore`, `CLAUDE.md`: **kosong** (tidak ada yang berubah) |

## 6. Siap untuk episode nyata?
**Ya, untuk Studio:** jalur, dokumen, dan CLI konsisten; regresi bersih. Episode nyata pertama bisa dimulai dengan `python3 production/tools/wh.py new <slug> "<judul>"` lalu QG0 oleh Nanda.

Dua catatan sebelum menyambung ke HQ (tidak memblokir produksi di Studio):
1. Validator HQ yang dipakai uji hanya ada di branch HQ, belum di `main`. Merge branch HQ dulu sebelum menjadikan `export-hq` bagian rutinitas.
2. `registry/studios/wh.json` sebaiknya diperbarui (keputusan Nanda): tambah nama GitHub `orca-gtb/world-history` dan path `production/episodes`. Belum diubah karena di luar scope 3.1.

Batasan yang tetap berlaku: tanpa ElevenLabs, generator visual, ASR, atau publish otomatis; `transcript_check` manual; cek kata terlarang di narasi tetap manual.
