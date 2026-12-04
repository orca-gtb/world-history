# lab/v3 STAGING REVIEW — analisis read-only siluet Panzer IV v2 vs T-34 a.3 (glif) vs Sherman v2.
# Jalankan setelah pz4_audit.mjs:  python3 -I lab/v3/audit/pz4_audit.py
# Perlakuan siluet IDENTIK dgn quiz_v2_sheets.py: crop alpha>20, lebar bbox = ukuran soal, alpha LANCZOS, satu warna.
import json
from PIL import Image, ImageDraw, ImageFont
O = "lab/v3/out/pz4_audit"; V = "lab/v3/validation/staging_review"
F = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
FB = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
BG, INK, MUTE, MONO = (243, 236, 220), (42, 36, 24), (109, 96, 75), (44, 49, 34)
K = ["t34", "sherman", "panzer4"]; NAME = {"t34": "T-34 a.3 (glif v3d)", "sherman": "Sherman v2", "panzer4": "Panzer IV v2"}
# px per cm sumber: v2 Vehicle px=1.6; glif T-34 sizePx 1200 = overall_length 662 cm (spec a.3)
PXCM = {"t34": 1200 / 662, "sherman": 1.6, "panzer4": 1.6}
def crop(im): return im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
src = {k: crop(Image.open(f"{O}/src_{k}.png").convert("RGBA")) for k in K}
def tile(k, w):
    m = src[k]; h = max(1, round(m.height * w / m.width)); a = m.getchannel("A").resize((w, h), Image.LANCZOS)
    t = Image.new("RGBA", (w, h), MONO + (255,)); t.putalpha(a); return t
def binm(im, th=128): return im.getchannel("A").point(lambda a: 255 if a >= th else 0)
def top_profile(m):  # tinggi tepi atas per kolom (dari bawah), 0 bila kosong
    px = m.load(); out = []
    for x in range(m.width):
        h = 0
        for y in range(m.height):
            if px[x, y]: h = m.height - y; break
        out.append(h)
    return out
def iou(a, b):
    W, H = max(a.width, b.width), max(a.height, b.height)
    ca, cb = Image.new("L", (W, H)), Image.new("L", (W, H)); ca.paste(a, (0, H - a.height)); cb.paste(b, (0, H - b.height))
    pa, pb = ca.load(), cb.load(); i = u = 0
    for y in range(H):
        for x in range(W):
            A, B = pa[x, y] > 0, pb[x, y] > 0; i += A and B; u += A or B
    return round(i / u, 3)
res = {"method": "siluet identik dgn kuis v2 (quiz_v2_sheets.id_tile); metrik dari mask alpha>=128 kecuali disebut lain", "models": {}, "iou_equal_width": {}}
for k in K:
    m = src[k]; L, H = m.width / PXCM[k], m.height / PXCM[k]; bm = binm(m); prof = top_profile(bm)
    peak = max(prof); pk = [i for i, v in enumerate(prof) if v == peak]
    e = {"bbox_cm": [round(L, 1), round(H, 1)], "ratio_h_l": round(H / L, 3), "peak_x_frac": round(sum(pk) / len(pk) / m.width, 3)}
    for w in (48, 32):
        t = tile(k, w); a = t.getchannel("A"); full = sum(1 for v in a.getdata() if v >= 128); part = sum(1 for v in a.getdata() if 20 < v < 128)
        e[f"@{w}"] = {"tile_px": [t.width, t.height], "px_per_m": round(w / L * 100, 2), "solid_px": full, "partial_px": part, "partial_share": round(part / max(1, full + part), 3)}
    res["models"][k] = e
for w in (48, 32):
    T = {k: binm(tile(k, w)) for k in K}
    res["iou_equal_width"][str(w)] = {f"{a}~{b}": iou(T[a], T[b]) for a, b in (("t34", "panzer4"), ("t34", "sherman"), ("sherman", "panzer4"))}
# geometri Panzer IV v2 dari kode (cm, dibaca dari src/ww2/v2/Vehicles2.tsx, BUKAN diukur dari render)
res["panzer4_code_cm"] = {"hull_x": [-294, 294], "hull_length": 588, "muzzle_x": 424, "overall_length": 718, "gun_overhang": 130,
  "turret_roof_h": 230, "cupola_top_h": 250, "periscope_T_top_h": 266, "superstructure_top_h": 164, "road_wheels": 8, "road_wheel_d": 48,
  "return_rollers": 4, "sprocket": "depan (x=262, r=29)", "idler": "belakang (x=-268, r=24)", "schurzen_hull_plates": "8 slot, 1 sengaja hilang (i=3), tinggi 58-152",
  "turret_schurzen": "4 pelat di sisi turret", "muzzle_brake": "kotak 46x24 + 3 garis sekat", "VEH_INFO_lenCm": 700}
json.dump(res, open(V + "/pz4_v2_metrics.json", "w"), indent=1, ensure_ascii=False)
# lembar visual
Z = 6; rows = len(K); W = 1500; RH = 330
sh = Image.new("RGB", (W, 90 + rows * RH), BG); d = ImageDraw.Draw(sh)
d.text((30, 16), "Audit Panzer IV v2 (read-only) · siluet kuis v2 vs warna · 48 px dan 32 px (juga diperbesar 6x, nearest)", fill=INK, font=FB(19))
d.text((30, 46), "Siluet diproses identik dengan lembar kuis v2. Tidak ada aset yang diubah.", fill=MUTE, font=F(14))
col = Image.open(f"{O}/color_panzer4.png").convert("RGBA"); col = crop(col) if col.getchannel("A").getbbox() else col
for i, k in enumerate(K):
    y0 = 90 + i * RH; d.text((30, y0), NAME[k], fill=INK, font=FB(16))
    big = tile(k, 520); bg = Image.new("RGB", big.size, BG); bg.paste(big, (0, 0), big); sh.paste(bg, (30, y0 + 30 + (230 - big.height)))
    x = 600
    for w in (48, 32):
        t = tile(k, w); bt = Image.new("RGB", t.size, BG); bt.paste(t, (0, 0), t)
        sh.paste(bt, (x, y0 + 250 - t.height)); z = bt.resize((t.width * Z, t.height * Z), Image.NEAREST); sh.paste(z, (x + 60, y0 + 250 - z.height))
        d.text((x, y0 + 262), f"{w} px", fill=MUTE, font=F(13)); x += 60 + t.width * Z + 50
    m = res["models"][k]; d.text((30, y0 + 270), f"bbox {m['bbox_cm'][0]:.0f} x {m['bbox_cm'][1]:.0f} cm · tinggi/panjang {m['ratio_h_l']} · puncak x {m['peak_x_frac']}", fill=MUTE, font=F(13))
sh.save(V + "/pz4_v2_silhouettes.png")
cw = Image.new("RGB", (col.width + 40, col.height + 40), BG); cw.paste(col, (20, 20), col); cw.save(V + "/pz4_v2_color.png")
print(json.dumps({k: {kk: vv for kk, vv in v.items()} for k, v in res["models"].items()}, ensure_ascii=False)); print(json.dumps(res["iou_equal_width"]))
