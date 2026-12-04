# lab/v3 audit — konversi titik telusuran foto P1 (px) -> cm (x) dan tinggi mentah di atas hub (unit spec *_above_hub).
# Jalankan: python3 -I lab/v3/audit/p1_trace.py   (menulis bagian "cm" ke refs/p1_identity_trace.json; foto tidak dibutuhkan)
import json
P = "lab/v3/vehicles/packs/ww2/refs/p1_identity_trace.json"
d = json.load(open(P))
X = lambda px: -265 + (px - 112.5) * 512 / 631.5
yhub = lambda px: 537.5 + (px - 192.5) * (515 - 537.5) / (641 - 192.5)
cmpx = lambda px: 68.5 / (79.5 + (px - 192.5) * (90 - 79.5) / (641 - 192.5))
H = lambda px, y: (yhub(px) - y) * cmpx(px)
cm = {}
for k, v in d["px"].items():
    if isinstance(v, list): cm[k] = [round(X(v[0]), 1), round(H(v[0], v[1]), 1)]
import math
# 1) koreksi miring: tepi yang horizontal di tank asli (atap hull, tepi atas & bawah sisi turret) terbaca miring di foto.
pairs = [("hull_roof_rear_corner", "hull_roof_front"), ("turret_side_rear_top", "turret_side_front_top"), ("turret_side_rear_bottom", "turret_side_front_bottom")]
slopes = [(cm[b][1] - cm[a][1]) / (cm[b][0] - cm[a][0]) for a, b in pairs]
tilt = sum(slopes) / len(slopes); XREF = cm["turret_base_mid"][0]
for k in cm: cm[k] = [cm[k][0], round(cm[k][1] - tilt * (cm[k][0] - XREF), 1)]
# 2) laras monumen terangkat: kotak dudukan ikut berputar di trunnion (pusat kubah). Kembalikan ke elevasi 0.
tx, th = cm["mantlet_dome_centre"]; ax = cm["barrel_axis_at_cradle"]
elev = math.degrees(math.atan2(ax[1] - th, ax[0] - tx))
def unrot(pt):
    a = -math.radians(elev); dx, dh = pt[0] - tx, pt[1] - th
    return [round(tx + dx * math.cos(a) - dh * math.sin(a), 1), round(th + dx * math.sin(a) + dh * math.cos(a), 1)]
cradle = [unrot(cm[k]) for k in ["cradle_rear_top", "cradle_front_top", "cradle_front_bottom", "cradle_rear_bottom"]]
r = lambda a, b: round(a - b, 1); avg = lambda *v: round(sum(v) / len(v), 1)
p = d["px"]
der = {
    "detilt_slope_cm_per_cm": round(tilt, 4), "detilt_slopes_each": [round(x, 4) for x in slopes], "detilt_xref": XREF,
    "monument_gun_elevation_deg": round(elev, 1),
    "hull_roof_above_hub": avg(cm["hull_roof_rear_corner"][1], cm["hull_roof_mid"][1], cm["hull_roof_front"][1], cm["collar_shadow_bottom_mid"][1]),
    "hull_roof_spread": [cm["hull_roof_rear_corner"][1], cm["hull_roof_mid"][1], cm["hull_roof_front"][1], cm["collar_shadow_bottom_mid"][1]],
    "turret_side_x0": cm["turret_side_rear_bottom"][0], "turret_side_x1": cm["turret_side_front_bottom"][0],
    "turret_top_x0": cm["turret_side_rear_top"][0], "turret_top_x1": cm["turret_side_front_top"][0],
    "turret_rear_inset": r(cm["turret_side_rear_top"][0], cm["turret_side_rear_bottom"][0]),
    "turret_front_inset": r(cm["turret_side_front_bottom"][0], cm["turret_side_front_top"][0]),
    "turret_top_above_hub": avg(cm["turret_side_rear_top"][1], cm["turret_side_front_top"][1]),
    "turret_base_above_hub": avg(cm["turret_side_rear_bottom"][1], cm["turret_side_front_bottom"][1], cm["turret_base_mid"][1]),
    "dome_cx": tx, "dome_ch_above_hub": th,
    "dome_r": round(p["mantlet_dome_radius_px"] * cmpx(p["mantlet_dome_centre"][0]), 1),
    "cradle_elev0": cradle,
    "gun_axis_above_hub": th,
    "barrel_d": round(p["barrel_thickness_px_midlength"] * cmpx(780), 1),
    "hatch_x0": cm["hatch_base_rear"][0], "hatch_x1": cm["hatch_base_front"][0], "hatch_top_x0": cm["hatch_top_rear"][0], "hatch_top_x1": cm["hatch_top_front"][0],
    "hatch_top_above_hub": avg(cm["hatch_top_rear"][1], cm["hatch_top_front"][1]),
    "collar_band": r(cm["collar_shadow_top_mid"][1], cm["collar_shadow_bottom_mid"][1]),
    "fender_rear_above_hub": cm["sponson_rear_bottom"][1],
}
der["turret_base_len"] = r(der["turret_side_x1"], der["turret_side_x0"])
der["turret_centre_x"] = round((der["turret_side_x0"] + der["turret_side_x1"]) / 2, 1)
der["turret_side_height"] = r(der["turret_top_above_hub"], der["turret_base_above_hub"])
der["hatch_d"] = r(der["hatch_x1"], der["hatch_x0"])
der["hatch_h_over_turret_top"] = r(der["hatch_top_above_hub"], der["turret_top_above_hub"])
der["mantlet_front_x"] = max(q[0] for q in cradle)
d["cm"] = cm; d["derived"] = der
json.dump(d, open(P, "w"), indent=1, ensure_ascii=False)
print(json.dumps(der, indent=1))
