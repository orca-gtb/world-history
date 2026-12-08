# Villers-Bocage short: susun timeline absolut (detik) dari klip VO + radio. Output longform/villers-bocage/timeline.json
import json, subprocess
A = "lab/v4/out/audio/vb"
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
# (nama, mulai absolut). Jeda dipilih untuk napas + kartu judul + 0,5 dtk sunyi sebelum vo_11.
PLAN = [("vo_01",0.70),("vo_02",12.90),("vo_03",33.40),("vo_04",48.90),("R1_oconnor",61.00),("vo_06",66.90),
        ("vo_07",70.50),("vo_08",84.00),("R2_tiger",98.40),("vo_10",101.60),("vo_11",114.10),("vo_12",137.30)]
TEXT = {"R1_oconnor":"For Christ's sake get a move on! There's a Tiger running alongside us fifty yards away!",
        "R2_tiger":"Treffer! Nächstes Ziel… Feuer!"}
out = {"total": 151.5, "clips": []}
for n, at in PLAN:
    c = {"name": n, "at": at, "dur": round(dur(f"{A}/{n}.mp3"), 3)}
    try: c["w"] = [[w["text"], w["start"], w["end"]] for w in json.load(open(f"{A}/{n}.words.json"))]
    except FileNotFoundError: c["text"] = TEXT[n]
    out["clips"].append(c)
for a, b in zip(out["clips"], out["clips"][1:]): assert a["at"] + a["dur"] < b["at"], (a["name"], b["name"])
json.dump(out, open("longform/villers-bocage/timeline.json", "w"), indent=0)
print([(c["name"], c["at"], round(c["at"] + c["dur"], 2)) for c in out["clips"]])
