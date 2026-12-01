# Audio Sample Triage: 48 item Human Audio Review Pack

Phase 1B · tujuan: memilih **sampel suara yang berguna** sebagai referensi karakter vokal, bukan memutuskan teks yang benar. Semua keputusan di bawah berasal dari **analisis teknis** (AUDIO-MEASURED + INFERENCE). **Tidak ada item yang sudah didengar atau diverifikasi secara subjektif.**

Data sumber tidak diubah (review-pack/items.json, katalog segmen, transkrip, lines.json, analysis.json). Hasil di `reference/phase1b/triage.json` (lokal) dan dokumen ini.

## 1. Ringkasan

| kategori | jumlah |
|---|---|
| KEEP CANDIDATE | 17 |
| HUMAN CHECK | 26 |
| ELIMINATE | 5 |
| **total** | 48 |

Faksi semua item = **belum dikonfirmasi**: video asal hanya petunjuk, dan video Active memuat baris semua faksi (UNKNOWN). Label faksi diisi telinga manusia. KEEP berarti bersih secara teknis, **bukan** faksi/identitas terkonfirmasi.

## 2. Aturan (dikalibrasi pada 128 baris yang cocok-waktu di Phase 1B)

Ambang diturunkan dari populasi pembanding, bukan tebakan. Dua flag awal ternyata tidak membedakan (41% baris sehat "tertimpa event SFX Scribe", 27% porsi bersuara < 0,25), jadi diturunkan menjadi info saja.

| aturan | dasar pembanding | keputusan |
|---|---|---|
| materi bersuara (durasi × porsi bersuara) < 0,20 dtk | p10 = 0,36 dtk | ELIMINATE |
| tidak ada segmen suara di jendela caption maupun di waktu unit Scribe terkait (±3 dtk) | — | ELIMINATE |
| clipping ≥ 5% sampel | tidak pernah | ELIMINATE |
| materi bersuara 0,20–0,50 dtk | p10 0,36 · p25 0,58 | HUMAN CHECK |
| clipping 0,5–5% | p90 = 0,2% | HUMAN CHECK |
| porsi bersuara < 0,12 | p10 = 0,12 | HUMAN CHECK |
| ≥ 2 segmen suara / ≥ 2 unit dialog Scribe di jendela | 14% | HUMAN CHECK (overlap/baris tetangga) |
| Scribe menandai MUSIC / vokal non-ucapan / ucapan tak tertranskripsi di atas ucapan | — | HUMAN CHECK |
| label bahasa caption ≠ bahasa Scribe, atau Scribe mendengar ≥ 2 bahasa | — | HUMAN CHECK (suara faksi/baris lain ikut) |
| latar di sekitar ucapan > −60 dBFS | umumnya −120 (hening digital) | HUMAN CHECK |
| kartu tanpa caption, sisipan non-game | VISUAL | HUMAN CHECK |
| event SFX/noise Scribe di rentang ucapan | 41% (tidak membedakan) | info saja |

Mismatch caption vs Scribe **tidak** dipakai sebagai alasan eliminasi.

Segmen utama = segmen dengan materi bersuara terbanyak **di jendela caption** [awal − 2,5 dtk, akhir + 0,5 dtk]. Hanya jika jendela itu kosong, dipakai segmen yang tumpang tindih dengan unit Scribe terkait dalam ±3 dtk (deteksi caption kadang terlambat mulai).

Koreksi selama triage (transparansi): (1) dua flag awal dibuang setelah kalibrasi; (2) us-vS03 sempat ELIMINATE karena caption terdeteksi terlambat, padahal ada segmen ucapan us-004 tepat di waktu Scribe → kini HUMAN CHECK; (3) pencarian cadangan sempat mengambil segmen caption tetangga di video Active (timestamp Scribe memanjang) → dibatasi ±3 dtk dan hanya dipakai bila jendela caption kosong.

## 3. Daftar per item

### KEEP CANDIDATE (17)

| item | ID visual | ID Scribe | video | jenis HAR | segmen utama [AUDIO-MEASURED] | bersuara (dtk) | latar (dBFS) | clipping | faksi | alasan [INFERENCE] |
|---|---|---|---|---|---|---|---|---|---|---|
| HR-001 | wehrmacht-vS39 | wehrmacht-u041 | Wehrmacht | TEXT CONFLICT | wehrmacht-043 | 1.32 | -120.0 | 0.28% | belum dikonfirmasi (sumber video: Wehrmacht) | 1 segmen suara, latar -120 dBFS, 1.32 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-012 | wehrmacht-vS18 | wehrmacht-u016 | Wehrmacht | SIMILAR BUT DIFFERENT | wehrmacht-020 | 1.12 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Wehrmacht) | 1 segmen suara, latar -120 dBFS, 1.12 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-034 | wehrmacht-vS31 | - | Wehrmacht | NOT IN SCRIBE | wehrmacht-035 | 0.84 | -120.0 | 0.35% | belum dikonfirmasi (sumber video: Wehrmacht) | 1 segmen suara, latar -120 dBFS, 0.84 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-027 | ostheer-vS14 | ostheer-u019 | Ostheer | SHIFTED / MERGED | ostheer-016 | 1.1 | -72.3 | 0.00% | belum dikonfirmasi (sumber video: Ostheer) | 1 segmen suara, latar -72 dBFS, 1.1 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-006 | us-vS36 | us-u059 | US | TEXT CONFLICT | us-037 | 0.92 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 0.92 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-016 | us-vS08 | us-u013 | US | SIMILAR BUT DIFFERENT | us-010 | 0.56 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 0.56 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-017 | us-vS20 | us-u036 | US | SIMILAR BUT DIFFERENT | us-025 | 0.76 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 0.76 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-019 | us-vS27 | us-u047 | US | SIMILAR BUT DIFFERENT | us-032 | 0.72 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 0.72 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-020 | us-vS42 | us-u067 | US | SIMILAR BUT DIFFERENT | us-043 | 0.63 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 0.63 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-031 | us-vS44 | us-u071 | US | SHIFTED / MERGED | us-045 | 2.72 | -120.0 | 0.01% | belum dikonfirmasi (sumber video: US) | 1 segmen suara, latar -120 dBFS, 2.72 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-021 | soviet-vS06 | soviet-u004 soviet-u006 | Soviet | SIMILAR BUT DIFFERENT | soviet-005 | 0.79 | -78.2 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | 1 segmen suara, latar -78 dBFS, 0.79 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-023 | soviet-vS39 | soviet-u043 | Soviet | SIMILAR BUT DIFFERENT | soviet-046 | 2.39 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | 1 segmen suara, latar -120 dBFS, 2.39 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-032 | soviet-vS08 | soviet-u006 | Soviet | SHIFTED / MERGED | soviet-007 | 0.59 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | 1 segmen suara, latar -120 dBFS, 0.59 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-009 | active-vS32 | active-u029 | Active Skill | TEXT CONFLICT | active-021 | 0.69 | -120.0 | 0.44% | UNKNOWN | 1 segmen suara, latar -120 dBFS, 0.69 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-040 | active-vS12 | - | Active Skill | NOT IN SCRIBE | active-013 | 1.01 | -120.0 | 0.19% | UNKNOWN | 1 segmen suara, latar -120 dBFS, 1.01 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-042 | active-vS28 | - | Active Skill | NOT IN SCRIBE | active-017 | 1.27 | -120.0 | 0.30% | UNKNOWN | 1 segmen suara, latar -120 dBFS, 1.27 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |
| HR-045 | active-vS29 | active-u023 | Active Skill | PARTIAL NOT IN SCRIBE | active-018 | 1.14 | -120.0 | 0.35% | UNKNOWN | 1 segmen suara, latar -120 dBFS, 1.14 dtk bersuara, tanpa clipping/overlap/bahasa campur terukur |

### HUMAN CHECK (26)

| item | ID visual | ID Scribe | video | jenis HAR | segmen utama [AUDIO-MEASURED] | bersuara (dtk) | latar (dBFS) | clipping | faksi | alasan [INFERENCE] |
|---|---|---|---|---|---|---|---|---|---|---|
| HR-013 | wehrmacht-vS29 | wehrmacht-u030 wehrmacht-u031 | Wehrmacht | SIMILAR BUT DIFFERENT | wehrmacht-033 | 0.89 | -120.0 | 0.19% | belum dikonfirmasi (sumber video: Wehrmacht) | 2 unit dialog Scribe di jendela; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-035 | wehrmacht-vS36 | - | Wehrmacht | NOT IN SCRIBE | wehrmacht-040 | 0.39 | -120.0 | 0.17% | belum dikonfirmasi (sumber video: Wehrmacht) | materi bersuara pendek 0.39 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-046 | wehrmacht-vX01 | wehrmacht-u047 | Wehrmacht | CARD WITHOUT CAPTION | wehrmacht-048 | 4.52 | -52.5 | 0.91% | UNKNOWN | latar -52 dBFS (tidak hening penuh); clipping 0.91% (di atas p90 pembanding): cek distorsi; Scribe menandai MUSIC, VOCAL_NONSPEECH menimpa ucapan; dekat/di dalam sisipan non-game (VISUAL); kartu tanpa caption: isi dan asal suara belum diketahui |
| HR-014 | ostheer-vS05 | ostheer-u006 | Ostheer | SIMILAR BUT DIFFERENT | ostheer-006 | 0.22 | -74.7 | 0.00% | belum dikonfirmasi (sumber video: Ostheer) | materi bersuara pendek 0.22 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-015 | ostheer-vS33 | ostheer-u048 | Ostheer | SIMILAR BUT DIFFERENT | ostheer-040 | 0.43 | -120.0 | 0.03% | belum dikonfirmasi (sumber video: Ostheer) | porsi bersuara 0.09 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-002 | us-vS09 | us-u015 | US | TEXT CONFLICT | us-011 | 0.78 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | porsi bersuara 0.08 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-003 | us-vS18 | us-u033 | US | TEXT CONFLICT | us-021 | 0.48 | -41.1 | 0.00% | belum dikonfirmasi (sumber video: US) | latar sekitar ucapan -41 dBFS (ada musik/efek, bukan hening); 3 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap; porsi bersuara 0.11 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.48 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai EVENT_OTHER, SFX di rentang ucapan (umum: 41% pembanding) |
| HR-004 | us-vS25 | us-u045 | US | TEXT CONFLICT | us-030 | 0.63 | -67.4 | 0.62% | belum dikonfirmasi (sumber video: US) | clipping 0.62% (di atas p90 pembanding): cek distorsi; 2 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap; info: Scribe menandai EVENT_OTHER, SFX di rentang ucapan (umum: 41% pembanding) |
| HR-005 | us-vS35 | us-u057 us-u058 | US | TEXT CONFLICT | us-036 | 3.55 | -120.0 | 0.01% | belum dikonfirmasi (sumber video: US) | 2 unit dialog Scribe di jendela; bahasa campur menurut Scribe: DE/EN; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding); label bahasa caption EN (VISUAL) tetapi Scribe mendengar DE/EN: kemungkinan suara faksi/baris lain ikut |
| HR-018 | us-vS22 | us-u039 | US | SIMILAR BUT DIFFERENT | us-027 | 0.41 | -67.3 | 0.12% | belum dikonfirmasi (sumber video: US) | porsi bersuara 0.07 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.41 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-028 | us-vS03 | us-u004 | US | SHIFTED / MERGED | us-004 | 0.43 | -115.0 | 0.00% | belum dikonfirmasi (sumber video: US) | materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| HR-029 | us-vS15 | us-u027 us-u028 | US | SHIFTED / MERGED | us-016 | 0.43 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-030 | us-vS43 | us-u069 us-u071 | US | SHIFTED / MERGED | us-044 | 1.93 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | 2 unit dialog Scribe di jendela; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding); label bahasa caption EN (VISUAL) tetapi Scribe mendengar DE: kemungkinan suara faksi/baris lain ikut |
| HR-044 | us-vS13 | us-u023 | US | PARTIAL NOT IN SCRIBE | us-015 | 0.65 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: US) | porsi bersuara 0.07 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-007 | soviet-vS15 | soviet-u016 | Soviet | TEXT CONFLICT | soviet-016 | 0.29 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | porsi bersuara 0.10 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.29 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-022 | soviet-vS35 | soviet-u037 | Soviet | SIMILAR BUT DIFFERENT | soviet-041 | 1.48 | -62.1 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | 2 unit dialog Scribe di jendela; info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-037 | soviet-vS07 | - | Soviet | NOT IN SCRIBE | soviet-006 | 0.33 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | porsi bersuara 0.11 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.33 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-038 | soviet-vS31 | - | Soviet | NOT IN SCRIBE | soviet-036 | 0.4 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | materi bersuara pendek 0.4 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai EVENT_OTHER di rentang ucapan (umum: 41% pembanding) |
| HR-039 | soviet-vS36 | - | Soviet | NOT IN SCRIBE | soviet-042 | 0.41 | -120.0 | 0.00% | belum dikonfirmasi (sumber video: Soviet) | materi bersuara pendek 0.41 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| HR-008 | active-vS06 | active-u006 active-u007 | Active Skill | TEXT CONFLICT | active-006 | 1.33 | -120.0 | 0.35% | UNKNOWN | 3 unit dialog Scribe di jendela |
| HR-010 | active-vS32b | active-u030 | Active Skill | TEXT CONFLICT | active-022 | 0.71 | -120.0 | 0.01% | UNKNOWN | Scribe menandai MUSIC menimpa ucapan |
| HR-011 | active-vS11 | active-u012 active-u019 active-u022 | Active Skill | PARTIAL CONFLICT | active-012 | 1.02 | -120.0 | 0.29% | UNKNOWN | Scribe menandai MUSIC, VOCAL_NONSPEECH menimpa ucapan; 2 unit dialog Scribe di jendela; info: Scribe menandai NOISE, SFX di rentang ucapan (umum: 41% pembanding); label bahasa caption EN (VISUAL) tetapi Scribe mendengar RU: kemungkinan suara faksi/baris lain ikut |
| HR-024 | active-vS09 | active-u011 active-u012 | Active Skill | SIMILAR BUT DIFFERENT | active-010 | 1.35 | -73.0 | 0.03% | UNKNOWN | 2 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap; 2 unit dialog Scribe di jendela |
| HR-025 | active-vS31b | active-u027 | Active Skill | SIMILAR BUT DIFFERENT | active-020 | 0.49 | -120.0 | 0.10% | UNKNOWN | Scribe menandai SPEECH_UNTRANSCRIBED menimpa ucapan; materi bersuara pendek 0.49 dtk (< 0,50; pembanding p10 0,36, p25 0,58); info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |
| HR-033 | active-vS05 | active-u008 | Active Skill | SHIFTED / MERGED | active-005 | 1.12 | -120.0 | 1.56% | UNKNOWN | clipping 1.56% (di atas p90 pembanding): cek distorsi |
| HR-043 | active-vS30 | - | Active Skill | NOT IN SCRIBE | active-019 | 1.77 | -120.0 | 0.25% | UNKNOWN | Scribe menandai SPEECH_UNTRANSCRIBED menimpa ucapan; info: Scribe menandai SFX di rentang ucapan (umum: 41% pembanding) |

### ELIMINATE (5)

| item | ID visual | ID Scribe | video | jenis HAR | segmen utama [AUDIO-MEASURED] | bersuara (dtk) | latar (dBFS) | clipping | faksi | alasan [INFERENCE] |
|---|---|---|---|---|---|---|---|---|---|---|
| HR-026 | ostheer-vS13 | ostheer-u019 | Ostheer | SHIFTED / MERGED | ostheer-015 | 0.13 | -120.0 | 0.14% | belum dikonfirmasi (sumber video: Ostheer) | materi bersuara 0.13 dtk (< 0.2; pembanding p10 = 0,36): terlalu sedikit untuk referensi karakter vokal |
| HR-047 | ostheer-vX01 | - | Ostheer | CARD WITHOUT CAPTION | ostheer-011 | 0.06 | -72.8 | 0.00% | UNKNOWN | materi bersuara 0.06 dtk (< 0.2; pembanding p10 = 0,36): terlalu sedikit untuk referensi karakter vokal |
| HR-036 | us-vS26 | - | US | NOT IN SCRIBE | us-031 | 0.07 | -67.7 | 0.13% | belum dikonfirmasi (sumber video: US) | materi bersuara 0.07 dtk (< 0.2; pembanding p10 = 0,36): terlalu sedikit untuk referensi karakter vokal |
| HR-048 | soviet-vX01 | - | Soviet | CARD WITHOUT CAPTION | soviet-011 | 0.03 | -78.9 | 0.00% | UNKNOWN | materi bersuara 0.03 dtk (< 0.2; pembanding p10 = 0,36): terlalu sedikit untuk referensi karakter vokal |
| HR-041 | active-vS21 | - | Active Skill | NOT IN SCRIBE | active-015 | 4.43 | -17.8 | 10.50% | UNKNOWN | clipping 10.5% sampel (pembanding: tidak pernah ≥5%): terdistorsi berat |

## 4. Prioritas pemeriksaan manusia

Skor = materi bersuara (maks 3 dtk) × faktor kebersihan latar ÷ (1 + 0,35 × jumlah masalah). Semakin tinggi, semakin besar peluang jadi sampel berguna setelah dicek.

| urutan | item | ID visual | video | skor | yang perlu dipastikan telinga |
|---|---|---|---|---|---|
| 1 | HR-005 | us-vS35 | US | 1.463 | 2 unit dialog Scribe di jendela; bahasa campur menurut Scribe: DE/EN; label bahasa caption EN (VISUAL) tetapi Scribe mendengar DE/EN: kemungkinan suara faksi/baris lain ikut |
| 2 | HR-043 | active-vS30 | Active Skill | 1.311 | Scribe menandai SPEECH_UNTRANSCRIBED menimpa ucapan |
| 3 | HR-030 | us-vS43 | US | 1.135 | 2 unit dialog Scribe di jendela; label bahasa caption EN (VISUAL) tetapi Scribe mendengar DE: kemungkinan suara faksi/baris lain ikut |
| 4 | HR-022 | soviet-vS35 | Soviet | 1.096 | 2 unit dialog Scribe di jendela |
| 5 | HR-008 | active-vS06 | Active Skill | 0.985 | 3 unit dialog Scribe di jendela |
| 6 | HR-033 | active-vS05 | Active Skill | 0.83 | clipping 1.56% (di atas p90 pembanding): cek distorsi |
| 7 | HR-024 | active-vS09 | Active Skill | 0.794 | 2 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap; 2 unit dialog Scribe di jendela |
| 8 | HR-013 | wehrmacht-vS29 | Wehrmacht | 0.659 | 2 unit dialog Scribe di jendela |
| 9 | HR-046 | wehrmacht-vX01 | Wehrmacht | 0.655 | latar -52 dBFS (tidak hening penuh); clipping 0.91% (di atas p90 pembanding): cek distorsi; Scribe menandai MUSIC, VOCAL_NONSPEECH menimpa ucapan; dekat/di dalam sisipan non-game (VISUAL); kartu tanpa caption: isi dan asal suara belum diketahui |
| 10 | HR-002 | us-vS09 | US | 0.578 | porsi bersuara 0.08 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan |
| 11 | HR-010 | active-vS32b | Active Skill | 0.526 | Scribe menandai MUSIC menimpa ucapan |
| 12 | HR-011 | active-vS11 | Active Skill | 0.498 | Scribe menandai MUSIC, VOCAL_NONSPEECH menimpa ucapan; 2 unit dialog Scribe di jendela; label bahasa caption EN (VISUAL) tetapi Scribe mendengar RU: kemungkinan suara faksi/baris lain ikut |
| 13 | HR-044 | us-vS13 | US | 0.481 | porsi bersuara 0.07 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan |
| 14 | HR-004 | us-vS25 | US | 0.371 | clipping 0.62% (di atas p90 pembanding): cek distorsi; 2 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap |
| 15 | HR-028 | us-vS03 | US | 0.319 | materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 16 | HR-029 | us-vS15 | US | 0.319 | materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 17 | HR-039 | soviet-vS36 | Soviet | 0.304 | materi bersuara pendek 0.41 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 18 | HR-038 | soviet-vS31 | Soviet | 0.296 | materi bersuara pendek 0.4 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 19 | HR-035 | wehrmacht-vS36 | Wehrmacht | 0.289 | materi bersuara pendek 0.39 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 20 | HR-025 | active-vS31b | Active Skill | 0.288 | Scribe menandai SPEECH_UNTRANSCRIBED menimpa ucapan; materi bersuara pendek 0.49 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 21 | HR-015 | ostheer-vS33 | Ostheer | 0.253 | porsi bersuara 0.09 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.43 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 22 | HR-018 | us-vS22 | US | 0.241 | porsi bersuara 0.07 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.41 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 23 | HR-037 | soviet-vS07 | Soviet | 0.194 | porsi bersuara 0.11 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.33 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 24 | HR-007 | soviet-vS15 | Soviet | 0.171 | porsi bersuara 0.10 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.29 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 25 | HR-014 | ostheer-vS05 | Ostheer | 0.163 | materi bersuara pendek 0.22 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |
| 26 | HR-003 | us-vS18 | US | 0.06 | latar sekitar ucapan -41 dBFS (ada musik/efek, bukan hening); 3 segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap; porsi bersuara 0.11 (< p10 pembanding 0,12): bisa efek/teriakan/bisikan; materi bersuara pendek 0.48 dtk (< 0,50; pembanding p10 0,36, p25 0,58) |

KEEP CANDIDATE juga masih butuh satu hal dari telinga: **label faksi dan konfirmasi bahwa itu satu suara**. Urutan menurut materi bersuara: HR-031 (2.72 dtk), HR-023 (2.39 dtk), HR-001 (1.32 dtk), HR-042 (1.27 dtk), HR-045 (1.14 dtk), HR-012 (1.12 dtk), HR-027 (1.1 dtk), HR-040 (1.01 dtk), HR-006 (0.92 dtk), HR-034 (0.84 dtk), HR-021 (0.79 dtk), HR-017 (0.76 dtk), HR-019 (0.72 dtk), HR-009 (0.69 dtk), HR-020 (0.63 dtk), HR-032 (0.59 dtk), HR-016 (0.56 dtk).

## 5. Keterbatasan analisis AI

- Saya **tidak mendengar** audio. Semua penilaian berasal dari pengukuran sinyal, teks Scribe, dan frame video.
- Pengukuran tidak bisa membedakan dua orang yang bicara bergantian dalam satu segmen, suara faksi lain yang bersih, atau aksen. "1 segmen bersih" tidak menjamin satu pembicara.
- Porsi bersuara berasal dari pelacak F0 autokorelasi: teriakan, bisikan, radio, dan efek bisa membuatnya rendah walau ucapannya jelas.
- Latar diukur 0,1–0,6 dtk sebelum/sesudah ucapan. Musik atau efek yang hanya ada DI BAWAH ucapan tidak terukur langsung.
- Event Scribe dan bahasa Scribe adalah keluaran model, bukan ground truth (Phase 1 menemukan timestamp kolaps/memanjang, terutama di Active).
- Clipping diukur setelah decode MP3 (puncak ≥ 0,98). Tingkat clipping yang benar-benar terdengar harus dinilai telinga.
- Kategori bersifat konservatif dan bisa salah dua arah; HUMAN CHECK bisa ternyata bagus, KEEP bisa ternyata dua suara.

## 6. Rekomendasi langkah berikutnya

1. **Dengar KEEP CANDIDATE dulu (17 item, cepat).** Isi tiga hal saja: faksi (atau UNKNOWN), satu suara atau tidak, layak/tidak sebagai referensi. Klipnya sudah ada di review-pack.
2. **Lanjut HUMAN CHECK sesuai urutan prioritas** di bagian 4. Berhenti kapan saja: item berskor rendah boleh dilepas tanpa didengar.
3. **ELIMINATE (5)** tidak perlu didengar, kecuali kamu mengenali baris itu dan tahu ada versi yang lebih bersih.
4. Hasil dengar disimpan di `metadata/phase1b/human-review/` sebagai berkas baru (HUMAN-VERIFIED). Data sumber tidak ditimpa.
5. Setelah ada sampel terverifikasi per faksi, baru evaluasi Angie. Phase 2, Voice Identity Bible, dan ElevenLabs tetap ditahan.
6. Opsional: paket dengar khusus KEEP + 10 HUMAN CHECK teratas (reel pendek) supaya sesi dengar < 5 menit. Bisa kubuat kalau disetujui.
