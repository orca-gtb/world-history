---
name: living-archive-2d
description: Sistem animasi 2D murni "Living Technical Archive" untuk pesawat prototipe/blueprint Jerman akhir perang (Me 262, Ho 229, He 162, Lippisch P.13a). Pakai saat membuat storyboard, adegan, atau aset pesawat jet/prototipe untuk topik "Wunderwaffe". Brief asal dari Dio (7 Des 2026), sudah dikoreksi fakta dan disesuaikan aturan repo.
---

# Living Technical Archive (2D murni)

Asal: brief Dio, diteruskan Nanda 7 Des 2026 untuk topik berikutnya. Isinya diringkas dan dikoreksi; bagian yang salah fakta atau bentrok dengan aturan repo ditandai.

## Kapan berlaku
- Topik pesawat jet/roket/prototipe Jerman 1944–45. Untuk topik ini, gaya ini MENGGANTIKAN "realistic animation 2.5D" (CLAUDE.md, 5 Des) khusus adegan pesawat prototipe. Topik lain tetap memakai aturan lama sampai Nanda bilang lain.
- 2D murni: tanpa model 3D, tanpa rotasi 3D. Parallax multiplane (lapisan 2D datar bergerak beda kecepatan) TETAP boleh, karena itu teknik 2D.

## Tiga teknik
### 1. Ghost Blueprint Assemble
- Fase 1 (draftsman): tampak samping ATAU atas ortografis, garis putih tipis di kertas kalkir biru/krem bernoda dan berlipat. Garis ukur (dimension lines) dengan angka spesifikasi muncul bergantian, diketik, bukan dicap (aturan repo: tidak ada stempel).
- Fase 2 (materialization): area terisi warna per panel, lalu rivet/panel line, lalu tekstur. Sudut proyeksi TIDAK berubah.
- Angka di garis ukur WAJIB dari tabel fakta di bawah (status V). Angka berstatus K tidak ditaruh di layar tanpa kata "claimed"/"design" (dan ingat: jangan pakai "credited/confirmed/not proven").

### 2. Orthographic flight
- Pesawat di sepertiga frame, profil samping tetap. Kecepatan lewat: awan/tanah multiplane bertingkat, speedline tipis, getaran halus badan, kedip gas buang di nozzle.
- Koreksi dari brief: "zoom-climb 60–70° secara LINIER" diganti kurva berbobot (ease, inersia), sesuai CLAUDE.md "never linear tweens".
- Rotasi hanya pitch 2D di bidang layar (memutar sprite datar). Tidak ada roll/yaw 3D.

### 3. Ghost prototype (suasana)
- Kabut, cahaya muram, hangar dengan satu lampu gantung (rim light), bayangan panjang di dinding.
- WAJIB jujur soal tenaga kerja: perakitan bawah tanah akhir perang (mis. REIMAHG di Kahla untuk Me 262) memakai pekerja paksa dan tahanan, banyak yang tewas. Siluet pekerja = pekerja paksa, dibingkai begitu di narasi/teks. Jangan romantisasi "pabrik rahasia".
- Jonastal (S III): TIDAK ada bukti produksi pesawat di sana, dan tempat ini pusat mitos konspirasi. Jangan dipakai sebagai lokasi perakitan pesawat.

## Aturan visual per unit
| Unit | Bentuk kunci (2D) | Catatan |
|---|---|---|
| Me 262 A-1a "Schwalbe" | 4 laras MK 108 30 mm di hidung, 2 Jumo 004 di bawah sayap menyapu | Profil samping sudah ada di `src/aces/Profiles.tsx` (`me262`, panjang 10,6 m). Pakai itu, jangan gambar ulang dari nol |
| Horten Ho 229 | sayap terbang tanpa sirip tegak, 2 Jumo 004 terbenam di badan tengah | V3 (Smithsonian) sebagian besar kayu/kayu lapis, tidak dicat penuh |
| Heinkel He 162 "Spatz" | 1 BMW 003 di atas punggung, sayap kayu dengan ujung melengkung ke bawah, ekor ganda | |
| Lippisch P.13a | sayap delta tebal, sirip besar, ramjet | Proyek kertas. Yang dibangun hanya glider uji DM-1. Tampilkan HANYA sebagai blueprint (fase 1), jangan sebagai pesawat yang terbang di pertempuran |

Kamuflase: brief menyebut "splinter Luftwaffe" dan RLM 02. Koreksi: splinter (RLM 70/71) itu skema awal perang; jet akhir perang umumnya RLM 81/82 di atas 76, dan RLM 02 adalah warna primer/interior. Simbol: hanya Balkenkreuz di badan, sirip polos.

## Tabel fakta (isi status sebelum dipakai di layar)
V = tertulis di sumber · K = beda antar sumber / klaim · M = dari ingatan Claude, BELUM diverifikasi.
| Klaim | Status | Catatan |
|---|---|---|
| Me 262 diproduksi ±1.400 unit dan dipakai tempur | M | jadi Me 262 BUKAN "never flew" |
| He 162 ±300+ unit, masuk satuan (JG 1) April–Mei 1945 | M | |
| Ho 229 V2 terbang bertenaga Feb 1945, jatuh 18 Feb 1945 | M | V3 tidak pernah terbang, kini di Smithsonian |
| Ho 229 kecepatan ±977 km/h | K | angka proyeksi desain, tidak pernah diukur |
| P.13a tidak pernah dibangun; glider DM-1 direbut AS | M | |
| REIMAHG Kahla: Me 262, pekerja paksa | M | wajib cek sebelum narasi |

## Bentrok dengan judul brief
Judul usulan "Hitler's Ghost Fleet: The Secret Jets That Never Flew" SALAH fakta: Me 262 dan He 162 terbang dan bertempur, Ho 229 V2 terbang. Judul seperti ini melanggar aturan metadata menyesatkan YouTube dan merusak AVD (penonton merasa dibohongi). Alternatif harus jujur, mis. sudut "terlalu sedikit, terlalu terlambat". Pilihan final di tangan Nanda.

## Checklist sebelum render
- [ ] Profil dibandingkan dengan 3-view referensi (CLAUDE.md).
- [ ] Angka di layar = status V di tabel.
- [ ] Tidak ada swastika/elang/SS; Balkenkreuz saja.
- [ ] Narasi kritis/netral, tidak mengagumi rezim; pekerja paksa disebut.
- [ ] Zoom kamera hanya untuk momen penting.
