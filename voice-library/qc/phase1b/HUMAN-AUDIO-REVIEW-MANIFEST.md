# Human Audio Review Pack: Manifest (tanpa kutipan)

Phase 1B · paket dengar lokal di `voice-library/reference/phase1b/review-pack/` (gitignored). Dokumen ini hanya ID, waktu, jenis, dan audit.

## Audit jumlah dan ID

- Voice line Phase D di luar MATCH_ALIGNED: **45**; kartu tanpa caption bersuara: **3**; total item: **48**.
- ID visual unik: 48 dari 48 (tidak ada duplikat).
- Unit Scribe yang dirujuk lebih dari satu item (bukan duplikasi; Scribe menggabung dua caption berurutan dalam satu unit, klip tumpang tindih): `active-u012` → active-vS11, active-vS09; `soviet-u006` → soviet-vS06, soviet-vS08; `ostheer-u019` → ostheer-vS13, ostheer-vS14; `us-u071` → us-vS43, us-vS44.
- Koreksi saat audit: `ostheer-vS13` sebelumnya MATCH_SHIFTED karena dipasangkan ke `ostheer-u023`, yang sebenarnya milik `ostheer-vS16` (teks sama, cocok-waktu). Pencocokan kini melarang memakai ulang unit milik baris lain yang cocok-waktu. Status baru: teks mirip pada unit gabungan 8,4 dtk kemudian (jenis HAR: SHIFTED / MERGED). Jumlah total tetap 45.
- Pemetaan jenis: MATCH_SHIFTED dan CONTAINED → SHIFTED / MERGED; TEXT_DIFFERS → SIMILAR BUT DIFFERENT, kecuali pasangannya jauh dari waktu caption → SHIFTED / MERGED.

| jenis masalah | jumlah |
|---|---|
| TEXT CONFLICT | 10 |
| PARTIAL CONFLICT | 1 |
| SIMILAR BUT DIFFERENT | 14 |
| SHIFTED / MERGED | 8 |
| NOT IN SCRIBE | 10 |
| PARTIAL NOT IN SCRIBE | 2 |
| CARD WITHOUT CAPTION | 3 |
| **total** | 48 |

Durasi dengar total: 8.1 menit klip (53 klip; 5 item punya klip B).

## Daftar item

| item | jenis | faksi | ID visual | ID Scribe | caption (dtk) [VISUAL] | segmen suara [AUDIO-MEASURED] | klip |
|---|---|---|---|---|---|---|---|
| HR-001 | TEXT CONFLICT | Wehrmacht | wehrmacht-vS39 | wehrmacht-u041 | 286.0–288.4 | wehrmacht-043 | A |
| HR-002 | TEXT CONFLICT | US | us-vS09 | us-u015 | 79.2–82.6 | us-011 | A |
| HR-003 | TEXT CONFLICT | US | us-vS18 | us-u033 | 160.2–164.0 | us-021 us-022 us-023 | A |
| HR-004 | TEXT CONFLICT | US | us-vS25 | us-u045 | 218.6–222.0 | us-030 us-031 | A |
| HR-005 | TEXT CONFLICT | US | us-vS35 | us-u057 us-u058 | 265.0–269.2 | us-036 | A |
| HR-006 | TEXT CONFLICT | US | us-vS36 | us-u059 | 272.0–275.4 | us-037 | A |
| HR-007 | TEXT CONFLICT | Soviet | soviet-vS15 | soviet-u016 | 108.8–113.8 | soviet-016 | A |
| HR-008 | TEXT CONFLICT | Active Skill | active-vS06 | active-u006 active-u007 | 47.6–53.2 | active-006 | A |
| HR-009 | TEXT CONFLICT | Active Skill | active-vS32 | active-u029 | 178.8–183.8 | active-021 | A |
| HR-010 | TEXT CONFLICT | Active Skill | active-vS32b | active-u030 | 187.0–191.5 | active-022 | A |
| HR-011 | PARTIAL CONFLICT | Active Skill | active-vS11 | active-u012 active-u019 active-u022 | 89.6–95.4 | active-012 | A + B |
| HR-012 | SIMILAR BUT DIFFERENT | Wehrmacht | wehrmacht-vS18 | wehrmacht-u016 | 127.4–130.2 | wehrmacht-020 | A |
| HR-013 | SIMILAR BUT DIFFERENT | Wehrmacht | wehrmacht-vS29 | wehrmacht-u030 wehrmacht-u031 | 210.0–214.6 | wehrmacht-033 | A |
| HR-014 | SIMILAR BUT DIFFERENT | Ostheer | ostheer-vS05 | ostheer-u006 | 35.4–39.4 | ostheer-006 | A |
| HR-015 | SIMILAR BUT DIFFERENT | Ostheer | ostheer-vS33 | ostheer-u048 | 247.4–251.2 | ostheer-040 | A |
| HR-016 | SIMILAR BUT DIFFERENT | US | us-vS08 | us-u013 | 72.4–76.0 | us-010 | A |
| HR-017 | SIMILAR BUT DIFFERENT | US | us-vS20 | us-u036 | 178.8–182.6 | us-025 | A |
| HR-018 | SIMILAR BUT DIFFERENT | US | us-vS22 | us-u039 | 195.0–200.0 | us-027 | A |
| HR-019 | SIMILAR BUT DIFFERENT | US | us-vS27 | us-u047 | 229.4–233.6 | us-032 | A |
| HR-020 | SIMILAR BUT DIFFERENT | US | us-vS42 | us-u067 | 310.4–312.8 | us-043 | A |
| HR-021 | SIMILAR BUT DIFFERENT | Soviet | soviet-vS06 | soviet-u004 soviet-u006 | 43.6–48.6 | soviet-005 | A + B |
| HR-022 | SIMILAR BUT DIFFERENT | Soviet | soviet-vS35 | soviet-u037 | 278.0–282.8 | soviet-041 | A |
| HR-023 | SIMILAR BUT DIFFERENT | Soviet | soviet-vS39 | soviet-u043 | 312.8–318.0 | soviet-046 | A |
| HR-024 | SIMILAR BUT DIFFERENT | Active Skill | active-vS09 | active-u011 active-u012 | 72.6–78.4 | active-009 active-010 | A |
| HR-025 | SIMILAR BUT DIFFERENT | Active Skill | active-vS31b | active-u027 | 169.5–175.5 | active-020 | A |
| HR-026 | SHIFTED / MERGED | Ostheer | ostheer-vS13 | ostheer-u019 | 96.4–101.4 | ostheer-015 | A + B |
| HR-027 | SHIFTED / MERGED | Ostheer | ostheer-vS14 | ostheer-u019 | 104.6–108.2 | ostheer-016 | A |
| HR-028 | SHIFTED / MERGED | US | us-vS03 | us-u004 | 34.8–35.6 | - | A |
| HR-029 | SHIFTED / MERGED | US | us-vS15 | us-u027 us-u028 | 126.4–130.0 | us-016 | A + B |
| HR-030 | SHIFTED / MERGED | US | us-vS43 | us-u069 us-u071 | 315.2–321.6 | us-044 | A |
| HR-031 | SHIFTED / MERGED | US | us-vS44 | us-u071 | 324.4–325.8 | us-045 | A |
| HR-032 | SHIFTED / MERGED | Soviet | soviet-vS08 | soviet-u006 | 58.4–62.2 | soviet-007 | A |
| HR-033 | SHIFTED / MERGED | Active Skill | active-vS05 | active-u008 | 39.6–44.4 | active-005 | A + B |
| HR-034 | NOT IN SCRIBE | Wehrmacht | wehrmacht-vS31 | - | 225.0–228.4 | wehrmacht-035 | A |
| HR-035 | NOT IN SCRIBE | Wehrmacht | wehrmacht-vS36 | - | 262.4–264.4 | wehrmacht-040 | A |
| HR-036 | NOT IN SCRIBE | US | us-vS26 | - | 224.2–226.0 | us-031 | A |
| HR-037 | NOT IN SCRIBE | Soviet | soviet-vS07 | - | 50.4–55.4 | soviet-006 | A |
| HR-038 | NOT IN SCRIBE | Soviet | soviet-vS31 | - | 245.8–250.8 | soviet-036 | A |
| HR-039 | NOT IN SCRIBE | Soviet | soviet-vS36 | - | 284.2–289.2 | soviet-042 | A |
| HR-040 | NOT IN SCRIBE | Active Skill | active-vS12 | - | 98.4–103.0 | active-013 | A |
| HR-041 | NOT IN SCRIBE | Active Skill | active-vS21 | - | 120.0–121.8 | active-014 active-015 | A |
| HR-042 | NOT IN SCRIBE | Active Skill | active-vS28 | - | 138.6–143.4 | active-017 | A |
| HR-043 | NOT IN SCRIBE | Active Skill | active-vS30 | - | 154.8–159.2 | active-019 | A |
| HR-044 | PARTIAL NOT IN SCRIBE | US | us-vS13 | us-u023 | 114.8–116.8 | us-015 | A |
| HR-045 | PARTIAL NOT IN SCRIBE | Active Skill | active-vS29 | active-u023 | 146.6–151.4 | active-018 | A |
| HR-046 | CARD WITHOUT CAPTION | Wehrmacht | wehrmacht-vX01 | wehrmacht-u047 | 311.0–323.0 | wehrmacht-048 | A |
| HR-047 | CARD WITHOUT CAPTION | Ostheer | ostheer-vX01 | - | 70.0–75.0 | ostheer-011 | A |
| HR-048 | CARD WITHOUT CAPTION | Soviet | soviet-vX01 | - | 77.5–83.5 | soviet-011 | A |

## Pemisahan sumber vs hasil verifikasi

- Data sumber (dibaca saja): `reference/phase1b/lines.json` (VISUAL), `reference/transcripts/*.json` + `transcripts_external/*.json` (TRANSCRIPT), `metadata/reference-segments.json` (AUDIO-MEASURED), `reference/phase1b/analysis.json` (INFERENCE).
- Hasil manusia (HUMAN-VERIFIED) masuk ke berkas baru `metadata/phase1b/human-review/results-<tanggal>.csv` (struktur di README di folder itu). Tidak ada skrip yang menulis balik ke berkas sumber.
- Tidak ada kolom aksen, pangkat, peran, identitas unit, atau karakter suara.

Batas: Phase 2 final, Voice Identity Bible, dan produksi ElevenLabs belum dimulai; menunggu evaluasi Angie atas hasil review.
