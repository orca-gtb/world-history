# PHASE 2.5 REPORT: Human Perceptual Voice Profiling

Tanggal: 2026-12-02 · Cabang `ccr-af11a6a5-wrpttp` · Status: **paket siap dengar; hasil manusia BELUM ADA.**

## 1. Ringkasan

| bagian | status | keluaran |
|---|---|---|
| Scope A: 14 sampel andal | **Siap dikerjakan operator** | `PHASE2_5_REVIEW_PACK.md`, `PHASE2_5_REVIEW_TEMPLATE.csv`, reel 2:08 + 14 klip (lokal) |
| Scope B: perluasan kandidat | **Kandidat siap**, 5 batch kecil, belum didengar | `PHASE2_5_CANDIDATE_EXPANSION.md`, template per batch, klip + reel per batch (lokal) |
| Scope C: evaluasi arketipe | **Aturan ditetapkan, menunggu hasil Scope A** | §4 di bawah, evaluator `scripts/voicelib-phase2_5-evaluate.py` (teruji pada data sintetis; keluaran dihapus) |

Tidak ada penilaian manusia baru yang dicatat dalam fase ini. **Timbre, aksen, artikulasi, energi, gaya penyampaian, jumlah pembicara, dan kesan karakter tetap BELUM TERVERIFIKASI** sampai operator mengisi template. Tidak ada status HUMAN-VERIFIED baru yang saya tulis.

## 2. Scope A: yang dikerjakan

- **Audit**: 14 sampel = REFERENCE-V1 dengan keandalan TINGGI (8) atau SEDANG (6) di `VOICE_SAMPLE_INDEX.csv`; HR-034 (CAUTION) tidak termasuk. Daftar tidak diubah.
- **Klip**: segmen target katalog ± 0,15 dtk, **tanpa suara tetangga**. Alasan: penilaian timbre/aksen tidak boleh tercampur suara lain; konteks tetap tersedia lewat klip reel Phase 1B (kolom `reel_clip` di indeks).
- **Nomor urut A01–A14, urutan diacak (seed 20261203)**: operator tidak perlu mengingat HR ID, dan tidak menilai berkelompok per sumber. Pemetaan nomor → HR ada di lembar dengar.
- **Reel 2:08**: tiap sampel didahului satu bip, diputar **dua kali** (jeda 1,2 dtk) lalu hening 2 dtk. Posisi bip terukur di file jadi cocok dengan manifest (selisih 0,000 dtk).
- **Tidak ada angka ukur di lembar dengar** (F0, level, dll.) agar tidak memengaruhi penilaian (priming). Angka tetap ada di indeks Phase 2.
- **Template**: 7 kolom penilaian sesuai brief + kolom opsional faksi (hanya jika operator mengenali dari suara). Semua kolom boleh kosong atau TIDAK-YAKIN; kosong tidak dianggap jawaban.

Catatan teknis untuk pembaca hasil (bukan untuk operator):
- A12 (HR-043): Scribe menandai ucapan tak tertranskripsi di atas segmen ini; kemungkinan >1 suara. Perhatikan jawaban *speaker_count*.
- A07 (HR-023) dan A12 (HR-043) berdurasi 3,9–4,1 dtk, mendekati batas keandalan SEDANG.

| nomor | HR | kelompok | fungsi komunikasi [INFERENCE] | keandalan |
|---|---|---|---|---|
| A01 | HR-012 | Wehrmacht | Other / Unknown | TINGGI |
| A02 | HR-021 | Soviet | Movement, Under Fire | TINGGI |
| A03 | HR-020 | US | Command | TINGGI |
| A04 | HR-033 | Active Skill | Combat, Active Skill | SEDANG |
| A05 | HR-022 | Soviet | Acknowledgment, Reload / Preparation, Command, Movement | TINGGI |
| A06 | HR-032 | Soviet | Reload / Preparation | SEDANG |
| A07 | HR-023 | Soviet | Other / Unknown, Acknowledgment, Reload / Preparation | SEDANG |
| A08 | HR-006 | US | Other / Unknown | SEDANG |
| A09 | HR-024 | Active Skill | Reinforcement, Command, Reload / Preparation, Active Skill | TINGGI |
| A10 | HR-027 | Ostheer | Reload / Preparation | TINGGI |
| A11 | HR-017 | US | Acknowledgment, Vehicle Communication | TINGGI |
| A12 | HR-043 | Active Skill | Reload / Preparation, Vehicle Communication, Active Skill | SEDANG |
| A13 | HR-001 | Wehrmacht | Enemy Spotted / targeting | TINGGI |
| A14 | HR-009 | Active Skill | Command, Combat | SEDANG |

## 3. Scope B: yang dikerjakan

- Sumber: 128 baris Phase 1B `MATCH_ALIGNED`. Saringan teknis seketat triage → **56 lolos**: Ostheer 18, Soviet 17, Wehrmacht 12, US 7, Active 2. Alasan gugur terbanyak: keandalan RENDAH (46), ≥ 2 segmen di jendela (15), clipping (7).
- Terpilih **24 kandidat** (Ostheer 8, Wehrmacht 6, US 4, Soviet 4, Active 2), urutan prioritas sesuai brief. Dipilih untuk menutup celah fungsi komunikasi per kelompok dan variasi nada, bukan untuk jumlah. Active hanya diambil yang menambah fungsi.
- 5 batch terpisah, masing-masing dengan reel dan template sendiri, **disarankan satu batch per sesi**:

| batch | kelompok | kandidat | reel |
|---|---|---|---|
| B1 | Ostheer | 8 | 1:08 |
| B2 | Wehrmacht | 6 | 0:43 |
| B3 | US | 4 | 0:30 |
| B4 | Soviet | 4 | 0:34 |
| B5 | Active Skill | 2 | 0:21 |

- **Celah yang tidak bisa ditutup Scope B**: korban, berlindung, isi ulang, mundur, radio. Tidak ada di 128 baris; butuh desain original.
- Kandidat **belum didengar** siapa pun; mereka bukan sampel library sampai operator menilainya.

## 4. Scope C: evaluasi arketipe (aturan ditetapkan SEBELUM ada hasil)

Hipotesis dari Production Guidelines §4. Tidak satu pun ditetapkan sebagai standar final oleh fase ini.

| arketipe | sampel Scope A | F0 median terukur (Hz, AUDIO-MEASURED) |
|---|---|---|
| Perintah / seruan tempur | A03 (HR-020), A14 (HR-009), A04 (HR-033), A02 (HR-021) | 231.9, 320.0, 238.8, 237.1 |
| Konfirmasi / siap | A10 (HR-027), A05 (HR-022), A06 (HR-032), A11 (HR-017) | 145.5, 179.8, 179.8, 313.7 |
| Laporan pengamatan / sasaran | A13 (HR-001) | 207.8 |

**Prediksi yang diuji** (dari data terukur): kelompok perintah punya F0 lebih tinggi. Perhatikan HR-017 (konfirmasi, F0 sekitar 314 Hz) yang bertentangan dengan pola itu; hasil dengar akan menunjukkan apakah F0 menandai "seruan" atau hanya nada sampel.

**Aturan keputusan** (dipakai oleh evaluator; energy = skala 1–5 operator; delivery dikelompokkan *keras/perintah* vs *konfirmasi/laporan*):

| hipotesis | DUKUNG | KOREKSI | TOLAK | BELUM-CUKUP |
|---|---|---|---|---|
| H1+H2: perintah/seruan lebih bertenaga dari konfirmasi/siap, dan label delivery sesuai | median energy perintah ≥ konfirmasi + 1, dan ≥ 3 dari 4 sampel tiap kelompok berlabel sesuai | selisih > 0 tetapi < 1, atau label sesuai < 3 dari 4 | selisih ≤ 0 | < 3 sampel dinilai energinya di salah satu kelompok |
| H3: laporan pengamatan jelas dan informatif, tanpa dramatisasi | evaluasi deskriptif | — | — | **< 3 sampel dinilai**. Scope A hanya punya 1 (HR-001); Scope B menambah 2 kandidat (ostheer-vS11 di B1, soviet-vS17 di B4) |
| Uji proksi: F0 sebagai penanda energi | Spearman ρ ≥ 0,5 | — | ρ < 0,3 berarti F0 tidak dipakai sebagai penanda energi | n < 6 |

Dengan n = 4 per kelompok, hasil adalah **indikasi**. Keputusan menetapkan atau mengubah arketipe tetap pada Angie dan Nanda.

Menjalankan evaluasi setelah hasil masuk: `python3 scripts/voicelib-phase2_5-evaluate.py <scopeA-results.csv> [batch...]`.

## 5. Keterbatasan

- AI tidak mendengar; semua yang dilaporkan adalah ukuran sinyal, caption, dan transkrip. Karakter vokal hanya akan bertambah dari penilaian operator.
- Penilaian operator didasarkan pada keakraban dengan game, yang menguntungkan identifikasi tetapi bisa membawa bias (mengenali karakter dari ingatan, bukan dari suara di klip). Kolom faksi sengaja opsional dan terpisah dari kolom suara.
- Klip tanpa konteks memudahkan menilai suara tetapi menghilangkan petunjuk situasi; delivery "command" vs "acknowledgment" bisa lebih sulit dinilai dari klip 1–2 dtk.
- n kecil: 14 sampel untuk profil, 4 per kelompok arketipe, 1 untuk laporan pengamatan. Tidak ada uji statistik yang sah untuk kesimpulan yang kuat.
- Kelelahan: audio reel hanya 2 menit, tetapi menilai 7 kolom per sampel memakan waktu lebih lama; semua kolom opsional agar operator tidak terdorong menebak.
- Kandidat Scope B dipilih dengan aturan teknis dan fungsi caption (INFERENCE); fungsi sebenarnya belum diverifikasi.

## 6. Pekerjaan lanjutan

| urutan | pekerjaan | pemilik |
|---|---|---|
| 1 | Dengar dan isi Scope A (≈ 15–25 menit) | operator |
| 2 | Jalankan evaluator arketipe; perbarui Library v1 → v1.1 dengan kolom HUMAN-VERIFIED | Claude |
| 3 | Dengar Batch B1 (Ostheer), lalu B2–B5 sesuai kesempatan; boleh berhenti kapan saja | operator |
| 4 | Evaluasi Angie atas library v1.1 dan arketipe | Angie |
| 5 | Voice Identity Bible hanya setelah 1–4 dan keputusan Angie | belum dimulai |

## 7. Provenance dan integritas

- Data Phase 1B dan Phase 2 tidak diubah (skrip hanya membaca). Hasil manusia akan masuk ke `voice-library/metadata/phase2_5/human-review/` sebagai berkas baru.
- Berkas commit tidak memuat teks game. Klip dan reel hanya lokal (`voice-library/reference/phase2_5/`).
- Skrip: `voicelib-phase2_5-scopeA.py`, `voicelib-phase2_5-scopeB.py`, `voicelib-phase2_5-evaluate.py`.

Tidak ada Voice Identity Bible, produksi ElevenLabs, atau kloning suara dalam fase ini.
