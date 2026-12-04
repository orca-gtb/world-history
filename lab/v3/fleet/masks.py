# lab/v3 fleet — tahap A: siluet per referensi.
# Gambar referensi hanya di scratchpad (SCR/fleet/refs/<id>.jpg), tidak pernah di-commit. Keluaran mask juga ke scratchpad.
# python3 lab/v3/fleet/masks.py SCR [vehicle ...]
# Metode: warna latar = median piksel tepi; fg = jarak warna > THR (foto: GrabCut dari kotak komponen); closing + isi lubang;
# pilih komponen terbesar yang pusatnya di dalam `region`; balik horizontal supaya depan kendaraan menghadap kanan (+x).
import json, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SCR = sys.argv[1]; ONLY = sys.argv[2:]
REFS = json.load(open(f'{HERE}/refs.json'))['vehicles']
OUT = f'{SCR}/fleet/masks'; os.makedirs(OUT, exist_ok=True)
PHOTO = {'37379', '37390', '37392', '37405'}          # latar foto: pakai GrabCut


def fg_mask(img, rid, thr=38, rect_f=None):
    h, w = img.shape[:2]
    border = np.concatenate([img[:3].reshape(-1, 3), img[-3:].reshape(-1, 3), img[:, :3].reshape(-1, 3), img[:, -3:].reshape(-1, 3)])
    bg = np.median(border, 0)
    d = np.sqrt(((img.astype(float) - bg) ** 2).sum(2))
    m = d > thr
    m = ndi.binary_closing(m, np.ones((3, 3)), iterations=2)
    m = ndi.binary_fill_holes(m)
    if rid in PHOTO:                                   # GrabCut, dimulai dari kotak komponen terbesar (atau `rect`)
        lab, n = ndi.label(m)
        if rect_f:
            rect = (int(rect_f[0] * w), int(rect_f[1] * h), int((rect_f[2] - rect_f[0]) * w), int((rect_f[3] - rect_f[1]) * h))
            gm = np.zeros((h, w), np.uint8); bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
            cv2.grabCut(img[:, :, ::-1].copy(), gm, rect, bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
            m = ndi.binary_fill_holes(ndi.binary_opening((gm == 1) | (gm == 3), np.ones((3, 3))))
        elif n:
            k = 1 + np.argmax(ndi.sum(m, lab, range(1, n + 1)))
            ys, xs = np.where(lab == k)
            rect = (max(0, xs.min() - 4), max(0, ys.min() - 4), min(w - 1, xs.max() + 4) - max(0, xs.min() - 4), min(h - 1, ys.max() + 4) - max(0, ys.min() - 4))
            gm = np.zeros((h, w), np.uint8); bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
            cv2.grabCut(img[:, :, ::-1].copy(), gm, rect, bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
            m = ndi.binary_fill_holes(ndi.binary_opening((gm == 1) | (gm == 3), np.ones((3, 3))))
    return m, bg


def pick(m, region, merge=False):
    h, w = m.shape
    lab, n = ndi.label(m, np.ones((3, 3)))
    best, area = 0, 0
    for k in range(1, n + 1):
        ys, xs = np.where(lab == k)
        cx, cy = xs.mean() / w, ys.mean() / h
        if region and not (region[0] <= cx <= region[2] and region[1] <= cy <= region[3]):
            continue
        if len(xs) > area:
            best, area = k, len(xs)
    sel = lab == best
    if not merge:
        return sel
    # gabungkan komponen kecil yang menempel ke kotak kendaraan (roda terpisah di gambar garis, dsb.)
    ys, xs = np.where(sel); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    for k in range(1, n + 1):
        if k == best:
            continue
        yy, xx = np.where(lab == k)
        if xx.min() >= x0 and xx.max() <= x1 and yy.min() >= y0 + 0.3 * (y1 - y0) and yy.max() <= y1 + 2:
            sel |= lab == k
    return sel


def main():
    meta = {}
    for veh, refs in REFS.items():
        if ONLY and veh not in ONLY:
            continue
        for j, r in enumerate(refs):
            if 'skip' in r['use']:
                continue
            img = cv2.imread(f'{SCR}/fleet/refs/{r["id"]}.jpg')[:, :, ::-1]
            if r.get('crop'):
                H0, W0 = img.shape[:2]; c = r['crop']
                img = img[int(c[1] * H0):int(c[3] * H0), int(c[0] * W0):int(c[2] * W0)]
            m, bg = fg_mask(img, r['id'], r.get('thr', 38), r.get('rect'))
            sel = pick(m, r.get('region'), r.get('merge', False))
            ys, xs = np.where(sel)
            clip = [nm for nm, c in (('atas', ys.min() <= 0), ('bawah', ys.max() >= sel.shape[0] - 1), ('kiri', xs.min() <= 0), ('kanan', xs.max() >= sel.shape[1] - 1)) if c]
            if clip:
                print('PERINGATAN siluet menyentuh tepi', veh, r['id'], clip)
            pad = 3
            y0, y1, x0, x1 = max(0, ys.min() - pad), min(sel.shape[0], ys.max() + 1 + pad), max(0, xs.min() - pad), min(sel.shape[1], xs.max() + 1 + pad)
            crop, im = sel[y0:y1, x0:x1], img[y0:y1, x0:x1]
            if r['facing'] == 'left':
                crop, im = crop[:, ::-1], im[:, ::-1]
            key = f'{veh}__{r["id"]}_{j}'
            np.save(f'{OUT}/{key}.npy', crop)
            cv2.imwrite(f'{OUT}/{key}.png', im[:, :, ::-1].copy())
            meta[key] = {'veh': veh, 'ref': r['id'], 'use': r['use'], 'crop': r.get('crop'), 'clip': clip if clip else None, 'box': [int(x0), int(y0), int(x1), int(y1)], 'bg': [round(float(v)) for v in bg]}
    old = json.load(open(f'{OUT}/meta.json')) if os.path.exists(f'{OUT}/meta.json') else {}
    old.update(meta); json.dump(old, open(f'{OUT}/meta.json', 'w'), indent=1)
    # lembar debug: siluet (merah) di atas gambar
    tiles = []
    for key in meta:
        im = cv2.imread(f'{OUT}/{key}.png'); mk = np.load(f'{OUT}/{key}.npy')
        ov = im.copy(); ov[mk] = (0.45 * ov[mk] + 0.55 * np.array([40, 40, 230])).astype(np.uint8)
        e = mk ^ ndi.binary_erosion(mk); ov[e] = (0, 0, 255)
        s = 280 / ov.shape[1]; ov = cv2.resize(ov, (280, max(1, int(ov.shape[0] * s))))
        t = np.full((ov.shape[0] + 16, 290, 3), 255, np.uint8); t[16:, 5:285] = ov
        cv2.putText(t, key, (4, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 0), 1)
        tiles.append(t)
    cols, rows, cur = 4, [], []
    for t in tiles:
        cur.append(t)
        if len(cur) == cols:
            rows.append(cur); cur = []
    if cur:
        rows.append(cur + [np.full((10, 290, 3), 255, np.uint8)] * (cols - len(cur)))
    sheets = []
    for rr in rows:
        hh = max(t.shape[0] for t in rr)
        sheets.append(np.hstack([np.vstack([t, np.full((hh - t.shape[0], 290, 3), 255, np.uint8)]) for t in rr]))
    for i in range(0, len(sheets), 5):
        cv2.imwrite(f'{SCR}/fleet/debug_masks_{"_".join(ONLY) or "all"}_{i // 5}.png', np.vstack(sheets[i:i + 5]))
    print(len(meta), 'masks')


main()
