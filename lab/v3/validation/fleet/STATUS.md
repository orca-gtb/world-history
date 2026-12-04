# STATUS fleet lab (watchdog)

Run: 2026-12-04 21:35 UTC. Hasil: **WARN** (PASS 97, WARN 10, FAIL 0).

Dibuat otomatis oleh `lab/v3/fleet/watchdog.py`. Jangan diedit tangan.

| Lingkup | Cek | Hasil | Detail |
|---|---|---|---|
| grille | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| isu152 | konsistensi skala antar ref | WARN | spread 0.18 > 0.15 |
| puma | tinggi vs sumber | WARN | 250 vs 219.5 cm (+13.9%) |
| rso | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| sdkfz251 | cek silang antar ref (LOO) | WARN | 0.738 (n=2) |
| sdkfz251 | tinggi vs sumber | WARN | 200 vs 175 cm (+14.3%) |
| stug4 | panjang total (dgn laras) vs sumber | WARN | 634 vs 670 cm (-5.4%) |
| su152 | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| valentine | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| jagdpz4/stug4 | beda siluet di 48 px | WARN | IoU 0.917 >= 0.9: perlu ciri pembeda |

Cek PASS (97) disembunyikan; lihat `status.json`.
