# lab/v3 R4 — lembar before/after, uji 48/32 px, ukur ulang siluet varian, dan IoU vs P1/P3 (kalau gambar ref ada di scratchpad).
# python3 lab/v3/r4/review_r4.py [scratchpad]   -> lab/v3/validation/tracks/r4/ (tanpa gambar ref) + <scratch>/r4/ (overlay ref, tidak di-commit)
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = f'{R}/lab/v3/validation/tracks/r4'; os.makedirs(OUT, exist_ok=True)
SCR = sys.argv[1] if len(sys.argv) > 1 else None
M4 = json.load(open(f'{R}/lab/v3/out/tracks_r4/meta_r4.json')); M3 = json.load(open(f'{R}/lab/v3/out/tracks_r3/meta_r3.json'))['tanks']['panzer4']
VB = M4['vb']
ITEMS = [('v2', 'SEBELUM: v2 produksi', f'{R}/lab/v3/out/tracks_r3/panzer4_v2_{{}}.png', M3['vars']['B']['mech']['wheels_x'])] + \
        [('R3Hp_B', 'R3-Hp (rekomendasi R3)', f'{R}/lab/v3/out/tracks_r3/panzer4_R3Hp_B_{{}}.png', M3['vars']['R3Hp_B']['mech']['wheels_x'])] + \
        [(k, v['label'], f'{R}/lab/v3/out/tracks_r4/panzer4_{k}_{{}}.png', v['wheels_x']) for k, v in M4['vars'].items() if k != 'R4_base']
def alpha(path): return np.asarray(Image.open(path))[:, :, 3] > 40
def profile(a, px_per_cm, wx):
    p = abs(wx[0] - wx[-1]) / 7; g = -VB[1] * px_per_cm; out = []
    for x in range(a.shape[1]):
        ys = np.where(a[:, x])[0]
        if len(ys): out.append(((x / px_per_cm + VB[0] - wx[0]) / p, (g - ys[0]) / px_per_cm / p))
    return out, p
def segs(pr, th, minw=0.15):
    pr = sorted(pr, reverse=True); out = []; cur = None
    for u, h in pr + [(-99, 0)]:
        if h > th:
            cur = [u, u, h] if cur is None else [cur[0], u, max(cur[2], h)]
        elif cur is not None:
            if cur[0] - cur[1] >= minw: out.append([round(cur[0], 2), round(cur[1], 2), round(cur[2], 2)])
            cur = None
    return out
res = {}
for k, lab, pat, wx in ITEMS:
    a = alpha(pat.format('L')); k_ = 1100 / VB[2]; pr, p = profile(a, k_, wx)
    t = segs(pr, 4.3); c = segs(pr, 4.85)
    r = {'label': lab, 'p_cm': round(p, 2), 'turret_seg_u': t, 'turret_len_p': round(t[0][0] - t[-1][1], 2) if t else None,
         'cupola_seg_u': c, 'cupola_c_u': round((c[0][0] + c[0][1]) / 2, 2) if c else None, 'top_p': round(max(h for _, h in pr), 2), 'top_cm': round(max(h for _, h in pr) * p, 1)}
    for sz in ['48', '32']:
        b = alpha(pat.format(sz)); W = b.shape[1]; kk = W / VB[2]
        cols = np.where(b.any(0))[0]; top = np.array([np.where(b[:, x])[0][0] if b[:, x].any() else 999 for x in range(W)])
        gy = -VB[1] * kk; hull_row = gy - 3.5 * p * kk  # baris setinggi 3,5 p: di atasnya hanya turret/laras
        tur = [x for x in range(W) if top[x] < hull_row - 0.5 and b[int(hull_row) - 1, x]]
        r[f'px{sz}'] = {'turret_cols_above_3.5p': len(tur), 'height_px': int(b.any(1).sum()), 'width_px': int(len(cols))}
    res[k] = r
REF = {'P3 (H)': {'turret_seg_u': [-1.78, -7.0], 'turret_len_p': 5.22, 'cupola_c_u': -5.12, 'top_p': 5.21}, 'P1 (F2/G)': {'turret_seg_u': [-2.14, -6.86], 'turret_len_p': 4.72, 'cupola_c_u': -5.0, 'top_p': 5.23}}
# IoU siluet penuh vs ref (opsional, butuh gambar ref)
if SCR:
    sys.path.insert(0, os.path.dirname(__file__)); os.environ['GRID'] = '70,-12,7.5,5.8'
    import sil
    sil.S = SCR
    for k in ['P1', 'P3']:
        sil.RF[k]['tank'] = 'panzer4'; rm, valid, _ = sil.ref_mask(k)
        for vid, lab, pat, wx in ITEMS:
            a = alpha(pat.format('L')); k_ = 1100 / VB[2]; pc = abs(wx[0] - wx[-1]) / 7
            sx = np.round((wx[0] + sil.UU * pc - VB[0]) * k_).astype(int); sy = np.round(-VB[1] * k_ - sil.HH * pc * k_).astype(int)
            ok = (sx >= 0) & (sx < a.shape[1]) & (sy >= 0) & (sy < a.shape[0]); am = np.zeros_like(rm); am[ok] = a[sy[ok], sx[ok]]
            res[vid][f'iou_{k}'] = round(float((rm & am & valid).sum() / ((rm | am) & valid).sum()), 3)
            if vid in ('v2', 'R4_ALL'):
                img = np.full(rm.shape + (3,), 255, np.uint8); img[rm & ~am] = (240, 120, 120); img[am & ~rm] = (120, 150, 240); img[rm & am] = (150, 110, 170); img[~valid] = (235, 235, 235)
                Image.fromarray(img).save(f'{SCR}/r4/mask_{k}_{vid}.png')
json.dump({'variants': res, 'ref': REF}, open(f'{OUT}/review_r4.json', 'w'), indent=1)
# lembar before/after (tanpa gambar ref)
L = [(lab, Image.open(pat.format('L'))) for _, lab, pat, _ in ITEMS]
th = 300; sc = th / L[0][1].size[1]; cw = int(L[0][1].size[0] * sc)
sheet = Image.new('RGB', (2 * cw + 30, ((len(L) + 1) // 2) * (th + 26) + 10), 'white'); d = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(L):
    x, y = 10 + (i % 2) * (cw + 10), 10 + (i // 2) * (th + 26)
    im = im.resize((cw, th), Image.LANCZOS); bg = Image.new('RGB', im.size, (238, 234, 226)); bg.paste(im, (0, 0), im); sheet.paste(bg, (x, y + 16)); d.text((x, y + 2), lab.replace('ü', 'ue'), fill=(0, 0, 0))
sheet.save(f'{OUT}/panzer4_beforeafter_r4.png')
# keterbacaan 48/32: ukuran asli + 5x
rows = [(lab, Image.open(pat.format('48')), Image.open(pat.format('32'))) for _, lab, pat, _ in ITEMS]
rh = 5 * rows[0][1].size[1] + 24; sheet = Image.new('RGB', (10 + 48 + 10 + 32 + 20 + 5 * 48 + 10 + 5 * 32 + 10 + 300, len(rows) * rh + 10), (238, 234, 226)); d = ImageDraw.Draw(sheet)
for i, (lab, a, b) in enumerate(rows):
    y = 10 + i * rh; x = 10
    for im in (a, b): sheet.paste(im, (x, y + 16), im); x += im.size[0] + 10
    x += 10
    for im in (a, b):
        z = im.resize((im.size[0] * 5, im.size[1] * 5), Image.NEAREST); sheet.paste(z, (x, y + 16), z); x += z.size[0] + 10
    d.text((10, y), lab.replace('ü', 'ue'), fill=(0, 0, 0))
sheet.save(f'{OUT}/panzer4_readability_r4.png')
for k, r in res.items(): print(k, {kk: r[kk] for kk in r if kk != 'label'})
