"""PHASE 1B jalur VISUAL, tahap 3: pindai CELAH (di luar segmen teks terdeteksi) per 0,5 dtk di SELURUH layar, supaya teks di luar zona deteksi
(mis. subtitle bawah, label kuning, teks meme) tidak terlewat. Frame yang tampilannya berubah (vs frame terpilih sebelumnya) masuk contact sheet.
Keluaran (gitignored): voice-library/reference/phase1b/gapscan/<src>-NN.png"""
import subprocess, json, glob, sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
VID = {"wehrmacht": "9546b928", "ostheer": "eb697f95", "us": "16baa7ce", "soviet": "c105e641", "active": "45f4e75d"}
B = "voice-library/reference/phase1b"; FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
STEP = 0.5; W, H = 640, 360

def run(src):
    path = glob.glob(f"{U}{VID[src]}-*.mp4")[0]; S = json.load(open(f"{B}/segments-{src}.json"))["segments"]
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={1/STEP}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    picks = []; last = None; i = 0
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        t = i * STEP; i += 1
        if any(s["t0"] - 0.2 <= t <= s["t1"] + 0.2 for s in S): last = None; continue
        f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        wm = (f.min(axis=2) > 200)                       # piksel putih (teks)
        ym = (f[..., 0] > 200) & (f[..., 1] > 180) & (f[..., 2] < 90)   # kuning (label skill)
        sig = np.r_[wm[::4, ::4].ravel(), ym[::4, ::4].ravel()]
        if last is None or np.logical_xor(sig, last).mean() > 0.003:
            picks.append((t, Image.frombytes("RGB", (W, H), b))); last = sig
    os.makedirs(f"{B}/gapscan", exist_ok=True)
    for k in range(0, len(picks), 6):
        im = Image.new("RGB", (1280, 3 * 390), (20, 20, 20)); dr = ImageDraw.Draw(im)
        for j, (t, fr) in enumerate(picks[k:k + 6]):
            x, y = (j % 2) * 640, (j // 2) * 390
            dr.rectangle([x, y, x + 640, y + 30], fill=(0, 200, 255)); dr.text((x + 8, y + 3), f"{src[:3].upper()} CELAH t={t:.1f}s", fill=(0, 0, 0), font=FONT)
            im.paste(fr, (x, y + 30))
        im.save(f"{B}/gapscan/{src}-{k // 6 + 1:02d}.png")
    print(src, "frame celah berubah:", len(picks), "lembar:", (len(picks) + 5) // 6)

if __name__ == "__main__":
    for s in sys.argv[1:] or list(VID): run(s)
