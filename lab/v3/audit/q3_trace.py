# lab/v3 audit — telusuran foto kedua Q3 (hampir tegak lurus samping) -> cm. Foto TIDAK di-commit (lisensi belum dicek).
# Jalankan: python3 -I lab/v3/audit/q3_trace.py   -> menulis lab/v3/vehicles/packs/ww2/refs/q3_outline_trace.json
# Pemetaan: roll kamera dari regresi 5 hub roda jalan; skala dari jarak hub sproket->idler = 512 cm (spec, kind F dari P1).
# Tinggi = cm di atas garis hub roda jalan (unit sama dengan *_above_hub). Titik px dipilih manual dari crop bergrid (3x).
import json, math
OUT = "lab/v3/vehicles/packs/ww2/refs/q3_outline_trace.json"
hubs = {"S": (368, 436), "R1": (470, 453), "R2": (587, 446), "R3": (705, 440), "R4": (843, 433), "R5": (968, 427), "I": (1080, 406)}
# garis luar atas, dari belakang (kiri) ke depan; bagian bawah (track) dibangkitkan dari hub + jari-jari spec
outline_px = [
 ("hull_rear_low", (340, 375)), ("hull_rear_plate_mid", (355, 350)), ("hull_rear_upper_corner", (405, 320)),
 ("engine_deck_rear", (510, 293)), ("turret_rear_bottom", (637, 280)), ("turret_rear_mid", (648, 240)),
 ("turret_roof_rear", (660, 200)), ("hatch_base_rear", (710, 199)), ("hatch_top_rear", (719, 173)), ("hatch_top_front", (803, 173)),
 ("hatch_base_front", (812, 198)), ("turret_roof_front", (860, 200)), ("dome_top", (870, 201)), ("cradle_top_rear", (913, 211)),
 ("cradle_top_front", (968, 209)), ("cradle_bot_front", (975, 260)), ("cradle_bot_rear", (912, 262)), ("dome_front", (920, 232)),
 ("dome_bottom", (903, 276)), ("turret_front_bottom", (880, 288)), ("hull_roof_front", (960, 296)), ("hull_front_low", (1010, 330)),
 ("fender_front_tip", (1110, 362)),
]
barrel_px = {"root_axis": (975, 221), "muzzle_axis": (1180, 197), "diam_px": 11}
xs = [hubs[k][0] for k in ["R1", "R2", "R3", "R4", "R5"]]; ys = [hubs[k][1] for k in ["R1", "R2", "R3", "R4", "R5"]]
mx, my = sum(xs) / 5, sum(ys) / 5
sl = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs); th = math.atan(sl)
def rot(p):
    x, y = p[0] - mx, p[1] - my; c, s = math.cos(-th), math.sin(-th); return (x * c - y * s, x * s + y * c)
S, I = rot(hubs["S"]), rot(hubs["I"]); k = 512 / (I[0] - S[0])
def cm(p): r = rot(p); return [round(-265 + (r[0] - S[0]) * k, 1), round(-r[1] * k, 1)]
pts = {n: cm(p) for n, p in outline_px}
hub_cm = {n: cm(p) for n, p in hubs.items()}
# P1T (foto pertama) untuk pembanding
p1 = json.load(open("lab/v3/vehicles/packs/ww2/refs/p1_identity_trace.json"))["derived"]
q = {
 "turret_side_height": round(pts["turret_roof_rear"][1] - pts["turret_rear_bottom"][1], 1),
 "turret_rear_inset": round(pts["turret_roof_rear"][0] - pts["turret_rear_bottom"][0], 1),
 "hatch_hump_over_roof": round((pts["hatch_top_rear"][1] + pts["hatch_top_front"][1]) / 2 - (pts["turret_roof_rear"][1] + pts["turret_roof_front"][1]) / 2, 1),
 "hatch_top_above_hub": round((pts["hatch_top_rear"][1] + pts["hatch_top_front"][1]) / 2, 1),
 "turret_top_above_hub": round((pts["turret_roof_rear"][1] + pts["turret_roof_front"][1]) / 2, 1),
 "hull_roof_front_above_hub": pts["hull_roof_front"][1],
 "turret_roof_len": round(pts["turret_roof_front"][0] - pts["turret_roof_rear"][0], 1),
 "cradle_len": round(pts["cradle_bot_front"][0] - pts["cradle_top_rear"][0], 1),
 "cradle_front_x": pts["cradle_bot_front"][0],
 "gun_elev_deg_apparent": round(math.degrees(math.atan2(cm(barrel_px["muzzle_axis"])[1] - cm(barrel_px["root_axis"])[1], cm(barrel_px["muzzle_axis"])[0] - cm(barrel_px["root_axis"])[0])), 1),
}
p1c = {"turret_side_height": p1["turret_side_height"], "turret_rear_inset": p1["turret_rear_inset"], "hatch_hump_over_roof": p1["hatch_h_over_turret_top"],
 "hatch_top_above_hub": p1["hatch_top_above_hub"], "turret_top_above_hub": p1["turret_top_above_hub"], "hull_roof_front_above_hub": p1["hull_roof_above_hub"],
 "turret_roof_len": round(p1["turret_top_x1"] - p1["turret_top_x0"], 1), "cradle_len": round(p1["cradle_elev0"][2][0] - p1["cradle_elev0"][0][0], 1),
 "cradle_front_x": p1["mantlet_front_x"], "gun_elev_deg_apparent": p1["monument_gun_elevation_deg"]}
cmp = {kk: {"q3": q[kk], "p1t": p1c[kk], "diff_pct": round(100 * (q[kk] - p1c[kk]) / abs(p1c[kk]), 1)} for kk in q}
d = {
 "id": "Q3T", "photo": "File:Berlin-Sowjetisches_Ehrenmal_Tiergarten_Panzer_T-34-76_Denis_Apel.JPG (Wikimedia Commons, 1280x853), Denis Apel, own work, 2008-03-24, CC BY-SA 3.0, atribusi wajib. Foto tidak di-commit; hanya titik ukur.",
 "kind": "F", "picked_by": "manual dari crop bergrid 3x (scratchpad); presisi titik ~±2 px = ±1,5 cm, tepi bulat/bayangan lebih buruk",
 "mapping": {"roll_deg": round(math.degrees(th), 2), "cm_per_px": round(k, 4), "scale_anchor": "hub sproket->idler = 512 cm (spec sprocket_x..idler, F dari P1)", "height_zero": "garis regresi hub R1-R5",
  "svg": {"mx": mx, "my": my, "theta_deg": math.degrees(th), "S_rot_x": S[0], "k": k}},
 "warning": "Bidang sisi turret lebih jauh dari kamera daripada bidang roda; perspektif tidak dikoreksi. Gunakan sebagai pembanding silang P1T, bukan ganti nilai spec kecuali kedua foto sepakat.",
 "px": {n: p for n, p in outline_px}, "barrel_px": barrel_px, "hubs_px": hubs,
 "cm": pts, "barrel_cm": {"root_axis": cm(barrel_px["root_axis"]), "muzzle_axis": cm(barrel_px["muzzle_axis"]), "d": round(barrel_px["diam_px"] * k, 1)},
 "hubs_cm": hub_cm, "cross_check_vs_p1t": cmp,
 # urutan garis luar untuk siluet referensi; turret_front_bottom dibuang (tersembunyi di balik kubah, membuat takik palsu pada overlay)
 "outline_order": [n for n, _ in outline_px if n != "turret_front_bottom"],
}
json.dump(d, open(OUT, "w"), indent=1, ensure_ascii=False); print(json.dumps(cmp, indent=0)); print(hub_cm)

# --- grup mantel dari Q3 (ortogonal) ditambatkan ke sudut depan atap turret P1T ---
# Alasan: P1 oblik memberi elevasi laras semu 7,7°; Q3 ortogonal memberi ~1° -> unrotasi P1 salah, bentuk kotak ikut miring.
# Asumsi (H): selisih bingkai x kedua foto = konstan (geser dx); tinggi Q3 diskalakan ke bingkai P1 lewat rasio puncak palka.
def circ(a, b, c):
    ax, ay = a; bx, by = b; cx, cy = c; d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return ux, uy, math.hypot(ax - ux, ay - uy)
dx = round(p1["turret_top_x1"] - pts["turret_roof_front"][0], 1); sh = round(p1["hatch_top_above_hub"] / q["hatch_top_above_hub"], 4)
A = lambda pt: [round(pt[0] + dx, 1), round(pt[1] * sh, 1)]
ux, uy, ur = circ(pts["dome_top"], pts["dome_front"], pts["dome_bottom"])
bc = d["barrel_cm"]
def unrot(pt):  # kembalikan kotak dudukan ke elevasi 0 di pusat kubah (elevasi semu Q3, jauh lebih kecil dari P1)
    a = -math.radians(q["gun_elev_deg_apparent"]); ddx, ddh = pt[0] - ux, pt[1] - uy
    return [ux + ddx * math.cos(a) - ddh * math.sin(a), uy + ddx * math.sin(a) + ddh * math.cos(a)]
anch = {"dx_cm": dx, "h_scale": sh, "basis": "dx = P1T turret_top_x1 - Q3T turret_roof_front; h_scale = P1T hatch_top / Q3T hatch_top",
 "dome_cx": round(ux + dx, 1), "dome_ch": round(uy * sh, 1), "dome_r": round(ur, 1),
 "cradle": [A(unrot(pts[n])) for n in ["cradle_top_rear", "cradle_top_front", "cradle_bot_front", "cradle_bot_rear"]], "gun_elev_unrotated_deg": q["gun_elev_deg_apparent"],
 "gun_axis_at_dome_centre": round((bc["root_axis"][1] + (ux - bc["root_axis"][0]) * math.tan(math.radians(q["gun_elev_deg_apparent"]))) * sh, 1),
 "mantlet_front_x": round(max(c[0] for c in [A(unrot(pts[n])) for n in ["cradle_top_front", "cradle_bot_front"]]), 1), "barrel_d": bc["d"]}
d["mantlet_q3_anchored_to_p1t"] = anch
json.dump(d, open(OUT, "w"), indent=1, ensure_ascii=False); print(json.dumps(anch))
