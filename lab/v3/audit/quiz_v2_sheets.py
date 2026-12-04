# lab/v3 kuis v2 — SUSUN LEMBAR soal dari tile tersegel. Lembar PNG tanpa jawaban -> lab/v3/validation/quiz_v2/. Output: "ok".
import json
from PIL import Image, ImageDraw, ImageFont
S = "/root/.wh_quiz_v2_sealed"; OUT = "lab/v3/validation/quiz_v2"
key = json.load(open(S + "/key.json"))
F = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
FB = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
BG, CELL, INK, MUTE, MONO = (243, 236, 220), (230, 221, 198), (42, 36, 24), (109, 96, 75), (44, 49, 34)
def crop(im): return im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
src = {k: crop(Image.open(f"{S}/tiles/src_{k}.png").convert("RGBA")) for k in ["t34", "sherman", "panzer4"]}
def id_tile(q):  # siluet monokrom, lebar bbox = ukuran soal, perlakuan identik untuk ketiga jenis
    m = src[q["kind"]]; m = m.transpose(Image.FLIP_LEFT_RIGHT) if q["flip"] else m
    w = q["size"]; h = max(1, round(m.height * w / m.width)); a = m.getchannel("A").resize((w, h), Image.LANCZOS)
    t = Image.new("RGBA", (w, h), MONO + (255,)); t.putalpha(a); return t
def a_tile(q): return crop(Image.open(f"{S}/tiles/A_{q['n']}.png").convert("RGBA"))
def sheet(items, tilef, title, lines, sections, fname):
    per = 8; cw, ch = 150, 150; y = 40 + 22 * len(lines) + 30
    rows = sum((len(v) + per - 1) // per for v in sections.values())
    im = Image.new("RGB", (40 + per * cw, y + rows * ch + 60 * len(sections) + 40), BG); d = ImageDraw.Draw(im)
    d.text((30, 16), title, fill=INK, font=FB(20))
    for i, l in enumerate(lines): d.text((30, 46 + 22 * i), l, fill=MUTE, font=F(14))
    for sec, qs in sections.items():
        d.text((30, y), sec, fill=INK, font=FB(16)); y += 34
        for i, q in enumerate(qs):
            x0, y0 = 30 + (i % per) * cw, y + (i // per) * ch; fs = q["size"] * 2
            d.rectangle([x0, y0 + 20, x0 + fs, y0 + 20 + fs], fill=CELL); t = tilef(q)
            im.paste(t, (x0 + (fs - t.width) // 2, y0 + 20 + (fs - t.height) // 2), t)
            d.text((x0, y0), str(q["n"]), fill=INK, font=FB(14)); d.text((x0, y0 + 26 + fs), "jawab: ______", fill=MUTE, font=F(12))
        y += ((len(qs) + per - 1) // per) * ch + 26
    im.save(f"{OUT}/{fname}")
A, B = key["A"], key["B"]
sheet(A, a_tile, "Kuis v2 · Bagian A: arah (36 soal)",
      ["Lihat pada zoom 100% (ukuran asli piksel). Glif tampil pada ukuran produksinya.",
       "Siluet samping: tulis arah DEPAN kendaraan: kiri / kanan.",
       "Tampak atas: tulis arah HULL dan arah MERIAM: E, NE, N, NW, W, SW, S, SE (atas = N). Format jawaban: hull W, meriam NE."],
      {"A1. Glif 48 px (soal 1-24)": [q for q in A if q["size"] == 48], "A2. Glif 32 px (soal 25-36)": [q for q in A if q["size"] == 32]}, "sheet_A_arah.png")
sheet(B, id_tile, "Kuis v2 · Bagian B: identitas kendaraan (24 soal)",
      ["Lihat pada zoom 100%. Semua siluet satu warna, tanpa label, lebar sama per ukuran.",
       "Tulis jenisnya: T-34 / Sherman / Panzer IV. Kerjakan B1 (32 px) dulu, baru B2 (48 px). Jangan kembali mengubah jawaban B1."],
      {"B1. Siluet 32 px (soal 1-12)": [q for q in B if q["size"] == 32], "B2. Siluet 48 px (soal 13-24)": [q for q in B if q["size"] == 48]}, "sheet_B_identitas.png")
print("ok")
