"""PHASE 1B jalur VISUAL: lembar frame rapat untuk satu rentang waktu (cek batas caption / teks kecil). Pakai: src t0 t1 step tag"""
import subprocess, glob, sys
from PIL import Image, ImageDraw, ImageFont
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
VID = {"wehrmacht": "9546b928", "ostheer": "eb697f95", "us": "16baa7ce", "soviet": "c105e641", "active": "45f4e75d"}
src, t0, t1, step, tag = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
p = glob.glob(f"{U}{VID[src]}-*.mp4")[0]; F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
ts = []; t = t0
while t <= t1 + 1e-6: ts.append(round(t, 2)); t += step
for k in range(0, len(ts), 6):
    im = Image.new("RGB", (1280, 3 * 390), (20, 20, 20)); d = ImageDraw.Draw(im)
    for j, t in enumerate(ts[k:k + 6]):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", p, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        x, y = (j % 2) * 640, (j // 2) * 390; d.rectangle([x, y, x + 640, y + 30], fill=(255, 120, 0)); d.text((x + 8, y + 3), f"{src[:3].upper()} {tag} t={t}s", fill=(0, 0, 0), font=F)
        im.paste(Image.frombytes("RGB", (640, 360), raw), (x, y + 30))
    im.save(f"voice-library/reference/phase1b/gapscan/{src}-{tag}-{k // 6 + 1}.png")
print(len(ts), "frame")
