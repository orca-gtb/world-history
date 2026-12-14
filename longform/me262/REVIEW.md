# Me 262 · Self-review naskah v1 (8 Des 2026)

Ambang dari brief: **≥ 95/100 sebelum kompilasi adegan panjang.** Skor jujur saat ini di bawah ambang, jadi kompilasi panjang BELUM dimulai.

| Kriteria | Bobot | Skor | Alasan |
|---|---|---|---|
| Akurasi fakta | 25 | 24 | update 8 Des: M = 0. Semua V/K; 4 kalimat VO diperbaiki (B12, B15, B29, B33). Sisa -1: beberapa klaim K masih bersumber sekunder (forum) |
| Hook & cold open | 15 | 14 | radio B-17 → "did not change the outcome at all" (pattern break), janji dibayar di B31 |
| Struktur & open loop | 15 | 14 | B04b memasang 3 pertanyaan; dijawab di B05–B13, B14–B21, B22–B30 |
| Ritme & retensi | 10 | 8 | 41 beat, rata ±75 kata; B14–B16 (3 beat teknis berurutan) berisiko turun → perlu visual paling hidup di situ |
| Tesis & orisinalitas | 10 | 9 | sudut "bukan salah Hitler saja" + pembongkaran mitos sayap & Rat Scramble; beda dari video outlier yang menonjolkan "Hitler's mistake" |
| Kepatuhan aturan repo | 10 | 10 | tanpa "credited/confirmed/not proven" di VO; Nazi dibingkai kritis; dialog = DRAMATISATION; Balkenkreuz saja; tidak ada angka karangan (B32b sudah dibersihkan) |
| Etika | 5 | 5 | Kahla disebut dua kali (B18–19, B35) dengan angka asosiasi peringatan |
| Kesiapan produksi visual | 10 | 5 | baru 2 dari 41 beat dirender (cold open, blueprint); aset B-17, P-51, Tempest, Mosquito, peta, potongan Jumo belum ada |
| **Total** | 100 | **89** | (naik dari 84 setelah verifikasi) |

## Jalan ke ≥ 95
| Langkah | Naik | Beban |
|---|---|---|
| ~~Verifikasi 13 klaim M~~ SELESAI | +5 | |
| Daftar aset per beat + reuse maksimal 2× per klip (pelajaran Bagration) | +3 | ±30 mnt |
| Profil B-17/P-51/Tempest/Mosquito dibandingkan 3-view + audit skala px/m | +2 | per aset |
| Visual B14–B16 paling "hidup" (turbin memerah, grafik suhu, flameout) | +1 | |
| **Target** | **95** | |

Durasi terukur setelah VO: narasi 19:40,2 + cold open 16 dtk + jeda → **±21:08**.

## Update 8 Des 2026 (produksi visual)
| Kriteria | Sebelum | Sesudah | Alasan |
|---|---|---|---|
| Ritme & retensi | 8 | 9 | tiap beat punya kejadian visual yang dipicu kata VO (timestamp ElevenLabs), mode A/B/M/T berganti ±tiap 1–3 beat; B14–B16 = zoom turbin, grafik 10–25 jam, tuas + grafik suhu + flameout |
| Kesiapan produksi visual | 5 | 9 | 40 beat digambar sendiri (tanpa klip daur ulang), still QA 2 titik/beat + perbaikan (teks di atas awan diberi scrim, garis batas negara modern dihapus, label kepotong, judul grafik bertumpuk) |
| Akurasi fakta | 24 | 24 | teks layar baru dicatat di FACTCHECK #39–42 |
| **Total** | **89** | **≈ 95** | sisa −5: siluet pesawat belum dibandingkan 3-view (aturan repo), Rat Scramble pakai ikon Tempest skematis, B-17 kecil terlihat seperti siluet umum |

## Update 14 Des 2026 (v6): siluet vs 3-view
Overlay (siluet merah di atas 3-view, gambar tidak di-commit; alat di `lab/v4/tools/threeview/`).
| Pesawat | Temuan di v5 | Tindakan v6 | Hasil overlay |
|---|---|---|---|
| Me 262 | kanopi ±1 m terlalu depan, nasel terlalu belakang (mulai 3,1 m, aslinya 2,1 m) dan tipis, hidung terlalu tebal | 5 komponen (badan, nasel, sayap, ekor, kanopi) difit titik demi titik dari 3-view; roda, knalpot, glow mesin, tanda di B05, planform B07/B33 ikut digeser | menempel |
| B-17G | sirip terlalu belakang dan kotak, stabilizer terlalu tinggi ("siluet umum") | ditrace otomatis dari 3-view Kaboldy (98 titik) | menempel |
| P-51D | sirip terlalu tinggi/belakang, kanopi terlalu depan | difit tangan dari 3-view NAA (50 titik; garis dimensi menghalangi trace otomatis) | menempel |
| Mosquito | sirip pendek, nasel salah tempat | ditrace dari 3-view Mk IX | menempel |
| Tempest V | ikon silang skematis di B28 | tampak atas dibangun dari dimensi (10,26 m, bentang 12,5 m, sayap semi-elips); profil samping = trace Typhoon + sumbat 0,53 m + sirip lebih besar. 3-view Tempest V gagal diunduh (Commons 429) → **turunan, bukan trace** | belum bisa dibandingkan langsung |
Beat dirender ulang: 25 (semua yang frame SVG-nya berubah, dicek otomatis lama vs baru per 0,5 dtk). Skor sisa −5 dari update 8 Des tertutup kecuali Tempest (turunan).
Tambahan v6: B13 (48 dtk) dipecah dengan sisipan 5,4 dtk "Blitzbomber" (bom digambar garis tersembunyi karena tertutup nasel), kartu judul cold open 4,9 → 3,3 dtk.
