#!/usr/bin/env python3
"""Rakit short Villers-Bocage (8 Des 2026). LAB SAJA, media tidak di-commit.
  node lab/v4/scenes/vbevents.mjs              -> longform/villers-bocage/events.json (waktu kejadian dari kode adegan)
  python3 lab/v4/film/vb_assemble.py video     -> gabung chunk -> lab/v4/out/vb/video.mp4
  python3 lab/v4/film/vb_assemble.py audio     -> mix numpy: VO + radio/interkom + bed + SFX (duck 60% di bawah suara)
  python3 lab/v4/film/vb_assemble.py mux       -> loudnorm 2-pass (-14 LUFS, TP -2) + limiter -> lab/v4/out/vb/vb_short_vN.mp4
"""
import json, os, re, sys, glob, subprocess
import numpy as np
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../..")
os.chdir(R)
TL = json.load(open("longform/villers-bocage/timeline.json"))
EV = json.load(open("longform/villers-bocage/events.json"))
CL = {c["name"]: c for c in TL["clips"]}
TOT, SR = TL["total"], 48000
A = "lab/v4/out/audio/vb/"
OUT = "lab/v4/out/vb"

def run(a): subprocess.run(a, check=True)
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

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
        if loop and len(x) < n:   # loop dengan crossfade 0,5 dtk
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
def click(seed=3):   # klik PTT: semburan derau 6 ms + dengung 1 kHz 40 ms
    n1, n2 = int(0.006 * SR), int(0.04 * SR)
    c = np.random.default_rng(seed).standard_normal(n1) * np.exp(-np.linspace(0, 6, n1))
    b = 0.25 * np.sin(2 * np.pi * 1000 * np.arange(n2) / SR) * np.exp(-np.linspace(0, 4, n2))
    y = np.concatenate([c, b]).astype(np.float32); return np.stack([y, y], 1)

def audio():
    N = int((TOT + 0.5) * SR)
    vo, dlg, bed, sfx = (np.zeros((N, 2), np.float32) for _ in range(4))
    for n, c in CL.items():
        if n.startswith("vo_"): place(vo, load(A + c.get("file", n + ".mp3"), lufs=-16), c["at"])
    # R1 radio O'Connor (dramatisasi): bandpass 300-3400, kompresi, sedikit cacah, desis + klik PTT
    r1 = CL["R1_oconnor"]
    place(dlg, load(A + r1.get("file", "R1_oconnor.mp3"), lufs=-17, af="highpass=f=300,lowpass=f=3400,acompressor=threshold=-20dB:ratio=6:attack=5:release=80,acrusher=bits=10:mix=0.25"), r1["at"])
    place(dlg, noise(r1["dur"] + 0.5, 800, 6000, 5), r1["at"] - 0.25, db(-38), fi=0.05, fo=0.1)
    place(dlg, click(), r1["at"] - 0.28, db(-12)); place(dlg, click(7), r1["at"] + r1["dur"] + 0.15, db(-14))
    # kantong film A (v3): jaringan radio skuadron Inggris, masih santai. VHF/HF 1944: bandpass 300-3400, kompres, desis, klik PTT + ekor squelch
    RADIO = "highpass=f=300,lowpass=f=3400,acompressor=threshold=-22dB:ratio=5:attack=5:release=90,acrusher=bits=11:mix=0.15"
    for nm, lu in (("NET_A1", -19), ("NET_A2", -20)):
        c = CL[nm]; place(dlg, load(A + c["file"], lufs=lu, af=RADIO), c["at"])
        place(dlg, click(13 + len(nm)), c["at"] - 0.06, db(-15)); place(dlg, click(17 + len(nm)), c["at"] + c["dur"] + 0.02, db(-17))
        place(dlg, noise(0.16, 900, 7000, 21 + len(nm)), c["at"] + c["dur"] + 0.05, db(-30), fo=0.14)      # squelch tail
    a0, a1 = CL["NET_A1"]["at"] - 0.4, r1["at"] + r1["dur"] + 0.4
    place(dlg, noise(a1 - a0, 800, 6000, 33), a0, db(-47), fi=0.3, fo=0.4)                                    # desis pembawa sepanjang kantong
    ht = np.arange(int((a1 - a0) * SR)) / SR; het = (0.5 * np.sin(2 * np.pi * (1150 + 60 * np.sin(2 * np.pi * 0.35 * ht)) * ht)).astype(np.float32)
    place(dlg, np.stack([het, het], 1), a0, db(-58), fi=0.5, fo=0.5)                                       # siulan heterodyne samar
    # R2 interkom Tiger (dramatisasi): throat-mic 400-3000 + saturasi; mesin teredam di bawahnya
    r2 = CL["R2_tiger"]
    x2 = load(A + r2.get("file", "R2_tiger.mp3"), lufs=-17, af="highpass=f=400,lowpass=f=3000")
    x2 = (np.tanh(x2 * 3.0) / np.tanh(3.0) * 0.6).astype(np.float32)
    place(dlg, x2, r2["at"])
    place(dlg, noise(r2["dur"] + 0.3, 300, 3000, 9), r2["at"] - 0.1, db(-44), fi=0.05, fo=0.1)
    place(dlg, click(11), r2["at"] - 0.12, db(-16))

    E = EV
    ENG = load(A + "TIGER_ENGINE.mp3", lufs=-26)
    ENGI = load(A + "TIGER_ENGINE.mp3", lufs=-28, af="lowpass=f=350")     # dari dalam turret
    NOR, FIRE, DRN = load(A + "AMB_NORMANDY.mp3", lufs=-34), load(A + "AMB_TOWNFIRE.mp3", lufs=-32), load(A + "DRONE_LOW.mp3", lufs=-30)
    BURN = load(A + "TANK_BURN.mp3", lufs=-30)
    # ---- bed per segmen
    place(bed, NOR, 0, 1.0, fo=0.6, d=E["TITLE_END"], loop=True)
    place(bed, BURN, E["S1B"] - 0.3, db(2), fi=0.4, fo=0.8, d=E["S1END"] - E["S1B"] + 0.6, loop=True)
    place(bed, DRN, E["S1END"] - 0.5, db(2), fi=0.5, fo=1.0, d=E["MP_A"] - E["S1END"] + 1.5, loop=True)   # kartu judul + peta
    place(bed, NOR, E["TITLE_END"], db(-6), fi=1.5, fo=1.0, d=E["MP_A"] - E["TITLE_END"], loop=True)
    place(bed, NOR, E["MP_A"], 1.0, fi=0.6, fo=0.4, d=E["S8M"] - E["MP_A"], loop=True)                 # jalan & bocage
    place(bed, ENG, E["MP_A"] + 0.2, db(-6), fi=1.5, fo=0.3, d=E["R1"] - E["MP_A"] - 0.2, loop=True)      # Tiger muncul
    place(bed, ENG, E["R1"], db(-3), fi=0.1, fo=0.3, d=CL["vo_06"]["at"] - E["R1"], loop=True)            # POV: Tiger 50 yard
    place(bed, ENG, E["V7"], db(-9), fi=0.4, fo=0.4, d=E["S7D"] - E["V7"], loop=True)
    place(bed, BURN, E["SHOT1_HIT"] + 0.2, db(-2), fi=0.6, fo=1.0, d=E["V8"] - E["SHOT1_HIT"], loop=True)
    place(bed, ENG, E["V8"] - 0.3, db(-4), fi=0.4, fo=0.3, d=E["S8M"] - E["V8"] + 0.3, loop=True)
    place(bed, FIRE, E["S8M"] - 0.2, 1.0, fi=0.4, fo=0.6, d=CL["vo_10"]["at"] + CL["vo_10"]["dur"] - E["S8M"] + 0.2, loop=True)
    place(bed, ENG, E["S8M"], db(-8), fi=0.2, fo=0.2, d=E["INS_A"] - E["S8M"], loop=True)
    place(bed, ENGI, E["INS_A"], db(-2), fi=0.05, fo=0.1, d=E["INS_B"] - E["INS_A"], loop=True)
    place(bed, ENG, E["INS_B"], db(-8), fi=0.1, fo=0.1, d=E["R2"] - E["INS_B"], loop=True)
    place(bed, ENGI, E["R2"], 1.0, fi=0.05, fo=0.1, d=E["V10"] - E["R2"], loop=True)
    place(bed, ENG, E["V10"], db(-8), fi=0.1, fo=0.4, d=E["CRIP"] + 0.4 - E["V10"], loop=True)         # mesin mati saat lumpuh
    vend = CL["vo_10"]["at"] + CL["vo_10"]["dur"]
    place(bed, DRN, vend + 0.5, 1.0, fi=1.2, fo=1.5, d=TOT - vend - 0.5, loop=True)                        # vonis + koran (setelah jeda 0,5 dtk)
    place(bed, FIRE, vend + 0.5, db(-12), fi=1.0, fo=3.0, d=8.0, loop=True)
    # ---- SFX titik
    KW = load(A + "KWK36_SHOT.mp3", peak=-2)
    KWI = load(A + "KWK36_SHOT.mp3", peak=-2, af="lowpass=f=1800")                     # dari dalam turret
    K17 = load(A + "KWK36_SHOT.mp3", peak=-2, af=f"asetrate={int(SR * 1.12)},aresample={SR}")   # 17-pdr Firefly: lebih tajam
    SIX = load(A + "SIXPDR_HIT.mp3", peak=-2)
    CC = load(A + "CASING_CLANG.mp3", peak=-3)
    hit = lambda t, g=-10: place(sfx, BURN[: int(2.5 * SR)], t, db(g) * 6, fo=1.5)
    place(sfx, KW, E["S1_FIRE"], db(-1), fo=0.3)
    place(sfx, KW, E["SHOT1"], db(-2), fo=0.3); hit(E["SHOT1_HIT"], -6)
    place(sfx, KW, E["FF_HIT"] - 0.25, db(-5), fo=0.3); hit(E["FF_HIT"], -6)
    for h in E["HITS8"]: place(sfx, KW, h - 0.1, db(-4), fo=0.3); hit(h + 0.1, -9)
    place(sfx, KW, E["WRECK"], db(-2), fo=0.3); hit(E["WRECK"] + 0.25, -7)
    cl = E["CASING_LAND"]                                     # transien pertama file ada di 0,1 dtk; kedua di ~1,95 dtk
    place(sfx, CC[: int(0.8 * SR)], cl - 0.1, db(-4), fo=0.3)
    place(sfx, CC[int(1.85 * SR): int(2.6 * SR)], cl + 0.433, db(-9), fo=0.3)
    place(sfx, CC[: int(0.5 * SR)], cl + 0.563, db(-17), fo=0.2)
    place(sfx, KWI, E["FEUER"], db(-1), fo=0.3)
    place(sfx, K17, E["FF_SHOT"], db(-5), fo=0.3)
    place(sfx, SIX, E["GUN"], db(-3), fo=0.3)
    place(sfx, KW[: int(0.6 * SR)], E["CRIP"], db(-8), fo=0.3); hit(E["CRIP"] + 0.15, -8)
    # ---- v3: lapisan film (traverse turret, rantai, tembakan berlapis, debris, track putus)
    pk = np.zeros((N, 2), np.float32)                       # bus "kantong": hanya di-duck 30% supaya tetap terdengar di bawah dialog
    TRV = load(A + "TRAVERSE.mp3", peak=-3); TRVI = load(A + "TRAVERSE.mp3", peak=-3, af="lowpass=f=2600")
    CLUNK = 2.85                                            # posisi bunyi kunci-ring di file traverse
    BR = load(A + "BREECH.mp3", peak=-3); BRO = load(A + "BREECH.mp3", peak=-3, af="lowpass=f=1500")
    DEB = load(A + "DEBRIS.mp3", peak=-3); SNAP = load(A + "TRACK_SNAP.mp3", peak=-2)
    def trav(buf, x, t_clunk, dur, g):                     # ambil ekor 'dur' dtk sebelum clunk + 0,6 dtk sesudahnya
        i0 = int((CLUNK - dur) * SR); place(buf, x[i0:int((CLUNK + 0.6) * SR)], t_clunk - dur, g, fi=0.12, fo=0.3)
    trav(sfx, TRV, E["S7B"] - 0.12, E["S7B"] - E["V7"] - 0.5, db(-9))       # S7a: laras diturunkan ke sasaran pertama
    for h in E["HITS8"]: trav(sfx, TRV, h - 0.18, 0.9, db(-13))             # pindah sasaran di jalan
    trav(pk, TRVI, E["R2"] + 3.02, 2.4, db(-9))                              # kantong B: "Nächstes Ziel" → turret berputar → clunk sebelum "Feuer!"
    place(pk, BR[: int(0.5 * SR)], E["R2"] + 1.45, db(-9), fo=0.2)          # breech terbuka setelah "Treffer"
    place(pk, BR[int(1.75 * SR):], E["R2"] + 2.05 - 0.15, db(-6), fo=0.4)   # peluru didorong masuk, breech menutup tepat saat "Geladen!"
    def thump(t, g, f0=48):                                 # dentum sub di bawah tembakan (berat)
        n = int(0.45 * SR); tt = np.arange(n) / SR; y = (np.sin(2 * np.pi * f0 * tt * (1 - 0.25 * tt)) * np.exp(-tt * 9)).astype(np.float32)
        place(sfx, np.stack([y, y], 1), t, g)
    def tail(t, g, d1, d2):                                  # ekor gema pantulan (bocage: jauh; kota: dekat)
        place(sfx, KWT, t + d1, g, fo=0.8); place(sfx, KWT, t + d2, g * db(-6), fo=1.0)
    KWT = load(A + "KWK36_SHOT.mp3", peak=-2, af="lowpass=f=900")
    for t0, far in ((E["S1_FIRE"], 1), (E["SHOT1"], 1), (E["WRECK"], 0)) + tuple((h - 0.1, 0) for h in E["HITS8"]):
        thump(t0, db(-7)); tail(t0, db(-15), *((0.34, 0.78) if far else (0.17, 0.41)))
        place(sfx, BRO, t0 + 0.25, db(-17), fo=0.4)                          # breech + selongsong dari luar (teredam)
    thump(E["FEUER"], db(-6), 42)
    tail(E["FF_SHOT"], db(-16), 0.15, 0.38); thump(E["FF_SHOT"], db(-8), 55)
    tail(E["GUN"], db(-17), 0.15, 0.36)
    for t0 in (E["SHOT1_HIT"], E["FF_HIT"], E["WRECK"] + 0.25, E["CRIP"]) + tuple(h + 0.1 for h in E["HITS8"]):
        place(sfx, DEB, t0 + 0.35, db(-14), fo=1.0)
    place(sfx, SNAP, E["CRIP"] + 0.04, db(-5), fo=0.6)                       # rantai Tiger putus
    # rantai: loop panjang, gain mengikuti kecepatan unit di layar (rumus sama dengan kode adegan)
    TR = load(A + "TRACKS.mp3", lufs=-20); TRF = load(A + "TRACKS.mp3", lufs=-20, af="lowpass=f=1400")
    TRH = load(A + "TRACKS.mp3", lufs=-20, af=f"asetrate={int(SR * 1.22)},aresample={SR},highpass=f=250")   # half-track/carrier: rantai ringan
    eio = lambda v: np.where(v < 0.5, 4 * v ** 3, 1 - (-2 * v + 2) ** 3 / 2)
    sg = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1)
    tt = np.arange(N) / SR
    def speed(x): v = np.gradient(x, 1 / SR); return np.abs(v)
    sp_em = speed(-6.5 + 8.7 * eio(sg(tt, E["EM_A"] - 1.2, E["EM_B"])))                          # Tiger keluar bocage (m/dtk)
    v8 = lambda x: 4.2 * eio(sg(x, E["V8"] - 0.2, E["V8"] + 1.0)) * (1 - 0.7 * sum(np.exp(-((x - h) / 0.45) ** 2) for h in E["HITS8"]))
    sp_8 = np.where((tt >= E["V8"] - 0.2) & (tt < E["INS_A"]), v8(tt), 0) + np.where((tt >= E["INS_B"]) & (tt < E["R2"]), 4.2, 0)
    sp_10a = speed(9 * eio(sg(tt, E["PULL_A"], E["PULL_B"])))                                    # mundur dari Firefly
    sp_10b = np.where((tt >= E["S10B"]) & (tt < E["S10C"]), 1.6 * (1 - sg(tt, E["CRIP"], E["CRIP"] + 0.5)), 0)
    sp_pov = np.where((tt >= E["R1"]) & (tt < CL["vo_06"]["at"]), 7.5, 0)
    def loopN(x):
        y = np.zeros((N, 2), np.float32); place(y, x, 0, 1.0, d=TOT + 0.4, loop=True); return y
    def smooth(g, k=SR // 10):                               # rata-rata bergerak 0,1 dtk (cumsum, cepat)
        c = np.cumsum(np.concatenate([np.zeros(k // 2), g, np.full(k - k // 2, g[-1])])); return ((c[k:] - c[:-k]) / k)[:len(g)].astype(np.float32)
    gT = smooth(np.clip((sp_em / 1.6) ** 0.7, 0, 1) * db(-4) + np.clip((sp_8 / 4.2) ** 0.7, 0, 1) * db(-6) + np.clip(sp_10a / 7, 0, 1) ** 0.7 * db(-5) + np.clip(sp_10b / 1.6, 0, 1) * db(-5))
    sfx += loopN(TR) * gT[:, None]
    sfx += loopN(TRF) * smooth(sp_pov / 7.5 * db(-13))[:, None]                                  # Tiger 50 yard di balik pagar
    sfx += loopN(TRH) * smooth(sp_pov / 7.5 * db(-10))[:, None]                                  # half-track POV sendiri
    thump(E["EM_A"] + 1.05, db(-6), 40)                                                         # Tiger turun dari tanggul ke jalan
    # ---- duck 60% di bawah suara (VO + radio)
    voice = np.abs(vo).max(1) + np.abs(dlg).max(1); hop = SR // 20
    env = np.array([voice[i:i + hop].max() for i in range(0, N, hop)]) > 0.02
    env = np.convolve(env.astype(float), np.ones(8) / 8, "same").clip(0, 1)
    g = np.repeat(1 - 0.6 * env, hop)[:N][:, None]
    # jeda hening 0,5 dtk setelah vo_10 (napas sebelum vonis): bed + sfx turun ke -24 dB
    a, z, k = int(vend * SR), int((vend + 0.5) * SR), int(0.25 * SR)
    q = np.ones(N); q[a:z] = db(-24); q[a - k:a] = np.linspace(1, db(-24), k); q[z:z + k] = np.linspace(db(-24), 1, k)
    gp = np.repeat(1 - 0.3 * env, hop)[:N][:, None]
    mix = vo + dlg + (bed + sfx) * g * q[:, None] + pk * gp * q[:, None]
    tail = int(0.6 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
    np.save(OUT + "/mix_raw.npy", mix.astype(np.float32))
    for nm, x in (("vo", vo), ("dlg", dlg), ("bed", bed), ("sfx", sfx), ("pk", pk)): print(nm, "peak", round(float(np.abs(x).max()), 3))
    print("audio", round(N / SR, 2), "s")

def mux():
    mix = np.load(OUT + "/mix_raw.npy"); raw = OUT + "/mix_raw.wav"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], stdin=subprocess.PIPE); p.communicate(mix.tobytes())
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):])
    af = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.708:attack=1:release=50:level=false,aresample={SR}"
    v = 1
    while os.path.exists(f"{OUT}/vb_short_v{v}.mp4"): v += 1
    out = f"{OUT}/vb_short_v{v}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", OUT + "/video.mp4", "-i", raw, "-af", af, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out])
    m2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j2 = json.loads(m2[m2.rindex("{"):]); print(out, round(dur(out), 2), "s · LUFS", j2["input_i"], "TP", j2["input_tp"])
    os.remove(raw)

if __name__ == "__main__":
    for a in sys.argv[1:]: {"video": video, "audio": audio, "mux": mux}[a]()
