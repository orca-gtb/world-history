# B2-03 — Register Kepercayaan Sumber (pembaruan Batch 1)

Menggantikan peringkat di `../T34_HISTORICAL_REFERENCE_REGISTER.md` untuk Batch 2. File Batch 1 **tidak diubah**. Koreksinya dicatat di sini.

## 1. Kategori dan bobot

| Kategori | Kode | Bobot dasar | Kapan bobotnya turun |
|---|---|---|---|
| Dokumen historis primer (perintah, manual, album pabrik) | M | 1 (tertinggi) | terjemahan komunitas; dokumen *rencana* (bukan realisasi); periode berbeda dari varian |
| Laporan intelijen sezaman | I | 3 | sudah terbukti memuat angka salah |
| Foto arsip (zaman perang) | P-a | 2 | tanpa tanggal/lokasi; sudut kamera ekstrem |
| Catatan/foto museum (pascaperang) | P-m | 3 | tank monumen bisa sudah dimodifikasi |
| Referensi sekunder (buku, wiki bersitasi) | S | 3–4 | wiki tanpa sitasi ke halaman; angka "umum" dipakai untuk varian spesifik |
| Pengukuran dari foto | F | 4 | 1 foto saja; perspektif tidak dikoreksi penuh |
| Turunan hitung | D | ikut sumber terlemah | — |
| Hipotesis | H | tidak dipakai untuk geometri final | — |

Aturan konflik: angka varian-spesifik mengalahkan angka umum, meskipun bobot kategorinya sama. Dokumen primer *rencana* menang untuk "kapan mulai", tapi tidak untuk "seberapa banyak".

## 2. Register

| ID | Sumber | Kategori | Varian yang dicakup | Dipakai untuk | Bobot |
|---|---|---|---|---|---|
| R1 | *T-34 Tank Service Manual*, NKO 1942 (terj. Inggris, allworldwars.com) | M (terjemahan komunitas) | produksi ≤1942 | tata letak running gear, sproket belakang/idler depan, 5 roda, tanpa roller balik | Tinggi untuk tata letak. **Turun** untuk track (74 mata rantai = awal) |
| R2 | *Tactical and Technical Trends* No. 5, US War Dept, 13 Agu 1942 (Lone Sentry) | I | T-34 awal | pembanding saja | **Rendah**: angka lapis baja sisi salah (20 mm vs 40–45) |
| R3 | ru.wikipedia "Т-34" (unduhan 4 Des 2026) | S | per model, termasuk obr. 1943 | dimensi, sudut, track per periode, turret UZTM, kubah | Sedang. Kolom obr. 1943 → Baryatinsky [51]; kolom 1940 → album KhPZ [3] (M, belum diakses) |
| R6 | en.wikipedia "T-34 variants" | S | penamaan, sub-tipe turret, T-34-85 | nama resmi obr. 1942, kode Jerman D/E/F, "hard/soft-edge/laminate" | Sedang untuk penamaan; rendah untuk atribusi pabrik |
| R7 | en.wikipedia "T-34" | S | umum | ring 1.425 mm, L 6,68 / W 3,00 / H 2,46 | Rendah–sedang (angka umum) |
| R8 | Tank Archives: "T-34 Cupolas" (2020) / "T-34 Commander's Cupolas" (2015, 2022), transkripsi perintah NKTP #338ss & dekret GKO #3531ss | **M** (transkripsi + terjemahan blog) | 1943 | aturan kubah, jadwal pabrik, MK-4 | **Tinggi** untuk aturan dan tanggal; rencana ≠ realisasi |
| R9 | Tank Archives: "T-34 mod. 1942 Turrets" (2016), konferensi #183 Sep 1942 | M (transkripsi) | 1942 | usulan kubah + perbesaran turret | Sedang (usulan, bukan keputusan) |
| R10 | Tank Archives: "T-34 improvements 1943" (2016), umpan balik lapangan Des 1943 | M (transkripsi) | akhir 1943 | kubah sudah di lapangan; tangki luar Kirov | Sedang |
| P1 | Foto "A T-34 Model 1942 monument in Berlin", Commons, CC BY 2.0 | P-m → F | turret heksagonal tanpa kubah | fraksi roda, pusat turret | Sedang–rendah (1 tank monumen) |
| P2 | Foto "T-34 m1943", Parola, Commons, CC BY-SA 3.0 | P-m | turret heksagonal dengan kubah | konfirmasi konfigurasi 1 palka + kubah, sproket/idler | Sedang. **Marka hakaristi → tidak untuk video** |
| P3 | Bundesarchiv 169-0006…0018 (Jun 1942), 101I-277-0836-04 (Jan 1944) | P-a | 1942 / 1944 | target | **Belum diunduh** (rate limit) |
| H1 | "celah roda 2–3 lebih lebar" (lembar audit Phase 2) | H → F | — | sekarang didukung P1 | naik ke F |
| R4 | tanks-encyclopedia | — | — | gagal 404 | tidak dipakai |
| R5 | Tank Archives prototipe A-34 | — | di luar varian | tidak dipakai | — |

## 3. Kontradiksi dan keputusan bobot

| Topik | Nilai yang bertentangan | Dipakai | Alasan |
|---|---|---|---|
| Lebar track 1943 | 550 mm (R1/R2/R3 infobox) vs 500 mm (R3 L1663, dari musim gugur 1941) | **500 mm** | angka per periode mengalahkan infobox umum; R1/R2 = produksi awal. **Koreksi Batch 1** |
| Jumlah mata rantai | 74 (R1) vs 72 (R3, dari 1941) | **72** | sama |
| Kubah tersebar? | "tidak tersebar luas" (R3 ← Vasilyeva 2005) vs "#183 semua berkubah mulai 1 Agu 1943" (R8, M) | **R8 untuk tanggal mulai**, R3 tetap dicatat | R8 primer, tapi rencana. Realisasi n/a, jadi keduanya bisa benar sebagian (mis. kekurangan MK-4) |
| Konfigurasi palka + kubah | v1: 2 palka + kubah | **1 palka + kubah** | R8: kubah menggantikan palka komandan; P2 konsisten |
| Panjang | 5,92 hull / 6,62 dengan meriam (R3) vs 6,68 (R7) vs 5,82 (R2) | **R3** | varian-spesifik; 6,68 kemungkinan termasuk meriam dari model lain; R2 bobot rendah |
| Tinggi | 2,405 / 2,46 / 2,52 / 2,59 | **rentang 2,40–2,59**, target 2,52 | tidak jelas mana yang termasuk kubah (gap 9) |
| Lapis baja sisi | 20 mm (R2) vs 40–45 (R3) | R3 | R2 terbukti salah |
| Nama varian | "Model 1943" vs "obr. 1942" | **obr. 1942 (resmi)**; "mod. 1943" hanya label tampilan | R6 |

## 4. Koreksi terhadap dokumen Batch 1 (tanpa mengubah file lama)

| File Batch 1 | Pernyataan | Koreksi |
|---|---|---|
| `T34_HISTORICAL_REFERENCE_REGISTER.md` §3 | lebar track 0,55 m "korroborasi" | korroborasi untuk produksi **awal**, bukan 1943. 1943 = 0,50 m (S) |
| idem | 74 mata rantai (M) | M untuk produksi ≤1942. 1943 = 72 (S) |
| idem §4 | "tidak ada angka F" | sekarang ada (B2-01, `b2_photo_measurements.json`) |
| `BATCH1_EXECUTIVE_SUMMARY.md` §2 | "Lebar track ±0,55 m — dua sumber independen" | sama dengan atas |
| `T34_VARIANT_DESIGN_PROPOSAL.md` K1 | default tanpa kubah karena "tidak tersebar luas" | dasar yang lebih kuat: matriks tanggal adegan (B2-02 §4–5) |
| `T34_REUSABLE_ARCHITECTURE.md` §2 contoh | `"track": {"width": 55, "links": 74}` | `{"width": 50, "links": 72, "type": "waffle"}` untuk 1943 |
