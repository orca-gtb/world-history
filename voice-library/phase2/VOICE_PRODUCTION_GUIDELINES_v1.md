# VOICE PRODUCTION GUIDELINES v1

World History · cara menerjemahkan Voice Reference Library v1 menjadi arahan voice acting **original**.

Dokumen ini adalah panduan kerja, bukan Voice Identity Bible. Semua angka berasal dari `VOICE_REFERENCE_LIBRARY_v1.md` dan `VOICE_SAMPLE_INDEX.csv`. Label bukti mengikuti library: HUMAN-VERIFIED, AUDIO-MEASURED, TRANSCRIPT, VISUAL, INFERENCE.

## 1. Aturan keras

1. **Naskah selalu original.** Tidak ada kalimat dari game yang dipakai, diterjemahkan ulang, atau diparafrasa dekat. Isi ucapan ditulis dari sumber sejarah (memoar, laporan, manual lapangan, transkrip radio yang terdokumentasi) dan dicatat di source ledger seperti fakta lain.
2. **Tidak ada kloning atau replikasi suara.** Audio game tidak boleh diunggah ke ElevenLabs atau alat lain sebagai input voice clone, voice remix, atau speech-to-speech. Library dipakai untuk *mendengar arah*, bukan sebagai bahan suara.
3. **Game bukan sumber keaslian historis.** Voice line game adalah desain hiburan. Kosakata, prosedur, dan cara bicara militer yang ditampilkan sebagai "historis" harus berasal dari sumber sejarah, bukan dari library ini.
4. **Framing sesuai aturan channel.** Tokoh Nazi kritis/netral, tanpa simbol, tidak terdengar mengagumkan. Tidak ada aksen karikatur untuk faksi mana pun.
5. **Transparansi AI.** Suara buatan AI diungkapkan sesuai kebijakan YouTube (altered/synthetic content) dan aturan channel.
6. **Narator tetap terpisah.** Narasi utama memakai suara narator yang sudah ditetapkan (ElevenLabs, British). Panduan ini untuk suara karakter/prajurit, bukan narator.

## 2. Cara membaca library

| yang ada di library | artinya | yang TIDAK boleh disimpulkan |
|---|---|---|
| F0 median & p10–p90 (AUDIO-MEASURED) | tinggi-rendah nada **pada sampel itu** | jenis kelamin, usia, register kebiasaan pembicara |
| gerak nada dalam semiton (AUDIO-MEASURED) | seberapa naik-turun nadanya dalam satu ucapan | emosi |
| proksi laju suku kata (AUDIO-MEASURED) | cepat/lambatnya ucapan, perkiraan | artikulasi, kejelasan |
| level relatif terhadap median video (AUDIO-MEASURED) | lebih keras/pelan dibanding ucapan lain di video yang sama | energi yang dirasakan; perbandingan antar video |
| fungsi komunikasi (INFERENCE dari caption) | perintah, konfirmasi, tempur, dll. | gaya penyampaian yang benar-benar terdengar |
| kelompok sumber (VISUAL) | video asal | faksi terkonfirmasi, identitas satu "suara faksi" |
| keandalan ukur TINGGI/SEDANG/RENDAH | seberapa bersih angka sampel itu | — (RENDAH = jangan pakai angkanya) |

Kata *rendah/menengah/tinggi*, *sempit/sedang/lebar*, *lambat/sedang/cepat* di library bersifat **relatif terhadap sampel library**, bukan nilai absolut.

## 3. Dari referensi ke arahan: alur kerja

1. **Tentukan baris dari sumber sejarah**: siapa (peran historis), dalam situasi apa, bahasa apa. Tulis naskah original.
2. **Tentukan fungsi komunikasi** baris itu (perintah, konfirmasi, laporan pengamatan, seruan tempur, berlindung).
3. **Ambil 1–3 sampel library** dengan fungsi serupa dan keandalan TINGGI/SEDANG sebagai acuan dengar. Dengarkan untuk *pola penyampaian*, bukan untuk meniru suara.
4. **Isi voice brief** (bagian 5) dengan target relatif: nada, gerak nada, laju, level, durasi.
5. **Produksi** (setelah disetujui; belum dimulai di Phase 2): desain suara dari deskripsi teks, satu take per generate.
6. **Uji dengar A/B** terhadap acuan untuk *kategori penyampaian*, bukan kemiripan suara (bagian 7).

## 4. Arketipe penyampaian (hipotesis awal, untuk diuji)

Diturunkan dari pola yang **terukur** di Phase 1B dan library. Tidak satu pun sudah diverifikasi telinga; gunakan sebagai titik awal arahan, lalu koreksi di sesi dengar.

| arketipe | dasar data | arahan awal | acuan dengar (TINGGI/SEDANG) |
|---|---|---|---|
| **Perintah / seruan tempur** | Phase 1B: F0 median baris perintah/tempur 237 Hz vs konfirmasi/siap 179 Hz (Cliff δ +0,41); durasi sedikit lebih panjang | ucapan pendek 1–3 dtk; nada dinaikkan **relatif terhadap nada dasar karakter itu sendiri**; laju sedang–cepat; tekanan di kata kerja/sasaran; jangan sampai clipping | HR-020, HR-009, HR-033, HR-021 |
| **Konfirmasi / siap** | kelompok ACK/PREP: nada lebih rendah, gerak nada tidak berbeda bermakna | nada dekat nada dasar; datar-tenang; laju stabil; kalimat utuh pendek | HR-027, HR-022, HR-032, HR-017 |
| **Laporan pengamatan / sasaran** | data tipis (sedikit sampel andal) | jelas dan informatif; laju sedang; tanpa dramatisasi | HR-001 |
| **Berlindung / ditembaki** | hanya 3 baris di seluruh data; 1 sampel tercampur (HR-034) | **tidak ada acuan memadai**; rancang dari sumber + arahan sutradara | — |
| **Korban, isi ulang, mundur, radio, laporan korban** | tidak ada di data sama sekali | **tidak ada acuan**; jangan diturunkan dari library | — |

Catatan: video sumber adalah ucapan saat kartu dipilih, bukan percakapan pertempuran. Situasi dokumenter (laporan, perintah di parit, radio artileri) butuh desain original yang tidak tercakup di sini.

## 5. Template voice brief

```
ID baris           : WH-<episode>-<nomor>
Naskah (original)  : <kalimat, bahasa asli>      Sumber historis: <ledger id>
Bahasa             : <EN / DE / RU / ...>         Subtitle: <ya/tidak>
Peran historis     : <dari sumber, bukan dari kartu game>
Fungsi komunikasi  : <perintah / konfirmasi / laporan / seruan / berlindung>
Acuan dengar       : <HR-xxx, HR-yyy> (pola penyampaian saja)
Nada               : <rendah / menengah / tinggi> relatif terhadap karakter lain di episode
Gerak nada         : <sempit / sedang / lebar>
Laju               : <lambat / sedang / cepat>
Level / energi     : <tenang / tegas / berseru>    (diputuskan sutradara; belum terukur perseptual)
Durasi target      : <dtk>
Perlakuan audio    : <kering / jarak / radio>      (efek di mixing, bukan di suara)
Larangan           : tidak meniru suara/aksen aktor game; tidak karikatur
```

## 6. Membedakan faksi dan bahasa

- Data tidak memberi dasar untuk "suara faksi". Wehrmacht vs Ostheer tidak berbeda bermakna di 5 metrik vokal (Phase 1). Perbedaan antar video tercampur mixing, bahasa, dan aktor.
- Bedakan karakter lewat **bahasa yang diucapkan, isi naskah dari sumber, peran historis, dan perlakuan audio**, bukan lewat aksen yang dibuat-buat.
- Kebijakan bahasa untuk channel berbahasa Inggris adalah keputusan Nanda:

| opsi | kelebihan | risiko |
|---|---|---|
| A. Bahasa asli + subtitle Inggris | terasa autentik; tidak perlu aksen | perlu verifikasi bahasa (penutur/rujukan); beban baca penonton |
| B. Bahasa Inggris netral untuk semua | mudah dipahami audiens US/UK | kehilangan nuansa; godaan aksen karikatur harus dicegah |
| C. Campuran: seruan pendek bahasa asli, dialog panjang Inggris | seimbang | butuh aturan konsisten per episode |

## 7. Uji dengar dan QA per baris

- **A/B kategori penyampaian**: dengarkan baris hasil dan acuan berurutan. Pertanyaannya "apakah fungsi dan intensitasnya setara?", bukan "apakah suaranya mirip?". Jika terdengar *mirip suara aktor game*, tolak dan desain ulang.
- **Cek teknis** (bisa diukur): durasi sesuai target; tanpa clipping; level mengikuti standar mix channel.
- **Cek historis**: kalimat ada sumbernya; istilah militer benar untuk periode/faksi.
- **Cek kebijakan**: tidak glorifikasi; disclosure AI siap.
- Catat hasil di log produksi: ID baris, acuan yang dipakai, take yang dipilih, alasan.

## 8. Yang belum bisa dipandu (butuh data lanjutan)

- Timbre/tekstur, aksen, emosi, dan kesan karakter: belum ada verifikasi telinga.
- Profil per kelompok: hanya Soviet yang punya ≥ 3 sampel andal; Ostheer hanya 1.
- Peran pembicara (prajurit/komandan/radio): tidak teridentifikasi; kartu potret bukan bukti komandan.

Panduan ini diperbarui setelah sesi dengar perseptual dan perluasan sampel (lihat `PHASE2_REPORT.md`).
