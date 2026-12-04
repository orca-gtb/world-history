# T-34/76 obr. 1943 — Proposal Varian Desain (Batch 1, belum dikerjakan)

Semua varian adalah **varian yang sama** (T-34/76 obr. 1943, turret heksagonal, F-34). Bedanya ada di tingkat fidelitas dan konfigurasi historis yang terdokumentasi, bukan estetika bebas. Semua dikerjakan di v3-lab setelah disetujui; v1 dan v2 tetap utuh.

## Keputusan yang harus Nanda ambil dulu

| # | Pertanyaan | Opsi | Rekomendasi |
|---|---|---|---|
| K1 | Kubah komandan? | (a) tanpa kubah, (b) dengan kubah, (c) dua-duanya sebagai sub-varian berlabel | (c). R3: kubah ada sejak 1943 tapi tidak tersebar luas → default **tanpa kubah**, varian kubah untuk adegan yang memang butuh |
| K2 | Pabrik/tahun (jenis roda) | ditunda sampai ada foto | tunda; pakai roda generik yang ditandai "generik" |
| K3 | Tampilan yang dibutuhkan adegan | samping saja / + 3/4 / + atas | samping dulu; 3/4 hanya kalau ada adegan yang menuntut |

## Varian A — "Koreksi profil v2" (v3-lab/t34-A)

- **Rasional:** perbaiki salah yang sudah terbukti dengan perubahan terkecil.
- **Perubahan:**
  - tukar sproket ke belakang, idler ke depan (R1);
  - glacis atas 30° dari horizontal, hidung bawah 37° (R3 S);
  - buritan miring;
  - laras menjorok 0,70 m (D);
  - tinggi ke 2,52 m kalau K1 = dengan kubah, atau atap turret disesuaikan setelah sumber tinggi tanpa kubah ditemukan;
  - run atas track terlihat di atas roda;
  - laju sproket/idler tanpa slip;
  - kilatan menempel ke laras;
  - track tidak di bawah tanah saat diam.
- **Justifikasi historis:** R1 (M) untuk running gear, R3 (S) untuk sudut dan dimensi.
- **Kelebihan:** cepat, langsung memperbaiki 5 temuan Tinggi v2, kontrak `ActorProps` tidak berubah.
- **Kompleksitas:** rendah (±1 hari kerja, 1 file baru).
- **Kompatibilitas:** drop-in untuk `ww2.vehicle` (model baru, mis. `t34_43_v3a`), tanpa sentuh `t34`.
- **Batas:** suspensi dan track masih tidak konsisten saat bump. Lulus hanya kalau bump dimatikan.

## Varian B — "Rig running gear konsisten" (v3-lab/t34-B)

- **Rasional:** standar P3 kontak ≤0,5 cm tidak bisa dicapai dengan track statis.
- **Perubahan:**
  - A, ditambah track dibangun dari posisi roda (§4 MOTION_RECIPE);
  - pitch/heave dari kontak roda;
  - bump dari profil tanah yang sama dengan layer environment;
  - suspensi fallback offset vertikal dengan batas langkah.
- **Justifikasi:** R1: track bertumpu di atas roda, 5 roda dengan pegas sendiri.
- **Kelebihan:** lulus metrik kontak, gerak terasa berat.
- **Kompleksitas:** sedang (solver track + tes metrik otomatis).
- **Kompatibilitas:** butuh `y_ground` dari engine (antarmuka baru opsional). Tanpa itu, jatuh ke tanah datar.

## Varian C — "Rig lengkap: turret, elevasi, Christie" (v3-lab/t34-C)

- **Rasional:** adegan tembak ke arah lain, mundur, dan belok tidak bisa dibuat sekarang.
- **Perubahan:**
  - B, ditambah node turret dengan yaw (siluet foreshortened);
  - elevasi −5…+25°;
  - recoil di sumbu laras;
  - lengan Christie (setelah panjang lengan diketahui);
  - profil `reverse`, `vehicle_fire`, `vehicle_turn`.
- **Justifikasi:** R1 (traverse 360° listrik/manual), R3 (elevasi).
- **Kelebihan:** satu aset untuk hampir semua adegan lapis baja.
- **Kompleksitas:** tinggi. Bergantung pada data `n/a` (panjang lengan, posisi cincin turret, panjang recoil).
- **Kompatibilitas:** butuh perluasan profil dan pack wrapper (oper `fireTimes`, flag baru).

## Varian D — "Glif skala peta" (v3-lab/t34-D)

- **Rasional:** di 48 px, detail v2 hilang (`t34_three_sizes.png`), sementara peta sekarang memakai Counter "pz" tanpa siluet.
- **Perubahan:** siluet samping disederhanakan khusus ≤64 px. Yang dipertahankan: glacis panjang, turret di depan, 5 roda besar sebagai 5 tonjolan, laras. Juga varian tampak atas opsional untuk panah peta.
- **Justifikasi:** diturunkan dari geometri varian A yang sudah dikoreksi, jadi tidak menambah klaim historis baru.
- **Kelebihan:** uji 3 ukuran lulus di level kecil, murah.
- **Kompleksitas:** rendah.
- **Kompatibilitas:** komponen terpisah di mapkit/pack, tidak mengganti Counter (Counter tetap untuk unit NATO).

## Varian E — "Sub-varian terdokumentasi" (v3-lab/t34-E, diblok gap)

- **Rasional:** R3 mencatat jenis roda beda per pabrik/tahun (cetak/cor, karet/peredam dalam, tanpa peredam STZ 1942). R1: idler "model terbaru" tanpa karet.
- **Perubahan:** parameter `wheel_style`, `idler_style`, `cupola`, `fuel_tanks`, masing-masing harus punya sumber foto.
- **Kelebihan:** akurasi per adegan (mis. Bagration 1944 vs Kursk 1943).
- **Kompleksitas:** sedang. **Diblok** sampai ada foto arsip berlisensi.
- **Kompatibilitas:** parameter di `renderer_props`, default = generik.

## Urutan yang disarankan

A → D (uji 3 ukuran lulus) → B (metrik kontak lulus) → C (sesuai kebutuhan adegan) → E (setelah foto).

Tiap langkah menghasilkan lembar before/after di skala 900/240/48 px dan metrik JSON, sesuai aturan bukti visual.
