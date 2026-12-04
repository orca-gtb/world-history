"""lab/v3 Track Refinement - REVIEW r2 (4 Des 2026).
Koreksi: rekomendasi + label varian dibaca dari lab/v3/out/tracks/meta.json (sumber: RECOMMENDED di tracks_render.tsx), bukan hardcode.
Tiap tile diberi sidik sha256 SVG yang benar-benar dirender. Hasil r1 (validation/tracks/*.png, metrics.json) TIDAK ditimpa.
Keluaran: lab/v3/validation/tracks/r2/{render_config.json, metrics_r2.json, compare_r1.md, *_contact_r2.png, overview_r2.png}
Jalankan setelah: node lab/v3/audit/tracks_render.mjs
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

O = "lab/v3/out/tracks"; V = "lab/v3/validation/tracks/r2"; os.makedirs(V, exist_ok=True)
meta = json.load(open(f"{O}/meta.json")); R1 = json.load(open("lab/v3/validation/tracks/metrics.json"))
REC, BEFORE = meta["recommended"], meta["before"]; BG = (239, 230, 210)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f11, f13, f13b, f16b = ImageFont.truetype(FONT, 11), ImageFont.truetype(FONT, 13), ImageFont.truetype(FB, 13), ImageFont.truetype(FB, 16)
mech = {":".join(m["name"].split(":")[:2]): m for m in meta["mechanics"]}; v2g = meta["v2_geometry"]

def wheels(tank, var):
    if tank == "panzer4":
        return (v2g["panzer4"]["wheels_x"], 24, 24) if var.startswith("v2") else (mech["panzer4:G2"]["wheels_x"], mech["panzer4:G2"]["wheel_hub_h"], 23.5)
    if tank == "sherman":
        if var == "v2": return (v2g["sherman"]["wheels_x"], 29, 28)
        m = mech["sherman:G1" if var.startswith("G1") else "sherman:G2"]; return (m["wheels_x"], m["wheel_hub_h"], 28)
    m = mech["t34:a3pos"]; return (m["wheels_x"], m["wheel_hub_h"], 41.5)

load = lambda t, v, sz: Image.open(f"{O}/{t}_{v}_{sz}.png").convert("RGBA")
def comp(im): b = Image.new("RGB", im.size, BG); b.paste(im, (0, 0), im); return b

def metrics(tank, var, sz):  # definisi identik dengan tracks_metrics.py (r1)
    f = meta["tanks"][tank]["vars"][var]["files"][sz]; vx = meta["tanks"][tank]["vb"][0]; px = f["px_per_cm"]; gy = f["ground_y_px"]
    im = load(tank, var, sz); L = np.asarray(comp(im).convert("L"), dtype=float); A = np.asarray(im)[:, :, 3] / 255.0
    xs, hub, r = wheels(tank, var); xs = sorted(xs)
    prof = L[min(max(int(round(gy - hub * px)), 0), L.shape[0] - 1)]; X = lambda xc: min(max(int(round((xc - vx) * px)), 0), len(prof) - 1)
    cen = [prof[X(x)] for x in xs]; mids = [prof[X((xs[i] + xs[i + 1]) / 2)] for i in range(len(xs) - 1)]
    face = sum(1 for i, c in enumerate(cen) if (i == 0 or c - mids[i - 1] >= 8) and (i == len(cen) - 1 or c - mids[i] >= 8))
    gaps = sum(1 for i, m in enumerate(mids) if m - cen[i] >= 8 and m - cen[i + 1] >= 8)
    y0 = max(0, int(round(gy - (hub + r + 8) * px))); y1 = min(L.shape[0], int(round(gy)) + 1)
    lap = np.abs(ndi.laplace(L[y0:y1])) / 255.0; mb = A[y0:y1] >= 0.5
    bef = np.asarray(load(tank, BEFORE[tank], sz))[:, :, 3] >= 128; cur = A >= 0.5
    return {"true_wheels": len(xs), "wheel_face_hits": face, "gap_hits": gaps, "hf_energy": round(float(lap.mean()), 4),
            "fragments_band": int(ndi.label(mb)[1]), "iou_before": round(float((bef & cur).sum() / max(1, (bef | cur).sum())), 3)}

def norm_mask(t, v, sz, W=46, H=20):
    a = np.asarray(load(t, v, sz))[:, :, 3]; ys, xs = np.nonzero(a >= 128)
    return np.asarray(Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).resize((W, H), Image.BILINEAR)) >= 128

# ---------- 1. render_config: identitas varian ----------
cfg = {"recommended": REC, "before": BEFORE, "variants": {}}
for t, td in meta["tanks"].items():
    cfg["variants"][t] = {v: {"label": vd["label"], "cfg": vd["cfg"], "recommended": vd["recommended"],
                              "svg_sha256": {sz: f["sha256"] for sz, f in vd["files"].items()}} for v, vd in td["vars"].items()}
json.dump(cfg, open(f"{V}/render_config.json", "w"), indent=1, ensure_ascii=False)

# ---------- 2. metrik + bandingan r1 ----------
M = {t: {v: {sz: metrics(t, v, sz) for sz in ("48", "32")} for v, vd in td["vars"].items() if "48" in vd["files"]} for t, td in meta["tanks"].items()}
SETS = {"sebelum": BEFORE, "alt_A": {"panzer4": "A", "sherman": "G2A", "t34": "A"}, "alt_B": {"panzer4": "B", "sherman": "G2B", "t34": "B"},
        "alt_C": {"panzer4": "C", "sherman": "G2C", "t34": "C"}, "rekomendasi": REC}
X = {}
for lab, sel in SETS.items():
    for sz in ("48", "32"):
        ms = {t: norm_mask(t, v, sz) for t, v in sel.items()}; tt = list(ms)
        X[f"{lab}_{sz}"] = {f"{a}~{b}": round(float((ms[a] & ms[b]).sum() / max(1, (ms[a] | ms[b]).sum())), 3) for i, a in enumerate(tt) for b in tt[i + 1:]}
json.dump({"_doc": __doc__, "per_variant": M, "cross_tank_iou": X}, open(f"{V}/metrics_r2.json", "w"), indent=1, ensure_ascii=False)
keys = ("wheel_face_hits", "gap_hits", "hf_energy", "fragments_band", "iou_before"); diffs = []
for t in M:
    for v in M[t]:
        for sz in ("48", "32"):
            for k in keys:
                a, b = R1["per_variant"][t][v][sz][k], M[t][v][sz][k]
                if a != b: diffs.append(f"| {t} | {v} | {sz} | {k} | {a} | {b} |")
mean = lambda d: round(sum(d.values()) / len(d), 3)
lines = ["# r2 vs r1 (REPORT.md) - perbandingan angka", "",
         f"Rekomendasi dari config: `{json.dumps(REC)}`", "",
         "## Metrik per varian (48/32 px)", "",
         f"Dicek {sum(len(M[t]) for t in M) * 2 * len(keys)} angka. Berbeda: **{len(diffs)}**.", ""]
lines += (["| tank | varian | px | metrik | r1 | r2 |", "|---|---|---|---|---|---|"] + diffs) if diffs else ["Semua identik dengan r1 (SVG identik byte-per-byte, metrik deterministik)."]
lines += ["", "## IoU siluet lintas tank (rata-rata 3 pasangan)", "", "| set | 48 px | 32 px | catatan |", "|---|---|---|---|"]
for lab in SETS:
    r1a = mean(R1["cross_tank_iou"][f"{lab}_48"]) if f"{lab}_48" in R1["cross_tank_iou"] else "n/a"
    r1b = mean(R1["cross_tank_iou"][f"{lab}_32"]) if f"{lab}_32" in R1["cross_tank_iou"] else "n/a"
    note = "BARU: set rekomendasi sebenarnya (T-34 = A)" if lab == "rekomendasi" else ("r1 menamai set ini 'rekomendasi' padahal isinya T-34 B" if lab == "alt_B" else "")
    lines.append(f"| {lab} | {mean(X[lab + '_48'])} (r1 {r1a}) | {mean(X[lab + '_32'])} (r1 {r1b}) | {note} |")
open(f"{V}/compare_r1.md", "w").write("\n".join(lines) + "\n")

# ---------- 3. contact sheet (label dari config, teks di bawah tile) ----------
tile = lambda t, v, sz, k: (lambda im: im.resize((im.width * k, im.height * k), Image.NEAREST))(comp(load(t, v, sz)))
def contact(tank, order, title):
    LW = 560; rows = []
    for v in order:
        vd = meta["tanks"][tank]["vars"][v]; big = comp(load(tank, v, "L")); big = big.resize((LW, round(big.height * LW / big.width)), Image.LANCZOS)
        rows.append((v, vd, big, [tile(tank, v, "48", 1), tile(tank, v, "48", 5), tile(tank, v, "32", 1), tile(tank, v, "32", 5)]))
    colx = [LW + 16, LW + 72, LW + 330, LW + 372]; W = LW + 560
    rh = [max(b.height, sm[1].height + 10) + 62 for _, _, b, sm in rows]; S = Image.new("RGB", (W, 64 + sum(rh)), (255, 255, 255)); d = ImageDraw.Draw(S)
    d.text((10, 10), title, font=f16b, fill=(0, 0, 0))
    for x, tx in zip(colx, ["48 px", "48 px x5", "32 px", "32 px x5"]): d.text((x, 40), tx, font=f11, fill=(60, 60, 60))
    y = 58
    for (v, vd, big, sm), h in zip(rows, rh):
        rec = vd["recommended"]; bef = v == BEFORE[tank]
        tag = "  ★ REKOMENDASI (dari config)" if rec else ("  SEBELUM" if bef else "  pembanding")
        if rec: d.rectangle([0, y - 2, W - 1, y + h - 8], outline=(200, 40, 40), width=3)
        d.text((10, y + 2), f"[{v}]{tag}", font=f13b, fill=(200, 40, 40) if rec else (0, 0, 0))
        d.text((10, y + 20), f"{vd['label']}  |  gear={vd['cfg']['gear']}  lod={vd['cfg']['lod']}  |  svg48 {vd['files']['48']['sha256'][:10]}  svg32 {vd['files']['32']['sha256'][:10]}", font=f11, fill=(70, 70, 70))
        S.paste(big, (0, y + 38))
        for x, tt in zip(colx, sm): S.paste(tt, (x, y + 38))
        m48, m32 = M[tank][v]["48"], M[tank][v]["32"]
        ty = y + 38 + sm[1].height + 6
        d.text((LW + 16, ty), f"48px: cakram {m48['wheel_face_hits']}/{m48['true_wheels']} celah {m48['gap_hits']} noise {m48['hf_energy']} frag {m48['fragments_band']} IoU {m48['iou_before']}", font=f11, fill=(30, 30, 30))
        d.text((LW + 16, ty + 15), f"32px: cakram {m32['wheel_face_hits']}/{m32['true_wheels']} celah {m32['gap_hits']} noise {m32['hf_energy']} frag {m32['fragments_band']} IoU {m32['iou_before']}", font=f11, fill=(30, 30, 30))
        y += h
    return S
ORD = {"panzer4": ["v2", "B", "A", "C"], "sherman": ["v2", "G2B", "G2A", "G2C", "G1A"], "t34": ["a3", "A", "B", "C"]}
TIT = {"panzer4": "Panzer IV Ausf. H", "sherman": "M4 Sherman VVSS", "t34": "T-34 obr. 1942"}
for t in ORD:
    assert REC[t] in ORD[t] and ORD[t][1] == REC[t], f"urutan {t} tidak menaruh rekomendasi config di baris 2"
    contact(t, ORD[t], f"{TIT[t]} - r2: label & rekomendasi dari render config").save(f"{V}/{t}_contact_r2.png")

LW = 420; S = Image.new("RGB", (2 * (LW + 200) + 40, 70 + 3 * 240), (255, 255, 255)); d = ImageDraw.Draw(S)
d.text((10, 10), "r2 - Sebelum vs rekomendasi (dibaca dari meta.recommended) | besar, 48 px x4, 32 px x4", font=f16b, fill=(0, 0, 0))
for i, t in enumerate(("panzer4", "sherman", "t34")):
    for j, v in enumerate((BEFORE[t], REC[t])):
        x0, y0 = 10 + j * (LW + 220), 50 + i * 240; vd = meta["tanks"][t]["vars"][v]
        d.text((x0, y0), f"{t} [{v}] {'REKOMENDASI' if vd['recommended'] else 'SEBELUM'}  svg48 {vd['files']['48']['sha256'][:10]}", font=f13, fill=(0, 0, 0))
        big = comp(load(t, v, "L")); big = big.resize((LW, round(big.height * LW / big.width)), Image.LANCZOS)
        S.paste(big, (x0, y0 + 18)); S.paste(tile(t, v, "48", 4), (x0 + LW + 8, y0 + 18)); S.paste(tile(t, v, "32", 4), (x0 + LW + 8, y0 + 115))
S.save(f"{V}/overview_r2.png")
print(open(f"{V}/compare_r1.md").read())
