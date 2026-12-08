# Hitung kata VO per beat dari SCRIPT.md (baris berawalan "> ") + estimasi durasi (157 wpm, +1,8 dtk jeda per beat).
import re, sys
s = open("longform/me262/SCRIPT.md").read()
beats = re.split(r"\n\*\*(B\d\d[a-z]?)[^\n]*\n", s)
tot = 0; rows = []
for i in range(1, len(beats), 2):
    vo = " ".join(l[2:] for l in beats[i + 1].split("\n") if l.startswith("> "))
    if beats[i] == "B01": vo = ""  # cold open: radio, bukan narator (durasi visual 16 dtk)
    w = len(vo.split()); d = w / 157 * 60 + 1.8 + (16 if beats[i] == "B01" else 0); tot += d
    rows.append((beats[i], w, d))
for b, w, d in rows: print(f"{b} {w:4d} kata {d:6.1f} dtk")
print(f"TOTAL {sum(r[1] for r in rows)} kata · estimasi {int(tot//60)}:{tot%60:04.1f}")
