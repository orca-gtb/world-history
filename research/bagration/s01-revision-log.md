# S01 · Revisi 1 (3 Des 2026): daftar perubahan, pemeriksaan, checksum
Status: revisi siap diperiksa Nanda. **Belum diunggah. QG0/QG5 tidak disentuh. WH-001 tidak diubah.** F4 (lisensi Mixkit) dan F5 (dengar/tonton langsung) menunggu Nanda.

## 1. Daftar perubahan
| # | Item | Sebelum | Sesudah | Berkas |
|---|---|---|---|---|
| F1 | Kartu perbandingan personel | Dua batang, Soviet "1,500,000+" vs Jerman "< 500,000", rasio ±3:1, tanpa label dasar hitung. Angka naik-hitung, sempat tampil "< 499,886" di tengah animasi | **Tanpa batang**. Dua baris kategori: `SOVIET FORCES 1,500,000+ / COMBAT + SUPPORT PERSONNEL` dan `GERMAN ARMY GROUP CENTRE < 500,000 / COMBAT TROOPS ONLY`. Footer `DIFFERENT COUNTING BASES · NOT A DIRECT RATIO`. Angka tampil langsung (fade), tidak pernah berubah nilai | `ShortComp.tsx`, `shorts/s01.json` |
| F1 | Angka baru | n/a | **Tidak ada angka baru.** 849.000 (total Jerman) sengaja tidak dipasang: sumber primernya belum dibuka dan narasi (tidak bisa diubah tanpa VO) menyebut "combat troops" | n/a |
| F2 | Kartu hook | "−300,000" naik-hitung dari 0, sub "MEN LOST IN TWO WEEKS" | "**~300,000**" tampil langsung, sub "MEN LOST IN 2 WEEKS · ESTIMATE". Skala awal animasi dikecilkan agar teks tidak terpotong di tepi | sama |
| F6 | Janji "This is how the trap was set" | Diucapkan di VO setelah "Historians call it...", lalu isi tidak menjelaskan jebakan | **Kalimat dihapus dari audio dan caption** (potongan VO per kalimat, tanpa VO baru). Alur sekarang: hook, 22 Juni, tembakan, "Historians call it...", nama operasi, kekuatan, "Facing them". Tidak ada janji yang tak terpenuhi | `shorts/s01.json` (`items[3].sent`: [4,5] jadi [4]) |
| F6 | Kalimat pengganti | n/a | **Tidak dibuat.** Tanpa VO baru, satu-satunya kalimat pengganti adalah yang sudah ada di rekaman Part 1. Kandidat terdekat "It looks strong on the map. It is not." tidak kupakai: kata "It" tidak punya acuan jelas setelah kalimat "Historians call it...", dan itu memperkenalkan klaim baru. Kalau kamu mau kalimat pengganti, itu perlu VO baru (kredit) | n/a |
| Tata letak | Caption menimpa teks kartu | Saat kartu kategori tampil caption turun dari y=610 ke y=700 supaya tidak menimpa teks | `ShortComp.tsx` |
| Judul kerja | "300,000 Men Vanished in 14 Days (Operation Bagration)" | "Germany Lost ~300,000 Men in 2 Weeks (Operation Bagration, 1944)" | `shorts/s01.json` (`title`) |
| Durasi | 51,42 dtk | 49,10 dtk (kalimat dihapus; waktu kata dan kartu dihitung ulang oleh `build-short.py`) | timeline |
| Audio | 3 SFX ElevenLabs + Mixkit | Dimix ulang dengan skrip yang sama. Tidak ada klip baru | `mix_short.py` tidak diubah |

## 2. Pemeriksaan hasil render
| Cek | Hasil |
|---|---|
| Format | h264 + aac, 1080x1920, 30 fps, 49,10 dtk |
| Loudness | −14,6 LUFS, LRA 2,5, true peak −1,3 dBFS (sebelumnya −14,6 / 2,7 / −1,4) |
| Frame awal (0,1; 0,3; 1,0 dtk) | Hook "~300,000" + "ESTIMATE"; di 0,1 dtk belum tampil (fade), tidak ada angka sementara |
| Frame tengah (35,3; 38,0; 41,45; 41,9 dtk) | Baris Soviet 1,500,000+ muncul dengan fade; baris Jerman muncul dengan fade di ±41,4 dtk. **Nilai tidak berubah di tengah animasi** (tidak ada hitung-naik). Caption tidak menimpa teks |
| Frame akhir (44,5; 48,0; 49,0 dtk) | Kartu kategori hilang, end card "THE FULL STORY IS ON THE CHANNEL" |
| Kata terlarang di video ("confirmed", "credited", "not proven") | Tidak ada di caption/kartu |
| Selftest produksi | 64/64 lulus |
| Yang **tidak** bisa kuperiksa | Audio sungguhan (aku tidak bisa mendengar), sinkron caption nyata (estimasi ±0,15 dtk), tampilan di app Shorts. Itu F5 |

## 3. Checksum (SHA-256)
| Berkas | SHA-256 |
|---|---|
| `out/shorts/s01.mp4` (final, revisi 1) | `cd927eae752f9f52432f947155d389a98df3010f32419347237255dc4dbaa2e4` |
| `out/shorts/s01-audio.wav` | `9fd652434a6782cf2693be8d55b9412da9902f19bebed88ba3ab0e82fe1ae692` |
| `out/shorts/s01-muted.mp4` | `7c43c8cc4e99b92b13e6037e42afba3f6772c5c5cd528294ccfe35492d5d3ccc` |
| `out/shorts/s01.mp4` versi sebelum revisi (51,42 dtk, untuk perbandingan) | `41524771016dd231c2175a02e7f0366494e41b5ab923a96294eab8aa9c61f2a6` |

Cek di mesinmu: `sha256sum s01.mp4` harus sama dengan baris pertama. Folder `out/` di-gitignore, jadi video tidak ada di repo; checksum ini yang jadi bukti berkasnya sama.

## 4. Yang masih menunggu Nanda
| Item | Status |
|---|---|
| F4 baca lisensi Mixkit (SFX + musik) | menunggu |
| F5 dengar VO penuh, tonton di ponsel (caption, safe area, helmet siluet) | menunggu |
| Keputusan toggle konten sintetis, judul, jadwal tayang | menunggu |
| Unggah, QG5 | hanya Nanda |
