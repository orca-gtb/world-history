# lab/v4/aircraft/refcheck.py — cek silang profil samping spec pesawat lab (specs.ts) terhadap referensi kiriman Nanda (7 Des 2026).
# python3 lab/v4/aircraft/refcheck.py SCRATCH   (butuh: node lab/v4/aircraft/render_air.mjs <id...> lebih dulu)
# Referensi TIDAK di-commit (status lisensi beragam: watermark stok, lembar kit model, situs profil). Hanya angka hasil ukur yang di-commit.
# Metode: siluet ref (beda dari warna latar, lubang diisi, komponen terbesar, opening untuk buang baling-baling/antena) vs siluet spec
# (render _wire.png, garis diisi, dicerminkan karena spec menghadap kanan). Panjang hidung→ekor disamakan, geser vertikal dicari (IoU maks).
import json, sys, os
import numpy as np, cv2
from scipy import ndimage as ndi

SCR = sys.argv[1]
REF = f"{SCR}/refs_7des"
OUT = "lab/v4/out/air"
# id spec: [(file, crop [x0,y0,x1,y1] pecahan, menghadap)]
REFS = {
    "ju87d5": [("3322abc4", [0, 0, 1, 0.80], "left", False), ("6b121102", [0, 0, 1, 0.33], "left", True), ("6b121102", [0, 0.33, 1, 0.66], "left", True),
               ("2c182dfa", [0, 0.625, 1, 0.80], "left", False), ("2c182dfa", [0, 0.80, 1, 0.985], "right", False)],   # 2c182dfa = gambar garis berlabel "Ju 87 D-5" (penengah varian)
    "il2": [("10e3527a", [0, 0, 1, 0.20], "left", False), ("10e3527a", [0, 0.8, 1, 1], "right", False)],
    "bf109g": [("a948942a", [0, 0, 1, 1], "left", True)],   # ref = Bf 109 G (bukan F-4): selisih dipakai untuk spec G-6 baru
}

def fill(mask):
    return ndi.binary_fill_holes(mask)

def biggest(mask):
    lab, n = ndi.label(mask)
    if n == 0: return mask
    sz = ndi.sum(mask, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sz)))

def ref_mask(path, crop, facing, solid):
    im = cv2.imread(path)
    h, w = im.shape[:2]
    x0, y0, x1, y1 = int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)
    im = im[y0:y1, x0:x1].astype(np.int32)
    border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]])
    bg = np.median(border, axis=0)
    ink = np.abs(im - bg).sum(axis=2) > 60
    if solid:   # profil berwarna: buang garis tipis (kawat antena, tiang) SEBELUM isi lubang, kalau tidak segitiga kawat→sirip ikut terisi
        k = max(3, int(round(w * 0.012)))
        ink = cv2.morphologyEx(ink.astype(np.uint8), cv2.MORPH_OPEN, np.ones((k, k), np.uint8)) > 0
    else:
        ink = cv2.dilate(ink.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    m = biggest(fill(ink))
    if facing == "right": m = m[:, ::-1]
    return m

def spec_mask(id_):
    im = cv2.imread(f"{OUT}/{id_}_wire.png", cv2.IMREAD_UNCHANGED)
    stroke = im[:, :, 3] > 40
    stroke = cv2.dilate(stroke.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    m = fill(stroke)
    return m[:, ::-1]                                    # spec menghadap kanan → cerminkan ke kiri

def clean(m, L):
    k = max(3, int(round(L * 0.018)))                    # buang baling-baling, tiang antena, kawat
    o = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((k, k), np.uint8)) > 0
    return biggest(o)

def norm(m, W=600):
    ys, xs = np.nonzero(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    c = m[y0:y1 + 1, x0:x1 + 1].astype(np.uint8)
    s = W / (x1 - x0 + 1)
    r = cv2.resize(c, (W, max(1, int(round(c.shape[0] * s)))), interpolation=cv2.INTER_NEAREST) > 0
    return r

def edges(m):
    top = np.array([np.argmax(col) if col.any() else -1 for col in m.T], float)
    return top

def compare(a, b):
    H = max(a.shape[0], b.shape[0]) + 80
    best = (0, 0)
    A = np.zeros((H, a.shape[1]), bool); A[40:40 + a.shape[0]] = a
    for dy in range(-40, 41):
        B = np.zeros((H, b.shape[1]), bool); y = 40 + dy
        if y < 0 or y + b.shape[0] > H: continue
        B[y:y + b.shape[0]] = b
        iou = (A & B).sum() / max(1, (A | B).sum())
        if iou > best[0]: best = (iou, dy, B.copy())
    return best[0], A, best[2]

res = {}
for id_, refs in REFS.items():
    sm = spec_mask(id_)
    L0 = sm.shape[1]
    sp = norm(clean(sm, L0))
    for f, crop, fac, solid in refs:
        path = [os.path.join(REF, x) for x in os.listdir(REF) if x.startswith(f)][0]
        rm = ref_mask(path, crop, fac, solid)
        rp = norm(clean(rm, rm.shape[1]))
        iou, A, B = compare(sp, rp)
        W = A.shape[1]
        ta, tb = edges(A), edges(B)
        ys_a, ys_b = np.nonzero(A.any(1))[0], np.nonzero(B.any(1))[0]
        # tinggi total (sirip→roda) / panjang
        hA, hB = (ys_a.max() - ys_a.min()) / W, (ys_b.max() - ys_b.min()) / W
        # selisih tepi atas per segmen 10% panjang (dalam % panjang; + = spec lebih tinggi)
        seg = []
        for q in range(10):
            sl = slice(q * W // 10, (q + 1) * W // 10)
            da = ta[sl][(ta[sl] >= 0) & (tb[sl] >= 0)] - tb[sl][(ta[sl] >= 0) & (tb[sl] >= 0)]
            seg.append(round(float(-np.median(da)) / W * 100, 2) if len(da) else None)
        res[f"{id_}|{f}|{crop[1]}"] = {"iou": round(float(iou), 3), "H_over_L_spec": round(hA, 3), "H_over_L_ref": round(hB, 3),
                             "top_edge_diff_pct_L_by_10pct_from_nose": seg}
        ov = np.zeros(A.shape + (3,), np.uint8); ov[A] = (60, 60, 230); ov[B] = (230, 120, 40); ov[A & B] = (200, 200, 200)
        cv2.imwrite(f"{SCR}/refcheck_{id_}_{f}_{crop[1]}.png", ov)          # overlay memuat bentuk ref → scratchpad saja
        print(id_, f, crop[1], res[f"{id_}|{f}|{crop[1]}"])
json.dump(res, open("lab/v4/aircraft/refcheck.json", "w"), indent=1)
