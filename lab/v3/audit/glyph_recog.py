# lab/v3 audit — uji raster glif v3d (T1–T4) + klasifier buta untuk 12 glif kuis.
# Jalankan: python3 -I lab/v3/audit/glyph_recog.py lab/v3/out
# "Buta" = klasifier tidak membaca kunci jawaban atau parameter render; hanya piksel PNG + palet warna glif.
import json, math, sys
from collections import deque
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "lab/v3/out"
TILES = json.load(open(f"{OUT}/tiles/tiles.json"))
PAL = {  # GLYPH_TONE di lab/v3/vehicles/core/glyph.tsx; dek = track 55% di atas fill
    "bg": (255, 255, 255), "fill": (0x4f, 0x5a, 0x3a), "track": (0x22, 0x26, 0x1a), "front": (0xa3, 0xad, 0x80),
    "turret": (0x7d, 0x8a, 0x5c), "edge": (0x14, 0x18, 0x10),
}
PAL["deck"] = tuple(round(0.55 * t + 0.45 * f) for t, f in zip(PAL["track"], PAL["fill"]))
DIRS = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"]

def load(name):
    return np.asarray(Image.open(f"{OUT}/tiles/{name}.png").convert("RGB")).astype(int)

def mask_of(img, thr=60):
    return np.abs(img - 255).sum(axis=2) > thr

def classify(img):
    names = list(PAL); cols = np.array([PAL[n] for n in names])
    d = ((img[:, :, None, :] - cols[None, None, :, :]) ** 2).sum(axis=3)
    return np.array(names)[d.argmin(axis=2)]

def ang_of(dx, dy):  # dy gambar ke bawah -> sudut matematis (CCW, 0 = timur)
    return math.degrees(math.atan2(-dy, dx)) % 360

def q8(a):
    return DIRS[int(round(a / 45)) % 8]

def adiff(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)

# ---------- T1: arah depan siluet samping ----------
def side_front(img):
    m = mask_of(img); ys, xs = np.nonzero(m)
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h = m.sum(axis=0); W = len(h)
    thin = (h > 0) & (h <= 0.25 * h.max())  # kolom tipis relatif = laras (iter1 memakai <=3 px absolut: gagal, laras 4 px setelah antialias)
    left, right = thin[: W * 3 // 10].sum(), thin[W - W * 3 // 10:].sum()
    asym = float(np.abs(h - h[::-1]).sum() / h.sum())
    guess = "right" if right > left else "left" if left > right else "?"
    return guess, int(left), int(right), round(asym, 3)

t1 = []
for t in TILES:
    if t["test"] != "T1": continue
    g, l, r, a = side_front(load(t["name"]))
    t1.append({"tile": t["name"], "size_px": t["size"], "truth": t["front"], "guess": g, "thin_cols_left": l, "thin_cols_right": r, "asymmetry": a,
               "pass": g == t["front"] and a >= 0.15, "gated": t["size"] >= 48})

# ---------- T2/T3: arah meriam tampak atas (beda piksel dengan/tanpa laras) ----------
t23 = []
for t in TILES:
    if t["test"] != "T2T3" or not t["gun"]: continue
    a, b = load(t["name"]), load(t["name"].replace("_gun", "_nogun"))
    diff = np.abs(a - b).sum(axis=2) > 40
    ys, xs = np.nonzero(diff); px, py = t["pivot_px"]
    est = ang_of(xs.mean() - px, ys.mean() - py) if len(xs) else float("nan")
    outside = int((diff & ~mask_of(b)).sum())   # piksel laras di luar siluet hull+turret
    need = {0: 4, 90: 10}.get(t["yaw"])  # B2-05: ambang hanya untuk yaw 0 dan 90; yaw lain dilaporkan (yaw 180: ujung laras di atas hull, tidak bisa keluar siluet)
    err = adiff(est, t["yaw"])
    t23.append({"tile": t["name"], "yaw": t["yaw"], "gun_px_total": int(diff.sum()), "gun_px_outside_body": outside, "est_deg": round(est, 1),
                "err_deg": round(err, 1), "T2_pass": err <= 10, "T3_need": need, "T3_pass": (outside >= need) if need is not None else None})

# ---------- T4: beda siluet vs kendaraan lain (v2) ----------
def norm_mask(name, W=48, H=24):
    m = mask_of(load(name)); ys, xs = np.nonzero(m)
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.NEAREST)) > 127
ref = norm_mask("cmp_t34_v3d")
t4 = []
for other in ["cmp_sherman_v2", "cmp_panzer4_v2", "cmp_t34_v2"]:
    o = norm_mask(other); x = float((ref ^ o).sum() / (ref | o).sum())
    t4.append({"vs": other, "xor_over_union": round(x, 3), "pass_ge_0.15": x >= 0.15 if other != "cmp_t34_v2" else None})

# ---------- kuis 12 glif: klasifier buta ----------
def erode(m, k=1):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            out &= np.roll(np.roll(m, dy, 0), dx, 1)
    return out

def dilate(m, k=1):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out

def largest_cc(m):
    seen = np.zeros_like(m); best = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        comp = []; q = deque([(y, x)]); seen[y, x] = True
        while q:
            cy, cx = q.popleft(); comp.append((cy, cx))
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True; q.append((ny, nx))
        if len(comp) > len(best): best = comp
    out = np.zeros_like(m)
    for y, x in best: out[y, x] = True
    return out

def top_read(img):
    c = classify(img)
    fr, dk = np.nonzero(c == "front"), np.nonzero(c == "deck")
    hull = ang_of(fr[1].mean() - dk[1].mean(), fr[0].mean() - dk[0].mean()) if len(fr[0]) and len(dk[0]) else float("nan")
    tur = c == "turret"
    body = largest_cc(erode(tur, 1)); body_d = dilate(body, 2)
    by, bx = np.nonzero(body)
    gun = tur & ~body_d & ~dilate(c == "front", 1)  # tepi pita depan yang ter-antialias bisa terbaca sebagai warna turret (iter1)
    gy, gx = np.nonzero(gun)
    # iter3: arah = piksel kandidat TERJAUH dari pusat turret (ujung laras). iter2 memakai centroid semua kandidat -> bias oleh sudut heksagon.
    if len(gx):
        cy0, cx0 = by.mean(), bx.mean(); d2 = (gx - cx0) ** 2 + (gy - cy0) ** 2; far = d2 >= np.percentile(d2, 80)
        gun_a = ang_of(gx[far].mean() - cx0, gy[far].mean() - cy0)
    else:
        gun_a = float("nan")
    return hull, gun_a, int(len(gx))

key = json.load(open(f"{OUT}/v3d_quiz_key.json"))
quiz = []
for q in key:
    img = load(f"quiz_{q['n']:02d}")
    if q["view"] == "side":
        g, l, r, a = side_front(img)
        ans = {"front": "kanan" if g == "right" else "kiri" if g == "left" else "?"}
        ok = ans["front"] == q["answer"]["front"]
        quiz.append({"n": q["n"], "view": "side", "truth": q["answer"], "blind_answer": ans, "correct": ok})
    else:
        h, ga, n = top_read(img)
        ans = {"hull": q8(h) if h == h else "?", "gun": q8(ga) if ga == ga else "?"}
        ok_h, ok_g = ans["hull"] == q["answer"]["hull"], ans["gun"] == q["answer"]["gun"]
        quiz.append({"n": q["n"], "view": "top", "truth": q["answer"], "blind_answer": ans, "hull_est_deg": round(h, 1), "gun_est_deg": round(ga, 1),
                     "gun_px": n, "correct_hull": ok_h, "correct_gun": ok_g, "correct": ok_h and ok_g})

items = sum(1 if q["view"] == "side" else 2 for q in quiz)
items_ok = sum((1 if q["correct"] else 0) if q["view"] == "side" else (int(q["correct_hull"]) + int(q["correct_gun"])) for q in quiz)
res = {
    "iteration": 3, "note": "Uji otomatis atas PNG render. Kuis = klasifier buta (tanpa kunci/parameter). Uji manusia (Nanda) BELUM dilakukan.",
    "T1_side_direction": {"pass_48_64": sum(1 for x in t1 if x["gated"] and x["pass"]), "of_48_64": sum(1 for x in t1 if x["gated"]),
                          "pass_32_reported": sum(1 for x in t1 if not x["gated"] and x["pass"]), "of_32": sum(1 for x in t1 if not x["gated"]), "rows": t1},
    "T2T3_top_gun": {"T2_pass": sum(x["T2_pass"] for x in t23), "T3_pass": sum(1 for x in t23 if x["T3_pass"]), "T3_of": sum(1 for x in t23 if x["T3_pass"] is not None), "of": len(t23), "rows": t23},
    "T4_distinct": t4,
    "quiz_blind_classifier": {"glyphs_fully_correct": sum(q["correct"] for q in quiz), "of_glyphs": len(quiz), "items_correct": items_ok, "of_items": items, "rows": quiz},
    "quiz_human": {"status": "BELUM DIUJI", "sheet": "v3d_quiz.png", "key": "v3d_quiz_key.json"},
}
json.dump(res, open(f"{OUT}/v3d_recognition_results.json", "w"), indent=1)
print(json.dumps({k: (v if k.startswith("T4") or k == "quiz_human" else {kk: vv for kk, vv in v.items() if kk != "rows"}) for k, v in res.items() if k not in ("note", "iteration")}, indent=1))
for q in quiz: print(q["n"], q["view"], q["truth"], q["blind_answer"], "OK" if q["correct"] else "SALAH")
for x in t23: print(x["tile"], x["est_deg"], x["err_deg"], x["gun_px_outside_body"])
