"""PHASE 1B jalur VISUAL, tahap 1: deteksi pergantian teks voice line di video referensi (tanpa OCR; hanya deteksi perubahan piksel).\nv1 (piksel putih) gagal di Ostheer/US (latar bergaris putih), Soviet (teks merah), Active (latar terang); diganti v2 beda-terhadap-latar.
Keluaran (gitignored): voice-library/reference/phase1b/segments-<src>.json berisi rentang waktu tiap caption + kartu unit.
Pembacaan teks dilakukan manusia/model dari frame tengah tiap segmen (tahap 2), bukan di sini."""
import subprocess, numpy as np, json, glob, sys, os
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
VID = {"wehrmacht": "9546b928", "ostheer": "eb697f95", "us": "16baa7ce", "soviet": "c105e641", "active": "45f4e75d"}
FPS = 5; W, H = 640, 360
TX = (215, 640, 55, 305)   # area teks kanan (x0,x1,y0,y1)
CD = (0, 215, 30, 320)     # area kartu unit kiri
OUT = "voice-library/reference/phase1b"; os.makedirs(OUT, exist_ok=True)

def otsu(v):
    h, e = np.histogram(v, 100); c = (e[:-1] + e[1:]) / 2; best, th = -1, c[0]
    for i in range(1, 100):
        w0, w1 = h[:i].sum(), h[i:].sum()
        if w0 == 0 or w1 == 0: continue
        m0, m1 = (h[:i] * c[:i]).sum() / w0, (h[i:] * c[i:]).sum() / w1; b = w0 * w1 * (m0 - m1) ** 2
        if b > best: best, th = b, c[i]
    return th

def run(src):
    """v2: beda-terhadap-latar. Latar = median per piksel seluruh video (setengah resolusi). Teks warna apa pun (putih/merah) dan latar
    terang tetap terdeteksi. Hadir = porsi piksel area teks yang menyimpang > ambang Otsu per video. Batas = mask berubah > 35%."""
    path = glob.glob(f"{U}{VID[src]}-*.mp4")[0]; w, h = 320, 180
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout, np.uint8).reshape(-1, h, w, 3)
    bg = np.median(x[::3], axis=0).astype(np.int16)
    M = np.abs(x[:, 28:152, 108:320].astype(np.int16) - bg[28:152, 108:320]).max(axis=3) > 60
    n = len(M); cnt = M.reshape(n, -1).mean(1); th1 = otsu(cnt); th = otsu(cnt[cnt < th1]); present = cnt > th  # Otsu bertingkat: sebaran 3 puncak (kosong / caption / layar penuh)
    d = np.zeros(n)
    for i in range(1, n):
        d[i] = np.logical_xor(M[i], M[i - 1]).mean() / max(cnt[i], cnt[i - 1], 0.01)
    segs = []; s = None
    for i in range(n):
        if s is not None and (not present[i] or d[i] > 0.35): segs.append((s, i)); s = None
        if present[i] and s is None: s = i
    if s is not None: segs.append((s, n))
    out = [dict(t0=round(a / FPS, 2), t1=round(b / FPS, 2), mid=round((a + b) / 2 / FPS, 2), cover=round(float(np.median(cnt[a:b])), 3)) for a, b in segs if b - a >= 2]
    json.dump(dict(src=src, fps=FPS, method="v2-bgdiff-otsu", otsu=round(float(th), 4), n_samples=n, segments=out), open(f"{OUT}/segments-{src}.json", "w"), indent=1)
    print(f"{src:10s} otsu={th:.3f} segmen_teks={len(out)} durasi_teks={sum(o['t1']-o['t0'] for o in out):.0f}s")

if __name__ == "__main__":
    for s in sys.argv[1:] or list(VID): run(s)
