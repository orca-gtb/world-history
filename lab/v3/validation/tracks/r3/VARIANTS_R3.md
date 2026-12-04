# R3: varian geometri vs referensi (4 Des 2026)

Semua varian memakai LOD B (LOD rekomendasi r2), jadi perbedaan antar baris hanya geometri. Render r2 lewat pipeline R3 identik byte dengan r2: {"panzer4:B": {"32": true, "48": true, "L": true}, "sherman:G2B": {"32": true, "48": true, "L": true}, "panzer4:v2": {"32": true, "48": true, "L": true}, "sherman:v2": {"32": true, "48": true, "L": true}}.
Besaran aset diukur dengan definisi yang sama dengan referensi, dalam satuan jarak roda aset itu sendiri (Panzer IV p, Sherman P). Status memakai aturan `MEASURE_R3.md`.

## panzer4

### Geometri (satuan p; derajat untuk kemiringan). Kolom ref: nilai ±σ ukur. Status vs kelompok varian aset (P3)

| Besaran | P3 (pz4_H) | P1 (pz4_F2G) | v2 | B | R3H_B | R3Hp_B | R3FG_B |
|---|---|---|---|---|---|---|---|
| Kemiringan run bawah depan (°) | 26.2 ±4.7 | 27.3 ±4.9 | 0.4 **DEVIASI [1 ref, -5.5σ]** | 23.8 (konsisten [1 ref, -0.5σ]) | 25.6 (konsisten [1 ref, -0.1σ]) | 25.3 (konsisten [1 ref, -0.2σ]) | 27.6 (konsisten [1 ref, +0.3σ]) |
| Kemiringan run bawah belakang (°) | 17.8 ±4.5 | 17.3 ±4.5 | 0.0 **DEVIASI [1 ref, -4.0σ]** | 23.1 (konsisten [1 ref, +1.2σ]) | 18.5 (konsisten [1 ref, +0.2σ]) | 18.3 (konsisten [1 ref, +0.1σ]) | 19.8 (konsisten [1 ref, +0.5σ]) |
| D roda | 0.936 ±0.047 | 0.936 ±0.038 | 0.988 (konsisten [1 ref, +1.1σ]) | 0.904 (konsisten [1 ref, -0.7σ]) | 0.904 (konsisten [1 ref, -0.7σ]) | 0.936 (konsisten [1 ref, -0.0σ]) | 0.904 (konsisten [1 ref, -0.7σ]) |
| Sproket di depan R1 | 1.24 ±0.096 | 1.22 ±0.1 | 2.862 **DEVIASI [1 ref, +17.0σ]** | 1.070 (konsisten [1 ref, -1.8σ]) | 1.239 (konsisten [1 ref, +0.0σ]) | 1.238 (konsisten [1 ref, -0.0σ]) | 1.217 (konsisten [1 ref, -0.2σ]) |
| Sproket: tinggi hub | 0.817 ±0.096 | 0.866 ±0.1 | 0.123 **DEVIASI [1 ref, -7.2σ]** | 0.692 (konsisten [1 ref, -1.3σ]) | 0.817 (konsisten [1 ref, +0.0σ]) | 0.817 (konsisten [1 ref, -0.0σ]) | 0.865 (konsisten [1 ref, +0.5σ]) |
| Sproket: r | 0.655 ±0.07 | 0.681 ±0.073 | 0.597 (konsisten [1 ref, -0.8σ]) | 0.654 (konsisten [1 ref, -0.0σ]) | 0.654 (konsisten [1 ref, -0.0σ]) | 0.677 (konsisten [1 ref, +0.3σ]) | 0.654 (konsisten [1 ref, -0.0σ]) |
| Idler di belakang roda terakhir | 1.43 ±0.096 | 1.44 ±0.1 | 1.050 **DEVIASI [1 ref, -3.9σ]** | 1.255 (konsisten [1 ref, -1.8σ]) | 1.427 (konsisten [1 ref, -0.0σ]) | 1.427 (konsisten [1 ref, -0.0σ]) | 1.436 (konsisten [1 ref, +0.1σ]) |
| Idler: tinggi hub | 0.63 ±0.096 | 0.671 ±0.1 | 0.000 **DEVIASI [1 ref, -6.6σ]** | 0.692 (konsisten [1 ref, +0.7σ]) | 0.629 (konsisten [1 ref, -0.0σ]) | 0.629 (konsisten [1 ref, -0.0σ]) | 0.671 (konsisten [1 ref, +0.4σ]) |
| Idler: r | 0.632 ±0.072 | 0.681 ±0.072 | 0.494 (konsisten [1 ref, -1.9σ]) | 0.596 (konsisten [1 ref, -0.5σ]) | 0.596 (konsisten [1 ref, -0.5σ]) | 0.617 (konsisten [1 ref, -0.2σ]) | 0.596 (konsisten [1 ref, -0.5σ]) |
| Hub roda di atas tanah | 0.482 ±0.072 | 0.52 ±0.075 | 0.494 (konsisten [1 ref, +0.2σ]) | 0.519 (konsisten [1 ref, +0.5σ]) | 0.519 (konsisten [1 ref, +0.5σ]) | 0.538 (konsisten [1 ref, +0.8σ]) | 0.519 (konsisten [1 ref, +0.5σ]) |
| Puncak run atas | n/a | 1.47 ±0.076 | 0.999 | 1.490 | 1.490 | 1.543 | 1.490 |
| Siluet depan -> hub sproket (pita) | 0.983 ±0.1 | 0.924 ±0.11 | 0.646 **DEVIASI [1 ref, -3.2σ]** | 0.757 **DEVIASI [1 ref, -2.2σ]** | 0.705 **DEVIASI [1 ref, -2.7σ]** | 0.991 (konsisten [1 ref, +0.1σ]) | 0.701 **DEVIASI [1 ref, -2.7σ]** |
| Hub idler -> siluet belakang (pita) | 1.01 ±0.1 (≥, terpotong) | 0.997 ±0.11 (≥, terpotong) | 0.575 **DEVIASI (batas bawah) [1 ref, -4.1σ]** | 1.251 (konsisten (batas bawah) [1 ref, +2.3σ]) | 1.079 (konsisten (batas bawah) [1 ref, +0.7σ]) | 1.080 (konsisten (batas bawah) [1 ref, +0.7σ]) | 1.070 (konsisten (batas bawah) [1 ref, +0.6σ]) |
| Panjang siluet pita | 11.7 ±0.086 (≥, terpotong) | 11.6 ±0.089 (≥, terpotong) | 12.133 (konsisten (batas bawah) [1 ref, +5.5σ]) | 11.333 **DEVIASI (batas bawah) [1 ref, -3.7σ]** | 11.449 **DEVIASI (batas bawah) [1 ref, -2.4σ]** | 11.736 (konsisten (batas bawah) [1 ref, +0.9σ]) | 11.423 **DEVIASI (batas bawah) [1 ref, -2.7σ]** |

### Ringkasan per varian

| Varian | Override | Besaran diuji | DEVIASI | Sabuk (link / ref, %) | Tepi depan sproket / ujung hull (cm) | Kemiringan depan/belakang (°) |
|---|---|---|---|---|---|---|
| v2: SEBELUM: v2 (produksi) | - | 13 | 8 | n/a (v2 tanpa sabuk terhitung) | n/a | 0.4 / 0.0 |
| B: R2-B (rekomendasi r2, geometri lab G2) | - | 13 | 2 | 99.4 / 99 (+0.4 %) | 288 / 294 | 23.8 / 23.1 |
| R3H_B: R3-H: ujung dari P3 (Ausf. H), LOD B | {"sprocket_ahead_p": 1.238, "idler_behind_p": 1.428, "sprocket_hub_above_rw_hub": 42.5, "idler_hub_above_rw_hub": 32.7} | 13 | 2 | 102.3 / 99 (+3.4 %) | 296.8 / 294 **menonjol** | 25.6 / 18.5 |
| R3Hp_B: R3-Hp: proporsi P3 penuh, p = 50.21 cm, LOD B | {"sprocket_ahead_p": 1.238, "idler_behind_p": 1.428, "sprocket_hub_above_rw_hub": 41, "idler_hub_above_rw_hub": 31.6, "wheel_pitch": 50.21} | 13 | 0 | 99.4 / 99 (+0.4 %) | 277.6 / 294 | 25.3 / 18.3 |
| R3FG_B: R3-FG: ujung dari P1 (F2/G, sensitivitas), LOD B | {"sprocket_ahead_p": 1.216, "idler_behind_p": 1.437, "sprocket_hub_above_rw_hub": 45, "idler_hub_above_rw_hub": 34.9} | 13 | 2 | 102.4 / 99 (+3.4 %) | 295.7 / 294 **menonjol** | 27.6 / 19.8 |

### Keterbacaan (LOD B). vis_slope = sudut tepi bawah siluet yang benar-benar tampak di layar; iou_r2rec = kemiripan siluet dengan rekomendasi r2

| Varian | Ukuran | roda terbaca (wajah/celah, dari n) | hf_energy | fragmen | IoU v2 | IoU r2-rek | lift depan px | vis_slope depan/belakang (°) |
|---|---|---|---|---|---|---|---|---|
| v2 | 48 | 0/3 dari 8 | 0.3281 | 6 | 1.0 | 0.852 | 0 | 0.0 / 0.0 |
| v2 | 32 | 1/3 dari 8 | 0.3189 | 5 | 1.0 | 0.879 | -1 | -9.5 / 0.0 |
| B | 48 | 7/0 dari 8 | 0.2487 | 2 | 0.852 | 1.0 | 2 | 33.7 / 26.6 |
| B | 32 | 1/0 dari 8 | 0.288 | 1 | 0.879 | 1.0 | 1 | 26.6 / 18.4 |
| R3H_B | 48 | 7/0 dari 8 | 0.2805 | 2 | 0.861 | 0.986 | 2 | 26.6 / 21.8 |
| R3H_B | 32 | 1/0 dari 8 | 0.3127 | 1 | 0.874 | 0.995 | 2 | 33.7 / 18.4 |
| R3Hp_B | 48 | 7/0 dari 8 | 0.2672 | 1 | 0.861 | 0.977 | 2 | 26.6 / 11.3 |
| R3Hp_B | 32 | 2/0 dari 8 | 0.2795 | 1 | 0.878 | 0.978 | 2 | 33.7 / 18.4 |
| R3FG_B | 48 | 7/0 dari 8 | 0.2785 | 2 | 0.858 | 0.984 | 2 | 26.6 / 21.8 |
| R3FG_B | 32 | 1/0 dari 8 | 0.3086 | 1 | 0.874 | 0.995 | 2 | 33.7 / 18.4 |

## sherman

### Geometri (satuan P; derajat untuk kemiringan). Kolom ref: nilai ±σ ukur. Status vs kelompok varian aset (S2, S3)

| Besaran | S2 (sherman_M4_vvss) | S3 (sherman_M4_vvss) | v2 | G2B | R3d_B |
|---|---|---|---|---|---|
| Kemiringan run bawah depan (°) | 47.4 ±5.6 | n/a | 0.9 **DEVIASI [1 ref, -8.3σ]** | 43.3 (konsisten [1 ref, -0.7σ]) | 43.3 (konsisten [1 ref, -0.7σ]) |
| Kemiringan run bawah belakang (°) | 41.2 ±5.1 | 18.9 ±4.3 | 1.3 **DEVIASI ASET [2 ref]** | 36.5 (dalam variasi ref [2 ref]) | 36.5 (dalam variasi ref [2 ref]) |
| D roda | 0.381 ±0.015 | 0.284 ±0.012 | 0.463 **DEVIASI ASET [2 ref]** | 0.385 (dalam variasi ref [2 ref]) | 0.380 (dalam variasi ref [2 ref]) |
| Jarak roda dalam bogie d | 0.572 ±0.0089 | 0.555 ±0.0072 | 0.430 **DEVIASI ASET [2 ref]** | 0.600 **DEVIASI ASET [2 ref]** | 0.563 (dalam variasi ref [2 ref]) |
| Sproket di depan R1 | 0.363 ±0.044 | n/a | 1.066 **DEVIASI [1 ref, +16.0σ]** | 0.319 (konsisten [1 ref, -1.0σ]) | 0.319 (konsisten [1 ref, -1.0σ]) |
| Sproket: tinggi hub | 0.407 ±0.043 | n/a | 0.033 **DEVIASI [1 ref, -8.6σ]** | 0.320 **DEVIASI [1 ref, -2.0σ]** | 0.320 **DEVIASI [1 ref, -2.0σ]** |
| Sproket: r | 0.198 ±0.031 | n/a | 0.248 (konsisten [1 ref, +1.6σ]) | 0.206 (konsisten [1 ref, +0.2σ]) | 0.204 (konsisten [1 ref, +0.2σ]) |
| Idler di belakang roda terakhir | 0.461 ±0.044 | 0.532 ±0.034 | 0.719 **DEVIASI ASET [2 ref]** | 0.430 (dalam variasi ref [2 ref]) | 0.430 (dalam variasi ref [2 ref]) |
| Idler: tinggi hub | 0.386 ±0.044 | 0.209 ±0.034 | 0.008 **DEVIASI ASET [2 ref]** | 0.310 (dalam variasi ref [2 ref]) | 0.310 (dalam variasi ref [2 ref]) |
| Idler: r | 0.177 ±0.031 | 0.167 ±0.025 | 0.223 (dalam variasi ref [2 ref]) | 0.185 (dalam variasi ref [2 ref]) | 0.183 (dalam variasi ref [2 ref]) |
| Hub roda di atas tanah | 0.198 ±0.033 | 0.188 ±0.026 (dikecualikan) | 0.240 (konsisten [1 ref, +1.2σ]) | 0.227 (konsisten [1 ref, +0.9σ]) | 0.224 (konsisten [1 ref, +0.8σ]) |
| Puncak run atas | 0.637 ±0.033 | 0.522 ±0.026 | 0.467 **DEVIASI ASET [2 ref]** | 0.564 (dalam variasi ref [2 ref]) | 0.564 (dalam variasi ref [2 ref]) |
| Siluet depan -> hub sproket (pita) | 0.251 ±0.047 | n/a | 0.344 (konsisten [1 ref, +2.0σ]) | 0.459 **DEVIASI [1 ref, +4.4σ]** | 0.455 **DEVIASI [1 ref, +4.3σ]** |
| Hub idler -> siluet belakang (pita) | 0.46 ±0.047 | 0.242 ±0.036 (≥, terpotong) (dikecualikan) | 0.349 **DEVIASI [1 ref, -2.3σ]** | 0.269 **DEVIASI [1 ref, -4.0σ]** | 0.267 **DEVIASI [1 ref, -4.1σ]** |
| Panjang siluet pita | 4.1 ±0.036 | 3.93 ±0.029 (≥, terpotong) (dikecualikan) | 4.907 **DEVIASI [1 ref, +22.6σ]** | 4.077 (konsisten [1 ref, -0.8σ]) | 4.034 (konsisten [1 ref, -2.0σ]) |

### Ringkasan per varian

| Varian | Override | Besaran diuji | DEVIASI | Sabuk (link / ref, %) | Tepi depan sproket / ujung hull (cm) | Kemiringan depan/belakang (°) |
|---|---|---|---|---|---|---|
| v2: SEBELUM: v2 (produksi) | - | 15 | 11 | n/a (v2 tanpa sabuk terhitung) | n/a | 0.9 / 1.3 |
| G2B: R2-G2B (rekomendasi r2) | - | 15 | 4 | 79 / 79 (+0.0 %) | 256.8 / 294 | 43.3 / 36.5 |
| R3d_B: R3-d: d/P 0,600 -> 0.563 (S2+S3), LOD B | {"pair_ratio_dP": 0.563} | 15 | 3 | 79 / 79 (+0.0 %) | 256.6 / 294 | 43.3 / 36.5 |

### Keterbacaan (LOD B). vis_slope = sudut tepi bawah siluet yang benar-benar tampak di layar; iou_r2rec = kemiripan siluet dengan rekomendasi r2

| Varian | Ukuran | roda terbaca (wajah/celah, dari n) | hf_energy | fragmen | IoU v2 | IoU r2-rek | lift depan px | vis_slope depan/belakang (°) |
|---|---|---|---|---|---|---|---|---|
| v2 | 48 | 0/2 dari 6 | 0.3589 | 1 | 1.0 | 0.865 | 1 | 6.3 / 9.5 |
| v2 | 32 | 0/2 dari 6 | 0.451 | 3 | 1.0 | 0.848 | 0 | 0.0 / 0.0 |
| G2B | 48 | 6/0 dari 6 | 0.259 | 1 | 0.865 | 1.0 | 3 | 45.0 / 26.6 |
| G2B | 32 | 6/0 dari 6 | 0.2676 | 2 | 0.848 | 1.0 | 2 | 33.7 / 33.7 |
| R3d_B | 48 | 6/0 dari 6 | 0.2615 | 1 | 0.867 | 0.998 | 3 | 45.0 / 26.6 |
| R3d_B | 32 | 6/0 dari 6 | 0.2691 | 2 | 0.848 | 1.0 | 2 | 33.7 / 33.7 |

