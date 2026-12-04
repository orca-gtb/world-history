# r2 vs r1 (REPORT.md) - perbandingan angka

Rekomendasi dari config: `{"panzer4": "B", "sherman": "G2B", "t34": "A"}`

## Metrik per varian (48/32 px)

Dicek 130 angka. Berbeda: **0**.

Semua identik dengan r1 (SVG identik byte-per-byte, metrik deterministik).

## IoU siluet lintas tank (rata-rata 3 pasangan)

| set | 48 px | 32 px | catatan |
|---|---|---|---|
| sebelum | 0.648 (r1 0.648) | 0.646 (r1 0.646) |  |
| alt_A | 0.689 (r1 0.689) | 0.695 (r1 0.695) |  |
| alt_B | 0.742 (r1 0.742) | 0.745 (r1 0.745) | r1 menamai set ini 'rekomendasi' padahal isinya T-34 B |
| alt_C | 0.708 (r1 0.708) | 0.733 (r1 0.733) |  |
| rekomendasi | 0.733 (r1 n/a) | 0.731 (r1 n/a) | BARU: set rekomendasi sebenarnya (T-34 = A) |
