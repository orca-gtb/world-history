# Wehrmacht vs Ostheer: perbandingan awal berbasis transkrip Scribe (v2)

File lama `WEHRMACHT-vs-OSTHEER.md` (hanya akustik) tidak diubah. Berkas ini menambah bukti dari transkrip. Seluruh teks masih UNVERIFIED; angka di bawah menggambarkan hasil transkripsi otomatis, bukan fakta tentang rekaman asli. Tidak ada klaim tentang aksen: transkrip tidak membawa informasi aksen, dan label speaker Scribe bukan identitas.

## 1. Pola komunikasi dan pilihan kata

| ukuran | Wehrmacht | Ostheer |
|---|---|---|
| unit dialog | 36 | 39 |
| kalimat dialog (setelah pemisahan tanda baca) | 39 | 40 |
| kalimat unik | 37 | 36 |
| kosakata unik (token) | 86 | 89 |
| median kata/unit | 3 | 3 |
| median durasi unit (dtk) | 1.28 | 1.16 |
| unit memuat istilah kendaraan | 8% | 13% |
| unit memuat istilah senjata | 6% | 10% |
| unit memuat istilah jenis pasukan | 8% | 3% |
| unit berakhir tanda seru | 6% | 0% |
| unit memuat tanda tanya | 3% | 3% |

- Panjang unit (kata): Mann-Whitney p = 0.427. Durasi unit: p = 0.294 (tanpa koreksi; n kecil).
- **Tumpang tindih kalimat**: 1 kalimat persis sama muncul di kedua file (3% dari kalimat unik Wehrmacht, 3% dari Ostheer). Jaccard kalimat = 0.01.
- **Tumpang tindih kosakata**: 21 token bersama dari 154 (Jaccard 0.14); token hanya di Wehrmacht 65, hanya di Ostheer 68.

Kalimat identik (daftar ada di katalog lokal; di sini hanya jumlah per kalimat): 1x/2x

## 2. Karakter vokal (hanya segmen akustik yang 1:1 dengan satu unit dialog)

| metrik | n W | n O | median W / O | Cliff δ (W−O) | CI95 bootstrap selisih median | p (MW) | p Holm |
|---|---|---|---|---|---|---|---|
| F0 median (Hz) | 15 | 11 | 152.4 / 148.1 | +0.05 | [-23.0, 73.1] | 0.835 | 0.935 |
| rentang F0 (semiton) | 15 | 11 | 10.0 / 6.4 | +0.36 | [-6.1, 8.2] | 0.132 | 0.529 |
| laju suku kata (proksi) | 15 | 11 | 3.1 / 2.5 | +0.28 | [-0.5, 1.7] | 0.243 | 0.728 |
| RMS (dBFS) | 15 | 11 | -21.3 / -24.7 | +0.54 | [-0.3, 6.1] | 0.022 | 0.112 |
| bw99 (Hz) | 15 | 11 | 3416.0 / 3516.0 | -0.18 | [-1087.0, 291.0] | 0.467 | 0.935 |

Hasil: 0 dari 5 metrik signifikan setelah koreksi Holm (α=0,05). F0 hanya dipakai sebagai perbandingan relatif (validasi sintetis hanya membuktikan pelacak F0 akurat pada sinyal murni, bukan pada rekaman bermusik/efek).

## 3. Kesimpulan yang boleh ditarik

- Tidak ada perbedaan vokal yang konsisten secara statistik antara Wehrmacht dan Ostheer pada sampel ini. Jangan membangun identitas suara berbeda di atas metrik akustik ini.
- Isi ujaran hampir tidak tumpang tindih (1 kalimat identik, 3% dari set terkecil). Ini menunjukkan inventaris kalimat kedua file berbeda; itu BUKAN bukti gaya bicara atau aksen berbeda, karena tiap faksi memang punya daftar voice line sendiri. Perbedaan kosakata yang tampak sebagian besar nama kendaraan/unit dan masih perlu verifikasi ke audio.
- Metrik RMS (level) bisa tampak berbeda tanpa koreksi, tetapi level mencerminkan mastering/mix kompilasi, bukan karakter suara; tidak dipakai sebagai pembeda.
- Pembeda dari **fungsi dialog** (perintah, konfirmasi, laporan) belum diuji; butuh label fungsi yang dibuat manusia atas teks terverifikasi.
- **Aksen**: tidak ada bukti dari data ini; jangan diasumsikan berbeda.
- Tidak ada keputusan desain suara yang diambil dari berkas ini. Ini bukti awal untuk tinjauan Angie.
