# Villers-Bocage short: susun timeline absolut (detik) dari klip VO + radio. Output longform/villers-bocage/timeline.json
import json, subprocess
A = "lab/v4/out/audio/vb"
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
# (nama, mulai absolut). Jeda dipilih untuk napas + kartu judul + 0,5 dtk sunyi sebelum vo_11.
# v3 (8 Des 2026): dua "kantong film" tanpa narator. A = radio skuadron Inggris santai sebelum O'Connor (+4,3 dtk);
# B = interkom Tiger diperpanjang dengan loader "Geladen!" (R2_tiger_comp.wav, +1,12 dtk).
SA, SB = 4.30, 3.89 - 2.77
PLAN = [("vo_01",0.70),("vo_02",12.90),("vo_03",33.40),("vo_04",48.90),("NET_A1",59.35),("NET_A2",62.85),("R1_oconnor",61.00+SA),("vo_06",66.90+SA),
        ("vo_07",70.50+SA),("vo_08",84.00+SA),("R2_tiger",98.40+SA),("vo_10",101.60+SA+SB),("vo_11",114.10+SA+SB),("vo_12",137.30+SA+SB)]
FILE = {"R2_tiger": "R2_tiger_comp.wav", "NET_A1": "NET_A1_giles.mp3", "NET_A2": "NET_A2_matt.mp3"}
TEXT = {"NET_A1":"Hello all stations Able. Halt where you are. Over.", "NET_A2":"Able Two. Halted. Over.","R1_oconnor":"For Christ's sake get a move on! There's a Tiger running alongside us fifty yards away!",
        "R2_tiger":"Treffer! Nächstes Ziel… Geladen! Feuer!"}
out = {"total": round(151.5 + SA + SB, 3), "clips": []}
for n, at in PLAN:
    fn = FILE.get(n, n + ".mp3"); c = {"name": n, "at": round(at, 3), "dur": round(dur(f"{A}/{fn}"), 3), "file": fn}
    try: c["w"] = [[w["text"], w["start"], w["end"]] for w in json.load(open(f"{A}/{n}.words.json"))]
    except FileNotFoundError: c["text"] = TEXT[n]
    out["clips"].append(c)
for a, b in zip(out["clips"], out["clips"][1:]): assert a["at"] + a["dur"] < b["at"], (a["name"], b["name"])
json.dump(out, open("longform/villers-bocage/timeline.json", "w"), indent=0)
print([(c["name"], c["at"], round(c["at"] + c["dur"], 2)) for c in out["clips"]])
