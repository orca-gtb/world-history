"""Uji keterbacaan kendaraan (Sherman / Panzer IV / T-34) pada skala dan kabut berbeda.
Pengenal: cocokkan siluet (mask ternormalisasi, invarian arah) ke templat acuan (panjang 700 px, tanpa kabut). Kontras dihitung terhadap latar.
Hasil: akurasi 3-kelas + selisih luminansi kendaraan-latar (dL) per kondisi. Pakai: python3 scripts/ww2v2-vehtest.py [tag]"""
import subprocess, json, sys, os, numpy as np
from PIL import Image, ImageFilter
tag = sys.argv[1] if len(sys.argv) > 1 else "run"; OUT = f"out/veh-{tag}"; os.makedirs(OUT, exist_ok=True)
CW, CH = 760, 300; BG = np.array([0xb9, 0x9a, 0x70]); LENS = [120, 220, 400, 700]; HZ = [0.0, 0.35, 0.6, 0.8]; NAMES = ["sherman", "panzer4", "t34"]
lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
def cell(a, ci, fl): return a[fl * CH:(fl + 1) * CH, ci * CW:(ci + 1) * CW]
def feat(c):
    d = np.abs(c - BG).sum(axis=2).astype(float); mx = d.max()
    if mx < 6: return None, 0.0, 0.0
    m = d > 0.4 * mx; ys, xs = np.where(m)
    if len(xs) < 8: return None, 0.0, 0.0
    box = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; ar = box.shape[1] / box.shape[0]
    f = np.asarray(Image.fromarray((box * 255).astype(np.uint8)).resize((64, 24), Image.BILINEAR)).astype(np.float32) / 255
    dl = abs(lum(c[m].mean(axis=0)) - lum(BG)); return f, ar, dl
imgs = {}
for L in LENS:
    for hz in HZ:
        f = f"{OUT}/v-{L}-{int(hz * 100)}.png"
        if not os.path.exists(f): subprocess.run(["npx", "remotion", "still", "src/ww2/v2/index.tsx", "V2VehGrid", f, "--gl=angle", "--props", json.dumps({"len": L, "haze": hz})], check=True, capture_output=True)
        imgs[(L, hz)] = np.asarray(Image.open(f).convert("RGB")).astype(np.int32)
ref = {}
for ci, n in enumerate(NAMES):
    f, ar, _ = feat(cell(imgs[(700, 0.0)], ci, 0)); ref[n] = (f, ar)
tot = {}; print("len  haze   acc(3 kelas)   dL(lum)   catatan")
allacc = []
for L in LENS:
    for hz in HZ:
        ok = 0; dls = []
        for ci, n in enumerate(NAMES):
            for fl in (0, 1):
                f, ar, dl = feat(cell(imgs[(L, hz)], ci, fl)); dls.append(dl)
                if f is None: continue
                best = None
                for rn, (rf, rar) in ref.items():
                    for g in (rf, rf[:, ::-1]):
                        d = ((f - g) ** 2).mean() + 0.02 * (ar - rar) ** 2
                        if best is None or d < best[0]: best = (d, rn)
                ok += best[1] == n
        acc = ok / 6 * 100; allacc.append(acc)
        print(f"{L:4d} {int(hz * 100):3d}%  {acc:6.1f}%      {np.mean(dls):6.1f}   {'KONTRAS RENDAH' if np.mean(dls) < 12 else ''}")
        tot[f"{L}_{int(hz * 100)}"] = {"acc": acc, "dL": float(np.mean(dls))}
print(f"RATA-RATA akurasi bersih: {np.mean(allacc):.1f}%")
# --- tes keras: blur (sigma ~ L/120 px) + oklusi 35% lebar siluet pada 10 posisi; jarak dihitung hanya pada kolom yang terlihat ---
print("\nTES KERAS: blur + 35% siluet tertutup (kasus terburuk dari 10 posisi oklusi)")
hard = {}
def featm(c, sig):
    im = Image.fromarray(c.astype(np.uint8)).filter(ImageFilter.GaussianBlur(sig)); return feat(np.asarray(im).astype(np.int32))
for L in LENS:
    for hz in HZ:
        worst = 100.0; meanacc = []
        for pos in range(10):
            ok = 0
            for ci, n in enumerate(NAMES):
                for fl in (0, 1):
                    f, ar, dl = featm(cell(imgs[(L, hz)], ci, fl), max(0.8, L / 120))
                    if f is None: continue
                    c0 = int(pos / 9 * (64 * 0.65)); vis = np.ones(64, bool); vis[c0:c0 + int(64 * 0.35)] = False
                    best = None
                    for rn, (rf, rar) in ref.items():
                        for g in (rf, rf[:, ::-1]):
                            d = ((f[:, vis] - g[:, vis]) ** 2).mean() + 0.02 * (ar - rar) ** 2
                            if best is None or d < best[0]: best = (d, rn)
                    ok += best[1] == n
            meanacc.append(ok / 6 * 100)
        hard[f"{L}_{int(hz * 100)}"] = {"worst": min(meanacc), "mean": float(np.mean(meanacc))}
        print(f"{L:4d} {int(hz * 100):3d}%  terburuk {min(meanacc):5.1f}%  rata-rata {np.mean(meanacc):5.1f}%")
print(f"RATA-RATA tes keras: {np.mean([v['mean'] for v in hard.values()]):.1f}%  | terburuk mutlak: {min(v['worst'] for v in hard.values()):.1f}%")
tot["hard"] = hard
json.dump(tot, open(f"{OUT}/result.json", "w"), indent=1)
