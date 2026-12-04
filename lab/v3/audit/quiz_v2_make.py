# lab/v3 kuis v2 — PEMBUAT SOAL. Tidak pernah mencetak kunci, seed, atau parameter soal.
# Semua yang memuat jawaban ditulis ke folder tersegel di luar repo/scratchpad (SEALED). Output terminal: hanya hash + "ok".
# Jalankan sekali: python3 -I lab/v3/audit/quiz_v2_make.py   (menolak jalan bila kunci sudah ada -> kunci tidak bisa "digulung ulang" diam-diam)
import json, os, hashlib, random, sys
SEALED = "/root/.wh_quiz_v2_sealed"
if os.path.exists(SEALED + "/key.json"): sys.exit("kunci sudah ada; tidak dibuat ulang")
os.makedirs(SEALED, exist_ok=True); os.chmod(SEALED, 0o700)
seed = os.urandom(16).hex()                       # 128-bit dari OS; tidak dicetak
rng = random.Random(seed)
DIRS = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"]  # sudut matematis 0,45,...; heading 90 = N (atas)
def top_block(reps):
    # tiap heading hull muncul `reps` kali dan tiap arah meriam absolut muncul `reps` kali (rejection sampling)
    # catatan: untuk Z8 tidak ada pemetaan lengkap (yaw = permutasi), jadi yaw bebas per soal, hull & meriam diseimbangkan terpisah
    while True:
        hulls = list(range(8)) * reps; guns = list(range(8)) * reps; rng.shuffle(guns)
        items = list(zip(hulls, guns))
        guns = [g for _, g in items]
        if all(guns.count(g) == reps for g in range(8)) and sum(1 for h, g in items if h == g) <= reps: return items
def no_runs(seq, k=3):
    return all(not (seq[i] == seq[i + 1] == seq[i + 2] == seq[i + 3]) for i in range(len(seq) - 3)) if k == 3 else True
def shuffled(items, keyf):
    while True:
        rng.shuffle(items)
        if no_runs([keyf(x) for x in items]): return items
def part_a(size, n_side, top_reps):
    side = [{"view": "side", "size": size, "flip": f} for f in [True] * (n_side // 2) + [False] * (n_side // 2)]
    top = [{"view": "top", "size": size, "heading": h * 45, "yaw": ((g - h) % 8) * 45} for h, g in top_block(top_reps)]
    return shuffled(side + top, lambda x: (x["view"], x.get("flip"), x.get("heading")))
def part_b(size):
    it = [{"view": "id", "size": size, "kind": k, "flip": f} for k in ["t34", "sherman", "panzer4"] for f in [True, True, False, False]]
    return shuffled(it, lambda x: x["kind"])
A = part_a(48, 8, 2) + part_a(32, 4, 1)   # 24 soal @48 + 12 soal @32
B = part_b(32) + part_b(48)               # 32 px DULUAN (hindari efek belajar dari ukuran lebih besar)
NAME = {"t34": "T-34", "sherman": "Sherman", "panzer4": "Panzer IV"}
def ans(q):
    if q["view"] == "side": return {"front": "kiri" if q["flip"] else "kanan"}
    if q["view"] == "top": return {"hull": DIRS[q["heading"] // 45], "gun": DIRS[((q["heading"] + q["yaw"]) % 360) // 45]}
    return {"type": NAME[q["kind"]]}
key = {"A": [{"n": i + 1, **q, "answer": ans(q)} for i, q in enumerate(A)], "B": [{"n": i + 1, **q, "answer": ans(q)} for i, q in enumerate(B)]}
kb = json.dumps(key, sort_keys=True, ensure_ascii=False).encode()
open(SEALED + "/key.json", "wb").write(kb); open(SEALED + "/seed.txt", "w").write(seed)
os.chmod(SEALED + "/key.json", 0o600); os.chmod(SEALED + "/seed.txt", 0o600)
commit = {"created": "2026-12-04", "sha256_key_json": hashlib.sha256(kb).hexdigest(), "sha256_seed": hashlib.sha256(seed.encode()).hexdigest(),
          "n_A": len(A), "n_B": len(B), "sealed_dir": SEALED}
json.dump(commit, open("lab/v3/validation/quiz_v2/commitment.json", "w"), indent=1)
print("ok", commit["sha256_key_json"][:16], commit["sha256_seed"][:16], commit["n_A"], commit["n_B"])
