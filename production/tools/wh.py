#!/usr/bin/env python3
"""wh: CLI infrastruktur produksi World History (Phase 3). Hanya stdlib.
Jalankan: python3 production/tools/wh.py <perintah>  (tidak ada alias/executable `wh` terpasang).

  wh.py new <slug> "<judul>" [--format long-form|short] [--dummy]   buat episode dari template
  wh.py validate [<id>]            validasi struktur + gerbang yang sudah pass (tanpa id = semua episode)
  wh.py status [<id>]              ringkasan: langkah, gerbang, siap/blokir, hitungan aset
  wh.py step <id> <langkah> <status> [--by X] [--note T]   ubah status langkah (dengan prasyarat)
  wh.py gate <id> QGn [--by X] [--note T]   jalankan gerbang; pass dicatat dengan hash. QG0 dan QG5 hanya Nanda
  wh.py qa <id> [--video PATH]     ukur durasi, loudness, true peak dari file akhir -> 05_edit/qa.json
  wh.py export-hq <id> [--out F]   keluarkan record kompatibel registry/projects HQ (tidak menulis ke repo HQ)
  wh.py archive <id>               bekukan episode (hash semua berkas) setelah QG6

Opsi global: --root DIR  (default: folder `production/`; dipakai uji sementara).
Prinsip: data sumber tidak pernah ditimpa selain berkas milik episode; setiap perubahan status tercatat di audit.jsonl."""
import argparse, csv, hashlib, json, os, re, shutil, subprocess, sys
from datetime import datetime, timezone, date
from pathlib import Path

PROD = Path(__file__).resolve().parents[1]; REPO = PROD.parent; ROOT = PROD
STEPS = [  # (kunci, tahap HQ, gerbang, prasyarat)
    ("greenlight", "S0", "QG0", []), ("research", "S1", None, ["greenlight"]), ("fact_check", "S1", "QG1", ["research"]),
    ("outline", "S2", None, ["fact_check"]), ("script", "S2", None, ["outline"]), ("script_approval", "S2", "QG2", ["script"]),
    ("voice_production", "S4", "QG3", ["script_approval"]), ("visual_production", "S5", None, ["script_approval"]),
    ("editing", "S6", None, ["voice_production", "visual_production"]), ("quality_assurance", "S6", "QG4", ["editing"]),
    ("publishing", "S7", "QG5", ["quality_assurance"]), ("archive", "S9", "QG6", ["publishing"])]
STEP = {s[0]: s for s in STEPS}; GATE_STEP = {s[2]: s[0] for s in STEPS if s[2]}; GATES = [f"QG{i}" for i in range(7)]
HUMAN = {"QG0", "QG5"}; HUMAN_NAMES = {"nanda", "orca"}; AUTO_DONE = {"QG0", "QG1", "QG2", "QG3", "QG4"}  # gerbang yang otomatis menandai langkahnya done
STATUSES = ["not_started", "in_progress", "blocked", "done"]; GATE_STATUS = ["pass", "fail", "pending"]
HQ_STAGES = [f"S{i}" for i in range(10)]; HQ_GATE_BEFORE_STAGE = {"S1": "QG0", "S7": "QG4", "S8": "QG5"}
F = {"episode": "episode.json", "audit": "audit.jsonl", "sources": "01_research/sources.json", "claims": "01_research/claims.json", "outline": "02_script/outline.md",
     "script": "02_script/script.md", "lines": "02_script/vo_lines.json", "voice": "03_voice/voice.json", "takes": "03_voice/takes.json", "scenes": "04_visual/scenes.json",
     "assets": "04_visual/assets.json", "timeline": "05_edit/timeline.json", "checklist": "05_edit/checklist.json", "qa": "05_edit/qa.json", "publish": "06_publish/publish.json",
     "review": "07_archive/review.json", "archive": "07_archive/archive.json"}


def cfg(): return json.loads((ROOT / "config.json").read_text(encoding="utf-8"))
def now(): return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
def sha_bytes(b): return hashlib.sha256(b).hexdigest()
def sha_text(t): return sha_bytes(t.encode("utf-8"))
def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""): h.update(c)
    return h.hexdigest()
def jdump(p, o): Path(p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
def epdir(i): return ROOT / "episodes" / i
def actor(a=None): return a or os.environ.get("WH_ACTOR") or os.environ.get("USER") or "operator"
def audit(d, event, detail, by=None):
    with open(d / F["audit"], "a", encoding="utf-8") as f:
        f.write(json.dumps({"ts": now(), "actor": actor(by), "event": event, "detail": detail}, ensure_ascii=False) + "\n")
def audit_events(d):
    out = []
    p = d / F["audit"]
    if p.exists():
        for ln in p.read_text(encoding="utf-8").splitlines():
            if ln.strip():
                try: out.append(json.loads(ln))
                except json.JSONDecodeError: out.append({"event": "_rusak", "detail": ln})
    return out
def tsec(t):
    m = re.fullmatch(r"(?:(\d+):)?(\d{1,2}):(\d{2})(?:\.\d+)?", str(t).strip())
    return None if not m else int(m.group(1) or 0) * 3600 + int(m.group(2)) * 60 + int(m.group(3))


class Ep:
    """Muat satu episode; berkas JSON yang rusak dicatat di .errors, bukan membuat crash."""
    def __init__(self, i):
        self.id = i; self.dir = epdir(i); self.errors = []; self.D = {}
        for k in F:
            if k in ("audit", "outline", "script"): continue
            p = self.dir / F[k]
            if p.exists():
                try: self.D[k] = json.loads(p.read_text(encoding="utf-8"))
                except json.JSONDecodeError as e: self.errors.append(f"{F[k]}: JSON rusak ({e})"); self.D[k] = None
            else: self.D[k] = None
    def __getitem__(self, k): return self.D.get(k)
    def path(self, k): return self.dir / F[k]
    def text(self, k): p = self.path(k); return p.read_text(encoding="utf-8") if p.exists() else ""
    @property
    def ep(self): return self.D["episode"] or {}
    def lst(self, k, key): return ((self.D.get(k) or {}).get(key)) or []
    def lines(self): return {l.get("id"): l for l in self.lst("lines", "lines")}
    def claims(self): return {c.get("id"): c for c in self.lst("claims", "claims")}
    def sources(self): return {s.get("id"): s for s in self.lst("sources", "sources")}
    def takes(self): return self.lst("takes", "takes")
    def assets(self): return {a.get("id"): a for a in self.lst("assets", "assets")}
    def scenes(self): return {s.get("id"): s for s in self.lst("scenes", "scenes")}
    def selected(self): return [t for t in self.takes() if t.get("status") == "selected"]
    def fp(self, rel): return None if not rel else self.dir / rel


def shared_assets():
    p = ROOT / "shared" / "assets.json"
    return {a["id"]: a for a in json.loads(p.read_text(encoding="utf-8")).get("assets", [])} if p.exists() else {}
def narrators():
    p = ROOT / "voice" / "narrators.json"
    return {n["id"]: n for n in json.loads(p.read_text(encoding="utf-8")).get("narrators", [])} if p.exists() else {}
def voice_index():
    p = REPO / cfg()["voice"]["index"]
    if not p.exists(): return None
    rows = list(csv.reader(open(p, encoding="utf-8-sig"))); h = rows[0]
    return {r[0]: dict(zip(h, r)) for r in rows[2:] if r and r[0].startswith("HR-")}


def hash_for(E, g):
    """Hash isi yang disetujui oleh gerbang g (None bila belum bisa dihitung)."""
    try:
        if g == "QG0": return sha_text(json.dumps(E.ep.get("intake"), sort_keys=True))
        if g == "QG1": return sha_text(E.text("claims") + E.text("sources"))
        if g == "QG2": return sha_text(E.text("outline") + "\x00" + E.text("script") + "\x00" + E.text("lines"))
        if g == "QG3": return sha_text(json.dumps(sorted([(t.get("line_id"), t.get("id"), t.get("sha256")) for t in E.selected()], key=str)))
        if g == "QG4":
            v = (E["timeline"] or {}).get("final_video"); p = E.fp(v)
            return sha_file(p) if p and p.is_file() else None
        if g == "QG5":   # isi yang disetujui; kolom pasca-tayang (status, tanggal, URL, privasi) tidak ikut agar mencatat tayang tidak membatalkan persetujuan
            P = json.loads(E.text("publish")); [P.pop(k, None) for k in ("status", "published_at")]
            y = (P.get("platform") or {}).get("youtube") or {}; [y.pop(k, None) for k in ("video_id", "url", "privacy")]
            return sha_text(json.dumps(P, sort_keys=True))
        if g == "QG6": return sha_text(E.text("review"))
    except Exception: return None


# ---------------------------------------------------------------- validasi struktur (selalu)
def structural(E):
    C = cfg(); out = []; err = lambda m: out.append(("ERROR", m)); warn = lambda m: out.append(("WARN", m))
    for m in E.errors: err(m)
    ep = E.ep
    if not ep: err("episode.json hilang atau rusak"); return out
    for k in ("id", "title", "property", "format", "created", "intake", "steps", "gates"):
        if k not in ep: err(f"episode.json: kunci '{k}' tidak ada")
    if ep.get("id") != E.id: err(f"episode.json id '{ep.get('id')}' != nama folder '{E.id}'")
    if not re.fullmatch(C["id_pattern"], E.id): err(f"id '{E.id}' tidak sesuai pola {C['id_pattern']}")
    if ep.get("format") not in C["formats"]: err(f"format '{ep.get('format')}' tidak dikenal")
    steps, gates = ep.get("steps", {}), ep.get("gates", {})
    if set(steps) != set(STEP): err(f"steps harus tepat {sorted(STEP)}; selisih {sorted(set(steps) ^ set(STEP))}")
    if set(gates) != set(GATES): err(f"gates harus tepat {GATES}")
    for k, v in steps.items():
        if v.get("status") not in STATUSES: err(f"step {k}: status '{v.get('status')}' tidak valid")
    for g, v in gates.items():
        if v.get("status") not in GATE_STATUS: err(f"gate {g}: status '{v.get('status')}' tidak valid")
    for key, (_, _, gate, req) in STEP.items():
        st = steps.get(key, {}).get("status")
        if st in ("in_progress", "done"):
            for r in req:
                if steps.get(r, {}).get("status") != "done": err(f"step {key} {st} padahal prasyarat '{r}' belum done")
        if st == "done" and gate and gates.get(gate, {}).get("status") != "pass": err(f"step {key} done tetapi {gate} belum pass")
    # gerbang pass harus punya jejak audit + hash masih sama
    ev = audit_events(E.dir); passed = {e["detail"].get("gate") for e in ev if e.get("event") == "gate_pass" and isinstance(e.get("detail"), dict)}
    for e in ev:
        if e.get("event") == "_rusak": err("audit.jsonl: ada baris rusak")
    for g, v in gates.items():
        if v.get("status") != "pass": continue
        if g not in passed: err(f"{g} pass tanpa catatan audit gate_pass (diedit manual?)")
        h = hash_for(E, g)
        if v.get("hash") and h is not None and h != v["hash"]:
            (warn if g == "QG0" else err)(f"{g}: isi berubah setelah disetujui (hash beda); setujui ulang")
        if g in HUMAN and str(v.get("by", "")).lower() not in HUMAN_NAMES: err(f"{g} hanya boleh disetujui Nanda (tercatat: '{v.get('by')}')")
    # id unik + enum + rujukan
    def uniq(items, name):
        ids = [i.get("id") for i in items]
        for d in {x for x in ids if ids.count(x) > 1}: err(f"{name}: id ganda '{d}'")
        if any(not i for i in ids): err(f"{name}: ada entri tanpa id")
    srcs, claims, lines, assets, scenes = E.sources(), E.claims(), E.lines(), E.assets(), E.scenes()
    uniq(E.lst("sources", "sources"), "sources"); uniq(E.lst("claims", "claims"), "claims"); uniq(E.lst("lines", "lines"), "vo_lines")
    uniq(E.lst("assets", "assets"), "assets"); uniq(E.lst("scenes", "scenes"), "scenes"); uniq(E.takes(), "takes")
    for s in srcs.values():
        if s.get("type") not in C["source_types"]: err(f"source {s.get('id')}: type '{s.get('type')}' tidak valid")
    for c in claims.values():
        if c.get("status") not in C["claim_status"]: err(f"claim {c.get('id')}: status '{c.get('status')}' tidak valid")
        if c.get("kind") not in C["claim_kind"]: err(f"claim {c.get('id')}: kind '{c.get('kind')}' tidak valid")
        for s in c.get("sources", []):
            if s not in srcs: err(f"claim {c.get('id')}: sumber '{s}' tidak ada di sources.json")
    chars = {c.get("id"): c for c in (E["voice"] or {}).get("characters", [])}
    for l in lines.values():
        sp = l.get("speaker")
        if sp != "narrator" and sp not in chars: err(f"vo_line {l.get('id')}: speaker '{sp}' tidak ada di voice.json")
        for c in l.get("claim_ids", []):
            if c not in claims: err(f"vo_line {l.get('id')}: claim '{c}' tidak ada")
    for a in assets.values():
        if a.get("type") not in C["asset_types"]: err(f"asset {a.get('id')}: type '{a.get('type')}' tidak valid")
        if a.get("shared_ref") and a["shared_ref"] not in shared_assets(): err(f"asset {a.get('id')}: shared_ref '{a['shared_ref']}' tidak ada di shared/assets.json")
        p = E.fp(a.get("path"))
        if a.get("status") == "present" and not a.get("shared_ref"):
            if not p or not p.is_file(): err(f"asset {a.get('id')}: berkas '{a.get('path')}' tidak ada (status present)")
            elif a.get("sha256") and sha_file(p) != a["sha256"]: err(f"asset {a.get('id')}: hash berkas tidak cocok")
    byhash = {}
    for a in assets.values():
        p = E.fp(a.get("path"))
        if a.get("status") == "present" and p and p.is_file(): byhash.setdefault(sha_file(p), []).append(a.get("id"))
    for h, ids in byhash.items():
        if len(ids) > 1: warn(f"aset duplikat dalam episode (isi sama): {ids}; pakai satu entri atau shared_ref")
    for sc in scenes.values():
        for lid in sc.get("vo_line_ids", []):
            if lid not in lines: err(f"scene {sc.get('id')}: vo_line '{lid}' tidak ada")
        for sh in sc.get("shot_list", []):
            for aid in sh.get("asset_ids", []):
                if aid not in assets: err(f"scene {sc.get('id')}: asset '{aid}' tidak ada")
    tl = E["timeline"] or {}
    for en in tl.get("entries", []):
        if en.get("scene_id") and en["scene_id"] not in scenes: err(f"timeline {en.get('id')}: scene '{en['scene_id']}' tidak ada")
        for lid in en.get("vo_line_ids", []):
            if lid not in lines: err(f"timeline {en.get('id')}: vo_line '{lid}' tidak ada")
        for aid in en.get("asset_ids", []):
            if aid not in assets: err(f"timeline {en.get('id')}: asset '{aid}' tidak ada")
    for t in E.takes():
        if t.get("line_id") not in lines: err(f"take {t.get('id')}: line '{t.get('line_id')}' tidak ada")
        if t.get("status") not in ("candidate", "selected", "rejected"): err(f"take {t.get('id')}: status '{t.get('status')}' tidak valid")
        if t.get("transcript_check") not in C["voice"]["transcript_check_values"]: err(f"take {t.get('id')}: transcript_check tidak valid")
        p = E.fp(t.get("file"))
        if t.get("file"):
            if not p or not p.is_file(): err(f"take {t.get('id')}: berkas '{t.get('file')}' tidak ada")
            elif t.get("sha256") and sha_file(p) != t["sha256"]: err(f"take {t.get('id')}: hash audio tidak cocok (berkas berubah)")
        lid = t.get("line_id")
        if lid in lines and t.get("text_sha256") and t["text_sha256"] != sha_text(lines[lid].get("text", "")):
            (err if t.get("status") == "selected" and gates.get("QG3", {}).get("status") == "pass" else warn)(f"take {t.get('id')}: teks baris '{lid}' berubah sejak generate (stale)")
    per = {}
    for t in E.selected(): per.setdefault(t.get("line_id"), []).append(t.get("id"))
    for lid, ids in per.items():
        if len(ids) > 1: err(f"baris '{lid}' punya {len(ids)} take selected: {ids}")
    out += voice_guard(E)
    if ep.get("archived"):
        ar = E["archive"]
        if not ar: err("episode ditandai archived tetapi archive.json tidak ada")
        else:
            for f in ar.get("files", []):
                p = E.dir / f["path"]
                if not p.is_file(): err(f"arsip: berkas hilang {f['path']}")
                elif sha_file(p) != f["sha256"]: err(f"arsip: berkas berubah setelah dibekukan: {f['path']}")
    return out


def voice_guard(E):
    """Pagar: library game hanya boleh dirujuk lewat ID HR. Tidak ada audio, path, clone, atau speech-to-speech."""
    V = cfg()["voice"]; out = []; err = lambda m: out.append(("ERROR", m))
    def walk(o, where):
        if isinstance(o, dict):
            for k, v in o.items():
                if k.startswith("_"): continue   # kunci dokumentasi (_doc) bukan data
                if k in V["forbidden_keys"]: err(f"{where}: kunci terlarang '{k}' (audio game/clone/speech-to-speech dilarang)")
                walk(v, where)
        elif isinstance(o, list):
            for v in o: walk(v, where)
        elif isinstance(o, str):
            for frag in V["forbidden_path_fragments"]:
                if frag in o: err(f"{where}: path terlarang '{frag}' (audio referensi game tidak boleh masuk produksi)")
    for k in ("voice", "takes"): walk(E[k], F[k])
    vc = E["voice"] or {}; nar = narrators(); ref = (vc.get("narrator") or {}).get("ref")
    if vc and ref not in nar: err(f"voice.json: narator '{ref}' tidak ada di production/voice/narrators.json")
    idx = None
    for c in vc.get("characters", []):
        cid = c.get("id", "?")
        if c.get("mode") not in V["allowed_modes"]: err(f"karakter {cid}: mode '{c.get('mode')}' tidak diizinkan (hanya {V['allowed_modes']})")
        if c.get("faction_claim", "none") != "none": err(f"karakter {cid}: faction_claim harus 'none' (faksi sampel library belum terverifikasi)")
        if c.get("reference_samples"):
            if c.get("reference_use") != V["required_reference_use"]: err(f"karakter {cid}: reference_use harus '{V['required_reference_use']}'")
            if idx is None: idx = voice_index() or {}
            for h in c["reference_samples"]:
                if h not in idx: err(f"karakter {cid}: '{h}' bukan ID sah di VOICE_SAMPLE_INDEX.csv")
                elif idx[h]["library_status"] not in V["reference_allowed_status"]: err(f"karakter {cid}: '{h}' berstatus {idx[h]['library_status']} (tidak boleh jadi referensi)")
    return out


# ---------------------------------------------------------------- pemeriksaan gerbang (isi)
def chk_QG0(E):
    C = cfg(); e = []; it = E.ep.get("intake", {}); sc = it.get("scores", {})
    if not str(it.get("thesis", "")).strip(): e.append("intake.thesis kosong")
    vals = [sc.get(k) for k in C["intake"]["score_keys"]]
    if any(not isinstance(v, (int, float)) or not 0 <= v <= 10 for v in vals): e.append(f"skor intake harus angka 0-10 untuk {C['intake']['score_keys']}")
    elif sum(vals) / len(vals) < C["intake"]["min_score"]: e.append(f"rata-rata skor {sum(vals) / len(vals):.1f} < {C['intake']['min_score']}")
    if it.get("slot_available") is not True: e.append("intake.slot_available belum true (slot kapasitas)")
    return e
def chk_QG1(E):
    e = []; cl = E.claims(); src = E.sources(); C = cfg()
    if not cl: return ["claims.json kosong"]
    if not any(c.get("core") for c in cl.values()): e.append("tidak ada klaim inti (core=true)")
    for s in src.values():
        if not str(s.get("citation", "")).strip(): e.append(f"source {s.get('id')}: citation kosong")
        if not isinstance(s.get("read_directly"), bool): e.append(f"source {s.get('id')}: read_directly harus true/false")
    for c in cl.values():
        i = c.get("id")
        if not str(c.get("text", "")).strip(): e.append(f"claim {i}: text kosong")
        if not c.get("sources"): e.append(f"claim {i}: tanpa sumber")
        if c.get("core") and c.get("status") not in C["claim_ok_for_core"]: e.append(f"claim {i}: klaim inti berstatus {c.get('status')} (harus verified/corroborated)")
        if c.get("status") == "contested" and not str(c.get("uncertainty", "")).strip(): e.append(f"claim {i}: contested wajib uncertainty")
        if c.get("status") == "verified" and not any(src.get(s, {}).get("read_directly") is True for s in c.get("sources", [])): e.append(f"claim {i}: 'verified' butuh minimal 1 sumber read_directly=true (verified = dibaca langsung)")
    return e
def chk_QG2(E):
    C = cfg(); e = []; m = C["todo_marker"]
    for k in ("outline", "script"):
        t = E.text(k)
        if not t.strip(): e.append(f"{F[k]} kosong/hilang")
        elif m in t: e.append(f"{F[k]} masih memuat penanda {m}")
    ln = E.lines()
    if not ln: return e + ["vo_lines.json kosong"]
    pats = [re.compile(p) for p in C["production_sentence_patterns"]]; cl = E.claims()
    for l in ln.values():
        t = str(l.get("text", "")).strip()
        if not t: e.append(f"vo_line {l.get('id')}: text kosong")
        for p in pats:
            if p.search(t): e.append(f"vo_line {l.get('id')}: terlihat seperti kalimat produksi (pola {p.pattern})"); break
        if not l.get("hedged"):
            for c in l.get("claim_ids", []):
                if cl.get(c, {}).get("status") == "unverified": e.append(f"vo_line {l.get('id')}: memuat klaim '{c}' berstatus unverified (tandai hedged atau verifikasi)")
    return e
def chk_QG3(E):
    C = cfg(); e = []; ln = E.lines()
    if not ln: return ["vo_lines.json kosong"]
    by = {}
    for t in E.selected(): by.setdefault(t.get("line_id"), []).append(t)
    vc = E["voice"] or {}; nar = narrators(); chars = {c.get("id"): c for c in vc.get("characters", [])}; nref = (vc.get("narrator") or {}).get("ref")
    for lid, l in ln.items():
        ts = by.get(lid, [])
        if len(ts) != 1: e.append(f"baris {lid}: butuh tepat 1 take selected (ada {len(ts)})"); continue
        t = ts[0]
        if not t.get("file"): e.append(f"take {t.get('id')}: tanpa file")
        if t.get("text_sha256") != sha_text(l.get("text", "")): e.append(f"take {t.get('id')}: teks baris berubah sejak generate (stale)")
        if t.get("transcript_check") != "pass": e.append(f"take {t.get('id')}: transcript_check = {t.get('transcript_check')} (butuh pass)")
        if not t.get("provider") or not t.get("model") or not t.get("voice_id"): e.append(f"take {t.get('id')}: provider/model/voice_id wajib")
        if not isinstance(t.get("credits_used"), (int, float)) or t["credits_used"] < 0: e.append(f"take {t.get('id')}: credits_used harus angka >= 0")
        sp = l.get("speaker")
        if sp == "narrator":
            ok = {n["voice_id"] for n in nar.values()} | {(vc.get("narrator") or {}).get("overrides", {}).get("voice_id")}
            if t.get("voice_id") not in ok: e.append(f"take {t.get('id')}: voice_id bukan narator terdaftar")
        elif chars.get(sp, {}).get("voice_id") and t.get("voice_id") != chars[sp]["voice_id"]: e.append(f"take {t.get('id')}: voice_id beda dari konfigurasi karakter {sp}")
    e += [m for lv, m in voice_guard(E)]
    return e
def chk_QG4(E):
    C = cfg(); e = []; tl = E["timeline"] or {}; en = tl.get("entries", []); ln = E.lines(); A = E.assets(); L = C["loudness"]
    if not en: return ["timeline.entries kosong"]
    prev = None; used = set()
    for x in en:
        s, t = x.get("start_s"), x.get("end_s")
        if not isinstance(s, (int, float)) or not isinstance(t, (int, float)) or t <= s: e.append(f"timeline {x.get('id')}: start/end tidak valid"); continue
        if prev is not None:
            if s < prev - 0.01: e.append(f"timeline {x.get('id')}: tumpang tindih dengan entri sebelumnya")
            elif s - prev > C.get("timeline_gap_tolerance_s", 0.5): e.append(f"timeline {x.get('id')}: celah {s - prev:.2f} dtk setelah entri sebelumnya")
        prev = t; used |= set(x.get("vo_line_ids", []))
        for aid in x.get("asset_ids", []):
            a = A.get(aid, {})
            if a.get("type") == "ai_still" and x.get("motion", "none") not in C["motions_allowed_for_ai_still"]: e.append(f"timeline {x.get('id')}: still AI '{aid}' dianimasi ({x.get('motion')}); aturan: hanya cut/none")
    for lid in ln:
        if lid not in used: e.append(f"baris VO '{lid}' tidak muncul di timeline")
    for a in A.values():
        lic = a.get("license")
        if lic in C["licenses_blocked_for_publish"] or lic not in C["licenses_ok"]: e.append(f"asset {a.get('id')}: lisensi '{lic}' tidak boleh dipublikasikan")
        if not str(a.get("source", "")).strip(): e.append(f"asset {a.get('id')}: sumber kosong")
        if a.get("status") != "present" and not a.get("shared_ref"): e.append(f"asset {a.get('id')}: belum present")
    ck = E["checklist"] or {}
    for it in ck.get("items", []):
        if not it.get("done"): e.append(f"checklist belum selesai: {it.get('id')}")
    qa = E["qa"] or {}; m = qa.get("measured", {})
    fv = tl.get("final_video"); p = E.fp(fv)
    if not fv or not p or not p.is_file(): e.append("timeline.final_video tidak ada / berkas hilang")
    if qa.get("final_video") != fv: e.append("qa.json diukur dari berkas lain / belum diukur (jalankan: python3 production/tools/wh.py qa <id> --video <file>)")
    for k in ("duration_s", "integrated_lufs", "true_peak_db"):
        if m.get(k) is None: e.append(f"qa.measured.{k} belum terukur")
    if not e or all("belum terukur" not in x for x in e):
        if abs(m["integrated_lufs"] - L["target_lufs"]) > L["tolerance_lu"]: e.append(f"loudness {m['integrated_lufs']} LUFS di luar {L['target_lufs']} ± {L['tolerance_lu']}")
        if m["true_peak_db"] > L["max_true_peak_db"]: e.append(f"true peak {m['true_peak_db']} dB > {L['max_true_peak_db']}")
        end = max(x["end_s"] for x in en if isinstance(x.get("end_s"), (int, float)))
        if abs(m["duration_s"] - end) > L["duration_tolerance_s"]: e.append(f"durasi file {m['duration_s']} dtk beda dari timeline {end:.2f} dtk")
        tgt = E.ep.get("target_duration_s"); fmt = C["formats"].get(E.ep.get("format"), {})
        if tgt and abs(m["duration_s"] - tgt) > max(L["duration_tolerance_s"], 0.05 * tgt): e.append(f"durasi {m['duration_s']} dtk jauh dari target {tgt}")
        if "min_target_s" in fmt and m["duration_s"] < fmt["min_target_s"]: e.append(f"durasi {m['duration_s']} dtk < minimum format {fmt['min_target_s']}")
        if "max_target_s" in fmt and m["duration_s"] > fmt["max_target_s"]: e.append(f"durasi {m['duration_s']} dtk > maksimum format {fmt['max_target_s']}")
    return e
def chk_QG5(E):
    C = cfg(); e = []; P = E["publish"] or {}; ep = E.ep; qa = (E["qa"] or {}).get("measured", {}); tl = E["timeline"] or {}
    if ep.get("dummy"): e.append("episode dummy tidak boleh dipublikasikan")
    for g in ("QG1", "QG2", "QG3", "QG4"):
        if ep.get("gates", {}).get(g, {}).get("status") != "pass": e.append(f"{g} belum pass")
    if P.get("status") not in ("ready", "published"): e.append("publish.status harus 'ready'")
    mx = C["formats"].get(ep.get("format"), {}).get("max_title_chars", 70)
    if not str(P.get("title", "")).strip(): e.append("judul kosong")
    elif len(P["title"]) > mx: e.append(f"judul {len(P['title'])} karakter > {mx}")
    if not str(P.get("description", "")).strip(): e.append("deskripsi kosong")
    if not str(P.get("sources_and_credits", "")).strip(): e.append("sources_and_credits kosong")
    d = P.get("disclosures", {})
    for k in ("ai_synthetic", "made_for_kids"):
        if not isinstance(d.get(k), bool): e.append(f"disclosures.{k} harus true/false eksplisit")
    p = E.fp(P.get("thumbnail"))
    if not P.get("thumbnail") or not p or not p.is_file(): e.append("thumbnail tidak ada")
    subs = P.get("subtitles", [])
    if subs:
        for s in subs:
            sp = E.fp(s.get("path"))
            if not sp or not sp.is_file(): e.append(f"subtitle {s.get('lang')}: berkas tidak ada")
    elif not str(P.get("subtitles_justification") or "").strip(): e.append("tanpa subtitle butuh subtitles_justification")
    if P.get("final_video") != tl.get("final_video"): e.append("publish.final_video beda dari timeline.final_video")
    ch = P.get("chapters", []); dur = qa.get("duration_s")
    if ep.get("format") == "long-form":
        if not ch: e.append("chapters kosong (long-form)")
        else:
            ts = [tsec(c.get("t")) for c in ch]
            if None in ts: e.append("chapters: format waktu harus m:ss")
            elif ts[0] != 0: e.append("chapters harus mulai 0:00")
            elif ts != sorted(set(ts)): e.append("chapters harus menaik dan unik")
            elif dur and ts[-1] >= dur: e.append("chapter terakhir melewati durasi video")
    return e
def chk_QG6(E):
    e = []; r = E["review"] or {}; P = E["publish"] or {}
    if P.get("status") != "published": e.append("episode belum ditandai published")
    for k in cfg()["review_snapshots"]:
        if (r.get("snapshots") or {}).get(k) is None: e.append(f"snapshot {k} belum ada (isi dari Studio/vidIQ, jangan menebak)")
    if not str(r.get("lesson", "")).strip(): e.append("lesson kosong")
    return e
CHK = {"QG0": chk_QG0, "QG1": chk_QG1, "QG2": chk_QG2, "QG3": chk_QG3, "QG4": chk_QG4, "QG5": chk_QG5, "QG6": chk_QG6}


def validate_ep(E):
    out = structural(E)
    for g, v in (E.ep.get("gates") or {}).items():
        if v.get("status") == "pass" and g in CHK:
            for m in CHK[g](E): out.append(("ERROR", f"{g} pass tetapi pemeriksaan kini gagal: {m}"))
    return out


def all_ids():
    d = ROOT / "episodes"; return sorted(p.name for p in d.iterdir() if p.is_dir() and not p.name.startswith(".")) if d.exists() else []


# ---------------------------------------------------------------- perintah
def cmd_new(a):
    C = cfg()
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug): print("slug: huruf kecil/angka/strip saja"); return 1
    nums = [int(m.group(1)) for i in all_ids() for m in [re.match(r"wh-(\d{3})-", i)] if m]; n = a.number if a.number is not None else (max(nums) + 1 if nums else 1)
    i = f"wh-{n:03d}-{a.slug}"; d = epdir(i)
    if d.exists() or any(x.startswith(f"wh-{n:03d}-") for x in all_ids()): print("nomor/folder sudah ada:", i); return 1
    shutil.copytree(ROOT / "templates" / "episode", d)
    rep = {"{{ID}}": i, "{{SLUG}}": a.slug, "{{TITLE}}": a.title, "{{FORMAT}}": a.format, "{{DATE}}": date.today().isoformat()}
    for p in d.rglob("*"):
        if p.is_file() and p.suffix in (".json", ".md"):
            t = p.read_text(encoding="utf-8")
            for k, v in rep.items(): t = t.replace(k, v)
            p.write_text(t, encoding="utf-8")
    ep = json.loads((d / F["episode"]).read_text(encoding="utf-8")); ep["dummy"] = bool(a.dummy)
    ep["steps"] = {k: {"status": "not_started", "updated": None} for k in STEP}
    ep["gates"] = {g: {"status": "pending", "by": None, "at": None, "hash": None, "note": None} for g in GATES}
    jdump(d / F["episode"], ep); audit(d, "episode_created", {"id": i, "format": a.format, "dummy": bool(a.dummy)}, a.by)
    print("dibuat:", d); return 0


def cmd_validate(a):
    ids = [a.id] if a.id else all_ids(); bad = 0; tot = {"ERROR": 0, "WARN": 0}
    if a.id and not epdir(a.id).exists(): print("episode tidak ada:", a.id); return 1
    for i in ids:
        E = Ep(i); out = validate_ep(E)
        for lv, m in out: print(f"{lv:5} {i}: {m}"); tot[lv] += 1
        if any(lv == "ERROR" for lv, _ in out): bad += 1
    print(f"{'OK' if not tot['ERROR'] else 'GAGAL'} | {len(ids)} episode, {tot['ERROR']} error, {tot['WARN']} peringatan"); return 1 if tot["ERROR"] else 0


def next_steps(ep):
    st = ep["steps"]; return [k for k, (_, _, _, req) in STEP.items() if st[k]["status"] == "not_started" and all(st[r]["status"] == "done" for r in req)]


def cmd_status(a):
    ids = [a.id] if a.id else all_ids()
    if not ids: print("Belum ada episode. Buat dengan: python3 production/tools/wh.py new <slug> \"<judul>\""); return 0
    ok = {"not_started": "·", "in_progress": "▶", "blocked": "✗", "done": "✓"}
    for i in ids:
        E = Ep(i); ep = E.ep
        if not ep: print(i, ": episode.json rusak"); continue
        v = validate_ep(E); ne = sum(lv == "ERROR" for lv, _ in v); nw = sum(lv == "WARN" for lv, _ in v)
        cl = E.claims(); ln = E.lines(); sel = {t["line_id"] for t in E.selected() if t.get("line_id")}; cred = sum((t.get("credits_used") or 0) for t in E.takes())
        print(f"\n{i}  [{ep.get('format')}]{' DUMMY' if ep.get('dummy') else ''}{' ARSIP' if ep.get('archived') else ''}  {ep.get('title')}")
        print("  langkah: " + "  ".join(f"{k}{ok[ep['steps'][k]['status']]}" for k in STEP))
        print("  gerbang: " + "  ".join(f"{g}{ {'pass': '✓', 'fail': '✗', 'pending': '·'}[ep['gates'][g]['status']] }" for g in GATES))
        print(f"  isi: klaim {sum(c.get('status') in ('verified', 'corroborated') for c in cl.values())}/{len(cl)} terverifikasi · baris VO {len(ln)} · take terpilih {len(sel & set(ln))}/{len(ln)} · aset {len(E.assets())} · kredit {cred}")
        print(f"  validasi: {ne} error, {nw} peringatan")
        ns = next_steps(ep); print("  siap dimulai: " + (", ".join(ns) if ns else "-"))
        for k in STEP:
            g = STEP[k][2]
            if g and ep["steps"][k]["status"] == "in_progress" and ep["gates"][g]["status"] != "pass" and g in CHK:
                m = CHK[g](E); print(f"  {g} ({k}): " + ("siap dijalankan" if not m else f"{len(m)} masalah; mis. {m[0]}"))
    return 0


def save_ep(E, ep): jdump(E.path("episode"), ep)


def cmd_step(a):
    if a.step not in STEP: print("langkah:", ", ".join(STEP)); return 1
    if a.status not in STATUSES: print("status:", ", ".join(STATUSES)); return 1
    if not epdir(a.id).exists(): print("episode tidak ada"); return 1
    E = Ep(a.id); ep = E.ep; st = ep["steps"]; _, _, gate, req = STEP[a.step]
    if ep.get("archived"): print("episode sudah diarsipkan (beku)"); return 1
    if a.status in ("in_progress", "done"):
        miss = [r for r in req if st[r]["status"] != "done"]
        if miss: print(f"prasyarat belum done: {miss}"); return 1
    if a.status == "done":
        if a.step == "archive": print("gunakan: python3 production/tools/wh.py archive <id>"); return 1
        if gate and ep["gates"][gate]["status"] != "pass": print(f"{gate} belum pass; jalankan: wh.py gate {a.id} {gate}"); return 1
        if a.step == "publishing" and (E["publish"] or {}).get("status") != "published": print("publishing done butuh publish.json status 'published' (diisi setelah tayang)"); return 1
    old = st[a.step]["status"]; st[a.step] = {"status": a.status, "updated": now()}; save_ep(E, ep)
    audit(E.dir, "step_status", {"step": a.step, "from": old, "to": a.status, "note": a.note}, a.by); print(f"{a.step}: {old} -> {a.status}"); return 0


def cmd_gate(a):
    g = a.gate.upper()
    if g not in GATES: print("gerbang:", ", ".join(GATES)); return 1
    if not epdir(a.id).exists(): print("episode tidak ada"); return 1
    E = Ep(a.id); ep = E.ep; step = GATE_STEP[g]; _, _, _, req = STEP[step]
    if ep.get("archived"): print("episode sudah diarsipkan (beku)"); return 1
    if g in HUMAN and str(a.by or "").lower() not in HUMAN_NAMES:
        print(f"{g} hanya boleh disetujui Nanda: gunakan --by Nanda (tidak ada persetujuan otomatis)"); return 1
    miss = [r for r in req if ep["steps"][r]["status"] != "done"]
    if miss: print(f"prasyarat {step} belum done: {miss}"); return 1
    errs = structural(E); errs = [m for lv, m in errs if lv == "ERROR" and not m.startswith(f"{g} ")]
    errs += CHK[g](E)
    if errs:
        ep["gates"][g].update({"status": "fail", "by": actor(a.by), "at": now(), "hash": None, "note": a.note}); save_ep(E, ep)
        audit(E.dir, "gate_fail", {"gate": g, "n": len(errs), "first": errs[:5]}, a.by)
        for m in errs: print("GAGAL ", m)
        print(f"{g} GAGAL ({len(errs)} masalah)"); return 1
    ep["gates"][g] = {"status": "pass", "by": actor(a.by), "at": now(), "hash": hash_for(E, g), "note": a.note}
    audit(E.dir, "gate_pass", {"gate": g, "hash": ep["gates"][g]["hash"], "note": a.note}, a.by)
    if g in AUTO_DONE and ep["steps"][step]["status"] != "done":
        ep["steps"][step] = {"status": "done", "updated": now()}; audit(E.dir, "step_status", {"step": step, "from": "auto", "to": "done", "note": f"otomatis oleh {g}"}, a.by)
    save_ep(E, ep); print(f"{g} PASS ({actor(a.by)})"); return 0


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,format_name", "-of", "json", str(path)], capture_output=True, text=True)
    if r.returncode: raise RuntimeError("ffprobe gagal: " + r.stderr.strip()[:200])
    f = json.loads(r.stdout)["format"]
    r = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    t = r.stderr.split("Summary:")[-1]; mi = re.search(r"I:\s+(-?[\d.]+)\s+LUFS", t); mp = re.search(r"Peak:\s+(-?[\d.]+)\s+dBFS", t)
    if not mi or not mp: raise RuntimeError("ebur128 tidak menghasilkan ringkasan (file tanpa audio?)")
    return {"duration_s": round(float(f["duration"]), 2), "integrated_lufs": float(mi.group(1)), "true_peak_db": float(mp.group(1)), "container": f["format_name"]}


def cmd_qa(a):
    if not epdir(a.id).exists(): print("episode tidak ada"); return 1
    E = Ep(a.id); rel = a.video or (E["timeline"] or {}).get("final_video")
    if not rel: print("tentukan --video atau timeline.final_video"); return 1
    p = E.fp(rel)
    if not p.is_file(): print("berkas tidak ada:", p); return 1
    m = probe(p); qa = {"_doc": (E["qa"] or {}).get("_doc", ""), "final_video": rel, "measured": m, "measured_at": now(), "tool": "ffprobe+ffmpeg ebur128 (wh.py qa)"}
    jdump(E.path("qa"), qa); audit(E.dir, "qa_measured", {"video": rel, **m}, a.by); print(json.dumps(m)); return 0


def hq_record(E):
    ep = E.ep; st = ep["steps"]; stage = "S0"
    for k, (_, s, _, _) in STEP.items():
        reached = st[k]["status"] in ("in_progress", "done") or (STEP[k][2] and ep["gates"][STEP[k][2]]["status"] == "pass")
        if reached and HQ_STAGES.index(s) > HQ_STAGES.index(stage): stage = s
    if (E["publish"] or {}).get("status") == "published" and HQ_STAGES.index(stage) < HQ_STAGES.index("S8"): stage = "S8"
    gates = {g: v["status"] for g, v in ep["gates"].items() if v["status"] != "pending" or g == "QG0"}
    ev = audit_events(E.dir); rs = next((e["ts"][:10] for e in ev if e.get("event") == "step_status" and e["detail"].get("step") == "research" and e["detail"].get("to") == "in_progress"), None)
    pub = (E["publish"] or {}).get("published_at"); m = (E["qa"] or {}).get("measured", {})
    rec = {"id": ep.get("hq_project_id") or E.id, "property": ep["property"], "title": ep["title"], "stage": stage, "gates": gates, "dates": {"research_start": rs, "published": (pub or "")[:10] or None},
           "duration_s": m.get("duration_s"), "credits_used": sum((t.get("credits_used") or 0) for t in E.takes()), "revenue_idr": 0, "cost_idr": None, "notes": f"diekspor dari {E.id} (wh.py export-hq)"}
    if ep.get("series"): rec["series"] = ep["series"]
    if ep.get("part"): rec["part"] = ep["part"]
    return rec


def hq_check(rec):
    e = []; si = HQ_STAGES.index(rec["stage"])
    for stage, gate in HQ_GATE_BEFORE_STAGE.items():
        if si >= HQ_STAGES.index(stage) and rec["gates"].get(gate) != "pass": e.append(f"di {rec['stage']} tetapi {gate} belum pass")
    if rec["dates"].get("published") and rec["gates"].get("QG5") != "pass": e.append("publish tanpa QG5 pass")
    return e


def cmd_export_hq(a):
    if not epdir(a.id).exists(): print("episode tidak ada"); return 1
    E = Ep(a.id); rec = hq_record(E); bad = hq_check(rec)
    if a.out: jdump(a.out, rec); print("ditulis:", a.out)
    else: print(json.dumps(rec, indent=1, ensure_ascii=False))
    for m in bad: print("PERINGATAN kompatibilitas HQ:", m, file=sys.stderr)
    return 1 if bad else 0


def cmd_archive(a):
    if not epdir(a.id).exists(): print("episode tidak ada"); return 1
    E = Ep(a.id); ep = E.ep
    if ep.get("archived"): print("sudah diarsipkan"); return 1
    if ep["gates"]["QG6"]["status"] != "pass": print("QG6 belum pass; jalankan: wh.py gate", a.id, "QG6"); return 1
    errs = [m for lv, m in validate_ep(E) if lv == "ERROR"]
    if errs:
        for m in errs: print("GAGAL ", m)
        return 1
    files = []
    for p in sorted(E.dir.rglob("*")):
        rel = p.relative_to(E.dir).as_posix()
        if p.is_file() and rel not in (F["archive"], F["audit"], F["episode"]) and not rel.endswith(".gitkeep"): files.append({"path": rel, "size": p.stat().st_size, "sha256": sha_file(p)})
    jdump(E.path("archive"), {"archived_at": now(), "by": actor(a.by), "files": files, "note": "episode.json dan audit.jsonl tidak dibekukan (status bisa berubah); isi lain beku"})
    ep["steps"]["archive"] = {"status": "done", "updated": now()}; ep["archived"] = True; save_ep(E, ep); audit(E.dir, "archived", {"files": len(files)}, a.by)
    print(f"diarsipkan: {len(files)} berkas dibekukan"); return 0


def main(argv=None):
    global ROOT
    ap = argparse.ArgumentParser(prog="python3 production/tools/wh.py", description=__doc__.split("\n")[0]); ap.add_argument("--root", default=None)
    com = argparse.ArgumentParser(add_help=False); com.add_argument("--by", default=None)
    sp = ap.add_subparsers(dest="cmd", required=True)
    n = sp.add_parser("new", parents=[com]); n.add_argument("slug"); n.add_argument("title"); n.add_argument("--format", default="long-form", choices=["long-form", "short"]); n.add_argument("--dummy", action="store_true"); n.add_argument("--number", type=int); n.set_defaults(fn=cmd_new)
    v = sp.add_parser("validate", parents=[com]); v.add_argument("id", nargs="?"); v.set_defaults(fn=cmd_validate)
    s = sp.add_parser("status", parents=[com]); s.add_argument("id", nargs="?"); s.set_defaults(fn=cmd_status)
    t = sp.add_parser("step", parents=[com]); t.add_argument("id"); t.add_argument("step"); t.add_argument("status"); t.add_argument("--note"); t.set_defaults(fn=cmd_step)
    g = sp.add_parser("gate", parents=[com]); g.add_argument("id"); g.add_argument("gate"); g.add_argument("--note"); g.set_defaults(fn=cmd_gate)
    q = sp.add_parser("qa", parents=[com]); q.add_argument("id"); q.add_argument("--video"); q.set_defaults(fn=cmd_qa)
    e = sp.add_parser("export-hq", parents=[com]); e.add_argument("id"); e.add_argument("--out"); e.set_defaults(fn=cmd_export_hq)
    r = sp.add_parser("archive", parents=[com]); r.add_argument("id"); r.set_defaults(fn=cmd_archive)
    a = ap.parse_args(argv)
    if a.root: ROOT = Path(a.root).resolve()
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
