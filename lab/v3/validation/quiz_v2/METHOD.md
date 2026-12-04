# Kuis v2: metode, distribusi, integritas

Status: **uji internal** (satu responden). Bukan validasi umum.

## Isi soal

Total 60 soal. Hanya konfigurasi atap 2 palka (yang disetujui).

| Bagian | Ukuran | Soal | Distribusi (by design) |
|---|---|---|---|
| A1 arah | 48 px | 1–24 | 8 samping (4 depan kiri, 4 depan kanan) + 16 tampak atas (tiap 8 arah hull muncul 2x, tiap 8 arah meriam muncul 2x) |
| A2 arah | 32 px | 25–36 | 4 samping (2/2) + 8 tampak atas (tiap arah hull 1x, tiap arah meriam 1x) |
| B1 identitas | 32 px | 1–12 | T-34, Sherman, Panzer IV masing-masing 4 (2 menghadap kiri, 2 kanan) |
| B2 identitas | 48 px | 13–24 | sama dengan B1 |

**Pengacakan:**
- `random.Random(seed)`, dengan seed 128-bit dari `os.urandom`.
- Arah meriam diseimbangkan lewat rejection sampling: hull dan meriam diacak terpisah.
- Meriam searah hull dibatasi: ≤2 kali di A1, ≤1 kali di A2. Catatan: pada Z8 tidak ada yaw permutasi yang menyeimbangkan keduanya, jadi yaw bebas per soal.
- Urutan soal diacak per blok, dengan larangan 4 jawaban/jenis sama berturut-turut.
- B1 (32 px) dikerjakan lebih dulu, untuk menghindari efek belajar dari ukuran besar.

**Perlakuan Bagian B:**
- Ketiga jenis diberi perlakuan identik: siluet satu warna, lebar bbox = ukuran soal, LANCZOS.
- Gaya warna yang berbeda (v3d vs v2) dihapus supaya jenis tidak bisa ditebak dari gaya.
- Sumber T-34 = glif v3d a.3. Sumber Sherman dan Panzer IV = model produksi v2. Keduanya **bukan referensi sejarah**, hanya pengecoh.
- Bagian B menguji bentuk siluet, bukan tone glif.

## Integritas

| Syarat | Pelaksanaan |
|---|---|
| Kunci terpisah | `/root/.wh_quiz_v2_sealed/key.json`, izin 600, folder 700, di luar repo dan scratchpad (tidak bisa dibuka aplikasi) |
| Kunci tidak dicetak | Semua skrip kuis hanya mencetak `ok`, hash, atau hasil cek ya/tidak. Lembar soal hanya PNG (tanpa SVG berisi parameter rotasi). |
| Kunci tidak bisa diganti diam-diam | SHA-256 kunci dan seed dicatat di `commitment.json` dan di-commit sebelum jawaban masuk. Pembuat soal menolak jalan bila kunci sudah ada. |
| Jawaban dulu, kunci kemudian | Jawaban disimpan ke `submission.json` lalu di-commit. Baru setelah itu kunci dibuka untuk penilaian. |
| Reproduksi | Setelah penilaian, seed dipublikasikan. `quiz_v2_make.py` dengan seed itu menghasilkan kunci yang sama, dan hash-nya bisa dicek terhadap `commitment.json`. |

## Keterbatasan (dicatat jujur)

1. Claude menulis generator dan punya akses root ke container. Pemisahan kunci adalah prosedur, bukan jaminan kriptografis terhadap Claude. Claude tidak membuka kunci sebelum jawaban dicatat.
2. Container bersifat sementara. Jika di-reclaim sebelum penilaian, kunci hilang dan kuis harus diulang dengan seed baru. Tidak ada risiko bocor, hanya risiko batal.
3. Claude melihat lembar soal (pemeriksaan render). Pengamatan itu tidak ditulis ke mana pun.
4. Satu responden = **uji internal**. Hasilnya tidak boleh disebut validasi umum. Disebut "uji buta" hanya jika prosedur di atas tidak dilanggar.
5. Sherman dan Panzer IV adalah model v2 yang akurasinya belum diaudit. Hasil identitas mengukur keterbedaan T-34 dari kedua model itu, bukan dari tank aslinya.

## Rencana evaluasi

1. Jawaban Nanda dicatat apa adanya ke `submission.json`, lalu di-commit.
2. `quiz_v2_score.py` membaca kunci dan menulis `scored.json`. Output terminal hanya agregat.
3. Laporan berisi:
   - akurasi arah samping, arah hull, arah meriam;
   - akurasi identifikasi T-34, Sherman, Panzer IV;
   - matriks kebingungan;
   - semua angka dipisah 48 px vs 32 px.
4. Analisis kesalahan berulang: jenis tertukar, arah tertukar (mis. selisih 45° vs 180°), dan apakah kesalahan terkait ukuran, jenis, atau orientasi.
5. Ambang usulan, ditetapkan **sebelum** hasil keluar:

| Kriteria | Ambang |
|---|---|
| Arah samping @48 | ≥ 7/8 |
| Arah hull @48 | ≥ 14/16 |
| Arah meriam @48 | ≥ 13/16 (toleransi 0°) |
| Identitas T-34 @48 | ≥ 4/4 |
| T-34 tertukar jenis lain @48 | 0 |
| Arah dan identitas @32 | dilaporkan saja, tanpa ambang |

   - Kalau semua ambang @48 terpenuhi, status glif 48 px bisa naik ke "APPROVED WITH LIMITATIONS (uji internal)". Integrasi registry tetap butuh persetujuan operator.
   - Jika satu ambang gagal, status tetap NOT APPROVED, ditambah diagnosis kesalahannya.
