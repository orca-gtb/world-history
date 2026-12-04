# B2-02 — Identifikasi Varian Historis T-34/76 (K1 tetap HOLD)

Status: riset. Tidak ada aset yang diubah. Label sumber: **M** dokumen primer, **I** laporan intelijen sezaman, **P** foto arsip/museum, **S** sekunder, **F** estimasi foto, **D** turunan hitung, **H** hipotesis.

## 1. Temuan utama (jawaban langsung untuk K1)

1. **Aset target `t34_43` tidak bisa diidentifikasi ke satu varian produksi.** `assets.json` memberi nama "T-34 mod. 1943" dengan `references: []`. Kode v2 (`Vehicles2.tsx` L76–97) tidak diturunkan dari foto atau gambar pabrik mana pun. Jadi tidak ada "varian asli" yang bisa dibaca dari aset itu sendiri. Yang ada hanya ciri yang digambar.
2. **"Model 1943" bukan nama resmi Soviet.** Turret heksagonal secara resmi disebut **obr. 1942** (S, en.wiki T-34 variants). "Model 1943" adalah konvensi Barat. Jerman memberi kode T-34/76D, E (dengan kubah), F (turret bulat Uralmash/Chelyabinsk) (S, en.wiki). Kode Jerman ini juga bukan nama Soviet.
3. **Konfigurasi kubah dari dokumen primer:** kubah komandan dipasang **menggantikan palka komandan** pada turret dua-palka yang sudah ada (M, Perintah NKTP #338ss, 9 Jun 1943, melaksanakan dekret GKO #3531ss, 7 Jun 1943; transkripsi Tank Archives). Konsekuensinya:
   - turret dengan kubah = **1 palka bulat (pemuat) + kubah**;
   - **2 palka bulat + kubah tidak sesuai dokumen** (itu yang digambar v1);
   - v2 menggambar kubah + dua garis vertikal yang ambigu (bisa dibaca palka terbuka).
4. **Kubah bergantung tanggal adegan.** Jadwal pada perintah #338ss (rencana, bukan realisasi):

| Pabrik | Juni 1943 | Juli 1943 | Agustus 1943 | Wajib semua tank berkubah |
|---|---|---|---|---|
| #183 (Nizhny Tagil) | 60 | 350 | semua | mulai 1 Agu 1943 |
| Kirov (Chelyabinsk, ChTZ) | 30 | 60 | n/a | n/a |
| Uralmash (Sverdlovsk) | 10 | 20 | n/a | n/a |
| #112 (Krasnoye Sormovo, Gorky) | – | 70 | 150 | mulai 1 Sep 1943 |
| #174 (Omsk) | – | 30 | 60 | n/a |

   Pasokan periskop MK-4 menurut perintah yang sama: 150 (Jul), 700 (Agu), 1.500 (Sep), 2.000 (Okt), 4.000/bulan sejak Nov 1943. Tank boleh dikirim berkubah tanpa MK-4 sampai alat tersedia.
   **Ini angka rencana. Jumlah realisasi produksi: n/a.**
5. **Laporan lapangan Des 1943** (M, transkripsi Tank Archives "T-34 improvements 1943"): celah pengamatan kubah terlalu tinggi, palka dua-daun berat, kubah tembus oleh pesawat. Artinya kubah memang sudah ada di unit tempur akhir 1943.
6. **ru.wiki** (S, menyitir Vasilyeva dkk. 2005 hlm. 138–155): kubah silinder 1943 "tidak tersebar luas". Ini **bertentangan sebagian** dengan perintah #338ss (#183 wajib semua mulai Agu 1943). Bobot ke dokumen primer untuk *niat produksi*. Realisasi tetap n/a, jadi pernyataan ru.wiki tidak dibuang. Lihat B2-03 §3.

## 2. Matriks turret obr. 1942 (heksagonal) per pabrik

| Tipe turret | Ciri samping (relevan untuk siluet) | Pabrik | Periode | Sumber | Keyakinan |
|---|---|---|---|---|---|
| Cor heksagonal "hard-edge" | tepi atas tajam, sisi lurus | #183 (atribusi umum) | dari 1942 | S en.wiki (nama sub-tipe), atribusi pabrik **belum bersumber** | Rendah untuk atribusi pabrik |
| Cor heksagonal "soft-edge" | tepi atas membulat | n/a | n/a | S en.wiki (nama saja) | Rendah |
| "Laminate" | n/a | n/a | n/a | S en.wiki (nama saja) | Rendah |
| Cetak/tempa UZTM (Uralmash) | tepi atas membulat; 2.050 atau 2.062 dibuat | Uralmash, dipasang juga di Chelyabinsk | dari 1942 | S ru.wiki menyitir Vasilyeva 2005 hlm. 118–119; en.wiki (T-34/76F) | Sedang |
| Turret lama (sempit, non-heksagonal) | profil lebih pendek | #112 bertahan lebih lama | 1942–1943? tanggal n/a | S en.wiki ("long after the others") | Rendah–sedang |

Yang sama untuk semua: turret ring 1.425 mm (S, en.wiki), meriam F-34 41,5 kal (S, ru.wiki), dua palka bulat di atap (S, en.wiki "Mickey Mouse").

**Catatan K2 (pabrik):** perbedaan pabrik juga ada di hull (ru.wiki: "perbedaan hull antarpabrik"), roda, dan tangki luar (Kirov dinilai paling baik oleh laporan lapangan 1943, M). Tanpa memilih pabrik, aset hanya bisa "generik obr. 1942 tipe #183". Itu label yang jujur.

## 3. Bukti foto yang sudah diukur

| Foto | Lisensi | Yang terlihat | Pemakaian |
|---|---|---|---|
| p1: "A T-34 Model 1942 monument in Berlin" (Tiergarten, 2007) | CC BY 2.0 | turret heksagonal, **tanpa kubah terlihat** (ada palka bulat), roda jalan cakram bertapak karet, idler jari-jari di depan | ukur posisi roda/turret (F). Status monumen: modifikasi pascaperang **mungkin** (n/a) |
| parola: "T-34 m1943" (Museum Tank Parola, 2008) | CC BY-SA 3.0 | 3/4 depan; turret heksagonal **dengan kubah**; idler depan, sproket belakang | hanya pengecekan konfigurasi. **Ada marka hakaristi Finlandia → tidak boleh dipakai di video**, hanya untuk ukur |

Foto Bundesarchiv (Bild 169-00xx, Jun 1942; 101I-277-0836-04, Jan 1944) gagal diunduh (rate limit Wikimedia). Masih jadi target.

## 4. Matriks tanggal adegan → konfigurasi yang bisa dipertahankan

| Tanggal adegan | Turret | Kubah | T-34-85 di lapangan? | Catatan |
|---|---|---|---|---|
| Sebelum pertengahan 1942 | lama (pra-heksagonal) | tidak | tidak | turret heksagonal mulai Mei 1942 (S en.wiki) / "1942" (S ru.wiki) |
| Stalingrad (Nov 1942–Feb 1943) | heksagonal atau lama | **tidak** | tidak | kubah belum ada (dekret Jun 1943) |
| Kursk (Jul 1943) | heksagonal | **jarang** | tidak | jadwal kubah baru mulai Jun–Jul 1943 dan berlaku untuk produksi baru, bukan tank di unit |
| Akhir 1943 (Dnieper) | heksagonal | bercampur | tidak | laporan lapangan Des 1943 sudah mengeluhkan kubah |
| Bagration (Jun 1944) | heksagonal | bercampur | **ya, sebagian** | T-34-85 diproduksi dari Feb–Mar 1944 (S en.wiki, Zavod 112) |

## 5. Kriteria keputusan K1 (untuk Nanda)

K1 tidak diputuskan di sini. Usulan aturan keputusan:

| Jika adegan… | Konfigurasi | Label aset |
|---|---|---|
| sebelum Jun 1943 | **tanpa kubah**, 2 palka bulat | `t34_obr42_hex_2hatch` |
| Jul 1943–Des 1943 | default tanpa kubah; kubah hanya kalau adegan butuh | sama, + opsi |
| 1944 | dua-duanya sah | `t34_obr42_hex_cupola` (1 palka + kubah) |
| apa pun | **dilarang**: 2 palka bulat + kubah | — |

Rekomendasi teknis: satu spec dengan parameter `roof: "2hatch" | "hatch+cupola"` (bukan dua model terpisah). Default `"2hatch"`, karena sah untuk seluruh periode Mei 1942–1944.

## 6. Yang masih belum pasti (jujur)

- Realisasi jumlah tank berkubah per bulan: n/a.
- Sisi kubah di atap turret (kiri/kanan): kubah menggantikan palka komandan. Posisi duduk komandan (kiri meriam) belum ada sumbernya di register. Jadi "kubah di sisi kiri" masih **H**. Wajib dicek ke foto atas sebelum implementasi.
- Atribusi "hard-edge = #183": belum bersumber.
- Tanggal #112 berhenti memakai turret lama: n/a.
