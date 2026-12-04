# lab/v3 audit — ciri pengenal siluet (bukan IoU): diukur dari mask model identity/models (2 px/cm, tanah y=620).
# Jalankan: python3 -I lab/v3/audit/identity_features.py [outdir]
import json, sys
from PIL import Image
OUT = (sys.argv[1] if len(sys.argv) > 1 else "lab/v3/out") + "/identity"; M = OUT + "/models"
fr = json.load(open(M + "/_frame.json")); PX, GY = fr["px_per_cm"], fr["ground_y"]
def cols(m):
    w, h = m.size; p = m.load(); r = []
    for x in range(w):
        ys = [y for y in range(h) if p[x, y] > 127]; r.append((min(ys), max(ys), len(ys)) if ys else None)
    return r
def feat(name, scale_cm=None):
    im = Image.open(f"{M}/{name}.png").getchannel("A"); bb = im.point(lambda a: 255 if a > 127 else 0).getbbox(); m = im.crop(bb)
    c = cols(m); W, H = m.size; cpx = (1 / PX) if scale_cm is None else scale_cm
    thin = lambda col: col is not None and col[2] * cpx < 15  # kolom tipis = hanya laras
    fo = 0
    for col in reversed(c):
        if thin(col): fo += 1
        else: break
    body = c[: W - fo]; bodyL = len(body) * cpx
    tops = [(i, col[0]) for i, col in enumerate(body) if col]; ymin = min(t[1] for t in tops)
    peak = [i for i, y in tops if y <= ymin + 3 * (1 if scale_cm is None else 0) + 1]
    # tinggi badan bawah turret: median tinggi kolom di 15% belakang & depan badan (hull tanpa turret)
    hgt = lambda col: (bb[3] - bb[1] - col[0]) * cpx
    rear = sorted(hgt(col) for col in body[int(len(body) * 0.05): int(len(body) * 0.2)] if col)
    return {"length_cm": round(W * cpx), "height_cm": round(H * cpx), "body_len_cm": round(bodyL), "barrel_overhang_cm": round(fo * cpx),
            "overhang_pct_body": round(100 * fo / len(body), 1), "height_over_body_len": round(H / len(body), 3),
            "peak_x_frac": round(sum(peak) / len(peak) / len(body), 3), "rear_hull_h_cm": round(rear[len(rear) // 2]),
            "rear_hull_h_over_total": round(rear[len(rear) // 2] / (H * cpx), 3)}
res = {n: feat(n) for n in ["ref_q3", "sherman_v2", "t34_v2", "v3a_rev1", "v3a_rev3"]}
res["_note"] = "peak_x_frac = posisi titik tertinggi (turret/palka) dari belakang badan, 0=belakang 1=depan; overhang = kolom tipis (<15 cm) di depan = laras; rear_hull = tinggi median di 5-20% belakang badan."
json.dump(res, open(OUT + "/identity_features.json", "w"), indent=1); print(json.dumps(res, indent=0))
