"""Validasi kendaraan v2 (menjawab kritik Angie pada vehtest.py): OKLUSI VISUAL sungguhan (prajurit dan asap digambar di depan kendaraan),
templat dari KONDISI BERBEDA (panjang 400px, kabut 35%) bukan acuan bersih yang sama, pencocokan IoU dengan pergeseran (FFT). 3 jenis x 2 arah x 4 skala x 4 kabut x {bersih, oklusi} + blur.
KETERBATASAN yang tetap berlaku: hanya pandangan samping (tidak ada sudut kamera lain), siluet saja, BUKAN uji persepsi manusia. Pakai: python3 scripts/ww2v2-vehtest2.py [tag]"""
import subprocess, json, sys, os, numpy as np
from PIL import Image, ImageFilter
tag = sys.argv[1] if len(sys.argv) > 1 else "v2"; OUT = f"out/veh2-{tag}"; os.makedirs(OUT, exist_ok=True)
CW, CH = 760, 300; BG = np.array([0xb9, 0x9a, 0x70]); LENS = [120, 220, 400, 700]; HZ = [0.0, 0.35, 0.6, 0.8]; NAMES = ["sherman", "panzer4", "t34"]
def render(L, hz, occ):
    f = f"{OUT}/v-{L}-{int(hz * 100)}-{'o' if occ else 'c'}.png"
    if not os.path.exists(f): subprocess.run(["npx", "remotion", "still", "src/ww2/v2/index.tsx", "V2VehGrid", f, "--gl=angle", "--props", json.dumps({"len": L, "haze": hz, "occlude": occ})], check=True, capture_output=True)
    return np.asarray(Image.open(f).convert("RGB")).astype(np.int32)
def cell(a, ci, fl): return a[fl * CH:(fl + 1) * CH, ci * CW:(ci + 1) * CW]
def mask(c, sig=0.0, aff=None):
    if sig: c = np.asarray(Image.fromarray(c.astype(np.uint8)).filter(ImageFilter.GaussianBlur(sig))).astype(np.int32)
    d = np.abs(c - BG).sum(axis=2).astype(float); m = d > 0.4 * d.max() if d.max() > 6 else np.zeros(c.shape[:2], bool)
    if aff is None or m.sum() < 20: return m
    ys, xs = np.where(m); pad = 60; box = m[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]; h, w = box.shape; cx, cy = w / 2, h / 2
    a_, b_, d_, e_ = aff  # x' = a x + b y ; y' = d x + e y  (sekitar PUSAT siluet; invers dipakai PIL)
    M = np.array([[a_, b_], [d_, e_]]); Mi = np.linalg.inv(M); cc = np.array([cx, cy]) - Mi @ np.array([cx, cy])
    out = Image.fromarray((box * 255).astype(np.uint8)).transform((w, h), Image.AFFINE, (Mi[0, 0], Mi[0, 1], cc[0], Mi[1, 0], Mi[1, 1], cc[1]), resample=Image.BILINEAR)
    return np.asarray(out) > 127
def crop(m):
    ys, xs = np.where(m); return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1] if len(xs) else m
def best_iou(m, t):
    # korelasi silang via FFT: inter(dx,dy) ; IoU = inter / (|m| + |t| - inter)
    H, W = m.shape; th, tw = t.shape
    if th > H or tw > W: return 0.0
    P = (H + th, W + tw); Fm = np.fft.rfft2(m.astype(float), P); Ft = np.fft.rfft2(t[::-1, ::-1].astype(float), P)
    inter = np.fft.irfft2(Fm * Ft, P)[th - 1:H, tw - 1:W]; return float((inter / (m.sum() + t.sum() - inter + 1e-9)).max())
# templat: dari kondisi BERBEDA dari uji (panjang 400, kabut 35%), bersih, kedua arah
TA = render(400, 0.35, False); tmpl = {(n, fl): crop(mask(cell(TA, ci, fl))) for ci, n in enumerate(NAMES) for fl in (0, 1)}
# 'sudut' = pendekatan AFFINE kamera sedikit berbeda (squash vertikal 0,88 ~ kamera lebih tinggi, rotasi 4 derajat, geser 0,08 ~ yaw kecil). BUKAN pandangan 3/4 sungguhan: itu butuh aset baru.
AFF = (1.0, 0.08, 0.07, 0.88)  # shear x 0,08, rotasi ringan, squash vertikal 0,88
def rescale(t, ratio): im = Image.fromarray((t * 255).astype(np.uint8)); return np.asarray(im.resize((max(2, int(im.width * ratio)), max(2, int(im.height * ratio))), Image.BILINEAR)) > 127
res = {}; print("panjang kabut | bersih  oklusi  oklusi+blur  +sudut   (akurasi 3-kelas, 6 sel per kondisi)")
for L in LENS:
    for hz in HZ:
        acc = {}
        for occ, sig, key, aff in ((False, 0.0, "bersih", None), (True, 0.0, "oklusi", None), (True, max(0.8, L / 120), "oklusi+blur", None), (True, max(0.8, L / 120), "oklusi+blur+sudut", AFF)):
            A = render(L, hz, occ); ok = 0
            for ci, n in enumerate(NAMES):
                for fl in (0, 1):
                    m = mask(cell(A, ci, fl), sig, aff)
                    if m.sum() < 20: continue
                    sc = {k: best_iou(m, rescale(t, L / 400)) for k, t in tmpl.items()}; ok += max(sc, key=sc.get)[0] == n
            acc[key] = round(ok / 6 * 100, 1)
        res[f"{L}_{int(hz * 100)}"] = acc; print(f"{L:4d}px  {int(hz * 100):3d}%   | {acc['bersih']:5.1f}  {acc['oklusi']:5.1f}   {acc['oklusi+blur']:5.1f}   {acc['oklusi+blur+sudut']:5.1f}", flush=True)
avg = {k: round(float(np.mean([v[k] for v in res.values()])), 1) for k in ("bersih", "oklusi", "oklusi+blur", "oklusi+blur+sudut")}
worst = {k: min(v[k] for v in res.values()) for k in ("bersih", "oklusi", "oklusi+blur", "oklusi+blur+sudut")}
print("RATA-RATA", avg, "| TERBURUK", worst); res["_avg"] = avg; res["_worst"] = worst; json.dump(res, open(f"{OUT}/result.json", "w"), indent=1)
