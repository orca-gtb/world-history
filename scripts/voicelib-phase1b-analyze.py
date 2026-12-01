"""PHASE 1B Phase C (AUDIO terukur) + Phase D (inventaris & gap) -> voice-library/reference/phase1b/analysis.json (gitignored).
Sumber label: VISUAL = caption/kartu dibaca dari frame; AUDIO = fitur sinyal dari katalog 219 segmen (audio video identik dgn MP3, offset 0 ms);
TRANSCRIPT = unit Scribe (Phase 1); INFERENCE = klasifikasi/kesimpulan.
Jendela pencocokan per caption: [t0 - 2.0, t1] (ucapan terukur mulai median -0.1..-0.4 dtk dari caption)."""
import json, re, difflib, collections, numpy as np
from scipy.stats import mannwhitneyu, kruskal
B = "voice-library/reference/phase1b"; SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
lines = json.load(open(f"{B}/lines.json")); CL = json.load(open("voice-library/metadata/phase1b/classification.json"))["lines"]
segs = json.load(open("voice-library/metadata/reference-segments.json"))["segments"]
TR = {s: json.load(open(f"voice-library/reference/transcripts/{s}.json")) for s in SRCS}
PRE = 2.0
def norm(t):
    t = re.sub(r"\((guardian squad|shock trooper squad|nikolas makarov)\)", " ", t.lower())
    t = re.sub(r"(with medic:|grenadiers:|lewarly chilton:|using grenade:)", " ", t)
    t = t.replace("ё", "е")
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", t)).strip()
SEARCH = 15.0
def match_part(s, part, t0, t1, exclude=frozenset()):
    """Cari teks Scribe terbaik untuk satu bagian caption dalam [t0-15, t1+15]. Kandidat: 1-3 unit dialog berurutan."""
    p = norm(part); U = [u for u in TR[s] if u["cls"] in ("DIALOG", "PROMO", "LYRICS_LIKELY") and t0 - SEARCH <= u["t_start"] <= t1 + SEARCH and u["id"] not in exclude]
    best = dict(status="NOT_FOUND", score=0.0, unit_ids=[], dt=None)
    for i in range(len(U)):
        for k in (1, 2, 3):
            grp = U[i:i + k]
            if len(grp) < k: break
            c = norm(" ".join(u["text"] for u in grp)); r = difflib.SequenceMatcher(None, p, c).ratio()
            cont = len(p) >= 3 and re.search(r"(^| )" + re.escape(p) + r"( |$)", c) is not None and len(c) > len(p) + 2
            sc = max(r, 0.8 if cont else 0)
            if sc > best["score"] + 1e-9 or (abs(sc - best["score"]) < 1e-9 and k < len(best["unit_ids"])):
                dt = grp[0]["t_start"] - t0; aligned = -2.5 <= dt <= (t1 - t0) + 0.5
                st = ("MATCH_ALIGNED" if aligned else "MATCH_SHIFTED") if r >= 0.85 else "CONTAINED" if cont else "SIMILAR" if r >= 0.5 else "NOT_FOUND"
                best = dict(status=st, score=round(sc, 3), unit_ids=[u["id"] for u in grp], dt=round(dt, 2))
    return best
def ov(a0, a1, b0, b1): return max(0.0, min(a1, b1) - max(a0, b0))
MET = ["dur_s", "rms_dbfs", "peak_dbfs", "dyn_db", "f0_med_hz", "f0_span_st", "voiced_ratio", "syl_per_s_proxy", "internal_pauses", "centroid_hz"]
res = []; used_units = collections.defaultdict(set); used_segs = collections.defaultdict(set)
for o in lines:
    if o["kind"] not in ("VOICELINE", "CARD_NO_CAPTION", "CARD_NO_CAPTION+MEME"): continue
    s = o["src"]; w0, w1 = o["t0"] - PRE, o["t1"]
    A = sorted([g for g in segs if g["source"] == s and ov(w0, w1, g["t_start"], g["t_end"]) > 0.05], key=lambda g: g["t_start"])
    U = [u for u in TR[s] if ov(w0, w1, u["t_start"], max(u["t_end"], u["t_start"] + 0.05)) > 0]
    D = [u for u in U if u["cls"] in ("DIALOG", "PROMO", "LYRICS_LIKELY")]; E = [u for u in U if u not in D]
    for g in A: used_segs[s].add(g["id"])
    parts = [x for x in re.split(r"\s*\|\s*|\s*\+\s*", o["text_orig"]) if norm(x)] if o["kind"] == "VOICELINE" else []
    pr = [match_part(s, x, o["t0"], o["t1"]) for x in parts]
    if o["kind"] != "VOICELINE": status = "AUDIO_PRESENT_NO_CAPTION" if A else "NO_AUDIO_NO_CAPTION"; sim = None
    else:
        sim = round(min(q["score"] for q in pr), 3) if pr else None
        ks = {q["status"] for q in pr}
        status = ("MATCH_ALIGNED" if ks == {"MATCH_ALIGNED"} else "MATCH_SHIFTED" if ks <= {"MATCH_ALIGNED", "MATCH_SHIFTED"} else
                  "CONTAINED" if ks <= {"MATCH_ALIGNED", "MATCH_SHIFTED", "CONTAINED"} else "TEXT_DIFFERS" if "NOT_FOUND" not in ks else
                  ("PARTLY_NOT_FOUND" if ks != {"NOT_FOUND"} else ("NOT_IN_TRANSCRIPT" if A else "NOT_IN_TRANSCRIPT_NO_AUDIO")))
        for q in pr:
            if q["status"] != "NOT_FOUND": used_units[s].update(q["unit_ids"])
    main = max(A, key=lambda g: g["dur_s"]) if A else None
    res.append(dict(id=o["id"], src=s, kind=o["kind"], t0=o["t0"], t1=o["t1"], cats=CL.get(o["id"], {}).get("cats"), card_type=CL.get(o["id"], {}).get("card_type"),
                    acoustic_ids=[g["id"] for g in A], audio={k: (main[k] if main else None) for k in MET}, audio_kind_guess=main.get("kind_guess") if main else None,
                    scribe_in_window=[u["id"] for u in D], scribe_events=[u["id"] for u in E], parts=pr, sim=sim, status=status))
# tahap 2 (audit 1B-HAR): bagian yang tidak MATCH_ALIGNED dicocokkan ulang TANPA unit yang sudah cocok-waktu milik baris lain
CLAIM = collections.defaultdict(set)
for r in res:
    for q in r.get("parts", []):
        if q["status"] == "MATCH_ALIGNED": CLAIM[r["src"]].update((u, r["id"]) for u in q["unit_ids"])
for r in res:
    if r["kind"] != "VOICELINE" or r["status"] == "MATCH_ALIGNED": continue
    o = next(x for x in lines if x["id"] == r["id"]); s = r["src"]
    ex = frozenset(u for u, owner in CLAIM[s] if owner != r["id"])
    parts = [x for x in re.split(r"\s*\|\s*|\s*\+\s*", o["text_orig"]) if norm(x)]
    pr = [q if q["status"] == "MATCH_ALIGNED" else match_part(s, x, o["t0"], o["t1"], ex) for x, q in zip(parts, r["parts"])]
    if pr != r["parts"]:
        r["rematched_excluding"] = sorted(set(u for q in r["parts"] for u in q["unit_ids"]) & ex)
        r["parts"] = pr; ks = {q["status"] for q in pr}; A_ = r["acoustic_ids"]
        r["status"] = ("MATCH_ALIGNED" if ks == {"MATCH_ALIGNED"} else "MATCH_SHIFTED" if ks <= {"MATCH_ALIGNED", "MATCH_SHIFTED"} else
                       "CONTAINED" if ks <= {"MATCH_ALIGNED", "MATCH_SHIFTED", "CONTAINED"} else "TEXT_DIFFERS" if "NOT_FOUND" not in ks else
                       ("PARTLY_NOT_FOUND" if ks != {"NOT_FOUND"} else ("NOT_IN_TRANSCRIPT" if A_ else "NOT_IN_TRANSCRIPT_NO_AUDIO")))
        r["sim"] = round(min(q["score"] for q in pr), 3)
used_units = collections.defaultdict(set)
for r in res:
    for q in r.get("parts", []):
        if q["status"] != "NOT_FOUND": used_units[r["src"]].update(q["unit_ids"])
# konflik: bagian caption tidak ditemukan, tetapi di jendela waktunya ada unit dialog Scribe yang belum dipasangkan -> teks berbeda pada waktu sama
for r in res:
    if r["status"] in ("NOT_IN_TRANSCRIPT", "NOT_IN_TRANSCRIPT_NO_AUDIO", "PARTLY_NOT_FOUND"):
        free = [i for i in r["scribe_in_window"] if i not in used_units[r["src"]]]
        if free:
            r["conflict_units"] = free; used_units[r["src"]].update(free)
            r["status"] = "TEXT_CONFLICT" if r["status"] != "PARTLY_NOT_FOUND" else "PARTLY_CONFLICT"
# unit Scribe dialog & segmen akustik yang tidak tersentuh caption mana pun
orphan_units = {s: [u for u in TR[s] if u["cls"] in ("DIALOG", "PROMO", "LYRICS_LIKELY") and u["id"] not in used_units[s]] for s in SRCS}
orphan_segs = {s: [g for g in segs if g["source"] == s and g["id"] not in used_segs[s]] for s in SRCS}
# duplikat teks (VISUAL)
vl = [r for r in res if r["kind"] == "VOICELINE"]; byid = {o["id"]: o for o in lines}
dup = collections.defaultdict(list)
for r in vl: dup[norm(byid[r["id"]]["text_orig"])].append(r["id"])
dups = {k: v for k, v in dup.items() if len(v) > 1}
# Phase C: statistik AUDIO per faksi + per kelompok fungsi
def arr(rows, k): return np.array([r["audio"][k] for r in rows if r["audio"].get(k) is not None and not (isinstance(r["audio"][k], float) and np.isnan(r["audio"][k]))], float)
fac = {}
for s in SRCS:
    R = [r for r in vl if r["src"] == s and r["acoustic_ids"]]
    fac[s] = {k: dict(n=len(arr(R, k)), med=float(np.median(arr(R, k))) if len(arr(R, k)) else None, q1=float(np.percentile(arr(R, k), 25)) if len(arr(R, k)) else None, q3=float(np.percentile(arr(R, k), 75)) if len(arr(R, k)) else None) for k in MET}
kw = {k: float(kruskal(*[arr([r for r in vl if r["src"] == s and r["acoustic_ids"]], k) for s in SRCS]).pvalue) for k in ["rms_dbfs", "f0_med_hz", "f0_span_st", "syl_per_s_proxy", "dur_s"]}
G1 = [r for r in vl if r["acoustic_ids"] and set(r["cats"]) & {"COMBAT", "CMD", "UF"} and not set(r["cats"]) & {"ACK", "PREP"}]
G2 = [r for r in vl if r["acoustic_ids"] and set(r["cats"]) & {"ACK", "PREP"} and not set(r["cats"]) & {"COMBAT", "CMD", "UF"}]
fn = {}
for k in ["rms_dbfs", "peak_dbfs", "f0_med_hz", "f0_span_st", "syl_per_s_proxy", "dur_s"]:
    a, b = arr(G1, k), arr(G2, k); p = float(mannwhitneyu(a, b).pvalue)
    d = float(np.mean([np.sign(x - y) for x in a for y in b]))
    fn[k] = dict(n1=len(a), n2=len(b), med1=float(np.median(a)), med2=float(np.median(b)), cliff=round(d, 3), p=p)
ps = sorted(fn, key=lambda k: fn[k]["p"]); m = len(ps); run = 0
for i, k in enumerate(ps): run = max(run, min(1, (m - i) * fn[k]["p"])); fn[k]["p_holm"] = run
json.dump(dict(window_pre_s=PRE, lines=res, orphan_units={s: [dict(id=u["id"], t_start=u["t_start"], t_end=u["t_end"], cls=u["cls"]) for u in v] for s, v in orphan_units.items()},
               orphan_segs={s: [dict(id=g["id"], t_start=g["t_start"], t_end=g["t_end"], dur=g["dur_s"], kind_guess=g.get("kind_guess")) for g in v] for s, v in orphan_segs.items()},
               duplicates=dups, faction_audio=fac, kruskal_p=kw, function_audio=fn), open(f"{B}/analysis.json", "w"), ensure_ascii=False, indent=1)
st = collections.Counter((r["src"], r["status"]) for r in res)
for s in SRCS: print(s, {k[1]: v for k, v in st.items() if k[0] == s}, "| Scribe dialog tanpa caption:", len(orphan_units[s]), "| segmen akustik tanpa caption:", len(orphan_segs[s]))
print("duplikat teks:", len(dups)); print("kruskal p:", {k: round(v, 3) for k, v in kw.items()})
print("COMBAT/CMD/UF vs ACK/PREP:", {k: (v["n1"], v["n2"], round(v["med1"], 1), round(v["med2"], 1), v["cliff"], round(v["p_holm"], 3)) for k, v in fn.items()})
