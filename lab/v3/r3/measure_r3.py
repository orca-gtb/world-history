"""lab/v3 Track R3 - pengukuran ulang referensi dengan satuan bebas-skala + dekomposisi galat (4 Des 2026).
  python3 lab/v3/r3/measure_r3.py
Input : lab/v3/r3/specs/refs_r3.json (px = salinan refs_r2.json read2), lab/v3/validation/tracks/r2/ref_measure.json (aset r2, cm)
Output: lab/v3/validation/tracks/r3/{measure_r3.json, MEASURE_R3.md}, lab/v3/r3/specs/proposals_r3.json

Koreksi metodologi terhadap r2:
 1. Satuan = jarak roda yang diukur DI GAMBAR YANG SAMA (Panzer IV: p; T-34: L = bentang R1-R5 / 4; Sherman: P = jarak bogie),
    bukan diameter roda bersumber. Galat skala turun dari ~4-5 % (D_px +-1,5-3 px) ke ~0,3-1 %.
 2. sigma per ref = Monte Carlo (N=4000) dari sigma piksel: hub x/y 1 px, D sesuai D_sig, ujung x/y 4 px, r ujung 3 px, tanah/run atas 3 px.
 3. Kelompok varian dipisah (refs_r3.json: variant_group); referensi hanya masuk besaran yang diizinkan 'use'.
 4. Tiga komponen dipisah per besaran: galat ukur (sigma MC), variasi referensi (rentang antar ref sekelompok), deviasi aset.
"""
import json, math, os
import numpy as np

R3 = json.load(open("lab/v3/r3/specs/refs_r3.json")); R2 = json.load(open("lab/v3/tracks/specs/refs_r2.json"))
A2 = json.load(open("lab/v3/validation/tracks/r2/ref_measure.json"))["assets"]
V = "lab/v3/validation/tracks/r3"; os.makedirs(V, exist_ok=True)
for k, r in R3["refs"].items():   # data piksel r3 harus identik dengan r2 read2
    for f, v in r["px"].items():
        if f != "band": assert R2["refs"][k][f] == v, (k, f)   # 'band' = bacaan baru R3 (read_band_r3.py)

SIG = dict(hub_x=1.0, hub_y=1.0, end_xy=4.0, end_r=3.0, line=3.0)
N = 4000; rng = np.random.default_rng(20261204)
GROUPS = {
    "panzer4": [("pz4_H", "Ausf. H (varian aset)"), ("pz4_F2G", "Ausf. F2/G (pembanding, BUKAN varian aset)"), ("pz4_HJ_model", "H/J miniatur (jarak roda saja)")],
    "sherman": [("sherman_M4_vvss", "M4 VVSS (keluarga aset)"), ("sherman_firefly", "Firefly (terpisah, tidak dirata-rata)")],
    "t34": [("t34_obr42_43", "obr. 1942/43 (keluarga aset)"), ("t34_cast1941_42", "turret cor 1941/42 (terpisah)")],
}
ASSET_GROUP = {"panzer4": "pz4_H", "sherman": "sherman_M4_vvss", "t34": "t34_obr42_43"}
UNIT_CM = {"panzer4": 52.0, "t34": float(np.mean(A2["t34"]["a3"]["gaps"])), "sherman": float(A2["sherman"]["lab"]["P"])}
UNIT_NAME = {"panzer4": "p", "t34": "L", "sherman": "P"}
QTY = {  # besaran, kategori izin 'use', label
    "panzer4": [("front_slope_deg", "slopes", "Kemiringan run bawah DEPAN (deg)"), ("rear_slope_deg", "slopes", "Kemiringan run bawah BELAKANG (deg)"),
                ("D", "spacing", "D roda"), ("cv", "spacing", "CV jarak roda (0 = seragam)"),
                ("front_ahead", "ends", "Sproket: hub di depan R1"), ("front_h", "heights", "Sproket: hub di atas hub roda"), ("front_r", "radii", "Sproket: r ujung gigi"),
                ("rear_behind", "ends", "Idler: hub di belakang R8"), ("rear_h", "heights", "Idler: hub di atas hub roda"), ("rear_r", "radii", "Idler: r"),
                ("hub_ground", "heights", "Hub roda di atas tanah"), ("upper", "upper", "Puncak run atas di atas hub"), ("nose_gap", "hull", "Siluet DEPAN -> hub ujung depan (pita)"), ("tail_gap", "hull", "Hub ujung belakang -> siluet BELAKANG"), ("tail_gap_min", "hull", "  (batas bawah, tepi gambar terpotong)"), ("overall", "hull", "Panjang siluet pita"), ("overall_min", "hull", "  (batas bawah, terpotong)")],
    "sherman": [("front_slope_deg", "slopes", "Kemiringan run bawah DEPAN (deg)"), ("rear_slope_deg", "slopes", "Kemiringan run bawah BELAKANG (deg)"),
                ("D", "spacing", "D roda"), ("d", "spacing", "Jarak roda dalam bogie d"),
                ("front_ahead", "ends", "Sproket: hub di depan R1"), ("front_h", "heights", "Sproket: hub di atas hub roda"), ("front_r", "radii", "Sproket: r"),
                ("rear_behind", "ends", "Idler: hub di belakang R6"), ("rear_h", "heights", "Idler: hub di atas hub roda"), ("rear_r", "radii", "Idler: r"),
                ("hub_ground", "heights", "Hub roda di atas tanah"), ("upper", "upper", "Puncak run atas di atas hub"), ("nose_gap", "hull", "Siluet DEPAN -> hub ujung depan (pita)"), ("tail_gap", "hull", "Hub ujung belakang -> siluet BELAKANG"), ("tail_gap_min", "hull", "  (batas bawah, tepi gambar terpotong)"), ("overall", "hull", "Panjang siluet pita"), ("overall_min", "hull", "  (batas bawah, terpotong)")],
    "t34": [("front_slope_deg", "slopes", "Kemiringan run bawah DEPAN (deg)"), ("rear_slope_deg", "slopes", "Kemiringan run bawah BELAKANG (deg)"),
            ("D", "spacing", "D roda"), ("g1", "spacing", "Celah R1-R2"), ("g2", "spacing", "Celah R2-R3"), ("g3", "spacing", "Celah R3-R4"), ("g4", "spacing", "Celah R4-R5"),
            ("front_ahead", "ends", "Idler (depan): hub di depan R1"), ("front_h", "heights", "Idler: hub di atas hub roda"), ("front_r", "radii", "Idler: r"),
            ("rear_behind", "ends", "Sproket (belakang): hub di belakang R5"), ("rear_h", "heights", "Sproket: hub di atas hub roda"), ("rear_r", "radii", "Sproket: r"),
            ("hub_ground", "heights", "Hub roda di atas tanah"), ("upper", "upper", "Puncak run atas di atas hub"), ("nose_gap", "hull", "Siluet DEPAN -> hub ujung depan (pita)"), ("tail_gap", "hull", "Hub ujung belakang -> siluet BELAKANG"), ("tail_gap_min", "hull", "  (batas bawah, tepi gambar terpotong)"), ("overall", "hull", "Panjang siluet pita"), ("overall_min", "hull", "  (batas bawah, terpotong)")],
}

def slope(a, h, rw, re):
    L = math.hypot(a, h)
    return math.degrees(math.atan2(h, a) + math.asin(max(-1, min(1, (rw - re) / L)))) if L > 0 else float("nan")

def quant(tank, px, d):
    """Besaran dalam satuan unit (U) dari satu set piksel (d = perturbasi). Sudut dalam derajat."""
    xs = np.array(px["hub_x"], float) + d["hx"]; sg = -1 if px["facing"] == "kanan" else 1
    s = sg * (xs - xs[0]); hy = px["hub_y"] + d["hy"]; D = px["D_px"] + d["D"]
    gaps = np.diff(s)
    if tank == "sherman": c = [(s[i] + s[i + 1]) / 2 for i in (0, 2, 4)]; U = (c[2] - c[0]) / 2
    else: U = (s[-1] - s[0]) / (len(s) - 1)
    q = {"U_px": U, "D": D / U}
    if tank == "panzer4": q["cv"] = float(np.std(gaps) / np.mean(gaps))
    if tank == "sherman": q["d"] = float(np.mean([s[i + 1] - s[i] for i in (0, 2, 4)])) / U
    if tank == "t34":
        for i, g in enumerate(gaps): q[f"g{i + 1}"] = g / U
    for end in ("front", "rear"):
        e = px.get(end); key = "front_ahead" if end == "front" else "rear_behind"
        if not e: q[key] = q[f"{end}_h"] = q[f"{end}_r"] = q[f"{end}_slope_deg"] = None; continue
        ex, ey, er = e["x"] + d[end][0], e["y"] + d[end][1], e["r"] + d[end][2]
        dx = sg * (ex - xs[0]) if end == "front" else sg * (ex - xs[-1])
        a = -dx if end == "front" else dx; h = hy - ey
        q[key], q[f"{end}_h"], q[f"{end}_r"] = a / U, h / U, er / U
        q[f"{end}_slope_deg"] = slope(a, h, D / 2, er)
    b = px.get("band")
    if b and b["valid"]:   # ujung siluet pita (bacaan R3); menghadap kiri: hidung = min_x
        nose, tail = (b["min_x"] + d["bn"], b["max_x"] + d["bt"]) if sg == 1 else (b["max_x"] + d["bn"], b["min_x"] + d["bt"])
        cn, ct = (b["clip_min"], b["clip_max"]) if sg == 1 else (b["clip_max"], b["clip_min"])
        fx = px["front"]["x"] + d["front"][0] if px.get("front") else None; rx = px["rear"]["x"] + d["rear"][0]
        q["nose_gap"] = None if (fx is None or cn) else sg * (fx - nose) / U
        q["tail_gap_min" if ct else "tail_gap"] = sg * (tail - rx) / U
        q["overall_min" if (cn or ct) else "overall"] = sg * (tail - nose) / U
    q["hub_ground"] = (px["ground_y"] + d["g"] - hy) / U if px.get("ground_y") else None
    q["upper"] = (hy - px["upper_top_y"] - d["u"]) / U if px.get("upper_top_y") else None
    return q

def mc(tank, px):
    n = len(px["hub_x"]); zero = dict(hx=np.zeros(n), hy=0, D=0, front=(0, 0, 0), rear=(0, 0, 0), g=0, u=0, bn=0, bt=0)
    base = quant(tank, px, zero); samp = {k: [] for k in base}
    for _ in range(N):
        d = dict(hx=rng.normal(0, SIG["hub_x"], n), hy=rng.normal(0, SIG["hub_y"]), D=rng.normal(0, px["D_sig"]),
                 front=(rng.normal(0, SIG["end_xy"]), rng.normal(0, SIG["end_xy"]), rng.normal(0, SIG["end_r"])),
                 rear=(rng.normal(0, SIG["end_xy"]), rng.normal(0, SIG["end_xy"]), rng.normal(0, SIG["end_r"])),
                 g=rng.normal(0, SIG["line"]), u=rng.normal(0, SIG["line"]), bn=rng.normal(0, 2.0), bt=rng.normal(0, 2.0))
        for k, v in quant(tank, px, d).items():
            if v is not None: samp.setdefault(k, []).append(v)
    return {k: (None if base.get(k) is None else {"v": round(float(base[k]), 4), "sig": round(float(np.std(samp[k])), 4)}) for k in base}

def asset_q(tank, q):
    """Aset r2 (cm) -> satuan U aset. v2 Panzer IV / Sherman memakai U-nya sendiri (jarak roda rata-rata / P v2)."""
    if tank == "sherman": U = q.get("P") or 121.0
    else: U = float(np.mean(q["gaps"]))
    out = {"U_cm": round(U, 2), "D": q["D"] / U}
    if tank == "panzer4": out["cv"] = float(np.std(q["gaps"]) / np.mean(q["gaps"]))
    if tank == "sherman": out["d"] = float(np.mean([q["gaps"][i] for i in (0, 2, 4)])) / U
    if tank == "t34":
        for i, g in enumerate(q["gaps"]): out[f"g{i + 1}"] = g / U
    for k in ("front_ahead", "front_h", "front_r", "rear_behind", "rear_h", "rear_r"): out[k] = q[k] / U
    out["hub_ground"] = q["hub_above_ground"] / U; out["upper"] = q["upper_above_hub"] / U
    out["front_slope_deg"], out["rear_slope_deg"] = q["front_slope_deg"], q["rear_slope_deg"]
    return {k: (round(v, 4) if isinstance(v, float) else v) for k, v in out.items()}

OUT = {"_doc": __doc__, "unit_cm": UNIT_CM, "refs": {}, "assets": {}, "groups": {}, "decomp": {}}
for k, r in R3["refs"].items():
    if k == "P2":
        g = np.diff(np.array(r["px"]["hub_x_left_to_right"], float)); OUT["refs"][k] = {"odd_even_ratio": round(float(g[0::2].mean() / g[1::2].mean()), 3), "note": "pola saja"}; continue
    OUT["refs"][k] = mc(r["tank"], r["px"])
for t in QTY:
    OUT["assets"][t] = {n: asset_q(t, q) for n, q in A2[t].items()}

def is_use(r, cat, key):
    u = r["use"].get(cat)
    if u is True: return True
    if u == "belakang saja": return key.startswith("rear")
    if u == "rendah keyakinan": return True
    if u == "pola saja": return False
    return False

def fmt(v, key, t):
    if v is None: return "n/a"
    return f"{v:.1f}" if key.endswith("_deg") else (f"{v:.3f}" if key in ("cv",) else f"{v:.3f}")

md = ["# R3: pengukuran referensi bebas-skala + dekomposisi galat (4 Des 2026)", "",
      "Dataset: `lab/v3/r3/specs/refs_r3.json` (piksel = salinan r2 read2, diverifikasi identik). Gambar referensi tidak di-commit.",
      "Semua referensi tetap **level C, provisional**. Tidak ada manual teknis atau gambar dimensi resmi.", "",
      "## Koreksi metodologi terhadap R2", "",
      "| # | R2 | R3 | Akibat |", "|---|---|---|---|",
      "| 1 | Skala px->cm lewat D roda bersumber (σ skala 4-5 %) | Satuan = jarak roda terukur di gambar yang sama (σ 0,3-1 %); cm hanya lewat skala aset | Galat skala hilang dari perbandingan rasio |",
      "| 2 | P4 (miniatur) ikut rata-rata Panzer IV, termasuk tinggi dan sudut | P4 hanya untuk keseragaman jarak dan D/p | Rata-rata tidak tercemar sproket/idler yang diperbesar |",
      "| 3 | P1 (F2/G) dan P3 (H) dirata-rata | Dua kelompok terpisah; usulan geometri hanya dari P3 (varian aset). P1 = varian sensitivitas | Asumsi 'F2/G = H' tidak dipakai diam-diam |",
      "| 4 | Sherman dalam cm 'skala model' tanpa tanda | Rasio terhadap P; cm ditandai ESTIMASI skala model. S1 Firefly dikeluarkan dari rata-rata M4 | Tidak ada cm Sherman yang tampil sebagai ukuran fisik |",
      "| 5 | T1 (turret cor) dan T2/T3 (obr. 1942/43) dirata-rata | Dua kelompok; aset dibanding dengan T2/T3 | Bukti per varian terpisah |",
      "| 6 | σ = σ px × cm/px / √n (perkiraan), variasi ilustrator tidak dipisah | σ Monte Carlo per ref; variasi referensi = rentang antar ref sekelompok; deviasi aset dinilai terhadap keduanya | Tiga sumber selisih terpisah |", "",
      "Aturan klasifikasi per besaran (kelompok varian aset):",
      "- **n = 1:** `DEVIASI (1 ref)` kalau |aset − ref| > 2σ_ukur ref itu; selain itu `konsisten (1 ref)`. Satu ref tidak membuktikan apa pun, hanya menunjuk.",
      "- **n ≥ 2:** `dalam variasi ref` kalau aset ada di [min − 2σ, max + 2σ]; selain itu `DEVIASI ASET`. Kalau rentang antar ref > 4σ_ukur rata-rata, ditandai `variasi ref dominan` (ilustrator/varian tidak sepakat).", ""]

PROP = {"_doc": "Diturunkan otomatis oleh measure_r3.py. Hanya besaran dengan status DEVIASI yang diusulkan diubah; lainnya tetap nilai lab r2.", "panzer4": {}, "sherman": {}}
for t, rows in QTY.items():
    Ucm = UNIT_CM[t]; un = UNIT_NAME[t]; OUT["groups"][t] = {}; OUT["decomp"][t] = {}
    asset_names = list(OUT["assets"][t].keys())
    md += [f"## {t}", "", f"Satuan **{un}**. {R3['scale'][t]}", ""]
    for gid, glabel in GROUPS[t]:
        refs = [k for k, r in R3["refs"].items() if r.get("variant_group") == gid and k in OUT["refs"] and "U_px" in OUT["refs"][k]]
        if not refs: continue
        OUT["groups"][t][gid] = refs
        is_asset = gid == ASSET_GROUP[t]
        md += [f"### Kelompok {gid}: {glabel} ({', '.join(refs)})", ""]
        hdr = "| Besaran (" + un + ") | " + " | ".join(f"{k} (±σ)" for k in refs) + " | " + " | ".join(asset_names)
        hdr += (" | Rentang ref | Deviasi aset lab (" + un + " / cm aset) | Status |" if is_asset else " |")
        md += [hdr, "|" + "---|" * (1 + len(refs) + len(asset_names) + (3 if is_asset else 0))]
        for key, cat, lab in rows:
            vals = []
            for k in refs:
                q = OUT["refs"][k].get(key); ok = is_use(R3["refs"][k], cat, key) and q is not None
                vals.append((k, q, ok))
            cells = [("n/a" if q is None else f"{fmt(q['v'], key, t)} ±{fmt(q['sig'], key, t)}" + ("" if ok else " (dikecualikan)")) for k, q, ok in vals]
            acells = [fmt(OUT["assets"][t][a].get(key), key, t) for a in asset_names]
            line = f"| {lab} | " + " | ".join(cells) + " | " + " | ".join(acells)
            if is_asset:
                use = [(q["v"], q["sig"]) for k, q, ok in vals if ok]
                lab_name = "lab" if "lab" in asset_names else "a3"; av = OUT["assets"][t][lab_name].get(key)
                if not use or av is None: line += " | n/a | n/a | n/a |"; status = "n/a"
                else:
                    v = np.array([u[0] for u in use]); s = np.array([u[1] for u in use]); lo, hi = v.min(), v.max(); d = av - float(v.mean())
                    if len(use) == 1:
                        status = "DEVIASI (1 ref)" if abs(d) > 2 * s[0] else "konsisten (1 ref)"
                    else:
                        smean = float(np.sqrt((s ** 2).mean())); status = "dalam variasi ref" if lo - 2 * smean <= av <= hi + 2 * smean else "DEVIASI ASET"
                        if hi - lo > 4 * smean: status += "; variasi ref dominan"
                    cm = "" if key.endswith("_deg") or key == "cv" else f" / {d * Ucm:+.1f} cm" + (" (est. skala model)" if t == "sherman" else "")
                    dd = f"{d:+.1f}°" if key.endswith("_deg") else f"{d:+.3f}"
                    line += f" | {fmt(lo, key, t)}–{fmt(hi, key, t)} | {dd}{cm} | {status} |"
                    OUT["decomp"][t][key] = {"refs": [k for k, q, ok in vals if ok], "ref_vals": v.round(4).tolist(), "ref_sig": s.round(4).tolist(), "asset": av,
                                             "dev_U": round(d, 4), "dev_cm_asset_scale": None if key.endswith("_deg") or key == "cv" else round(d * Ucm, 1), "status": status}
            else: line += " |"
            md.append(line)
        md.append("")
    md += ["Referensi: " + "; ".join(f"**{k}** {r['image_type']}, {r['variant_id']} (keyakinan varian: {r['variant_confidence']}). {r['excl_note']}" for k, r in R3["refs"].items() if r["tank"] == t and k in OUT["refs"]), ""]

# ---------- usulan geometri (hanya besaran berstatus DEVIASI) ----------
def single(k, key): q = OUT["refs"][k][key]; return q["v"], q["sig"]
def pz_prop(ref):
    """Kandidat Panzer IV dari SATU ref: posisi/tinggi ujung = nilai ref. Signifikansi dicatat per parameter (tidak ada yang
    disembunyikan). Radius tidak diubah (r tidak menggeser posisi; semua <=2 sigma)."""
    lab = OUT["assets"]["panzer4"]["lab"]; out, why, sig = {}, {}, {}
    m = {"front_ahead": ("sprocket_ahead_p", 1.0), "rear_behind": ("idler_behind_p", 1.0), "front_h": ("sprocket_hub_above_rw_hub", 52.0), "rear_h": ("idler_hub_above_rw_hub", 52.0)}
    for key, (spec, mul) in m.items():
        v, s = single(ref, key); d = lab[key] - v; z = d / s
        out[spec] = round(v * mul, 3 if mul == 1 else 1); sig[spec] = round(z, 2)
        why[spec] = f"{ref} {key} = {v:.3f}±{s:.3f} p; lab r2 {lab[key]:.3f} p; selisih {z:+.1f}σ " + ("(>2σ)" if abs(z) > 2 else "(≤2σ: TIDAK signifikan sendirian)")
    for key, spec in (("front_r", "sprocket_tip_r"), ("rear_r", "idler_r")):
        v, s = single(ref, key); why[spec] = f"TETAP: selisih {(lab[key] - v) / s:+.1f}σ"
    return out, why, sig
for ref, vid in (("P3", "R3H"), ("P1", "R3FG")):
    o, w, z = pz_prop(ref); PROP["panzer4"][vid] = {"source_ref": ref, "group": R3["refs"][ref]["variant_group"], "role": "kandidat utama (varian aset H)" if ref == "P3" else "sensitivitas (F2/G, BUKAN varian aset)",
        "status": "KANDIDAT UJI VISUAL: tidak ada parameter > 2σ terhadap satu ref", "overrides": o, "z_lab_vs_ref": z, "why": w}
# R3Hp: proporsi P3 PENUH termasuk D/p -> p = 47 cm (D bersumber, tersier) / (D/p P3). Menguji konsistensi dengan 99 link.
_dp = OUT["refs"]["P3"]["D"]["v"]; _ov = dict(PROP["panzer4"]["R3H"]["overrides"]); _ov["wheel_pitch"] = round(47.0 / _dp, 2)
_ov["sprocket_hub_above_rw_hub"] = round(OUT["refs"]["P3"]["front_h"]["v"] * _ov["wheel_pitch"], 1); _ov["idler_hub_above_rw_hub"] = round(OUT["refs"]["P3"]["rear_h"]["v"] * _ov["wheel_pitch"], 1)
PROP["panzer4"]["R3Hp"] = {"source_ref": "P3 + D 47 cm (R-PZ4-RU, tersier)", "group": "pz4_H", "role": "uji hipotesis: proporsi P3 penuh, skala dari D bersumber",
    "status": "KANDIDAT UJI: mengubah jarak roda 52 -> " + str(_ov["wheel_pitch"]) + " cm (selisih D/p P3 vs lab = " + f"{(_dp - 0.904) / OUT['refs']['P3']['D']['sig']:+.1f}" + "σ, tidak signifikan)",
    "overrides": _ov, "why": {"wheel_pitch": f"47 / D/p(P3 {_dp:.3f}) ; lab r2 p = 52 dari P-THUN (D/p 0,904)", "rw1_from_fender_rear_p": "TETAP 9,47 p (jangkar ujung belakang hull v2, level D) -> seluruh gear bergeser"}}
# bukti bersyarat: P1 & P3 independen; HANYA bila geometri F2/G = H (belum terbukti)
cond = {}
for key in ("front_ahead", "rear_behind", "front_h", "rear_h"):
    v = np.array([OUT["refs"][k][key]["v"] for k in ("P1", "P3")]); s = np.array([OUT["refs"][k][key]["sig"] for k in ("P1", "P3")])
    w_ = 1 / s ** 2; m_ = float((v * w_).sum() / w_.sum()); sm = float(1 / np.sqrt(w_.sum())); cond[key] = {"mean_p": round(m_, 3), "sig_p": round(sm, 3), "z_lab": round((OUT["assets"]["panzer4"]["lab"][key] - m_) / sm, 2), "P1_minus_P3_sigma": round(float((v[0] - v[1]) / np.sqrt((s ** 2).sum())), 2)}
PROP["panzer4"]["_conditional_P1_P3"] = {"assumption": "geometri running gear F2/G = H (TIDAK terverifikasi; P1 mencatat desain sproket H berbeda)", "per_param": cond}
# Sherman: d/P dari kelompok M4 (S2+S3, keluarga sama); ujung hanya S2 (S3 tanpa sproket)
dec = OUT["decomp"]["sherman"]; ov, why = {}, {}
if dec["d"]["status"] == "DEVIASI ASET":
    ov["pair_ratio_dP"] = round(float(np.mean(dec["d"]["ref_vals"])), 3); why["pair_ratio_dP"] = f"S2/S3 rata-rata {ov['pair_ratio_dP']} (keluarga M4 VVSS sama, asumsi dicatat); lab 0,600: {dec['d']['status']}"
for key, spec in (("front_ahead", "sprocket_ahead_P"), ("rear_behind", "idler_behind_P"), ("front_h", "sprocket_hub_above_rw_hub_P"), ("rear_h", "idler_hub_above_rw_hub_P")):
    st = dec.get(key, {}).get("status", "n/a")
    if st.startswith("DEVIASI ASET"): ov[spec] = round(float(np.mean(dec[key]["ref_vals"])), 3); why[spec] = f"DIUBAH ({st})"
    else: why[spec] = f"TETAP ({st})" + (": hanya 1 ref (S2); S1 Firefly (dikecualikan) menunjuk arah berlawanan -> PERTANYAAN TERBUKA" if st.startswith("DEVIASI (1 ref)") else "")
PROP["sherman"]["R3d"] = {"source_ref": "S2,S3", "group": "sherman_M4_vvss", "role": "kandidat: satu-satunya besaran Sherman dengan status DEVIASI ASET (n=2)", "status": "DEVIASI ASET pada d/P (S2, S3 sepakat dalam 1,4σ)", "overrides": ov, "why": why}
PROP["t34"] = {"_none": "Tidak ada usulan: semua besaran T-34 berstatus konsisten/dalam variasi, atau deviasinya dijelaskan oleh tebal track (run atas) atau keterbatasan ukur. Lihat MEASURE_R3.md."}
json.dump(PROP, open("lab/v3/r3/specs/proposals_r3.json", "w"), indent=1, ensure_ascii=False)
md += ["## Usulan geometri yang diturunkan (proposals_r3.json)", "", "```json", json.dumps(PROP, indent=1, ensure_ascii=False), "```", ""]
json.dump(OUT, open(f"{V}/measure_r3.json", "w"), indent=1, ensure_ascii=False)
open(f"{V}/MEASURE_R3.md", "w").write("\n".join(md) + "\n")
print("\n".join(md))
