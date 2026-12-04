# T-34/76 — Register Referensi Historis (Batch 1)

Aturan: angka sekunder bukan ground truth. Tiap angka diberi jenis: **M** = tertulis di dokumen primer/teknis, **S** = sekunder bersitasi, **D** = turunan hitung dari angka lain (rumus ditulis), **F** = estimasi dari foto (belum ada satu pun), **H** = hipotesis lama yang belum diverifikasi. Tidak ada angka yang dikarang; yang tidak ditemukan ditulis `n/a`.

## 1. Kunci varian

| Aset | Klaim di kode | Yang benar-benar tergambar |
|---|---|---|
| v1 Diorama | "T-34 model 1943 (76 mm F-34)", turret heksagonal, 2 palka bulat, kubah komandan | turret 6 titik, 2 palka bulat, kubah |
| v2 Vehicles2 | "T-34 mod. 1943", turret heksagonal, sproket belakang | turret 8 titik, kubah, 2 garis palka |

Varian yang diaudit: **T-34/76 obr. 1943** (turret heksagonal cor, "gaika"; meriam F-34 76,2 mm).

Catatan R3 (teks): kubah komandan silinder diperkenalkan 1943, tetapi "praktis tidak berguna … dan tidak tersebar luas". Artinya **kubah bukan ciri umum obr. 1943**. Kedua aset memasang kubah. Keputusan sub-varian (dengan/tanpa kubah, pabrik mana) ada di Nanda; lihat `T34_VARIANT_DESIGN_PROPOSAL.md`.

## 2. Register sumber

| ID | Judul | Penerbit / institusi | URL / id arsip | Varian | Info yang didukung | Keandalan |
|---|---|---|---|---|---|---|
| R1 | *T-34 Tank Service Manual* (terj. Inggris) | Direktorat Pasukan Lapis Baja Tentara Merah, Komisariat Rakyat Pertahanan USSR, Moskwa **1942** | https://allworldwars.com/T-34%20Tank%20Service%20Manual.html | T-34 produksi ≤1942 (bukan khusus 1943) | sproket di belakang ×2; idler di depan (poros engkol, penyetel track); 5 roda jalan per sisi, tiap roda 2 pegas, pegas roda depan beda (koil ganda); 74 mata rantai per track, tiap mata rantai kedua punya *guide horn*, 148 pin; "bagian tengah track harus bertumpu di atas roda jalan"; roda jalan bertapak karet; "model terbaru" idler tanpa karet; awak 4; meriam 76 mm + 2 SMG | **Tinggi** untuk tata letak running gear dan track. **Tidak ada dimensi luar.** Terjemahan, host situs komunitas (bukan arsip resmi): teks diperlakukan apa adanya, gambar plat tidak terbaca di HTML |
| R2 | "Tanks of the Red Army", *Tactical and Technical Trends* No. 5 | US War Department, 13 Agu **1942** (via Lone Sentry) | https://lonesentry.com/articles/ttt08/tanks-of-the-red-army.html | T-34 awal (1941–42, laporan intelijen) | panjang keseluruhan 19 ft 1 in (**5,82 m**), lebar 9 ft 8 in (**2,95 m**), tinggi 8 ft 6 in (**2,59 m**), jarak tanah 1 ft 3 in (**0,38 m**), lebar track 21,5 in (**0,546 m**), "modified Christie-type" | **Rendah–sedang.** Sumber primer zaman perang, tetapi disclaimer situs: "data may be incomplete or inaccurate". Baju lapis tertulis "sides 20 mm" bertentangan dengan R3 (40–45 mm) → angka laporan ini terbukti bisa salah |
| R3 | "Т-34" (artikel) | ru.wikipedia.org | https://ru.wikipedia.org/wiki/Т-34 (diunduh 4 Des 2026) | Tabel per model termasuk **обр. 1943** + infobox (umum/1940) | Lihat §3 | **Sedang.** Sekunder, bersitasi (tabel model menyitir catatan [51]; infobox menyitir Baryatinsky 1999, Kolomiets 2009). Nomor sitasi kolom 1943 belum saya buka ke sumber aslinya |
| R4 | Tanks Encyclopedia, T-34/76 | tanks-encyclopedia.com | 4 URL dicoba (`/ww2/soviet/soviet_T34-76.php`, `soviet_T-34-76.php`, `/ww2/soviet/t-34-76/`, `/ww2-soviet-t-34-76/`) | — | — | **Gagal: HTTP 404** semua. Tidak dipakai |
| R5 | "T-34 prototype mobility trials" | Tank Archives (blog, P. Samsonov) | https://tankarchives.blogspot.com/2017/01/t-34-prototype-mobility-trials.html | prototipe A-34 (bukan 1943) | — | **Gagal unduh (000).** Di luar varian; tidak dipakai |
| H1 | Angka di lembar audit Phase 2 (`scripts/audit/sheet.tsx` `REF.t34`: hull 610, total 675, tinggi 245; "celah lebih lebar antara roda 2 dan 3") | internal | commit ec8cb6b | — | — | **Hipotesis, belum terverifikasi.** Diganti angka R3 di audit ini; klaim celah roda belum punya sumber |

Host jaringan untuk R1–R5 dibuka lewat persetujuan Nanda (kartu update_environment). Halaman disimpan di scratchpad sebagai data tak tepercaya dan diparsing dengan `python3 -I`; tidak ada konten yang dijalankan.

## 3. Nilai yang diekstrak

| Besaran | Nilai | Jenis | Sumber | Catatan |
|---|---|---|---|---|
| Panjang hull | 5,92 m | S | R3 tabel, kolom obr. 1943 | sama untuk 1940–1944 di tabel |
| Panjang dengan meriam | 6,62 m | S | R3 tabel, obr. 1943 | |
| Laras menjorok dari hidung | 0,70 m | D | 6,62 − 5,92 | turunan, asumsi kedua angka diukur dengan cara sama |
| Lebar | 3,00 m | S | R3 tabel | R2 2,95 m (selisih 1,7%) |
| Tinggi | 2,52 m | S | R3 tabel, obr. 1943 | infobox R3 2,405 m (umum/1940), R2 2,59 m. **Tidak jelas apakah 2,52 termasuk kubah.** Rentang antarsumber 2,40–2,59 m |
| Jarak tanah | 0,40 m | S | R3 infobox | R2 0,38 m |
| Lebar track | 0,55 m | S | R3 infobox | R2 0,546 m → **korroborasi** dua sumber independen |
| Glacis atas | 45 mm / 60° dari vertikal (= 30° dari horizontal) | S | R3 infobox | infobox tidak spesifik obr. 1943; tabel 1943 tetap 45 mm hull depan. Sudut 1943 **belum dikonfirmasi** sumber khusus 1943 |
| Glacis bawah | 45 mm / 53° dari vertikal (= 37° dari horizontal) | S | R3 infobox | sama |
| Sisi atas hull | 40/40° (45/40° sejak 1942) | S | R3 infobox (Baryatinsky; Kolomiets) | relevan untuk tampak depan/3/4, bukan samping |
| Buritan atas / bawah | 40/47° dan 42/45° dari vertikal | S | R3 infobox | |
| Sisi turret | 45 mm / 30° | S | R3 infobox | untuk turret heksagonal R3 teks: "kemiringan sisi dan buritan lebih kecil" → 30° kemungkinan bukan angka turret 1943 |
| Diameter roda jalan | 830 mm | S | R3 teks | jenis roda (cetak/cor, karet/peredam dalam) beda per pabrik dan tahun |
| Jumlah roda jalan | 5 per sisi, tanpa roller balik | **M** | R1 | |
| Posisi sproket / idler | sproket belakang, idler depan | **M** | R1 (+ R3 teks) | |
| Mata rantai track | 74 per sisi, guide horn tiap mata rantai kedua | **M** | R1 | pitch mata rantai `n/a` (tidak ada di R1 yang terbaca) |
| Meriam F-34 | 41,5 kaliber / 3162 mm | S | R3 teks | panjang yang terlihat di luar turret `n/a` |
| Elevasi meriam | −5…+25° | S | R3 infobox | |
| Kubah komandan obr. 1943 | ada sejak 1943, tidak tersebar luas | S | R3 teks | |

## 4. Gap yang belum tertutup (eksplisit)

| Gap | Kenapa penting | Sumber yang perlu dicari |
|---|---|---|
| Foto arsip obr. 1943 (samping murni) | satu-satunya cara cek kontur, posisi turret, celah roda | Wikimedia Commons (cek lisensi), Bundesarchiv, museum Kubinka/Parola/Bovington |
| Gambar pabrik / skala (UVZ/Pabrik 183) | posisi cincin turret, tinggi atap hull, panjang pelat glacis, jarak tiap roda | buku teknis (Baryatinsky, Kolomiets) atau gambar museum |
| Dimensi turret heksagonal (panjang, lebar, tinggi, posisi) | turret adalah identitas visual obr. 1943 | idem |
| Jarak roda per pasang | klaim H1 "celah 2–3 lebih lebar" | foto/gambar |
| Diameter sproket dan idler | rasio rotasi dan siluet ujung | gambar teknis |
| Pitch mata rantai | ritme tekstur track (sekarang dash 12 cm, tanpa dasar) | R1 plat 43 (gambar tidak terbaca) atau sumber lain |
| Panjang recoil F-34 | animasi tembak (sekarang 20 cm, tanpa dasar) | manual meriam F-34 |
| Konfirmasi sudut glacis khusus 1943 | angka 60°/53° berasal dari infobox umum | sumber khusus 1943 |
| Apakah tinggi 2,52 m termasuk kubah | target tinggi siluet | sumber tabel [51] di R3 |

Tidak ada angka **F** (estimasi foto) di audit ini, karena belum ada foto yang diunduh dan diukur. Semua perbandingan di dokumen lain memakai M/S/D.
