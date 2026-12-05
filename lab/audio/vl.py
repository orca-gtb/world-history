"""lab/audio/vl.py — voice line (VL) adegan udara lab v4. LAB SAJA (suara ElevenLabs, lisensi pending).
Dua jenis (arahan Nanda 5 Des 2026):
  * radio  : pilot di radio pesawat. Bandpass 350–3200 Hz, saturasi ringan, desis, klik squelch awal/akhir. Paling jelas.
  * ground : kru AA berteriak di darat, tapi penonton mendengarnya dari udara/pesawat -> jauh lebih pelan (±-20 dB di bawah radio),
             diredam frekuensi tinggi sesuai jarak, tertunda r/c, plus pantulan (gema lapangan). "Ga sekeras itu."
Pakai: python3 lab/audio/vl.py <staffel|konvoi> lab/v4/out/air/cine3_<mode>/audio_scene.json OUT.wav
Lalu: python3 lab/audio/air3.py ... --vl OUT.wav"""
import json, os, sys, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from mixer import _w
SR, C, CR = S.SR, 343.0, 50
RAW = os.environ.get("VL_RAW") or os.path.join(HERE, "..", "v4", "out", "vl", "raw")


def load(src, seg):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAW, src + ".mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(x, np.float32).astype(float); a, b = int(max(0, seg[0] - 0.06) * SR), int((seg[1] + 0.18) * SR); x = x[a:b].copy()
    f = int(0.02 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4); return x / (np.abs(x).max() + 1e-9)


def radio(x, seed):
    g = np.random.default_rng(seed); y = np.tanh(2.6 * S.bp(x, 350, 3200)) / np.tanh(2.6)
    n = len(y); y = y + S.bp(g.standard_normal(n), 1500, 6000) * 0.025
    sq = lambda m: S.bp(g.standard_normal(m), 800, 5000) * np.exp(-np.arange(m) / (0.012 * SR)) * 0.35
    k = int(0.07 * SR); return np.concatenate([sq(k), y, sq(k)]) * 0.9


def ground(x, r):
    y = S.lp(x, 700 + 2600 * np.exp(-r / 700)); out = np.zeros(len(y) + int(0.8 * SR)); out[:len(y)] += y
    for d, a in ((0.11, 0.35), (0.23, 0.22), (0.41, 0.12), (0.62, 0.06)):   # pantulan tanah/pohon
        i = int(d * SR); out[i:i + len(y)] += S.lp(y, 1500) * a
    return out * 0.21 * float(np.clip(80.0 / max(r, 1.0), 0.35, 1.3))


def main():
    mode, scene, outp = sys.argv[1:4]; cues = json.load(open(os.path.join(HERE, "vl_cues.json")))[mode]; sc = json.load(open(scene))
    n = int(sc["dur"] * SR); out = np.zeros((2, n)); camx, camy = sc["camx"], sc["camy"]; camd = sc.get("camd") or [sc["depth"]] * len(camx)
    for j, c in enumerate(cues):
        x = load(c["src"], c["seg"]); t = c["t"]; pan = 0.0
        if c["kind"] == "radio": y = radio(x, j)
        else:
            i = int(np.clip(t * CR, 0, len(camx) - 1)); X, Y, Z = c["x"] - camx[i], -camy[i], camd[i]; r = float(np.sqrt(X * X + Y * Y + Z * Z))
            y = ground(x, r); t += r / C; pan = float(np.clip(X / r, -0.8, 0.8)) * 0.6
        a = int(t * SR); m = min(len(y), n - a)
        if m <= 0: continue
        out[0, a:a + m] += y[:m] * np.cos((pan + 1) * np.pi / 4) * 1.41; out[1, a:a + m] += y[:m] * np.sin((pan + 1) * np.pi / 4) * 1.41
        print(f"{c['t']:6.2f}s {c['kind']:6s} {c['src']:8s} {c['text']}")
    _w(outp, out * 0.9 / max(np.abs(out).max(), 1e-9) if np.abs(out).max() > 0.9 else out)


if __name__ == "__main__":
    main()
