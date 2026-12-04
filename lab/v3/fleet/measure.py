# lab/v3 fleet — tahap B: ukur tiap referensi, skala ke cm (dims.json), konsensus siluet, uji leave-one-out, deteksi roda.
# python3 lab/v3/fleet/measure.py SCR [vehicle ...]
# Frame keluaran: cm, x maju (depan = +x), h ke atas, tanah h = 0, pusat badan (tanpa laras) di x = 0.
# Keluaran: SCR/fleet/norm/<veh>.npz (mask cm per ref, scratch) dan lab/v3/fleet/specs/<veh>.measure.json (angka saja, boleh di-commit).
import json, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SCR = sys.argv[1]; ONLY = sys.argv[2:]
DIMS = json.load(open(f'{HERE}/dims.json'))
META = json.load(open(f'{SCR}/fleet/masks/meta.json'))
OUT = f'{SCR}/fleet/norm'; os.makedirs(OUT, exist_ok=True)
X0, X1, HMAX = -500, 750, 420          # grid cm


def val(v):
    return (v[0] + v[1]) / 2 if isinstance(v, list) else v


def analyse(mask):
    """Pisahkan laras (kolom 'hanya laras' di depan) dan benda tipis (antena, MG) dari badan. Satuan px gambar."""
    H, W = mask.shape
    rows = np.where(mask.any(1))[0]; ground = rows.max(); top = rows.min(); Hpx = ground - top
    col_any = mask.any(0)
    # kolom hanya-laras: semua piksel di atas 0,42 H dan tebal < 0,25 H, dihitung dari depan (kanan)
    gun_cols = np.zeros(W, bool); xr = np.where(col_any)[0].max()
    x = xr
    while x > 0:
        ys = np.where(mask[:, x])[0]
        if len(ys) == 0:
            x -= 1; continue
        if (ground - ys.max()) > 0.42 * Hpx and (ys.max() - ys.min()) < 0.25 * Hpx:
            gun_cols[x] = True; x -= 1
        else:
            break
    body_right = x
    body = mask.copy(); body[:, body_right + 1:] = False
    # benda tipis panjang (antena, MG, pegangan) dibuang dari badan
    k = max(2, int(round(0.03 * Hpx)))
    op = ndi.binary_opening(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1)).astype(bool))
    thin = body & ~op
    lab, n = ndi.label(thin, np.ones((3, 3)))
    cand = None                                                   # laras pendek yang tidak menjorok melewati hidung: komponen tipis mendatar di depan-atas
    xs0 = np.where(body.any(0))[0]; cx0 = (xs0.min() + xs0.max()) / 2
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        bh, bw = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(bh, bw) > 3 * k:
            body[lab == i] = False
            cy = (sl[0].start + sl[0].stop) / 2
            if bw > 3 * bh and sl[1].start > cx0 and (ground - cy) > 0.45 * Hpx and (cand is None or bw > cand[1]):
                cand = (sl, bw, bh, cy)
    lab, n = ndi.label(body)
    if n > 1:
        body = lab == (1 + np.argmax(ndi.sum(body, lab, range(1, n + 1))))
    body = ndi.binary_fill_holes(body)
    xs = np.where(body.any(0))[0]; brow = np.where(body.any(1))[0]
    gun = mask & ~body; gun[:, :body_right + 1] = False
    g = None
    gx = np.where(gun.any(0))[0]
    if len(gx) > 3:
        th, cy = [], []
        for c in gx:
            ys = np.where(gun[:, c])[0]; th.append(ys.max() - ys.min() + 1); cy.append((ys.max() + ys.min()) / 2)
        th, cy = np.array(th), np.array(cy); n10 = max(2, len(gx) // 8)
        g = {'x_muzzle': int(gx.max()), 'x_start': int(gx.min()), 'th_med': float(np.median(th[:-n10]) if len(th) > n10 else np.median(th)),
             'axis_y': float(np.median(cy)), 'th_end': float(np.median(th[-n10:])), 'n_end': int(n10),
             'brake_len': int(np.sum(th[-3 * n10:] > 1.35 * np.median(th)))}
    if g is None and cand is not None:
        sl, bw, bh, cy = cand
        g = {'x_muzzle': int(sl[1].stop - 1), 'x_start': int(sl[1].start), 'th_med': float(bh), 'axis_y': float(cy), 'th_end': float(bh), 'n_end': 1, 'brake_len': 0, 'short': True}
    wide = np.where(body.sum(1) >= 0.06 * (xs.max() - xs.min()))[0]          # baris cukup lebar: abaikan MG, periskop, kepala figur
    return {'ground': int(ground), 'Hpx': int(ground - brow.min()), 'Hw': int(ground - wide.min()), 'top_raw': int(top), 'xl': int(xs.min()), 'xr': int(xs.max()), 'gun': g}, body, gun


def to_grid(m, a, s):
    """mask px -> grid cm (nearest). a = hasil analyse, s = cm per px."""
    cx = (a['xl'] + a['xr']) / 2
    xs = np.arange(X0, X1); hs = np.arange(HMAX, 0, -1) - 0.5
    px = np.round(cx + xs / s).astype(int); py = np.round(a['ground'] - hs / s).astype(int)
    PX, PY = np.meshgrid(px, py)
    ok = (PX >= 0) & (PX < m.shape[1]) & (PY >= 0) & (PY < m.shape[0])
    g = np.zeros(PX.shape, bool); g[ok] = m[PY[ok], PX[ok]]
    return g


def iou(a, b):
    return float((a & b).sum() / max(1, (a | b).sum()))


def wheels(img, a, s):
    """Hough lingkaran di pita bawah gambar ref (px), dikembalikan dalam cm."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY); g = cv2.GaussianBlur(g, (3, 3), 0)
    Hp = a['Hpx']; y0 = int(a['ground'] - 0.62 * Hp)
    band = g[max(0, y0):a['ground'] + 3]
    res = []
    c = cv2.HoughCircles(band, cv2.HOUGH_GRADIENT, dp=1.2, minDist=max(4, 0.07 * Hp), param1=90, param2=16, minRadius=int(0.06 * Hp), maxRadius=int(0.3 * Hp))
    cx0 = (a['xl'] + a['xr']) / 2
    if c is not None:
        for x, y, r in c[0]:
            yy = y + max(0, y0)
            res.append([round(float((x - cx0) * s), 1), round(float((a["ground"] - yy) * s), 1), round(float(r * s), 1)])
    return res


def main():
    report = {}
    for veh, D in DIMS.items():
        if veh.startswith('_') or (ONLY and veh not in ONLY):
            continue
        keys = [k for k, m in META.items() if m['veh'] == veh]
        # 1) skala per ref dari anchor; 2) panjang badan kendaraan = median antar ref; 3) semua ref diskalakan ke panjang itu
        A = []
        for k in keys:
            mk = np.load(f'{SCR}/fleet/masks/{k}.npy')
            a, body, gun = analyse(mk); A.append((k, a, body, gun))
        Ls = []
        for k, a, body, gun in A:
            Lb = a['xr'] - a['xl']
            if D['anchor'] == 'L_hull': Ls.append(val(D['L_hull']))
            elif D['anchor'] == 'L_over' and a['gun'] and not a['gun'].get('short') and 'gun' in META[k]['use']: Ls.append(val(D['L_over']) * Lb / (a['gun']['x_muzzle'] - a['xl']))
            elif D['anchor'] == 'H': Ls.append(val(D['H']) * Lb / a['Hw'])
        Lv = float(np.median(Ls))
        refs, grids, guns = [], [], []
        for k, a, body, gun in A:
            Lb = a['xr'] - a['xl']; s = Lv / Lb
            r = {'key': k, 's_cm_per_px': round(s, 4), 'L_anchor_est': round(Ls[len(refs)], 1) if len(Ls) == len(A) else None,
                 'H_top_cm': round(a['Hpx'] * s, 1), 'H_wide_cm': round(a['Hw'] * s, 1)}
            if a['gun'] and 'gun' in META[k]['use']:
                gg = a['gun']; cx = (a['xl'] + a['xr']) / 2
                r['gun'] = {'muzzle_x': round((gg['x_muzzle'] - cx) * s, 1), 'axis_h': round((a['ground'] - gg['axis_y']) * s, 1),
                            'd': round(gg['th_med'] * s, 1), 'd_end': round(gg['th_end'] * s, 1), 'brake_len': round(gg['brake_len'] * s, 1),
                            'L_over_cm': round((gg['x_muzzle'] - a['xl']) * s, 1), **({'short': True} if gg.get('short') else {})}
                guns.append(r['gun'])
            gb, gg2 = to_grid(body, a, s), to_grid(gun, a, s)
            grids.append((gb, gb | gg2)); refs.append(r)
        n = len(grids)
        B = np.mean([g[0] for g in grids], 0)
        cons = B > 0.5 if n > 1 else B > 0
        loo = []
        for i in range(n):
            if n < 2:
                break
            others = np.mean([grids[j][0] for j in range(n) if j != i], 0)
            c = others > 0.5 if n > 2 else others > 0
            loo.append(round(iou(c, grids[i][0]), 3)); refs[i]['iou_loo_body'] = loo[-1]
        for i in range(n):
            refs[i]['iou_cons_body'] = round(iou(cons, grids[i][0]), 3)
        G = None
        if any(not g.get('short') for g in guns):                 # ada laras panjang terdeteksi -> abaikan kandidat laras pendek
            guns = [g for g in guns if not g.get('short')]
        if guns:
            G = {k2: round(float(np.median([g[k2] for g in guns])), 1) for k2 in guns[0] if k2 != 'short'}
            G['n'] = len(guns); G['spread_muzzle_x'] = round(float(np.ptp([g['muzzle_x'] for g in guns])), 1)
        np.savez_compressed(f'{OUT}/{veh}.npz', cons=cons, mean=B, **{f'ref{i}': g[1] for i, g in enumerate(grids)})
        xs = np.where(cons.any(0))[0]; hs = np.where(cons.any(1))[0]
        Hw = [r['H_wide_cm'] for r in refs]
        out = {'veh': veh, 'n_refs': n, 'L_body_cm': round(Lv, 1), 'anchor': D['anchor'], 'L_anchor_spread': round(float(np.ptp(Ls) / Lv), 3) if Ls else None,
               'H_wide_med_cm': round(float(np.median(Hw)), 1), 'H_top_med_cm': round(float(np.median([r['H_top_cm'] for r in refs])), 1), 'grid': {'X0': X0, 'X1': X1, 'HMAX': HMAX},
               'consensus': {'L_body_cm': int(xs.max() - xs.min()), 'x_rear': int(X0 + xs.min()), 'x_front': int(X0 + xs.max()), 'H_cm': int(HMAX - hs.min())},
               'iou_loo_mean': round(float(np.mean(loo)), 3) if loo else None, 'gun': G, 'refs': refs}
        json.dump(out, open(f'{HERE}/specs/{veh}.measure.json', 'w'), indent=1)
        report[veh] = (n, round(Lv), out['L_anchor_spread'], out['H_wide_med_cm'], out['iou_loo_mean'], G and G['L_over_cm'])
    for k, v in report.items():
        print(k, v)


main()
