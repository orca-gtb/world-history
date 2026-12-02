# PHASE 2.5 · Scope B: Perluasan Kandidat

Tujuan: memperluas cakupan Voice Reference Library v1 dengan sampel **baru** dari 128 baris Phase 1B yang cocok waktu, dalam **batch kecil dan terpisah**. Bukan mengambil semua 128. Tidak ada teks game di dokumen ini.

Label bukti: AUDIO-MEASURED (ukuran sinyal), TRANSCRIPT (Scribe), VISUAL (caption/kartu), INFERENCE (aturan pemilihan). **Semua kandidat BELUM didengar manusia**; mereka kandidat, bukan sampel library.

## 1. Saringan teknis (sama ketatnya dengan triage Phase 1B)

Dari 128 baris `MATCH_ALIGNED`, **56 lolos** saringan. Alasan gugur (satu alasan pertama per baris):

| alasan gugur | jumlah |
|---|---|
| keandalan RENDAH | 46 |
| >=2 segmen di jendela caption | 15 |
| clipping >= 0,2% | 7 |
| event musik/vokal/ucapan-tak-tertranskripsi | 3 |
| latar > -60 dBFS | 1 |

Syarat lolos: keandalan ukur TINGGI/SEDANG (durasi ≤ 4,5 dtk, porsi bersuara ≥ 0,25, jenis ucapan), tepat 1 segmen suara di jendela caption, latar di sekitar ucapan ≤ −60 dBFS, clipping < 0,2%, jarak ke segmen tetangga ≥ 0,4 dtk, tidak ada event musik/vokal non-ucapan/ucapan tak tertranskripsi di atas ucapan, ≤ 1 unit dialog Scribe di rentang, bukan di sisipan non-game, teks beda dari sampel library.

Mengapa ketat: tujuan Scope B adalah sampel **bersih** untuk dinilai telinga, bukan inventaris lengkap. Baris yang gugur bukan berarti buruk; banyak yang hanya terlalu bercampur untuk dinilai timbre-nya.

## 2. Cara memilih (INFERENCE)

Greedy per kelompok sumber dengan urutan prioritas brief: Ostheer → Wehrmacht → US → Soviet → Active Skill (hanya jika menambah fungsi). Skor kandidat = bobot fungsi komunikasi **yang belum terwakili** di library untuk kelompok itu (Enemy Spotted, Casualty, Under Fire, Reinforcement = bobot tertinggi; Other = terendah) + variasi tipe kartu + keandalan TINGGI − penalti bila nada median mirip kandidat yang sudah dipilih (variasi suara). Teks unik; tidak ada baris dengan teks yang sama dengan sampel library.

## 3. Batch

| batch | kelompok | jumlah | reel (menit) | template |
|---|---|---|---|---|
| B1 | Ostheer | 8 | 1:07.60 | `scopeB/PHASE2_5_SCOPEB_BATCH1_TEMPLATE.csv` |
| B2 | Wehrmacht | 6 | 0:42.90 | `scopeB/PHASE2_5_SCOPEB_BATCH2_TEMPLATE.csv` |
| B3 | US | 4 | 0:30.10 | `scopeB/PHASE2_5_SCOPEB_BATCH3_TEMPLATE.csv` |
| B4 | Soviet | 4 | 0:33.70 | `scopeB/PHASE2_5_SCOPEB_BATCH4_TEMPLATE.csv` |
| B5 | Active Skill | 2 | 0:21.00 | `scopeB/PHASE2_5_SCOPEB_BATCH5_TEMPLATE.csv` |

Saran: satu batch per sesi dengar (2–4 menit). Mulai dari B1 (Ostheer). Tiap batch punya reel dan klip sendiri (lokal) dan diperlakukan terpisah; tidak perlu semuanya dalam satu hari.

### Batch 1: Ostheer (8 kandidat)

| no | ID visual | segmen target [AUDIO-MEASURED] | durasi (dtk) | keandalan | fungsi komunikasi [INFERENCE dari caption] | kartu [VISUAL] | bahasa [VISUAL] | alasan dipilih [INFERENCE] |
|---|---|---|---|---|---|---|---|---|
| B1-01 | ostheer-vS25 | ostheer-031 | 3.19 | SEDANG | Reinforcement | kendaraan | German | menambah fungsi: Reinforcement |
| B1-02 | ostheer-vS11 | ostheer-013 | 1.2 | TINGGI | Enemy Spotted / targeting | infanteri/regu | German | menambah fungsi: Enemy Spotted / targeting |
| B1-03 | ostheer-vS09 | ostheer-010 | 1.41 | TINGGI | Reload / Preparation | bangunan/tenda/bunker | German | variasi nada/tipe kartu |
| B1-04 | ostheer-vS37 | ostheer-044 | 1.46 | TINGGI | Other / Unknown | kartu potret bingkai ungu | German | menambah fungsi: Other / Unknown |
| B1-05 | ostheer-vS24 | ostheer-030 | 2.74 | SEDANG | Reload / Preparation, Vehicle Communication | kendaraan | German | menambah fungsi: Vehicle Communication |
| B1-06 | ostheer-vS06 | ostheer-007 | 1.16 | TINGGI | Acknowledgment | infanteri/regu | German | menambah fungsi: Acknowledgment |
| B1-07 | ostheer-vS17 | ostheer-019 | 3.35 | SEDANG | Combat | kendaraan | German | menambah fungsi: Combat |
| B1-08 | ostheer-vS08 | ostheer-009 | 1.11 | TINGGI | Command, Movement | infanteri/regu | German | menambah fungsi: Command, Movement |

### Batch 2: Wehrmacht (6 kandidat)

| no | ID visual | segmen target [AUDIO-MEASURED] | durasi (dtk) | keandalan | fungsi komunikasi [INFERENCE dari caption] | kartu [VISUAL] | bahasa [VISUAL] | alasan dipilih [INFERENCE] |
|---|---|---|---|---|---|---|---|---|
| B2-01 | wehrmacht-vS30 | wehrmacht-034 | 1.12 | TINGGI | Reload / Preparation | infanteri/regu | German | variasi nada/tipe kartu |
| B2-02 | wehrmacht-vS25 | wehrmacht-029 | 1.75 | TINGGI | Command, Movement | infanteri/regu | German | menambah fungsi: Command, Movement |
| B2-03 | wehrmacht-vS11 | wehrmacht-009 | 1.7 | TINGGI | Combat | kendaraan | German | variasi nada/tipe kartu |
| B2-04 | wehrmacht-vS14 | wehrmacht-016 | 1.01 | SEDANG | Acknowledgment | infanteri/regu | German | menambah fungsi: Acknowledgment |
| B2-05 | wehrmacht-vS26 | wehrmacht-030 | 1.03 | TINGGI | Reload / Preparation, Casualty / medis | infanteri/regu | German | menambah fungsi: Reload / Preparation, Casualty / medis |
| B2-06 | wehrmacht-vS27 | wehrmacht-031 | 1.19 | TINGGI | Command, Movement | infanteri/regu | German | variasi nada/tipe kartu |

### Batch 3: US (4 kandidat)

| no | ID visual | segmen target [AUDIO-MEASURED] | durasi (dtk) | keandalan | fungsi komunikasi [INFERENCE dari caption] | kartu [VISUAL] | bahasa [VISUAL] | alasan dipilih [INFERENCE] |
|---|---|---|---|---|---|---|---|---|
| B3-01 | us-vS33 | us-035 | 3.02 | SEDANG | Acknowledgment, Movement | kendaraan | English | variasi nada/tipe kartu |
| B3-02 | us-vS06 | us-008 | 1.06 | TINGGI | Combat | meriam/senjata tarik/pos senjata | English | variasi nada/tipe kartu |
| B3-03 | us-vS02 | us-002 | 0.68 | TINGGI | Reload / Preparation | infanteri/regu | English | menambah fungsi: Reload / Preparation |
| B3-04 | us-vS41 | us-042 | 1.2 | TINGGI | Acknowledgment, Movement | kartu potret bingkai ungu | English | variasi nada/tipe kartu |

### Batch 4: Soviet (4 kandidat)

| no | ID visual | segmen target [AUDIO-MEASURED] | durasi (dtk) | keandalan | fungsi komunikasi [INFERENCE dari caption] | kartu [VISUAL] | bahasa [VISUAL] | alasan dipilih [INFERENCE] |
|---|---|---|---|---|---|---|---|---|
| B4-01 | soviet-vS09 | soviet-008 | 1.68 | TINGGI | Combat | infanteri/regu | Russian | menambah fungsi: Combat |
| B4-02 | soviet-vS28 | soviet-032 | 2.19 | TINGGI | Reload / Preparation, Reinforcement, Active Skill | kendaraan | Russian | menambah fungsi: Reinforcement, Active Skill |
| B4-03 | soviet-vS22 | soviet-025 | 3.18 | SEDANG | Acknowledgment, Vehicle Communication | kendaraan | Russian | menambah fungsi: Vehicle Communication |
| B4-04 | soviet-vS17 | soviet-020 | 0.69 | TINGGI | Enemy Spotted / targeting | infanteri/regu | Russian | menambah fungsi: Enemy Spotted / targeting |

### Batch 5: Active Skill (2 kandidat)

| no | ID visual | segmen target [AUDIO-MEASURED] | durasi (dtk) | keandalan | fungsi komunikasi [INFERENCE dari caption] | kartu [VISUAL] | bahasa [VISUAL] | alasan dipilih [INFERENCE] |
|---|---|---|---|---|---|---|---|---|
| B5-01 | active-vS10 | active-011 | 2.31 | SEDANG | Acknowledgment, Active Skill | ikon skill aktif | English | menambah fungsi: Acknowledgment |
| B5-02 | active-vS04 | active-004 | 3.63 | SEDANG | Other / Unknown, Active Skill | ikon skill aktif | German | menambah fungsi: Other / Unknown |

## 4. Cakupan fungsi komunikasi: sebelum vs sesudah (jumlah baris per fungsi)

Sebelum = library v1 (REFERENCE-V1 + CAUTION); sesudah = + kandidat Scope B (jika semua lolos dengar). Kandidat yang gugur di sesi dengar mengurangi angka ini.

**Ostheer**: Acknowledgment 0→1; Movement 0→1; Combat 0→1; Reload / Preparation 1→3; Command 0→1; Enemy Spotted / targeting 0→1; Vehicle Communication 0→1; Reinforcement 0→1

**Wehrmacht**: Acknowledgment 0→1; Movement 0→2; Combat 1→2; Reload / Preparation 0→2; Casualty / medis 0→1; Command 0→2

**US**: Acknowledgment 1→3; Movement 2→4; Combat 3→4; Reload / Preparation 0→1

**Soviet**: Acknowledgment 2→3; Combat 0→1; Reload / Preparation 3→4; Enemy Spotted / targeting 0→1; Vehicle Communication 0→1; Reinforcement 0→1; Active Skill 0→1

**Active Skill**: Acknowledgment 0→1; Active Skill 6→8

## 5. Yang tidak dapat ditutup oleh Scope B

- **Casualty (korban), Under Fire, isi ulang, mundur, radio**: nyaris tidak ada di 128 baris. Tidak ada kandidat yang bisa menutup celah ini; butuh desain original (lihat Production Guidelines §4).
- Kelompok Active Skill: hanya 2 baris di 128 cocok-waktu yang bersih; diambil hanya bila menambah fungsi.
- Cakupan Ostheer di v1 adalah 1 sampel; pool bersih Ostheer 18 baris, sehingga B1 memberi hingga 8 kandidat baru.

## 6. Cadangan

Pool bersih 56; terpilih 24; cadangan 32 (hanya di berkas lokal `reference/phase1b/scopeB_pool.json`). Cadangan dipakai jika kandidat gugur di sesi dengar.

## 7. Provenance

- Pool dihitung dari `reference/phase1b/analysis.json` (MATCH_ALIGNED), `metadata/reference-segments.json`, transkrip Scribe, dan audio sumber. Skrip: `scripts/voicelib-phase2_5-scopeB.py`.
- Klip dan reel batch: `voice-library/reference/phase2_5/scopeB/batch<N>/` (lokal, tidak di-commit).
- Hasil dengar masuk ke `voice-library/metadata/phase2_5/human-review/scopeB-batch<N>-results-YYYY-MM-DD.csv`; data sumber tidak ditimpa.
