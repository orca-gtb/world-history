#!/usr/bin/env python3
"""Rakit short Goebbels "Total War" (13 Des 2026). LAB SAJA, media tidak di-commit.
  python3 lab/v4/film/gb_assemble.py video   -> gabung chunk -> lab/v4/out/gb/video.mp4
  python3 lab/v4/film/gb_assemble.py audio   -> mix numpy: VO + arsip (dengan gema aula) + bed + SFX (duck 60% di bawah VO)
  python3 lab/v4/film/gb_assemble.py mux     -> loudnorm 2-pass (-14 LUFS, TP -2) + limiter -> lab/v4/out/gb/gb_short_vN.mp4
"""
import json, os, re, sys, glob, subprocess
import numpy as np
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../..")
os.chdir(R)
TL = json.load(open("longform/goebbels-remake/timeline.json"))
CL = {c["name"]: c for c in TL["clips"]}
TOT, SR = TL["total"], 48000
A = "lab/v4/out/audio/goebbels/"
OUT = "lab/v4/out/gb"
def run(a): subprocess.run(a, check=True)
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
cl = lambda s: re.sub(r"[^a-z0-9\-]", "", s.lower())
def T(n, word, nth=1):
    c = CL[n]; ks = [cl(k) for k in word.split()]; hit = 0
    for i in range(len(c["w"]) - len(ks) + 1):
        if all(cl(c["w"][i + j][0]).startswith(k) for j, k in enumerate(ks)):
            hit += 1
            if hit == nth: return c["at"] + c["w"][i][1]
    raise KeyError(word)
S = lambda n: CL[n]["at"]; E = lambda n: CL[n]["at"] + CL[n]["dur"]

def video():
    fs = sorted(glob.glob(OUT + "/chunks/c_*.mp4"), key=lambda p: float(re.search(r"c_([\d.]+)_", p).group(1)))
    fs = [f for f in fs if not f.endswith(".part.mp4")]
    end = max(float(re.search(r"_([\d.]+)\.mp4$", f).group(1)) for f in fs)
    if end < TOT - 0.06: raise SystemExit(f"chunk belum lengkap: sampai {end}")
    open(OUT + "/list.txt", "w").write("".join(f"file '{os.path.abspath(f)}'\n" for f in fs))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", OUT + "/list.txt", "-c", "copy", OUT + "/video.mp4"])
    print(f"video {dur(OUT + '/video.mp4'):.2f} s (rencana {TOT})")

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
        if loop and len(x) < n:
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
def noise(d, lo, hi, seed=1):
    n = int(d * SR); x = np.random.default_rng(seed).standard_normal((n, 2)).astype(np.float32)
    X = np.fft.rfft(x, axis=0); fr = np.fft.rfftfreq(n, 1 / SR); X[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(X, n, axis=0).astype(np.float32); return y / (np.abs(y).max() + 1e-9)
def thump(buf, t, g, f0=46):
    n = int(0.5 * SR); tt = np.arange(n) / SR; y = (np.sin(2 * np.pi * f0 * tt * (1 - 0.3 * tt)) * np.exp(-tt * 8)).astype(np.float32)
    place(buf, np.stack([y, y], 1), t, g)

HALL_ECHO = "apad=pad_dur=3.5,aecho=0.8:0.88:230|510|860|1300:0.5|0.36|0.24|0.14,lowpass=f=2600,highpass=f=120"

def audio():
    N = int((TOT + 0.5) * SR)
    vo, arc, bed, sfx = (np.zeros((N, 2), np.float32) for _ in range(4))
    for n in CL:
        if n.startswith("vo_"): place(vo, load(A + CL[n]["file"], lufs=-16), CL[n]["at"])
    # ---- arsip: kering + gema aula yang mengambil alih di akhir (roar -> echo), VO_03 masuk di atas ekor
    a0, a1 = S("ARC"), E("ARC")
    dry = load(A + CL["ARC"]["file"], lufs=-15)
    place(arc, dry, a0, 1.0, fo=1.4)
    wet = load(A + CL["ARC"]["file"], lufs=-20, af=HALL_ECHO)
    ramp = np.concatenate([np.full(int((a1 - a0 - 1.6) * SR), 0.25), np.linspace(0.25, 1.0, int(1.6 * SR)), np.linspace(1.0, 0.0, max(0, len(wet) - int((a1 - a0) * SR)))])[:len(wet)]
    place(arc, wet * ramp[:, None], a0, db(-2))
    b0 = S("ARC_END")
    place(arc, load(A + CL["ARC_END"]["file"], lufs=-20), b0, db(-3), fi=0.4, fo=2.0)
    place(arc, load(A + CL["ARC_END"]["file"], lufs=-24, af=HALL_ECHO), b0, db(-2), fi=0.8, fo=3.0)
    # ---- bed
    HALL = load(A + "AMB_HALL.mp3", lufs=-30); DRN = load(A + "DRONE_LOW.mp3", lufs=-31)
    hall_in = [(T("vo_01", "Ten"), T("vo_01", "Here's")), (T("vo_02", "So"), a0 - 0.05), (T("vo_06", "A roar"), T("vo_06", "The war it"))]
    for x0, x1 in hall_in: place(bed, HALL, x0 - 0.3, 1.0, fi=0.5, fo=0.4, d=x1 - x0 + 0.3, loop=True)
    place(bed, HALL, a0 - 0.6, db(4), fi=0.1, fo=0.6, d=1.2)                         # gumam naik sesaat sebelum pertanyaan
    place(bed, DRN, 0, db(-6), fi=1.0, fo=1.0, d=S("vo_02") + 0.2, loop=True)
    place(bed, DRN, T("vo_02", "At"), db(-2), fi=1.0, fo=1.5, d=a0 - T("vo_02", "At"), loop=True)
    place(bed, DRN, S("vo_04") - 0.3, db(-4), fi=1.5, fo=1.5, d=E("vo_06") - S("vo_04") + 1.0, loop=True)
    # desis radio AM 1943
    for x0, x1, g in ((T("vo_02", "and"), T("vo_02", "So") - 0.1, -36), (T("vo_04", "and every") - 0.2, E("vo_04"), -38)):
        place(bed, noise(x1 - x0, 1200, 7000, int(x0)), x0, db(g), fi=0.2, fo=0.3)
        tt = np.arange(int((x1 - x0) * SR)) / SR; hum = (0.4 * np.sin(2 * np.pi * 100 * tt) + 0.2 * np.sin(2 * np.pi * 150 * tt)).astype(np.float32)
        place(bed, np.stack([hum, hum], 1), x0, db(g - 10), fi=0.2, fo=0.3)
    # ---- SFX: mesin tik (potongan ketukan, durasi = lama mengetik di layar)
    TW = load(A + "SFX_TYPEWRITER.mp3", peak=-4)
    def typing(t, d, g=-12): place(sfx, TW[int(0.1 * SR): int((0.1 + min(d, 3.6)) * SR)], t, db(g), fo=0.15)
    typing(S("vo_02") - 0.05, 1.3); typing(T("vo_02", "Joseph"), 1.6, -15); typing(T("vo_04", "best-trained") - 0.1, 2.2, -14)
    typing(T("vo_06", "Dear"), 3.4, -16); typing(T("vo_06", "first") - 0.2, 1.2, -13); typing(T("vo_05", "an hour") - 0.1, 1.0, -15)
    typing(T("vo_01", "how"), 1.2, -15); typing(T("vo_06", "real") - 0.1, 1.0, -14)
    place(sfx, TW[int(3.75 * SR):], T("vo_02", "1943") + 0.6, db(-16), fo=0.6)          # bel carriage return
    # ---- cap arsip
    ST = load(A + "SFX_STAMP.mp3", peak=-3)
    stamps = [(T("vo_01", "yes"), 0), (T("vo_02", "surrendered"), 0), (T("vo_02", "eighteenth"), -3), (T("vo_03", "engineered"), 0), (T("vo_03", "desperation") + 0.1, -2),
              (T("vo_04", "selected"), 0), (T("vo_04", "ten", 2), -6), (T("vo_04", "twelve"), -6), (T("vo_04", "fourteen"), -4), (T("vo_04", "day") + 0.1, -8),
              (T("vo_04", "war"), -6), (T("vo_04", "enemy"), -2), (T("vo_06", "staged"), 0)]
    ev = T("vo_04", "Every question") + 0.25
    stamps += [(ev + d, -12) for d in (0, 0.2, 0.45, 0.7, 0.95, 1.2, 1.45, 1.7)]
    for t, g in stamps:
        place(sfx, ST, t - 0.17, db(-6 + g), fo=0.3)
        if g >= -3: thump(sfx, t, db(-12 + g))
    # ---- kaset berputar (desis pita) di split-screen, lampu padam (klak) di "A roar can be staged"
    place(bed, noise(E("vo_05") - S("vo_05"), 2000, 9000, 77), S("vo_05"), db(-44), fi=0.3, fo=0.3)
    for i in range(8): thump(sfx, T("vo_06", "A roar") + i * (T("vo_06", "The war it") - 0.2 - T("vo_06", "A roar")) / 8, db(-20), 90)
    # ---- duck bed+sfx di bawah VO; arsip tidak di-duck
    voice = np.abs(vo).max(1); hop = SR // 20
    env = np.array([voice[i:i + hop].max() for i in range(0, N, hop)]) > 0.02
    env = np.convolve(env.astype(float), np.ones(8) / 8, "same").clip(0, 1)
    g = np.repeat(1 - 0.6 * env, hop)[:N][:, None]
    # hening tegang 0,35 dtk tepat sebelum arsip
    q = np.ones(N); i0, i1, k = int((a0 - 0.35) * SR), int(a0 * SR), int(0.15 * SR); q[i0:i1] = db(-20); q[i0 - k:i0] = np.linspace(1, db(-20), k); q[i1:i1 + k] = np.linspace(db(-20), 1, k)
    mix = vo + arc + (bed + sfx * 0.9) * g * q[:, None]
    tail = int(0.8 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
    np.save(OUT + "/mix_raw.npy", mix.astype(np.float32))
    for nm, x in (("vo", vo), ("arc", arc), ("bed", bed), ("sfx", sfx)): print(nm, "peak", round(float(np.abs(x).max()), 3))
    print("audio", round(N / SR, 2), "s")

def mux():
    mix = np.load(OUT + "/mix_raw.npy"); raw = OUT + "/mix_raw.wav"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], stdin=subprocess.PIPE); p.communicate(mix.tobytes())
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):])
    af = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.708:attack=1:release=50:level=false,aresample={SR}"
    v = 1
    while os.path.exists(f"{OUT}/gb_short_v{v}.mp4"): v += 1
    out = f"{OUT}/gb_short_v{v}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", OUT + "/video.mp4", "-i", raw, "-af", af, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out])
    m2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j2 = json.loads(m2[m2.rindex("{"):]); print(out, round(dur(out), 2), "s · LUFS", j2["input_i"], "TP", j2["input_tp"])
    os.remove(raw)

if __name__ == "__main__":
    for a in sys.argv[1:]: {"video": video, "audio": audio, "mux": mux}[a]()
