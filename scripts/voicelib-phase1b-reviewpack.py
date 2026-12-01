"""PHASE 1B - Human Audio Review Pack (HAR). Sumber data tidak diubah; hasil manusia ditulis ke berkas TERPISAH.
Item = semua voice line Phase D yang bukan MATCH_ALIGNED + kartu tanpa caption yang bersuara.
Label: VISUAL / AUDIO-MEASURED / TRANSCRIPT / INFERENCE / HUMAN-VERIFIED.
Keluaran lokal (gitignored, materi berhak cipta): voice-library/reference/phase1b/review-pack/ (+ zip)
Keluaran commit (tanpa kutipan): voice-library/qc/phase1b/HUMAN-AUDIO-REVIEW-MANIFEST.md, voice-library/metadata/phase1b/human-review/README.md"""
import json, glob, subprocess, os, csv, shutil, zipfile, collections
B = "voice-library/reference/phase1b"; SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
MP3 = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
OUT = f"{B}/review-pack"; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(f"{OUT}/clips")
AN = json.load(open(f"{B}/analysis.json")); L = {o["id"]: o for o in json.load(open(f"{B}/lines.json"))}
SEG = {g["id"]: g for g in json.load(open("voice-library/metadata/reference-segments.json"))["segments"]}
TR = {}
for s in SRCS:
    for u in json.load(open(f"voice-library/reference/transcripts/{s}.json")): TR[u["id"]] = u
PRE, POST = 2.5, 1.5

def aligned(dt, o): return dt is not None and -2.5 <= dt <= (o["t1"] - o["t0"]) + 0.5
def rtype(r, o):
    """Jenis masalah (istilah Angie). Teks mirip/terkandung yang letaknya jauh dari waktu caption = SHIFTED/MERGED."""
    st = r["status"]
    if r["kind"] != "VOICELINE": return "CARD WITHOUT CAPTION"
    if st in ("MATCH_SHIFTED", "CONTAINED"): return "SHIFTED / MERGED"
    if st == "TEXT_DIFFERS": return "SHIFTED / MERGED" if any(q["status"] in ("SIMILAR", "CONTAINED") and not aligned(q["dt"], o) for q in r["parts"]) else "SIMILAR BUT DIFFERENT"
    return {"TEXT_CONFLICT": "TEXT CONFLICT", "PARTLY_CONFLICT": "PARTIAL CONFLICT", "NOT_IN_TRANSCRIPT": "NOT IN SCRIBE", "PARTLY_NOT_FOUND": "PARTIAL NOT IN SCRIBE", "NOT_IN_TRANSCRIPT_NO_AUDIO": "NOT IN SCRIBE"}[st]
def related(r):
    u = [i for q in r.get("parts", []) if q["status"] != "NOT_FOUND" for i in q["unit_ids"]] + r.get("conflict_units", [])
    if r["kind"] != "VOICELINE": u += r["scribe_in_window"]
    return list(dict.fromkeys(u))
def parts_txt(o): return [x.strip() for x in __import__("re").split(r"\s*\|\s*|\s*\+\s*", o["text_orig"]) if x.strip()] if o["kind"] == "VOICELINE" else []
ORDER = ["TEXT CONFLICT", "PARTIAL CONFLICT", "SIMILAR BUT DIFFERENT", "SHIFTED / MERGED", "NOT IN SCRIBE", "PARTIAL NOT IN SCRIBE", "CARD WITHOUT CAPTION"]
R = [r for r in AN["lines"] if (r["kind"] == "VOICELINE" and r["status"] != "MATCH_ALIGNED") or (r["kind"] != "VOICELINE" and r["acoustic_ids"])]
R.sort(key=lambda r: (ORDER.index(rtype(r, L[r["id"]])), SRCS.index(r["src"]), r["t0"]))
share = collections.defaultdict(list)
for r in R:
    for u in related(r): share[u].append(r["id"])

def cut(src, a, b, fn):
    p = glob.glob(f"{U}{MP3[src]}-*.mp3")[0]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", p, "-ac", "1", "-ar", "44100", "-b:a", "128k", f"{OUT}/clips/{fn}"], check=True)

items = []
for n, r in enumerate(R, 1):
    o = L[r["id"]]; s = r["src"]; t = rtype(r, o); rel = related(r); hid = f"HR-{n:03d}"
    near = [i for i in rel if TR[i]["t_start"] <= o["t1"] + 3 and TR[i]["t_end"] >= o["t0"] - 3]
    far = [i for i in rel if i not in near]
    a = max(0.0, min([o["t0"]] + [TR[i]["t_start"] for i in near]) - PRE); b = max([o["t1"]] + [TR[i]["t_end"] for i in near]) + POST
    clips = [dict(tag="A", t0=round(a, 2), t1=round(b, 2), file=f"{hid}_{r['id']}_A.mp3", what="waktu caption (VISUAL) + konteks")]
    cut(s, a, b, clips[0]["file"])
    if far:
        fa = max(0.0, min(TR[i]["t_start"] for i in far) - PRE); fb = max(TR[i]["t_end"] for i in far) + POST
        clips.append(dict(tag="B", t0=round(fa, 2), t1=round(fb, 2), file=f"{hid}_{r['id']}_B.mp3", what="waktu unit Scribe terkait (TRANSCRIPT) + konteks")); cut(s, fa, fb, clips[1]["file"])
    vt = o["text_orig"] if o["kind"] == "VOICELINE" else "(tidak ada caption)"; st_ = " / ".join(TR[i]["text"] for i in rel) or "(tidak ada unit Scribe)"
    P = parts_txt(o); nf = [P[k] for k, q in enumerate(r.get("parts", [])) if q["status"] == "NOT_FOUND" and k < len(P)]
    if t == "TEXT CONFLICT": Q = f"Pada detik yang sama caption menulis «{vt}» dan Scribe menulis «{st_}». Apa yang benar-benar terdengar? Pilih: CAPTION / SCRIBE / KEDUANYA-BERURUTAN / LAIN (tulis) / TIDAK-ADA-UCAPAN."
    elif t == "PARTIAL CONFLICT": Q = f"Caption memuat beberapa bagian: {' ‖ '.join(f'«{x}»' for x in P)}. Scribe menulis «{st_}». Untuk TIAP bagian: terdengar / tidak terdengar / beda (tulis)."
    elif t == "SIMILAR BUT DIFFERENT": Q = f"Tulis kata per kata yang terdengar. Lebih dekat ke caption «{vt}» atau Scribe «{st_}»? Kata mana yang berbeda?"
    elif t == "SHIFTED / MERGED": Q = (f"Caption «{vt}» tampil di klip A. Scribe meletakkan teks terkait «{st_}» " + ("di klip B (waktu lain)" if far else "dalam satu unit gabungan") +
                                       ". Di klip mana caption ini terdengar? Apakah unit Scribe itu sebenarnya gabungan dua ucapan atau lebih? Tulis perkiraan detik tiap ucapan di dalam klip.")
    elif t == "NOT IN SCRIBE": Q = f"Scribe tidak punya teks di waktu ini, padahal ada segmen suara terukur. Apakah ada UCAPAN (bukan musik/efek)? Jika ada, apakah sama dengan caption «{vt}»? Bahasa apa?"
    elif t == "PARTIAL NOT IN SCRIBE": Q = f"Bagian caption yang tidak ditemukan di Scribe: {' ‖ '.join(f'«{x}»' for x in nf)}. Untuk tiap bagian: terdengar / tidak terdengar / beda (tulis). Bagian lain sudah cocok."
    else:
        Q = "Kartu tampil TANPA caption, tetapi ada segmen suara terukur. Apakah ada ucapan? Jika ada, tulis apa yang terdengar (bahasa asli)." + (f" Scribe di waktu ini menulis «{st_}»: sesuai atau tidak?" if rel else " Scribe tidak punya teks di waktu ini.")
        if r["id"] == "wehrmacht-vX01": Q += " Rentang ini juga berisi sisipan meme film dari pembuat video: apakah ucapan terdengar dari sisipan itu atau dari game? (VOICE-LINE / DARI-SISIPAN / TIDAK-YAKIN)"
    notes = []
    for u in rel:
        if len(share[u]) > 1: notes.append(f"unit {u} juga dipakai {', '.join(x for x in share[u] if x != r['id'])} (Scribe menggabung baris; klip tumpang tindih)")
    if r.get("rematched_excluding"): notes.append(f"audit HAR: pasangan lama {', '.join(r['rematched_excluding'])} adalah milik baris lain yang cocok-waktu, dikeluarkan")
    if r["id"] == "ostheer-vS13": notes.append("unit Scribe terkait punya timestamp kolaps (Phase 1: ZERO_DUR/COLLAPSED) [INFERENCE]")
    if s == "active": notes.append("timestamp Scribe Active banyak yang janggal di Phase 1 (kata membentang puluhan detik) [TRANSCRIPT/INFERENCE]")
    ac = [dict(id=g, t0=SEG[g]["t_start"], t1=SEG[g]["t_end"], in_clip_A=round(SEG[g]["t_start"] - a, 2)) for g in r["acoustic_ids"]]
    items.append(dict(item=hid, type=t, src=s, visual_id=r["id"], scribe_ids=rel, phase1b_status=r["status"],
        VISUAL=dict(t0=o["t0"], t1=o["t1"], text=vt, translation=o["text_en"], action_label=o["action_label"], read_confidence=o["conf"], timing=o["timing"]),
        TRANSCRIPT=[dict(id=i, t_start=TR[i]["t_start"], t_end=TR[i]["t_end"], text=TR[i]["text"], cls=TR[i]["cls"]) for i in rel],
        AUDIO_MEASURED=dict(segments=ac), INFERENCE=dict(match_scores=[q["score"] for q in r.get("parts", [])], dt_scribe_minus_caption=[q["dt"] for q in r.get("parts", [])], notes=notes),
        clips=clips, caption_in_clip_A=[round(o["t0"] - a, 2), round(o["t1"] - a, 2)], question=Q))
json.dump(items, open(f"{OUT}/items.json", "w"), ensure_ascii=False, indent=1)

# reel klip A (bip pemisah)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=880:d=0.25:r=44100", "-af", "volume=0.25", "-ac", "1", "-b:a", "128k", f"{OUT}/_b.mp3"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "1.2", "-b:a", "128k", f"{OUT}/_g.mp3"], check=True)
t = 0.0; lst = []
for it in items:
    d = it["clips"][0]["t1"] - it["clips"][0]["t0"]; it["reel_start"] = round(t + 0.25, 2); t += 0.25 + d + 1.2
    lst += [f"{OUT}/_b.mp3", f"{OUT}/clips/{it['clips'][0]['file']}", f"{OUT}/_g.mp3"]
open(f"{OUT}/_l.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/_l.txt", "-c:a", "libmp3lame", "-b:a", "128k", f"{OUT}/reel-A.mp3"], check=True)
for p in ("_b.mp3", "_g.mp3", "_l.txt"): os.remove(f"{OUT}/{p}")
def mm(x): return f"{int(x // 60)}:{x % 60:05.2f}"

S = ["# Human Audio Review Pack: Phase 1B", "", f"{len(items)} item · referensi internal Road to Valor: WWII · LOKAL, jangan di-upload/commit.", "",
     "Tujuan: memastikan teks referensi untuk mempelajari struktur voice line dan desain komunikasi. Ini bukan bahan tiruan; dialog World History tetap orisinal.", "",
     "Label sumber: **VISUAL** (caption/kartu dari frame) · **AUDIO-MEASURED** (segmen suara terukur, bukan didengar) · **TRANSCRIPT** (Scribe) · **INFERENCE** (dugaan/pencocokan otomatis) · **HUMAN-VERIFIED** (hanya diisi pendengar di RESULTS).", "",
     "## Cara kerja", "",
     "1. Putar `reel-A.mp3` (semua klip A berurutan, dipisah bip) atau klip satuan di `clips/`. Klip B hanya ada untuk item SHIFTED/MERGED yang unit Scribe-nya jauh dari caption.",
     "2. Tiap klip diberi konteks 2,5 dtk sebelum dan 1,5 dtk sesudah. Posisi caption dan segmen suara di dalam klip ditulis di tiap item.",
     "3. Jawab pertanyaan spesifik item, lalu isi `HUMAN-REVIEW-RESULTS.csv`. **Jangan mengubah** teks VISUAL atau TRANSCRIPT di lembar ini; tulis yang terdengar di kolom hasil.",
     "4. **Jangan menilai** aksen, pangkat, peran (komandan/regu/radio), identitas unit, atau karakter suara. Tidak ada kolom untuk itu.",
     "5. Kalau ragu, tulis TIDAK-YAKIN. Itu jawaban yang sah.", "",
     "## Ringkasan", ""]
cnt = collections.Counter(it["type"] for it in items)
S += ["| jenis masalah | jumlah |", "|---|---|"] + [f"| {k} | {cnt.get(k, 0)} |" for k in ORDER] + [f"| **total** | {len(items)} |", ""]
for it in items:
    v = it["VISUAL"]
    S += [f"## {it['item']} · {it['type']} · {NAME[it['src']]}", "",
          f"- **ID visual:** `{it['visual_id']}` · **ID Scribe terkait:** {', '.join(f'`{x}`' for x in it['scribe_ids']) or '— (tidak ada)'}",
          f"- **Timestamp asli [VISUAL]:** caption {v['t0']:.2f}–{v['t1']:.2f} dtk ({v['timing']})",
          f"- **Teks visual [VISUAL]:** {v['text']}" + (f"  ·  terjemahan di video: {v['translation']}" if v['translation'] not in ("-", "") else "") + (f"  ·  label aksi: {v['action_label']}" if v['action_label'] not in ("-", "") else "") + f"  ·  kepastian baca: {v['read_confidence']}",
          "- **Teks Scribe [TRANSCRIPT]:** " + ("; ".join(f"`{x['id']}` {x['t_start']:.2f}–{x['t_end']:.2f} dtk: {x['text']}" for x in it["TRANSCRIPT"]) or "— (tidak ada)"),
          "- **Segmen suara [AUDIO-MEASURED]:** " + ("; ".join(f"`{g['id']}` {g['t0']:.2f}–{g['t1']:.2f} dtk (detik {g['in_clip_A']:.1f} di klip A)" for g in it["AUDIO_MEASURED"]["segments"]) or "tidak terdeteksi"),
          "- **Klip:** " + "; ".join(f"`{c['file']}` {c['t0']:.2f}–{c['t1']:.2f} dtk = {c['what']}" for c in it["clips"]) + f" · caption di klip A: detik {it['caption_in_clip_A'][0]:.1f}–{it['caption_in_clip_A'][1]:.1f} · reel-A: {mm(it['reel_start'])}",
          f"- **Pencocokan otomatis [INFERENCE]:** status 1B `{it['phase1b_status']}`, skor {it['INFERENCE']['match_scores']}, Δt Scribe−caption {it['INFERENCE']['dt_scribe_minus_caption']}",
          *([f"- **Catatan [INFERENCE]:** " + "; ".join(it["INFERENCE"]["notes"])] if it["INFERENCE"]["notes"] else []),
          f"- **PERTANYAAN:** {it['question']}", ""]
open(f"{OUT}/REVIEW-SHEET.md", "w").write("\n".join(S) + "\n")
with open(f"{OUT}/HUMAN-REVIEW-RESULTS.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["item", "visual_id", "scribe_ids", "type", "HUMAN-VERIFIED: ada_ucapan (YA/TIDAK/TIDAK-YAKIN)", "HUMAN-VERIFIED: jawaban pilihan (lihat pertanyaan)",
                "HUMAN-VERIFIED: yang_terdengar (verbatim, bahasa asli)", "HUMAN-VERIFIED: bahasa_terdengar", "HUMAN-VERIFIED: detik_ucapan_di_klip", "HUMAN-VERIFIED: kepastian (TINGGI/SEDANG/RENDAH)", "HUMAN-VERIFIED: catatan", "reviewer", "tanggal"])
    for it in items: w.writerow([it["item"], it["visual_id"], " ".join(it["scribe_ids"]), it["type"]] + [""] * 9)
zp = f"{B}/review-pack.zip"
with zipfile.ZipFile(zp, "w") as z:
    for root, _, fs in os.walk(OUT):
        for fn in fs: z.write(os.path.join(root, fn), os.path.relpath(os.path.join(root, fn), B))
tot_dur = sum(c["t1"] - c["t0"] for it in items for c in it["clips"])

# ----- commit: manifest tanpa kutipan + README skema hasil -----
M = ["# Human Audio Review Pack: Manifest (tanpa kutipan)", "", "Phase 1B · paket dengar lokal di `voice-library/reference/phase1b/review-pack/` (gitignored). Dokumen ini hanya ID, waktu, jenis, dan audit.", "",
     "## Audit jumlah dan ID", "",
     f"- Voice line Phase D di luar MATCH_ALIGNED: **{sum(1 for it in items if it['type'] != 'CARD WITHOUT CAPTION')}**; kartu tanpa caption bersuara: **{cnt['CARD WITHOUT CAPTION']}**; total item: **{len(items)}**.",
     f"- ID visual unik: {len(set(it['visual_id'] for it in items))} dari {len(items)} (tidak ada duplikat).",
     "- Unit Scribe yang dirujuk lebih dari satu item (bukan duplikasi; Scribe menggabung dua caption berurutan dalam satu unit, klip tumpang tindih): " +
     ("; ".join(f"`{u}` → {', '.join(v)}" for u, v in share.items() if len(v) > 1) or "tidak ada") + ".",
     "- Koreksi saat audit: `ostheer-vS13` sebelumnya MATCH_SHIFTED karena dipasangkan ke `ostheer-u023`, yang sebenarnya milik `ostheer-vS16` (teks sama, cocok-waktu). Pencocokan kini melarang memakai ulang unit milik baris lain yang cocok-waktu. Status baru: teks mirip pada unit gabungan 8,4 dtk kemudian (jenis HAR: SHIFTED / MERGED). Jumlah total tetap 45.",
     "- Pemetaan jenis: MATCH_SHIFTED dan CONTAINED → SHIFTED / MERGED; TEXT_DIFFERS → SIMILAR BUT DIFFERENT, kecuali pasangannya jauh dari waktu caption → SHIFTED / MERGED.", "",
     "| jenis masalah | jumlah |", "|---|---|"] + [f"| {k} | {cnt.get(k, 0)} |" for k in ORDER] + [f"| **total** | {len(items)} |", "",
     f"Durasi dengar total: {tot_dur / 60:.1f} menit klip ({sum(len(it['clips']) for it in items)} klip; {sum(1 for it in items if len(it['clips']) > 1)} item punya klip B).", "",
     "## Daftar item", "", "| item | jenis | faksi | ID visual | ID Scribe | caption (dtk) [VISUAL] | segmen suara [AUDIO-MEASURED] | klip |", "|---|---|---|---|---|---|---|---|"]
M += [f"| {it['item']} | {it['type']} | {NAME[it['src']]} | {it['visual_id']} | {' '.join(it['scribe_ids']) or '-'} | {it['VISUAL']['t0']:.1f}–{it['VISUAL']['t1']:.1f} | {' '.join(g['id'] for g in it['AUDIO_MEASURED']['segments']) or '-'} | {' + '.join(c['tag'] for c in it['clips'])} |" for it in items]
M += ["", "## Pemisahan sumber vs hasil verifikasi", "",
      "- Data sumber (dibaca saja): `reference/phase1b/lines.json` (VISUAL), `reference/transcripts/*.json` + `transcripts_external/*.json` (TRANSCRIPT), `metadata/reference-segments.json` (AUDIO-MEASURED), `reference/phase1b/analysis.json` (INFERENCE).",
      "- Hasil manusia (HUMAN-VERIFIED) masuk ke berkas baru `metadata/phase1b/human-review/results-<tanggal>.csv` (struktur di README di folder itu). Tidak ada skrip yang menulis balik ke berkas sumber.",
      "- Tidak ada kolom aksen, pangkat, peran, identitas unit, atau karakter suara.", "",
      "Batas: Phase 2 final, Voice Identity Bible, dan produksi ElevenLabs belum dimulai; menunggu evaluasi Angie atas hasil review."]
open("voice-library/qc/phase1b/HUMAN-AUDIO-REVIEW-MANIFEST.md", "w").write("\n".join(M) + "\n")
os.makedirs("voice-library/metadata/phase1b/human-review", exist_ok=True)
open("voice-library/metadata/phase1b/human-review/README.md", "w").write("\n".join([
    "# Hasil Human Audio Review (HUMAN-VERIFIED)", "",
    "Folder ini HANYA untuk hasil dengar manusia. Berkas sumber (VISUAL, TRANSCRIPT, AUDIO-MEASURED, INFERENCE) tidak pernah ditimpa.", "",
    "- Nama berkas: `results-YYYY-MM-DD.csv`, salinan dari `HUMAN-REVIEW-RESULTS.csv` di paket dengar setelah diisi. Revisi = berkas baru, bukan menimpa.",
    "- Kolom kunci: `item`, `visual_id`, `scribe_ids`, `type` (disalin dari paket, jangan diubah).",
    "- Kolom HUMAN-VERIFIED: ada_ucapan, jawaban pilihan, yang_terdengar (verbatim, bahasa asli), bahasa_terdengar, detik_ucapan_di_klip, kepastian, catatan, reviewer, tanggal.",
    "- Teks game verbatim di kolom yang_terdengar adalah materi referensi berhak cipta: simpan hasil lengkap lokal; yang di-commit hanya versi tanpa kolom teks (atau setelah keputusan Angie).",
    "- Status CONFIRMED untuk satu baris referensi hanya boleh diberikan dari hasil di folder ini, bukan dari caption atau Scribe.", ""]) + "\n")
print(f"item {len(items)}", dict(cnt), f"klip {sum(len(it['clips']) for it in items)}, dengar {tot_dur/60:.1f} mnt, reel {t/60:.1f} mnt, zip {os.path.getsize(zp)/1e6:.1f} MB")
