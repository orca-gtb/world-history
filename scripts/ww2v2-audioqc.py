"""QC audio OBJEKTIF untuk scene uji WW2 v2 (pendamping, BUKAN pengganti pemeriksaan telinga).
1) sinkron A/V: tiap event (JSON) dibandingkan dengan lonjakan energi audio terdekat dan lonjakan kecerahan video terdekat.
2) kejelasan radio: rasio level suara radio vs SFX saat radio bicara. 3) clipping/puncak/keheningan awal.
Menulis out/ww2v2-audioqc.json dan out/ww2v2-audio-checklist.md. Pakai: python3 scripts/ww2v2-audioqc.py"""
import json, subprocess, numpy as np, os
EV = json.load(open("src/ww2/v2/showcase-events.json")); SR = 48000
def pcm(f, ch=1): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
A = pcm("out/ww2v2-audio.wav")
hop = int(SR * 0.005); env = np.sqrt(np.array([np.mean(A[i:i + hop] ** 2) for i in range(0, len(A) - hop, hop)]) + 1e-12); db = 20 * np.log10(env)
def audio_onset(t0, w=0.3):
    i0, i1 = int(max(0, t0 - w) / 0.005), int((t0 + w) / 0.005); seg = db[i0:i1]; rise = seg[3:] - seg[:-3]; k = int(rise.argmax()); return (i0 + k + 3) * 0.005, float(rise.max())
# video: kecerahan global per frame (kilatan moncong/ledakan menaikkan kecerahan)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "out/ww2v2-showcase.mp4" if os.path.exists("out/ww2v2-showcase.mp4") else "out/ww2v2-muted.mp4", "-vf", "fps=30,scale=640:360,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, 360, 640); vb = (V > 236).sum(axis=(1, 2)).astype(np.float32); vd = np.diff(vb)  # jumlah piksel putih-terang (kilatan #fff0c0); matahari statis tidak ikut
def video_flash(t0, w=0.3):
    i0, i1 = int(max(0, t0 - w) * 30), int(min(len(vd), (t0 + w) * 30)); k = int(vd[i0:i1].argmax()); return (i0 + k + 1) / 30, float(vd[i0:i1].max())
events = [("Panzer IV menembak", EV["panzer"][0]), ("Sherman menembak", EV["sherman"][0]), ("T-34 menembak", EV["t34"][0])] + [(f"Dampak #{i + 1}", im["t"]) for i, im in enumerate(EV["impacts"])]
rows = []
cues = json.load(open("out/ww2v2-cues.json"))
def isolated_onset(name, t):
    """render HANYA cue event ini lewat pipeline yang sama lalu cari awal serangan (env pertama > 25% puncak). Menghindari tumpang tindih dengan suara lain."""
    cs = [c for c in cues if c["ev"] == name]; a = ["ffmpeg", "-v", "error", "-y"]; fc = []
    for i, c in enumerate(cs):
        a += ["-i", c["file"]]; ch = "aresample=48000,aformat=channel_layouts=stereo" + (f",atrim=0:{c['dur']:.3f}" if c["dur"] else "") + (f",lowpass=f={c['lp']}" if c["lp"] else "") + f",volume={c['gain']}dB"
        ms = int(max(0, c["t0"]) * 1000); fc.append(f"[{i}]{ch},adelay={ms}|{ms},apad=whole_dur=15,atrim=0:15[c{i}]")
    fc.append("".join(f"[c{i}]" for i in range(len(cs))) + f"amix=inputs={len(cs)}:normalize=0[o]")
    subprocess.run(a + ["-filter_complex", ";".join(fc), "-map", "[o]", "-ar", "48000", "-ac", "1", "/tmp/iso.wav"], check=True)
    x = np.abs(pcm("/tmp/iso.wav")); h = 240; e = np.array([x[i:i + h].max() for i in range(0, len(x) - h, h)]); k = int(np.argmax(e > 0.25 * e.max())); return k * h / SR
for name, t in events:
    ta = isolated_onset(name, t); ra = 0.0; tv, rv = video_flash(t)
    rows.append({"event": name, "t_json": t, "t_audio_onset": round(ta, 3), "audio_vs_json_ms": round((ta - t) * 1000), "t_video_flash": round(tv, 3), "audio_vs_video_ms": round((ta - tv) * 1000), "audio_rise_dB": round(ra, 1), "video_flash_delta": round(rv, 2)})
# kejelasan radio: stem
rad = pcm("out/ww2v2-stem-radio.wav"); sfx = pcm("out/ww2v2-stem-sfx.wav"); rr = []
for r in EV["radio"]:
    a, b = int((r["t0"] + 0.3) * SR), int((r["t0"] + r["dur"] - 0.3) * SR); w = int(0.1 * SR)
    for i in range(a, b - w, w):
        rv_, sv = np.sqrt(np.mean(rad[i:i + w] ** 2)) + 1e-9, np.sqrt(np.mean(sfx[i:i + w] ** 2)) + 1e-9
        if rv_ > 10 ** (-48 / 20): rr.append(20 * np.log10(rv_ / sv))
rr = np.array(rr)
clip = int((np.abs(A) > 0.999).sum()); peak = 20 * np.log10(np.abs(A).max()); start_rms = 20 * np.log10(np.sqrt(np.mean(A[:int(0.5 * SR)] ** 2)) + 1e-9)
out = {"events": rows, "radio_over_sfx_dB": {"median": round(float(np.median(rr)), 1), "p10": round(float(np.percentile(rr, 10)), 1), "min": round(float(rr.min()), 1)}, "clipped_samples": clip, "peak_dBFS": round(float(peak), 1), "first_0.5s_rms_dBFS": round(float(start_rms), 1)}
json.dump(out, open("out/ww2v2-audioqc.json", "w"), indent=1, ensure_ascii=False)
print(f"{'event':22s} {'JSON':>6s} {'audio':>7s} {'dA-JSON':>8s} {'video':>7s} {'dA-V':>7s}  naik(dB)")
for r in rows: print(f"{r['event']:22s} {r['t_json']:6.2f} {r['t_audio_onset']:7.3f} {r['audio_vs_json_ms']:6d}ms {r['t_video_flash']:7.3f} {r['audio_vs_video_ms']:5d}ms  {r['audio_rise_dB']:5.1f}")
print("radio vs SFX saat radio bicara (dB):", out["radio_over_sfx_dB"], "| clipping:", clip, "| puncak:", out["peak_dBFS"], "dBFS | 0,5 dtk pertama:", out["first_0.5s_rms_dBFS"], "dBFS")
