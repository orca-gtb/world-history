"""PHASE 1B - Audio Sample Triage atas 48 item Human Audio Review Pack. HANYA analisis teknis (AUDIO-MEASURED + INFERENCE); tidak ada yang didengar.
Tujuan: memilih sampel suara yang layak sebagai referensi karakter vokal, bukan memutuskan teks mana yang benar.
Sumber dibaca saja: review-pack/items.json, reference-segments.json, transcripts/*.json, metadata/ingestion/*-annotations.json, audio MP3.
Keluaran: reference/phase1b/triage.json (lokal) + qc/phase1b/AUDIO-SAMPLE-TRIAGE.md (tanpa kutipan, commit)."""
import json, glob, subprocess, collections, numpy as np
B = "voice-library/reference/phase1b"; SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; MP3 = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
SR = 16000; HOP = 160
I = json.load(open(f"{B}/review-pack/items.json"))
SEG = {g["id"]: g for g in json.load(open("voice-library/metadata/reference-segments.json"))["segments"]}
TR = {}; ANN = {}
for s in SRCS:
    for u in json.load(open(f"voice-library/reference/transcripts/{s}.json")): TR[u["id"]] = u
    for u in json.load(open(f"voice-library/metadata/ingestion/{s}-annotations.json"))["units"]: ANN[u["id"]] = u
# jendela sisipan non-game (VISUAL, dari Phase 1B)
INSERT = {"wehrmacht": [(311.0, 323.0)], "us": [(238.0, 245.0)], "soviet": [(338.4, 351.8)], "active": [(103.2, 118.4), (122.2, 136.6)], "ostheer": []}
LANG_OF_LABEL = {"German": "DE", "English": "EN", "Russian": "RU"}
TH = dict(elim_voiced_s=0.20, check_voiced_s=0.50, check_voiced_ratio=0.12, clean_floor_db=-60.0, bed_floor_db=-45.0, check_clip=0.005, elim_clip=0.05)
AUD = {}
def audio(s):
    if s not in AUD:
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", glob.glob(f"{U}{MP3[s]}-*.mp3")[0], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
        n = len(x) // HOP; AUD[s] = (x, 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12)))
    return AUD[s]
def fdb(db, a, b):
    i, j = max(0, int(a * 100)), max(int(a * 100) + 1, int(b * 100)); return db[i:j]

out = []
for it in I:
    s = it["src"]; v = it["VISUAL"]; x, db = audio(s); reasons = []; flags = []
    segs = [SEG[g["id"]] for g in it["AUDIO_MEASURED"]["segments"]]
    win_segs = list(segs)   # segmen di jendela caption: dasar segmen utama + hitungan overlap
    # cadangan: segmen yang tumpang tindih dengan unit Scribe terkait dalam ±3 dtk caption (deteksi caption bisa terlambat mulai)
    for tx in it["TRANSCRIPT"]:
        if tx["t_start"] <= v["t1"] + 3 and tx["t_end"] >= v["t0"] - 3:
            segs += [g for g in SEG.values() if g["source"] == s and g not in segs and g["t_start"] < tx["t_end"] + 0.1 and g["t_end"] > tx["t_start"] - 0.1 and g["t_start"] < v["t1"] + 3 and g["t_end"] > v["t0"] - 3]
    w0, w1 = v["t0"] - 2.5, v["t1"] + 0.5
    if not segs:
        cat = "ELIMINATE"; reasons.append("tidak ada segmen suara terukur di jendela caption maupun di waktu unit Scribe terkait"); m = {}
    else:
        pool = win_segs if win_segs else segs; segs = pool
        main = max(pool, key=lambda g: g["dur_s"] * g["voiced_ratio"])
        a, b = main["t_start"], main["t_end"]
        voiced_s = round(main["dur_s"] * main["voiced_ratio"], 2)
        pre, post = fdb(db, a - 0.6, a - 0.1), fdb(db, b + 0.1, b + 0.6)
        floor = float(max(np.median(pre) if len(pre) else -120, np.median(post) if len(post) else -120))
        seg_x = x[int(a * SR):int(b * SR)]; clip = float((np.abs(seg_x) >= 0.98).mean()) if len(seg_x) else 0.0
        others = [g for g in segs if g is not main]
        # unit Scribe & event di jendela, bahasa, label speaker teknis
        win_units = [u for u in TR.values() if u["id"].startswith(s + "-") and u["t_start"] < w1 and max(u["t_end"], u["t_start"] + 0.05) > w0]
        dlg = [u for u in win_units if u["cls"] in ("DIALOG", "PROMO", "LYRICS_LIKELY")]
        ev_over = [u for u in win_units if u["cls"] in ("MUSIC", "SFX", "NOISE", "VOCAL_NONSPEECH", "SPEECH_UNTRANSCRIBED", "EVENT_OTHER") and u["t_start"] < b and max(u["t_end"], u["t_start"] + 0.05) > a]
        langs = sorted({ANN[u["id"]]["lang"] for u in dlg if ANN.get(u["id"], {}).get("lang") not in (None, "UNK")})
        spk = sorted({u["spk"] for u in dlg})
        m = dict(main_seg=main["id"], seg_t=[a, b], dur_s=main["dur_s"], voiced_ratio=main["voiced_ratio"], voiced_s=voiced_s, rms_dbfs=main["rms_dbfs"], peak_dbfs=main["peak_dbfs"],
                 kind_guess=main.get("kind_guess"), floor_db=round(floor, 1), clip_frac=round(clip, 4), n_segs_window=len(segs), other_segs=[g["id"] for g in others],
                 scribe_dialog_in_window=[u["id"] for u in dlg], scribe_events_over_speech=[f"{u['id']}:{u['cls']}" for u in ev_over], scribe_langs=langs, scribe_speaker_labels=spk)
        # ---- aturan v2, dikalibrasi pada 128 baris MATCH_ALIGNED (lihat laporan) ----
        hard = []
        if voiced_s < TH["elim_voiced_s"]: hard.append(f"materi bersuara {voiced_s} dtk (< {TH['elim_voiced_s']}; pembanding p10 = 0,36): terlalu sedikit untuk referensi karakter vokal")
        if clip >= TH["elim_clip"]: hard.append(f"clipping {clip:.1%} sampel (pembanding: tidak pernah ≥5%): terdistorsi berat")
        if floor > TH["bed_floor_db"]: flags.append(f"latar sekitar ucapan {floor:.0f} dBFS (ada musik/efek, bukan hening)")
        elif floor > TH["clean_floor_db"]: flags.append(f"latar {floor:.0f} dBFS (tidak hening penuh)")
        if TH["check_clip"] <= clip < TH["elim_clip"]: flags.append(f"clipping {clip:.2%} (di atas p90 pembanding): cek distorsi")
        bad_ev = [e for e in m["scribe_events_over_speech"] if e.split(":")[1] in ("MUSIC", "VOCAL_NONSPEECH", "SPEECH_UNTRANSCRIBED")]
        if bad_ev: flags.append(f"Scribe menandai {', '.join(sorted({e.split(':')[1] for e in bad_ev}))} menimpa ucapan")
        if len(segs) >= 2: flags.append(f"{len(segs)} segmen suara di jendela (pembanding 14%): kemungkinan >1 ucapan/overlap")
        if len(dlg) >= 2: flags.append(f"{len(dlg)} unit dialog Scribe di jendela")
        if len(langs) >= 2: flags.append(f"bahasa campur menurut Scribe: {'/'.join(langs)}")
        if any(a0 - 1 <= a <= a1 + 1 for a0, a1 in INSERT[s]): flags.append("dekat/di dalam sisipan non-game (VISUAL)")
        if it["type"] == "CARD WITHOUT CAPTION": flags.append("kartu tanpa caption: isi dan asal suara belum diketahui")
        if main["voiced_ratio"] < TH["check_voiced_ratio"] and not hard: flags.append(f"porsi bersuara {main['voiced_ratio']:.2f} (< p10 pembanding 0,12): bisa efek/teriakan/bisikan")
        if voiced_s < TH["check_voiced_s"] and not hard: flags.append(f"materi bersuara pendek {voiced_s} dtk (< 0,50; pembanding p10 0,36, p25 0,58)")
        info = [f"info: Scribe menandai {', '.join(sorted({e.split(':')[1] for e in m['scribe_events_over_speech'] if e not in bad_ev}))} di rentang ucapan (umum: 41% pembanding)"] if [e for e in m["scribe_events_over_speech"] if e not in bad_ev] else []
        if hard: cat = "ELIMINATE"; reasons = hard
        elif flags: cat = "HUMAN CHECK"; reasons = flags + info
        else: cat = "KEEP CANDIDATE"; reasons = [f"1 segmen suara, latar {floor:.0f} dBFS, {voiced_s} dtk bersuara, tanpa clipping/overlap/bahasa campur terukur"] + info
    out.append(dict(item=it["item"], visual_id=it["visual_id"], scribe_ids=it["scribe_ids"], src=s, har_type=it["type"], clips=[c["file"] for c in it["clips"]],
                    faction="UNKNOWN" if s == "active" or it["type"] == "CARD WITHOUT CAPTION" else f"belum dikonfirmasi (sumber video: {NAME[s]})",
                    category=cat, reasons=reasons, metrics=m))
# label bahasa caption (VISUAL) vs bahasa Scribe: tanda suara faksi lain
L = {o["id"]: o for o in json.load(open(f"{B}/lines.json"))}
for r in out:
    lab = LANG_OF_LABEL.get(L[r["visual_id"]]["lang_label"]); langs = r["metrics"].get("scribe_langs", [])
    if r["category"] != "ELIMINATE" and lab and langs and any(g != lab for g in langs if g in ("DE", "EN", "RU")):
        r["reasons"].append(f"label bahasa caption {lab} (VISUAL) tetapi Scribe mendengar {'/'.join(langs)}: kemungkinan suara faksi/baris lain ikut")
        r["category"] = "HUMAN CHECK" if r["category"] == "KEEP CANDIDATE" else r["category"]
        r["reasons"] = [x for x in r["reasons"] if not x.startswith("1 segmen suara,")]
# skor prioritas dengar (INFERENCE): materi bersuara x kebersihan, dikurangi jumlah masalah
for r in out:
    m = r["metrics"]
    if not m: r["priority_score"] = 0; continue
    clean = 1.0 if m["floor_db"] <= TH["clean_floor_db"] else 0.6 if m["floor_db"] <= TH["bed_floor_db"] else 0.3
    r["priority_score"] = round(min(m["voiced_s"], 3.0) * clean / (1 + 0.35 * (len(r["reasons"]) - (1 if r["category"] == "KEEP CANDIDATE" else 0) - sum(x.startswith("info:") for x in r["reasons"]))), 3)
json.dump(dict(thresholds=TH, items=out), open(f"{B}/triage.json", "w"), ensure_ascii=False, indent=1)
c = collections.Counter(r["category"] for r in out); print(dict(c))
for r in out: print(r["item"], r["visual_id"], r["category"], r["priority_score"], "|", "; ".join(r["reasons"])[:170])

# ---------- laporan (tanpa kutipan dialog; aman di-commit) ----------
cnt = collections.Counter(r["category"] for r in out)
def row(r):
    m = r["metrics"]
    return f"| {r['item']} | {r['visual_id']} | {' '.join(r['scribe_ids']) or '-'} | {NAME[r['src']]} | {r['har_type']} | {m.get('main_seg', '-')} | {m.get('voiced_s', '-')} | {m.get('floor_db', '-')} | {('%.2f%%' % (100 * m['clip_frac'])) if m else '-'} | {r['faction']} | {'; '.join(r['reasons'])} |"
H = "| item | ID visual | ID Scribe | video | jenis HAR | segmen utama [AUDIO-MEASURED] | bersuara (dtk) | latar (dBFS) | clipping | faksi | alasan [INFERENCE] |\n|---|---|---|---|---|---|---|---|---|---|---|"
hc = sorted([r for r in out if r["category"] == "HUMAN CHECK"], key=lambda r: -r["priority_score"])
R = ["# Audio Sample Triage: 48 item Human Audio Review Pack", "",
     "Phase 1B · tujuan: memilih **sampel suara yang berguna** sebagai referensi karakter vokal, bukan memutuskan teks yang benar. Semua keputusan di bawah berasal dari **analisis teknis** (AUDIO-MEASURED + INFERENCE). **Tidak ada item yang sudah didengar atau diverifikasi secara subjektif.**", "",
     "Data sumber tidak diubah (review-pack/items.json, katalog segmen, transkrip, lines.json, analysis.json). Hasil di `reference/phase1b/triage.json` (lokal) dan dokumen ini.", "",
     "## 1. Ringkasan", "", "| kategori | jumlah |", "|---|---|", f"| KEEP CANDIDATE | {cnt['KEEP CANDIDATE']} |", f"| HUMAN CHECK | {cnt['HUMAN CHECK']} |", f"| ELIMINATE | {cnt['ELIMINATE']} |", f"| **total** | {len(out)} |", "",
     "Faksi semua item = **belum dikonfirmasi**: video asal hanya petunjuk, dan video Active memuat baris semua faksi (UNKNOWN). Label faksi diisi telinga manusia. KEEP berarti bersih secara teknis, **bukan** faksi/identitas terkonfirmasi.", "",
     "## 2. Aturan (dikalibrasi pada 128 baris yang cocok-waktu di Phase 1B)", "",
     "Ambang diturunkan dari populasi pembanding, bukan tebakan. Dua flag awal ternyata tidak membedakan (41% baris sehat \"tertimpa event SFX Scribe\", 27% porsi bersuara < 0,25), jadi diturunkan menjadi info saja.", "",
     "| aturan | dasar pembanding | keputusan |", "|---|---|---|",
     "| materi bersuara (durasi × porsi bersuara) < 0,20 dtk | p10 = 0,36 dtk | ELIMINATE |", "| tidak ada segmen suara di jendela caption maupun di waktu unit Scribe terkait (±3 dtk) | — | ELIMINATE |",
     "| clipping ≥ 5% sampel | tidak pernah | ELIMINATE |", "| materi bersuara 0,20–0,50 dtk | p10 0,36 · p25 0,58 | HUMAN CHECK |",
     "| clipping 0,5–5% | p90 = 0,2% | HUMAN CHECK |", "| porsi bersuara < 0,12 | p10 = 0,12 | HUMAN CHECK |",
     "| ≥ 2 segmen suara / ≥ 2 unit dialog Scribe di jendela | 14% | HUMAN CHECK (overlap/baris tetangga) |",
     "| Scribe menandai MUSIC / vokal non-ucapan / ucapan tak tertranskripsi di atas ucapan | — | HUMAN CHECK |",
     "| label bahasa caption ≠ bahasa Scribe, atau Scribe mendengar ≥ 2 bahasa | — | HUMAN CHECK (suara faksi/baris lain ikut) |",
     "| latar di sekitar ucapan > −60 dBFS | umumnya −120 (hening digital) | HUMAN CHECK |", "| kartu tanpa caption, sisipan non-game | VISUAL | HUMAN CHECK |",
     "| event SFX/noise Scribe di rentang ucapan | 41% (tidak membedakan) | info saja |", "",
     "Mismatch caption vs Scribe **tidak** dipakai sebagai alasan eliminasi.", "",
     "Segmen utama = segmen dengan materi bersuara terbanyak **di jendela caption** [awal − 2,5 dtk, akhir + 0,5 dtk]. Hanya jika jendela itu kosong, dipakai segmen yang tumpang tindih dengan unit Scribe terkait dalam ±3 dtk (deteksi caption kadang terlambat mulai).", "",
     "Koreksi selama triage (transparansi): (1) dua flag awal dibuang setelah kalibrasi; (2) us-vS03 sempat ELIMINATE karena caption terdeteksi terlambat, padahal ada segmen ucapan us-004 tepat di waktu Scribe → kini HUMAN CHECK; (3) pencarian cadangan sempat mengambil segmen caption tetangga di video Active (timestamp Scribe memanjang) → dibatasi ±3 dtk dan hanya dipakai bila jendela caption kosong.", "",
     "## 3. Daftar per item", ""]
for c in ("KEEP CANDIDATE", "HUMAN CHECK", "ELIMINATE"):
    R += [f"### {c} ({cnt[c]})", "", H] + [row(r) for r in sorted([r for r in out if r["category"] == c], key=lambda r: (SRCS.index(r["src"]), r["item"]))] + [""]
R += ["## 4. Prioritas pemeriksaan manusia", "",
      "Skor = materi bersuara (maks 3 dtk) × faktor kebersihan latar ÷ (1 + 0,35 × jumlah masalah). Semakin tinggi, semakin besar peluang jadi sampel berguna setelah dicek.", "",
      "| urutan | item | ID visual | video | skor | yang perlu dipastikan telinga |", "|---|---|---|---|---|---|"]
R += [f"| {i} | {r['item']} | {r['visual_id']} | {NAME[r['src']]} | {r['priority_score']} | {'; '.join(x for x in r['reasons'] if not x.startswith('info:'))} |" for i, r in enumerate(hc, 1)]
kp = sorted([r for r in out if r["category"] == "KEEP CANDIDATE"], key=lambda r: -r["metrics"]["voiced_s"])
R += ["", "KEEP CANDIDATE juga masih butuh satu hal dari telinga: **label faksi dan konfirmasi bahwa itu satu suara**. Urutan menurut materi bersuara: " + ", ".join(f"{r['item']} ({r['metrics']['voiced_s']} dtk)" for r in kp) + ".", "",
      "## 5. Keterbatasan analisis AI", "",
      "- Saya **tidak mendengar** audio. Semua penilaian berasal dari pengukuran sinyal, teks Scribe, dan frame video.",
      "- Pengukuran tidak bisa membedakan dua orang yang bicara bergantian dalam satu segmen, suara faksi lain yang bersih, atau aksen. \"1 segmen bersih\" tidak menjamin satu pembicara.",
      "- Porsi bersuara berasal dari pelacak F0 autokorelasi: teriakan, bisikan, radio, dan efek bisa membuatnya rendah walau ucapannya jelas.",
      "- Latar diukur 0,1–0,6 dtk sebelum/sesudah ucapan. Musik atau efek yang hanya ada DI BAWAH ucapan tidak terukur langsung.",
      "- Event Scribe dan bahasa Scribe adalah keluaran model, bukan ground truth (Phase 1 menemukan timestamp kolaps/memanjang, terutama di Active).",
      "- Clipping diukur setelah decode MP3 (puncak ≥ 0,98). Tingkat clipping yang benar-benar terdengar harus dinilai telinga.",
      "- Kategori bersifat konservatif dan bisa salah dua arah; HUMAN CHECK bisa ternyata bagus, KEEP bisa ternyata dua suara.", "",
      "## 6. Rekomendasi langkah berikutnya", "",
      f"1. **Dengar KEEP CANDIDATE dulu ({cnt['KEEP CANDIDATE']} item, cepat).** Isi tiga hal saja: faksi (atau UNKNOWN), satu suara atau tidak, layak/tidak sebagai referensi. Klipnya sudah ada di review-pack.",
      f"2. **Lanjut HUMAN CHECK sesuai urutan prioritas** di bagian 4. Berhenti kapan saja: item berskor rendah boleh dilepas tanpa didengar.",
      f"3. **ELIMINATE ({cnt['ELIMINATE']})** tidak perlu didengar, kecuali kamu mengenali baris itu dan tahu ada versi yang lebih bersih.",
      "4. Hasil dengar disimpan di `metadata/phase1b/human-review/` sebagai berkas baru (HUMAN-VERIFIED). Data sumber tidak ditimpa.",
      "5. Setelah ada sampel terverifikasi per faksi, baru evaluasi Angie. Phase 2, Voice Identity Bible, dan ElevenLabs tetap ditahan.",
      "6. Opsional: paket dengar khusus KEEP + 10 HUMAN CHECK teratas (reel pendek) supaya sesi dengar < 5 menit. Bisa kubuat kalau disetujui."]
open("voice-library/qc/phase1b/AUDIO-SAMPLE-TRIAGE.md", "w").write("\n".join(R) + "\n")
print("laporan ok")
