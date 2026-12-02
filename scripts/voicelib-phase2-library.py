"""PHASE 2 - Voice Reference Library v1. Membaca artefak Phase 1B (tidak mengubahnya) dan menghasilkan:
  commit  : voice-library/phase2/VOICE_SAMPLE_INDEX.csv, VOICE_REFERENCE_LIBRARY_v1.md, PHASE2_REPORT.md  (tanpa teks game)
  lokal   : voice-library/reference/phase2/VOICE_SAMPLE_INDEX_full.csv (+ caption/Scribe verbatim, gitignored)
Label bukti: HUMAN-VERIFIED / AUDIO-MEASURED / TRANSCRIPT / VISUAL / INFERENCE.
Keputusan operator (Phase 2 brief): 23 jelas, klip 3 tercampur, klip 17 non-game, klip 26-27 belum diperiksa (tidak dipakai, tidak ditunggu).
Pemetaan klip->HR HANYA dari manifest resmi reel."""
import json, csv, os, hashlib, glob, collections, numpy as np
B = "voice-library/reference/phase1b"; OUT = "voice-library/phase2"; LOC = "voice-library/reference/phase2"
os.makedirs(OUT, exist_ok=True); os.makedirs(LOC, exist_ok=True)
SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]; NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; MP3 = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
SEG = {g["id"]: g for g in json.load(open("voice-library/metadata/reference-segments.json"))["segments"]}
TRI = {r["item"]: r for r in json.load(open(f"{B}/triage.json"))["items"]}
HAR = {i["item"]: i for i in json.load(open(f"{B}/review-pack/items.json"))}
MAN = {x["item"]: x for x in json.load(open(f"{B}/listening-reel/manifest.json"))["rows"]}
HV_FILE = "voice-library/metadata/phase1b/human-review/listening-reel-results-2026-12-02-PROVISIONAL-r2.csv"
HV = {r["item"]: r for r in csv.DictReader(open(HV_FILE, encoding="utf-8-sig"))}
CL = json.load(open("voice-library/metadata/phase1b/classification.json")); CAT = CL["codes"]; CARD = CL["card_codes"]
L = {o["id"]: o for o in json.load(open(f"{B}/lines.json"))}
ANA = {r["id"]: r for r in json.load(open(f"{B}/analysis.json"))["lines"]}

# ---- validasi keputusan operator vs manifest resmi (berhenti jika tidak cocok) ----
by_order = {x["order"]: x["item"] for x in MAN.values()}
assert by_order[3] == "HR-034" and by_order[17] == "HR-045" and by_order[26] == "HR-046" and by_order[27] == "HR-002", "pemetaan klip->HR tidak sesuai manifest"
st = collections.Counter(r["HUMAN-VERIFIED: status_dengar"] for r in HV.values())
assert st["TERDENGAR-JELAS"] == 23 and HV["HR-034"]["HUMAN-VERIFIED: status_dengar"] == "TERCAMPUR" and HV["HR-045"]["HUMAN-VERIFIED: status_dengar"].startswith("NON-GAME"), "status operator tidak sesuai brief"

base = {s: float(np.median([g["rms_dbfs"] for g in SEG.values() if g["source"] == s and g.get("kind_guess") == "ucapan"])) for s in SRCS}
def reliability(g):
    if g["dur_s"] > 4.5 or g["voiced_ratio"] < 0.25 or g.get("kind_guess") != "ucapan": return "RENDAH"
    if g["dur_s"] <= 3.0 and g["voiced_ratio"] >= 0.45: return "TINGGI"
    return "SEDANG"
rows = []
for h in sorted(TRI, key=lambda k: int(k.split("-")[1])):
    t = TRI[h]; v = t["visual_id"]; s = t["src"]; m = t["metrics"]; g = SEG[m["main_seg"]] if m else None
    hv = HV.get(h); hs = hv["HUMAN-VERIFIED: status_dengar"] if hv else "TIDAK-DI-REEL"
    if hs == "TERDENGAR-JELAS": lib = "REFERENCE-V1"
    elif hs == "TERCAMPUR": lib = "REFERENCE-V1-CAUTION"
    elif hs.startswith("NON-GAME"): lib = "EXCLUDED-NON-GAME"
    elif hs == "BELUM-DIPERIKSA": lib = "UNVERIFIED-NOT-USED"
    else: lib = "NOT-IN-REEL (triage " + t["category"] + ")"
    c = CL["lines"].get(v, {})
    rows.append(dict(
        hr_item=h, visual_id=v, scribe_ids=" ".join(t["scribe_ids"]), source_group=NAME[s],
        source_audio_file=os.path.basename(glob.glob(f"{U}{MP3[s]}-*.mp3")[0]),
        reel_order=MAN[h]["order"] if h in MAN else "", reel_clip=MAN[h]["clip"] if h in MAN else "",
        library_status=lib, human_status=hs, human_source=os.path.basename(HV_FILE) if hv else "",
        faction_confirmed="BELUM DIKONFIRMASI", speaker_count="TIDAK DILAPORKAN",
        target_segment=g["id"] if g else "", t_start=g["t_start"] if g else "", t_end=g["t_end"] if g else "",
        dur_s=g["dur_s"] if g else "", voiced_ratio=g["voiced_ratio"] if g else "", f0_med_hz=g["f0_med_hz"] if g else "",
        f0_p10_hz=g["f0_p10"] if g else "", f0_p90_hz=g["f0_p90"] if g else "", f0_span_st=g["f0_span_st"] if g else "",
        syl_per_s_proxy=g["syl_per_s_proxy"] if g else "", rms_rel_video_db=round(g["rms_dbfs"] - base[s], 1) if g else "",
        peak_dbfs=g["peak_dbfs"] if g else "", centroid_hz=g["centroid_hz"] if g else "", hi_lo_ratio=g["hi_lo_ratio"] if g else "",
        kind_guess=g.get("kind_guess") if g else "", measurement_reliability=reliability(g) if g else "TIDAK ADA",
        language_label=L[v]["lang_label"] if v in L else "", card_type=CARD.get(c.get("card_type"), "") if c else "",
        communication_function=", ".join(CAT[k] for k in c.get("cats", [])) if c else "",
        phase1b_match_status=ANA[v]["status"] if v in ANA else "", triage_category=t["category"],
        triage_flags="; ".join(x for x in t["reasons"] if not x.startswith("info:") and not x.startswith("1 segmen suara,")),
        notes=("target = segmen saja; pembuka klip reel berisi sisipan meme (VISUAL+AUDIO-MEASURED), BUKAN bagian sampel" if h == "HR-042" else
               "operator: non-game/meme. Catatan teknis terbuka: frame & level tidak menunjukkan meme di klip 17 (lihat r2)" if h == "HR-045" else
               "operator: suara Grenadier Jerman dikenali, tercampur; frasa = teks caption item ini" if h == "HR-034" else ""),
        _caption=L[v]["text_orig"] if v in L else "", _scribe=" / ".join(x["text"] for x in HAR[h]["TRANSCRIPT"])))
EVID = {"hr_item": "ID", "visual_id": "VISUAL", "scribe_ids": "TRANSCRIPT", "source_group": "VISUAL (asal video)", "source_audio_file": "provenance", "reel_order": "provenance (manifest)",
        "reel_clip": "provenance (manifest)", "library_status": "INFERENCE (aturan Phase 2 dari HUMAN-VERIFIED)", "human_status": "HUMAN-VERIFIED", "human_source": "provenance",
        "faction_confirmed": "HUMAN-VERIFIED (belum ada)", "speaker_count": "HUMAN-VERIFIED (belum ada)", "target_segment": "AUDIO-MEASURED", "t_start": "AUDIO-MEASURED", "t_end": "AUDIO-MEASURED",
        "dur_s": "AUDIO-MEASURED", "voiced_ratio": "AUDIO-MEASURED", "f0_med_hz": "AUDIO-MEASURED", "f0_p10_hz": "AUDIO-MEASURED", "f0_p90_hz": "AUDIO-MEASURED", "f0_span_st": "AUDIO-MEASURED",
        "syl_per_s_proxy": "AUDIO-MEASURED (proksi)", "rms_rel_video_db": "AUDIO-MEASURED (relatif median ucapan video)", "peak_dbfs": "AUDIO-MEASURED", "centroid_hz": "AUDIO-MEASURED",
        "hi_lo_ratio": "AUDIO-MEASURED", "kind_guess": "AUDIO-MEASURED (tebakan Phase 1)", "measurement_reliability": "INFERENCE (aturan durasi/porsi bersuara)",
        "language_label": "VISUAL", "card_type": "VISUAL", "communication_function": "INFERENCE (dari caption VISUAL)", "phase1b_match_status": "INFERENCE (Phase 1B)",
        "triage_category": "INFERENCE (triage)", "triage_flags": "AUDIO-MEASURED/TRANSCRIPT via triage (INFERENCE)", "notes": "campuran; lihat teks"}
cols = [k for k in rows[0] if not k.startswith("_")]
for path, full in ((f"{OUT}/VOICE_SAMPLE_INDEX.csv", False), (f"{LOC}/VOICE_SAMPLE_INDEX_full.csv", True)):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); cc = cols + (["caption_VISUAL", "scribe_TRANSCRIPT"] if full else [])
        w.writerow(cc); w.writerow([f"[{EVID[k]}]" for k in cols] + (["[VISUAL]", "[TRANSCRIPT]"] if full else []))
        for r in rows: w.writerow([r[k] for k in cols] + ([r["_caption"], r["_scribe"]] if full else []))

# ---- profil ----
ref = [r for r in rows if r["library_status"] == "REFERENCE-V1"]
def rel_bins(key):
    vals = np.array([float(r[key]) for r in ref if r["measurement_reliability"] != "RENDAH"]); q1, q2 = np.percentile(vals, [33.3, 66.7]); return q1, q2
BIN = {k: rel_bins(k) for k in ("f0_med_hz", "f0_span_st", "syl_per_s_proxy")}
def tag(key, v, words):
    q1, q2 = BIN[key]; return words[0] if v < q1 else words[2] if v > q2 else words[1]
def prof(r):
    if r["measurement_reliability"] == "RENDAH": return "ukuran kurang andal (segmen panjang / porsi bersuara rendah / tercampur efek): tidak diprofilkan"
    f0, sp, sy = float(r["f0_med_hz"]), float(r["f0_span_st"]), float(r["syl_per_s_proxy"])
    return (f"nada {tag('f0_med_hz', f0, ['rendah', 'menengah', 'tinggi'])} · gerak nada {tag('f0_span_st', sp, ['sempit', 'sedang', 'lebar'])} · "
            f"laju {tag('syl_per_s_proxy', sy, ['lambat', 'sedang', 'cepat'])} · level {'di atas' if float(r['rms_rel_video_db']) > 2 else 'di bawah' if float(r['rms_rel_video_db']) < -2 else 'sekitar'} median video")
D = ["# VOICE REFERENCE LIBRARY v1", "", "World History · referensi karakteristik vokal untuk produksi audio **original**. Bukan bahan kloning, bukan naskah, bukan representasi komunikasi militer historis yang autentik.", "",
     "Label bukti: **HUMAN-VERIFIED** (dikonfirmasi operator) · **AUDIO-MEASURED** (diukur dari sinyal, bukan didengar) · **TRANSCRIPT** (Scribe) · **VISUAL** (caption/kartu video) · **INFERENCE** (interpretasi/aturan).", "",
     "## 1. Isi library", "",
     f"| status library | jumlah | dasar |", "|---|---|---|",
     f"| REFERENCE-V1 | {sum(r['library_status'] == 'REFERENCE-V1' for r in rows)} | HUMAN-VERIFIED: terdengar jelas |",
     f"| REFERENCE-V1-CAUTION | {sum(r['library_status'] == 'REFERENCE-V1-CAUTION' for r in rows)} | HUMAN-VERIFIED: tercampur (HR-034) |",
     f"| EXCLUDED-NON-GAME | {sum(r['library_status'] == 'EXCLUDED-NON-GAME' for r in rows)} | HUMAN-VERIFIED: meme/non-game (HR-045) |",
     f"| UNVERIFIED-NOT-USED | {sum(r['library_status'] == 'UNVERIFIED-NOT-USED' for r in rows)} | belum diperiksa (HR-046, HR-002); tidak dipakai di v1 |",
     f"| NOT-IN-REEL | {sum(r['library_status'].startswith('NOT-IN-REEL') for r in rows)} | 48 item HAR yang tidak masuk reel (dicatat untuk audit) |", "",
     "**Yang belum diketahui untuk SEMUA sampel:** faksi terkonfirmasi (belum ada konfirmasi per suara), jumlah pembicara (tidak dilaporkan), aksen, timbre/tekstur yang dirasakan, emosi, dan kesan karakter. Semuanya **BELUM TERVERIFIKASI**. Kelompok di bawah adalah **video asal** (VISUAL), bukan faksi terkonfirmasi.", "",
     "## 2. Status tiap dimensi karakteristik", "",
     "| dimensi | yang tersedia | status |", "|---|---|---|",
     "| Vocal register & pitch tendency | F0 median, p10–p90 per sampel | AUDIO-MEASURED untuk *nada sampel*. Register kebiasaan pembicara **tidak** bisa disimpulkan dari baris pendek yang sering diteriakkan. |",
     "| Voice texture & timbre | centroid spektrum, rasio frekuensi tinggi (proksi kecerahan) | Proksi AUDIO-MEASURED saja; dipengaruhi mixing/efek. Timbre yang dirasakan **BELUM TERVERIFIKASI**. |",
     "| Speaking pace | proksi laju suku kata | AUDIO-MEASURED (proksi, tidak divalidasi pada teks). |",
     "| Articulation | — | **BELUM TERVERIFIKASI** (butuh telinga). |",
     "| Accent impression | label bahasa caption | Bahasa = VISUAL. Kesan aksen **BELUM TERVERIFIKASI**; jangan disimpulkan. |",
     "| Vocal energy & intensity | level relatif terhadap median ucapan video; peak | AUDIO-MEASURED relatif (antar-video tidak setara karena mastering). Energi yang dirasakan **BELUM TERVERIFIKASI**. |",
     "| Delivery style | fungsi komunikasi caption (command, acknowledgment, combat, …) | Fungsi = INFERENCE dari VISUAL. Gaya penyampaian yang terdengar **BELUM TERVERIFIKASI**. |",
     "| Kesan karakter | — | **BELUM TERVERIFIKASI**. |", "",
     "Kata *rendah/menengah/tinggi*, *sempit/sedang/lebar*, *lambat/sedang/cepat* di bawah adalah **posisi relatif terhadap sampel library ini** (sepertiga bawah/tengah/atas sampel REFERENCE-V1 berkeandalan TINGGI/SEDANG), bukan kategori absolut.", "",
     f"Ambang relatif (AUDIO-MEASURED): F0 {BIN['f0_med_hz'][0]:.0f} / {BIN['f0_med_hz'][1]:.0f} Hz · gerak nada {BIN['f0_span_st'][0]:.1f} / {BIN['f0_span_st'][1]:.1f} semiton · laju {BIN['syl_per_s_proxy'][0]:.1f} / {BIN['syl_per_s_proxy'][1]:.1f} suku kata/dtk.", "",
     "## 3. Profil per kelompok sumber", ""]
for s in SRCS:
    R = [r for r in rows if r["source_group"] == NAME[s] and r["library_status"].startswith("REFERENCE")]
    D += [f"### {NAME[s]} ({len(R)} sampel)", ""]
    if not R: D += ["Tidak ada sampel REFERENCE.", ""]; continue
    D += ["| sampel | status | fungsi komunikasi [INFERENCE] | tipe kartu [VISUAL] | bahasa [VISUAL] | F0 median (p10–p90) Hz | gerak nada (st) | laju (proksi) | level rel. (dB) | keandalan ukur | profil relatif [AUDIO-MEASURED] | catatan teknis triage [INFERENCE] |",
          "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in R:
        D.append(f"| {r['hr_item']} ({r['visual_id']}) | {r['library_status'].replace('REFERENCE-', '')} | {r['communication_function']} | {r['card_type']} | {r['language_label']} | {r['f0_med_hz']} ({r['f0_p10_hz']}–{r['f0_p90_hz']}) | {r['f0_span_st']} | {r['syl_per_s_proxy']} | {r['rms_rel_video_db']:+} | {r['measurement_reliability']} | {prof(r)} | {r['triage_flags'] or '-'} |")
    good = [r for r in R if r["measurement_reliability"] != "RENDAH" and r["library_status"] == "REFERENCE-V1"]
    D.append("")
    if len(good) >= 3:
        f0 = [float(r["f0_med_hz"]) for r in good]; sp = [float(r["f0_span_st"]) for r in good]; sy = [float(r["syl_per_s_proxy"]) for r in good]
        D += [f"Rentang sampel berkeandalan TINGGI/SEDANG (n={len(good)}, AUDIO-MEASURED): F0 median {min(f0):.0f}–{max(f0):.0f} Hz, gerak nada {min(sp):.1f}–{max(sp):.1f} st, laju {min(sy):.1f}–{max(sy):.1f}.",
              "Rentang ini lebar dan berasal dari beberapa unit/kartu. **Kelompok ini bukan satu identitas vokal** [INFERENCE]; pakai per sampel, bukan rata-rata kelompok.", ""]
    else:
        D += [f"Hanya {len(good)} sampel berkeandalan TINGGI/SEDANG: **tidak cukup untuk profil kelompok.** Pakai per sampel saja.", ""]
    if s == "ostheer": D += ["Cakupan Ostheer di v1 sangat tipis. Phase 1B mencatat 35 baris Ostheer yang cocok-waktu tetapi belum didengar manusia: kandidat utama untuk v2.", ""]
    if s == "active": D += ["Video Active memuat baris dari beberapa faksi (label bahasa caption Jerman/Rusia/Inggris). Kelompok ini adalah kumpulan skill aktif, **bukan** satu faksi.", ""]
D += ["## 4. Pola lintas sampel yang terukur", "",
      "- **Baris perintah/tempur vs konfirmasi/siap** (Phase 1B, 130 baris, AUDIO-MEASURED × INFERENCE kategori): F0 median 237 vs 179 Hz (Cliff δ +0,41, bertahan koreksi Holm); durasi sedikit lebih panjang; level, gerak nada, dan laju tidak berbeda bermakna. Konsisten dengan penyampaian berseru, tetapi bisa juga artefak pelacak F0 pada teriakan: **belum terverifikasi telinga**.",
      "- **Wehrmacht vs Ostheer** (Phase 1, transkrip + akustik): 0 dari 5 metrik vokal berbeda bermakna setelah koreksi; tidak ada dasar untuk dua identitas vokal berbeda dari data ini.",
      "- **Antar-video** (Phase 1B): perbedaan level, F0, dan gerak nada antar video nyata secara statistik, tetapi tercampur dengan mastering, bahasa, dan aktor. Tidak dipakai sebagai \"suara faksi\".", "",
      "## 5. Sampel yang bisa langsung dipakai sebagai acuan dengar", "",
      "Sampel REFERENCE-V1 dengan keandalan ukur TINGGI (segmen pendek, mayoritas bersuara, satu segmen ucapan):", ""]
hi = [r for r in ref if r["measurement_reliability"] == "TINGGI"]
D += [f"- {r['hr_item']} · {r['source_group']} · {r['communication_function']} · {prof(r)} · klip reel `{r['reel_clip']}`" for r in hi]
D += ["", "## 6. Provenance", "", "- Indeks lengkap: `voice-library/phase2/VOICE_SAMPLE_INDEX.csv` (baris kedua = label bukti tiap kolom). Versi dengan teks caption/Scribe hanya lokal: `voice-library/reference/phase2/VOICE_SAMPLE_INDEX_full.csv`.",
      f"- Keputusan dengar: `{HV_FILE}` (r2). Pemetaan klip: manifest reel resmi. Ukuran: `metadata/reference-segments.json` (katalog Phase 1). Fungsi: `metadata/phase1b/classification.json`.",
      "- Audio sumber: MP3 kompilasi YouTube yang sama dengan video Phase 1B (offset 0 ms). Klip dengar ada di `reference/phase1b/listening-reel/clips/` (lokal).",
      "- Voice Identity Bible final **belum** dibuat: bukti perseptual (timbre, aksen, emosi, karakter) dan konfirmasi faksi belum tersedia."]
open(f"{OUT}/VOICE_REFERENCE_LIBRARY_v1.md", "w").write("\n".join(D) + "\n")
print("REFERENCE-V1", len(ref), "| andal TINGGI", len(hi), "| SEDANG", sum(r["measurement_reliability"] == "SEDANG" for r in ref), "| RENDAH", sum(r["measurement_reliability"] == "RENDAH" for r in ref))
print({NAME[s]: sum(1 for r in ref if r["source_group"] == NAME[s]) for s in SRCS})
