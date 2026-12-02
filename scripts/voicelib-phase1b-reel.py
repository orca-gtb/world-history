"""PHASE 1B - Human Listening Reel: 17 KEEP CANDIDATE + 10 HUMAN CHECK prioritas tertinggi (dari triage.json). Data sumber & triage hanya dibaca.
Batas klip = klip A review-pack, diperluas bila segmen suara terukur (katalog 219) melintasi batas, lalu titik potong digeser ke bingkai hening terdekat
(<= -55 dBFS) supaya ucapan tetangga (bisa faksi lain) tidak terpotong. Audio tidak diproses (tanpa fade/normalisasi).
Lokal (gitignored): voice-library/reference/phase1b/listening-reel/  ·  Commit: voice-library/qc/phase1b/HUMAN-LISTENING-REEL-MANIFEST.md"""
import json, glob, subprocess, os, csv, shutil, zipfile, numpy as np
B = "voice-library/reference/phase1b"; OUT = f"{B}/listening-reel"; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(f"{OUT}/clips")
NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; MP3 = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
TRI = {r["item"]: r for r in json.load(open(f"{B}/triage.json"))["items"]}; HAR = {i["item"]: i for i in json.load(open(f"{B}/review-pack/items.json"))}
SEG = json.load(open("voice-library/metadata/reference-segments.json"))["segments"]
LINES = json.load(open(f"{B}/lines.json"))
INSERT = {"wehrmacht": [(311.0, 323.0)], "us": [(238.0, 245.0)], "soviet": [(338.4, 351.8)], "active": [(103.2, 118.4), (122.2, 136.6)]}  # sama dgn triage
SIL, MAXEXT, SNAP = -55.0, 6.0, 0.5
keep = sorted([r for r in TRI.values() if r["category"] == "KEEP CANDIDATE"], key=lambda r: (["wehrmacht", "ostheer", "us", "soviet", "active"].index(r["src"]), r["item"]))
hc = sorted([r for r in TRI.values() if r["category"] == "HUMAN CHECK"], key=lambda r: -r["priority_score"])[:10]
sel = [("KEEP CANDIDATE", r) for r in keep] + [("HUMAN CHECK", r) for r in hc]
DB = {}
def db(s):
    if s not in DB:
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", glob.glob(f"{U}{MP3[s]}-*.mp3")[0], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
        n = len(x) // 160; DB[s] = (20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-12)), len(x) / 16000)
    return DB[s]
def bounds(s, a0, b0):
    d, dur = db(s); a, b = a0, b0; notes = []
    for _ in range(4):   # perluas bila segmen melintasi batas (bisa berantai)
        for g in [g for g in SEG if g["source"] == s]:
            if g["t_start"] < a < g["t_end"]: a = g["t_start"] - 0.3; notes.append(f"awal diperluas ke {g['id']}")
            if g["t_start"] < b < g["t_end"]: b = g["t_end"] + 0.3; notes.append(f"akhir diperluas ke {g['id']}")
    capped_a, capped_b = a < a0 - MAXEXT, b > b0 + MAXEXT
    if capped_a: a = a0 - MAXEXT
    if capped_b: b = b0 + MAXEXT
    def cut(t, direction, capped):
        """Hening (<= -55 dBFS) terdekat dalam 0,5 dtk; jika tidak ada atau batas perluasan tercapai: jeda berenergi TERENDAH dalam 1,5 dtk ke arah dalam/luar."""
        i = int(t * 100)
        rng = range(i, max(0, i - int(SNAP * 100)), -1) if direction < 0 else range(i, min(len(d) - 1, i + int(SNAP * 100)))
        if not capped:
            for k in rng:
                if d[k] <= SIL: return k / 100, None
        lo, hi = (max(0, i - 150), min(len(d) - 1, i + 50)) if direction > 0 else (max(0, i - 50), min(len(d) - 1, i + 150))
        k = lo + int(np.argmin(d[lo:hi])); return k / 100, float(d[k])
    a, la = cut(max(0.0, a), -1, capped_a); b, lb = cut(min(dur, b), +1, capped_b)
    if la is not None: notes.append(f"awal dipotong di jeda terendah {la:.0f} dBFS" + (" (batas perluasan 6 dtk tercapai: segmen katalog panjang)" if capped_a else ""))
    if lb is not None: notes.append(f"akhir dipotong di jeda terendah {lb:.0f} dBFS" + (" (batas perluasan 6 dtk tercapai: segmen katalog panjang)" if capped_b else ""))
    ok_a = la is None or la <= SIL; ok_b = lb is None or lb <= SIL
    return round(a, 2), round(b, 2), list(dict.fromkeys(notes)), bool(ok_a and ok_b)
def run(cmd): subprocess.run(cmd, check=True)
SRx = 44100
_tb = np.arange(int(0.12 * SRx)) / SRx; _tone = (0.25 * np.sin(2 * np.pi * 1000 * _tb)).astype(np.float32)
BEEPA = np.concatenate([_tone, np.zeros(int(0.08 * SRx), np.float32), _tone]); PREA = np.zeros(int(0.9 * SRx), np.float32); POSTA = np.zeros(int(1.6 * SRx), np.float32)
dur_of = lambda p: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
def pcm(src_path, a, b): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", src_path, "-ac", "1", "-ar", str(SRx), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
rows = []; parts = []; nsamp = 0
for n, (cat, r) in enumerate(sel, 1):
    h = HAR[r["item"]]; s = r["src"]; A = h["clips"][0]
    a, b, notes, clean_cut = bounds(s, A["t0"], A["t1"])
    fn = f"{n:02d}_{r['item']}_{r['visual_id']}.mp3"
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", glob.glob(f"{U}{MP3[s]}-*.mp3")[0], "-ac", "1", "-ar", "44100", "-b:a", "128k", f"{OUT}/clips/{fn}"])
    seg = pcm(glob.glob(f"{U}{MP3[s]}-*.mp3")[0], a, b); d = len(seg) / SRx
    start = (nsamp + len(BEEPA) + len(PREA)) / SRx; parts += [BEEPA, PREA, seg, POSTA]; nsamp += len(BEEPA) + len(PREA) + len(seg) + len(POSTA)
    if not clean_cut:   # titik potong tidak hening: cek apakah berada di elemen non-game yang tercatat (VISUAL, Phase 1B)
        for tp, lbl in ((a, "awal"), (b, "akhir")):
            hit = [o for o in LINES if o["src"] == s and o["kind"] in ("MEME_INSERT", "OUTRO", "CREDITS", "INTRO", "CARD_NO_CAPTION+MEME", "CREATOR_NOTE") and o["t0"] - 0.5 <= tp <= o["t1"] + 0.5]
            ins = [w for w in INSERT.get(s, []) if w[0] <= tp <= w[1]]
            if hit: notes.append(f"titik {lbl} ({tp:.2f} dtk) berada di {hit[0]['kind']} {hit[0]['id']} (VISUAL): bukan voice line game")
            elif ins: notes.append(f"titik {lbl} ({tp:.2f} dtk) berada di sisipan non-game {ins[0][0]}–{ins[0][1]} dtk (VISUAL, catatan bacaan frame Phase 1B): bukan voice line game")
    m = r["metrics"]; tgt = [round(m["seg_t"][0] - a, 2), round(m["seg_t"][1] - a, 2)] if m else None
    nb = [g["id"] for g in SEG if g["source"] == s and g["t_end"] > a and g["t_start"] < b]
    rows.append(dict(order=n, item=r["item"], category=cat, visual_id=r["visual_id"], scribe_ids=r["scribe_ids"], video=NAME[s], src_file=os.path.basename(glob.glob(f"{U}{MP3[s]}-*.mp3")[0]),
                     src_window=[a, b], harA_window=[A["t0"], A["t1"]], clip=fn, clip_dur=round(d, 2), reel_start=round(start, 2), reel_end=round(start + d, 2),
                     target_segment=m.get("main_seg") if m else None, target_in_clip=tgt, segments_in_clip=nb, cut_notes=notes, clean_cut=clean_cut,
                     triage_reason=[x for x in r["reasons"] if not x.startswith("info:")], priority_score=r["priority_score"],
                     caption=h["VISUAL"]["text"], scribe=" / ".join(x["text"] for x in h["TRANSCRIPT"])))
reel = np.concatenate(parts); wav = f"{OUT}/_reel.f32"; reel.tofile(wav)
run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SRx), "-ac", "1", "-i", wav, "-c:a", "libmp3lame", "-b:a", "128k", f"{OUT}/HUMAN-LISTENING-REEL.mp3"]); os.remove(wav)
reel_dur = nsamp / SRx
json.dump(dict(rows=rows, reel_duration=reel_dur, separator="bip ganda 1 kHz (0,32 dtk) + hening 0,9 dtk sebelum klip, hening 1,6 dtk sesudah klip"), open(f"{OUT}/manifest.json", "w"), ensure_ascii=False, indent=1)
mm = lambda x: f"{int(x // 60)}:{x % 60:05.2f}"
def manifest(red):
    M = ["# Human Listening Reel: Manifest", "", f"Phase 1B · {len(rows)} klip ({len(keep)} KEEP CANDIDATE + {len(hc)} HUMAN CHECK prioritas tertinggi) · durasi reel {mm(reel_dur)}.", "",
         "Tujuan dengar: **(1) identitas faksi, (2) jumlah pembicara, (3) kelayakan sebagai referensi karakter vokal.** Semua item belum didengar oleh AI; data di bawah berasal dari pengukuran (AUDIO-MEASURED), frame video (VISUAL), Scribe (TRANSCRIPT), dan triage (INFERENCE).", "",
         "Format reel: setiap klip didahului **bip ganda** + hening 0,9 dtk, diikuti hening 1,6 dtk. Kolom *reel* = waktu mulai klip di reel. Audio tidak diproses (tanpa fade/normalisasi), jadi level antar-klip bisa berbeda.", "",
         "Batas klip: klip A review-pack, diperluas bila segmen suara melintasi batas, lalu dipotong di bingkai hening terdekat (≤ −55 dBFS). Kolom *target di klip* = posisi segmen yang dinilai triage; suara lain di klip adalah konteks (bisa baris/faksi lain).", "",
         "| # | reel | HR | kategori | ID visual | ID Scribe | video | sumber (dtk) | klip (dtk) | target di klip (dtk) [AUDIO-MEASURED] | segmen di klip | catatan potong | alasan triage [INFERENCE] |" + ("" if red else " caption [VISUAL] | Scribe [TRANSCRIPT] |"),
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|" + ("" if red else "---|---|")]
    for x in rows:
        M.append(f"| {x['order']} | {mm(x['reel_start'])} | {x['item']} | {x['category']} | {x['visual_id']} | {' '.join(x['scribe_ids']) or '-'} | {x['video']} | {x['src_window'][0]:.2f}–{x['src_window'][1]:.2f} | {x['clip_dur']:.1f} | "
                 f"{('%.1f–%.1f' % tuple(x['target_in_clip'])) if x['target_in_clip'] else '-'} | {' '.join(x['segments_in_clip'])} | {'; '.join(x['cut_notes']) or 'tanpa perluasan; potong di hening' if x['clean_cut'] else '; '.join(x['cut_notes'])} | {'; '.join(x['triage_reason'])} |"
                 + ("" if red else f" {x['caption']} | {x['scribe'] or '-'} |"))
    M += ["", "## Isian pendengar (HUMAN-VERIFIED)", "", "Isi di `HUMAN-LISTENING-RESULTS.csv` (satu baris per klip, ID HR sudah terisi). Kolom:", "",
          "- **faksi_terdengar**: WEHRMACHT / OSTHEER / US / SOVIET / LAIN (tulis) / UNKNOWN. Jangan dipaksakan; UNKNOWN itu jawaban sah.",
          "- **jumlah_pembicara**: 1 / 2 / 3+ / TIDAK-YAKIN (hitung di sekitar *target di klip*; suara konteks dicatat di catatan).",
          "- **ada_gangguan**: TIDAK / MUSIK / EFEK / SUARA-LAIN / DISTORSI (boleh lebih dari satu).",
          "- **layak_referensi**: YA / TIDAK / RAGU, dan **alasan** singkat.",
          "- **catatan** bebas; **reviewer**; **tanggal**.", "",
          "Hasil disimpan sebagai berkas baru di `metadata/phase1b/human-review/` (mis. `listening-reel-results-YYYY-MM-DD.csv`). Data sumber, hasil Phase 1B, dan triage tidak ditimpa.", "",
          "Batas: Phase 2 dan Voice Identity Bible belum dimulai; menunggu hasil pendengaran dan evaluasi Angie."]
    return "\n".join(M) + "\n"
open(f"{OUT}/MANIFEST.md", "w").write(manifest(False))
open("voice-library/qc/phase1b/HUMAN-LISTENING-REEL-MANIFEST.md", "w").write(manifest(True))
with open(f"{OUT}/HUMAN-LISTENING-RESULTS.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["order", "item", "visual_id", "scribe_ids", "category", "reel_start", "HUMAN-VERIFIED: faksi_terdengar", "HUMAN-VERIFIED: jumlah_pembicara", "HUMAN-VERIFIED: ada_gangguan", "HUMAN-VERIFIED: layak_referensi", "HUMAN-VERIFIED: alasan", "HUMAN-VERIFIED: catatan", "reviewer", "tanggal"])
    for x in rows: w.writerow([x["order"], x["item"], x["visual_id"], " ".join(x["scribe_ids"]), x["category"], mm(x["reel_start"])] + [""] * 8)
zp = f"{B}/listening-reel.zip"
with zipfile.ZipFile(zp, "w") as z:
    for root, _, fs in os.walk(OUT):
        for fn in fs: z.write(os.path.join(root, fn), os.path.relpath(os.path.join(root, fn), B))
print(f"{len(rows)} klip, reel {mm(reel_dur)}, potong bersih {sum(x['clean_cut'] for x in rows)}/{len(rows)}, diperluas {sum(bool([n for n in x['cut_notes'] if 'diperluas' in n]) for x in rows)}, batas tercapai {sum(any('BATAS' in n for n in x['cut_notes']) for x in rows)}, zip {os.path.getsize(zp)/1e6:.1f} MB")
