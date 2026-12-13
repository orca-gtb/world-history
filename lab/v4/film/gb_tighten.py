# Goebbels short: rapatkan jeda VO panjang (>CAP) tanpa mengubah tempo. Output vo_0N_t.wav + vo_0N_t.words.json. File asli tidak disentuh.
import json, re, subprocess, numpy as np
A = "lab/v4/out/audio/goebbels/"; SR = 48000
CAP = {"vo_06": [(26.2, 0.75), (29.4, 0.55)]}   # jeda dramatis yang dipertahankan lebih panjang (posisi kira-kira, cap dtk)
def sil(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "silencedetect=n=-38dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", e)]; d = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]
    return list(zip(s, d))
for i in range(1, 7):
    n = f"vo_0{i}"; f = A + n + ".mp3"
    x = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32)
    cuts = []                      # (pos_asli, panjang_dibuang)
    for a, b in sil(f):
        L = b - a; cap = 0.42
        for p, c in CAP.get(n, []):
            if a - 0.6 < p < b + 0.6: cap = c
        if a < 0.05: cap = 0.05            # sunyi di awal file
        if b > len(x) / SR - 0.05: cap = 0.25   # ekor
        if L > cap: cuts.append((a + cap / 2, L - cap))
    y, pos, xf = [], 0, int(0.01 * SR)
    for c, L in cuts:
        i0 = int(c * SR); i1 = int((c + L) * SR)
        seg = x[pos:i0].copy(); y.append(seg); pos = i1
    y.append(x[pos:]); out = np.concatenate(y).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", A + n + "_t.wav"], input=out.tobytes(), check=True)
    m = lambda t: t - sum(L for c, L in cuts if c < t)
    w = json.load(open(A + n + ".words.json"))
    for k in w: k["start"], k["end"] = round(m(k["start"]), 3), round(m(k["end"]), 3)
    json.dump(w, open(A + n + "_t.words.json", "w"))
    print(n, round(len(x) / SR, 2), "->", round(len(out) / SR, 2), "cuts", len(cuts))
