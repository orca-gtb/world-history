"""PHASE 1B: gabung bacaan frame (read/<src>.tsv, VISUAL) + timestamp segmen -> phase1b/lines.json (gitignored).
Wehrmacht dibaca dengan penomoran segmen v1 (segments-wehrmacht-v1.json); sumber lain v2."""
import csv, json
B = "voice-library/reference/phase1b"; SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
SEGF = {"wehrmacht": "segments-wehrmacht-v1.json"}
EXTRA = {("wehrmacht", "X01"): (311.0, 323.0), ("ostheer", "T01"): (1.5, 11.0), ("ostheer", "X01"): (70.0, 75.0), ("ostheer", "S38b"): (287.5, 292.5),
         ("us", "T01"): (1.5, 15.0), ("us", "S02b"): (38.5, 43.0), ("us", "S11b"): (99.5, 104.0), ("us", "X01"): (238.0, 245.0),
         ("soviet", "T01"): (21.0, 29.0), ("soviet", "X01"): (77.5, 83.5), ("active", "T01"): (1.5, 12.0), ("active", "S31b"): (169.5, 175.5), ("active", "S32b"): (187.0, 191.5)}
VID = {"wehrmacht": "9546b928 (All Wehrmacht Unit Voiceovers, 360p)", "ostheer": "eb697f95 (All Ostheer Unit Voiceovers, 360p)", "us": "16baa7ce (All U.S. Unit Voiceovers, 360p)",
       "soviet": "c105e641 (All Soviet Unit Voiceovers, 360p)", "active": "45f4e75d (Active Skill Voicelines, 360p)"}
out = []
for s in SRCS:
    seg = json.load(open(f"{B}/{SEGF.get(s, f'segments-{s}.json')}"))["segments"]
    for r in csv.DictReader(open(f"{B}/read/{s}.tsv"), delimiter="\t"):
        k = r["seg"]
        if (s, k) in EXTRA: t0, t1 = EXTRA[(s, k)]; how = "cek frame manual (±1 dtk)"
        else:
            i = int(k[1:]) - 1; t0, t1 = seg[i]["t0"], seg[i]["t1"]; how = "deteksi segmen 5 fps (±0.4 dtk; tepi fade)"
        out.append(dict(id=f"{s}-v{k}", src=s, video=VID[s], seg=k, t0=t0, t1=t1, timing=how, **{x: r[x] for x in r if x != "seg"}))
out.sort(key=lambda d: (SRCS.index(d["src"]), d["t0"]))
json.dump(out, open(f"{B}/lines.json", "w"), ensure_ascii=False, indent=1)
vl = [o for o in out if o["kind"] == "VOICELINE"]
print("total baris", len(out), "voice line", len(vl))
for o in vl: print(o["id"], f'{o["t0"]:.1f}', o["text_orig"][:60], "|", o["card_visual"][:45])
