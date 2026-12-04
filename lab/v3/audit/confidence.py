# lab/v3 audit — tingkat keyakinan historis per nilai spec T-34 a.3. Aturan eksplisit, bukan penilaian visual.
# Jalankan: python3 -I lab/v3/audit/confidence.py  -> lab/v3/vehicles/packs/ww2/t34_obr42.confidence.json
import json
P = "lab/v3/vehicles/packs/ww2/"
s = json.load(open(P + "t34_obr42.spec.json")); v = s["values"]
q3 = json.load(open(P + "refs/q3_outline_trace.json")); hub = q3["hubs_cm"]
# bukti silang P1T vs Q3T (selisih %) per kunci spec; ambang "didukung" = <=5 %
cc = q3["cross_check_vs_p1t"]
cross = {
 "turret_base_above_hub": ("turret_side_height", cc["turret_side_height"]["diff_pct"]),
 "photo_vertical_ratio": ("turret_top_above_hub", cc["turret_top_above_hub"]["diff_pct"]),
 "hatch_top_above_hub": ("hatch_top_above_hub", cc["hatch_top_above_hub"]["diff_pct"]),
 "hatch_h": ("hatch_hump_over_roof", cc["hatch_hump_over_roof"]["diff_pct"]),
 "turret_rear_inset": ("turret_rear_inset", cc["turret_rear_inset"]["diff_pct"]),
 "sprocket_raise": ("hub S Q3 15,6 vs 16", round(100 * (hub["S"][1] - 16) / 16, 1)),
 "idler_raise": ("hub I Q3 10,7 vs 11", round(100 * (hub["I"][1] - 11) / 11, 1)),
 "gun_axis_above_hub": ("P1T 140,2 vs Q3T 138,7", round(100 * (138.7 - 140.2) / 140.2, 1)),
 "roof_above_hub": ("Q3 tepi siluet 113-118 vs 101,6", 15.0),
 "mantlet_front_x": ("P1T 197,1 vs Q3T 177,1 (sebelum tambat)", -10.1),
 "mantlet_cradle": ("panjang 47,0 vs 42,7", -9.1),
}
# jarak roda: fraksi hub P1 vs Q3 cocok (selisih maks 0,016 dari panjang S-I); skala absolut belum (lihat README temuan 2)
for k in ["gap_sprocket_r1", "gap_r1_r2", "gap_r2_r3", "gap_r3_r4", "gap_r4_r5", "gap_r5_idler", "sprocket_x"]:
    cross[k] = ("urutan/proporsi cocok P1 & Q3; skala absolut tergantung jangkar 512 cm", None)
LEVELS = {"A": "Terukur dari sumber tertulis (S/M)", "B": "Didukung beberapa sumber (2 foto selisih <=5 %, atau S + foto)",
          "C": "Terukur 1 sumber foto / estimasi (selisih antarfoto >5 % atau belum dicek silang)", "D": "Asumsi desain (H, H-style, D turunan, gap)"}
out = {"levels": LEVELS, "rule": "S/M -> A (B bila foto juga sepakat); F -> B bila cek silang <=5 %, selain itu C; H/H-style/D/gap -> D", "values": {}}
for k, e in v.items():
    kind = e.get("kind"); x = cross.get(k)
    if kind in ("S", "M", "I"): lvl = "A"
    elif kind == "F": lvl = "B" if (x and x[1] is not None and abs(x[1]) <= 5) else "C"
    else: lvl = "D"
    if k == "height_target_no_cupola": x = ("Q3 mentah 239,2 (puncak palka) vs 240", -0.3); lvl = "B"
    if kind == "I": lvl = "C"  # intelijen masa perang, terbukti memuat angka salah (R2)
    out["values"][k] = {"level": lvl, "kind": kind, "src": e.get("src"), "cross_check": x[0] if x else None, "diff_pct": x[1] if x else None}
gs = json.load(open(P + "t34_obr42.glyph-style.json"))
for k, e in gs["top"].items(): out["values"]["glyph_top." + k] = {"level": "D", "kind": e.get("kind"), "src": "glyph-style", "cross_check": None, "diff_pct": None}
json.dump(out, open(P + "t34_obr42.confidence.json", "w"), indent=1, ensure_ascii=False)
for L in "ABCD": print(L, LEVELS[L], ":", ", ".join(f"{k}" for k, e in out["values"].items() if e["level"] == L))
