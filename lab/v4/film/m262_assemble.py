#!/usr/bin/env python3
"""Rakit film Me 262 (8 Des 2026). LAB SAJA, media tidak di-commit.
  python3 lab/v4/film/m262_assemble.py video  -> cold open (+ subtitle DRAMATISATION) + 40 beat -> video.mp4
  python3 lab/v4/film/m262_assemble.py audio  -> mix numpy: VO + dialog + bed + SFX + musik (duck di bawah narasi)
  python3 lab/v4/film/m262_assemble.py mux    -> loudnorm 2-pass (-14 LUFS, TP -1) -> lab/v4/out/film_m262/me262_film_vN.mp4
"""
import json, os, sys, subprocess
import numpy as np
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../..")
os.chdir(R)
T = json.load(open("longform/me262/vo/timing.json"))
ORDER = sorted(T, key=lambda b: T[b]["n"])
LEAD, TAIL, COLD = 0.5, 1.3, 16.0
OUT = "lab/v4/out/film_m262"; os.makedirs(OUT, exist_ok=True)
BEATS = "lab/v4/out/m262/beats"
FPS, SR = 30, 48000
A7, AM = "lab/v4/out/audio/eleven_7des/", "lab/v4/out/audio/m262/"
VO = "longform/me262/vo/out/"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"; FONTB = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
MODE = {}
for b in "B02 B12 B13b B17 B17b B24 B25 B26 B27 B29 B36".split(): MODE[b] = "B"
for b in "B03 B13 B18 B21 B22 B28 B29b B30 B32".split(): MODE[b] = "M"
MODE["B19"] = "T"
mode = lambda b: MODE.get(b, "A")
blen = lambda b: LEAD + T[b]["vo"] + TAIL + (6 if b == "B36" else 0)
DIALOG = {"t": 4.9, "file": AM + "RADIO_B17_radio.wav", "sub": "Bandits, six o'clock high... wait. What is that?\nNo props! It's got no propellers!", "lab": "DRAMATISATION · B-17 INTERCOM"}

def starts():
    t, s = COLD, {}
    for b in ORDER: s[b] = t; t += blen(b)
    return s, t
def at(b, word, nth=1):
    import re
    cl = lambda x: re.sub(r"[^a-z0-9.\-]", "", x.lower()).rstrip(".")
    ks = [cl(k) for k in word.split()]; hit = 0; w = T[b]["w"]
    for i in range(len(w) - len(ks) + 1):
        if all(cl(w[i + j][0]).startswith(k) for j, k in enumerate(ks)):
            hit += 1
            if hit == nth: return LEAD + w[i][1]
    raise SystemExit(f"kata {word} tidak ada di {b}")
def run(a): subprocess.run(a, check=True)
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

# ---------------- VIDEO ----------------
def video():
    cold = OUT + "/cold.mp4"
    open(OUT + "/sub.txt", "w").write(DIALOG["sub"]); open(OUT + "/lab.txt", "w").write(DIALOG["lab"])
    d = dur(DIALOG["file"]); en = f"between(t,{DIALOG['t']:.2f},{DIALOG['t'] + d + 0.5:.2f})"
    vf = [f"trim=end={COLD}", "setpts=PTS-STARTPTS", f"fps={FPS}",
          f"drawtext=fontfile={FONTB}:textfile={OUT}/sub.txt:fontsize=28:fontcolor=white:line_spacing=8:x=(w-text_w)/2:y=h-120-text_h:box=1:boxcolor=black@0.55:boxborderw=12:enable='{en}'",
          f"drawtext=fontfile={FONT}:textfile={OUT}/lab.txt:fontsize=17:fontcolor=white@0.85:x=w-text_w-28:y=96:box=1:boxcolor=black@0.45:boxborderw=6:enable='{en}'"]
    run(["ffmpeg", "-v", "error", "-y", "-i", "lab/v4/out/scenes/cold_me262/cold_me262_silent.mp4", "-vf", ",".join(vf), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), cold])
    files = [cold] + [f"{BEATS}/{b}.mp4" for b in ORDER]
    miss = [f for f in files if not os.path.exists(f)]
    if miss: raise SystemExit("HILANG: " + " ".join(miss))
    open(OUT + "/list.txt", "w").write("".join(f"file '{os.path.abspath(f)}'\n" for f in files))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", OUT + "/list.txt", "-c", "copy", OUT + "/video.mp4"])
    s, tot = starts(); print(f"video {dur(OUT + '/video.mp4'):.2f} s (rencana {tot:.2f})")

# ---------------- AUDIO ----------------
_c = {}
def load(p, lufs=None, peak=None, af=""):
    k = (p, lufs, peak, af)
    if k in _c: return _c[k]
    f = [x for x in [af, f"loudnorm=I={lufs}:TP=-2:LRA=15" if lufs is not None else "", f"aresample={SR}"] if x]
    x = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-af", ",".join(f), "-ac", "2", "-f", "f32le", "-"]), np.float32).reshape(-1, 2).copy()
    if peak is not None and len(x): x *= 10 ** (peak / 20) / (np.abs(x).max() + 1e-9)
    _c[k] = x; return x
def place(buf, x, t, g=1.0, fi=0.0, fo=0.0, d=None, loop=False):
    i0 = int(round(t * SR))
    if d is not None:
        n = int(d * SR)
        if loop and len(x) < n:   # loop dengan crossfade 0,5 dtk supaya sambungan tak terdengar
            xf = int(0.5 * SR); y = x.copy()
            while len(y) < n:
                r = np.linspace(0, 1, xf)[:, None]; y[-xf:] = y[-xf:] * (1 - r) + x[:xf] * r; y = np.concatenate([y, x[xf:]])
            x = y
        x = x[:n]
    x = x * g
    if fi > 0: k = min(len(x), int(fi * SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo > 0: k = min(len(x), int(fo * SR)); x[len(x) - k:] *= np.linspace(1, 0, k)[:, None]
    if i0 < 0: x = x[-i0:]; i0 = 0
    j = min(len(buf), i0 + len(x)); buf[i0:j] += x[:j - i0]
db = lambda v: 10 ** (v / 20)

def audio():
    s, tot = starts(); N = int((tot + 1) * SR)
    vo, dlg, bed, sfx, mus = (np.zeros((N, 2), np.float32) for _ in range(5))
    # cold open: dengung formasi + radio + lintasan jet
    place(bed, load(AM + "B17_DRONE.mp3", lufs=-24), 0, 1.0, fi=1.5, fo=1.0, d=COLD, loop=True)
    place(bed, load(AM + "WIND_HI.mp3", lufs=-30), 0, 1.0, fi=1.0, fo=1.0, d=COLD, loop=True)
    place(dlg, load(DIALOG["file"], lufs=-18), DIALOG["t"], 1.0)
    place(sfx, load(AM + "JET_PASS.mp3", peak=-3), 7.6, db(-4))
    for b in ORDER:
        t0, L, m = s[b], blen(b), mode(b)
        f = VO + f"vo_{T[b]['n']:02d}_{b}" + ("_slow090.mp3" if b == "B36" else ".mp3")
        place(vo, load(f, lufs=-16), t0 + LEAD)
        A = lambda w, n=1: t0 + at(b, w, n)
        fx = lambda name, t, g=-8, src=AM: place(sfx, load(src + name + ".mp3", peak=-3), t, db(g), fo=0.1)
        if m == "A": place(bed, load(A7 + "AMB-02_mesin_tik.mp3", lufs=-34), t0, 1.0, fi=0.6, fo=0.6, d=L, loop=True)
        if m == "B": place(bed, load(AM + "WIND_HI.mp3", lufs=-30), t0, 1.0, fi=0.6, fo=0.6, d=L, loop=True)
        if m == "T" or b == "B18": place(bed, load(AM + "TUNNEL.mp3", lufs=-26), t0 + (at(b, "Walpersberg") if b == "B18" else 0), 1.0, fi=1.5, fo=1.0, d=L, loop=True)
        if b in ("B02", "B24", "B25", "B26", "B36"): place(bed, load(AM + "B17_DRONE.mp3", lufs=-28), t0, 1.0, fi=1.0, fo=1.0, d=L, loop=True)
        if b == "B02": fx("JET_PASS", A("rising") - 1.0, -8)
        if b == "B03": [fx("SFX-15", A("oil") + k * 0.5, -20, A7) for k in range(3)]
        if b == "B06": fx("JET_SPOOL", A("Jumo") - 0.5, -14)
        if b == "B12": fx("JET_PASS", t0 + L / 2 - 4, -10)
        if b == "B13b": fx("JET_PASS", A("chased") - 1.5, -10)
        if b == "B16": fx("JET_SPOOL", A("fast"), -14)
        if b == "B17": fx("JET_SPOOL", A("spooled"), -14); fx("JET_PASS", A("Ten") + 0.3, -16)
        if b == "B24": fx("JET_PASS", A("close") - 1.2, -9); fx("MK108", A("fire") + 0.2, -6)
        if b == "B25": fx("SFX-31", A("Fired into") + 1.1, -8, A7)
        if b == "B27": fx("JET_PASS", t0 + 0.8, -16); fx("SFX-34", A("moment") - 0.4, -10, A7)
        if b == "B28": fx("SFX-34", A("Tempest"), -14, A7); fx("FLAK", A("flak lane"), -10); fx("FLAK", A("flak lane") + 7, -14)
        if b == "B29": [fx("SFX-15", A("hammered") + k * 0.45, -12 - k, A7) for k in range(5)]
        if b == "B36": fx("JET_PASS", A("shape") - 1.5, -10)
    # musik: satu trek dilingkarkan; diam di cold open, terowongan (B19) dan kartu akhir dibiarkan memudar
    mp = AM + "MUSIC_UNDERSCORE.mp3"
    if os.path.exists(mp):
        m0 = s["B02"] + 1.0
        place(mus, load(mp, lufs=-30), m0, 1.0, fi=4.0, fo=6.0, d=tot - m0 - 1.0, loop=True)
        a, z = int((s["B19"] - 0.5) * SR), int((s["B19"] + blen("B19") + 0.5) * SR)
        r = np.ones(N); k = int(1.5 * SR); r[a:z] = 0.15; r[a - k:a] = np.linspace(1, 0.15, k); r[z:z + k] = np.linspace(0.15, 1, k); mus *= r[:, None]
    voice = np.abs(vo).max(1) + np.abs(dlg).max(1); hop = SR // 20
    env = np.array([voice[i:i + hop].max() for i in range(0, N, hop)]) > 0.02
    env = np.convolve(env.astype(float), np.ones(8) / 8, "same").clip(0, 1)
    g = np.repeat(1 - 0.6 * env, hop)[:N][:, None]
    mix = vo + dlg + (bed + sfx + mus) * g
    np.save(OUT + "/mix_raw.npy", mix.astype(np.float32))
    for nm, x in (("vo", vo), ("dlg", dlg), ("bed", bed), ("sfx", sfx), ("mus", mus)): print(nm, "peak", round(float(np.abs(x).max()), 3))
    print("audio", round(N / SR, 2), "s")

def mux():
    mix = np.load(OUT + "/mix_raw.npy"); raw = OUT + "/mix_raw.wav"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], stdin=subprocess.PIPE); p.communicate(mix.tobytes())
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):])
    af = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}"
    v = 1
    while os.path.exists(f"{OUT}/me262_film_v{v}.mp4"): v += 1
    out = f"{OUT}/me262_film_v{v}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", OUT + "/video.mp4", "-i", raw, "-af", af, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", out])
    m2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j2 = json.loads(m2[m2.rindex("{"):]); print(out, round(dur(out), 2), "s · LUFS", j2["input_i"], "TP", j2["input_tp"])
    os.remove(raw)

if __name__ == "__main__":
    for a in sys.argv[1:]: {"video": video, "audio": audio, "mux": mux}[a]()
