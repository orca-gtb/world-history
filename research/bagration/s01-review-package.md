# S01 "Bagration Short" · Paket review untuk Nanda
Disusun 3 Des 2026 oleh Claude. **Tidak ada publikasi. Keputusan akhir milik Nanda.**
Aturan baca: semua angka di bawah diukur/diperiksa dari berkas, bukan ditebak. Yang tidak bisa kuperiksa kutulis `n/a` atau "belum diverifikasi".

## 1. Status aktual
| Item | Nilai | Sumber |
|---|---|---|
| ID HQ | `bagration-shorts-s1`, tahap S5, QG0 pass, **belum tayang** | HQ registry |
| Video | `out/shorts/s01.mp4`, 51,42 dtk, 1080x1920 | ffprobe |
| Loudness | −14,6 LUFS, LRA 2,7, peak −1,4 dBFS | ebur128 |
| Judul kerja | "300,000 Men Vanished in 14 Days (Operation Bagration)" | `shorts/s01.json` |
| Metadata unggah (deskripsi, tag, komentar sematan) | **belum ada untuk S01** | n/a |
| Visual | siluet Diorama digambar kode, tanpa foto, tanpa still AI, label ILLUSTRATIVE | `ShortComp.tsx` |
| VO | ElevenLabs Liam Dale, dipakai ulang dari Part 1: **0 kredit baru** | `bagration-part1-vo.json` |
| SFX | 3 klip ElevenLabs (17 kredit tiap klip, sudah terpakai 26 Nov) + Mixkit | `assets-src/sfx/SOURCES.md` |

## 2. Cek klaim sejarah
Kolom status: V = terverifikasi dari sumber yang kubaca, C = didukung sumber sekunder (Wikipedia mengutip Glantz/House/Frieser/Citino, bukunya belum kubuka), ! = masalah.

| # | Klaim di video | Status | Dasar / catatan |
|---|---|---|---|
| 1 | 25 divisi dan ±300.000 orang hilang 22 Jun–4 Jul 1944 | C | Wikipedia (Glantz & House 1995 hlm. 209): "lost 25 divisions and 300,000 men". Ini **estimasi satu sumber**, bukan angka final. Kata "some" di naskah sudah pas. Kartu hook "−300,000 MEN LOST IN TWO WEEKS" tanpa kata "estimated". Usul: tambah "~" atau "EST." |
| 2 | 22 Juni 1944 tepat 3 tahun setelah Barbarossa | V | tanggal baku (22 Jun 1941) |
| 3 | "Historians call it possibly the greatest defeat the German army ever suffered" | C | Wikipedia: "possibly the Wehrmacht's greatest defeat". Atribusi kabur ("historians"). Aman bila deskripsi menyebut sumbernya |
| 4 | Operasi dinamai Pyotr Bagration, jenderal Rusia gugur melawan Napoleon 1812 | C | Bagration gugur karena luka di Borodino 1812. Ringan, bisa dicek cepat di sumber lain. Aku belum buka sumber kedua |
| 5 | Soviet "well over a million and a half men" | C | Wikipedia (Frieser 2007): 1.670.300 personel awal. **Tetapi** angka itu "combat and support personnel" (Citino) |
| 6 | "Fewer than half a million German combat troops" | C | Frieser: 486.493 personel tempur awal (Citino 486.000). Total termasuk dukungan ≈849.000 |
| 7 | "Thousands of tanks" | C | 3.841 tank + 1.977 assault gun = 5.818 |
| 8 | "Nearly eight thousand aircraft" | C | 7.799 pesawat Soviet |
| 9 | "Only a few hundred tanks" (Jerman) | C | 495 tank dan assault gun operasional (118 tank + 452 assault gun di infobox Frieser; angka kedua sumber beda sedikit) |

### Masalah utama (rekomendasi perbaiki sebelum tayang)
**P1. Perbandingan kartu bars tidak apel-ke-apel.** Soviet 1.670.300 = tempur + dukungan. Jerman 486.000 = **hanya tempur**. Jerman total = ±849.000. Bandingkan setara:
| Dasar | Soviet | Jerman | Rasio |
|---|---|---|---|
| Yang tampil di video (campur) | 1,67 jt (tempur+dukungan) | 0,486 jt (tempur saja) | ±3,4 : 1 |
| Total vs total | 1,67 jt | ±0,849 jt | ±2,0 : 1 |
Narasi menyebut "German **combat** troops", jadi kalimatnya sendiri benar. Tetapi kartu bars menaruh "SOVIET UNION 1,500,000+" di atas "GERMANY <500,000" tanpa label "combat". Penonton membaca rasio 3:1 untuk kedua pihak. Itu yang bisa dikritik sebagai menyesatkan. Perbaikan paling murah: ubah subjudul kartu menjadi `COMBAT & SUPPORT vs COMBAT TROOPS ONLY` atau samakan dasar (hanya tempur Soviet butuh sumber lain: n/a). Aku **belum** punya angka tempur-saja Soviet, jadi tidak kutebak.
**P2. Label bars.** Kode: `1.500.000*animasi+` dan `<500.000*animasi`; label akhir "1,500,000+" dan "< 500,000". Ini pembulatan konservatif (sumber 1,67 jt dan 486 rb), jadi tidak salah, tetapi bukan angka sumber. Frame yang kulihat sebelumnya menampilkan "< 499,886" saat animasi berjalan, bukan angka akhir. Kemungkinan besar itu artefak animasi (kode memberi angka akhir 500.000 setelah ±0,9 dtk; belum kuverifikasi lewat frame akhir), tetapi kalau penonton menjeda video ia melihat angka palsu presisi. Usul: tahan hitung-naik berhenti lebih awal atau tampilkan hanya angka bulat dari awal.
**P3. Proporsi bar.** Lebar bar Jerman = 1/3 Soviet (setara 500k:1,5jt). Proporsi sumber = 486k:1,67 jt = 0,29. Selisih kecil, tidak kritis.
**P4. Pelabelan estimasi.** Kartu bars bertuliskan "ESTIMATES" (bagus). Kartu hook tidak.
**P5. Aturan "tanpa kata confirmed/not proven di dalam video"**: naskah dan kartu lolos (tidak ada kata itu). Caveat 300.000 sebagai estimasi masuk ke deskripsi / komentar sematan.

## 3. Cek narasi dan alur
| Aspek | Temuan |
|---|---|
| Hook | Angka 300.000 di detik 0, konteks jelas (JUNE 1944). Kuat |
| Janji vs isi | "This is how the trap was set" lalu isi = nama operasi + perbandingan kekuatan + CTA. Jebakan (penyelubungan) tidak dijelaskan. Short ini berfungsi sebagai pengantar Part 1, **bukan** cerita lengkap. Risiko retensi turun di detik 20–35 |
| Tesis sendiri | Tesis implisit: kemenangan ditentukan oleh kekuatan yang tak seimbang, bukan kecerdikan. Itu justru lemah karena P1 |
| Akhir | End card "THE FULL STORY IS ON THE CHANNEL" menahan, tapi tidak ada twist |
| Risiko inauthentic content | Rendah: visual dan naskah spesifik, bukan templat massal. Tetap satu catatan: format siluet sama dengan Short lain dalam seri |

## 4. VO, subtitle, visual, audio
| Cek | Hasil | Yang perlu Nanda |
|---|---|---|
| VO | Dipotong dari VO Part 1 per kalimat, 0 kredit baru | **Dengarkan sendiri**: aku tidak bisa mendengar. Cek sambungan antarkalimat, jeda, pelafalan "Pyotr Bagration", "Vitebsk" tidak ada di S01 |
| Subtitle | Waktu kata diperkirakan (±0,15 dtk), bukan forced alignment | Tonton sinkron di ponsel |
| Safe area | Aturan 1080x1920 dipakai di komponen (kartu di atas 230–250 px, kanan 130–190 px kosong) | Lihat di app YouTube Shorts: UI tombol kanan tidak menutup teks |
| Visual | Siluet gaya, label ILLUSTRATIVE, tanpa simbol Nazi, tanpa wajah | Cek siluet helm di "Facing them" dan end card (belum dinilai mata manusia) |
| Loudness | −14,6 LUFS (target Shorts −14), peak −1,4 dBFS | OK |

## 5. Hak pakai aset
| Aset | Sumber | Status hak |
|---|---|---|
| VO | ElevenLabs Creator (komersial) | Langganan Creator aktif, 0 kredit baru |
| 3 SFX | ElevenLabs SFX | Dibuat di akun Creator, sudah dibayar |
| SFX/musik lain | **Mixkit** (judul di `assets-src/sfx/SOURCES.md`) | **Teks lisensi belum terbaca.** Aku coba ambil `mixkit.co/license/`: teks lisensi ada di modal dinamis dan tidak ikut terambil. **Blocker sampai Nanda membaca "Sound Effects Free License" dan "Stock Music Free License"** (monetisasi, YouTube, atribusi). Aset yang sama sudah dipakai di Part 1 yang tayang, jadi risiko sama bukan baru |
| Visual | digambar kode sendiri | Tidak ada pihak ketiga |
| Footage / foto / still AI | tidak ada | n/a |

## 6. Pengungkapan
| Item | Catatan |
|---|---|
| Suara sintetis | VO ElevenLabs = konten sintetis realistis? Keputusan toggle "altered/synthetic content" di Studio ada di Nanda. Wording AI di `part1-youtube-metadata.md` bisa dipakai ulang |
| Deskripsi S01 | Belum ada. Perlu: sumber (Glantz & House 1995; Frieser 2007; Citino 2017), catatan estimasi 300.000, catatan perbandingan combat vs total |

## 7. Rekomendasi
**Belum layak tayang apa adanya. Layak tayang setelah 3 perbaikan kecil.** Ini rekomendasi, bukan keputusan.
| # | Perbaikan | Ukuran | Biaya |
|---|---|---|---|
| F1 | Samakan atau labeli dasar kartu bars (combat+support vs combat only) | wajib | 0 kredit, render ulang |
| F2 | Tambah "~"/"EST." di kartu hook 300.000 | wajib kecil | 0 kredit |
| F3 | Tulis deskripsi + komentar sematan S01 dengan sumber dan caveat | wajib | 0 kredit |
| F4 | Baca lisensi Mixkit (SFX + musik) | wajib, oleh Nanda | 0 |
| F5 | Dengar dan tonton sendiri (VO, subtitle, safe area) | wajib, oleh Nanda | 0 |
| F6 | Tutup celah janji "how the trap was set" (opsional): ubah janji atau tambah satu kalimat tentang dua penjepit | opsional | VO baru = kredit |

## 8. Checklist keputusan Nanda
- [ ] Sudah dengar VO penuh
- [ ] Sudah tonton di ponsel (safe area, subtitle)
- [ ] Sudah baca lisensi Mixkit SFX dan musik
- [ ] Putuskan: perbaiki F1–F3 dulu / tayang apa adanya / tunda
- [ ] Putuskan toggle konten sintetis
- [ ] Putuskan jadwal tayang (hanya Nanda; tanpa publish otomatis)
