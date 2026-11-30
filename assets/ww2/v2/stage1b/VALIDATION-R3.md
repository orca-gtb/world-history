# Validasi R3 → R3.1 (arahan Angie: validasi dulu, jangan tambah fitur)
Lapis: **[K]** kebenaran kode, **[T]** QC teknis, **[M]** persepsi manusia. Ketiganya tidak saling menggantikan. File: lihat MANIFEST.json (verifikasi dulu dengan `scripts/verify-video.py`).

| # | Arahan | Lapis | Hasil | Status |
|---|---|---|---|---|
| 1 | Transisi animasi dan foot planting, semua mode | K,T | `ww2v2-scenevalidate.mjs` (timeline scene sebenarnya, 60 fps). Slip diukur pada TITIK TELAPAK yang menyentuh tanah. Jalan: ≤18 cm/s hanya 1 frame per langkah (≈0,3 cm). Transisi walk→aim: total 15–55 cm → 0,02–0,2 cm. Berdiri: 17,8 cm/s → 0. Reaksi: 0. | Terukur; temuan bug diperbaiki di R3.1 |
| 2 | Kontinuitas senjata saat bergerak, merunduk, jatuh | K | Tangan lepas dari senjata: 0 cm di semua prajurit dan fase. Lonjakan sendi/senjata >1500 cm/s: tidak ada (senjata maks 746 cm/s). Senjata tetap di tangan saat jatuh (tidak dilepas/dijatuhkan: belum ada animasi lepas). | Terukur |
| 3 | Sebab-akibat tembakan → reaksi → jatuh | K | Tracer di luar burst MG: 0 (sebelumnya loop menghasilkan tracer sampai ±9,5 dtk padahal burst berhenti 9,05). Satu tracer mengenai u1: lepas 8,817 dtk, tiba 9,017 dtk, jatuh mulai 9,017 dtk (selisih 0 ms), debu kena di dada, u1 berhenti menembak (kilatan setelah kena: 0 frame). Kilatan/recoil vs jadwal tembak: sebelum maks 567 ms (tempo ≠ 1), sesudah 0 ms. | Diperbaiki R3.1; BELUM diuji manusia (apakah terbaca kausal) |
| 4 | Uji buta faksi | M | `blind-faction-test.png` + KEY. **Menunggu jawaban manusia.** | Belum ada data |
| 5 | Kendaraan: ukuran kecil, blur, kabut, sudut | T,M | `vehtest2`: bersih 100%; oklusi 95,8%; oklusi+blur 91,7%; +variasi sudut tipis (affine) 89,6% (terburuk 50% pada 700 px+kabut 80%, tidak muncul di scene: kabut dibatasi 40%). Satu sel = ±17 poin. **Sudut sungguhan (3/4, depan) belum diuji: aset tidak ada.** `blind-vehicle-test.png` + KEY untuk manusia. | T terukur; M menunggu |
| 6 | Pemeriksaan audio manual | M | `audio-manual-RESULTS-TEMPLATE.md` (dipisah dari metrik). **Menunggu pemeriksa manusia.** | Belum ada data |

## Bug yang ditemukan oleh validasi ini (bukan oleh tes sebelumnya)
1. `Soldier` mengalikan waktu dengan `tempo` tetapi waktu tembakan/reaksi tidak: kilatan dan reaksi meleset hingga 567 ms pada prajurit bertempo ≠1 (R1–R3). Sekarang satu fungsi `solveRigScene` untuk video dan validator.
2. Blend walk→aim memadukan posisi kaki di bingkai tubuh saat tubuh masih bergerak: kaki meluncur 15–55 cm. Diganti blend koordinat dunia (`blendStop`).
3. Kuda-kuda bidik diinterpolasi mengikuti `aimK` (0,9 dtk): kaki melebar meluncur 17,8 cm/s setelah berhenti. Kini tujuan langkah tetap.
4. Ayunan kaki berakhir dengan kecepatan relatif 0: kaki "mengerem" saat tumit mendarat. Kini kurva Hermite (kecepatan tanah 0 di kedua ujung).
5. Tracer muncul setelah MG berhenti; tidak ada tracer yang mengenai prajurit yang roboh.
6. Pengukuranku sendiri sempat salah (menghitung gerak pergelangan saat tumit/ujung kaki berputar sebagai slip); diperbaiki ke titik kontak telapak.

## Keterbatasan validator
- Mengukur kinematika dari modul yang sama dengan video; tidak menilai apakah gerak terlihat NATURAL (itu lapis M).
- Ambang kontak telapak 0,7 cm dan lonjakan 1500 cm/s adalah pilihanku; bukan standar.
- Kausalitas dibuktikan secara waktu, bukan dibuktikan terbaca oleh penonton.

## Rekomendasi (keputusan visual tetap milik Angie/Dio)
- **Foreground blur kiri:** hanya 1,4–1,5% area frame dan selisih visualnya kecil (`foreground-AB.png`), tetapi pada 0–5 dtk ia bertumpuk dengan prajurit yang berjalan di belakangnya sehingga tampak seperti "bayangan ganda". Rumput dan pagar kawat sudah memberi lapisan depan. Saran: hapus sosok ini dari pembukaan.
- **Bahasa visual (catatan F Angie):** belum dikerjakan. Pandangan masih samping murni; sudut lain butuh aset baru dan menunggu keputusan setelah validasi selesai.
