"""lab/v3 fleet — spec unit Villers-Bocage (Tiger I, Cromwell, Sherman Firefly, Universal Carrier) dalam format fleet.
Beda dengan fleet lain: TIDAK ditelusuri dari foto referensi (Wikimedia diblok dari container, 8 Des 2026). Garis luar disusun
dari ukuran bersumber (kind S/M) + tata letak turunan (D) + asumsi bentuk (H). Status "lab-spec": wajib cek 3-view sebelum publish.
Frame: cm, x dari tengah panjang hull (+ = depan), h ke atas, tanah h = 0. Output: specs_vb/<veh>.json
Pakai: python3 lab/v3/fleet/author_vb.py   (butuh shapely)
"""
import json, math, os
from shapely.geometry import Polygon
from shapely.ops import unary_union

OUT = os.path.join(os.path.dirname(__file__), "specs_vb")
SRC = {
    "WP-T1": "en.wikipedia 'Tiger I' infobox (akses 8 Des 2026), mengutip Jentz & Doyle: hull 6,316 m; dg meriam 8,45 m; tinggi 3,00 m; ground clearance 0,47 m; KwK 36 L/56",
    "WP-CR": "en.wikipedia 'Cromwell tank' infobox (akses 8 Des 2026), mengutip Fletcher 1983: panjang 6,35 m; tinggi 2,49 m; ground clearance 0,41 m; suspensi Christie; QF 75 mm",
    "WP-FF": "en.wikipedia 'Sherman Firefly' infobox (akses 8 Des 2026): hull 5,89 m; dg meriam 7,77 m; tinggi 2,74 m; VVSS; QF 17-pdr",
    "WP-UC": "en.wikipedia 'Universal Carrier' infobox (akses 8 Des 2026): panjang 3,66 m; lebar 2,06 m; tinggi 1,57 m; suspensi Horstmann",
    "LAB-R5": "lab/v3/r5/specs/sherman_r5.json (diukur dari 2 gambar + TM 9-731A): hidung, glacis, atap, dek belakang, turret, sumbu laras",
    "LAB-RG": "lab/v3/tracks/specs/sherman.rg.json G2 (P-NYSMM + TM 9-731A), sabuk diperpanjang ke 83 link M4A4",
}

def q(p0, c, p1, n=6):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*c[0] + t*t*p1[0], (1-t)**2*p0[1] + 2*(1-t)*t*c[1] + t*t*p1[1]) for t in [i/n for i in range(1, n+1)]]

def outline(parts):
    u = unary_union([Polygon(p).buffer(0) for p in parts])
    if u.geom_type != "Polygon":
        raise SystemExit("outline tidak menyatu: " + u.geom_type)
    u = u.simplify(0.25, preserve_topology=True)
    pts = list(u.exterior.coords)[:-1]
    return [[round(x, 1), round(h, 1)] for x, h in pts]

def write(veh, S):
    os.makedirs(OUT, exist_ok=True)
    S = {"veh": veh, "status": "lab-spec", "sources": {k: SRC[k] for k in S.pop("src_ids")}, **S}
    xs = [p[0] for p in S["body"]]; hs = [p[1] for p in S["body"]]
    S["check"] = {"body_x": [min(xs), max(xs)], "body_top_h": max(hs), "L_body_cm": S["L_body_cm"], "H_cm": S["H_cm"],
                  "gun_x1": S["gun"]["x1"] if S.get("gun") else None}
    json.dump(S, open(f"{OUT}/{veh}.json", "w"), indent=1)
    print(veh, "pts", len(S["body"]), "x", S["check"]["body_x"], "top", S["check"]["body_top_h"])

def P(v, kind, src, note=""):
    return {"value": v, "kind": kind, "src": src, **({"note": note} if note else {})}

# ------------------------------------------------------------------ TIGER I Ausf. E (pertengahan produksi, Normandia Jun 1944)
def tiger1():
    L2 = 631.6 / 2; roof = 190; trt = 284; top = 300; gc = 47; ax = 236
    hull = [(-L2, 75), (-L2, 186), (-L2 + 4, roof), (268, roof), (268, 143), (L2, 133), (288, 64), (270, gc), (-268, gc)]
    exhaust = [(-L2 - 3, 150), (-L2 + 11, 150), (-L2 + 11, 230), (-L2 - 3, 230)]
    exh_cap = [(-L2 - 5, 226), (-L2 + 13, 226), (-L2 + 13, 234), (-L2 - 5, 234)]
    mudguard = [(240, 112), (L2 + 14, 110), (L2 + 14, 117), (240, 121)]
    turret = [(-116, roof - 1), (-124, 226), (-121, 266), (-110, 279), (-96, trt), (128, trt), (141, 278), (144, roof - 1)]
    bin_ = [(-176, 208), (-118, 206), (-116, 268), (-172, 266)]
    cupola = [(-102, trt - 1), (-98, top), (-40, top), (-36, trt - 1)]
    mantlet = [(140, 200), (176, 198), (188, 210), (190, 262), (178, 274), (140, 276)]
    body = outline([hull, exhaust, exh_cap, mudguard, turret, bin_, cupola, mantlet])
    T, r, sp = 9, 40, 50
    st = [180 - i * sp for i in range(8)]
    wheels = [{"x": x, "h": T + r, "r": r} for i, x in enumerate(st) if i % 2 == 1] + [{"x": x, "h": T + r, "r": r} for i, x in enumerate(st) if i % 2 == 0]
    gear = {"kind": "track", "g": {"wheels": wheels, "drive": {"x": 268, "h": 80, "r": 38, "end": "front"}, "idler": {"x": -262, "h": 62, "r": 34},
            "rollers": [], "T": T, "pitch": 13, "sagPerSpan": 0.02, "sagMax": 3},
            "st": {"wheel": "t34", "drive": "teeth", "idlerSpokes": 8, "idlerKind": "spoked", "bogies": [], "grousers": "cleat"}, "front_wheel": None}
    detail = [
        {"k": "line", "pts": [[-300, 118], [262, 118]], "w": 2.2},                       # tepi bawah superstruktur (spatbor)
        {"k": "line", "pts": [[-110, roof + 3], [138, roof + 3]], "w": 2.5},               # celah ring turret
        {"k": "fill", "pts": [[258, 160], [267, 160], [267, 171], [258, 171]]},            # visor pengemudi
        {"k": "fill", "pts": [[86, 218], [100, 218], [100, 266], [86, 266]], "o": 0.7},     # rantai cadangan sisi turret
        {"k": "fill", "pts": [[104, 218], [118, 218], [118, 266], [104, 266]], "o": 0.7},
        {"k": "fill", "pts": [[122, 218], [136, 218], [136, 266], [122, 266]], "o": 0.7},
        {"k": "line", "pts": [[-176, 238], [-118, 237]], "w": 1.6},                         # tutup kotak
        {"k": "line", "pts": [[-98, top - 6], [-40, top - 6]], "w": 1.5},                   # celah periskop kupola
        {"k": "line", "pts": [[-250, 150], [-60, 150]], "w": 1.4, "o": 0.6},                # alat di sisi hull
        {"k": "fill", "pts": [[140, 214], [190, 214], [190, 220], [140, 221]], "o": 0.5},    # bayangan bawah mantel
    ]
    write("tiger1", {"src_ids": ["WP-T1"], "fx": {"exhaust": {"x": -309, "h": 236, "dx": 0, "dh": 1}, "antenna": {"x": -268, "h": 190, "len": 200}}, "side": "de", "mark": "auto", "zimmerit": True, "L_body_cm": 631.6, "H_cm": top, "body": body, "detail": detail,
        "gun": {"x0": 188, "x1": round(845 - L2, 1), "h": ax, "d": 18, "d_end": 33, "brake_len": 47, "collar": None, "recoil_cm": 58},
        "gear": gear,
        "prov": {"hull_length": P(631.6, "S", "WP-T1"), "overall_length_gun_fwd": P(845, "S", "WP-T1"), "height": P(300, "S", "WP-T1", "puncak kupola"),
                 "ground_clearance": P(47, "S", "WP-T1"), "muzzle_x": P(round(845 - L2, 1), "D", "WP-T1", "845 - hull/2, laras lurus ke depan"),
                 "road_wheel_r": P(40, "H", "-", "roda 800 mm: angka umum, belum dicek ke sumber"), "stations": P(8, "H", "-", "8 stasiun berselang-seling: pengetahuan umum, belum dicek ke sumber"),
                 "station_pitch": P(sp, "H", "-", "jarak stasiun; tiger2 lab (terukur) 56 cm"), "hull_roof_h": P(roof, "H", "-"), "turret_roof_h": P(trt, "H", "-"),
                 "gun_axis_h": P(ax, "H", "-"), "turret_x": P([-124, 144], "H", "-"), "front_plates": P("tegak + glacis pendek + hidung miring", "H", "-")}})

# ------------------------------------------------------------------ CROMWELL IV (75 mm)
def cromwell():
    L2 = 635 / 2; roof = 182; trt = 240; top = 249; gc = 41; ax = 212
    hull = [(-L2, 70), (-L2, 178), (-L2 + 4, roof), (300, roof), (308, 177), (310, 124), (292, 64), (270, gc), (-282, gc)]
    cowl = [(-L2 - 13, 120), (-L2 + 1, 118), (-L2 + 1, 174), (-L2 - 13, 166)]
    guard_f = [(262, 104), (L2 + 10, 100), (L2 + 10, 108), (262, 112)]
    bins = [(-262, 108), (-170, 108), (-170, 150), (-262, 150)]
    turret = [(-46, roof - 1), (-49, 233), (-43, trt), (160, trt), (168, 234), (171, roof - 1)]
    cupola = [(-18, trt - 1), (-15, top), (28, top), (31, trt - 1)]
    mantlet = [(168, 194), (182, 194), (182, 230), (168, 232)]
    body = outline([hull, cowl, guard_f, bins, turret, cupola, mantlet])
    T, r = 8, 41
    wheels = [{"x": x, "h": T + r, "r": r} for x in (-200, -100, 0, 100, 200)]
    gear = {"kind": "track", "g": {"wheels": wheels, "drive": {"x": -280, "h": 74, "r": 35, "end": "rear"}, "idler": {"x": 278, "h": 66, "r": 33},
            "rollers": [], "T": T, "pitch": 11.5, "sagPerSpan": 0.025, "sagMax": 4},
            "st": {"wheel": "t34", "drive": "teeth", "idlerSpokes": 6, "idlerKind": "disc", "bogies": [], "grousers": "cleat"}, "front_wheel": None}
    detail = [
        {"k": "line", "pts": [[-310, 112], [262, 112]], "w": 2.2},
        {"k": "line", "pts": [[-40, roof + 3], [165, roof + 3]], "w": 2.4},
        {"k": "line", "pts": [[-216, 108], [-216, 150]], "w": 1.6},                        # pemisah dua kotak simpan
        {"k": "line", "pts": [[-262, 140], [-170, 140]], "w": 1.2, "o": 0.6},
        {"k": "fill", "pts": [[296, 160], [306, 160], [306, 170], [296, 170]]},            # visor pengemudi
        {"k": "line", "pts": [[-300, roof - 4], [-140, roof - 4]], "w": 1.2, "o": 0.6},    # kisi dek mesin
        {"k": "line", "pts": [[20, trt - 2], [160, trt - 2]], "w": 1.2, "o": 0.5},
        {"k": "line", "pts": [[-30, 205], [150, 205]], "w": 1.4, "o": 0.55},               # baut pelat appliqué turret
    ]
    write("cromwell", {"src_ids": ["WP-CR"], "fx": {"exhaust": {"x": -331, "h": 150, "dx": -1, "dh": 0.3}, "antenna": {"x": -36, "h": 240, "len": 230}}, "side": "uk", "mark": "allied_star", "zimmerit": False, "L_body_cm": 635, "H_cm": top, "body": body, "detail": detail,
        "gun": {"x0": 180, "x1": 370, "h": ax, "d": 11, "d_end": 11, "brake_len": 0, "collar": {"x0": 352, "x1": 370, "d": 15}, "recoil_cm": 30},
        "gear": gear,
        "prov": {"length": P(635, "S", "WP-CR"), "height": P(249, "S", "WP-CR"), "ground_clearance": P(41, "S", "WP-CR"), "road_wheels": P(5, "S", "WP-CR", "Christie 5 roda/sisi, tanpa roller balik"),
                 "road_wheel_r": P(41, "H", "-"), "wheel_pitch": P(100, "H", "-"), "muzzle_x": P(370, "H", "-", "overhang 53 cm di depan hull; panjang total dg meriam belum ditemukan"),
                 "hull_roof_h": P(roof, "H", "-"), "turret_x": P([-49, 171], "H", "-"), "gun_axis_h": P(ax, "H", "-")}})

# ------------------------------------------------------------------ SHERMAN FIREFLY VC (hull M4A4)
def firefly():
    L2 = 589 / 2; dx = L2 - 294       # hidung R5 di 294 -> 294,5
    R = json.load(open(os.path.join(os.path.dirname(__file__), "../r5/specs/sherman_r5.json")))["cm"]
    roof = -R["roof_y"]; rt = -R["rear_top_y"]; rfx = R["roof_front_x"] + dx; gx, gy = R["glacis_low"][0] + dx, -R["glacis_low"][1]; nt = -R["nose_top_y"]
    dss = R["deck_slope_start_x"] - 25; xr = -L2  # dek mesin M4A4 25 cm lebih panjang (589 vs 563,9)
    hull = [(xr + 4, 56), (xr, 120), (xr, rt), (xr + 8, rt + 1.5), (dss, roof), (rfx, roof), (gx, gy), (280 + dx, nt + 2), (294 + dx, nt - 12), (294 + dx, 70), (290 + dx, 56)]
    sh = 41.4
    tur = [(-96, 148 + sh), (-100, 176 + sh)] + q((-100, 176 + sh), (-110, 196 + sh), (-86, 210 + sh)) + q((-86, 210 + sh), (-62, 228 + sh), (-10, 230 + sh)) \
          + q((-10, 230 + sh), (38, 232 + sh), (70, 222 + sh)) + q((70, 222 + sh), (96, 210 + sh), (100, 196 + sh)) + [(100, 150 + sh)]
    bustle = [(-152, 200), (-94, 198), (-92, 246), (-150, 244)]
    hatch = [(-44, 270), (-40, 278), (4, 278), (8, 270)]
    mantlet = [(98, 205), (122, 203), (127, 214), (127, 240), (122, 248), (98, 250)]
    body = outline([hull, tur, bustle, hatch, mantlet])
    ax = -R["gun_axis_y"]
    write("firefly", {"src_ids": ["WP-FF", "LAB-R5", "LAB-RG"], "fx": {"exhaust": {"x": -297, "h": 110, "dx": -1, "dh": -0.2}, "antenna": {"x": -142, "h": 246, "len": 230}}, "side": "uk", "mark": "allied_star", "zimmerit": False, "L_body_cm": 589, "H_cm": 274, "body": body,
        "detail": [
            {"k": "line", "pts": [[rfx, roof], [gx, gy]], "w": 1.6, "o": 0.5, "c": "hi"},
            {"k": "line", "pts": [[xr + 8, 150], [gx + 10, 150]], "w": 1.6, "o": 0.45},
            {"k": "fill", "pts": [[xr + 8, rt - 6], [dss, roof - 6], [dss, roof - 12], [xr + 8, rt - 12]], "o": 0.6},
            {"k": "line", "pts": [[-150, 222], [-94, 221]], "w": 1.4, "o": 0.6},
        ],
        "gun": {"x0": 124, "x1": round(777 - L2, 1), "h": round(ax, 1), "d": 12, "d_end": 22, "brake_len": 28, "collar": {"x0": 127, "x1": 178, "d": 19}, "recoil_cm": 40},
        "gear": "SHERMAN_G2_83",
        "prov": {"hull_length": P(589, "S", "WP-FF", "hull M4A4"), "overall_length": P(777, "S", "WP-FF"), "height": P(274, "S", "WP-FF"),
                 "front_rear_profile": P("R5", "D", "LAB-R5", "titik R5 (M4/M4A1) digeser ke hidung 294,5; dek mesin +25 cm"),
                 "turret": P("R6 smoothTurret + shift", "D", "LAB-R5"), "bustle": P([-152, -92], "H", "-", "kotak radio belakang turret khas Firefly"),
                 "gun_axis_h": P(round(ax, 1), "D", "LAB-R5"), "muzzle_x": P(round(777 - L2, 1), "D", "WP-FF"), "gear": P("G2 83 link", "D", "LAB-RG")}})

# ------------------------------------------------------------------ UNIVERSAL CARRIER (Mk I/II)
def carrier():
    L2 = 366 / 2; top = 157
    hull = [(-L2, 30), (-L2, 104), (-L2 + 6, 110), (96, 110), (104, 112), (112, 140), (160, 140), (170, 112), (L2, 92), (L2, 70), (170, 40), (140, 26), (-150, 26)]
    shield = [(118, 140), (124, 150), (150, 150), (156, 140)]       # pelat depan kompartemen pengemudi/penembak
    mudguard = [(-L2 - 4, 98), (L2 + 4, 98), (L2 + 4, 104), (-L2 - 4, 104)]
    body = outline([hull, shield, mudguard])
    T, r = 5, 24
    wheels = [{"x": x, "h": T + r, "r": r} for x in (-96, 52, 108)]
    gear = {"kind": "track", "g": {"wheels": wheels, "drive": {"x": -150, "h": 46, "r": 23, "end": "rear"}, "idler": {"x": 158, "h": 42, "r": 22},
            "rollers": [{"x": -30, "h": 62, "r": 5}, {"x": 80, "h": 62, "r": 5}], "T": T, "pitch": 9, "sagPerSpan": 0.03, "sagMax": 3},
            "st": {"wheel": "sherman", "drive": "teeth", "idlerSpokes": 6, "idlerKind": "disc", "bogies": [{"kind": "pz4_leaf", "x0": 40, "x1": 120, "top": 52}], "grousers": "plain"}, "front_wheel": None}
    write("carrier", {"src_ids": ["WP-UC"], "fx": {"exhaust": {"x": -186, "h": 62, "dx": -1, "dh": 0.1}, "antenna": {"x": -150, "h": 110, "len": 180}}, "side": "uk", "mark": "allied_star", "zimmerit": False, "L_body_cm": 366, "H_cm": top, "body": body,
        "detail": [{"k": "line", "pts": [[-176, 92], [176, 92]], "w": 1.4, "o": 0.6}, {"k": "fill", "pts": [[126, 128], [150, 128], [150, 134], [126, 134]]}],
        "gun": {"x0": 150, "x1": 214, "h": 146, "d": 4, "d_end": 6, "brake_len": 8, "collar": None, "recoil_cm": 0},
        "gear": gear,
        "prov": {"length": P(366, "S", "WP-UC"), "height": P(157, "S", "WP-UC", "termasuk kepala kru/senapan; lambung ±150 H"), "layout": P("Horstmann: bogie 2 roda depan + 1 roda belakang", "H", "-"),
                 "bren": P("senapan Bren di pelat depan", "H", "-")}})

if __name__ == "__main__":
    tiger1(); cromwell(); firefly(); carrier()
