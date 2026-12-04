# lab/v3 audit — lembar identitas T-34 vs Sherman + uji multi-resolusi + IoU siluet.
# Jalankan setelah identity.mjs:  python3 -I lab/v3/audit/identity.py [outdir]
# IoU = metrik piksel siluet (dinormalisasi bbox: lebar sama, rata kiri-bawah). BUKAN uji pengenalan manusia.
import json, sys
from PIL import Image, ImageDraw, ImageFont
OUT = (sys.argv[1] if len(sys.argv) > 1 else "lab/v3/out") + "/identity"
M = OUT + "/models"
fr = json.load(open(M + "/_frame.json")); PX, GY = fr["px_per_cm"], fr["ground_y"]
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
FB = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
BG, INK, MUTE, RED, GRN, BLUE = (243, 236, 220), (42, 36, 24), (109, 96, 75), (178, 45, 31), (47, 122, 58), (31, 111, 178)

ROWS = [
 ("ref_q3", "REFERENSI · T-34 obr. 1942, siluet telusuran foto Q3T [F]", "bukan render: garis luar dari foto monumen Berlin (1 tank), amplop track dari hub foto + jari-jari spec; perspektif tidak dikoreksi"),
 ("sherman_v2", "SHERMAN · model produksi v2 (Vehicles2.tsx), bukan referensi sejarah", "kotak putus-putus = amplop M4 dari R9 (en.wikipedia infobox): panjang 584 cm x tinggi 274 cm [S, varian terpendek]"),
 ("t34_v2", "T-34 v2 · aset produksi (tidak diubah)", "src/ww2/v2/Vehicles2.tsx kind=t34"),
 ("v3a_rev1", "v3a rev1 · lab (commit f53a207)", "turret trapesium tinggi, kerah warna badan, mantel baji"),
 ("v3a_rev3", "v3a rev3 · lab (spec a.3)", "turret P1T + grup mantel Q3T, palka membulat, kerah gelap; hull & running gear tidak berubah dari rev1"),
]

def load(n):
    im = Image.open(f"{M}/{n}.png").convert("RGBA"); bb = im.getchannel("A").point(lambda a: 255 if a > 127 else 0).getbbox(); return im, bb

def mask(im, bb):
    return im.getchannel("A").crop(bb).point(lambda a: 255 if a > 127 else 0)

def at_width(m, w):
    h = max(1, round(m.height * w / m.width)); return m.resize((w, h), Image.LANCZOS).point(lambda a: 255 if a >= 128 else 0)

def iou(a, b):
    W = max(a.width, b.width); H = max(a.height, b.height)
    ca = Image.new("L", (W, H)); cb = Image.new("L", (W, H)); ca.paste(a, (0, H - a.height)); cb.paste(b, (0, H - b.height))
    pa, pb = ca.load(), cb.load(); i = u = 0
    for y in range(H):
        for x in range(W):
            A, B = pa[x, y] > 0, pb[x, y] > 0; i += A and B; u += A or B
    return round(i / u, 3) if u else 0.0

models = {n: load(n) for n, *_ in ROWS}
# ---------- 1) lembar perbandingan, skala sama 0,8 px/cm, rata belakang + tanah ----------
S = 0.4  # 2 px/cm -> 0,8 px/cm
LEFT, TOPH, RH = 60, 70, 300
sheet = Image.new("RGB", (1500, TOPH + RH * (len(ROWS) + 1) + 40), BG); d = ImageDraw.Draw(sheet)
d.text((40, 18), "Identitas siluet · samping, skala sama 0,8 px/cm, rata ujung belakang + garis tanah", fill=INK, font=FB(20))
d.text((40, 44), "Kesamaan sejarah TIDAK diklaim dari penilaian visual; tiap baris mencantumkan sumbernya.", fill=MUTE, font=F(14))
crop_top_cm = 300
for i, (n, t1, t2) in enumerate(ROWS):
    im, bb = models[n]; y0 = TOPH + i * RH; gy = y0 + 70 + int(crop_top_cm * PX * S)
    c = im.crop((bb[0], GY - crop_top_cm * PX * 1, bb[2], GY + 2)); c = c.resize((max(1, int(c.width * S)), max(1, int(c.height * S))), Image.LANCZOS)
    d.text((40, y0 + 8), t1, fill=RED if n == "sherman_v2" else (INK if n == "ref_q3" else GRN), font=FB(16)); d.text((40, y0 + 30), t2, fill=MUTE, font=F(13))
    d.line([(LEFT, gy), (1460, gy)], fill=(180, 168, 145)); sheet.paste(c, (LEFT + 160, gy - c.height + 2), c)
    for hcm in (200, 240):
        yy = gy - int(hcm * PX * S); d.line([(LEFT + 120, yy), (LEFT + 160 + 700, yy)], fill=(150, 170, 190)); d.text((LEFT + 862, yy - 7), f"{hcm/100:.1f} m", fill=BLUE, font=F(11))
    L = (bb[2] - bb[0]) / PX; Hh = (GY - bb[1]) / PX
    d.text((1060, y0 + 120), f"bbox: {L:.0f} x {Hh:.0f} cm", fill=INK, font=F(13)); d.text((1060, y0 + 140), f"rasio tinggi/panjang {Hh/L:.3f}", fill=INK, font=F(13))
    if n == "sherman_v2":
        x0 = LEFT + 160; d.rectangle([x0, gy - int(274 * PX * S), x0 + int(584 * PX * S), gy], outline=RED);
# baris overlay kontur
y0 = TOPH + len(ROWS) * RH; gy = y0 + 70 + int(crop_top_cm * PX * S)
d.text((40, y0 + 8), "OVERLAY · referensi Q3T (abu-abu) vs v3a rev3 (hijau) vs Sherman v2 (merah), rata belakang + tanah", fill=INK, font=FB(16))
d.line([(LEFT, gy), (1460, gy)], fill=(180, 168, 145))
for n, col, fill in (("ref_q3", (90, 90, 90), True), ("v3a_rev3", GRN, False), ("sherman_v2", RED, False)):
    im, bb = models[n]; m = mask(im, (bb[0], GY - crop_top_cm * PX, bb[2], GY + 2)); m = m.resize((int(m.width * S), int(m.height * S)), Image.LANCZOS)
    if fill:
        lay = Image.new("RGBA", m.size, (*col, 0)); lay.putalpha(m.point(lambda a: int(a * 0.45))); sheet.paste(lay, (LEFT + 160, gy - m.height + 2), lay)
    else:
        from PIL import ImageFilter
        edge = m.filter(ImageFilter.FIND_EDGES).point(lambda a: 255 if a > 60 else 0); lay = Image.new("RGBA", m.size, (*col, 255)); lay.putalpha(edge)
        sheet.paste(lay, (LEFT + 160, gy - m.height + 2), lay)
sheet.save(OUT + "/v3a_identity_compare.png")

# ---------- 2) multi-resolusi: model penuh (diperkecil) vs glif (natif per ukuran) ----------
WIDTHS = [900, 240, 48]
glyph = {w: load(f"glyph_v3d_{w}") for w in WIDTHS}
rows2 = [(n, t1.split(" · ")[0] + " · " + t1.split(" · ")[1][:38]) for n, t1, _ in ROWS] + [("glyph", "GLIF v3d · produk terpisah, digambar natif per ukuran")]
X1, X2, X3, X3Z = 40, 980, 1260, 1340
mr = Image.new("RGB", (1580, 90 + 420 * len(rows2)), BG); d = ImageDraw.Draw(mr)
d.text((40, 16), "Multi-resolusi · lebar 900 / 240 / 48 px (48 px juga ditampilkan diperbesar 4x, nearest)", fill=INK, font=FB(20))
d.text((40, 44), "Model penuh = render 2 px/cm diperkecil (LANCZOS). Glif = komponen GlyphSide dirender natif pada tiap ukuran.", fill=MUTE, font=F(14))
for c, w in ((X1, 900), (X2, 240), (X3, 48)): d.text((c, 66), f"{w} px", fill=BLUE, font=FB(14))
for i, (n, t) in enumerate(rows2):
    y0 = 90 + i * 420; d.text((40, y0 + 4), t, fill=INK, font=FB(15))
    for c, w in ((X1, 900), (X2, 240), (X3, 48)):
        im, bb = glyph[w] if n == "glyph" else models[n]
        cr = im.crop(bb); r = cr.resize((w, max(1, round(cr.height * w / cr.width))), Image.LANCZOS)
        mr.paste(r, (c, y0 + 400 - r.height), r)
        if w == 48:
            z = r.resize((r.width * 4, r.height * 4), Image.NEAREST); mr.paste(z, (X3Z, y0 + 400 - z.height), z)
mr.save(OUT + "/v3a_multires.png")

# ---------- 3) IoU siluet ----------
res = {"method": "mask alpha>127, crop bbox, skala ke lebar W (LANCZOS, ambang 128), rata kiri-bawah, IoU = |A∩B|/|A∪B|. Metrik piksel, BUKAN pengenalan manusia.",
       "reference": "ref_q3 (Q3T, foto 1 tank monumen, perspektif tak dikoreksi)", "rows": {}}
for w in WIDTHS:
    R = at_width(mask(*models["ref_q3"]), w); Sh = at_width(mask(*models["sherman_v2"]), w)
    for n in ["t34_v2", "v3a_rev1", "v3a_rev3", "sherman_v2", "glyph_v3d"]:
        m = at_width(mask(*(glyph[w] if n == "glyph_v3d" else models[n])), w)
        e = res["rows"].setdefault(n, {})
        e[str(w)] = {"iou_vs_ref": iou(m, R), "iou_vs_sherman": None if n == "sherman_v2" else iou(m, Sh)}
        if e[str(w)]["iou_vs_sherman"] is not None: e[str(w)]["margin"] = round(e[str(w)]["iou_vs_ref"] - e[str(w)]["iou_vs_sherman"], 3)
for n in ["ref_q3", "t34_v2", "v3a_rev1", "v3a_rev3", "sherman_v2"]:
    im, bb = models[n]; res["rows"].setdefault(n, {})["bbox_cm"] = [round((bb[2] - bb[0]) / PX, 1), round((GY - bb[1]) / PX, 1)]
json.dump(res, open(OUT + "/identity_iou.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps(res["rows"], indent=0))
