#!/usr/bin/env python3
"""Rakit film utuh Bagration dari lab/v4/film/edl.json (8 Des 2026). LAB SAJA, hasil tidak di-commit.
  python3 lab/v4/film/assemble.py video   -> segmen video + concat (subtitle dialog + label DRAMATISATION)
  python3 lab/v4/film/assemble.py audio   -> mix numpy: VO + dialog + ambience + SFX (duck di bawah narasi)
  python3 lab/v4/film/assemble.py mux     -> loudnorm 2-pass (-14 LUFS, TP -1) + mux -> lab/v4/out/film/bagration_film_vN.mp4
"""
import json, os, sys, subprocess, re, hashlib
import numpy as np
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../..")
os.chdir(R)
E = json.load(open("lab/v4/film/edl.json"))
T = json.load(open("lab/v4/scenes/vo_timing.json"))
OUT = "lab/v4/out/film"; SEG = OUT + "/seg"; os.makedirs(SEG, exist_ok=True)
FPS, SR = 30, 48000
AU = "lab/v4/out/audio/eleven_7des/"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"; FONTB = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
TOTAL = E[-1]["t0"] + E[-1]["L"]

def run(a): subprocess.run(a, check=True)
def srcfile(s):
    m = s["src"]
    if m.startswith("mb_"): return f"lab/v4/out/scenes/{m}/{m}_r{s['in']:.3f}_silent.mp4", 0.0
    if m == "isomap": return "lab/v4/out/map/isomap_silent.mp4", s["in"]
    if "ts" in s: return f"lab/v4/out/scenes/{m}/{m}_ts{s['ts']}_silent.mp4", s["in"]
    return f"lab/v4/out/scenes/{m}/{m}_silent.mp4", s["in"]

def timeline():
    """[(t_start, seg)] untuk semua segmen (pre-roll + beat) berurutan."""
    tl = []
    for b in E:
        t = b["pre_t0"]
        for s in b["pre"]: tl.append((t, s, b)); t += s["dur"]
        t = b["t0"]
        for s in b["segs"]: tl.append((t, s, b)); t += s["dur"]
    return tl

def cues():
    return [c for b in E for c in b["pre_cues"]]

# ---------------- VIDEO ----------------
def video():
    tl, C, files = timeline(), cues(), []
    for i, (t, s, b) in enumerate(tl):
        f0, f1 = round(t * FPS), round((t + s["dur"]) * FPS); n = f1 - f0
        path, a = srcfile(s)
        if not os.path.exists(path): raise SystemExit("HILANG: " + path)
        vf = [f"trim=start={a:.3f}", "setpts=PTS-STARTPTS"]
        if "sp" in s: vf.append(f"setpts={s['sp']}*PTS")
        vf += [f"fps={FPS}", "scale=1280:720", f"tpad=stop_mode=clone:stop_duration={s['dur'] + 2:.2f}", f"trim=end_frame={n}"]
        if s.get("news"):   # gaya newsreel: hitam-putih, butiran, judder 16 fps, vinyet
            vf += ["hue=s=0", "eq=contrast=1.25:brightness=-0.03", "noise=alls=22:allf=t", "fps=16", f"fps={FPS}", "vignette=PI/4"]
        # subtitle dialog + label DRAMATISATION untuk cue yang jatuh di segmen ini
        for c in C:
            dur = cue_len(c["cue"]); a0, a1 = c["t"] - t, c["t"] - t + dur + 0.6
            if a1 < 0 or a0 > s["dur"]: continue
            tf = f"{SEG}/sub_{c['cue']}.txt"; open(tf, "w").write(wrap(c["sub"]))
            lf = f"{SEG}/lab_{c['cue']}.txt"; open(lf, "w").write(f"DRAMATISATION · {c['lang']}")
            en = f"between(t,{max(0, a0):.2f},{a1:.2f})"
            vf.append(f"drawtext=fontfile={FONTB}:textfile={tf}:fontsize=30:fontcolor=white:line_spacing=8:x=(w-text_w)/2:y=h-128-text_h:box=1:boxcolor=black@0.55:boxborderw=12:enable='{en}'")
            vf.append(f"drawtext=fontfile={FONT}:textfile={lf}:fontsize=18:fontcolor=white@0.85:x=w-text_w-28:y=104:box=1:boxcolor=black@0.45:boxborderw=6:enable='{en}'")
        out = f"{SEG}/s{i:03d}.mp4"
        key = hashlib.md5((json.dumps(s, sort_keys=True) + path + str(os.path.getmtime(path)) + ",".join(vf)).encode()).hexdigest()[:10]
        if not (os.path.exists(out) and open(out + ".key").read() == key if os.path.exists(out + ".key") else False):
            run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vf", ",".join(vf), "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), out])
            open(out + ".key", "w").write(key)
        files.append(out)
    open(SEG + "/list.txt", "w").write("".join(f"file '{os.path.basename(f)}'\n" for f in files))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", SEG + "/list.txt", "-c", "copy", OUT + "/video.mp4"])
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", OUT + "/video.mp4"]))
    print(f"video {d:.2f} s (EDL {TOTAL:.2f}), {len(files)} segmen")

def wrap(s, n=58):
    w, lines, cur = s.split(), [], ""
    for x in w:
        if len(cur) + len(x) + 1 > n: lines.append(cur); cur = x
        else: cur = (cur + " " + x).strip()
    lines.append(cur); return "\n".join(lines)

def cue_file(c):
    for suf in ("_radio.wav", "_intercom.wav", ".mp3"):
        if os.path.exists(AU + c + suf): return AU + c + suf
    raise SystemExit("cue hilang " + c)
def cue_len(c): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", cue_file(c)]))

# ---------------- AUDIO ----------------
_cache = {}
def load(path, lufs=None, peak=None, af=""):
    k = (path, lufs, peak, af)
    if k in _cache: return _cache[k]
    flt = []
    if af: flt.append(af)
    if lufs is not None: flt.append(f"loudnorm=I={lufs}:TP=-2:LRA=15")
    flt.append(f"aresample={SR}")
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(flt), "-ac", "2", "-f", "f32le", "-"])
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    if peak is not None and len(x): x *= (10 ** (peak / 20)) / (np.abs(x).max() + 1e-9)
    _cache[k] = x; return x

def place(buf, x, t, g=1.0, fi=0.0, fo=0.0, dur=None, loop=False):
    i0 = int(round(t * SR))
    if dur is not None:
        n = int(dur * SR)
        if loop and len(x) < n: x = np.tile(x, (n // len(x) + 1, 1))
        x = x[:n]
    x = x.copy() * g
    if fi > 0: k = min(len(x), int(fi * SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo > 0: k = min(len(x), int(fo * SR)); x[len(x) - k:] *= np.linspace(1, 0, k)[:, None]
    if i0 < 0: x = x[-i0:]; i0 = 0
    j = min(len(buf), i0 + len(x)); buf[i0:j] += x[:j - i0]

def db(v): return 10 ** (v / 20)

def audio():
    N = int((TOTAL + 1) * SR)
    vo, dlg, bed, sfx = (np.zeros((N, 2), np.float32) for _ in range(4))
    # narasi
    for b in E:
        if b["id"] == "END": continue
        place(vo, load(f"out/vo/vo_{b['beat']:02d}.mp3", lufs=-16), b["t0"] + 0.6)
    # dialog (dramatisasi)
    for c in cues():
        place(dlg, load(cue_file(c["cue"]), lufs=-17), c["t"])
    # bed + sfx per segmen
    rng = np.random.default_rng(7)
    AMB = lambda n: AU + n + ".mp3"
    S = lambda n: AU + n + ".mp3"
    for t, s, b in timeline():
        m, d = s["src"], s["dur"]
        mp = lambda f, g, **k: place(bed, load(f, lufs=-30), t, db(g), fi=0.4, fo=0.4, dur=d, loop=True, **k)
        fx = lambda f, at, g=-8, **k: place(sfx, load(S(f), peak=-3), t + at, db(g), fo=0.05, **k) if at < d else None
        if m.startswith("mb_") or m in ("wra", "b12", "b13", "isomap", "sc03", "sc03b"):
            mp(AMB("AMB-02_mesin_tik"), -12)
        elif m in ("sc01", "b11"):
            mp(AMB("AMB-01_rel_malam"), +4)
            if m == "b11":
                for bt in (1.2, 4.3, 7.0, 8.3): fx("SFX-15", (bt - s["in"]) * s.get("sp", 1), -16, ) if bt >= s["in"] else None
        elif m in ("b13b", "trzoomv"): mp(AMB("AMB-07_desa_hangus"), +2)
        elif m in ("sc06",): mp(AMB("AMB-05_rawa"), 0)
        elif m == "sc04b": mp(AMB("AMB-06_bunker"), -6); [fx("SFX-15", k * 2.3 + 0.7, -22) for k in range(int(d / 2.3))]
        elif m == "sc10":
            mp(AMB("AMB-03_parade"), 0 if not s.get("news") else -4)
        elif m == "tb2d": fx("SFX-42", 0.8, -10); fx("SFX-41", 5.5, -10); mp(AMB("AMB-05_rawa"), -14)
        elif m == "art2d":
            sp = s.get("sp", 1)
            seq = [("SFX-18", 0.2), ("SFX-10", 2.2), ("SFX-11", 4.4), ("SFX-12", 5.6), ("SFX-13", 6.8), ("SFX-14", 7.8), ("SFX-17", 9.0), ("SFX-15", 11.6), ("SFX-16", 13.6)] if b["pre"] and s in b["pre"] else [("SFX-15", 0.3), ("SFX-16", 2.2)]
            for f, at in seq: fx(f, at, -6 if f == "SFX-15" else -10)
        elif m == "sc04":
            for k in range(14): fx("SFX-15", k * 0.72 + rng.uniform(0, 0.4), -9 - rng.uniform(0, 8))
        elif m == "p2d": fx("SFX-20", 0.2, -12); fx("SFX-23", 3.0, -8); fx("SFX-23", 7.2, -10)
        elif m == "sc07": fx("SFX-20", 0.3, -12); fx("SFX-22", 3.0, -12); fx("SFX-23", 5.5, -9); mp(AMB("AMB-06_bunker"), -14)
        elif m == "sc08": fx("SFX-30", 0.5, -8); fx("SFX-32", 4.0, -10); fx("SFX-31", 6.5, -9); fx("SFX-30", 9.5, -10); fx("SFX-34", 11.5, -12)
        elif m == "sc09": fx("SFX-20", 0.2, -9); fx("SFX-21", 3.4, -12); fx("SFX-20", 6.0, -11); fx("SFX-22", 7.5, -13)
        elif m == "sc09b": mp(AMB("AMB-07_desa_hangus"), 0)
        elif m == "sc08b": mp(AMB("AMB-05_rawa"), -6); fx("SFX-20", 1.0, -18)
        elif m == "b14":
            for f, at, g in (("SFX-15", 0.3, -8), ("SFX-20", 1.5, -12), ("SFX-30", 2.8, -9), ("SFX-31", 3.6, -9), ("SFX-23", 4.4, -10)): fx(f, at, g)
            place(bed, load(AMB("AMB-03_parade"), lufs=-30), t + 5.2, 1.0, fi=0.3, fo=0.3, dur=2.8)
        elif m == "sc02": fx("SFX-42", 1.0, -10)
    # truk penyiram di parade (beat 28 "street-cleaning")
    b28 = next(b for b in E if b["beat"] == 28); s28 = T["28"]; i = s28["text"].lower().find("street-cleaning")
    place(bed, load(AU + "AMB-04_truk_penyiram.mp3", lufs=-28), b28["t0"] + 0.6 + s28["vo"] * i / len(s28["text"]), 1.0, fi=0.5, fo=1.5)
    # duck: bed & sfx turun saat narasi/dialog bicara (envelope RMS 50 ms, attack/release halus)
    voice = np.abs(vo).max(1) + np.abs(dlg).max(1); hop = SR // 20
    env = np.array([voice[i:i + hop].max() for i in range(0, N, hop)]) > 0.02
    env = np.convolve(env.astype(float), np.ones(8) / 8, "same").clip(0, 1)   # ±200 ms
    g = np.repeat(1 - 0.6 * env, hop)[:N][:, None]                           # −8 dB saat bicara
    mix = vo + dlg + (bed + sfx) * g
    np.save(OUT + "/mix_raw.npy", mix.astype(np.float32))
    for nm, x in (("vo", vo), ("dlg", dlg), ("bed", bed), ("sfx", sfx)): print(nm, "peak", round(float(np.abs(x).max()), 3))
    print("audio", N / SR, "s")

def mux():
    mix = np.load(OUT + "/mix_raw.npy")
    raw = OUT + "/mix_raw.wav"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], stdin=subprocess.PIPE); p.communicate(mix.tobytes())
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):])
    af = f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}"
    v = 1
    while os.path.exists(f"{OUT}/bagration_film_v{v}.mp4"): v += 1
    out = f"{OUT}/bagration_film_v{v}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", OUT + "/video.mp4", "-i", raw, "-af", af, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", out])
    m2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j2 = json.loads(m2[m2.rindex("{"):]); print(out, "LUFS", j2["input_i"], "TP", j2["input_tp"])

if __name__ == "__main__":
    for a in sys.argv[1:]: {"video": video, "audio": audio, "mux": mux}[a]()
