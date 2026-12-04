"""lab/v3 Track R3 - bacaan baru: ujung siluet samping di pita running gear/hull (4 Des 2026).
  python3 -I lab/v3/r3/read_band_r3.py <dir_refs2>      (gambar referensi di scratchpad; tidak di-commit)
Pita = baris hub_y - 2,2 D s.d. hub_y - 0,4 D (di atas run bawah, di bawah turret/meriam). Di tiap baris dicari piksel paling kiri/kanan
yang berbeda > 20 level dari latar (median 5 baris atas+bawah). Ujung = min/maks seluruh pita. Ujung yang menyentuh tepi gambar
ditandai clipped (nilai = batas bawah panjang). Definisi yang SAMA dipakai pada render aset (review_r3.py), jadi perbandingan sejenis.
sigma bacaan = 2 px (anti-alias / bayangan tepi). Menulis field px.band ke lab/v3/r3/specs/refs_r3.json.
"""
import json, sys
import numpy as np
from PIL import Image
D3 = "lab/v3/r3/specs/refs_r3.json"; R = json.load(open(D3)); src = sys.argv[1]
for rid, r in R["refs"].items():
    if rid == "P2": continue
    px = r["px"]; a = np.asarray(Image.open(f"{src}/{rid}.jpg").convert("L"), float); W = a.shape[1]
    bg = float(np.median(np.r_[a[:5].ravel(), a[-5:].ravel()])); lo, hi = [], []
    for y in range(int(px["hub_y"] - 2.2 * px["D_px"]), int(px["hub_y"] - 0.4 * px["D_px"])):
        nz = np.nonzero(np.abs(a[y] - bg) > 20)[0]
        if len(nz): lo.append(int(nz.min())); hi.append(int(nz.max()))
    mn, mx = min(lo), max(hi)
    px["band"] = {"min_x": mn, "max_x": mx, "clip_min": mn <= 1, "clip_max": mx >= W - 2, "bg": bg, "W": W, "sig_px": 2,
                  "valid": bg > 200, "note": "latar putih" if bg > 200 else "latar tidak putih (cut-out abu-abu): tidak valid"}
json.dump(R, open(D3, "w"), indent=1, ensure_ascii=False)
print({k: v["px"].get("band") for k, v in R["refs"].items()})
