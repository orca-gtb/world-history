"""Uji keterbacaan pembeda faksi pada skala kecil + kabut (objektif, kNN 1 tetangga).
Latih HANYA pada idle+aim, uji pada walk/run/fire (pose tak terlihat; protokol keras); dua arah hadap ikut.
Hasil: akurasi 6-skin dan 3-faksi untuk (a) bentuk saja (mask) dan (b) bentuk+nada rata-rata. Pakai: python3 scripts/ww2v2-smalltest.py [tag]"""
import subprocess, json, sys, os, numpy as np
from PIL import Image
tag = sys.argv[1] if len(sys.argv) > 1 else "run"; NOW = len(sys.argv) > 2 and sys.argv[2] == "noweapon"; OUT = f"out/small-{tag}"; os.makedirs(OUT, exist_ok=True)
CW, CH = 210, 125; BG = np.array([0xb9, 0x9a, 0x70])
HS = [40, 70, 110]; HZ = [0.0, 0.35, 0.65]; fac = lambda s: (0, 0, 1, 1, 2, 2)[s]
def feats(img):
    a = np.asarray(img.convert("RGB")).astype(np.int32); cells = []
    for idx in range(96):
        col, row = idx % 12, idx // 12; c = a[row * CH:(row + 1) * CH, col * CW:(col + 1) * CW]
        m = (np.abs(c - BG).sum(axis=2) > 14)
        small = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((42, 25), Image.BILINEAR)).astype(np.float32) / 255
        tone = c[m].mean(axis=0) if m.sum() > 10 else BG.astype(float)
        cells.append((idx, small.ravel(), tone))
    return cells
res = {}
for h in HS:
    for hz in HZ:
        f = f"{OUT}/g-{h}-{int(hz * 100)}.png"
        if not os.path.exists(f): subprocess.run(["npx", "remotion", "still", "src/ww2/v2/index.tsx", "V2Small", f, "--gl=angle", "--props", json.dumps({"h": h, "haze": hz, "noWeapon": NOW})], check=True, capture_output=True)
        cells = feats(Image.open(f)); X = np.array([c[1] for c in cells]); T = np.array([c[2] for c in cells]); lab = np.array([c[0] // 16 for c in cells]); pose = np.array([(c[0] % 16) // 2 for c in cells])
        tr, te = np.isin(pose, [0, 3, 7]), np.isin(pose, [1, 2, 4, 5, 6])
        out = {}
        for name, F in (("shape", X), ("shape+tone", np.hstack([X, np.repeat(T, 20, axis=1) / 255.0 * 1.0]))):
            d = ((F[te][:, None, :] - F[tr][None, :, :]) ** 2).sum(axis=2); pred = lab[tr][d.argmin(axis=1)]
            out[name] = {"skin": round(float((pred == lab[te]).mean()) * 100, 1), "faction": round(float((np.array([fac(p) for p in pred]) == np.array([fac(l) for l in lab[te]])).mean()) * 100, 1)}
        res[f"h{h}_haze{int(hz * 100)}"] = out
        print(f"h={h:3d}px haze={int(hz * 100):2d}%  shape: faksi {out['shape']['faction']:5.1f}% skin {out['shape']['skin']:5.1f}%   shape+tone: faksi {out['shape+tone']['faction']:5.1f}% skin {out['shape+tone']['skin']:5.1f}%", flush=True)
json.dump(res, open(f"{OUT}/result.json", "w"), indent=1)
for k in ("shape", "shape+tone"):
    print(f"RATA-RATA {k}: faksi {np.mean([v[k]['faction'] for v in res.values()]):.1f}%  skin {np.mean([v[k]['skin'] for v in res.values()]):.1f}%")
