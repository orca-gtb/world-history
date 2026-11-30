# Phase 1 — Reference Audio Catalog (OBJEKTIF, tanpa transkripsi)

**Status jujur:** kelima file DAPAT diakses dan disegmentasi/diukur secara akustik. Isi ucapan **BELUM ditranskripsi**: tidak ada engine ASR yang bisa dipakai di environment ini (bobot Whisper diblokir proxy jaringan). Karena itu kolom `Unit`, `Bahasa`, `Fungsi`, `Pemicu`, `Kalimat` sengaja **UNKNOWN** — tidak ada dialog yang dikarang.

Kolom `Jenis (heuristik)` = tebakan akustik (laju suku kata dan rasio voiced), BUKAN pendengaran: `ucapan`, `tidak pasti`, atau `non-ucapan?` (kandidat musik/efek/intro). Segmen pertama dan terakhir tiap file umumnya intro/outro.

## Ringkasan per file

| Sumber | Judul | Durasi | Segmen | ucapan / tidak pasti / non-ucapan? | Korelasi L/R |
|---|---|---|---|---|---|
| wehrmacht | All Wehrmacht Unit Voiceovers | 342.1 s | 49 | 28 / 11 / 10 | 0.559 |
| ostheer | All Ostheer Unit Voiceovers | 331.9 s | 49 | 29 / 9 / 11 | 0.807 |
| us | All U.S. Unit Voiceovers | 377.2 s | 48 | 22 / 12 / 14 | 0.952 |
| soviet | All Soviet Unit Voiceovers | 371.8 s | 50 | 28 / 14 / 8 | 0.612 |
| active | Active Skill Voicelines | 226.4 s | 23 | 12 / 5 / 6 | 0.667 |

## All Wehrmacht Unit Voiceovers (`wehrmacht`)

| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |
|---|---|---|---|---|---|---|---|---|---|
| wehrmacht-001 | 1.93–17.13 | 15.2 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 131.1 | -10.2 | 0.66 |
| wehrmacht-002 | 21.10–32.75 | 11.65 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -29.0 | 2.15 |
| wehrmacht-003 | 35.14–35.79 | 0.65 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 207.8 | -17.9 | 4.62 |
| wehrmacht-004 | 35.91–36.45 | 0.54 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 198.8 | -19.0 | 5.56 |
| wehrmacht-005 | 40.37–42.30 | 1.93 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 141.6 | -19.4 | 0.52 |
| wehrmacht-006 | 45.56–47.66 | 2.1 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 139.1 | -27.4 | 0.95 |
| wehrmacht-007 | 49.65–50.95 | 1.3 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 152.4 | -26.1 | 3.85 |
| wehrmacht-008 | 54.74–56.75 | 2.01 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 144.8 | -24.8 | 1.99 |
| wehrmacht-009 | 60.39–62.09 | 1.7 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 266.7 | -17.1 | 3.53 |
| wehrmacht-010 | 66.46–68.97 | 2.51 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 159.2 | -25.8 | 1.59 |
| wehrmacht-011 | 75.04–77.71 | 2.67 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 164.9 | -16.5 | 1.12 |
| wehrmacht-012 | 78.05–79.87 | 1.82 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 141.6 | -22.1 | 0.55 |
| wehrmacht-013 | 85.94–89.35 | 3.41 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 301.9 | -16.6 | 1.76 |
| wehrmacht-014 | 93.68–94.20 | 0.52 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.9 | -21.5 | 3.85 |
| wehrmacht-015 | 94.40–94.88 | 0.48 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 134.5 | -23.0 | 4.17 |
| wehrmacht-016 | 100.31–101.32 | 1.01 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 94.7 | -20.4 | 4.95 |
| wehrmacht-017 | 106.77–108.05 | 1.28 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 271.2 | -21.3 | 3.12 |
| wehrmacht-018 | 114.54–116.34 | 1.8 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 296.3 | -20.8 | 3.89 |
| wehrmacht-019 | 120.01–122.42 | 2.41 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 296.3 | -19.8 | 2.49 |
| wehrmacht-020 | 127.21–129.02 | 1.81 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 228.6 | -20.5 | 1.66 |
| wehrmacht-021 | 133.38–134.78 | 1.4 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -15.8 | 2.14 |
| wehrmacht-022 | 139.55–142.14 | 2.59 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 165.1 | -24.3 | 2.32 |
| wehrmacht-023 | 147.41–149.80 | 2.39 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 187.1 | -18.7 | 3.77 |
| wehrmacht-024 | 152.55–153.92 | 1.37 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 106.7 | -17.6 | 0.0 |
| wehrmacht-025 | 160.23–163.18 | 2.95 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 164.9 | -25.9 | 1.02 |
| wehrmacht-026 | 168.68–171.90 | 3.22 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 164.9 | -23.0 | 0.93 |
| wehrmacht-027 | 176.13–179.75 | 3.62 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -18.0 | 1.93 |
| wehrmacht-028 | 179.89–182.58 | 2.69 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 146.1 | -25.8 | 1.49 |
| wehrmacht-029 | 186.98–188.73 | 1.75 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -19.4 | 4.0 |
| wehrmacht-030 | 193.22–194.25 | 1.03 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 115.1 | -22.3 | 3.88 |
| wehrmacht-031 | 199.93–201.12 | 1.19 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -19.9 | 5.88 |
| wehrmacht-032 | 205.57–207.15 | 1.58 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 156.9 | -22.1 | 5.06 |
| wehrmacht-033 | 209.46–213.33 | 3.87 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 237.1 | -19.2 | 3.1 |
| wehrmacht-034 | 219.68–220.80 | 1.12 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 197.6 | -20.1 | 3.57 |
| wehrmacht-035 | 224.80–227.00 | 2.2 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 266.7 | -14.5 | 1.36 |
| wehrmacht-036 | 231.35–232.68 | 1.33 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 155.3 | -24.8 | 3.76 |
| wehrmacht-037 | 237.98–240.51 | 2.53 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 136.8 | -24.4 | 1.98 |
| wehrmacht-038 | 247.70–250.55 | 2.85 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 145.5 | -24.3 | 2.81 |
| wehrmacht-039 | 256.57–258.26 | 1.69 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 230.2 | -18.6 | 2.96 |
| wehrmacht-040 | 261.85–264.45 | 2.6 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 288.3 | -20.9 | 1.92 |
| wehrmacht-041 | 269.86–272.10 | 2.24 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 146.8 | -23.5 | 1.79 |
| wehrmacht-042 | 277.42–280.01 | 2.59 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 141.6 | -21.4 | 1.16 |
| wehrmacht-043 | 285.66–287.40 | 1.74 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 207.8 | -14.7 | 3.45 |
| wehrmacht-044 | 289.93–293.96 | 4.03 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 266.7 | -25.1 | 3.23 |
| wehrmacht-045 | 294.16–295.16 | 1.0 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -17.6 | 1.0 |
| wehrmacht-046 | 299.35–302.53 | 3.18 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 262.3 | -21.8 | 1.57 |
| wehrmacht-047 | 306.47–307.48 | 1.01 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 228.6 | -19.8 | 3.96 |
| wehrmacht-048 | 311.90–322.93 | 11.03 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 333.3 | -14.0 | 1.99 |
| wehrmacht-049 | 324.39–340.50 | 16.11 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 156.9 | -18.3 | 2.05 |

## All Ostheer Unit Voiceovers (`ostheer`)

| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |
|---|---|---|---|---|---|---|---|---|---|
| ostheer-001 | 1.17–11.63 | 10.46 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -33.0 | 0.67 |
| ostheer-002 | 14.87–15.37 | 0.5 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 177.8 | -21.9 | 4.0 |
| ostheer-003 | 21.93–22.76 | 0.83 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 195.1 | -23.7 | 3.61 |
| ostheer-004 | 22.94–23.44 | 0.5 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 200.0 | -19.9 | 2.0 |
| ostheer-005 | 28.84–32.54 | 3.7 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -32.0 | 1.08 |
| ostheer-006 | 35.37–37.04 | 1.67 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 172.0 | -25.1 | 3.59 |
| ostheer-007 | 42.62–43.78 | 1.16 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 171.1 | -24.7 | 3.45 |
| ostheer-008 | 48.81–54.21 | 5.4 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -24.3 | 2.78 |
| ostheer-009 | 57.37–58.48 | 1.11 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -23.1 | 2.7 |
| ostheer-010 | 64.14–65.55 | 1.41 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 200.0 | -21.4 | 4.26 |
| ostheer-011 | 70.97–72.88 | 1.91 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 187.4 | -25.4 | 2.09 |
| ostheer-012 | 77.28–81.84 | 4.56 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -30.9 | 1.1 |
| ostheer-013 | 84.91–86.11 | 1.2 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 140.4 | -25.1 | 3.33 |
| ostheer-014 | 91.33–92.18 | 0.85 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 172.0 | -20.0 | 4.71 |
| ostheer-015 | 96.07–99.40 | 3.33 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 213.5 | -18.9 | 2.7 |
| ostheer-016 | 104.78–106.11 | 1.33 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 145.5 | -19.1 | 3.76 |
| ostheer-017 | 110.66–114.36 | 3.7 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 200.0 | -20.7 | 1.62 |
| ostheer-018 | 115.35–119.68 | 4.33 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -21.1 | 2.54 |
| ostheer-019 | 123.74–127.09 | 3.35 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.1 | -29.1 | 2.09 |
| ostheer-020 | 130.45–133.59 | 3.14 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 166.7 | -27.7 | 1.59 |
| ostheer-021 | 137.88–138.94 | 1.06 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 258.1 | -20.3 | 2.83 |
| ostheer-022 | 139.21–140.20 | 0.99 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 235.3 | -19.6 | 5.05 |
| ostheer-023 | 145.72–146.16 | 0.44 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -23.3 | 2.27 |
| ostheer-024 | 146.59–147.72 | 1.13 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 173.9 | -22.6 | 4.42 |
| ostheer-025 | 152.37–155.87 | 3.5 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 141.0 | -35.6 | 1.71 |
| ostheer-026 | 159.19–162.72 | 3.53 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -21.6 | 1.98 |
| ostheer-027 | 163.29–166.64 | 3.35 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 145.5 | -29.1 | 2.09 |
| ostheer-028 | 168.40–171.93 | 3.53 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 250.0 | -21.5 | 1.98 |
| ostheer-029 | 172.57–176.35 | 3.78 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 149.5 | -24.1 | 2.65 |
| ostheer-030 | 181.19–183.93 | 2.74 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 141.6 | -22.0 | 2.55 |
| ostheer-031 | 188.00–191.19 | 3.19 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.1 | -29.9 | 1.57 |
| ostheer-032 | 195.16–196.16 | 1.0 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 205.1 | -21.3 | 4.0 |
| ostheer-033 | 201.13–204.71 | 3.58 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -24.1 | 2.51 |
| ostheer-034 | 208.39–209.39 | 1.0 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 205.1 | -17.9 | 5.0 |
| ostheer-035 | 213.16–214.96 | 1.8 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -36.0 | 4.44 |
| ostheer-036 | 215.16–220.26 | 5.1 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 192.8 | -22.5 | 3.73 |
| ostheer-037 | 225.69–227.93 | 2.24 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.1 | -20.9 | 2.23 |
| ostheer-038 | 232.21–236.23 | 4.02 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 158.4 | -26.3 | 1.74 |
| ostheer-039 | 239.74–240.72 | 0.98 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 186.0 | -26.5 | 4.08 |
| ostheer-040 | 245.63–250.40 | 4.77 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 222.2 | -23.1 | 2.52 |
| ostheer-041 | 253.11–256.28 | 3.17 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 258.1 | -29.8 | 1.26 |
| ostheer-042 | 260.97–263.59 | 2.62 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 155.3 | -26.0 | 2.67 |
| ostheer-043 | 267.95–271.30 | 3.35 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 140.4 | -26.1 | 1.79 |
| ostheer-044 | 274.65–276.11 | 1.46 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 142.9 | -19.9 | 4.79 |
| ostheer-045 | 281.03–285.37 | 4.34 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 146.1 | -28.0 | 2.07 |
| ostheer-046 | 287.88–288.44 | 0.56 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 182.9 | -19.3 | 3.57 |
| ostheer-047 | 288.73–290.29 | 1.56 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 209.2 | -21.6 | 5.13 |
| ostheer-048 | 293.77–297.86 | 4.09 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 141.6 | -25.8 | 0.98 |
| ostheer-049 | 299.25–330.23 | 30.98 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 82.9 | -10.0 | 0.74 |

## All U.S. Unit Voiceovers (`us`)

| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |
|---|---|---|---|---|---|---|---|---|---|
| us-001 | 1.19–15.60 | 14.41 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 233.6 | -21.8 | 0.97 |
| us-002 | 18.22–18.90 | 0.68 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 320.0 | -29.0 | 2.94 |
| us-003 | 24.83–26.87 | 2.04 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -27.6 | 3.43 |
| us-004 | 31.84–32.54 | 0.7 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 220.0 | -32.1 | 2.86 |
| us-005 | 39.10–43.29 | 4.19 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 145.5 | -34.5 | 0.72 |
| us-006 | 45.83–46.20 | 0.37 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 296.3 | -25.8 | 5.41 |
| us-007 | 52.18–53.19 | 1.01 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 299.1 | -27.4 | 2.97 |
| us-008 | 58.86–59.92 | 1.06 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 381.0 | -21.5 | 2.83 |
| us-009 | 65.12–69.16 | 4.04 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 355.6 | -30.7 | 1.24 |
| us-010 | 71.94–75.95 | 4.01 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 271.2 | -31.2 | 1.0 |
| us-011 | 78.61–88.39 | 9.78 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 301.9 | -35.0 | 1.64 |
| us-012 | 92.86–94.45 | 1.59 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 210.5 | -29.9 | 1.26 |
| us-013 | 99.28–100.88 | 1.6 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 110.0 | -32.9 | 1.25 |
| us-014 | 106.40–110.24 | 3.84 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 372.1 | -35.7 | 1.04 |
| us-015 | 113.49–122.83 | 9.34 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 340.6 | -25.7 | 1.5 |
| us-016 | 125.70–128.58 | 2.88 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 307.7 | -31.2 | 1.04 |
| us-017 | 135.98–138.87 | 2.89 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 313.7 | -34.2 | 0.69 |
| us-018 | 142.79–146.95 | 4.16 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 213.3 | -33.0 | 1.2 |
| us-019 | 149.58–149.97 | 0.39 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -39.9 | 0.0 |
| us-020 | 150.19–153.48 | 3.29 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 340.4 | -36.5 | 1.22 |
| us-021 | 157.35–161.68 | 4.33 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 266.7 | -31.3 | 1.39 |
| us-022 | 161.92–162.47 | 0.55 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -40.7 | 0.0 |
| us-023 | 162.78–163.23 | 0.45 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -41.5 | 0.0 |
| us-024 | 166.47–175.03 | 8.56 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 290.9 | -36.2 | 0.82 |
| us-025 | 178.34–179.90 | 1.56 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 313.7 | -22.4 | 1.92 |
| us-026 | 185.36–186.59 | 1.23 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 220.7 | -21.1 | 3.25 |
| us-027 | 192.13–198.04 | 5.91 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 347.8 | -17.8 | 3.38 |
| us-028 | 202.64–203.74 | 1.1 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 231.9 | -19.9 | 3.64 |
| us-029 | 209.40–213.27 | 3.87 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 166.7 | -17.4 | 0.78 |
| us-030 | 218.90–220.99 | 2.09 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 213.3 | -19.1 | 3.83 |
| us-031 | 221.84–224.20 | 2.36 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 222.3 | -28.2 | 4.66 |
| us-032 | 229.09–232.07 | 2.98 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -27.2 | 1.01 |
| us-033 | 236.59–237.23 | 0.64 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -29.5 | 1.56 |
| us-034 | 237.36–245.61 | 8.25 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 266.7 | -1.0 | 1.09 |
| us-035 | 248.13–251.15 | 3.02 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 262.3 | -24.5 | 2.32 |
| us-036 | 256.18–266.93 | 10.75 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 146.8 | -28.2 | 1.3 |
| us-037 | 271.85–274.64 | 2.79 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.1 | -31.4 | 1.43 |
| us-038 | 283.67–284.19 | 0.52 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -24.8 | 3.85 |
| us-039 | 284.37–285.18 | 0.81 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 242.4 | -26.5 | 3.7 |
| us-040 | 289.17–292.71 | 3.54 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 155.4 | -19.8 | 2.54 |
| us-041 | 296.95–299.06 | 2.11 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 320.0 | -21.6 | 1.9 |
| us-042 | 303.80–305.00 | 1.2 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 290.9 | -24.1 | 2.5 |
| us-043 | 310.10–311.51 | 1.41 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 231.9 | -20.7 | 2.84 |
| us-044 | 313.48–319.70 | 6.22 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 231.9 | -18.6 | 2.41 |
| us-045 | 324.22–333.01 | 8.79 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 163.3 | -25.3 | 2.84 |
| us-046 | 335.36–338.33 | 2.97 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 242.4 | -21.4 | 1.35 |
| us-047 | 341.83–344.55 | 2.72 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 347.8 | -24.6 | 1.47 |
| us-048 | 348.32–375.83 | 27.51 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 250.0 | -10.8 | 2.22 |

## All Soviet Unit Voiceovers (`soviet`)

| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |
|---|---|---|---|---|---|---|---|---|---|
| soviet-001 | 1.87–18.50 | 16.63 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 285.7 | -9.9 | 2.16 |
| soviet-002 | 20.81–28.03 | 7.22 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 262.3 | -29.8 | 0.42 |
| soviet-003 | 29.92–31.21 | 1.29 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 175.8 | -28.7 | 3.1 |
| soviet-004 | 37.00–39.38 | 2.38 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 148.1 | -38.8 | 0.84 |
| soviet-005 | 43.81–44.91 | 1.1 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 237.1 | -27.1 | 4.55 |
| soviet-006 | 50.10–53.10 | 3.0 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 363.6 | -26.0 | 2.0 |
| soviet-007 | 58.24–60.62 | 2.38 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 179.8 | -31.3 | 1.68 |
| soviet-008 | 64.88–66.56 | 1.68 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 258.1 | -22.4 | 2.38 |
| soviet-009 | 71.23–72.33 | 1.1 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 400.0 | -33.6 | 0.91 |
| soviet-010 | 73.63–74.97 | 1.34 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 175.8 | -29.3 | 2.99 |
| soviet-011 | 79.62–81.29 | 1.67 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -28.3 | 4.19 |
| soviet-012 | 85.19–86.27 | 1.08 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 157.7 | -29.5 | 3.7 |
| soviet-013 | 91.59–92.91 | 1.32 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 275.9 | -25.5 | 3.79 |
| soviet-014 | 98.68–100.10 | 1.42 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 258.1 | -23.9 | 3.52 |
| soviet-015 | 103.08–105.30 | 2.22 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 363.6 | -28.1 | 3.15 |
| soviet-016 | 108.12–111.06 | 2.94 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 316.9 | -26.6 | 3.4 |
| soviet-017 | 117.20–117.65 | 0.45 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -50.2 | 0.0 |
| soviet-018 | 117.93–120.20 | 2.27 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -26.9 | 2.64 |
| soviet-019 | 127.22–128.06 | 0.84 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 233.6 | -28.0 | 3.57 |
| soviet-020 | 135.60–136.29 | 0.69 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 132.2 | -23.2 | 2.9 |
| soviet-021 | 144.66–145.47 | 0.81 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 112.7 | -23.6 | 3.7 |
| soviet-022 | 152.83–154.81 | 1.98 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 153.1 | -30.4 | 1.52 |
| soviet-023 | 161.87–164.38 | 2.51 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 213.3 | -26.8 | 2.39 |
| soviet-024 | 170.74–173.07 | 2.33 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -28.0 | 1.29 |
| soviet-025 | 179.76–182.94 | 3.18 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -26.1 | 2.83 |
| soviet-026 | 188.11–189.65 | 1.54 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 400.0 | -29.7 | 2.6 |
| soviet-027 | 189.88–190.70 | 0.82 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 137.9 | -26.3 | 6.1 |
| soviet-028 | 197.24–200.18 | 2.94 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 222.2 | -24.0 | 1.02 |
| soviet-029 | 204.80–206.77 | 1.97 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 205.1 | -38.4 | 1.52 |
| soviet-030 | 212.21–214.33 | 2.12 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 203.8 | -37.9 | 2.36 |
| soviet-031 | 218.95–220.87 | 1.92 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 175.8 | -37.6 | 2.08 |
| soviet-032 | 224.83–227.02 | 2.19 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 153.8 | -28.9 | 2.74 |
| soviet-033 | 230.70–233.27 | 2.57 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 296.3 | -33.1 | 2.33 |
| soviet-034 | 239.20–240.18 | 0.98 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 175.8 | -33.2 | 3.06 |
| soviet-035 | 240.50–241.22 | 0.72 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 170.2 | -36.1 | 5.56 |
| soviet-036 | 245.35–248.43 | 3.08 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 296.4 | -32.5 | 2.6 |
| soviet-037 | 253.54–255.20 | 1.66 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 183.9 | -33.9 | 4.22 |
| soviet-038 | 255.34–255.68 | 0.34 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | - | -45.7 | 0.0 |
| soviet-039 | 261.78–263.76 | 1.98 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 183.9 | -36.7 | 3.03 |
| soviet-040 | 269.71–272.15 | 2.44 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 150.9 | -36.4 | 2.46 |
| soviet-041 | 277.71–279.95 | 2.24 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 179.8 | -31.7 | 3.57 |
| soviet-042 | 283.67–286.83 | 3.16 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 310.7 | -33.5 | 3.48 |
| soviet-043 | 291.44–293.26 | 1.82 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 237.7 | -41.3 | 0.55 |
| soviet-044 | 298.18–300.40 | 2.22 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 179.8 | -18.0 | 0.9 |
| soviet-045 | 305.61–307.98 | 2.37 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 400.0 | -37.5 | 1.69 |
| soviet-046 | 312.18–316.09 | 3.91 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 179.8 | -31.7 | 2.3 |
| soviet-047 | 318.73–323.53 | 4.8 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 228.6 | -31.9 | 2.08 |
| soviet-048 | 327.68–331.10 | 3.42 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 198.8 | -36.1 | 2.05 |
| soviet-049 | 334.19–352.11 | 17.92 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 275.9 | -10.0 | 0.39 |
| soviet-050 | 354.18–370.30 | 16.12 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 156.9 | -18.3 | 2.17 |

## Active Skill Voicelines (`active`)

| ID | Mulai–selesai (dtk) | Durasi | Jenis (heuristik) | Unit | Bahasa | Fungsi | F0 med (Hz) | RMS dBFS | suku kata/dtk (proksi) |
|---|---|---|---|---|---|---|---|---|---|
| active-001 | 0.40–12.19 | 11.79 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -16.4 | 0.76 |
| active-002 | 15.56–17.53 | 1.97 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 254.0 | -10.0 | 2.03 |
| active-003 | 23.32–24.92 | 1.6 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 144.1 | -17.1 | 3.75 |
| active-004 | 31.53–35.16 | 3.63 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 242.4 | -14.1 | 4.41 |
| active-005 | 39.14–42.09 | 2.95 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 238.8 | -12.3 | 2.71 |
| active-006 | 47.05–53.08 | 6.03 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 195.1 | -14.2 | 2.82 |
| active-007 | 56.39–59.75 | 3.36 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 150.2 | -23.5 | 1.79 |
| active-008 | 64.03–68.09 | 4.06 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 118.5 | -18.2 | 1.23 |
| active-009 | 72.31–74.11 | 1.8 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 285.7 | -20.6 | 1.67 |
| active-010 | 75.72–78.71 | 2.99 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 233.6 | -25.4 | 2.01 |
| active-011 | 81.02–83.33 | 2.31 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 155.3 | -18.2 | 1.73 |
| active-012 | 89.28–95.28 | 6.0 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 313.7 | -12.5 | 1.83 |
| active-013 | 98.15–99.54 | 1.39 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 313.7 | -11.6 | 0.72 |
| active-014 | 117.09–118.30 | 1.21 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 222.2 | -19.3 | 0.0 |
| active-015 | 119.96–135.25 | 15.29 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -4.6 | 0.39 |
| active-016 | 135.40–136.60 | 1.2 | non-ucapan? | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -19.1 | 0.83 |
| active-017 | 138.03–142.91 | 4.88 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 219.2 | -21.0 | 2.25 |
| active-018 | 145.97–150.52 | 4.55 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 225.4 | -14.8 | 3.08 |
| active-019 | 154.00–158.12 | 4.12 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 172.0 | -15.5 | 3.16 |
| active-020 | 169.83–172.91 | 3.08 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 213.3 | -22.7 | 1.3 |
| active-021 | 178.53–180.69 | 2.16 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 320.0 | -15.2 | 2.78 |
| active-022 | 186.92–190.28 | 3.36 | tidak pasti | UNKNOWN | UNKNOWN | UNKNOWN | 285.7 | -23.2 | 1.19 |
| active-023 | 195.45–225.95 | 30.5 | ucapan | UNKNOWN | UNKNOWN | UNKNOWN | 400.0 | -13.2 | 3.18 |
