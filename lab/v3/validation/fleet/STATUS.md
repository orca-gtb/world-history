# STATUS fleet lab (watchdog)

Run: 2026-12-07 00:36 UTC. Hasil: **FAIL** (PASS 99, WARN 13, FAIL 1).

Dibuat otomatis oleh `lab/v3/fleet/watchdog.py`. Jangan diedit tangan.

| Lingkup | Cek | Hasil | Detail |
|---|---|---|---|
| repo | hanya file lab fleet yang berubah | FAIL | lab/v3/tracks/render-track.tsx, lab/v4/scenes/war2d.tsx, lab/v4/scenes/phys2d.ts |
| grille | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| is2 | panjang total (dgn laras) vs sumber | WARN | 935 vs 990 cm (-5.6%) |
| isu152 | konsistensi skala antar ref | WARN | spread 0.18 > 0.15 |
| puma | tinggi vs sumber | WARN | 250 vs 219.5 cm (+13.9%) |
| rso | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| sdkfz251 | cek silang antar ref (LOO) | WARN | 0.738 (n=2) |
| sdkfz251 | tinggi vs sumber | WARN | 200 vs 175 cm (+14.3%) |
| stug4 | panjang total (dgn laras) vs sumber | WARN | 634 vs 670 cm (-5.4%) |
| su152 | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| t34_85 | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| t34_85 | tinggi vs sumber | WARN | 248 vs 272 cm (-8.8%) |
| valentine | cek silang antar ref (LOO) | WARN | hanya 1 ref: tidak ada cek independen |
| jagdpz4/stug4 | beda siluet di 48 px | WARN | IoU 0.917 >= 0.9: perlu ciri pembeda |

Cek PASS (99) disembunyikan; lihat `status.json`.
