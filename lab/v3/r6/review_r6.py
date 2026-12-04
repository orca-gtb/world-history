# lab/v3 R6 — review Sherman (hull TM, laras pendek, geser gear); rasio ref tetap dari spec R5: ukur ulang rasio (x panjang hull TM), IoU siluet vs S2/S3 (skala = panjang hull TM, hidung disejajarkan),
# lembar before/after + keterbacaan 48/32. python3 lab/v3/r6/review_r6.py [scratchpad]
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = f'{R}/lab/v3/validation/tracks/r6'; os.makedirs(OUT, exist_ok=True)
SCR = sys.argv[1] if len(sys.argv) > 1 else None
SP = json.load(open(f'{R}/lab/v3/r5/specs/sherman_r5.json')); L = SP['L_cm']
M5 = json.load(open(f'{R}/lab/v3/out/tracks_r6/meta_r6.json'))
ITEMS = [(k, v['label'], v['vb'], f'{R}/lab/v3/out/tracks_r6/sherman_{k}_{{}}.png') for k, v in M5['vars'].items() if k != 'R6_base']
def alpha(p): return np.asarray(Image.open(p))[:, :, 3] > 40
res = {}
for k, lab, vb, pat in ITEMS:
    a = alpha(pat.format('L')); s = 1100 / vb[2]; gy = -vb[1] * s
    def top_at(x):
        c = int(round((x - vb[0]) * s)); ys = np.where(a[:, c])[0]; return round((gy - ys[0]) / s, 1) if len(ys) else None
    rows = np.where(a.any(1))[0]
    cols = np.where(a.any(0))[0]; hullrow = int(round(gy - 150 * s)); hc = np.where(a[hullrow])[0]
    r = {'label': lab, 'len_all_cm': round((cols[-1] - cols[0]) / s, 1), 'len_at_150cm': round((hc[-1] - hc[0]) / s, 1), 'front_x': round(vb[0] + cols[-1] / s, 1), 'top_cm': round((gy - rows[0]) / s, 1), 'roof@60': top_at(60), 'roof@-20_turret': top_at(-20), 'deck@-200': top_at(-200), 'glacis@210': top_at(210)}
    r['ratios_x_L'] = {kk: round(v / L, 3) for kk, v in r.items() if isinstance(v, float)}
    for sz in ['48', '32']:
        b = alpha(pat.format(sz)); r[f'px{sz}'] = {'height_px': int(b.any(1).sum()), 'width_px': int(b.any(0).sum())}
    res[k] = r
if SCR:
    RF = json.load(open(f'{R}/lab/v3/r3/specs/refs_r3.json'))['refs']; RF = RF if isinstance(RF, dict) else {x['id']: x for x in RF}
    from scipy import ndimage
    SC = 1.2; X0, X1, Y1 = -330, 320, 330; W = int((X1 - X0) * SC); H = int(Y1 * SC)
    yy, xx = np.mgrid[0:H, 0:W]; XC = X0 + xx / SC; HC = (H - yy) / SC
    for rk in ['S2', 'S3']:
        px = RF[rk]['px']; hx = px['hub_x']; P = abs((hx[0] + hx[1]) / 2 - (hx[4] + hx[5]) / 2) / 2; ext = SP['ref_extent_P'][rk]
        Lp = ext['nose_u'] - ext['rear_u']; cmpp = L / Lp  # cm per P di gambar ini (dari panjang hull TM)
        im = np.asarray(Image.open(f'{SCR}/refs2/{rk}.jpg').convert('L')).astype(float)
        fg = ndimage.binary_fill_holes(ndimage.binary_closing(np.abs(px['band']['bg'] - im) > 40, iterations=2))
        u = ext['nose_u'] - (294 - XC) / cmpp; sx = np.round(hx[0] - u * P).astype(int); sy = np.round(px['ground_y'] - HC / cmpp * P).astype(int)
        ok = (sx >= 0) & (sx < im.shape[1]) & (sy >= 0) & (sy < im.shape[0]); rm = np.zeros((H, W), bool); rm[ok] = fg[sy[ok], sx[ok]]
        for k, lab, vb, pat in ITEMS:
            a = alpha(pat.format('L')); s = 1100 / vb[2]
            ax = np.round((XC - vb[0]) * s).astype(int); ay = np.round(-vb[1] * s - HC * s).astype(int)
            ok2 = (ax >= 0) & (ax < a.shape[1]) & (ay >= 0) & (ay < a.shape[0]); am = np.zeros((H, W), bool); am[ok2] = a[ay[ok2], ax[ok2]]
            res[k][f'iou_{rk}'] = round(float((rm & am & ok).sum() / ((rm | am) & ok).sum()), 3)
            img = np.full((H, W, 3), 255, np.uint8); img[rm & ~am] = (240, 120, 120); img[am & ~rm] = (120, 150, 240); img[rm & am] = (150, 110, 170); img[~ok] = (235, 235, 235)
            pil = Image.fromarray(img); d = ImageDraw.Draw(pil); d.text((6, 4), f'{rk} (merah, skala = panjang hull TM 563,9 cm) vs {k} (biru). ungu = tumpang tindih', fill=0)
            for hcm in range(0, 301, 50): d.line([0, H - hcm * SC, 8, H - hcm * SC], fill=0); d.text((10, H - hcm * SC - 6), str(hcm), fill=(90, 90, 90))
            os.makedirs(f'{SCR}/r6', exist_ok=True); pil.save(f'{SCR}/r6/mask_{rk}_{k}.png')
json.dump(res, open(f'{OUT}/review_r6.json', 'w'), indent=1)
# before/after (tanpa ref)
Ls = [(lab, Image.open(pat.format('L'))) for _, lab, _, pat in ITEMS]
th = 300; sc = th / Ls[0][1].size[1]; cw = int(Ls[0][1].size[0] * sc)
sheet = Image.new('RGB', (2 * cw + 30, ((len(Ls) + 1) // 2) * (th + 26) + 10), 'white'); d = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(Ls):
    x, y = 10 + (i % 2) * (cw + 10), 10 + (i // 2) * (th + 26)
    im = im.resize((cw, th), Image.LANCZOS); bg = Image.new('RGB', im.size, (238, 234, 226)); bg.paste(im, (0, 0), im); sheet.paste(bg, (x, y + 16)); d.text((x, y + 2), lab, fill=(0, 0, 0))
sheet.save(f'{OUT}/sherman_beforeafter_r6.png')
rows = [(lab, Image.open(pat.format('48')), Image.open(pat.format('32'))) for _, lab, _, pat in ITEMS]
rh = 5 * rows[0][1].size[1] + 24; sheet = Image.new('RGB', (10 + 48 + 10 + 32 + 20 + 5 * 48 + 10 + 5 * 32 + 10 + 260, len(rows) * rh + 10), (238, 234, 226)); d = ImageDraw.Draw(sheet)
for i, (lab, a, b) in enumerate(rows):
    y = 10 + i * rh; x = 10
    for im in (a, b): sheet.paste(im, (x, y + 16), im); x += im.size[0] + 10
    x += 10
    for im in (a, b):
        z = im.resize((im.size[0] * 5, im.size[1] * 5), Image.NEAREST); sheet.paste(z, (x, y + 16), z); x += z.size[0] + 10
    d.text((10, y), lab, fill=(0, 0, 0))
sheet.save(f'{OUT}/sherman_readability_r6.png')
for k, r in res.items(): print(k, {kk: v for kk, v in r.items() if kk != 'label'})
