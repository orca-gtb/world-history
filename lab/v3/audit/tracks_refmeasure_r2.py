"""lab/v3 Track Refinement r2 - pengukuran referensi side-profile vs v2 vs lab (4 Des 2026).
Input : lab/v3/tracks/specs/refs_r2.json (angka saja), lab/v3/out/tracks/meta.json (geometri v2 + lab).
Output (commit): lab/v3/validation/tracks/r2/{ref_measure.json, ref_measure.md, <tank>_schematic_r2.png}
Output (TIDAK commit, berisi gambar stok berlisensi): <scratch>/r2_refs/{<id>_annot.png, <tank>_compare.png, <tank>_ends.png}
  python3 lab/v3/audit/tracks_refmeasure_r2.py [scratch_dir]
Konvensi: s = jarak ke belakang dari hub roda paling depan (cm), h = tinggi di atas hub roda jalan (cm).
Skala px->cm: T-34 & Panzer IV lewat diameter roda bersumber (83 / 47 cm, tersier); Sherman lewat jarak bogie P = P model G2
(diturunkan dari panjang sabuk primer 79 x 6 in) -> 'skala model', bukan ukuran independen.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

V = "lab/v3/validation/tracks/r2"; os.makedirs(V, exist_ok=True)
SCR = sys.argv[1] if len(sys.argv) > 1 else None
R = json.load(open("lab/v3/tracks/specs/refs_r2.json")); meta = json.load(open("lab/v3/out/tracks/meta.json"))
mech = {":".join(m["name"].split(":")[:2]): m for m in meta["mechanics"]}; v2g = meta["v2_geometry"]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f11, f13, f15b = ImageFont.truetype(FONT, 11), ImageFont.truetype(FONT, 13), ImageFont.truetype(FB, 15)
D_SRC = {"t34": (83.0, "Ø830 mm, R-T34-RU (tersier)"), "panzer4": (47.0, "Ø470 mm, R-PZ4-RU (tersier)")}
P_G2 = mech["sherman:G2"]["derived"]["P"]
FRONT_KIND = {"t34": "idler", "panzer4": "sprocket", "sherman": "sprocket"}

# ---------- geometri aset (cm, depan -> belakang) ----------
def asset(tank, which):
    if tank == "t34":  # a.3 = posisi lab (tidak diubah); bedanya hanya gambar track/roda
        m = mech["t34:a3pos"]; xs = sorted(m["wheels_x"], reverse=True); hub = m["wheel_hub_h"]
        f, r = m["idler"], m["drive"]; return dict(xs=xs, hub=hub, D=83.0, f=(f["x"], f["h"], f["r"]), r=(r["x"], r["h"], r["r"]), upper=hub + 41.5 + m["T"], note="a.3: run atas = puncak roda + T")
    if which == "v2":
        g = v2g[tank]; xs = sorted(g["wheels_x"], reverse=True); hub = g["hub_h"]; rl = g["rollers"]
        return dict(xs=xs, hub=hub, D=2 * g["r"], f=tuple(g["sprocket"]), r=tuple(g["idler"]), upper=rl["h"] + rl["r"] + (5 if tank == "sherman" else 3.5),
                    note="v2: run atas & roller tertutup hull (tidak terlihat di aset)")
    m = mech["panzer4:G2" if tank == "panzer4" else "sherman:G2"]; xs = sorted(m["wheels_x"], reverse=True); hub = m["wheel_hub_h"]
    f, r = m["drive"], m["idler"]; rl = m["rollers"][0]; D = 47.0 if tank == "panzer4" else 56.0
    return dict(xs=xs, hub=hub, D=D, f=(f["x"], f["h"], f["r"] + (m["T"] * 0.5 if tank == "panzer4" else 0)), r=(r["x"], r["h"], r["r"]), upper=rl["h"] + rl["r"] + m["T"], note="")

def quant_asset(tank, a):
    x0 = a["xs"][0]; P = None
    q = {"D": a["D"], "s_wheels": [round(x0 - x, 1) for x in a["xs"]], "gaps": [round(a["xs"][i] - a["xs"][i + 1], 1) for i in range(len(a["xs"]) - 1)],
         "front_ahead": round(a["f"][0] - x0, 1), "front_h": round(a["f"][1] - a["hub"], 1), "front_r": a["f"][2],
         "rear_behind": round(a["xs"][-1] - a["r"][0], 1), "rear_h": round(a["r"][1] - a["hub"], 1), "rear_r": a["r"][2],
         "hub_above_ground": a["hub"], "upper_above_hub": round(a["upper"] - a["hub"], 1)}
    if tank == "sherman":
        xs = a["xs"]; c = [(xs[i] + xs[i + 1]) / 2 for i in (0, 2, 4)]; P = (c[0] - c[2]) / 2
        q.update(P=round(P, 2), d_over_P=round(np.mean([xs[i] - xs[i + 1] for i in (0, 2, 4)]) / P, 3), D_over_P=round(a["D"] / P, 3))
    q.update(slopes(q))
    if tank == "panzer4": q.update(pitch_mean=round(np.mean(q["gaps"]), 1), pitch_cv=round(float(np.std(q["gaps"]) / np.mean(q["gaps"])), 3), D_over_p=round(a["D"] / np.mean(q["gaps"]), 3))
    return q


def slopes(q):
    """Sudut run bawah (derajat) = garis singgung bawah antara roda ujung (r = D/2) dan sproket/idler (r terukur).
    Sumbu: horizontal menjauhi roda, vertikal ke atas. theta = atan2(h, a) + asin((r_w - r_e) / L). Ini 'kemiringan track' depan/belakang."""
    import math
    out = {}
    for end, key in (("front", "front_ahead"), ("rear", "rear_behind")):
        a, h, re = q.get(key), q.get(f"{end}_h"), q.get(f"{end}_r")
        if None in (a, h, re): out[f"{end}_slope_deg"] = None; continue
        L = math.hypot(a, h); rw = q["D"] / 2
        out[f"{end}_slope_deg"] = round(math.degrees(math.atan2(h, a) + math.asin(max(-1, min(1, (rw - re) / L)))), 1)
    return out

# ---------- pengukuran referensi -> cm ----------
def quant_ref(rid, r):
    t = r["tank"]; xs = r["hub_x"]; flip = r["facing"] == "kanan"
    sgn = -1 if flip else 1                         # s bertambah ke belakang
    s = [sgn * (x - xs[0]) for x in xs]
    if t == "sherman":
        c = [(s[i] + s[i + 1]) / 2 for i in (0, 2, 4)]; Ppx = (c[2] - c[0]) / 2; k = P_G2 / Ppx; scale = f"P = {P_G2:.2f} cm (skala model G2)"
    else:
        k = D_SRC[t][0] / r["D_px"]; scale = f"D = {D_SRC[t][0]:.0f} cm ({D_SRC[t][1]})"
    sig_k = (r["D_sig"] / r["D_px"]) if t != "sherman" else 0.01   # ketidakpastian relatif skala
    q = {"scale": scale, "cm_per_px": round(k, 4), "D": round(r["D_px"] * k, 1), "s_wheels": [round(v * k, 1) for v in s],
         "gaps": [round((s[i + 1] - s[i]) * k, 1) for i in range(len(s) - 1)], "hub_above_ground": round((r["ground_y"] - r["hub_y"]) * k, 1) if r.get("ground_y") else None,
         "upper_above_hub": round((r["hub_y"] - r["upper_top_y"]) * k, 1) if r.get("upper_top_y") else None, "sig_rel_scale": round(sig_k, 3)}
    for end, key in (("front", "front"), ("rear", "rear")):
        e = r.get(key)
        if not e: q.update({f"{end}_{n}": None for n in ("ahead" if end == "front" else "behind", "h", "r")}); continue
        dx = sgn * (e["x"] - xs[0]) if end == "front" else sgn * (e["x"] - xs[-1])
        q[f"{end}_{'ahead' if end == 'front' else 'behind'}"] = round((-dx if end == "front" else dx) * k, 1)
        q[f"{end}_h"] = round((r["hub_y"] - e["y"]) * k, 1); q[f"{end}_r"] = round(e["r"] * k, 1)
    q.update(slopes(q))
    if t == "sherman":
        q.update(P=round(P_G2, 2), d_over_P=round(np.mean([s[i + 1] - s[i] for i in (0, 2, 4)]) / Ppx, 3), D_over_P=round(r["D_px"] / Ppx, 3))
    if t == "panzer4":
        g = [s[i + 1] - s[i] for i in range(len(s) - 1)]; q.update(pitch_mean=round(float(np.mean(g)) * k, 1), pitch_cv=round(float(np.std(g) / np.mean(g)), 3), D_over_p=round(r["D_px"] / float(np.mean(g)), 3))
    return q

OUT = {"_doc": __doc__, "refs": {}, "assets": {}, "compare": {}}
for rid, r in R["refs"].items():
    if r["tank"] == "panzer4" and rid == "P2":
        xs = np.array(r["hub_x_left_to_right"], float); g = np.diff(xs)
        # uji pola berpasangan: rasio celah ganjil/genap (berpasangan v2 = 34/68 -> 0,5 atau 2); seragam+perspektif -> ~1
        odd, even = g[0::2].mean(), g[1::2].mean()
        OUT["refs"][rid] = {"gaps_px": [round(v, 1) for v in g], "odd_even_ratio": round(float(odd / even), 3), "v2_pair_ratio": round(34 / 68, 2),
                            "note": "foto miring: hanya uji pola; jarak mengecil monoton (perspektif), tanpa selang-seling berpasangan"}
        continue
    OUT["refs"][rid] = quant_ref(rid, r)
for t in ("panzer4", "sherman", "t34"):
    OUT["assets"][t] = {"v2" if t != "t34" else "a3": quant_asset(t, asset(t, "v2")), **({"lab": quant_asset(t, asset(t, "lab"))} if t != "t34" else {})}

# ---------- tabel perbandingan ----------
ROWS = {
 "panzer4": [("front_slope_deg", "KEMIRINGAN run bawah DEPAN (derajat)"), ("rear_slope_deg", "KEMIRINGAN run bawah BELAKANG (derajat)"), ("pitch_mean", "Jarak roda rata-rata (cm)"), ("pitch_cv", "Keseragaman jarak (CV, 0 = seragam)"), ("D_over_p", "D roda / jarak"), ("front_ahead", "Sproket: di depan roda 1 (cm)"),
             ("front_h", "Sproket: hub di atas hub roda (cm)"), ("front_r", "Sproket: r ujung gigi (cm)"), ("rear_behind", "Idler: di belakang roda 8 (cm)"), ("rear_h", "Idler: hub di atas hub roda (cm)"),
             ("rear_r", "Idler: r (cm)"), ("hub_above_ground", "Hub roda di atas tanah (cm)"), ("upper_above_hub", "Puncak run atas di atas hub (cm)")],
 "sherman": [("front_slope_deg", "KEMIRINGAN run bawah DEPAN (derajat)"), ("rear_slope_deg", "KEMIRINGAN run bawah BELAKANG (derajat)"), ("d_over_P", "Jarak roda dlm bogie / P"), ("D_over_P", "D roda / P"), ("front_ahead", "Sproket: di depan roda 1 (cm, skala model)"), ("front_h", "Sproket: hub di atas hub roda (cm)"),
             ("rear_behind", "Idler: di belakang roda 6 (cm)"), ("rear_h", "Idler: hub di atas hub roda (cm)"), ("hub_above_ground", "Hub roda di atas tanah (cm)"), ("upper_above_hub", "Puncak run atas di atas hub (cm)")],
 "t34": [("front_slope_deg", "KEMIRINGAN run bawah DEPAN (derajat)"), ("rear_slope_deg", "KEMIRINGAN run bawah BELAKANG (derajat)"), ("gaps", "Jarak roda depan->belakang (cm)"), ("front_ahead", "Idler (depan): di depan roda 1 (cm)"), ("front_h", "Idler: hub di atas hub roda (cm)"), ("front_r", "Idler: r (cm)"),
         ("rear_behind", "Sproket (belakang): di belakang roda 5 (cm)"), ("rear_h", "Sproket: hub di atas hub roda (cm)"), ("rear_r", "Sproket: r (cm)"), ("hub_above_ground", "Hub roda di atas tanah (cm)"),
         ("upper_above_hub", "Puncak run atas di atas hub (cm)")],
}
# sigma per pengukuran tunggal (px gambar). Ujung sproket/idler: 4 px (bacaan ulang crop lebar 4x setelah koreksi Nanda; bacaan pertama meleset s.d. 10 px).
SIG_PX = {"front_slope_deg": None, "rear_slope_deg": None, "pitch_mean": 0.5, "front_ahead": 4, "front_h": 4, "front_r": 3, "rear_behind": 4, "rear_h": 4, "rear_r": 3, "hub_above_ground": 3, "upper_above_hub": 3}
LEVEL = lambda rid: "C-foto" if "foto" in R["refs"][rid]["type"] and "arsip" not in R["refs"][rid]["type"] else ("C-foto-arsip" if "arsip" in R["refs"][rid]["type"] else "C-ilustrasi")
md = ["# Pengukuran referensi side-profile r2 (4 Des 2026)", "",
      "Referensi dari Nanda, diakses 4 Des 2026, URL asli n/a. Gambar TIDAK di-commit (stok berlisensi / watermark); hanya angka (`lab/v3/tracks/specs/refs_r2.json`).",
      "Semua referensi **provisional**: tidak ada yang berupa manual teknis atau gambar dimensi resmi; varian tidak terkonfirmasi lewat keterangan arsip.", "",
      "Deviasi = aset − rata-rata referensi (cm dan % dari referensi). σ rata-rata = σ ukur tunggal × cm/px / √n (TIDAK termasuk bias ilustrator/varian). '**>2σ**' = selisih melebihi ketidakpastian ukur; '(≤2σ)' = tidak bisa dibedakan dari galat ukur.",
      "σ ukur tunggal: pusat roda ±1 px (NCC); D roda ±1,5–3 px; sproket/idler ±4 px (bacaan ulang dari crop lebar 4x; bacaan PERTAMA salah s.d. 10 px karena crop terlalu sempit, dikoreksi setelah markup Nanda di P3; pusat simetri-putar otomatis dicoba tapi skor < 0,5 sehingga tidak dipakai); tanah/run atas ±3 px.", ""]
def fmt(v):
    if v is None: return "n/a"
    return "/".join(f"{x:g}" for x in v) if isinstance(v, list) else f"{v:g}"
for t, rows in ROWS.items():
    rids = [k for k, r in R["refs"].items() if r["tank"] == t and k in OUT["refs"] and "scale" in OUT["refs"][k]]
    an = list(OUT["assets"][t].keys()); OUT["compare"][t] = {}
    md += [f"## {t}", "", "| Besaran | " + " | ".join(f"{k} ({LEVEL(k)})" for k in rids) + " | Ref rata-rata | ±σ rata-rata | " + " | ".join(an) + " | Deviasi " + " | Deviasi ".join(an) + " |",
           "|" + "---|" * (3 + len(rids) + 2 * len(an))]
    kmean = float(np.mean([OUT["refs"][k]["cm_per_px"] for k in rids]))
    for key, lab in rows:
        vals = [OUT["refs"][k].get(key) for k in rids]
        if key == "gaps":
            arr = np.array([v for v in vals if v is not None], float); mean = arr.mean(axis=0).round(1).tolist() if len(arr) else None
        else:
            nums = [v for v in vals if v is not None]; mean = round(float(np.mean(nums)), 3 if abs(np.mean(nums)) < 3 else 1) if nums else None
        cells = [fmt(v) for v in vals]; acells, dcells = [], []
        n = max(1, sum(v is not None for v in vals)); spx = SIG_PX.get(key)
        sig = round(spx * kmean / np.sqrt(n), 1) if spx else None
        for a in an:
            av = OUT["assets"][t][a].get(key); acells.append(fmt(av))
            if av is None or mean is None: dcells.append("n/a"); continue
            if key == "gaps":
                dev = [round(x - y, 1) for x, y in zip(av, mean)]; pct = [round(100 * (x - y) / y) for x, y in zip(av, mean)]
                dcells.append("/".join(f"{d:+g}" for d in dev) + " (" + "/".join(f"{p:+d}%" for p in pct) + ")")
            else:
                d = av - mean; pct = 100 * d / mean if mean else 0
                sigf = "" if sig is None else (" **>2σ**" if abs(d) > 2 * sig else " (≤2σ)")
                if key == "pitch_cv": dcells.append(f"{d:+.3f} (absolut)")
                elif key.endswith("_deg"): dcells.append(f"{d:+.1f}°")
                else: dcells.append((f"{d:+.3g} ({pct:+.0f}%)" if abs(mean) < 3 else f"{d:+.1f} cm ({pct:+.0f}%)") + sigf)
            OUT["compare"][t].setdefault(key, {})[a] = {"asset": av, "ref_mean": mean, "dev": dcells[-1]}
        md.append(f"| {lab} | " + " | ".join(cells) + f" | {fmt(mean)} | {fmt(sig)} | " + " | ".join(acells) + " | " + " | ".join(dcells) + " |")
    md += ["", "Sumber skala: " + "; ".join(f"{k}: {OUT['refs'][k]['scale']}" for k in rids), ""]
    for k in rids:
        r = R["refs"][k]; md.append(f"- **{k}** {r['type']}, {r['origin']}. Varian terlihat: {r['variant_seen']}. Cocok dgn aset: {r['variant_match']}. Perspektif: {r['perspective']}." + (f" PERINGATAN: {r['warn']}." if r.get("warn") else ""))
    md.append("")
p2 = OUT["refs"]["P2"]; md += ["## P2 (foto arsip Panzer IV, miring)", "", f"Celah antar hub (px, kiri->kanan): {fmt(p2['gaps_px'])}. Rasio rata-rata celah ganjil/genap = {p2['odd_even_ratio']} (pola berpasangan v2 akan ~{p2['v2_pair_ratio']} atau ~2). {p2['note']}.", ""]
json.dump(OUT, open(f"{V}/ref_measure.json", "w"), indent=1, ensure_ascii=False)
open(f"{V}/ref_measure.md", "w").write("\n".join(md) + "\n")

# ---------- skema overlay (tanpa gambar referensi -> aman di-commit) ----------
COL = {"v2": (120, 120, 120), "a3": (120, 120, 120), "lab": (210, 30, 30)}
RCOL = [(30, 110, 220), (20, 160, 90), (200, 130, 0), (150, 60, 190)]
def schematic(t):
    k = 2.2; W = 1300; H = 360; S = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(S)
    gy = H - 50; X = lambda s: 160 + s * k; Y = lambda h: gy - h * k
    d.line([(0, gy), (W, gy)], fill=(0, 0, 0)); d.text((8, 8), f"{t}: skema running gear (cm, dari hub roda depan; tinggi dari tanah). Lingkaran = roda/sproket/idler", font=f13, fill=(0, 0, 0))
    def draw(q, col, width, dash=False, hub=None):
        hub = q["hub_above_ground"] if hub is None else hub
        if hub is None: return
        for s in q["s_wheels"]:
            r = q["D"] / 2; d.ellipse([X(s) - r * k, Y(hub) - r * k, X(s) + r * k, Y(hub) + r * k], outline=col, width=width)
        for end, sgn in (("front", -1), ("rear", 1)):
            a = q.get(f"{end}_{'ahead' if end == 'front' else 'behind'}"); h = q.get(f"{end}_h"); rr = q.get(f"{end}_r")
            if a is None: continue
            s = -a if end == "front" else q["s_wheels"][-1] + a; c = (X(s), Y(hub + h))
            d.ellipse([c[0] - rr * k, c[1] - rr * k, c[0] + rr * k, c[1] + rr * k], outline=col, width=width); d.line([c[0] - 4, c[1], c[0] + 4, c[1]], fill=col); d.line([c[0], c[1] - 4, c[0], c[1] + 4], fill=col)
        if q.get("upper_above_hub") is not None:
            yy = Y(hub + q["upper_above_hub"]); d.line([(X(0), yy), (X(q["s_wheels"][-1]), yy)], fill=col, width=1)
    rids = [kk for kk, r in R["refs"].items() if r["tank"] == t and "scale" in OUT["refs"].get(kk, {})]
    ly = 30
    for i, kk in enumerate(rids):
        q = OUT["refs"][kk]; hub = q["hub_above_ground"] if q["hub_above_ground"] else OUT["assets"][t][list(OUT["assets"][t])[-1]]["hub_above_ground"]
        draw(q, RCOL[i % 4], 1, hub=hub); d.text((W - 300, ly), f"ref {kk} ({LEVEL(kk)})" + ("" if q["hub_above_ground"] else " [tanah n/a: hub = aset]"), font=f11, fill=RCOL[i % 4]); ly += 15
    for a, q in OUT["assets"][t].items():
        draw(q, COL[a], 3 if a == "lab" else 2); d.text((W - 300, ly), f"aset {a}", font=f11, fill=COL[a]); ly += 15
    S.save(f"{V}/{t}_schematic_r2.png")
for t in ROWS: schematic(t)

# ---------- referensi beranotasi + perbandingan (scratch, tidak di-commit) ----------
if SCR:
    os.makedirs(SCR, exist_ok=True); REFS = os.path.join(os.path.dirname(SCR.rstrip("/")), "refs2")
    for rid, r in R["refs"].items():
        im = Image.open(f"{REFS}/{rid}.jpg").convert("RGB"); kz = 2; im = im.resize((im.width * kz, im.height * kz), Image.LANCZOS); d = ImageDraw.Draw(im)
        if rid == "P2":
            for x in r["hub_x_left_to_right"]: d.line([(x * kz, 225 * kz), (x * kz, 265 * kz)], fill=(255, 0, 0), width=2)
            d.text((6, 6), "P2: hub (garis merah) - uji pola saja, perspektif kuat", font=f13, fill=(255, 0, 0)); im.save(f"{SCR}/{rid}_annot.png"); continue
        y = r["hub_y"]; D = r["D_px"]
        for i, x in enumerate(r["hub_x"]):
            d.ellipse([(x - D / 2) * kz, (y - D / 2) * kz, (x + D / 2) * kz, (y + D / 2) * kz], outline=(255, 0, 200), width=2)
            d.line([(x - 4) * kz, y * kz, (x + 4) * kz, y * kz], fill=(255, 230, 0), width=2); d.line([x * kz, (y - 4) * kz, x * kz, (y + 4) * kz], fill=(255, 230, 0), width=2)
            d.text(((x - 4) * kz, (y + D / 2 + 2) * kz), f"R{i + 1}", font=f11, fill=(255, 0, 200))
        for e in (r.get("front"), r.get("rear")):
            if not e: continue
            d.ellipse([(e["x"] - e["r"]) * kz, (e["y"] - e["r"]) * kz, (e["x"] + e["r"]) * kz, (e["y"] + e["r"]) * kz], outline=(0, 200, 255), width=2)
            d.text(((e["x"] - 12) * kz, (e["y"] - e["r"] - 9) * kz), e["kind"], font=f11, fill=(0, 140, 255))
        for key, col in (("ground_y", (0, 160, 0)), ("upper_top_y", (255, 120, 0))):
            if r.get(key): d.line([(0, r[key] * kz), (im.width, r[key] * kz)], fill=col, width=1); d.text((4, r[key] * kz - 13), key, font=f11, fill=col)
        d.text((6, 6), f"{rid} {r['type']} | {r['origin']} | provisional", font=f13, fill=(255, 0, 0)); im.save(f"{SCR}/{rid}_annot.png")
    # perbandingan sisi: referensi | v2 | lab, diskalakan supaya D roda sama tinggi
    L = lambda t, v: Image.open(f"lab/v3/out/tracks/{t}_{v}_L.png").convert("RGBA")
    def onbg(im): b = Image.new("RGB", im.size, (239, 230, 210)); b.paste(im, (0, 0), im); return b
    PAIRS = {"panzer4": ["P1", "P3", "P4"], "sherman": ["S2", "S3", "S1"], "t34": ["T1", "T2", "T3"]}
    VAR = {"panzer4": [("v2", "SEBELUM v2"), ("B", "LAB B")], "sherman": [("v2", "SEBELUM v2"), ("G2B", "LAB G2-B")], "t34": [("a3", "SEBELUM a.3"), ("A", "LAB A")]}
    for t, rids in PAIRS.items():
        Wt = 900; tiles = []
        for rid in rids:
            im = Image.open(f"{REFS}/{rid}.jpg").convert("RGB")
            if R["refs"][rid]["facing"] == "kiri": im = im.transpose(Image.FLIP_LEFT_RIGHT)   # aset menghadap kanan
            tiles.append((f"{rid} (dicerminkan)" if R["refs"][rid]["facing"] == "kiri" else rid, im.resize((Wt, round(im.height * Wt / im.width)), Image.LANCZOS)))
        for v, lab in VAR[t]:
            im = onbg(L(t, v)); tiles.append((lab, im.resize((Wt, round(im.height * Wt / im.width)), Image.LANCZOS)))
        Hh = sum(im.height + 24 for _, im in tiles) + 30; S = Image.new("RGB", (Wt, Hh), (255, 255, 255)); d = ImageDraw.Draw(S); y = 6
        d.text((6, y), f"{t}: referensi (menghadap kanan) vs aset, lebar disamakan", font=f15b, fill=(0, 0, 0)); y += 24
        for lab, im in tiles: d.text((6, y), lab, font=f13, fill=(160, 0, 0)); y += 18; S.paste(im, (0, y)); y += im.height + 6
        S.save(f"{SCR}/{t}_compare.png")
    # tampak ujung depan/belakang running gear (crop) referensi vs aset
    for t, rids in PAIRS.items():
        rows = []
        for rid in rids:
            r = R["refs"][rid]; im = Image.open(f"{REFS}/{rid}.jpg").convert("RGB"); D = r["D_px"]; y = r["hub_y"]
            fr = r["hub_x"][0]; rr = r["hub_x"][-1]
            cut = lambda xa, xb: im.crop((int(max(0, min(xa, xb))), int(max(0, y - 1.6 * D)), int(min(im.width, max(xa, xb))), int(min(im.height, y + 0.9 * D))))
            sgn = 1 if r["facing"] == "kanan" else -1
            f = cut(fr - sgn * 0.6 * D, fr + sgn * 2.3 * D); b = cut(rr + sgn * 0.6 * D, rr - sgn * 2.3 * D)
            if sgn < 0: f, b = f.transpose(Image.FLIP_LEFT_RIGHT), b.transpose(Image.FLIP_LEFT_RIGHT)
            rows.append((rid, b, f))
        for v, lab in VAR[t]:
            im = onbg(L(t, v)); f = meta["tanks"][t]["vars"][v]["files"]["L"]; px = f["px_per_cm"]; gy = f["ground_y_px"]; vx = meta["tanks"][t]["vb"][0]
            q = OUT["assets"][t][list(OUT["assets"][t])[0] if (v in ("v2", "a3") or t == "t34") else "lab"]; xs = asset(t, "v2" if v in ("v2", "a3") else "lab")["xs"]; D = q["D"]
            Xp = lambda x: (x - vx) * px; y0, y1 = int(gy - (q["hub_above_ground"] + 1.6 * D) * px), int(gy + 6)
            fcrop = im.crop((int(Xp(xs[0] - 0.6 * D)), y0, int(Xp(xs[0] + 2.3 * D)), y1)); bcrop = im.crop((int(Xp(xs[-1] - 2.3 * D)), y0, int(Xp(xs[-1] + 0.6 * D)), y1))
            rows.append((lab, bcrop, fcrop))
        Hc = 170; tiles = [(lab, b.resize((max(1, round(b.width * Hc / b.height)), Hc)), f.resize((max(1, round(f.width * Hc / f.height)), Hc))) for lab, b, f in rows]
        Wd = max(b.width + f.width for _, b, f in tiles) + 220; S = Image.new("RGB", (Wd, len(tiles) * (Hc + 10) + 40), (255, 255, 255)); d = ImageDraw.Draw(S)
        d.text((6, 6), f"{t}: ujung BELAKANG (kiri) | ujung DEPAN (kanan), semua menghadap kanan, tinggi crop = 2,5 D", font=f15b, fill=(0, 0, 0))
        for i, (lab, b, f) in enumerate(tiles):
            y = 34 + i * (Hc + 10); d.text((6, y + Hc // 2), lab, font=f13, fill=(160, 0, 0)); S.paste(b, (200, y)); S.paste(f, (210 + b.width, y))
        S.save(f"{SCR}/{t}_ends.png")
print(open(f"{V}/ref_measure.md").read())
