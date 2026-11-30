# Phase 2 (PARSIAL) — Voice Identity Bible: bukti akustik, belum identitas penuh

**Peringatan utama.** Phase 2 meminta karakter komunikasi: aksen, cara memberi perintah, respons bahaya, beda prajurit–komandan. Itu semua bergantung pada ISI ucapan, yang belum bisa kutranskripsi (lihat Phase 1). Dokumen ini hanya memuat **apa yang terukur dari sinyal**, dipisah tegas dari interpretasi dan dari yang tidak diketahui. Belum ada identitas suara yang boleh dipakai untuk produksi.

## A. FAKTA (terukur; persentil 10 / median / 90 pada segmen heuristik `ucapan`)
| Sumber | n (ucapan) | Durasi dtk | F0 median Hz | Rentang nada (semiton) | Suku kata/dtk (proksi) | RMS dBFS | Dinamika dB | bw99 Hz | Korelasi L/R |
|---|---|---|---|---|---|---|---|---|---|
| Wehrmacht | 28 | 0.6 / 1.7 / 3.6 | 136.1 / 213.5 / 278.7 | 6.0 / 9.4 / 14.2 | 1.7 / 3.5 / 5.0 | -24.6 / -20.2 / -15.5 | 18.7 / 28.9 / 41.9 | 2551.6 / 3426.5 / 6055.3 | 0.559 |
| Ostheer | 29 | 0.8 / 1.3 / 3.5 | 141.5 / 171.1 / 214.4 | 3.5 / 6.4 / 13.6 | 2.0 / 3.3 / 4.8 | -29.1 / -22.6 / -19.5 | 18.5 / 26.0 / 36.7 | 3151.6 / 3594.0 / 5945.4 | 0.807 |
| US Army | 22 | 0.6 / 1.3 / 8.5 | 149.6 / 237.2 / 320.0 | 6.4 / 11.8 / 17.2 | 1.5 / 2.8 / 3.8 | -29.4 / -24.6 / -19.2 | 18.6 / 27.3 / 36.6 | 2725.0 / 3118.0 / 5665.4 | 0.952 |
| Soviet Red Army | 28 | 0.8 / 1.8 / 2.8 | 148.5 / 181.9 / 278.8 | 3.6 / 6.7 / 10.9 | 1.7 / 2.9 / 4.3 | -37.5 / -29.4 / -23.5 | 20.6 / 26.9 / 34.6 | 2035.4 / 2608.5 / 5636.4 | 0.612 |
| Active Skill (lintas faksi) | 12 | 1.8 / 3.0 / 4.8 | 157.0 / 236.2 / 316.6 | 4.3 / 9.8 / 21.1 | 1.8 / 2.7 / 3.7 | -21.0 / -15.3 / -12.4 | 16.6 / 21.7 / 28.1 | 2860.1 / 3428.0 / 4854.7 | 0.667 |

Pembacaan terbatas dari tabel (fakta, bukan penilaian suara):
- **Level rata-rata tiap file berbeda** (Soviet median −29,4 dBFS vs Wehrmacht −20,2 dBFS). Ini dominan akibat *mastering sumber/unggahan YouTube*, bukan sifat suara; jangan dipakai sebagai karakter.
- **Pita frekuensi (bw99):** median Soviet 2,6 kHz, paling sempit; Ostheer 3,6 kHz; Wehrmacht 3,4 kHz; US 3,1 kHz. Konsisten dengan penyaringan/pemrosesan berbeda pada sumber Soviet. Penyebab sebenarnya (efek radio, kompresi MP3 sumber, atau suara itu sendiri) **tidak diketahui**.
- **Laju bicara (proksi suku kata/dtk):** Wehrmacht 3,5, Ostheer 3,3, Soviet 2,9, US 2,8. Selisih antar-faksi kecil dibanding sebaran (p10–p90 ±1,5/dtk); belum kuat sebagai pembeda.
- **Rentang nada:** US paling lebar (median 11,8 semiton), Ostheer paling sempit (6,4). Kecenderungan yang konsisten dengan US lebih ekspresif dan Ostheer lebih datar, tetapi n kecil (22–29 segmen) dan tiap segmen bisa memuat suara pemeran berbeda.
- **Stereo:** korelasi L/R rendah pada Wehrmacht (0,56) dan Soviet (0,61) menunjukkan paduan stereo/reverb yang lebih lebar; US hampir mono (0,95). Apakah ini sifat rekaman atau penyuntingan sumber: tidak diketahui.

## B. KEBERATAN METODE (kenapa angka di atas jangan dibaca terlalu jauh)
1. Jenis segmen (`ucapan`/`non-ucapan?`) adalah heuristik akustik; sebagian ucapan sangat pendek (1–2 suku kata) bisa salah ditandai.
2. F0 divalidasi pada sinyal sintetis (rasio 1,00×), tetapi pada ucapan alami tetap bisa meleset (teriakan, suara serak, efek). Suara original kita sendiri terukur 213–291 Hz median, jadi angka F0 hanya layak dibandingkan antar-sumber dengan metode yang sama, bukan ditafsirkan sebagai jenis kelamin atau umur penutur.
3. Satu file memuat banyak pemeran dan unit; statistik per file mencampur mereka.
4. Tiap sumber di-mastering sendiri-sendiri (level, filter), jadi perbedaan level/pita tidak bisa dihubungkan ke karakter faksi.

## C. TIDAK DIKETAHUI (menunggu transkrip)
Bahasa tiap faksi dan apakah Wehrmacht dan Ostheer berbicara bahasa/aksen yang sama; kalimat dan fungsinya; siapa penuturnya (unit); cara perintah dan respons bahaya; perbedaan prajurit–komandan; dan **apa yang sebenarnya membedakan Wehrmacht dari Ostheer**. Kedua kelompok TIDAK kugabung dan TIDAK kubedakan; keputusan menunggu data.

## D. INTERPRETASI / HIPOTESIS (bukan dari audio; konteks sejarah dan desain, harus diuji dengan transkrip)
- *Ostheer* secara historis menunjuk Heer di Front Timur, sedangkan *Wehrmacht* istilah angkatan bersenjata. Jika game memakainya sebagai dua faksi bermain berbeda, pembedanya mungkin **konteks, peran, atau era**, bukan aksen. Jangan menciptakan "dua aksen Jerman" tanpa bukti dari referensi.
- Identitas yang layak dibangun dari **fungsi komunikasi dan register** (ringkas/formal vs lugas, tertekan vs terkendali), bukan stereotip kebangsaan.
- Untuk dokumenter, suara tidak perlu meniru game; yang dipelajari adalah *struktur* (kategori line, kepadatan, jeda), bukan kalimat atau pemeran.

## E. REKOMENDASI (lebih baik dari asumsi awal)
1. **Jangan menyamakan jumlah faksi dengan jumlah profil suara sebelum transkrip.** Mulai dari fungsi (konfirmasi, gerak, tempur, tertekan, komando) per peran, lalu petakan ke faksi.
2. **Transkrip dulu, bukan produksi.** Tanpa transkrip, setiap voice line baru adalah tebakan; kredit ElevenLabs tidak boleh dipakai.
3. Simpan transkrip verbatim dan klip referensi **di luar git** (sudah di-gitignore); yang masuk repo hanya metadata dan label fungsi/parafrase.
4. Audio rekonstruksi AI harus dilabel sebagai rekonstruksi, bukan rekaman sejarah.
