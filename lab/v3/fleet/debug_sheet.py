# lab/v3 fleet — lembar debug (scratch saja, tidak di-commit): konsensus (abu-abu), garis tepi tiap ref (warna), roda Hough, grid 50 cm.
# python3 lab/v3/fleet/debug_sheet.py SCR [vehicle ...]
import json, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); SCR = sys.argv[1]; ONLY = sys.argv[2:]
COL = [(230, 60, 60), (40, 150, 40), (40, 80, 230), (200, 140, 0), (160, 40, 160), (0, 160, 160)]
tiles = []
for f in sorted(os.listdir(f'{HERE}/specs')):
    if not f.endswith('.measure.json'):
        continue
    M = json.load(open(f'{HERE}/specs/{f}')); v = M['veh']
    if ONLY and v not in ONLY:
        continue
    Z = np.load(f'{SCR}/fleet/norm/{v}.npz'); cons = Z['cons']; X0 = M['grid']['X0']; HM = M['grid']['HMAX']
    Hh, Ww = cons.shape
    img = np.full((Hh, Ww, 3), 255, np.uint8); img[cons] = (200, 200, 200)
    for x in range(0, Ww, 50):
        img[:, x] = np.minimum(img[:, x], 235) if (x + X0) % 100 else np.minimum(img[:, x], 205)
    for hh in range(0, Hh, 50):
        img[Hh - 1 - hh] = np.minimum(img[Hh - 1 - hh], 205)
    for i in range(M['n_refs']):
        r = Z[f'ref{i}']; e = r ^ ndi.binary_erosion(r); img[e] = COL[i % 6]
    for i, r in enumerate(M['refs']):
        for (x, h, rad) in r.get('wheels_hough', []):
            cv2.circle(img, (int(x - X0), int(HM - h)), int(rad), COL[i % 6], 1)
    if M['gun']:
        g = M['gun']; cv2.line(img, (int(200 - X0), int(HM - g['axis_h'])), (int(g['muzzle_x'] - X0), int(HM - g['axis_h'])), (0, 0, 0), 1)
    img = img[60:, 20:1220]
    s = 0.55; img = cv2.resize(img, (int(img.shape[1] * s), int(img.shape[0] * s)), interpolation=cv2.INTER_AREA)
    t = np.full((img.shape[0] + 18, img.shape[1], 3), 255, np.uint8); t[18:] = img
    txt = f"{v} n={M['n_refs']} L={M['L_body_cm']} Hw={M['H_wide_med_cm']} loo={M['iou_loo_mean']}"
    cv2.putText(t, txt, (4, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 0), 1); tiles.append(t[:, :, ::-1])
for i in range(0, len(tiles), 6):
    grp = tiles[i:i + 6]
    while len(grp) % 2:
        grp.append(np.full_like(tiles[0], 255))
    rows = [np.hstack(grp[j:j + 2]) for j in range(0, len(grp), 2)]
    cv2.imwrite(f'{SCR}/fleet/debug_cons_{"_".join(ONLY) or "all"}_{i // 6}.png', np.vstack(rows))
print(len(tiles))
