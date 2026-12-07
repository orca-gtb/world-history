# Bagration · Spec visual 2D murni (v2, dari Nanda 7 Des 2026)

Menggantikan arahan "realistic animation 2.5D" untuk film ini. Adegan 2.5D lama (SC-01…SC-10) tetap disimpan sebagai referensi komposisi, tidak dihapus.

## 1. Aturan inti
| Aspek | Aturan |
|---|---|
| Medium | 2D murni, multiplane vektor. Tanpa proyeksi perspektif; tiap lapis skala tetap, paralaks beda kecepatan |
| Lapis | L1 latar depan kabur (1,6–2,0×) · L2 bidang aksi (1,0×) · L3 asap/ledakan tengah (0,5–0,6×) · L4 cakrawala + langit (0,05–0,25×) |
| Garis | Garis tinta tegas (filter `ink2d`, dilate 2,2 px) + bayangan blok hitam |
| Warna | Palet terbatas flat (`PAL` di `bagsc.tsx`): feldgrau, zaitun Red Army, lumpur, oranye-kuning ledakan. Tanpa gradasi halus |
| Timing | Kendaraan/kamera halus; FX (api, asap, kilat, debu) "on twos" (12 fps) |
| Tekstur | Grain film (TextureOverlay) di atas semua |
| Unit | Wajib unit riset: T-34 terukur (`lab/v3/vehicles/packs/ww2/t34_obr42`), fleet v3 (`lab/v3/fleet/specs`), pustaka `src/ww2/vehicles.tsx`, pesawat `PLANES`. Gambar baru hanya bila tidak ada di pustaka, dan ditandai |

## 2. Fisika kendaraan 2D (sudah di pilot `p2d`)
- Laras mundur 3 frame (34 cm), kembali ease-out 0,6 dtk.
- Badan menghentak, poros = kontak rantai belakang, pantul teredam (`-2,2°·e^(-3,2t)·cos 9t`).
- Debu/lumpur dari rantai, kilat moncong flat 2 frame, cincin asap moncong, guncangan kamera 0,4 dtk.
- Rantai & roda berputar dari jarak tempuh (`poseSide`).

## 3. Koreksi fakta terhadap spec (jujur, perlu keputusan Nanda)
| Butir spec | Masalah | Usulan |
|---|---|---|
| "Fighter Hartmann (Bf 109G)" | Hartmann bertugas di sektor selatan (Ukraina/Rumania) Juni 1944, bukan di Belarus (FACTCHECK #13) | Bf 109G anonim, pola dive-and-zoom generik, tanpa nama |
| Ju 87 dive-bombing + sirene Jericho | 1944: tugas serang darat Luftwaffe di timur sebagian besar sudah beralih ke Fw 190; sirene banyak dilepas sejak ±1942 (perlu verifikasi) | Pakai Ju 87 sedikit, tanpa sirene; atau ganti Fw 190 F. Ditandai `?` sampai dicek |
| "Kantong Orsha" | Orsha jatuh 27 Jun tanpa kantong besar; kantong = Vitebsk, Bobruisk, lalu Minsk (timur Minsk) | Animasi kantong: Vitebsk, Bobruisk, Minsk. Orsha = panah tembus |
| Panther menembak | AGC hampir tanpa Panther Juni 1944 (±495 tank+StuG, kebanyakan StuG; FACTCHECK #14) | Pakai StuG III G / Pz IV H sebagai lawan utama; Panther hanya 5th Panzer di Borisov, bertanda `?` |
| T-34/85 menembak | Belum ada aset T-34-85 terukur | Pakai T-34 obr. 42/43 heksagonal+kubah (sah Jun 1944) sampai referensi 3-view T-34-85 ada |
| Peta top-down kertas | Peta isomap F0–F11 sudah jadi (B 100%) | Dibuat ulang top-down kertas staf; B turun jadi ±40% |

## 4. Peta adegan → perlakuan 2D
| Adegan | Beat | Perlakuan 2D | Unit riset |
|---|---|---|---|
| SC-01 rel malam | 1.1 | L4 langit biru-tinta, L3 pinus bergerigi flat, L2 partisan + rel, L1 rumput; ledakan flat oranye on twos | ManFigure |
| SC-02 tank tiruan | 2.2 | Pan samping: papan T-34 flat; reveal lewat papan berputar (keyframe frame-by-frame), regu tarik jaring | t34_76, ManFigure |
| SC-03/03b ruang intel | 2.3/3.3b | Sudah 2D; ganti peta jadi kertas staf terlipat + simbol blok divisi | — |
| SC-04 lini meriam | 3.2 | Deret M-30 profil samping per lapis, recoil laras + kru, kilat flat | BY_ID M-30 |
| SC-04b parit | 3.2 | Penampang parit 2D, tanah jatuh on twos | ManFigure |
| SC-04c Il-2 strafing | 3.2b | Side-scroll; semburan tanah kerucut berurutan kiri→kanan | PLANES il2 |
| SC-06 rawa | 2.4/4.1 | L1 alang-alang, L2 zeni + SU-76M (roda berputar), L4 kabut flat berlapis | su76m |
| SC-07 kantong Bobruisk | 4.1 | Side-scroll jalan penuh bangkai (flat hitam + api on twos), Il-2 di atas | fleet + zis5/opel |
| SC-08/08b jalan & Berezina | 4.2 | Kolom StuG/251 side-view + Il-2 RS-82 (smear frames saat menukik) | stug3g, sdkfz251, il2 |
| SC-09 skala | 4.2 | Siluet prajurit L1 + kolom T-34 L2–L4 mengecil per lapis | t34_obr42 |
| SC-09b hutan Minsk | 4.3b | Sudah dekat 2D; jadikan lapis flat + garis tinta | — |
| SC-10 parade | 5.1 | Sudah side-pass; tambah garis tinta + palet flat | ManFigure, zis5 |
| Peta F0–F11 | semua | Top-down kertas: garis merah merayap seperti tinta, panah menutup kantong, simbol divisi Jerman berkedip → silang | — |

## 5. Status
- Pilot `p2d` (T-34 menembak, StuG terbakar, 4 lapis): `lab/v4/out/scenes/p2d/p2d_silent.mp4`. Menunggu persetujuan gaya dari Nanda sebelum konversi SC-01…SC-10.

## 6. Babak 1 terkonversi (7 Des 2026)
| Beat | Mode | Klip lab | Catatan jujur |
|---|---|---|---|
| 1.1 | B | `b11` | Rel malam 2D, ledakan di balik hutan + satu rel putus (Rail War, tanpa orang) |
| 1.2 | A | `b12` | Front 1941/1942/1943 SKEMATIS (K); 25 kotak = ilustrasi jumlah, bukan posisi unit |
| 1.3 | A | `wra` → `b13` | Panah "OKH expects the main blow: Ukraine"; Feste Plätze Vitebsk, Orsha, Mogilev, Bobruisk, Minsk (FACTCHECK #9, V) |
| 1.3 → 1.3b | A→B | `trzoomv` | Zoom ke Khatyn → desa terbakar |
| 1.3b | B | `b13b` | Diam (tanpa animasi api), hanya dorong kamera 2,5% + potong ke cerobong; tanpa korban |
| 1.4 | B | `b14` | animasi nyambung unit lab, tanpa kartu (PROGRESS D9) |
| contoh A→B / B→A | | `trzoom`, `trflash` | trflash memberi label "EARLY JULY" (bukan tanggal pasti) karena F8 isomap skematis |
