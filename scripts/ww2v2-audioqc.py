"""QC audio+sinkron untuk scene uji WW2 v2 (R3). PENDAMPING, bukan pengganti telinga/mata.
Tiga lapis yang tidak boleh saling menggantikan: (1) kebenaran kode, (2) QC teknis, (3) persepsi manusia (checklist manual).
Apa yang DIBUKTIKAN skrip ini:
  - onset audio pada audio FINAL (decode dari MP4, setelah loudnorm+AAC) terhadap waktu event JSON, dengan penanda AMBIGU bila ada cue lain +-250 ms;
  - kilatan gambar dicari HANYA di sekitar posisi layar yang dihitung untuk event itu (scene-math.ts), bukan piksel terang global;
  - true peak, mono fold-down (fase), simulasi speaker ponsel, klik/diskontinuitas, keseimbangan spektrum, kejelasan radio vs SFX.
Yang TIDAK dibuktikan: autentisitas bunyi, kejelasan kata di telinga, rasa sinkron. Pakai: python3 scripts/ww2v2-audioqc.py <video.mp4>"""
import json, subprocess, sys, os, numpy as np
VID = sys.argv[1] if len(sys.argv) > 1 else "out/ww2v2-showcase.mp4"; EV = json.load(open("src/ww2/v2/showcase-events.json")); SR = 48000
def pcm(f, ch=1, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", f] + (["-af", af] if af else []) + ["-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32); return x.reshape(-1, ch) if ch > 1 else x
def env(x, hop_ms=2): h = int(SR * hop_ms / 1000); n = len(x) // h; return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(axis=1) + 1e-12), hop_ms / 1000
A = pcm(VID); AH = pcm(VID, af="highpass=f=1500")  # audio FINAL dari mp4
eh, hs = env(AH); db = 20 * np.log10(eh)
def onset(t0, w=0.15):
    i0, i1 = int(max(0, t0 - w) / hs), int((t0 + w) / hs); seg = db[i0:i1]; k = 6; rise = seg[k:] - seg[:-k]; j = int(rise.argmax()); return (i0 + j + k // 2) * hs, float(rise.max())
cues = json.load(open("out/ww2v2-cues.json"))
AMB = ("wind", "thunder", "footsteps", "tracks", "drone")
def ambiguous(name, t):
    return [c["ev"] or os.path.basename(c["file"]) for c in cues if c["bus"] == "s" and c["ev"] != name and not any(a in c["file"] for a in AMB) and abs(c["t0"] - t) < 0.25]
# gambar: kilatan lokal di sekitar posisi event
subprocess.run(["node", "scripts/ww2v2-eventpos.mjs"], check=True, capture_output=True)
POS = json.load(open("out/ww2v2-eventpos.json"))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VID, "-vf", "fps=30,scale=640:360,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, 360, 640)
def flash(pos, w=0.3, r=34):
    cx, cy = int(pos["x"] / 3), int(pos["y"] / 3); x0, x1, y0, y1 = max(0, cx - r), min(640, cx + r), max(0, cy - r), min(360, cy + r)
    if x1 <= x0 or y1 <= y0: return None, 0
    cnt = (V[:, y0:y1, x0:x1] > 208).sum(axis=(1, 2)).astype(float); d = np.diff(cnt); i0, i1 = int(max(0, pos["t"] - w) * 30), int(min(len(d), (pos["t"] + w) * 30)); k = int(d[i0:i1].argmax())
    return ((i0 + k + 1) / 30, float(d[i0:i1].max())) if d[i0:i1].max() >= 3 else (None, float(d[i0:i1].max()))
rows = []
for p in POS:
    ta, ra = onset(p["t"]); tv, dv = flash(p); amb = ambiguous(p["name"], p["t"])
    rows.append({"event": p["name"], "t_json": p["t"], "t_audio_final": round(ta, 3), "audio_vs_json_ms": round((ta - p["t"]) * 1000), "audio_rise_dB_final": round(ra, 1), "ambigu_dengan": amb,
                 "pos_layar": [round(p["x"]), round(p["y"])], "t_flash_lokal": None if tv is None else round(tv, 3), "flash_delta_px": round(dv), "audio_vs_flash_ms": None if tv is None else round((ta - tv) * 1000)})
# radio vs SFX (stem), band penuh dan simulasi speaker ponsel (350-6000 Hz)
def rad_ratio(af=None):
    rad, sfx = pcm("out/ww2v2-stem-radio.wav", af=af), pcm("out/ww2v2-stem-sfx.wav", af=af); rr = []; steady = []
    for r in EV["radio"]:
        a, b = int((r["t0"] + 0.3) * SR), int((r["t0"] + r["dur"] - 0.3) * SR); w = int(0.1 * SR)
        for i in range(a, b - w, w):
            rv, sv = np.sqrt(np.mean(rad[i:i + w] ** 2)) + 1e-9, np.sqrt(np.mean(sfx[i:i + w] ** 2)) + 1e-9
            if rv > 10 ** (-48 / 20): rr.append(20 * np.log10(rv / sv))
    rr = np.array(rr); return {"median": round(float(np.median(rr)), 1), "p10": round(float(np.percentile(rr, 10)), 1), "min": round(float(rr.min()), 1)}
radio = rad_ratio(); phone = rad_ratio("highpass=f=350,lowpass=f=6000")
S = pcm(VID, ch=2); L, R = S[:, 0], S[:, 1]; mid = (L + R) / 2; avg = np.sqrt((L ** 2 + R ** 2) / 2)
fold = float(20 * np.log10(np.sqrt(np.mean(mid ** 2)) / np.sqrt(np.mean(avg ** 2))))
corr = float(np.corrcoef(L, R)[0, 1])
m = A; dm = np.abs(np.diff(m)); evt = [p["t"] for p in POS]; mask = np.ones(len(dm), bool)
for t in evt: mask[max(0, int((t - 0.03) * SR)):int((t + 0.08) * SR)] = False
clicks = int(((dm > 0.30) & mask).sum())
F = np.abs(np.fft.rfft(m)) ** 2; fr = np.fft.rfftfreq(len(m), 1 / SR); tot = F.sum(); band = lambda a, b: round(float(F[(fr >= a) & (fr < b)].sum() / tot * 100), 1)
e0, _ = env(A[:int(0.5 * SR)], 100); e1, _ = env(A[int(0.5 * SR):int(1.0 * SR)], 100)
tp = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", VID, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
tpv = [l for l in tp.splitlines() if "Peak:" in l][-1].split()[-2]; lufs = [l for l in tp.splitlines() if l.strip().startswith("I:")][-1].split()[1]
out = {"video": VID, "events": rows, "radio_over_sfx_dB_fullband": radio, "radio_over_sfx_dB_phone_350_6000Hz": phone, "true_peak_dBTP": tpv, "integrated_LUFS": lufs, "mono_foldown_dB": round(fold, 2), "LR_correlation": round(corr, 3),
       "clicks_outside_events": clicks, "energy_pct": {"<250Hz": band(0, 250), "250-2k": band(250, 2000), "2k-8k": band(2000, 8000), ">8k": band(8000, 24000)}, "first_0.5s_rms_dBFS": round(float(20 * np.log10(np.sqrt(np.mean(A[:int(0.5 * SR)] ** 2)) + 1e-9)), 1)}
json.dump(out, open("out/ww2v2-audioqc.json", "w"), indent=1, ensure_ascii=False)
print(f"{'event':20s} {'JSON':>6s} {'audio':>7s} {'dA-JSON':>8s} {'naik dB':>8s} {'flash':>7s} {'dA-flash':>9s}  ambigu")
for r in rows: print(f"{r['event']:20s} {r['t_json']:6.2f} {r['t_audio_final']:7.3f} {r['audio_vs_json_ms']:6d}ms {r['audio_rise_dB_final']:7.1f} {str(r['t_flash_lokal']):>7s} {str(r['audio_vs_flash_ms']) + ('ms' if r['audio_vs_flash_ms'] is not None else ''):>9s}  {', '.join(r['ambigu_dengan']) or '-'}")
print("radio vs SFX penuh :", radio); print("radio vs SFX ponsel:", phone)
print("true peak", tpv, "dBTP | LUFS", lufs, "| mono fold-down", round(fold, 2), "dB | korelasi L/R", round(corr, 3), "| klik di luar event:", clicks, "| energi:", out["energy_pct"], "| 0,5 dtk pertama:", out["first_0.5s_rms_dBFS"], "dBFS")
