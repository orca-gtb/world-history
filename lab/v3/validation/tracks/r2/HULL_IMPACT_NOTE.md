# Catatan dampak H1–H3 terhadap penilaian proporsi running gear (r2, 4 Des 2026)

**Status: hanya dilaporkan.** Hull dan turret TIDAK diubah, dan perubahan butuh persetujuan terpisah.
Referensi r2 tidak memperlihatkan dasar hull, karena tertutup roda, track, atau Schürzen. Karena itu baseline hull di referensi = **n/a**, dan tidak ada angka hull referensi yang ditebak.

| # | Temuan | Bukti (level) | Dampak ke penilaian running gear | Yang TIDAK bisa disimpulkan |
|---|---|---|---|---|
| H1 | Panzer IV v2: dasar hull 54 cm di atas tanah. Sumber menyebut ground clearance 40 cm | R-PZ4-RU (tersier) | Puncak roda lab ada di 50,5 cm, jadi dengan hull di 54 cm roda tampak menggantung di bawah hull dengan celah ±3,5 cm. Kalau clearance 40 cm benar, dasar hull seharusnya **di antara** roda (di bawah puncak roda), dan proporsi "tinggi running gear yang terlihat" di aset sekarang terlalu besar. Penilaian visual keseimbangan gear/hull Panzer IV belum bisa final | Apakah 40 cm diukur ke dasar hull atau ke titik terendah lain (tidak dijelaskan di sumber) |
| H2 | Panzer IV v2: tinggi total −0,7 % sampai −6,7 % dari 2,68 m, tergantung titik ukur | `staging_review/PANZER_IV_V2_AUDIT.md` §3 (tersier, 1 sumber) | Kalau tinggi kurang, rasio tinggi running gear / tinggi total tampak lebih besar daripada aslinya, paling banyak sekitar 7 %. Ini masih lebih kecil dari ketidakpastian ukur ujung sproket/idler r2 (±5–7 cm ≈ 2–3 % dari tinggi, setelah bacaan ulang ujung). Pengaruhnya ke kesimpulan r2: kecil | Titik ukur tinggi resmi (kubah vs atap turret) |
| H3 | Sherman v2: hull/dek mungkin terlalu rendah | Kesan dari foto (tanpa sumber). **Data baru r2:** TM 9-759 (primer, OCR) mencantumkan ground clearance M4A3 **17 in = 43,2 cm**; dasar hull v2 ada di **56 cm** | Dasar hull v2 justru 12,8 cm **lebih tinggi** dari ground clearance primer, jadi celah hull–roda di aset bisa terlalu besar. Ini searah dengan temuan r2 bahwa hub roda lab (33 cm) lebih tinggi dari ref (27–29 cm). Kesimpulan "dek terlalu rendah" tetap **belum bersumber**. Kalau dasar hull turun sementara tinggi total tetap, hull akan tampak lebih tinggi, bukan lebih rendah | Apakah 17 in mengacu ke dasar hull atau ke bagian suspensi/VVSS. M4A3 vs varian aset (M4 VVSS awal) bisa beda |

## Implikasi untuk keputusan

1. Selisih running gear r2 yang paling besar tidak bergantung pada hull. Itu posisi sproket/idler terhadap roda (Panzer IV dan Sherman), yang diukur relatif terhadap hub roda.
2. Tinggi hub roda di atas tanah dan celah hull–roda **bergantung** pada H1/H3. Kalau suatu saat ada persetujuan mengubah hull, besaran ini harus dinilai ulang bersama, bukan terpisah.
3. Rekomendasi: H1 dan H3 punya angka bersumber (tersier dan primer). Keduanya kandidat tugas audit hull terpisah, kalau Nanda mengizinkan. Itu di luar cakupan track.
