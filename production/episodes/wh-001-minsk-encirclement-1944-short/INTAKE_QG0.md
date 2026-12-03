# wh-001 · Intake QG0, Revisi 1 (3 Des 2026)

Judul kerja: The Trap That Destroyed Germany's Army Group Centre · Format: Short · Slug: `minsk-encirclement-1944-short`

**Status: DRAF. QG0 belum disetujui dan tidak dijalankan.** Hanya Nanda yang menjalankan QG0.
**Hasil jujur revisi ini: rata-rata skor 6,0, di bawah ambang 7,0. Dengan skor ini QG0 akan GAGAL.** Skor sebelumnya (rata-rata tepat 7,0) dibatalkan karena terlalu longgar terhadap bukti.

## 1. Skor final usulan dan dasar penilaian

| Skor | Nilai | Rentang masuk akal | Dasar utama | Keterbatasan data |
|---|---|---|---|---|
| `audience_impact` | **5** | 4–6 | Permintaan topik ada di channel lain (bagian 3), tetapi belum terbukti di channel kita (bagian 4) | Belum ada Short Bagration di channel sendiri; geografi penonton kita hanya terlihat sebagian |
| `brand_fit` | **8** | 7–9 | WW2 Front Timur, lanjutan seri Bagration, riset dasar ada di repo | Penilaian kualitatif, bukan data. Kemungkinan tumpang tindih dengan Part 3 (long-form, ditahan) belum diperiksa |
| `search_potential` | **4** | 3–5 | Volume "operation bagration" besar tetapi turun 35% dan pasarnya bukan target (bagian 5); kata kunci khas Minsk <750 pencarian/bulan | Volume AS untuk "operation bagration" tidak tersedia (null); pasar EU tidak diukur; vidIQ hanya mengukur pencarian YouTube, padahal Shorts lebih banyak ditemukan lewat feed |
| `credit_cost` | **7** | 6–8 | Bagian ElevenLabs kecil (±2% kuota); bagian visual belum bisa dihargai dengan angka (bagian 6) | Biaya generator gambar Angie: n/a. Waktu kerja manual: n/a |
| **Rata-rata** | **6,0** | 5,0–7,0 | | Bahkan di batas atas rentang, ambang 7,0 hanya tercapai bila semua skor dinilai optimis sekaligus |

Konvensi `credit_cost`: 10 = paling hemat.

## 2. Tesis sebagai hipotesis editorial

Tesis dipertahankan sebagai **hipotesis**, bukan fakta final. Rumusan di `episode.json`:
> German command decisions (refused or reversed withdrawals, "fortified places" held at all costs) contributed to the 4th Army being caught east of Minsk, alongside Soviet armoured thrusts. How large the German share was compared with the Soviet one is an interpretation to be tested.

Rumusan lama ("as much by German orders as by Soviet tanks") dilepas karena itu klaim banding yang sulit dibuktikan. Kalau riset tidak mendukung, tesis dipersempit atau dibuang.

| ID | Klaim | Jenis | Status | Dasar awal (tersier, perlu sumber sekunder) | Yang dibutuhkan untuk verifikasi |
|---|---|---|---|---|---|
| H1 | Pada 25 Jun 1944 komandan 4th Army (Tippelskirch) meminta izin mundur; tidak diberi; ia lalu mengizinkan mundur ke Dnieper; Busch membatalkan | Fakta | **Belum diverifikasi** | Salinan Wikipedia "Operation Bagration" (kutip Citino 2017 hlm. 183–184) | Citino/Glantz/Zaloga dibuka langsung. Buku tidak bisa dibuka dari sini; perlu sumber yang bisa diakses |
| H2 | Kota-kota di Army Group Centre ditetapkan *Feste Plätze* atas perintah Hitler lewat OKH | Fakta | **Belum diverifikasi** | Wikipedia (kutip Adair 2004 hlm. 66–68; Citino 2017) | Idem. Juga: seberapa besar efeknya pada 4th Army belum dibuktikan |
| H3 | Izin mundur dari Minsk baru turun 2 Jul; 2nd Guards Tank Corps menembus Minsk dini hari 3 Jul | Fakta | **Belum diverifikasi** | Wikipedia "Minsk offensive" | Dua sumber sekunder untuk tanggal dan urutan |
| H4 | Sekitar 100.000 tentara Axis (4th dan 9th Army) terkepung di timur Minsk; sekitar 40.000 tewas | Fakta, angka perkiraan | **Belum diverifikasi**; angka antar sumber berbeda | Wikipedia "Minsk offensive" | Rentang dari minimal dua sumber, ditulis sebagai rentang |
| H5 | Cincin dikuasai oleh dua penjepit tank Soviet yang bertemu di belakang 4th Army | Fakta | **Belum diverifikasi**; formasi dan geometri penjepit belum dipastikan | Wikipedia menyebut 5th Guards Tank Army dari timur laut, 2nd Guards Tank Corps dari timur, 65th Army dari selatan | Peta/urutan tempur dari sumber sekunder |
| H6 | Keputusan komando Jerman ikut menentukan jebakan | **Interpretasi** | Pendapat analitis, belum diuji | Tidak ada | Minimal dua sumber sekunder yang menyatakan peran perintah bertahan; bila tidak ada, klaim dibuang |

Sumber yang dipakai sejauh ini hanya salinan Wikipedia lokal (`research/bobruisk/src/`, 22 Nov 2026, tidak di-commit) yang berstatus sumber tersier. Dipakai sebagai peta menuju sumber sekunder, bukan sebagai bukti. Fakta, interpretasi, dan klaim yang belum terkonfirmasi dipisahkan di tabel di atas; pemisahan resmi dengan status verified/corroborated/contested/unverified dilakukan di `claims.json` saat riset (setelah QG0).

## 3. Benchmark channel lain (BUKAN data World History)

Sumber: vidIQ `outliers`, 3 Des 2026. Alat ini mengembalikan video yang **sudah melampaui rata-rata channelnya**, jadi ini kasus terbaik, bukan hasil tipikal (bias penyintas). Tidak boleh dibaca sebagai perkiraan performa kita.

| Video (channel, subs) | Views | Skor breakout | Catatan |
|---|---|---|---|
| "Germany's Worst Defeat of WW2 Wasn't Stalingrad" (Mapping Wars, 3,5K) | 46,8K | 6x | Terbit 16 Nov. **Isi belum diperiksa**: judulnya tidak menyebut Bagration; asumsi bahwa ini soal Bagration berasal dari hasil pencarian vidIQ, belum diverifikasi |
| "325,000 German Troops Trapped in the Ruhr Pocket!" (Skipped Chapters, 9,8K) | 43K | 5,2x | Topik berbeda (Ruhr 1945): sinyal minat pada cerita kantong pengepungan, bukan pada Minsk |
| "The Battle of Moscow, Every Division on the Map" (The Plotting Room, 679) | 44,3K | 20x | Topik berbeda |

Yang bisa disimpulkan dengan jujur: ada minat penonton pada cerita pengepungan WW2 berformat Shorts di channel kecil. Yang tidak bisa disimpulkan: bahwa Minsk 1944 secara khusus, atau channel kita, akan mendapat angka serupa.

## 4. Data World History sendiri (YouTube Studio via vidIQ, 3 Des 2026)

| Ukuran | Nilai | Catatan |
|---|---|---|
| Short Bagration di channel | **n/a** (belum ada yang terbit) | Celah terbesar untuk `audience_impact` |
| Long-form Bagration P1 (`JT19os6DZ0M`, 25 Nov) | 68 views dalam 8 hari, rata-rata ditonton 17,1%, 1 like | Long-form, bukan Short; sampel sangat kecil |
| Short terbaru (31 Okt–21 Nov, n = 5) | 82 · 188 · 367 · 1.293 · 1.530 views; **median 367** | Umur video berbeda (12–33 hari); bukan Shorts Bagration |
| Short lama (Agu 2024) | satu Short Goebbels 23.040 views, sisanya ±550–4.250 | Era konten berbeda; satu outlier |
| Geografi penonton 3 Nov–2 Des | US 170 · DE 85 · ID 39 · GB 36 · PL 31 (jumlah terlihat 361) | YouTube hanya menampilkan negara di atas ambang; sisa views tidak terlihat. Snapshot 17 Nov: ID 1.489 dari 2.304 terlihat. Jendela waktu berbeda dan sampel kecil: pergeseran ke US/DE tampak, tetapi belum bisa dianggap pasti |

## 5. Keterbatasan kata kunci "Operation Bagration" untuk target US/UK/EU

| Ukuran | Nilai | Arti untuk target |
|---|---|---|
| Volume global (vidIQ) | skor 72/100, ±64.820 pencarian/bulan, kompetisi 57, **permintaan −35%** | Besar tetapi menurun |
| Tiga pasar teratas | Vietnam 19%, Ethiopia 14%, Libya 10% | **Tidak ada pasar target** di tiga teratas; sebagian volume ada di pasar non-target |
| Inggris (GB) | **3.087 pencarian/bulan** (±4,8% dari global) | Satu-satunya angka target yang tersedia |
| Amerika (US) | **null: tidak tersedia, bukan nol** | Tidak boleh ditulis sebagai 0 maupun besar |
| Eropa (DE/PL/dll.) | **n/a** (tidak diukur) | Channel kita mendapat views DE/PL, tetapi permintaan pencariannya belum dicek |
| Kata kunci khas Minsk | "battle of minsk 1944", "minsk 1944", "battle of minsk": <750/bulan, kompetisi 15–25 | Persaingan rendah, volume sangat kecil |
| Payung | "eastern front ww2": ±29.700/bulan, kompetisi 66, AS 17% pasar teratas; "eastern front": ±209.000/bulan | Pasar AS lebih jelas di payung ini, tetapi kompetisinya lebih tinggi |

Keterbatasan struktural: pencarian YouTube hanya salah satu jalur; Shorts terutama ditemukan lewat feed, jadi `search_potential` rendah tidak otomatis berarti Short ini tidak akan ditonton. Skor 4 mencerminkan data pencarian, bukan prediksi distribusi.

## 6. `credit_cost`: ElevenLabs dan visual

**ElevenLabs (dikonfirmasi API akun, 3 Des 2026):** tier `creator`, terpakai 12.031 dari 121.617 karakter, sisa 109.586, reset 25 Des 2026 (cocok dengan `budget.json` HQ, 25 Nov). Ini konfirmasi dari data akun, bukan dari tampilan dashboard web yang tidak bisa saya buka. Dipakai sebagai asumsi operasional. Tarif: 1 kredit per karakter (bukti: Bagration P1, VO 6.032 karakter = 6.032 kredit, Liam Dale). Kecepatan baca ±15 karakter/dtk (P1: 6.040 karakter ≈ 401 dtk).

| Komponen | Perkiraan | Kredit | % dari batas 121.617 |
|---|---|---|---|
| VO Short 45–60 dtk | 680–900 karakter per take | 680–900 | 0,6–0,7% |
| Cadangan generate ulang (maks 3 take) | 3 × 900 | ≤ 2.700 | ≤ 2,2% |
| SFX ElevenLabs (bila dipakai; preseden P1: 3 × 17) | 3 efek | 51 | 0,04% |
| **Total ElevenLabs, kasus terburuk** | | **≈ 2.751** | **≈ 2,3%** (2,5% dari sisa) |

**Visual (belum bisa dihargai dalam angka):**

| Komponen | Jumlah (asumsi) | Biaya uang/kredit | Kerja manual |
|---|---|---|---|
| Peta vertikal Minsk | 1 | Rp0 | **Peta vertikal belum ada** (catatan slate Shorts, 26 Nov); skrip basemap teater ada, georef dan garis baru perlu dikerjakan. Waktu: n/a |
| Still rekonstruksi AI dari Angie (tanpa animasi, label "AI RECONSTRUCTION") | 2–3 gambar, kira-kira 2 percobaan tiap gambar | **n/a**: generator dan paket Angie tidak saya ketahui; perlu dijawab Angie/Nanda | Prompt, seleksi, pelabelan. Waktu: n/a |
| Diorama/komponen Remotion yang sudah ada | dipakai ulang bila cocok | Rp0 | Kecocokan untuk kantong Minsk belum diperiksa |
| Foto asli | 0 | , | Dua foto referensi di repo bersumber tidak diketahui: tidak boleh dipublikasikan |
| Musik/SFX non-ElevenLabs (Mixkit) | , | , | Teks lisensi Mixkit belum dibaca Nanda: diblok sampai dibaca |
| Render Remotion | 1 | Rp0 (komputasi lokal) | Waktu render: n/a |

Karena biaya visual memuat dua `n/a` yang bisa besar, skor 7 (bukan 9, nilai bila ElevenLabs saja). Setelah Angie menyebut biaya per gambar, skor bisa dinilai ulang.

## 7. Ketidakpastian yang tersisa

| # | Ketidakpastian | Cara menutup |
|---|---|---|
| U1 | Permintaan Short Bagration di channel kita: n/a | Data dari Short Bagration yang sudah jadi (lihat rekomendasi) |
| U2 | Isi "Germany's Worst Defeat of WW2 Wasn't Stalingrad" tidak diverifikasi | Tonton atau ambil transkripnya (biaya vidIQ) bila benchmark ini mau dipakai |
| U3 | Permintaan pencarian AS (null) dan EU (tidak diukur) | Satu kueri vidIQ per negara, atau terima n/a |
| U4 | Semua klaim sejarah H1–H6 belum diverifikasi; sumber baru tersier | Tahap riset (setelah QG0), sumber sekunder |
| U5 | Biaya visual (generator Angie, waktu manual peta vertikal) | Jawaban Angie/Nanda; ukur waktu nyata di produksi |
| U6 | Tumpang tindih dengan Part 3 Cauldron (ditahan) | Nanda memutuskan apakah ini teaser atau berdiri sendiri |
| U7 | Geografi penonton hanya sebagian terlihat | Terima sebagai batas data |
| U8 | `slot_available`: keputusan operator | Nanda |

## 8. Rekomendasi: layak produksi atau ditunda?

**Rekomendasi Claude: TUNDA persetujuan QG0, jangan setujui dengan skor jujur 6,0.** Alasan: rata-rata 6,0 gagal pada aturan gerbang; dua dari tiga angka target yang diperlukan tidak ada (US null, EU n/a); benchmark kuat hanya dari channel lain dan berbias; biaya ElevenLabs kecil tetapi biaya visual (peta vertikal baru + stills) belum terukur.

Yang akan menggeser penilaian dengan data, bukan perasaan:
1. **Short Bagration yang sudah jadi di slate (`s01`, VO sudah ada, Rp0 kredit, menunggu review Nanda).** Setelah tayang, 48 jam datanya menjawab U1 langsung. Skor `audience_impact` bisa dinilai ulang dengan data milik sendiri.
2. Jawaban biaya per gambar dari Angie (U5).

Jalan lain, tetap hak Nanda: setujui sebagai **eksperimen workflow** dengan skor yang Nanda nilai sendiri dan alasannya ditulis di `intake.notes`. Dalam hal itu perlu diingat dua hal: skor 7+ tidak didukung bukti saat ini, dan keberhasilan harus diukur dari views, retensi, dan subs terhadap median Short kita (367 views, n = 5), bukan dari gerbang PASS. Kriteria sukses ditetapkan Nanda sebelum produksi.

Cara menjalankan QG0 bila Nanda memutuskan lanjut (Nanda saja):
```
python3 production/tools/wh.py validate wh-001-minsk-encirclement-1944-short
python3 production/tools/wh.py gate wh-001-minsk-encirclement-1944-short QG0 --by Nanda
```

## 9. Koreksi atas draf sebelumnya
- Kredit vidIQ tercatat 25; yang benar **30** untuk draf pertama (dua panggilan daftar video dihitung satu), ditambah 20 untuk revisi ini: **50 total** (saldo 195 → 145).
- Draf pertama menulis bahwa `CLAUDE.md` studio dan HQ menyebut ElevenLabs Starter. Yang benar: hanya `CLAUDE.md` di repo HQ (baris 60) yang menulis "Starter", sementara baris 76 file yang sama menulis "Creator". `CLAUDE.md` studio tidak menyebut paket. Tidak ada yang diubah; HQ adalah repo lain.
- Draf pertama memakai benchmark channel lain sebagai bukti `audience_impact` tanpa menyebut bias penyintas dan tanpa menandai bahwa topik video pertama belum diverifikasi.
