"""PHASE 1 - Transcript Ingestion & Validation (format ElevenLabs Scribe AKTUAL: segments[].words[] dengan start_time/end_time).
Pipeline SAMA untuk kelima sumber (wehrmacht, ostheer, us, soviet, active). Transkrip asli TIDAK diubah:
  - mentah  : voice-library/reference/transcripts_external/<src>.json  (gitignored, salinan identik dgn upload)
  - verbatim: voice-library/reference/transcripts/<src>.json           (gitignored, unit hasil pemisahan; teks apa adanya)
  - anotasi : voice-library/metadata/ingestion/<src>-annotations.json  (commit; TANPA kutipan dialog; hanya id, waktu, kelas, flag, status)
  - manual  : voice-library/metadata/ingestion/<src>-manual-annotations.json (opsional; {unit_id: {flags:[], note:""}}; catatan tanpa kutipan)
Speaker ID = label teknis dari Scribe; TIDAK dipakai menyimpulkan identitas/pangkat/jenis unit.
Status: CONFIRMED hanya setelah verifikasi manusia (otomatis tidak pernah diberikan di sini); NEEDS REVIEW; UNKNOWN (bukan dialog / tak dapat dinilai).
Ambang bersifat heuristik dan dicatat di laporan. Pakai: python3 scripts/voicelib-ingest-scribe2.py [src ...]"""
import json, re, os, sys, glob, math, random, subprocess, collections, hashlib
import numpy as np

ROOT = "voice-library"; EXT = f"{ROOT}/reference/transcripts_external"; OUTV = f"{ROOT}/reference/transcripts"
OUTA = f"{ROOT}/metadata/ingestion"; QC = f"{ROOT}/qc"
AUD = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
PFX = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
TITLE = {"wehrmacht": "All Wehrmacht Unit Voiceovers", "ostheer": "All Ostheer Unit Voiceovers", "us": "All U.S. Unit Voiceovers", "soviet": "All Soviet Unit Voiceovers", "active": "Active Skill Voicelines"}
SR = 16000; HOP = 160; FPS = SR / HOP  # 100 frame/dtk
# ---- ambang heuristik (dicatat di laporan) ----
TH = dict(gap_split=1.5, long_word=3.0, long_unit=12.0, ev_long_sfx=4.0, ev_long_music=20.0, sil_db=-55.0, word_sil_frac=0.5,
          ev_sil_frac=0.3, acoustic_tol=0.25, nomatch_frac=0.2, partial_frac=0.5, collapse_n=3, cps_hi=25.0, cps_lo=3.0, sample_pct=0.15, tol_struct=0.05)

P1_FLAGS = {"ZERO_DUR", "COLLAPSED", "LONG_WORD", "LONG_UNIT", "WORD_OVER_SILENCE", "NO_ACOUSTIC_MATCH", "MIXED_LANG_IN_UNIT", "LANG_MINORITY", "SEMANTIC_ODD", "GRAMMAR_SUSPECT", "LYRICS_LIKELY", "RATE_TOO_FAST", "PARTIAL_ACOUSTIC_MATCH"}  # aturan P1 (satu-satunya definisi)
EV = re.compile(r"^\[.*\]$")
PROMO = re.compile(r"(like,?\s+(comment|and\s+subscribe)|subscribe|make sure to like|abonnier|thanks for watching|my channel|in the description|notification bell)", re.I)
CYR = re.compile(r"[Ѐ-ӿ]")
DE_SW = set("der die das den dem des und ist nicht ein eine einen wir sie ich du er es zu mit auf für von im aus bei nach wie wo was wer wird werden sind hat haben kein keine mehr nur noch auch dann dass oder aber bereit feuer ziel befehl einsatz verstanden jawohl los vorwärts rückzug achtung deckung gegner feind sofort jetzt hier dort alle unser unsere euch uns mein mich dich".split())
EN_SW = set("the and is to of we you i it for ready fire target order sir yes roger move get go all this that my are be with at not do up out your our they them his her what who how there here now let can have had if or but just over under".split())
CATS = {
 "VEHICLE": ["panzer", "panther", "tiger", "sherman", "t-34", "t34", "stug", "sturmgeschütz", "jagdpanzer", "jagdpanther", "kübelwagen", "halbkette", "halftrack", "half-track", "jeep", "tank", "hetzer", "wespe", "hummel", "ferdinand", "elefant", "puma", "luchs", "stuart", "chaffee", "pershing", "firefly", "greyhound", "wolverine", "hellcat", "katyusha", "kv-1", "kv-2", "is-2", "su-85", "su-152", "isu", "t-70", "танк", "бронетранспортер", "машина", "fahrzeug", "kampfwagen", "artillerietraktor", "motorrad", "krad"],
 "WEAPON": ["mg42", "mg-42", "mg 42", "mp40", "mp-40", "kar98", "panzerfaust", "panzerschreck", "flak", "granate", "mörser", "haubitze", "flammenwerfer", "bazooka", "mortar", "grenade", "flamethrower", "howitzer", "garand", "thompson", "sniper", "scharfschütze", "minen", "artillerie", "artillery", "nebelwerfer", "stuka", "bomber", "bombe", "bomb", "airstrike", "luftschlag", "napalm", "молотов", "граната", "миномёт", "миномет", "автомат", "пулемёт", "пулемет", "pak", "geschütz", "kanone", "cannon", "rocket", "rakete", "sturmgewehr", "gewehr", "rifle"],
 "UNIT_TYPE": ["grenadier", "pionier", "jäger", "fallschirmjäger", "panzergrenadier", "sturmpionier", "scharfschützen", "ranger", "airborne", "paratrooper", "engineer", "rifleman", "medic", "sanitäter", "kommissar", "commissar", "partisan", "sapper", "штрафбат", "гвардия", "гвардейцы", "стрелки", "sturmtruppen", "infanterie", "infantry", "kompanie", "bataillon", "regiment", "division", "squad", "trupp", "gruppe", "einheit", "unit"],
 "RANK": ["leutnant", "hauptmann", "feldwebel", "oberst", "oberleutnant", "unteroffizier", "gefreiter", "general", "sergeant", "captain", "lieutenant", "major", "colonel", "corporal", "private", "kommandeur", "commander", "офицер", "командир", "товарищ", "сержант", "лейтенант", "капитан"],
}
LEX = [(c, t) for c, ts in CATS.items() for t in ts]

def pcm(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
def frames_db(x):
    n = len(x) // HOP; return 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(axis=1) + 1e-12))
def act_frac(db, t0, t1, thr=None):
    thr = TH["sil_db"] if thr is None else thr
    a = int(t0 * FPS); b = max(a + 1, int(math.ceil(t1 * FPS)))
    if a >= len(db): return 0.0
    s = db[a:b]; return float((s > thr).mean()) if len(s) else 0.0
def norm(w): return re.sub(r"[^\wÄÖÜäöüßЀ-ӿ\-]", "", w.lower())
def ev_cat(t):
    s = t.lower()
    if any(k in s for k in ("musik", "music", "lied", "song", "singing", "gesang", "музык", "песн")): return "MUSIC"
    if any(k in s for k in ("spricht", "speaking", "говор", "sprechen", "foreign language", "fremdsprach")): return "SPEECH_UNTRANSCRIBED"
    if any(k in s for k in ("schrei", "scream", "gelächter", "laugh", "husten", "cough", "stöhnen", "groan", "seufz", "sigh", "yell", "shout", "крик")): return "VOCAL_NONSPEECH"
    if any(k in s for k in ("schüsse", "schuss", "gunfire", "shots", "explosion", "motor", "engine", "feuer", "artillery", "artillerie", "bomb", "sound effect", "effekt", "klick", "click", "whoosh", "impact", "reload", "nachlad")): return "SFX"
    if any(k in s for k in ("rauschen", "noise", "static", "wind", "rumpeln", "knall", "geräusch", "buzz", "rustl")): return "NOISE"
    return "EVENT_OTHER"
def lang_guess(words):
    ws = [norm(w) for w in words]; txt = " ".join(words)
    cyr = bool(CYR.search(txt)); lat = any(re.search(r"[A-Za-zäöüß]", w) for w in words if not CYR.search(w))
    de = sum(w in DE_SW for w in ws); en = sum(w in EN_SW for w in ws)
    if cyr and lat and (de + en) > 0: return "MIXED"
    if cyr: return "RU"
    if de and en and min(de, en) / (de + en) >= 0.25: return "MIXED"
    if de > en: return "DE"
    if en > de: return "EN"
    if re.search(r"[äöüß]", txt.lower()): return "DE"
    return "UNK"
def term_hits(words):
    hits = []
    for w in words:
        n = norm(w)
        for c, t in LEX:
            if (len(t) <= 4 and n == t) or (len(t) > 4 and t in n): hits.append((c, t))
    return hits

def build_units(J, src):
    """Pecah segmen Scribe menjadi unit: dialog (kata berurutan) dan event berkurung. Batas unit: token event, batas segmen, jeda kata > gap_split."""
    units = []; struct = []; spk_set = collections.Counter(); prev_seg_start = None
    for si, sg in enumerate(J["segments"]):
        sp = (sg.get("speaker") or {}).get("id"); spk_set[sp] += 1
        if prev_seg_start is not None and sg["start_time"] < prev_seg_start - 1e-6: struct.append(("SEG_NOT_MONOTONIC", si, sg["start_time"]))
        prev_seg_start = sg["start_time"]
        if sg["end_time"] < sg["start_time"]: struct.append(("SEG_NEGATIVE", si, sg["start_time"]))
        cur = []; last_end = None
        def flush():
            nonlocal cur
            if cur:
                units.append(dict(kind="DIALOG", seg=si, spk=sp, t_start=cur[0]["start_time"], t_end=cur[-1]["end_time"], words=cur)); cur = []
        for w in sg.get("words", []):
            t = w["text"]; st, en = w["start_time"], w["end_time"]
            if en < st: struct.append(("WORD_NEGATIVE", si, st))
            if t.strip() == "": continue
            if EV.match(t.strip()):
                flush(); units.append(dict(kind="EVENT", seg=si, spk=sp, t_start=st, t_end=en, words=[w], cat=ev_cat(t))); last_end = en; continue
            if t.strip().startswith("[") or t.strip().endswith("]"): struct.append(("BRACKET_SPLIT_TOKEN", si, st))
            if cur and last_end is not None and st - last_end > TH["gap_split"]: flush()
            cur.append(w); last_end = en
        flush()
        if sg.get("words"):
            ws = [w for w in sg["words"] if w["text"].strip()]
            if ws and (ws[0]["start_time"] < sg["start_time"] - TH["tol_struct"] or ws[-1]["end_time"] > sg["end_time"] + TH["tol_struct"]): struct.append(("WORD_OUTSIDE_SEG", si, sg["start_time"]))
    return units, struct, spk_set

def run(src):
    J = json.load(open(f"{EXT}/{src}.json"))
    af = glob.glob(f"{AUD}{PFX[src]}-*.mp3")[0]; x = pcm(af); db = frames_db(x); adur = len(x) / SR
    ref = [s for s in json.load(open(f"{ROOT}/metadata/reference-segments.json"))["segments"] if s["source"] == src]
    units, struct, spk_set = build_units(J, src)
    man_f = f"{OUTA}/{src}-manual-annotations.json"; manual = json.load(open(man_f)) if os.path.exists(man_f) else {}
    MAJ = {}
    _c = collections.Counter(lang_guess([w["text"].strip() for w in u["words"]]) for u in units if u["kind"] == "DIALOG")
    for k in ("UNK", "MIXED"): _c.pop(k, None)
    MAJ[src] = _c.most_common(1)[0][0] if _c else None
    fzp = f"{OUTA}/p3-sample-frozen.json"; FZ = json.load(open(fzp)) if os.path.exists(fzp) else {}
    FRESH = src not in FZ; SAMPLE = set(FZ.get(src, [])); DRAWN = []; out = []; last_music_end = -99
    # tandai unit dialog yg mengikuti event MUSIC (kandidat lirik) - konteks objektif, bukan vonis
    for i, u in enumerate(units):
        u["id"] = f"{src}-u{i + 1:03d}"; ws = u["words"]; dur = u["t_end"] - u["t_start"]; flags = []
        txt = " ".join(w["text"].strip() for w in ws); wt = [w["text"].strip() for w in ws]
        af_ = act_frac(db, u["t_start"], max(u["t_end"], u["t_start"] + 0.01))
        # kecocokan akustik dgn 219 segmen (analisis sebelumnya)
        tol = TH["acoustic_tol"]; ov = 0.0
        for r in ref:
            a, b = max(u["t_start"], r["t_start"] - tol), min(u["t_end"], r["t_end"] + tol)
            if b > a: ov += b - a
        ovf = min(1.0, ov / dur) if dur > 0 else (1.0 if any(r["t_start"] - tol <= u["t_start"] <= r["t_end"] + tol for r in ref) else 0.0)
        ref_ids = [r["id"] for r in ref if min(u["t_end"], r["t_end"] + tol) > max(u["t_start"], r["t_start"] - tol) or (dur == 0 and r["t_start"] - tol <= u["t_start"] <= r["t_end"] + tol)]
        if u["kind"] == "EVENT":
            cat = u["cat"]; cls = cat; lim = TH["ev_long_music"] if cat == "MUSIC" else TH["ev_long_sfx"]
            if dur > lim: flags.append("EVENT_LONG")
            if dur <= 0: flags.append("ZERO_DUR")
            if dur > 0 and af_ < TH["ev_sil_frac"]: flags.append("EVENT_OVER_SILENCE")
            if cat == "MUSIC": last_music_end = u["t_end"]
            lang = None; hits = []
        else:
            cls = "DIALOG"; lang = lang_guess(wt); hits = term_hits(wt)
            real = [w for w in ws if w["end_time"] - w["start_time"] > 0 or True]
            if any(w["end_time"] - w["start_time"] <= 0 for w in ws): flags.append("ZERO_DUR")
            sts = collections.Counter(round(w["start_time"], 3) for w in ws)
            if sts and max(sts.values()) >= TH["collapse_n"]: flags.append("COLLAPSED")
            if any(w["end_time"] - w["start_time"] > TH["long_word"] for w in ws): flags.append("LONG_WORD")
            if dur > TH["long_unit"]: flags.append("LONG_UNIT")
            sil = sum((w["end_time"] - w["start_time"]) * (1 - act_frac(db, w["start_time"], max(w["end_time"], w["start_time"] + 0.01))) for w in ws); tot = sum(w["end_time"] - w["start_time"] for w in ws)
            if tot > 0 and sil / tot > TH["word_sil_frac"]: flags.append("WORD_OVER_SILENCE")
            nch = len(re.sub(r"\s", "", txt))
            if dur > 0 and len(ws) >= 3:
                cps = nch / dur
                if cps > TH["cps_hi"]: flags.append("RATE_TOO_FAST")
                if cps < TH["cps_lo"]: flags.append("RATE_TOO_SLOW")
            if ovf < TH["nomatch_frac"]: flags.append("NO_ACOUSTIC_MATCH")
            elif ovf < TH["partial_frac"]: flags.append("PARTIAL_ACOUSTIC_MATCH")
            if lang == "MIXED": flags.append("MIXED_LANG_IN_UNIT")
            if PROMO.search(txt): flags.append("PROMO"); cls = "PROMO"
            if re.match(r"^[a-zäöüßа-я]", txt) : flags.append("SPLIT_START")
            if not re.search(r"[.!?…\"”]$", txt): flags.append("SPLIT_END")
            if u["t_start"] - last_music_end < 8.0 and last_music_end > 0: flags.append("POST_MUSIC_CONTEXT")
            if hits: flags.append("MANUAL_TERM_CHECK")
            if len(ws) == 1 and len(re.sub(r"\W", "", txt)) <= 3: flags.append("VERY_SHORT")
        if u["kind"] == "DIALOG" and lang in ("DE", "EN", "RU") and src != "active" and lang != MAJ.get(src): flags.append("LANG_MINORITY")
        mf = manual.get(u["id"], {}); flags += [f for f in mf.get("flags", []) if f not in flags]
        # status / prioritas
        SEV = P1_FLAGS
        if u["kind"] == "EVENT" or cls == "PROMO" or "LYRICS_LIKELY" in flags: status = "UNKNOWN"; pr = "-"
        elif set(flags) & SEV: status = "NEEDS REVIEW"; pr = "P1"
        elif flags: status = "NEEDS REVIEW"; pr = "P2"
        elif (u["id"] in SAMPLE if not FRESH else int(hashlib.md5(f"voicelib-{u['id']}".encode()).hexdigest(), 16) % 100 < int(TH["sample_pct"] * 100)): status = "NEEDS REVIEW"; pr = "P3"; flags.append("RANDOM_SAMPLE"); DRAWN.append(u["id"])
        else: status = "NEEDS REVIEW"; pr = "P2"; flags.append("UNVERIFIED_ONLY")
        if "LYRICS_LIKELY" in flags: cls = "LYRICS_LIKELY"
        out.append(dict(id=u["id"], src=src, cls=cls, status=status, priority=pr, seg=u["seg"], spk=u["spk"], t_start=round(u["t_start"], 3), t_end=round(u["t_end"], 3), dur=round(dur, 3),
                        n_words=len(ws) if u["kind"] == "DIALOG" else 0, lang=lang, act_frac=round(af_, 3), ac_overlap=round(ovf, 3), ref_ids=ref_ids, flags=flags,
                        term_cats=sorted({c for c, _ in hits}), n_terms=len(hits), manual_note=mf.get("note"), _text=txt, _terms=sorted({t for _, t in hits})))
    if FRESH: FZ[src] = DRAWN; json.dump(FZ, open(fzp, "w"), indent=1)
    # segmen akustik tanpa unit transkrip
    unt = []
    for r in ref:
        if not any(min(o["t_end"], r["t_end"] + TH["acoustic_tol"]) > max(o["t_start"], r["t_start"] - TH["acoustic_tol"]) for o in out): unt.append(dict(id=r["id"], t_start=r["t_start"], t_end=r["t_end"], dur=r["dur_s"], kind_guess=r.get("kind_guess")))
    # integritas global
    raw_ws = [w for sg in J["segments"] for w in sg.get("words", []) if w["text"].strip()]
    last_end = max([w["end_time"] for w in raw_ws], default=0)
    summ = dict(src=src, title=TITLE[src], audio_dur_s=round(adur, 2), scribe_segments=len(J["segments"]), n_words=len([w for w in raw_ws if not EV.match(w["text"].strip())]), n_event_tokens=len([w for w in raw_ws if EV.match(w["text"].strip())]),
                last_word_end=round(last_end, 2), last_end_over_audio=bool(last_end > adur + 0.5), language_code_field=J.get("language_code"), n_speaker_labels=len(spk_set), speaker_segment_counts={str(k): v for k, v in spk_set.items()},
                struct_issues=[dict(code=c, seg=s, t=round(t, 2)) for c, s, t in struct], n_units=len(out), by_cls=dict(collections.Counter(o["cls"] for o in out)), by_status=dict(collections.Counter(o["status"] for o in out)),
                by_priority=dict(collections.Counter(o["priority"] for o in out)), flag_counts=dict(collections.Counter(f for o in out for f in o["flags"])), lang_dialog=dict(collections.Counter(o["lang"] for o in out if o["cls"] in ("DIALOG", "PROMO"))),
                n_acoustic_segments=len(ref), untranscribed_acoustic=unt, dialog_time_s=round(sum(o["dur"] for o in out if o["cls"] == "DIALOG"), 1), term_cat_counts=dict(collections.Counter(c for o in out for c in o["term_cats"])))
    os.makedirs(OUTV, exist_ok=True); os.makedirs(OUTA, exist_ok=True)
    json.dump([dict(id=o["id"], t_start=o["t_start"], t_end=o["t_end"], spk=o["spk"], cls=o["cls"], text=o["_text"], terms=o["_terms"]) for o in out], open(f"{OUTV}/{src}.json", "w"), ensure_ascii=False, indent=1)
    json.dump(dict(summary=summ, thresholds=TH, p1_rule=sorted(P1_FLAGS), units=[{k: v for k, v in o.items() if not k.startswith("_")} for o in out]), open(f"{OUTA}/{src}-annotations.json", "w"), ensure_ascii=False, indent=1)
    return summ, out

if __name__ == "__main__":
    srcs = sys.argv[1:] or list(PFX)
    ALL = {}
    for s in srcs:
        sm, out = run(s); ALL[s] = (sm, out)
        print(f"{s:10s} unit={sm['n_units']:3d} kelas={sm['by_cls']} status={sm['by_status']} P={sm['by_priority']} struct={len(sm['struct_issues'])} untranscribed_ac={len(sm['untranscribed_acoustic'])}")
    json.dump({s: v[0] for s, v in ALL.items()}, open(f"{OUTA}/summary.json", "w"), ensure_ascii=False, indent=1)
