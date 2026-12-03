#!/usr/bin/env python3
"""Uji end-to-end infrastruktur produksi pada folder SEMENTARA (tidak menyentuh production/episodes, Phase 1B/2/2.5, atau repo HQ).
Membuat episode uji bermedia sintetis (nada/warna, bukan audio game), menjalankan alur lengkap, dan membuktikan bahwa gerbang MENOLAK kasus salah.
Pakai: python3 production/tools/selftest.py   (butuh ffmpeg)   Keluar 0 jika semua lulus."""
import base64, contextlib, io, json, shutil, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import wh

PROD = Path(__file__).resolve().parents[1]; HQ = Path("/home/user/ai-senator-workspace/tools/senator/senator.py")
TMP = Path(tempfile.mkdtemp(prefix="wh-selftest-")); R = []
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")


def run(*args, quiet=True):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
        try: code = wh.main(["--root", str(TMP)] + list(args))
        except SystemExit as e: code = e.code if isinstance(e.code, int) else 1
    return code, buf.getvalue()
def check(name, cond, info=""): R.append((name, bool(cond))); print(("PASS " if cond else "GAGAL"), name, ("" if cond else "| " + str(info)[:300]))
def ep(i): return TMP / "episodes" / i
def J(i, rel): return json.loads((ep(i) / rel).read_text(encoding="utf-8"))
def W(i, rel, o): (ep(i) / rel).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
def edit(i, rel, fn): o = J(i, rel); fn(o); W(i, rel, o)
def validate_errors(i): wh.ROOT = TMP; return [m for lv, m in wh.validate_ep(wh.Ep(i)) if lv == "ERROR"]
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


try:
    for d in ("config.json", "voice", "shared", "templates"):
        s = PROD / d; (shutil.copytree if s.is_dir() else shutil.copy)(s, TMP / d)
    (TMP / "episodes").mkdir()
    # ---- T0 konsistensi jalur arsip (Phase 3.1): satu lokasi review/archive di kode, template, dan dokumen
    rv, av = wh.F["review"], wh.F["archive"]
    check("T0 review.json & archive.json di 07_archive (kode)", rv == "07_archive/review.json" and av == "07_archive/archive.json", (rv, av))
    check("T0 template punya 07_archive/review.json, tidak ada review.json lain", (PROD / "templates/episode" / rv).is_file() and [str(p.relative_to(PROD / "templates/episode")) for p in (PROD / "templates/episode").rglob("review.json")] == [rv])
    docs = [PROD / "README.md"] + sorted((PROD / "docs").glob("*.md"))
    bad = [(d.name, m) for d in docs for m in __import__("re").findall(r"[\w./]*review\.json", d.read_text(encoding="utf-8")) if not m.endswith(rv) and m != "review.json"]
    check("T0 dokumen hanya merujuk 07_archive/review.json", not bad, bad)
    # ---- T1 new
    c, o = run("new", "pilot", "Uji alur lengkap (sintetis)", "--format", "short", "--by", "selftest"); I = "wh-001-pilot"
    check("T1 new membuat episode dan lolos validate", c == 0 and run("validate", I)[0] == 0, o)
    c, o = run("new", "kedua", "Episode kedua", "--format", "short"); check("T1 penomoran naik otomatis (wh-002)", c == 0 and ep("wh-002-kedua").exists(), o)
    check("T1 nomor duplikat ditolak", run("new", "lagi", "x", "--number", "1")[0] == 1)
    check("T1 slug buruk ditolak", run("new", "Slug Buruk", "x")[0] == 1)
    # ---- T2 prasyarat langkah + gerbang manusia
    check("T2 research tak bisa mulai sebelum greenlight", run("step", I, "research", "in_progress")[0] == 1)
    check("T2 QG0 tanpa Nanda ditolak", run("gate", I, "QG0", "--by", "claude")[0] == 1)
    c, o = run("gate", I, "QG0", "--by", "Nanda"); check("T2 QG0 gagal bila intake kosong", c == 1 and "thesis" in o, o)
    def intake(o): o["intake"] = {"thesis": "Uji sintetis: alur harus menolak yang salah.", "scores": {"audience_impact": 8, "brand_fit": 8, "search_potential": 7, "credit_cost": 8}, "slot_available": True, "notes": ""}
    edit(I, "episode.json", intake); c, o = run("gate", I, "QG0", "--by", "Nanda"); check("T2 QG0 pass oleh Nanda; langkah greenlight otomatis done", c == 0 and J(I, "episode.json")["steps"]["greenlight"]["status"] == "done", o)
    edit(I, "episode.json", lambda o: o["intake"].update(thesis="Tesis uji diubah setelah QG0."))
    check("T2 teks intake diubah setelah QG0 -> hanya PERINGATAN (bukan error)", not validate_errors(I) and any(lv == "WARN" and "QG0" in m for lv, m in (wh.validate_ep(wh.Ep(I)))))
    edit(I, "episode.json", lambda o: o["intake"]["scores"].update(audience_impact=1))
    check("T2 skor intake diturunkan di bawah ambang setelah QG0 -> ERROR (isi tak lagi memenuhi gerbang)", any("QG0 pass tetapi" in m for m in validate_errors(I)))
    edit(I, "episode.json", lambda o: (o["intake"]["scores"].update(audience_impact=8), o["intake"].update(thesis="Uji sintetis: alur harus menolak yang salah.")))
    # ---- T3 riset + QG1
    check("T3 research mulai", run("step", I, "research", "in_progress")[0] == 0 and run("step", I, "research", "done")[0] == 0)
    edit(I, "01_research/sources.json", lambda o: o.update(sources=[{"id": "S1", "type": "internal-test", "citation": "Sumber uji A", "read_directly": True, "accessed": "2026-12-02"}, {"id": "S2", "type": "internal-test", "citation": "Sumber uji B", "read_directly": False, "accessed": "2026-12-02"}]))
    edit(I, "01_research/claims.json", lambda o: o.update(claims=[
        {"id": "C1", "text": "Klaim uji inti.", "status": "unverified", "kind": "D", "core": True, "sources": [], "uncertainty": ""},
        {"id": "C2", "text": "Klaim uji kedua.", "status": "verified", "kind": "K", "core": False, "sources": ["S2"], "uncertainty": ""},
        {"id": "C3", "text": "Klaim uji sengketa.", "status": "contested", "kind": "I", "core": False, "sources": ["S1"], "uncertainty": ""}]))
    c, o = run("gate", I, "QG1")
    check("T3 QG1 menolak: klaim tanpa sumber, inti unverified, 'verified' tanpa sumber dibaca langsung, contested tanpa uncertainty",
          c == 1 and all(k in o for k in ("tanpa sumber", "klaim inti", "read_directly=true", "uncertainty")), o)
    edit(I, "01_research/claims.json", lambda o: o["claims"].__setitem__(slice(None), [
        {"id": "C1", "text": "Klaim uji inti.", "status": "verified", "kind": "D", "core": True, "sources": ["S1"], "uncertainty": ""},
        {"id": "C2", "text": "Klaim uji kedua.", "status": "corroborated", "kind": "K", "core": False, "sources": ["S2"], "uncertainty": ""},
        {"id": "C3", "text": "Klaim uji sengketa.", "status": "unverified", "kind": "I", "core": False, "sources": ["S1"], "uncertainty": ""}]))
    c, o = run("gate", I, "QG1"); check("T3 QG1 pass setelah diperbaiki", c == 0 and J(I, "episode.json")["steps"]["fact_check"]["status"] == "done", o)
    edit(I, "01_research/claims.json", lambda o: o["claims"][0].update(text="Klaim uji inti DIUBAH."))
    check("T3 klaim diubah setelah QG1 -> ERROR (persetujuan batal)", any("QG1" in m and "berubah" in m for m in validate_errors(I)))
    edit(I, "01_research/claims.json", lambda o: o["claims"][0].update(text="Klaim uji inti."))
    check("T3 dikembalikan -> valid lagi", not validate_errors(I))
    # ---- T4 outline/script + QG2
    for s in ("outline", "script"): check(f"T4 langkah {s}", run("step", I, s, "in_progress")[0] == 0 and run("step", I, s, "done")[0] == 0)
    check("T4 QG2 gagal selama penanda TODO masih ada", run("gate", I, "QG2", "--by", "editor")[0] == 1)
    (ep(I) / "02_script/outline.md").write_text("# Outline uji\nTesis uji. Hook. Penutup.\n"); (ep(I) / "02_script/script.md").write_text("# Naskah uji\nDraf uji.\n")
    W(I, "02_script/vo_lines.json", {"lines": [
        {"id": "L1", "speaker": "narrator", "text": "Next: Minsk.", "claim_ids": ["C1"]},
        {"id": "L2", "speaker": "narrator", "text": "Ini kalimat uji sintetis tanpa isi sejarah.", "claim_ids": ["C3"]},
        {"id": "L3", "speaker": "char-a", "text": "Kalimat dialog uji.", "claim_ids": []}]})
    c, o = run("gate", I, "QG2", "--by", "editor")
    check("T4 QG2 menolak 'Next: Minsk.' dan klaim unverified tanpa hedged; speaker karakter belum didefinisikan -> error struktur", c == 1 and "kalimat produksi" in o and "unverified" in o and "speaker 'char-a'" in o, o)
    W(I, "03_voice/voice.json", {"narrator": {"ref": "liam-dale", "overrides": {}}, "characters": [{"id": "char-a", "historical_role": "peran uji", "language": "en", "mode": "voice_design_text", "voice_id": "TEST-VOICE-ID", "design_text": "Deskripsi suara original untuk uji.", "reference_samples": ["HR-020"], "reference_use": "listening_reference_only", "faction_claim": "none"}], "generation_defaults": {"takes_per_generate": 1}})
    edit(I, "02_script/vo_lines.json", lambda o: (o["lines"][0].update(text="Kalimat naratif uji pertama.", claim_ids=["C1"]), o["lines"][1].update(hedged=True)))
    c, o = run("gate", I, "QG2", "--by", "editor"); check("T4 QG2 pass; script_approval otomatis done", c == 0 and J(I, "episode.json")["steps"]["script_approval"]["status"] == "done", o)
    (ep(I) / "02_script/script.md").write_text("# Naskah uji\nDraf uji, DIREVISI.\n")
    check("T4 naskah diubah setelah QG2 -> ERROR (setujui ulang)", any("QG2" in m and "berubah" in m for m in validate_errors(I)))
    (ep(I) / "02_script/script.md").write_text("# Naskah uji\nDraf uji.\n"); check("T4 dikembalikan -> valid", not validate_errors(I))
    # ---- T5 pagar voice library
    base = J(I, "03_voice/voice.json")
    def bad(fn, key, label):
        W(I, "03_voice/voice.json", base); edit(I, "03_voice/voice.json", fn); errs = validate_errors(I); W(I, "03_voice/voice.json", base)
        check(f"T5 pagar menolak {label}", any(key in m for m in errs), errs)
    bad(lambda o: o["characters"][0].update(source_audio="x.mp3"), "kunci terlarang", "kunci source_audio")
    bad(lambda o: o["characters"][0].update(notes="pakai voice-library/reference/_clips/a.mp3"), "path terlarang", "path audio game")
    bad(lambda o: o["characters"][0].update(mode="clone"), "mode", "mode clone")
    bad(lambda o: o["characters"][0].update(faction_claim="wehrmacht"), "faction_claim", "klaim faksi")
    bad(lambda o: o["characters"][0].update(reference_samples=["HR-999"]), "bukan ID sah", "ID HR tidak ada")
    bad(lambda o: o["characters"][0].update(reference_samples=["HR-045"]), "tidak boleh jadi referensi", "sampel non-game (HR-045)")
    bad(lambda o: o["characters"][0].update(reference_use="input_audio"), "reference_use", "reference_use salah")
    bad(lambda o: o["narrator"].update(ref="tidak-ada"), "narator", "narator tak terdaftar")
    check("T5 konfigurasi sah (HR-020, design_text) lolos", not validate_errors(I))
    # ---- T6 voice + QG3
    run("step", I, "voice_production", "in_progress")
    nv = json.loads((TMP / "voice/narrators.json").read_text())["narrators"][0]["voice_id"]
    def take(tid, lid, voice, text, tc="pass", status="selected"):
        f = f"03_voice/audio/{tid}.mp3"; ff("-f", "lavfi", "-i", "sine=f=440:d=0.4", "-b:a", "64k", str(ep(I) / f))
        return {"id": tid, "line_id": lid, "voice_ref": "x", "voice_id": voice, "provider": "elevenlabs", "model": "eleven_v4", "settings": {}, "file": f, "sha256": wh.sha_file(ep(I) / f), "text_sha256": wh.sha_text(text),
                "version": 1, "status": status, "transcript_check": tc, "credits_used": 10, "created": "2026-12-02", "note": "sintetis (nada), bukan hasil generate"}
    LN = {l["id"]: l["text"] for l in J(I, "02_script/vo_lines.json")["lines"]}
    T = [take("t1", "L1", nv, LN["L1"]), take("t2", "L2", nv, LN["L2"], tc="pending"), take("t3", "L3", "TEST-VOICE-ID", LN["L3"])]
    W(I, "03_voice/takes.json", {"takes": T}); c, o = run("gate", I, "QG3")
    check("T6 QG3 menolak transcript_check pending", c == 1 and "transcript_check" in o, o)
    T[1]["transcript_check"] = "pass"; T[2]["text_sha256"] = wh.sha_text("teks lain"); W(I, "03_voice/takes.json", {"takes": T}); c, o = run("gate", I, "QG3")
    check("T6 QG3 menolak take stale (teks baris beda dari saat generate)", c == 1 and "stale" in o, o)
    T[2]["text_sha256"] = wh.sha_text(LN["L3"]); T.append(take("t3b", "L3", "TEST-VOICE-ID", LN["L3"])); W(I, "03_voice/takes.json", {"takes": T}); c, o = run("gate", I, "QG3")
    check("T6 dua take selected pada satu baris ditolak", c == 1 and "selected" in o, o)
    T[-1]["status"] = "rejected"; W(I, "03_voice/takes.json", {"takes": T}); c, o = run("gate", I, "QG3"); check("T6 QG3 pass", c == 0, o)
    (ep(I) / "03_voice/audio/t1.mp3").write_bytes(b"ganti")
    check("T6 audio take diubah -> ERROR hash", any("hash audio tidak cocok" in m for m in validate_errors(I)))
    ff("-f", "lavfi", "-i", "sine=f=440:d=0.4", "-b:a", "64k", str(ep(I) / "03_voice/audio/t1.mp3"))
    # (sha sama tidak dijamin karena encoder; set ulang hash take lewat file baru)
    T[0]["sha256"] = wh.sha_file(ep(I) / "03_voice/audio/t1.mp3"); W(I, "03_voice/takes.json", {"takes": T})
    c, o = run("gate", I, "QG3"); check("T6 hash take berubah -> QG3 harus disetujui ulang (hash isi)", c == 0 and not validate_errors(I), o)
    # ---- T7 visual + edit + QG4
    run("step", I, "visual_production", "in_progress")
    (ep(I) / "04_visual/refs/a1.png").write_bytes(PNG); (ep(I) / "04_visual/refs/a2.png").write_bytes(PNG + b"\x00"); (ep(I) / "06_publish/thumbnail/t.png").write_bytes(PNG + b"\x01\x02")
    W(I, "04_visual/assets.json", {"assets": [
        {"id": "A1", "type": "map", "path": "04_visual/refs/a1.png", "status": "present", "source": "sintetis uji", "license": "unknown", "ai_generated": False},
        {"id": "A2", "type": "ai_still", "path": "04_visual/refs/a2.png", "status": "present", "source": "sintetis uji", "license": "ai-generated-own", "ai_generated": True}]})
    W(I, "04_visual/scenes.json", {"scenes": [{"id": "SC1", "title": "Adegan 1", "description": "uji", "shot_list": [{"id": "SH1", "type": "map", "desc": "uji", "asset_ids": ["A1"]}], "vo_line_ids": ["L1", "L2"]},
                                               {"id": "SC2", "title": "Adegan 2", "description": "uji", "shot_list": [{"id": "SH2", "type": "still", "desc": "uji", "asset_ids": ["A2"]}], "vo_line_ids": ["L3"]}]})
    ff("-f", "lavfi", "-i", "color=c=gray:s=320x180:d=10:r=10", "-f", "lavfi", "-i", "sine=f=1000:d=10", "-filter_complex", "[1:a]volume=1.94[a]", "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(ep(I) / "05_edit/final/final.mp4"))
    W(I, "05_edit/timeline.json", {"entries": [
        {"id": "E1", "scene_id": "SC1", "start_s": 0, "end_s": 4, "vo_line_ids": ["L1", "L2"], "asset_ids": ["A1"], "motion": "cut"},
        {"id": "E2", "scene_id": "SC2", "start_s": 6, "end_s": 10, "vo_line_ids": ["L3"], "asset_ids": ["A2"], "motion": "zoom"}], "tracks": {"music": [], "sfx": []}, "final_video": "05_edit/final/final.mp4"})
    for s in ("voice_production", "visual_production"): run("step", I, s, "done")
    check("T7 editing mulai setelah voice+visual done", run("step", I, "editing", "in_progress")[0] == 0 and run("step", I, "editing", "done")[0] == 0)
    c, o = run("gate", I, "QG4")
    check("T7 QG4 menolak: lisensi unknown, still AI dianimasi (zoom), celah timeline, checklist, QA belum terukur",
          c == 1 and all(k in o for k in ("lisensi", "still AI", "celah", "checklist", "belum terukur")), o)
    edit(I, "04_visual/assets.json", lambda o: o["assets"][0].update(license="public-domain")); edit(I, "05_edit/timeline.json", lambda o: (o["entries"][1].update(motion="none", start_s=4)))
    edit(I, "05_edit/checklist.json", lambda o: [x.update(done=True) for x in o["items"]])
    c, o = run("qa", I); m = json.loads(o) if c == 0 else {}
    check("T7 qa mengukur durasi/LUFS/true peak dari file akhir", c == 0 and abs(m.get("duration_s", 0) - 10) < 0.3 and m.get("integrated_lufs") is not None, o)
    c, o = run("gate", I, "QG4"); check(f"T7 QG4 pass (terukur {m.get('integrated_lufs')} LUFS, TP {m.get('true_peak_db')} dB)", c == 0, o)
    check("T7 quality_assurance otomatis done", J(I, "episode.json")["steps"]["quality_assurance"]["status"] == "done")
    # ---- T8 publish + QG5 (Nanda) + QG6 + arsip
    W(I, "06_publish/publish.json", {"status": "ready", "title_options": ["Judul uji"], "title": "Judul uji sintetis", "description": "Deskripsi uji.", "chapters": [], "tags": [], "thumbnail": "06_publish/thumbnail/t.png",
                                     "subtitles": [], "subtitles_justification": "episode uji tanpa subtitle", "sources_and_credits": "Sumber uji A, B.", "disclosures": {"ai_synthetic": True, "made_for_kids": False},
                                     "platform": {"youtube": {"category": None, "privacy": "private", "video_id": None, "url": None}}, "final_video": "05_edit/final/final.mp4", "published_at": None})
    edit(I, "episode.json", lambda o: o.update(dummy=True)); c, o = run("gate", I, "QG5", "--by", "Nanda"); check("T8 QG5 menolak episode dummy", c == 1 and "dummy" in o, o)
    edit(I, "episode.json", lambda o: o.update(dummy=False))
    check("T8 QG5 tanpa Nanda ditolak", run("gate", I, "QG5", "--by", "claude")[0] == 1)
    edit(I, "06_publish/publish.json", lambda o: o["disclosures"].update(ai_synthetic=None)); c, o = run("gate", I, "QG5", "--by", "Nanda"); check("T8 QG5 menolak disclosure null", c == 1 and "disclosures" in o, o)
    edit(I, "06_publish/publish.json", lambda o: o["disclosures"].update(ai_synthetic=True))
    edit(I, "06_publish/publish.json", lambda o: o.update(title="x" * 71)); check("T8 QG5 menolak judul > 70 karakter", run("gate", I, "QG5", "--by", "Nanda")[0] == 1)
    edit(I, "06_publish/publish.json", lambda o: o.update(title="Judul uji sintetis"))
    c, o = run("gate", I, "QG5", "--by", "Nanda"); check("T8 QG5 pass oleh Nanda", c == 0, o)
    check("T8 publishing done ditolak sebelum status published", run("step", I, "publishing", "in_progress")[0] == 0 and run("step", I, "publishing", "done")[0] == 1)
    edit(I, "06_publish/publish.json", lambda o: o.update(title="Judul diubah setelah persetujuan"))
    check("T8 judul diubah setelah QG5 -> ERROR (Nanda harus menyetujui ulang)", any("QG5" in m and "berubah" in m for m in validate_errors(I)))
    edit(I, "06_publish/publish.json", lambda o: o.update(title="Judul uji sintetis"))
    # kompatibilitas HQ
    code, out = run("export-hq", I); rec = json.loads(out.split("\n}\n")[0] + "\n}") if code in (0, 1) else {}
    check("T9 export-hq: kunci wajib HQ, id/property benar, tahap S7", all(k in rec for k in ("id", "property", "title", "stage", "gates", "dates", "credits_used", "revenue_idr", "cost_idr", "notes")) and rec.get("property") == "wh" and rec.get("stage") == "S7", out)
    check("T9 kredit dijumlah dari semua take yang digenerate (4 x 10, termasuk yang ditolak)", rec.get("credits_used") == 40, rec.get("credits_used"))
    if HQ.exists():
        import importlib.util
        sp = importlib.util.spec_from_file_location("senator", HQ); sn = importlib.util.module_from_spec(sp); sp.loader.exec_module(sn)
        E = sn.validate({"properties": [{"id": "wh"}], "studios": {"wh": {}}, "projects": [{**rec, "id": "wh-uji"}], "modules": [], "budget": {"allocation": {"wh": 1, "sk": 0}}})
        check("T9 record ekspor lolos validator HQ (senator.py)", not E, E)
    else: print("LEWAT  validator HQ tidak tersedia di mesin ini")
    edit(I, "06_publish/publish.json", lambda o: (o.update(status="published", published_at="2026-12-03T00:00:00Z"), o["platform"]["youtube"].update(video_id="UJI123", url="https://example.invalid/uji", privacy="public")))
    check("T8 mencatat status tayang/URL setelah QG5 TIDAK membatalkan persetujuan", not validate_errors(I), validate_errors(I))
    check("T8 publishing done setelah published", run("step", I, "publishing", "done")[0] == 0)
    check("T10 QG6 menolak snapshot kosong", run("gate", I, "QG6")[0] == 1)
    edit(I, "07_archive/review.json", lambda o: o.update(snapshots={"48h": {"views": 0}, "7d": {"views": 0}, "28d": {"views": 0}}, lesson="Pelajaran uji."))
    c, o = run("gate", I, "QG6"); check("T10 QG6 pass", c == 0, o)
    c, o = run("archive", I); check("T10 arsip membekukan episode", c == 0 and J(I, "episode.json")["archived"] is True, o)
    (ep(I) / "02_script/script.md").write_text("diubah setelah arsip"); check("T10 ubah berkas setelah arsip -> ERROR", any("setelah dibekukan" in m for m in validate_errors(I)))
    check("T10 step pada episode arsip ditolak", run("step", I, "research", "blocked")[0] == 1)
    # ---- T11 tamper: gerbang pass tanpa jejak audit
    J2 = "wh-002-kedua"; edit(J2, "episode.json", lambda o: o["gates"]["QG0"].update(status="pass", by="Nanda", at="x", hash=None))
    check("T11 gate pass hasil edit manual (tanpa audit) terdeteksi", any("tanpa catatan audit" in m for m in validate_errors(J2)))
    edit(J2, "episode.json", lambda o: o["gates"]["QG0"].update(status="pass", by="claude"))
    check("T11 QG0 'pass' oleh non-Nanda terdeteksi", any("hanya boleh disetujui Nanda" in m for m in validate_errors(J2)))
    # ---- T12 duplikat aset
finally:
    shutil.rmtree(TMP, ignore_errors=True)
n = sum(1 for _, ok in R if ok); print(f"\n{n}/{len(R)} pemeriksaan lulus"); sys.exit(0 if n == len(R) else 1)
