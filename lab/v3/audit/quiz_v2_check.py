# lab/v3 kuis v2 — CEK INTEGRITAS tanpa membuka isi kunci ke output. Hanya mencetak hasil cek ya/tidak dan hash.
import json, os, hashlib, glob, stat
S = "/root/.wh_quiz_v2_sealed"; C = json.load(open("lab/v3/validation/quiz_v2/commitment.json"))
kb = open(S + "/key.json", "rb").read(); key = json.loads(kb)
mode = lambda p: oct(stat.S_IMODE(os.stat(p).st_mode))
# sidik jawaban: urutan jawaban per bagian sebagai teks; dicari di semua file yang bisa dibuka peserta / masuk repo
sig = ["|".join(json.dumps(q["answer"], sort_keys=True, ensure_ascii=False) for q in key[p]) for p in ("A", "B")]
sig += [",".join("/".join(q["answer"].values()) for q in key[p]) for p in ("A", "B")]
hits, scanned = [], 0
for r in ["/home/user", "/tmp/claude-0"]:
    for p in glob.glob(r + "/**/*", recursive=True):
        if "/node_modules/" in p or "/.git/objects/" in p or not os.path.isfile(p) or os.path.getsize(p) > 5_000_000: continue
        scanned += 1
        try: t = open(p, "rb").read().decode("utf8", "ignore")
        except Exception: continue
        if any(s in t for s in sig): hits.append(("SIDIK_KUNCI", p))
        elif '"answer"' in t and "quiz_v2" in p and not p.endswith(".py"): hits.append(("DATA_JAWABAN", p))
print("sha256 key cocok dengan commitment:", hashlib.sha256(kb).hexdigest() == C["sha256_key_json"])
print("izin folder tersegel:", mode(S), "| key.json:", mode(S + "/key.json"), "| seed.txt:", mode(S + "/seed.txt"))
print("file dipindai di luar folder tersegel:", scanned, "| temuan:", len(hits))
for k, p in hits: print("  ", k, p)   # hanya jalur file, bukan isi
print("isi folder kuis di repo:", sorted(os.path.basename(p) for p in glob.glob("lab/v3/validation/quiz_v2/*")))
