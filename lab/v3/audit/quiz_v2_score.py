# lab/v3 kuis v2 — PENILAI. Hanya dijalankan SETELAH submission.json di-commit. Terminal: hanya agregat (tanpa daftar kunci).
# Detail per soal ditulis ke validation/quiz_v2/scored.json (setelah penilaian, kunci boleh terbuka di berkas itu).
import json, hashlib, subprocess, sys
S = "/root/.wh_quiz_v2_sealed"; D = "lab/v3/validation/quiz_v2"
C = json.load(open(D + "/commitment.json")); kb = open(S + "/key.json", "rb").read()
assert hashlib.sha256(kb).hexdigest() == C["sha256_key_json"], "kunci tidak cocok dengan commitment"
tracked = subprocess.run(["git", "log", "--format=%h", "-1", "--", D + "/submission.json"], capture_output=True, text=True).stdout.strip()
if not tracked: sys.exit("submission.json belum di-commit; penilaian ditolak")
key = json.loads(kb); sub = json.load(open(D + "/submission.json"))["answers"]
norm = lambda s: str(s).strip().lower().replace(" ", "").replace("-", "")
DIRS = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"]
def dang(a, b):
    try: d = abs(DIRS.index(a.upper()) - DIRS.index(b.upper())) % 8; return min(d, 8 - d) * 45
    except ValueError: return None
rows, agg, conf = [], {}, {}
for part in ("A", "B"):
    for q in key[part]:
        a = sub[part].get(str(q["n"]), {}); r = {"part": part, "n": q["n"], "size": q["size"], "view": q["view"], "items": {}}
        for c, t in q["answer"].items():
            h = a.get(c); ok = h is not None and norm(h) == norm(t); r["items"][c] = {"truth": t, "answer": h, "ok": ok}
            if c in ("hull", "gun") and h and not ok: r["items"][c]["err_deg"] = dang(h, t)
            cat = {"front": "arah_samping", "hull": "arah_hull", "gun": "arah_meriam", "type": "identitas_" + t}[c]
            k = f"{cat}@{q['size']}"; agg.setdefault(k, [0, 0]); agg[k][0] += ok; agg[k][1] += 1
            if c == "type": conf.setdefault(f"{q['size']}", {}).setdefault(t, {}); cf = conf[str(q["size"])][t]; cf[h] = cf.get(h, 0) + 1
        r["full_ok"] = all(i["ok"] for i in r["items"].values()); rows.append(r)
out = {"submission_commit": tracked, "seed_revealed_after_scoring": open(S + "/seed.txt").read(), "aggregate": {k: {"correct": v[0], "of": v[1]} for k, v in sorted(agg.items())},
       "confusion_identity": conf, "rows": rows}
json.dump(out, open(D + "/scored.json", "w"), indent=1, ensure_ascii=False)
for k, v in sorted(agg.items()): print(f"{k}: {v[0]}/{v[1]}")
