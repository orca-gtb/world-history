# lab/v3 fleet — tahap E: ukur render vs referensi (angka di-commit, overlay hanya scratch).
# python3 lab/v3/fleet/review_fleet.py SCR
# Keluaran: lab/v3/validation/fleet/review_fleet.json, fleet_sheet.png (render saja, boleh di-commit),
#           SCR/fleet/overlay_*.png (render + garis tepi ref: berlisensi, TIDAK di-commit).
import json, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f'{HERE}/../../..'); SCR = sys.argv[1]
OUT = f'{ROOT}/lab/v3/out/fleet'; VAL = f'{ROOT}/lab/v3/validation/fleet'; os.makedirs(VAL, exist_ok=True)
META = json.load(open(f'{OUT}/meta_fleet.json')); DIMS = json.load(open(f'{HERE}/dims.json'))


def val(v):
    return (v[0] + v[1]) / 2 if isinstance(v, list) else v


def alpha(p):
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED); return im[:, :, 3] > 127


def to_grid(a, f, X0, X1, HM):
    """render (px) -> grid cm sama dengan measure.py (x: X0..X1, h: HM..1)."""
    s = f['px_per_cm']; xs = np.arange(X0, X1); hs = np.arange(HM, 0, -1) - 0.5
    px = np.round((xs - f['x0_cm']) * s).astype(int); py = np.round(f['ground_y_px'] - hs * s).astype(int)
    PX, PY = np.meshgrid(px, py); ok = (PX >= 0) & (PX < a.shape[1]) & (PY >= 0) & (PY < a.shape[0])
    g = np.zeros(PX.shape, bool); g[ok] = a[PY[ok], PX[ok]]; return g


def iou(a, b):
    return float((a & b).sum() / max(1, (a | b).sum()))


res, tiles, ovs, small = {}, [], [], {}
for v in sorted(META):
    M = json.load(open(f'{HERE}/specs/{v}.measure.json')); X0, X1, HM = M['grid']['X0'], M['grid']['X1'], M['grid']['HMAX']
    Z = np.load(f'{SCR}/fleet/norm/{v}.npz'); n = M['n_refs']
    refs = [Z[f'ref{i}'] for i in range(n)]
    maj = (np.mean(refs, 0) > 0.5) if n > 1 else refs[0]
    fL = META[v]['files']['L']; a = alpha(f'{OUT}/{v}_L.png'); g = to_grid(a, fL, X0, X1, HM)
    hs = np.where(g.any(1))[0]; xs = np.where(g.any(0))[0]
    r = {'iou_vs_majority': round(iou(g, maj), 3), 'iou_vs_refs': [round(iou(g, x), 3) for x in refs],
         'H_render_cm': int(HM - hs.min()), 'L_over_render_cm': int(xs.max() - xs.min()),
         'H_src_cm': val(DIMS[v]['H']) if 'H' in DIMS[v] else None}
    r['H_err_pct'] = round(100 * (r['H_render_cm'] - r['H_src_cm']) / r['H_src_cm'], 1) if r['H_src_cm'] else None
    for k in ('L_over', 'L_hull'):
        if k in DIMS[v]:
            r[f'{k}_src_cm'] = val(DIMS[v][k])
    for sz in ('48', '32'):
        s = alpha(f'{OUT}/{v}_{sz}.png'); ys, xx = np.where(s); r[f'bbox_{sz}'] = [int(xx.max() - xx.min() + 1), int(ys.max() - ys.min() + 1)]
        small.setdefault(sz, {})[v] = s
    res[v] = r
    # lembar render (commit) dan overlay (scratch)
    im = cv2.imread(f'{OUT}/{v}_L.png', cv2.IMREAD_UNCHANGED); bg = np.full(im.shape[:2] + (3,), 255, np.uint8)
    al = im[:, :, 3:4] / 255.0; comp = (im[:, :, :3] * al + bg * (1 - al)).astype(np.uint8)
    t = cv2.resize(comp, (550, int(comp.shape[0] * 550 / comp.shape[1])), interpolation=cv2.INTER_AREA)
    head = np.full((22, 550, 3), 255, np.uint8)
    cv2.putText(head, f"{v}  H {r['H_render_cm']} (src {r['H_src_cm']})  IoU {r['iou_vs_majority']}", (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)
    tiles.append(np.vstack([head, t]))
    ov = np.full(g.shape + (3,), 255, np.uint8); ov[g] = (190, 190, 190)
    for i, x in enumerate(refs):
        e = x ^ ndi.binary_erosion(x); ov[e] = [(0, 0, 230), (0, 150, 0), (230, 60, 0), (0, 140, 200), (160, 0, 160)][i % 5]
    ov = ov[60:, 30:1230]; ov = cv2.resize(ov, (600, int(ov.shape[0] * 0.5)), interpolation=cv2.INTER_AREA)
    cv2.putText(ov, f"{v} IoU maj {r['iou_vs_majority']}", (4, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1); ovs.append(ov)


def grid_img(ts, cols, w):
    rows = []
    for i in range(0, len(ts), cols):
        rr = ts[i:i + cols]; hh = max(t.shape[0] for t in rr)
        rr = [np.vstack([t, np.full((hh - t.shape[0], t.shape[1], 3), 255, np.uint8)]) for t in rr]
        while len(rr) < cols: rr.append(np.full((hh, w, 3), 255, np.uint8))
        rows.append(np.hstack(rr))
    return np.vstack(rows)


cv2.imwrite(f'{VAL}/fleet_sheet.png', grid_img(tiles, 3, 550))
for i in range(0, len(ovs), 6):
    cv2.imwrite(f'{SCR}/fleet/overlay_{i // 6}.png', grid_img(ovs[i:i + 6], 2, 600))
# keterbacaan: tiap kendaraan di 48/32 px, dan kemiripan berpasangan (IoU siluet 48 px, rata kiri-bawah) -> pasangan paling mirip
pair = []
vs = sorted(small['48'])
for i in range(len(vs)):
    for j in range(i + 1, len(vs)):
        a, b = small['48'][vs[i]], small['48'][vs[j]]; H = max(a.shape[0], b.shape[0]); W = max(a.shape[1], b.shape[1])
        A = np.zeros((H, W), bool); B = np.zeros((H, W), bool); A[H - a.shape[0]:, :a.shape[1]] = a; B[H - b.shape[0]:, :b.shape[1]] = b
        pair.append((round(iou(A, B), 3), vs[i], vs[j]))
pair.sort(reverse=True)
sheet48 = []
for sz, sc in (('48', 4), ('32', 4)):
    row = []
    for v in vs:
        s = cv2.imread(f'{OUT}/{v}_{sz}.png', cv2.IMREAD_UNCHANGED); al = s[:, :, 3:4] / 255.0
        c = (s[:, :, :3] * al + 255 * (1 - al)).astype(np.uint8); c = cv2.resize(c, (c.shape[1] * sc, c.shape[0] * sc), interpolation=cv2.INTER_NEAREST)
        c = c[-(30 * sc):]; cell = np.full((30 * sc + 14, 52 * sc, 3), 255, np.uint8); cell[cell.shape[0] - c.shape[0]:, :c.shape[1]] = c
        cv2.putText(cell, v, (2, 11), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 0), 1); row.append(cell)
    sheet48.append(grid_img(row, 6, 52 * sc))
cv2.imwrite(f'{VAL}/fleet_readability.png', np.vstack(sheet48))
json.dump({'vehicles': res, 'most_similar_pairs_48px': pair[:8]}, open(f'{VAL}/review_fleet.json', 'w'), indent=1)
for v, r in res.items():
    print(f"{v:10s} IoU {r['iou_vs_majority']:.3f} H {r['H_render_cm']} src {r['H_src_cm']} err {r['H_err_pct']}% L {r['L_over_render_cm']} 48:{r['bbox_48']} 32:{r['bbox_32']}")
print('mirip:', pair[:5])
