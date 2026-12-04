"""lab/v3 Track R3 - review paket: varian vs referensi, uji mekanis sabuk, keterbacaan 48/32 px, lembar banding (4 Des 2026).
  node lab/v3/r3/render_r3.mjs && python3 lab/v3/r3/review_r3.py [scratch_dir]
Input : lab/v3/out/tracks_r3/{meta_r3.json, *.png}, lab/v3/validation/tracks/r3/measure_r3.json, lab/v3/r3/specs/refs_r3.json
Output (commit): lab/v3/validation/tracks/r3/{review_r3.json, VARIANTS_R3.md, <tank>_beforeafter_r3.png, <tank>_schematic_r3.png, <tank>_readability_r3.png}
Output (scratch, TIDAK commit, berisi gambar berlisensi): <scratch>/r3/{<tank>_overlay_<ref>.png, <tank>_refsheet_r3.png}
Semua besaran aset diukur dengan definisi yang sama dengan referensi (satuan = jarak roda aset itu sendiri).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

O = "lab/v3/out/tracks_r3"; V = "lab/v3/validation/tracks/r3"; os.makedirs(V, exist_ok=True)
SCR = sys.argv[1] if len(sys.argv) > 1 else None
M = json.load(open(f"{O}/meta_r3.json")); MS = json.load(open(f"{V}/measure_r3.json")); R3 = json.load(open("lab/v3/r3/specs/refs_r3.json"))
R2META = json.load(open("lab/v3/out/tracks/meta.json")); V2G = R2META["v2_geometry"]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f11, f12, f14b, f16b = ImageFont.truetype(FONT, 11), ImageFont.truetype(FONT, 12), ImageFont.truetype(FB, 14), ImageFont.truetype(FB, 16)
BG = (239, 230, 210)
GROUP = {"panzer4": ["P3"], "sherman": ["S2", "S3"]}          # kelompok varian aset (klasifikasi)
SHOW = {"panzer4": ["P3", "P1"], "sherman": ["S2", "S3"]}      # kolom yang ditampilkan (P1 = pembanding F2/G)
REC_R2 = {"panzer4": "B", "sherman": "G2B"}
KEYS = [("front_slope_deg", "Kemiringan run bawah depan (°)"), ("rear_slope_deg", "Kemiringan run bawah belakang (°)"), ("D", "D roda"),
        ("front_ahead", "Sproket di depan R1"), ("front_h", "Sproket: tinggi hub"), ("front_r", "Sproket: r"),
        ("rear_behind", "Idler di belakang roda terakhir"), ("rear_h", "Idler: tinggi hub"), ("rear_r", "Idler: r"),
        ("hub_ground", "Hub roda di atas tanah"), ("upper", "Puncak run atas"), ("nose_gap", "Siluet depan -> hub sproket (pita)"),
        ("tail_gap", "Hub idler -> siluet belakang (pita)"), ("overall", "Panjang siluet pita")]
KEYS_SH = KEYS[:3] + [("d", "Jarak roda dalam bogie d")] + KEYS[3:]

def slope(a, h, rw, re):
    L = math.hypot(a, h); return math.degrees(math.atan2(h, a) + math.asin(max(-1, min(1, (rw - re) / L))))

def alpha(tank, vid, sz): return np.asarray(Image.open(f"{O}/{tank}_{vid}_{sz}.png").convert("RGBA"))[:, :, 3] / 255.0

def geom(tank, vid):
    """Geometri cm (x maju) aset: roda, sproket (r ujung), idler, hub, run atas."""
    v = M["tanks"][tank]["vars"][vid]
    if v["mech"] is None:
        g = V2G[tank]; T = 3.5 if tank == "panzer4" else 5
        return dict(xs=sorted(g["wheels_x"], reverse=True), hub=g["hub_h"], r=g["r"], f=tuple(g["sprocket"]), b=tuple(g["idler"]), upper=g["rollers"]["h"] + g["rollers"]["r"] + T, v2=True)
    m = v["mech"]; tip = m["drive"]["r"] + (m["T"] * 0.5 if tank == "panzer4" else 0)
    return dict(xs=sorted(m["wheels_x"], reverse=True), hub=m["hub_h"], r=m["wheel_r"], f=(m["drive"]["x"], m["drive"]["h"], tip), b=(m["idler"]["x"], m["idler"]["h"], m["idler"]["r"]),
                upper=m["rollers"][0]["h"] + m["rollers"][0]["r"] + m["T"], v2=False)

def band_cm(tank, vid, G):
    """Ujung siluet di pita hub+0,4D .. hub+2,2D (definisi = read_band_r3.py), dari render L."""
    f = M["tanks"][tank]["vars"][vid]["files"]["L"]; px, gy, vx = f["px_per_cm"], f["ground_y_px"], M["tanks"][tank]["vb"][0]; A = alpha(tank, vid, "L") >= 0.5
    D = 2 * G["r"]; y0, y1 = int(gy - (G["hub"] + 2.2 * D) * px), int(gy - (G["hub"] + 0.4 * D) * px)
    cols = np.nonzero(A[y0:y1].any(axis=0))[0]; return cols.min() / px + vx, cols.max() / px + vx

def quant(tank, vid):
    G = geom(tank, vid); xs = G["xs"]
    if tank == "sherman": c = [(xs[i] + xs[i + 1]) / 2 for i in (0, 2, 4)]; U = (c[0] - c[2]) / 2
    else: U = (xs[0] - xs[-1]) / (len(xs) - 1)
    q = {"U_cm": round(U, 2), "D": 2 * G["r"] / U}
    if tank == "sherman": q["d"] = float(np.mean([xs[i] - xs[i + 1] for i in (0, 2, 4)])) / U
    q["front_ahead"], q["front_h"], q["front_r"] = (G["f"][0] - xs[0]) / U, (G["f"][1] - G["hub"]) / U, G["f"][2] / U
    q["rear_behind"], q["rear_h"], q["rear_r"] = (xs[-1] - G["b"][0]) / U, (G["b"][1] - G["hub"]) / U, G["b"][2] / U
    q["hub_ground"], q["upper"] = G["hub"] / U, (G["upper"] - G["hub"]) / U
    q["front_slope_deg"] = slope(G["f"][0] - xs[0], G["f"][1] - G["hub"], G["r"], G["f"][2])
    q["rear_slope_deg"] = slope(xs[-1] - G["b"][0], G["b"][1] - G["hub"], G["r"], G["b"][2])
    lo, hi = band_cm(tank, vid, G); q["nose_gap"], q["tail_gap"], q["overall"] = (hi - G["f"][0]) / U, (G["b"][0] - lo) / U, (hi - lo) / U
    q["band_cm"] = [round(lo, 1), round(hi, 1)]
    return {k: (round(v, 4) if isinstance(v, float) else v) for k, v in q.items()}, G

def refval(rid, key):
    r = MS["refs"].get(rid, {}); use = R3["refs"][rid]["use"]
    cat = {"front_slope_deg": "slopes", "rear_slope_deg": "slopes", "D": "spacing", "d": "spacing", "front_ahead": "ends", "rear_behind": "ends", "front_h": "heights", "rear_h": "heights",
           "front_r": "radii", "rear_r": "radii", "hub_ground": "heights", "upper": "upper", "nose_gap": "hull", "tail_gap": "hull", "overall": "hull"}[key]
    u = use.get(cat); ok = u is True or u == "rendah keyakinan" or (u == "belakang saja" and key.startswith("rear"))
    if rid == "S3" and key == "hub_ground": ok = False                     # dikecualikan di measure_r3 (kelompok S3: hub_ground 1 ref)
    for k2, lb in ((key, False), (key + "_min", True)):
        if r.get(k2): return {"v": r[k2]["v"], "sig": r[k2]["sig"], "lower_bound": lb, "ok": ok}
    return None

def classify(tank, key, av):
    refs = [(rid, refval(rid, key)) for rid in GROUP[tank]]; refs = [(rid, q) for rid, q in refs if q and q["ok"]]
    if av is None or not refs: return "n/a", None
    iv = [(q["v"] - 2 * q["sig"], math.inf if q["lower_bound"] else q["v"] + 2 * q["sig"]) for _, q in refs]
    inside = min(a for a, _ in iv) <= av <= max(b for _, b in iv)
    if len(refs) == 1:
        z = (av - refs[0][1]["v"]) / refs[0][1]["sig"]
        return ("konsisten" if inside else "DEVIASI") + (" (batas bawah)" if refs[0][1]["lower_bound"] else "") + f" [1 ref, {z:+.1f}σ]", z
    return ("dalam variasi ref" if inside else "DEVIASI ASET") + f" [{len(refs)} ref]", None

# ---------- keterbacaan 48/32 ----------
def lum(tank, vid, sz):
    im = Image.open(f"{O}/{tank}_{vid}_{sz}.png").convert("RGBA"); b = Image.new("RGB", im.size, BG); b.paste(im, (0, 0), im); return np.asarray(b.convert("L"), float)
def readability(tank, vid, sz, G):
    f = M["tanks"][tank]["vars"][vid]["files"][sz]; px, gy, vx = f["px_per_cm"], f["ground_y_px"], M["tanks"][tank]["vb"][0]
    L = lum(tank, vid, sz); A = alpha(tank, vid, sz); X = lambda x: int(round((x - vx) * px))
    xs = sorted(G["xs"]); yrow = min(max(int(round(gy - G["hub"] * px)), 0), L.shape[0] - 1); prof = L[yrow]
    cen = [prof[min(max(X(x), 0), len(prof) - 1)] for x in xs]; mids = [prof[min(max(X((xs[i] + xs[i + 1]) / 2), 0), len(prof) - 1)] for i in range(len(xs) - 1)]
    face = sum(1 for i, c in enumerate(cen) if (i == 0 or c - mids[i - 1] >= 8) and (i == len(cen) - 1 or c - mids[i] >= 8))
    gaps = sum(1 for i, m in enumerate(mids) if m - cen[i] >= 8 and m - cen[i + 1] >= 8)
    y0 = max(0, int(round(gy - (G["hub"] + G["r"] + 8) * px))); y1 = min(L.shape[0], int(round(gy)) + 1)
    hf = float((np.abs(ndi.laplace(L[y0:y1])) / 255.0).mean()); mb = A[y0:y1] >= 0.5; frag = int(ndi.label(mb)[1])
    def iou(other):
        b = alpha(tank, other, sz) >= 0.5; c = A >= 0.5; return round(float((b & c).sum() / max(1, (b | c).sum())), 3)
    # kemiringan TERLIHAT: tepi bawah siluet (piksel opak terendah) di hub roda ujung vs di hub sproket/idler -> sudut di layar
    def lowest(x):
        col = A[:, min(max(X(x), 0), A.shape[1] - 1)] >= 0.5; ys = np.nonzero(col)[0]; return ys.max() if len(ys) else None
    def vis(xw, xe):
        a, b = lowest(xw), lowest(xe)
        if a is None or b is None: return None
        dx = abs(X(xe) - X(xw)); return round(math.degrees(math.atan2(a - b, max(dx, 1))), 1)
    return {"wheel_face_hits": face, "gap_hits": gaps, "true_wheels": len(xs), "hf_energy": round(hf, 4), "fragments_band": frag,
            "iou_v2": iou("v2"), "iou_r2rec": iou(REC_R2[tank]), "front_lift_px": None if lowest(xs[-1]) is None else int(lowest(xs[-1]) - lowest(G["f"][0])),
            "vis_front_slope_deg": vis(xs[-1], G["f"][0]), "vis_rear_slope_deg": vis(xs[0], G["b"][0])}

OUT = {"_doc": __doc__, "r2_identity": M["r2_identity"], "tanks": {}}
md = ["# R3: varian geometri vs referensi (4 Des 2026)", "",
      "Semua varian memakai LOD B (LOD rekomendasi r2), jadi perbedaan antar baris hanya geometri. Render r2 lewat pipeline R3 identik byte dengan r2: " + json.dumps(M["r2_identity"]) + ".",
      "Besaran aset diukur dengan definisi yang sama dengan referensi, dalam satuan jarak roda aset itu sendiri (Panzer IV p, Sherman P). Status memakai aturan `MEASURE_R3.md`.", ""]
for tank in ("panzer4", "sherman"):
    vids = list(M["tanks"][tank]["vars"].keys()); keys = KEYS_SH if tank == "sherman" else KEYS; T = OUT["tanks"][tank] = {}
    for vid in vids:
        q, G = quant(tank, vid); st = {k: classify(tank, k, q.get(k)) for k, _ in keys}
        mech = M["tanks"][tank]["vars"][vid]["mech"]
        T[vid] = {"label": M["tanks"][tank]["vars"][vid]["label"], "overrides": M["tanks"][tank]["vars"][vid]["overrides"], "q": q,
                  "status": {k: v[0] for k, v in st.items()}, "z": {k: v[1] for k, v in st.items() if v[1] is not None},
                  "n_dev": sum(1 for v in st.values() if v[0].startswith("DEVIASI")), "n_tested": sum(1 for v in st.values() if v[0] != "n/a"),
                  "belt": None if mech is None else {"links": mech["links_from_pitch"], "ref": mech["links_ref"], "pct": mech["belt_vs_ref_pct"]},
                  "hull_fit": None if mech is None else {"sprocket_front_edge_x": mech["sprocket_front_edge_x"], "idler_rear_edge_x": mech["idler_rear_edge_x"], "hull": mech["hull_x"]},
                  "read": {sz: readability(tank, vid, sz, G) for sz in ("L", "48", "32")}}
    U = UN = "p" if tank == "panzer4" else "P"
    md += [f"## {tank}", "", f"### Geometri (satuan {UN}; derajat untuk kemiringan). Kolom ref: nilai ±σ ukur. Status vs kelompok varian aset ({', '.join(GROUP[tank])})", "",
           "| Besaran | " + " | ".join(f"{r} ({R3['refs'][r]['variant_group']})" for r in SHOW[tank]) + " | " + " | ".join(vids) + " |", "|" + "---|" * (1 + len(SHOW[tank]) + len(vids))]
    for k, lab in keys:
        rc = []
        for r in SHOW[tank]:
            q = refval(r, k); rc.append("n/a" if q is None else (f"{q['v']:.3g} ±{q['sig']:.2g}" + (" (≥, terpotong)" if q["lower_bound"] else "") + ("" if q["ok"] else " (dikecualikan)")))
        vc = []
        for vid in vids:
            v = T[vid]["q"].get(k); s = T[vid]["status"][k]
            vc.append("n/a" if v is None else (f"{v:.1f}" if k.endswith("_deg") else f"{v:.3f}") + (f" **{s}**" if s.startswith("DEVIASI") else f" ({s})" if s != "n/a" else ""))
        md.append(f"| {lab} | " + " | ".join(rc) + " | " + " | ".join(vc) + " |")
    md += ["", "### Ringkasan per varian", "", "| Varian | Override | Besaran diuji | DEVIASI | Sabuk (link / ref, %) | Tepi depan sproket / ujung hull (cm) | Kemiringan depan/belakang (°) |", "|---|---|---|---|---|---|---|"]
    for vid in vids:
        t = T[vid]; b = t["belt"]; h = t["hull_fit"]
        md.append(f"| {vid}: {t['label']} | {json.dumps(t['overrides'], ensure_ascii=False) if t['overrides'] else '-'} | {t['n_tested']} | {t['n_dev']} | " + ("n/a (v2 tanpa sabuk terhitung)" if b is None else f"{b['links']} / {b['ref']} ({b['pct']:+.1f} %)")
                  + " | " + ("n/a" if h is None else f"{h['sprocket_front_edge_x']} / {h['hull'][1]}" + (" **menonjol**" if h["sprocket_front_edge_x"] > h["hull"][1] else "")) + f" | {t['q']['front_slope_deg']:.1f} / {t['q']['rear_slope_deg']:.1f} |")
    md += ["", "### Keterbacaan (LOD B). vis_slope = sudut tepi bawah siluet yang benar-benar tampak di layar; iou_r2rec = kemiripan siluet dengan rekomendasi r2", "",
           "| Varian | Ukuran | roda terbaca (wajah/celah, dari n) | hf_energy | fragmen | IoU v2 | IoU r2-rek | lift depan px | vis_slope depan/belakang (°) |", "|---|---|---|---|---|---|---|---|---|"]
    for vid in vids:
        for sz in ("48", "32"):
            r = T[vid]["read"][sz]; md.append(f"| {vid} | {sz} | {r['wheel_face_hits']}/{r['gap_hits']} dari {r['true_wheels']} | {r['hf_energy']} | {r['fragments_band']} | {r['iou_v2']} | {r['iou_r2rec']} | {r['front_lift_px']} | {r['vis_front_slope_deg']} / {r['vis_rear_slope_deg']} |")
    md.append("")
json.dump(OUT, open(f"{V}/review_r3.json", "w"), indent=1, ensure_ascii=False)
open(f"{V}/VARIANTS_R3.md", "w").write("\n".join(md) + "\n")

# ---------- lembar before/after (commit; hanya aset) ----------
def onbg(path, scale=1):
    im = Image.open(path).convert("RGBA"); b = Image.new("RGB", im.size, BG); b.paste(im, (0, 0), im)
    return b if scale == 1 else b.resize((im.width * scale, im.height * scale), Image.NEAREST)
for tank in ("panzer4", "sherman"):
    vids = list(M["tanks"][tank]["vars"].keys()); T = OUT["tanks"][tank]; rows = []
    for vid in vids:
        L = onbg(f"{O}/{tank}_{vid}_L.png"); L = L.resize((700, round(L.height * 700 / L.width)), Image.LANCZOS)
        rows.append((vid, L, onbg(f"{O}/{tank}_{vid}_48.png", 4), onbg(f"{O}/{tank}_{vid}_32.png", 4)))
    Hrow = max(r[1].height for r in rows) + 40; W = 700 + 48 * 4 + 32 * 4 + 60 + 330
    S = Image.new("RGB", (W, 40 + Hrow * len(rows)), (255, 255, 255)); d = ImageDraw.Draw(S)
    d.text((8, 8), f"{tank}: SEBELUM vs SESUDAH (LOD B; 48/32 px diperbesar 4x nearest). Label dari meta_r3.json", font=f16b, fill=(0, 0, 0))
    for i, (vid, L, s48, s32) in enumerate(rows):
        y = 40 + i * Hrow; t = T[vid]; rec = vid == REC_R2[tank]
        if rec: d.rectangle([2, y - 2, W - 3, y + Hrow - 6], outline=(0, 120, 200), width=3)
        d.text((8, y), f"{vid}: {t['label']}" + ("   [rekomendasi r2]" if rec else ""), font=f14b, fill=(150, 0, 0))
        S.paste(L, (8, y + 20)); S.paste(s48, (720, y + 20)); S.paste(s32, (720 + 48 * 4 + 20, y + 20))
        q = t["q"]; b = t["belt"]; tx = 720 + 48 * 4 + 32 * 4 + 40
        lines = [f"kemiringan depan {q['front_slope_deg']:.1f}°  belakang {q['rear_slope_deg']:.1f}°", f"DEVIASI vs ref: {t['n_dev']} dari {t['n_tested']}",
                 "sabuk: " + ("n/a" if b is None else f"{b['links']} link (ref {b['ref']}, {b['pct']:+.1f} %)"),
                 f"48 px: roda {t['read']['48']['wheel_face_hits']}/{t['read']['48']['gap_hits']}, vis-slope {t['read']['48']['vis_front_slope_deg']}°/{t['read']['48']['vis_rear_slope_deg']}°",
                 f"32 px: roda {t['read']['32']['wheel_face_hits']}/{t['read']['32']['gap_hits']}, vis-slope {t['read']['32']['vis_front_slope_deg']}°/{t['read']['32']['vis_rear_slope_deg']}°"]
        for j, s in enumerate(lines): d.text((tx, y + 24 + 16 * j), s, font=f12, fill=(0, 0, 0))
    S.save(f"{V}/{tank}_beforeafter_r3.png")

# ---------- skema overlay (commit; tanpa gambar referensi): ref -> skala aset vs varian ----------
RC = {"P3": (30, 110, 220), "P1": (20, 160, 90), "S2": (30, 110, 220), "S3": (20, 160, 90)}
VC = {"v2": (140, 140, 140), "B": (0, 0, 0), "G2B": (0, 0, 0), "R3H_B": (220, 30, 30), "R3Hp_B": (230, 120, 0), "R3FG_B": (160, 60, 190), "R3d_B": (220, 30, 30)}
for tank in ("panzer4", "sherman"):
    T = OUT["tanks"][tank]; Uref = T[REC_R2[tank]]["q"]["U_cm"]; k = 1.9; W, H = 1400, 380; S = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(S)
    gy = H - 40; X = lambda x: 700 + x * k; Y = lambda h: gy - h * k; d.line([(0, gy), (W, gy)], fill=(0, 0, 0))
    d.text((8, 8), f"{tank}: skema sisi (cm, frame aset). Ref diskalakan ke U rekomendasi r2 ({Uref:.1f} cm) dan disejajarkan di hub R1. Garis = varian, putus-putus tipis = ref.", font=f12, fill=(0, 0, 0))
    def circ(x, h, r, col, w=2):
        d.ellipse([X(x) - r * k, Y(h) - r * k, X(x) + r * k, Y(h) + r * k], outline=col, width=w)
    ly = 30
    for vid, t in T.items():
        G = geom(tank, vid); col = VC.get(vid, (0, 0, 0)); w = 1 if vid == "v2" else 2
        for x in G["xs"]: circ(x, G["hub"], G["r"], col, w)
        circ(*G["f"], col, w); circ(*G["b"], col, w); d.text((W - 330, ly), f"varian {vid}", font=f11, fill=col); ly += 14
    G0 = geom(tank, REC_R2[tank]); x0 = G0["xs"][0]
    for rid in SHOW[tank]:
        r = MS["refs"][rid]; col = RC[rid]
        def g(key):
            q = r.get(key); return None if q is None else q["v"]
        for e, key, hk, rk in (("f", "front_ahead", "front_h", "front_r"), ("b", "rear_behind", "rear_h", "rear_r")):
            if g(key) is None: continue
            xx = x0 + g(key) * Uref if e == "f" else G0["xs"][-1] - g(key) * Uref   # catatan: ujung belakang diukur dari roda terakhir aset
            hh = G0["hub"] + g(hk) * Uref; rr = g(rk) * Uref
            for a0 in range(0, 360, 20): d.arc([X(xx) - rr * k, Y(hh) - rr * k, X(xx) + rr * k, Y(hh) + rr * k], a0, a0 + 10, fill=col, width=2)
            d.line([X(xx) - 5, Y(hh), X(xx) + 5, Y(hh)], fill=col, width=2); d.line([X(xx), Y(hh) - 5, X(xx), Y(hh) + 5], fill=col, width=2)
        d.text((W - 330, ly), f"ref {rid} ({R3['refs'][rid]['variant_group']}), putus-putus", font=f11, fill=col); ly += 14
    S.save(f"{V}/{tank}_schematic_r3.png")

# ---------- lembar keterbacaan: semua varian 48 & 32 px ukuran asli + 4x, berdampingan ----------
for tank in ("panzer4", "sherman"):
    vids = list(M["tanks"][tank]["vars"].keys()); cell = (48 * 5 + 20, 0)
    tiles = [(vid, onbg(f"{O}/{tank}_{vid}_48.png"), onbg(f"{O}/{tank}_{vid}_32.png"), onbg(f"{O}/{tank}_{vid}_48.png", 5), onbg(f"{O}/{tank}_{vid}_32.png", 5)) for vid in vids]
    Hh = max(t[3].height for t in tiles) + max(t[4].height for t in tiles) + 70; W = len(tiles) * 270 + 20
    S = Image.new("RGB", (W, Hh), (255, 255, 255)); d = ImageDraw.Draw(S); d.text((8, 6), f"{tank}: 48 px dan 32 px (ukuran asli kiri atas, 5x nearest di bawahnya)", font=f14b, fill=(0, 0, 0))
    for i, (vid, a48, a32, b48, b32) in enumerate(tiles):
        x = 10 + i * 270; d.text((x, 26), vid, font=f12, fill=(150, 0, 0)); S.paste(a48, (x + 150, 26)); S.paste(a32, (x + 205, 26))
        S.paste(b48, (x, 50)); S.paste(b32, (x, 56 + b48.height))
    S.save(f"{V}/{tank}_readability_r3.png")

# ---------- scratch: overlay varian di atas referensi + lembar referensi beranotasi ----------
if SCR:
    SD = os.path.join(SCR, "r3"); os.makedirs(SD, exist_ok=True); REFS = os.path.join(SCR, "refs2")
    for tank, rids in (("panzer4", ["P3", "P1"]), ("sherman", ["S2"])):
        for rid in rids:
            px = R3["refs"][rid]["px"]; im = Image.open(f"{REFS}/{rid}.jpg").convert("RGB")
            if px["facing"] == "kiri": im = im.transpose(Image.FLIP_LEFT_RIGHT); fx = lambda x, W=im.width: W - 1 - x
            else: fx = lambda x: x
            kz = 2; im = im.resize((im.width * kz, im.height * kz), Image.LANCZOS); d = ImageDraw.Draw(im)
            hx = [fx(x) for x in px["hub_x"]]; Upx = MS["refs"][rid]["U_px"]["v"]
            for vid in M["tanks"][tank]["vars"]:
                if vid == "v2": continue
                G = geom(tank, vid); q = OUT["tanks"][tank][vid]["q"]; s = Upx / q["U_cm"]      # px gambar per cm aset (jarak roda disamakan)
                P = lambda x, h: ((hx[0] + (x - G["xs"][0]) * s) * kz, (px["hub_y"] - (h - G["hub"]) * s) * kz)
                col = VC.get(vid, (0, 0, 0))
                for x in G["xs"]:
                    c = P(x, G["hub"]); r = G["r"] * s * kz; d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], outline=col, width=1)
                for e in (G["f"], G["b"]):
                    c = P(e[0], e[1]); r = e[2] * s * kz; d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], outline=col, width=3)
            yy = 6
            d.text((6, yy), f"{rid} ({R3['refs'][rid]['image_type']}, {R3['refs'][rid]['variant_id']}) dicerminkan menghadap kanan. Overlay: varian aset diskalakan jarak roda, disejajarkan di R1", font=f12, fill=(0, 0, 0)); yy += 16
            for vid in M["tanks"][tank]["vars"]:
                if vid != "v2": d.text((6, yy), vid, font=f12, fill=VC.get(vid, (0, 0, 0))); yy += 14
            im.save(f"{SD}/{tank}_overlay_{rid}.png")
    for tank, rids in (("panzer4", ["P1", "P2", "P3", "P4"]), ("sherman", ["S1", "S2", "S3"]), ("t34", ["T1", "T2", "T3"])):
        tiles = []
        for rid in rids:
            p = os.path.join(SCR, "r2_refs", f"{rid}_annot.png"); im = Image.open(p).convert("RGB"); im = im.resize((760, round(im.height * 760 / im.width)), Image.LANCZOS)
            r = R3["refs"][rid]; tiles.append((f"{rid} | {r['image_type']} | {r['variant_group']} | keyakinan varian: {r['variant_confidence']}", f"pakai: {json.dumps(r['use'], ensure_ascii=False)}", im))
        Hh = sum(t[2].height + 40 for t in tiles) + 30; S = Image.new("RGB", (760, Hh), (255, 255, 255)); d = ImageDraw.Draw(S); y = 6
        d.text((6, y), f"{tank}: referensi beranotasi (r2 read2) + klasifikasi R3", font=f14b, fill=(0, 0, 0)); y += 22
        for a, b, im in tiles: d.text((6, y), a, font=f11, fill=(150, 0, 0)); d.text((6, y + 13), b, font=f11, fill=(60, 60, 60)); y += 30; S.paste(im, (0, y)); y += im.height + 10
        S.save(f"{SD}/{tank}_refsheet_r3.png")
print(open(f"{V}/VARIANTS_R3.md").read())
