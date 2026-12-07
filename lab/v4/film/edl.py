#!/usr/bin/env python3
"""EDL film utuh Bagration (8 Des 2026). Panjang beat = 0,6 lead + VO + 1,2 ekor (vo_timing.json).
Segmen: (sumber, in, durasi|None). None = isi sisa beat. Sumber:
  'mb_X'          beat peta; in = detik beat-relatif (ditambah offset beat bila mode lintas beat)
  'sc04' dll      klip MODE B (render 30 fps); opsi ts=… = render ulang gerak lambat mulus (BSC_TS), sp=… = setpts ringan
Keluaran: lab/v4/film/edl.json (dipakai render_jobs.sh dan assemble.py)."""
import json, os
R = os.path.dirname(os.path.abspath(__file__)) + "/../../.."
T = json.load(open(R + "/lab/v4/scenes/vo_timing.json"))
L = {int(k): v["L"] for k, v in T.items()}
def K(n, kw):
    s = T[str(n)]; i = s["text"].lower().find(kw.lower()); assert i >= 0, (n, kw); return 0.6 + s["vo"] * i / len(s["text"])
MB = {"vitebsk": [18, 19], "bob": [21, 22], "minsk": [25, 26]}
def base(mode, n):
    b = MB.get(mode, [n]); return sum(L[m] for m in b[:b.index(n)])
M = lambda mode, a: ("mb_" + mode, a)
# beat -> [(src, in, dur, opts)]
E = {
 1: [("sc01", 4.5, 5.5, {}), ("b11", 0, None, {"sp": 1.25})],
 2: [("b12", 0, K(2, "Historians") - 0.6, {"ts": 0.61}), ("mb_torn", "cont", None, {})],
 3: [("wra", 0, K(3, "What the Germans"), {"ts": 0.43}), ("b13", 0, None, {"ts": 0.52})],
 4: [("mb_khatyn", 0, 22.0, {}), ("trzoomv", 0, 6.0, {}), ("b13b", 0, None, {})],
 5: [("mb_steps", 0, K(5, "It starts") - 9.2, {}), ("b14", 0, None, {"sp": 1})],
 6: [("sc03b", 0, 9.0, {"ts": 0.72}), ("mb_plan", "cont", None, {})],
 7: [("mb_south", 0, None, {})],
 8: [("mb_decoy", 0, 9.5, {}), ("tb2d", 0, 10.0, {}), ("mb_decoy", "cont", None, {})],
 9: [("mb_fronts", 0, None, {})],
 10: [("sc03", 0, 10.0, {}), ("mb_rail", "cont", K(10, "Trains stopped") - 10.0, {}), ("b11", 0.8, None, {})],
 11: [("mb_marsh", 0, K(11, "Engineers"), {}), ("sc06", 0, None, {"ts": 0.8})],
 12: [("mb_date", 0, None, {})],
 13: [("mb_assault", 0, None, {})],
 14: [("sc04", 0, 10.0, {}), ("sc04b", 0, 10.0, {}), ("p2d", 0, 10.0, {}), ("art2d", 5.0, None, {})],
 15: [("sc08", 0, None, {"ts": 0.69})],
 16: [("mb_fester", 0, None, {})],
 17: [("sc03b", 0.5, 10.0, {"ts": 0.72}), ("mb_hold", "cont", None, {})],
 18: [("mb_vitebsk", 0, None, {})], 19: [("mb_vitebsk", 0, None, {})],
 20: [("mb_orsha", 0, None, {})],
 21: [("mb_bob", 0, K(21, "Inside the pocket"), {}), ("sc07", 0, 14.0, {"ts": 0.71}), ("mb_bob", "cont", None, {})],
 22: [("mb_bob", 0, None, {})],
 23: [("mb_race", 0, None, {})],
 24: [("mb_b1812", 0, K(24, "Now another"), {}), ("sc08b", 0, K(24, "Borisov fell") - K(24, "Now another"), {}), ("mb_b1812", "cont", None, {})],
 25: [("mb_minsk", 0, None, {})],
 26: [("sc09b", 0, 11.0, {"ts": 0.91}), ("mb_minsk", "cont", None, {})],
 27: [("isomap", 0, None, {"sp": 0.5})],
 28: [("mb_parade", 0, 10.0, {}), ("sc10", 0, 13.0, {"ts": 0.66}), ("mb_parade", "cont", None, {})],
 29: [("sc10", 0, None, {"ts": 0.66, "news": 1})],
 30: [("mb_toll", 0, None, {})],
 31: [("mb_vistula", 0, None, {})],
 32: [("sc03b", 0, K(32, "Soviet archives"), {"ts": 0.72}), ("mb_cold", "cont", None, {})],
 33: [("mb_dday", 0, K(33, "dummy tanks"), {}), ("tb2d", 6.0, K(33, "swamp shoes") - K(33, "dummy tanks"), {}), ("sc06", 3.0, K(33, "prisoners walking") - K(33, "swamp shoes"), {}), ("sc10", 2.0, None, {"ts": 0.66})],
 34: [("mb_end", 0, None, {})],
 # tambahan 7 Des (film 20+ menit): beat VO bersumber, mode peta baru
 35: [("mb_twoblows", 0, None, {})],
 36: [("mb_reserve", 0, None, {})],
 37: [("mb_model", 0, None, {})],
 38: [("mb_partisans", 0, K(38, "some had set"), {}), ("b11", 4.0, K(38, "One detachment") - K(38, "some had set"), {}), ("mb_partisans", "cont", None, {})],
}
ORDER = list(range(1, 12)) + [35] + list(range(12, 22)) + [36, 22, 37] + list(range(23, 28)) + [38] + list(range(28, 35))
L[34] = 20.0
# JEDA DIALOG (pre-roll, narasi diam): adegan + cue dramatisasi. Waktu cue relatif awal pre-roll.
SUB = {"R-01": "...front broken through... we're surrounded... come in!", "S-00": "Battery, stand to!", "S-04": "Battery! Sight one-twenty, deflection thirty-four fifteen! High explosive... Load!",
  "S-05": "Battery... fire!", "R-02": "Corps command post, Vitebsk. The Russians are through to the north and south. We are surrounded. Request orders to break out!",
  "S-03": "Quiet... move.", "R-04": "Enemy tank, two o'clock! T-34 breaking through the treeline! Wolfgang, traverse right! Load AP... quick, quick!",
  "R-06": "This is One, enemy column on the highway! Going in to attack! Cover my tail!", "R-05": "Attention! Ilyushins low over the highway! I'm attacking from above!",
  "R-03": "Tanks, ten o'clock! Eight hundred! ... Fire! ... More of them coming!", "S-02": "Forward, to Minsk! For the Motherland!"}
LANG = {"R": "GERMAN", "S": "RUSSIAN"}
PRE = {
 1: ([("sc01", 0, 4.5, {})], [("R-01", 0.4)]),
 14: ([("art2d", 0, 12.4, {"sp": 1.2})], [("S-00", 0.4), ("S-04", 2.6), ("S-05", 10.3)]),
 18: ([("sc04b", 0, 8.4, {})], [("R-02", 0.5)]),
 21: ([("sc06", 0, 4.6, {"ts": 0.8})], [("S-03", 1.6)]),
 22: ([("sc07", 1.0, 8.8, {})], [("R-04", 0.4)]),
 23: ([("sc08", 0, 12.2, {"ts": 0.69}), ("sc09", 0, 9.2, {})], [("R-06", 0.4), ("R-05", 6.1), ("R-03", 12.6), ("S-02", 18.0)]),
}
for k in ("R-06", "R-05", "R-03", "R-02", "R-01"): pass
out, t0 = [], 0.0
for n in ORDER:
    pre, cues = PRE.get(n, ([], []))
    psegs = [{"src": a, "in": b, "dur": c, **o} for a, b, c, o in pre]; P = sum(x["dur"] for x in psegs)
    cl = [{"cue": c, "t": round(t0 + tt, 3), "sub": SUB[c], "lang": LANG[c[0]]} for c, tt in cues]
    t0 += P
    segs, acc = [], 0.0
    for i, (src, a, d, o) in enumerate(E[n]):
        if d is None: d = L[n] - acc
        if a == "cont": a = acc            # peta melanjutkan waktu beat (cutaway menutup bagian tengahnya)
        if src.startswith("mb_"): a += base(src[3:], n)
        segs.append({"src": src, "in": round(a, 3), "dur": round(d, 3), **o}); acc += d
    assert abs(acc - L[n]) < 1e-6, (n, acc, L[n])
    out.append({"beat": n, "id": T[str(n)]["id"] if str(n) in T else "END", "pre_t0": round(t0 - P, 3), "pre": psegs, "pre_cues": cl, "t0": round(t0, 3), "L": round(L[n], 3), "segs": segs}); t0 += L[n]
json.dump(out, open(R + "/lab/v4/film/edl.json", "w"), indent=1)
print(f"total {t0:.1f} s = {int(t0 // 60)}:{t0 % 60:04.1f}")
# daftar job render
jobs = {}
for b in out:
    for s in b["pre"] + b["segs"]:
        if s["src"].startswith("mb_"): jobs.setdefault(s["src"], []).append((s["in"], s["in"] + s["dur"]))
        elif "ts" in s: jobs.setdefault(f'{s["src"]}@{s["ts"]}', [])
with open(R + "/lab/v4/film/jobs2.txt", "w") as f:
    for k, rr in jobs.items():
        if k.startswith("mb_"):
            for a, b2 in rr: f.write(f"{k} {a:.3f} {b2:.3f}\n")
        else: f.write(f"{k.split('@')[0]} ts {k.split('@')[1]}\n")
print(open(R + "/lab/v4/film/jobs2.txt").read())
