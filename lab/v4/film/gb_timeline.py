# Goebbels "Total War" short: susun timeline absolut. Output longform/goebbels-remake/timeline.json
# Sampel arsip (ARC) diputar setelah beat Stalingrad, VO diam total (brief Dio). Penutup: gemuruh "Ja!" memudar.
import json, subprocess
A = "lab/v4/out/audio/goebbels"
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
FILE = {f"vo_0{i}": f"vo_0{i}_t.wav" for i in range(1, 7)}
FILE["vo_04"] = "vo_04_c.wav"   # v2: kata "live" dibuang (belum terverifikasi siaran langsung)
FILE["vo_05"] = "vo_05_c.wav"   # v2: kalimat "hour of idiocy / fourth floor" dipotong (keputusan Nanda 14 Des)
FILE.update({"ARC": "ARC_Q4_totalkrieg_ja.wav", "ARC_END": "ARC_Q4_crowd_ja.wav"})
gap = 0.45
plan, t = [], 0.35
for n in ["vo_01", "vo_02", "ARC", "vo_03", "vo_04", "vo_05", "vo_06", "ARC_END"]:
    if n == "ARC": t += 0.35                 # napas sebelum sampel
    if n == "vo_03": t -= 1.0                 # VO masuk saat gemuruh memudar jadi gema (overlap ekor ARC)
    if n == "ARC_END": t += 0.6
    d = dur(f"{A}/{FILE[n]}"); plan.append((n, round(t, 3), round(d, 3))); t += d + gap
    if n == "vo_03": t += 0.25
total = round(plan[-1][1] + plan[-1][2] + 1.2, 2)
out = {"total": total, "clips": []}
for n, at, d in plan:
    c = {"name": n, "at": at, "dur": d, "file": FILE[n]}
    if n.startswith("vo_"): c["w"] = [[w["text"], w["start"], w["end"]] for w in json.load(open(f"{A}/{FILE[n][:-4]}.words.json"))]
    out["clips"].append(c)
json.dump(out, open("longform/goebbels-remake/timeline.json", "w"), indent=0)
print(total, [(c["name"], c["at"], round(c["at"] + c["dur"], 2)) for c in out["clips"]])
