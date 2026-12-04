"""lab/v3 TRACK SYSTEM REFINEMENT - metrik + contact sheet dari render lab/v3/out/tracks (jalankan tracks_render.mjs dulu).
Keluaran: lab/v3/validation/tracks/{metrics.json, <tank>_contact.png, <tank>_mech.png, overview_before_after.png}.
Metrik per ukuran (48 px, 32 px = lebar kanvas viewBox, LOD dihitung dari skala yang sama):
  wheel_face_hits : roda yang pusatnya lebih terang >= 8 level dari dua titik tengah tetangga (roda terbaca sebagai cakram)
  gap_hits        : titik tengah antar roda yang lebih terang >= 8 dari dua pusat roda di sebelahnya (roda terbaca lewat celah/sisir)
  hf_energy       : rata-rata |Laplacian| luminans di pita running gear (tanah s.d. puncak roda + 8 cm), 0-1; tinggi = bising
  fragments/holes : komponen terhubung alpha>=0.5 / lubang latar tertutup di pita running gear
  iou_before      : IoU masker alpha terhadap varian SEBELUM pada kanvas yang sama (identitas siluet)
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

O = "lab/v3/out/tracks"; V = "lab/v3/validation/tracks"; os.makedirs(V, exist_ok=True)
meta = json.load(open(f"{O}/meta.json")); BG = (239, 230, 210)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f12, f14, f16b = ImageFont.truetype(FONT, 12), ImageFont.truetype(FONT, 14), ImageFont.truetype(FB, 16)
mech = {m["name"].split(":")[0] + ":" + m["name"].split(":")[1]: m for m in meta["mechanics"]}
# roda jalan sebenarnya (x cm, hub h, r) per tank/varian
v2g = meta["v2_geometry"]
def wheels(tank, var):
    if tank == "panzer4":
        return (v2g["panzer4"]["wheels_x"], 24, 24) if var.startswith("v2") else (mech["panzer4:G2"]["wheels_x"], mech["panzer4:G2"]["wheel_hub_h"], 23.5)
    if tank == "sherman":
        if var == "v2": return (v2g["sherman"]["wheels_x"], 29, 28)
        m = mech["sherman:G1" if var.startswith("G1") else "sherman:G2"]; return (m["wheels_x"], m["wheel_hub_h"], 28)
    m = mech["t34:a3pos"]; return (m["wheels_x"], m["wheel_hub_h"], 41.5)
BEFORE = {"panzer4": "v2", "sherman": "v2", "t34": "a3"}

def load(tank, var, sz):
    return Image.open(f"{O}/{tank}_{var}_{sz}.png").convert("RGBA")
def comp(im):
    b = Image.new("RGB", im.size, BG); b.paste(im, (0, 0), im); return b
def lum(im): return np.asarray(comp(im).convert("L"), dtype=float)

def metrics(tank, var, sz):
    f = meta["tanks"][tank]["vars"][var]["files"][sz]; vx = meta["tanks"][tank]["vb"][0]; px = f["px_per_cm"]; gy = f["ground_y_px"]
    im = load(tank, var, sz); L = lum(im); A = np.asarray(im)[:, :, 3] / 255.0
    xs, hub, r = wheels(tank, var); xs = sorted(xs)
    yrow = int(round(gy - hub * px)); yrow = min(max(yrow, 0), L.shape[0] - 1)
    prof = L[yrow]
    X = lambda xc: int(round((xc - vx) * px))
    cen = [prof[min(max(X(x), 0), len(prof) - 1)] for x in xs]
    mids = [prof[min(max(X((xs[i] + xs[i + 1]) / 2), 0), len(prof) - 1)] for i in range(len(xs) - 1)]
    face = sum(1 for i, c in enumerate(cen) if (i == 0 or c - mids[i - 1] >= 8) and (i == len(cen) - 1 or c - mids[i] >= 8) and len(cen) > 1)
    gaps = sum(1 for i, m in enumerate(mids) if m - cen[i] >= 8 and m - cen[i + 1] >= 8)
    y0 = max(0, int(round(gy - (hub + r + 8) * px))); y1 = min(L.shape[0], int(round(gy)) + 1)
    band = L[y0:y1]; lap = np.abs(ndi.laplace(band)) / 255.0
    mb = A[y0:y1] >= 0.5; frag = ndi.label(mb)[1]; holes = ndi.label(~mb)[1] - 1 if mb.any() else 0
    bef = np.asarray(load(tank, BEFORE[tank], sz))[:, :, 3] >= 128; cur = A >= 0.5
    iou = float((bef & cur).sum() / max(1, (bef | cur).sum()))
    return {"true_wheels": len(xs), "wheel_face_hits": face, "gap_hits": gaps, "readable_units": max(face, gaps + 1 if gaps else 0),
            "hf_energy": round(float(lap.mean()), 4), "fragments_band": int(frag), "holes_band": int(max(0, holes)), "iou_before": round(iou, 3), "row_px": yrow}

def norm_mask(tank, var, sz, W=46, H=20):
    a = np.asarray(load(tank, var, sz))[:, :, 3]; ys, xs = np.nonzero(a >= 128)
    c = Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).resize((W, H), Image.BILINEAR)
    return np.asarray(c) >= 128

OUT = {"_doc": __doc__, "per_variant": {}, "cross_tank_iou": {}}
for tank, td in meta["tanks"].items():
    OUT["per_variant"][tank] = {}
    for var, vd in td["vars"].items():
        if "48" not in vd["files"]: continue
        OUT["per_variant"][tank][var] = {sz: metrics(tank, var, sz) for sz in ("48", "32", "L")}
REC = {"panzer4": "B", "sherman": "G2B", "t34": "B"}
SETS = (("sebelum", BEFORE), ("alt_A", {"panzer4": "A", "sherman": "G2A", "t34": "A"}), ("alt_B", REC), ("alt_C", {"panzer4": "C", "sherman": "G2C", "t34": "C"}))
for label, sel in SETS:
    for sz in ("48", "32"):
        ms = {t: norm_mask(t, v, sz) for t, v in sel.items()}; tt = list(ms)
        OUT["cross_tank_iou"][f"{label}_{sz}"] = {f"{a}~{b}": round(float((ms[a] & ms[b]).sum() / max(1, (ms[a] | ms[b]).sum())), 3) for i, a in enumerate(tt) for b in tt[i + 1:]}
json.dump(OUT, open(f"{V}/metrics.json", "w"), indent=1, ensure_ascii=False)

# ---------- contact sheets ----------
def tile(tank, var, sz, scale):
    im = comp(load(tank, var, sz)); return im.resize((im.width * scale, im.height * scale), Image.NEAREST) if scale > 1 else im
def contact(tank, vars_, out, title):
    LW = 600; rows = []
    for v in vars_:
        big = comp(load(tank, v, "L")); big = big.resize((LW, round(big.height * LW / big.width)), Image.LANCZOS)
        has = "48" in meta["tanks"][tank]["vars"][v]["files"]
        rows.append((v, big, [tile(tank, v, "48", 1), tile(tank, v, "48", 5), tile(tank, v, "32", 1), tile(tank, v, "32", 5)] if has else []))
    colx = [LW + 20, LW + 80, LW + 340, LW + 390]; W = LW + 560
    H = 60 + sum(max(b.height, 110) + 36 for _, b, _ in rows)
    S = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(S)
    d.text((10, 10), title, font=f16b, fill=(0, 0, 0))
    for x, t in zip(colx, ["48 px", "48 px x5", "32 px", "32 px x5"]): d.text((x, 38), t, font=f12, fill=(60, 60, 60))
    y = 60
    for v, big, sm in rows:
        lab = meta["tanks"][tank]["vars"][v]["label"]; d.text((10, y), f"[{v}] {lab}", font=f14, fill=(0, 0, 0)); y += 20
        S.paste(big, (0, y))
        for x, t in zip(colx, sm): S.paste(t, (x, y + 10))
        if v in OUT["per_variant"][tank]:
            m48, m32 = OUT["per_variant"][tank][v]["48"], OUT["per_variant"][tank][v]["32"]
            txt = (f"48px: cakram {m48['wheel_face_hits']}/{m48['true_wheels']}  celah {m48['gap_hits']}  noise {m48['hf_energy']}  IoU {m48['iou_before']}\n"
                   f"32px: cakram {m32['wheel_face_hits']}/{m32['true_wheels']}  celah {m32['gap_hits']}  noise {m32['hf_energy']}  IoU {m32['iou_before']}")
            d.multiline_text((LW + 20, y + 80), txt, font=f12, fill=(40, 40, 40), spacing=3)
        y += max(big.height, 110) + 16
    S.save(out)
contact("panzer4", ["v2", "A", "B", "C"], f"{V}/panzer4_contact.png", "Panzer IV Ausf. H - track/running gear: SEBELUM (v2) vs alternatif A/B/C (lab)")
contact("panzer4", ["v2_noskirt", "A_noskirt"], f"{V}/panzer4_mech.png", "Panzer IV - cek mekanis tanpa Schürzen (hanya untuk inspeksi; aset tetap pakai Schürzen)")
contact("sherman", ["v2", "G1A", "G2A", "G2B", "G2C"], f"{V}/sherman_contact.png", "M4 Sherman (VVSS) - SEBELUM (v2) vs G1 (posisi v2) / G2 (rasio foto + sabuk 79 x 6 in)")
contact("t34", ["a3", "A", "B", "C"], f"{V}/t34_contact.png", "T-34 obr. 1942 - SEBELUM (a.3, disetujui) vs A/B/C (posisi roda tetap)")

# ---------- overview sebelum/sesudah ----------
LW = 420; pairs = [("panzer4", "v2", "B"), ("sherman", "v2", "G2B"), ("t34", "a3", "B")]
S = Image.new("RGB", (2 * (LW + 200) + 40, 70 + 3 * 230), (255, 255, 255)); d = ImageDraw.Draw(S)
d.text((10, 10), "Sebelum vs rekomendasi (besar | 48 px x4 | 32 px x4)", font=f16b, fill=(0, 0, 0))
for i, (t, b, a) in enumerate(pairs):
    for j, v in enumerate((b, a)):
        x0, y0 = 10 + j * (LW + 220), 50 + i * 230
        big = comp(load(t, v, "L")); big = big.resize((LW, round(big.height * LW / big.width)), Image.LANCZOS)
        d.text((x0, y0), f"{t} [{v}] " + ("SEBELUM" if j == 0 else "REKOMENDASI"), font=f12, fill=(0, 0, 0))
        S.paste(big, (x0, y0 + 18)); S.paste(tile(t, v, "48", 4), (x0 + LW + 8, y0 + 18)); S.paste(tile(t, v, "32", 4), (x0 + LW + 8, y0 + 110))
S.save(f"{V}/overview_before_after.png")
print(json.dumps({t: {v: {s: (m[s]["wheel_face_hits"], m[s]["gap_hits"], m[s]["true_wheels"], m[s]["hf_energy"], m[s]["iou_before"], m[s]["fragments_band"]) for s in ("48", "32")} for v, m in tv.items()} for t, tv in OUT["per_variant"].items()}, indent=0))
print(json.dumps(OUT["cross_tank_iou"]))
