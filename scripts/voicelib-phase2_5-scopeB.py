"""PHASE 2.5 Scope B - perluasan kandidat dari 128 baris Phase 1B yang MATCH_ALIGNED (caption cocok Scribe pada waktu yang sama).
Hanya membaca artefak Phase 1B/2. Saringan teknis (AUDIO-MEASURED/TRANSCRIPT) sama ketatnya dengan triage; pemilihan = INFERENCE untuk menutup celah cakupan.
Keluaran: voice-library/phase2_5/scopeB/candidates.json (tanpa teks game) + klip lokal per batch (voice-library/reference/phase2_5/scopeB/)."""
import json, csv, glob, subprocess, os, re, shutil, collections, random, numpy as np
B = "voice-library/reference/phase1b"; SRCS = ["ostheer", "wehrmacht", "us", "soviet", "active"]
NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; MP3 = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
SEG = [g for g in json.load(open("voice-library/metadata/reference-segments.json"))["segments"]]; SEGD = {g["id"]: g for g in SEG}
AN = [r for r in json.load(open(f"{B}/analysis.json"))["lines"] if r["kind"] == "VOICELINE" and r["status"] == "MATCH_ALIGNED"]
CLS = json.load(open("voice-library/metadata/phase1b/classification.json")); CAT = CLS["codes"]; CARD = CLS["card_codes"]
LINES = {o["id"]: o for o in json.load(open(f"{B}/lines.json"))}
TR = {}
for s in SRCS:
    for u in json.load(open(f"voice-library/reference/transcripts/{s}.json")): TR[u["id"]] = u
INSERT = {"wehrmacht": [(311.0, 323.0)], "us": [(238.0, 245.0)], "soviet": [(338.4, 351.8)], "active": [(103.2, 118.4), (122.2, 136.6)], "ostheer": []}
P2 = list(csv.reader(open("voice-library/phase2/VOICE_SAMPLE_INDEX.csv", encoding="utf-8-sig"))); h = P2[0]; LIB = [dict(zip(h, r)) for r in P2[2:]]
lib_ref = [r for r in LIB if r["library_status"].startswith("REFERENCE")]
def norm(t): return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", t.lower())).strip()
lib_text = {norm(r["_c"]) for r in []}  # teks caption library dibaca dari berkas lokal
full = list(csv.reader(open("voice-library/reference/phase2/VOICE_SAMPLE_INDEX_full.csv", encoding="utf-8-sig"))); fh = full[0]
lib_text = {norm(dict(zip(fh, r))["caption_VISUAL"]) for r in full[2:] if dict(zip(fh, r))["library_status"].startswith("REFERENCE")}
lib_cov = collections.defaultdict(set)
for r in lib_ref:
    for c in r["communication_function"].split(", "): lib_cov[r["source_group"]].add(c)
AUD = {}
def db(s):
    if s not in AUD:
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", glob.glob(f"{U}{MP3[s]}-*.mp3")[0], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
        n = len(x) // 160; AUD[s] = (x, 20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-12)))
    return AUD[s]
def reliability(g):
    if g["dur_s"] > 4.5 or g["voiced_ratio"] < 0.25 or g.get("kind_guess") != "ucapan": return "RENDAH"
    if g["dur_s"] <= 3.0 and g["voiced_ratio"] >= 0.45: return "TINGGI"
    return "SEDANG"
srt = {s: sorted([g for g in SEG if g["source"] == s], key=lambda g: g["t_start"]) for s in SRCS}
pool = []; why = collections.Counter()
for r in AN:
    s = r["src"]; o = LINES[r["id"]]; segs = [SEGD[a] for a in r["acoustic_ids"] if a in SEGD]
    if not segs: why["tanpa segmen"] += 1; continue
    g = max(segs, key=lambda g: g["dur_s"] * g["voiced_ratio"]); x, d = db(s); a, b = g["t_start"], g["t_end"]
    if reliability(g) == "RENDAH": why["keandalan RENDAH"] += 1; continue
    if len(segs) >= 2: why[">=2 segmen di jendela caption"] += 1; continue
    if any(a0 - 1 <= a <= a1 + 1 for a0, a1 in INSERT[s]): why["dekat sisipan non-game"] += 1; continue
    pre, post = d[int((a - 0.6) * 100):int((a - 0.1) * 100)], d[int((b + 0.1) * 100):int((b + 0.6) * 100)]
    floor = float(max(np.median(pre) if len(pre) else -120, np.median(post) if len(post) else -120))
    if floor > -60: why["latar > -60 dBFS"] += 1; continue
    seg_x = x[int(a * 16000):int(b * 16000)]; clip = float((np.abs(seg_x) >= 0.98).mean()) if len(seg_x) else 0
    if clip >= 0.002: why["clipping >= 0,2%"] += 1; continue
    i = srt[s].index(g); gb = a - srt[s][i - 1]["t_end"] if i > 0 else 9; ga = srt[s][i + 1]["t_start"] - b if i + 1 < len(srt[s]) else 9
    if gb < 0.4 or ga < 0.4: why["tetangga < 0,4 dtk"] += 1; continue
    ev = [u for u in TR.values() if u["id"].startswith(s + "-") and u["cls"] in ("MUSIC", "VOCAL_NONSPEECH", "SPEECH_UNTRANSCRIBED") and u["t_start"] < b and max(u["t_end"], u["t_start"] + .05) > a]
    if ev: why["event musik/vokal/ucapan-tak-tertranskripsi"] += 1; continue
    nd = [u for u in TR.values() if u["id"].startswith(s + "-") and u["cls"] in ("DIALOG", "PROMO") and u["t_start"] < b + 0.2 and max(u["t_end"], u["t_start"] + .05) > a - 0.2]
    if len(nd) >= 2: why[">=2 unit dialog Scribe"] += 1; continue
    langs = {l for l in [__import__("json").load(open(f"voice-library/metadata/ingestion/{s}-annotations.json"))] if False}
    c = CLS["lines"].get(r["id"], {}); cats = c.get("cats", [])
    nt = norm(o["text_orig"])
    if nt in lib_text: why["teks sama dgn sampel library"] += 1; continue
    pool.append(dict(visual_id=r["id"], src=s, seg=g["id"], t0=a, t1=b, dur=g["dur_s"], vr=g["voiced_ratio"], f0=g["f0_med_hz"], span=g["f0_span_st"], syl=g["syl_per_s_proxy"], rel=reliability(g),
                     floor=round(floor, 1), cats=cats, card=c.get("card_type", ""), lang=o["lang_label"], scribe=r["scribe_in_window"], text_key=nt))
print("pool:", len(pool), "dari", len(AN)); print(dict(why))
print(collections.Counter(p["src"] for p in pool)); print("cats per sumber:", {s: collections.Counter(c for p in pool if p["src"] == s for c in p["cats"]).most_common() for s in SRCS})
json.dump(pool, open(f"{B}/scopeB_pool.json", "w"), indent=1)

# ================= PEMILIHAN (INFERENCE) =================
W = {"SPOT": 3.0, "CAS": 3.0, "UF": 3.0, "REINF": 2.5, "VEHCOM": 2.0, "CMD": 2.0, "ACK": 1.5, "COMBAT": 1.5, "MOVE": 1.5, "PREP": 1.0, "SKILL": 1.0, "OTHER": 0.2}
name2code = {v: k for k, v in CAT.items()}
QUOTA = {"ostheer": 8, "wehrmacht": 6, "us": 5, "soviet": 4, "active": 2}
sel = {}; used_text = set()
for s in SRCS:
    P = [p for p in pool if p["src"] == s]; have = {name2code[c] for c in lib_cov[NAME[s]] if c in name2code}; chosen = []; cov = set(have); cards = set(); f0s = []
    while len(chosen) < QUOTA[s]:
        best = None
        for p in P:
            if p in chosen or p["text_key"] in used_text: continue
            new = [c for c in p["cats"] if c not in cov]
            sc = sum(W[c] for c in new) * 1.6 + sum(W[c] for c in p["cats"] if c in cov) * 0.15
            sc += 0.5 if p["card"] not in cards else 0; sc += 0.5 if p["rel"] == "TINGGI" else 0
            if any(abs(p["f0"] - f) / f < 0.08 for f in f0s): sc -= 0.8
            if s == "active" and not new: continue            # Active hanya jika menambah fungsi
            if best is None or sc > best[0]: best = (sc, p, new)
        if best is None or best[0] <= 0.3: break
        sc, p, new = best; p["why"] = ("menambah fungsi: " + ", ".join(CAT[c] for c in new)) if new else "variasi nada/tipe kartu"; p["score"] = round(sc, 2)
        chosen.append(p); used_text.add(p["text_key"]); cov |= set(p["cats"]); cards.add(p["card"]); f0s.append(p["f0"])
    sel[s] = chosen
print({s: len(v) for s, v in sel.items()})

# ================= BATCH, KLIP, DOKUMEN =================
OUTC = "voice-library/phase2_5"; LOC = "voice-library/reference/phase2_5/scopeB"; shutil.rmtree(LOC, ignore_errors=True); os.makedirs(f"{LOC}"); os.makedirs(f"{OUTC}/scopeB", exist_ok=True)
SR2 = 44100; PAD = 0.15; tone = (0.25 * np.sin(2 * np.pi * 1000 * np.arange(int(0.15 * SR2)) / SR2)).astype(np.float32); z = lambda t: np.zeros(int(t * SR2), np.float32)
def pcm(path, a, b): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, a):.3f}", "-to", f"{b:.3f}", "-i", path, "-ac", "1", "-ar", str(SR2), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
BATCH = {1: "ostheer", 2: "wehrmacht", 3: "us", 4: "soviet", 5: "active"}; mm = lambda t: f"{int(t // 60)}:{t % 60:05.2f}"; allc = []
for bn, s in BATCH.items():
    C = list(sel[s]); random.Random(20261204 + bn).shuffle(C); os.makedirs(f"{LOC}/batch{bn}/clips"); parts = []; n = 0; src = glob.glob(f"{U}{MP3[s]}-*.mp3")[0]
    for i, p in enumerate(C, 1):
        x = pcm(src, p["t0"] - PAD, p["t1"] + PAD); fn = f"B{bn}-{i:02d}.mp3"; x.tofile(f"{LOC}/_t.f32")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR2), "-ac", "1", "-i", f"{LOC}/_t.f32", "-b:a", "128k", f"{LOC}/batch{bn}/clips/{fn}"], check=True)
        p.update(batch=bn, no=i, file=fn, reel_t=round((n + len(tone) + len(z(0.6))) / SR2, 2)); seq = [tone, z(0.6), x, z(1.2), x, z(2.0)]; n += sum(len(q) for q in seq); parts += seq; allc.append(p)
    os.remove(f"{LOC}/_t.f32"); np.concatenate(parts).tofile(f"{LOC}/_r.f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR2), "-ac", "1", "-i", f"{LOC}/_r.f32", "-b:a", "128k", f"{LOC}/batch{bn}/BATCH{bn}_REEL.mp3"], check=True); os.remove(f"{LOC}/_r.f32")
    with open(f"{OUTC}/scopeB/PHASE2_5_SCOPEB_BATCH{bn}_TEMPLATE.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(["no", "candidate_id", "source_group", "HUMAN-VERIFIED: timbre_bebas", "HUMAN-VERIFIED: accent_kesan", "HUMAN-VERIFIED: articulation", "HUMAN-VERIFIED: energy_1_5", "HUMAN-VERIFIED: delivery",
                                      "HUMAN-VERIFIED: speaker_count", "HUMAN-VERIFIED: character_impression", "HUMAN-VERIFIED: faction_impression_opsional", "HUMAN-VERIFIED: catatan", "reviewer", "tanggal"])
        for p in sorted(C, key=lambda q: q["no"]): w.writerow([p["no"], p["visual_id"], NAME[s]] + [""] * 11)
    p0 = {"batch": bn, "reel_s": round(n / SR2, 1)}; BATCH[bn] = (s, round(n / SR2, 1))
json.dump([{k: v for k, v in p.items() if k != "text_key"} for p in allc], open(f"{OUTC}/scopeB/candidates.json", "w"), indent=1)
json.dump([{k: v for k, v in p.items()} for p in allc], open(f"{LOC}/candidates_full.json", "w"), indent=1)
# cakupan sebelum/sesudah
codes = ["ACK", "MOVE", "COMBAT", "UF", "PREP", "CAS", "CMD", "SPOT", "VEHCOM", "REINF", "SKILL"]
def cnt_lib(s): return collections.Counter(name2code[c] for r in lib_ref if r["source_group"] == NAME[s] for c in r["communication_function"].split(", ") if c in name2code)
def cnt_sel(s): return collections.Counter(c for p in sel[s] for c in p["cats"])
tbl = lambda hh, rr: "\n".join(["| " + " | ".join(hh) + " |", "|" + "---|" * len(hh)] + ["| " + " | ".join(str(c) for c in r) + " |" for r in rr])
E = ["# PHASE 2.5 · Scope B: Perluasan Kandidat", "", "Tujuan: memperluas cakupan Voice Reference Library v1 dengan sampel **baru** dari 128 baris Phase 1B yang cocok waktu, dalam **batch kecil dan terpisah**. Bukan mengambil semua 128. Tidak ada teks game di dokumen ini.", "",
     "Label bukti: AUDIO-MEASURED (ukuran sinyal), TRANSCRIPT (Scribe), VISUAL (caption/kartu), INFERENCE (aturan pemilihan). **Semua kandidat BELUM didengar manusia**; mereka kandidat, bukan sampel library.", "",
     "## 1. Saringan teknis (sama ketatnya dengan triage Phase 1B)", "",
     f"Dari {len(AN)} baris `MATCH_ALIGNED`, **{len(pool)} lolos** saringan. Alasan gugur (satu alasan pertama per baris):", "", tbl(["alasan gugur", "jumlah"], [[k, v] for k, v in why.most_common()]), "",
     "Syarat lolos: keandalan ukur TINGGI/SEDANG (durasi ≤ 4,5 dtk, porsi bersuara ≥ 0,25, jenis ucapan), tepat 1 segmen suara di jendela caption, latar di sekitar ucapan ≤ −60 dBFS, clipping < 0,2%, jarak ke segmen tetangga ≥ 0,4 dtk, tidak ada event musik/vokal non-ucapan/ucapan tak tertranskripsi di atas ucapan, ≤ 1 unit dialog Scribe di rentang, bukan di sisipan non-game, teks beda dari sampel library.", "",
     "Mengapa ketat: tujuan Scope B adalah sampel **bersih** untuk dinilai telinga, bukan inventaris lengkap. Baris yang gugur bukan berarti buruk; banyak yang hanya terlalu bercampur untuk dinilai timbre-nya.", "",
     "## 2. Cara memilih (INFERENCE)", "",
     "Greedy per kelompok sumber dengan urutan prioritas brief: Ostheer → Wehrmacht → US → Soviet → Active Skill (hanya jika menambah fungsi). Skor kandidat = bobot fungsi komunikasi **yang belum terwakili** di library untuk kelompok itu (Enemy Spotted, Casualty, Under Fire, Reinforcement = bobot tertinggi; Other = terendah) + variasi tipe kartu + keandalan TINGGI − penalti bila nada median mirip kandidat yang sudah dipilih (variasi suara). Teks unik; tidak ada baris dengan teks yang sama dengan sampel library.", "",
     "## 3. Batch", "", tbl(["batch", "kelompok", "jumlah", "reel (menit)", "template"], [[f"B{bn}", NAME[s], len(sel[s]), mm(BATCH[bn][1]), f"`scopeB/PHASE2_5_SCOPEB_BATCH{bn}_TEMPLATE.csv`"] for bn, s in ((1, "ostheer"), (2, "wehrmacht"), (3, "us"), (4, "soviet"), (5, "active"))]), "",
     "Saran: satu batch per sesi dengar (2–4 menit). Mulai dari B1 (Ostheer). Tiap batch punya reel dan klip sendiri (lokal) dan diperlakukan terpisah; tidak perlu semuanya dalam satu hari.", ""]
for bn, s in ((1, "ostheer"), (2, "wehrmacht"), (3, "us"), (4, "soviet"), (5, "active")):
    E += [f"### Batch {bn}: {NAME[s]} ({len(sel[s])} kandidat)", "", tbl(["no", "ID visual", "segmen target [AUDIO-MEASURED]", "durasi (dtk)", "keandalan", "fungsi komunikasi [INFERENCE dari caption]", "kartu [VISUAL]", "bahasa [VISUAL]", "alasan dipilih [INFERENCE]"],
          [[f"B{bn}-{p['no']:02d}", p["visual_id"], p["seg"], p["dur"], p["rel"], ", ".join(CAT[c] for c in p["cats"]), CARD.get(p["card"], p["card"]), p["lang"], p["why"]] for p in sorted(sel[s], key=lambda q: q["no"])]), ""]
E += ["## 4. Cakupan fungsi komunikasi: sebelum vs sesudah (jumlah baris per fungsi)", "", "Sebelum = library v1 (REFERENCE-V1 + CAUTION); sesudah = + kandidat Scope B (jika semua lolos dengar). Kandidat yang gugur di sesi dengar mengurangi angka ini.", ""]
for s in SRCS:
    b0, b1 = cnt_lib(s), cnt_sel(s); E += [f"**{NAME[s]}**: " + "; ".join(f"{CAT[c]} {b0.get(c, 0)}→{b0.get(c, 0) + b1.get(c, 0)}" for c in codes if b1.get(c, 0)) , ""]
E += ["## 5. Yang tidak dapat ditutup oleh Scope B", "",
      "- **Casualty (korban), Under Fire, isi ulang, mundur, radio**: nyaris tidak ada di 128 baris. Tidak ada kandidat yang bisa menutup celah ini; butuh desain original (lihat Production Guidelines §4).",
      "- Kelompok Active Skill: hanya 2 baris di 128 cocok-waktu yang bersih; diambil hanya bila menambah fungsi.",
      "- Cakupan Ostheer di v1 adalah 1 sampel; pool bersih Ostheer 18 baris, sehingga B1 memberi hingga 8 kandidat baru.", "",
      "## 6. Cadangan", "", f"Pool bersih {len(pool)}; terpilih {len(allc)}; cadangan {len(pool) - len(allc)} (hanya di berkas lokal `reference/phase1b/scopeB_pool.json`). Cadangan dipakai jika kandidat gugur di sesi dengar.", "",
      "## 7. Provenance", "", "- Pool dihitung dari `reference/phase1b/analysis.json` (MATCH_ALIGNED), `metadata/reference-segments.json`, transkrip Scribe, dan audio sumber. Skrip: `scripts/voicelib-phase2_5-scopeB.py`.",
      "- Klip dan reel batch: `voice-library/reference/phase2_5/scopeB/batch<N>/` (lokal, tidak di-commit).",
      "- Hasil dengar masuk ke `voice-library/metadata/phase2_5/human-review/scopeB-batch<N>-results-YYYY-MM-DD.csv`; data sumber tidak ditimpa."]
open(f"{OUTC}/PHASE2_5_CANDIDATE_EXPANSION.md", "w").write("\n".join(E) + "\n")
import zipfile
for bn in BATCH:
    with zipfile.ZipFile(f"voice-library/reference/phase2_5/scopeB_batch{bn}.zip", "w") as zf:
        for root, _, fs in os.walk(f"{LOC}/batch{bn}"):
            for fn in fs: zf.write(os.path.join(root, fn), os.path.relpath(os.path.join(root, fn), LOC))
print("batch:", {bn: (BATCH[bn][0], BATCH[bn][1]) for bn in BATCH}, "total kandidat", len(allc))
