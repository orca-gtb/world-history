"""PHASE 1B jalur VISUAL, tahap 2: contact sheet frame tengah tiap segmen teks (untuk dibaca), plus frame celah (tanpa teks terdeteksi) untuk cek baris terlewat.
Keluaran (gitignored): voice-library/reference/phase1b/sheets/<src>-NN.png, gaps/<src>-NN.png"""
import subprocess, json, glob, sys, os
from PIL import Image, ImageDraw, ImageFont
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
VID = {"wehrmacht": "9546b928", "ostheer": "eb697f95", "us": "16baa7ce", "soviet": "c105e641", "active": "45f4e75d"}
B = "voice-library/reference/phase1b"; FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
COLS, ROWS, TW, TH, LB = 2, 3, 640, 360, 30

def grab(path, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.frombytes("RGB", (640, 360), raw)

def sheet(path, items, out):
    per = COLS * ROWS; os.makedirs(os.path.dirname(out % 0), exist_ok=True); files = []
    for k in range(0, len(items), per):
        im = Image.new("RGB", (COLS * TW, ROWS * (TH + LB)), (20, 20, 20)); dr = ImageDraw.Draw(im)
        for j, (label, t) in enumerate(items[k:k + per]):
            x, y = (j % COLS) * TW, (j // COLS) * (TH + LB)
            dr.rectangle([x, y, x + TW, y + LB], fill=(255, 230, 0)); dr.text((x + 8, y + 3), label, fill=(0, 0, 0), font=FONT)
            im.paste(grab(path, t), (x, y + LB))
        f = out % (k // per + 1); im.save(f); files.append(f)
    return files

def run(src):
    path = glob.glob(f"{U}{VID[src]}-*.mp4")[0]; S = json.load(open(f"{B}/segments-{src}.json"))["segments"]
    items = [(f"{src[:3].upper()} S{i + 1:02d}  {s['t0']:.1f}-{s['t1']:.1f}s", s["mid"]) for i, s in enumerate(S)]
    a = sheet(path, items, f"{B}/sheets/{src}-%02d.png")
    # celah > 1.5 dtk tanpa teks terdeteksi: ambil satu frame di tengah celah
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout)
    edges = [0.0] + [x for s in S for x in (s["t0"], s["t1"])] + [dur]; gaps = []
    for i in range(0, len(edges), 2):
        g0, g1 = edges[i], edges[i + 1]
        if g1 - g0 > 1.5: gaps.append((f"{src[:3].upper()} GAP {g0:.1f}-{g1:.1f}s", (g0 + g1) / 2))
    b = sheet(path, gaps, f"{B}/gaps/{src}-%02d.png")
    print(src, "sheets", len(a), "gap-sheets", len(b), "gaps", len(gaps))

if __name__ == "__main__":
    for s in sys.argv[1:] or list(VID): run(s)
