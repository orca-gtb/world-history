"""Gabungkan transkrip EKSTERNAL (ElevenLabs Scribe JSON atau SRT/VTT dari Whisper lokal) ke segmen referensi lewat tumpang tindih waktu.
Masukan: file transkrip per sumber (bernama <sumber>.json atau <sumber>.srt) di voice-library/reference/transcripts_external/. Keluaran: voice-library/reference/transcripts/<sumber>.json (format sama dengan voicelib-transcribe.py).
Scribe JSON dikenali dari kunci 'words' (start/end detik); SRT dari baris waktu. Pakai: python3 scripts/voicelib-merge-transcripts.py"""
import json, os, re, glob
seg = json.load(open("voice-library/metadata/reference-segments.json"))["segments"]; os.makedirs("voice-library/reference/transcripts", exist_ok=True)
def srt(f):
    out = []
    for blk in re.split(r"\n\s*\n", open(f, encoding="utf-8").read().strip()):
        L = blk.strip().splitlines(); m = next((re.match(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)", l) for l in L if "-->" in l), None)
        if m: g = list(map(int, m.groups())); out.append({"w": " ".join(l for l in L if "-->" not in l and not l.strip().isdigit()), "t0": g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, "t1": g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000})
    return out
for f in sorted(glob.glob("voice-library/reference/transcripts_external/*")):
    src = os.path.basename(f).split(".")[0]; words = srt(f) if f.endswith((".srt", ".vtt")) else [{"w": w["text"], "t0": w["start"], "t1": w["end"]} for w in json.load(open(f)).get("words", []) if w.get("type", "word") == "word"]
    out = {}
    for s in [s for s in seg if s["source"] == src]:
        ws = [w for w in words if w["t1"] > s["t_start"] - 0.1 and w["t0"] < s["t_end"] + 0.1]
        out[s["id"]] = {"t_start": s["t_start"], "t_end": s["t_end"], "kind_guess": s["kind_guess"], "language": "?", "text": " ".join(w["w"].strip() for w in ws).strip(), "words": ws, "model": "external"}
    json.dump(out, open(f"voice-library/reference/transcripts/{src}.json", "w"), indent=1, ensure_ascii=False); print(src, sum(1 for v in out.values() if v["text"]), "segmen berisi teks dari", len(out))
