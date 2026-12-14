"""SRT dari timing kata VO, mengikuti urutan & panjang beat yang sama dengan m262_assemble.py.
python3 lab/v4/film/m262_srt.py longform/me262/me262_en_v3.srt"""
import json, sys, importlib.util
spec = importlib.util.spec_from_file_location("asm", "lab/v4/film/m262_assemble.py"); asm = importlib.util.module_from_spec(spec)
sys.argv_bak = sys.argv; sys.argv = ["x"]; spec.loader.exec_module(asm); sys.argv = sys.argv_bak
T, LEAD = asm.T, asm.LEAD
s, tot = asm.starts()
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); sec = x % 60; return f"{h:02d}:{m:02d}:{int(sec):02d},{int(round((sec - int(sec)) * 1000)):03d}".replace(",1000", ",999")
cues = [(0.15, 3.8, "[DRAMATISATION] Bandits, six o'clock\nhigh... wait. What is that?"), (9.55, 12.5, "[DRAMATISATION] No props!\nIt's got no propellers!")]
def wrap(ws):
    txt = " ".join(ws)
    if len(txt) <= 42: return txt
    best = min(range(1, len(ws)), key=lambda i: abs(len(" ".join(ws[:i])) - len(" ".join(ws[i:]))))
    return " ".join(ws[:best]) + "\n" + " ".join(ws[best:])
for b in asm.ORDER:
    w = T[b]["w"]; t0 = s[b] + LEAD; end_vo = t0 + T[b]["vo"]; cur = []
    for i, (word, t) in enumerate(w):
        cur.append((word, t))
        nxt = w[i + 1][1] if i + 1 < len(w) else None
        txt = " ".join(x for x, _ in cur)
        brk = nxt is None or (word[-1] in ".?!" and len(txt) > 20) or len(txt) > 70 or (nxt - t > 0.7) or (word[-1] in ",;:" and len(txt) > 45)
        if brk:
            a = t0 + cur[0][1]; e = (t0 + nxt - 0.05) if nxt is not None else min(end_vo + 0.2, t0 + t + 1.2)
            e = max(e, a + 0.9)
            cues.append((a, e, wrap([x for x, _ in cur]))); cur = []
cues.sort()
for i in range(len(cues) - 1):   # tanpa tumpang tindih
    a, e, x = cues[i]
    if e > cues[i + 1][0] - 0.02: cues[i] = (a, cues[i + 1][0] - 0.02, x)
out = "\n".join(f"{i+1}\n{ts(a)} --> {ts(e)}\n{x}\n" for i, (a, e, x) in enumerate(cues))
open(sys.argv[1], "w").write(out); print(len(cues), "cue · total", round(tot, 2), "s")
