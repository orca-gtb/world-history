# specs_vb · unit Villers-Bocage (lab-spec, 8 Des 2026)

Dipakai oleh `lab/v4/scenes/vb/labunits.tsx` (VB short v2) dan dirender oleh `FleetVehicle` yang sama dengan 21 unit fleet lain.
Dibuat oleh `python3 lab/v3/fleet/author_vb.py` lalu gear Firefly oleh `lab/v3/fleet/vb_gear.ts` (esbuild + node).

**Status: lab-spec, BUKAN telusuran foto.** Fleet lain diukur dari gambar referensi Nanda. Untuk empat unit ini belum ada referensi
(Wikimedia diblok dari container), jadi garis luar disusun dari ukuran bersumber + tata letak. Cek 3-view tetap wajib sebelum QG5.

Kode: S = sumber sekunder bersitasi, D = turunan hitung/lab terukur, H = asumsi bentuk (provisional).

| Unit | Nilai | Angka | Kind | Sumber | Catatan |
|---|---|---|---|---|---|
| carrier | length | 366 | S | WP-UC |  |
| carrier | height | 157 | S | WP-UC | termasuk kepala kru/senapan; lambung ±150 H |
| carrier | layout | "Horstmann: bogie 2 roda depan + 1 roda belakang" | H | - |  |
| carrier | bren | "senapan Bren di pelat depan" | H | - |  |
| cromwell | length | 635 | S | WP-CR |  |
| cromwell | height | 249 | S | WP-CR |  |
| cromwell | ground_clearance | 41 | S | WP-CR |  |
| cromwell | road_wheels | 5 | S | WP-CR | Christie 5 roda/sisi, tanpa roller balik |
| cromwell | road_wheel_r | 41 | H | - |  |
| cromwell | wheel_pitch | 100 | H | - |  |
| cromwell | muzzle_x | 370 | H | - | overhang 53 cm di depan hull; panjang total dg meriam belum ditemukan |
| cromwell | hull_roof_h | 182 | H | - |  |
| cromwell | turret_x | [-49, 171] | H | - |  |
| cromwell | gun_axis_h | 212 | H | - |  |
| firefly | hull_length | 589 | S | WP-FF | hull M4A4 |
| firefly | overall_length | 777 | S | WP-FF |  |
| firefly | height | 274 | S | WP-FF |  |
| firefly | front_rear_profile | "R5" | D | LAB-R5 | titik R5 (M4/M4A1) digeser ke hidung 294,5; dek mesin +25 cm |
| firefly | turret | "R6 smoothTurret + shift" | D | LAB-R5 |  |
| firefly | bustle | [-152, -92] | H | - | kotak radio belakang turret khas Firefly |
| firefly | gun_axis_h | 225.6 | D | LAB-R5 |  |
| firefly | muzzle_x | 482.5 | D | WP-FF |  |
| firefly | gear | "G2 83 link" | D | LAB-RG |  |
| tiger1 | hull_length | 631.6 | S | WP-T1 |  |
| tiger1 | overall_length_gun_fwd | 845 | S | WP-T1 |  |
| tiger1 | height | 300 | S | WP-T1 | puncak kupola |
| tiger1 | ground_clearance | 47 | S | WP-T1 |  |
| tiger1 | muzzle_x | 529.2 | D | WP-T1 | 845 - hull/2, laras lurus ke depan |
| tiger1 | road_wheel_r | 40 | H | - | roda 800 mm: angka umum, belum dicek ke sumber |
| tiger1 | stations | 8 | H | - | pengetahuan umum, belum dicek ke sumber |
| tiger1 | station_pitch | 50 | H | - | jarak stasiun; tiger2 lab (terukur) 56 cm |
| tiger1 | hull_roof_h | 190 | H | - |  |
| tiger1 | turret_roof_h | 284 | H | - |  |
| tiger1 | gun_axis_h | 236 | H | - |  |
| tiger1 | turret_x | [-124, 144] | H | - |  |
| tiger1 | front_plates | "tegak + glacis pendek + hidung miring" | H | - |  |

## Cek konsistensi
- Firefly: sabuk 83 link x 6 in (M4A4) dimasukkan ke solver gear Sherman G2 (terukur). Hasil: idler -261 (tepi -288) dan sproket 256 (tepi 286),
  pas di dalam hull M4A4 589 cm (ujung ±294,5) tanpa disetel. Dengan 79 link (M4/M4A1) sproket berhenti 37 cm di belakang hidung, jadi 83 link konsisten.
- Tiger I: moncong di x = 529,2 = 845 - 631,6/2 (panjang dg meriam S). Tinggi puncak kupola 300 (S).

## Sumber
- **WP-T1**: en.wikipedia 'Tiger I' infobox (akses 8 Des 2026), mengutip Jentz & Doyle: hull 6,316 m; dg meriam 8,45 m; tinggi 3,00 m; ground clearance 0,47 m; KwK 36 L/56
- **WP-FF**: en.wikipedia 'Sherman Firefly' infobox (akses 8 Des 2026): hull 5,89 m; dg meriam 7,77 m; tinggi 2,74 m; VVSS; QF 17-pdr
- **LAB-R5**: lab/v3/r5/specs/sherman_r5.json (diukur dari 2 gambar + TM 9-731A): hidung, glacis, atap, dek belakang, turret, sumbu laras
- **LAB-RG**: lab/v3/tracks/specs/sherman.rg.json G2 (P-NYSMM + TM 9-731A), sabuk diperpanjang ke 83 link M4A4
- **WP-UC**: en.wikipedia 'Universal Carrier' infobox (akses 8 Des 2026): panjang 3,66 m; lebar 2,06 m; tinggi 1,57 m; suspensi Horstmann
- **WP-CR**: en.wikipedia 'Cromwell tank' infobox (akses 8 Des 2026), mengutip Fletcher 1983: panjang 6,35 m; tinggi 2,49 m; ground clearance 0,41 m; suspensi Christie; QF 75 mm
