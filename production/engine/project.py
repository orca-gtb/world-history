"""Proyek episode engine: <dir>/engine/{project.json, scenes.json, timeline.json, state.json, run.log.jsonl, cache/, out/}.
Membangun graf tugas: validate -> pack-sync -> bundle -> timeline -> render:<scene>... -> concat -> qa."""
import os, time
from . import ENGINE_VERSION, SCHEMA_VERSION
from .util import EngineError, load_json, save_json, sha_obj, sha_file, rel, ROOT
from .packs import load_pack
from .registry import Registry
from .scenes import resolve_scenes
from .tasks import Task, Runner
from . import timeline as TL, render as R, qa as QA

PROJECT_REQUIRED = ["id", "title", "schema", "packs", "export_profile"]

def eng_dir(path):
    p = os.path.abspath(path)
    return p if os.path.basename(p) == "engine" and os.path.exists(os.path.join(p, "project.json")) else os.path.join(p, "engine")

class Project:
    def __init__(self, path, final=False):
        self.dir = eng_dir(path)
        self.p = load_json(os.path.join(self.dir, "project.json"))
        miss = [k for k in PROJECT_REQUIRED if k not in self.p]
        if miss: raise EngineError(f"project.json kurang kolom {miss}")
        if self.p["schema"] != SCHEMA_VERSION: raise EngineError(f"schema proyek {self.p['schema']} != engine {SCHEMA_VERSION}")
        self.final = final or self.p.get("mode") == "final"
        self.packs = [load_pack(x) for x in self.p["packs"]]
        self.reg = Registry(self.packs, self.p.get("local_assets"))
        probs = self.reg.validate_profiles()
        if probs: raise EngineError("registry bermasalah: " + "; ".join(probs))
        self.plan = load_json(os.path.join(self.dir, "scenes.json"))
        self.scenes = resolve_scenes(self.plan, self.reg, self.final)
        self.tl = TL.build(self.p, self.scenes)
        self.cache, self.out = os.path.join(self.dir, "cache"), os.path.join(self.dir, "out")
        self.video = os.path.join(self.out, f"{self.p['id']}.mp4")
    def scene_file(self, sid): return os.path.join(self.cache, "scenes", f"{sid}.mp4")
    def runner(self):
        rn, key = Runner(self.dir), R.bundle_key()
        prof = self.tl["profile"]
        pack_ids = {pk.id: pk.version for pk in self.packs}
        validated = os.path.join(self.cache, "resolved_scenes.json")
        rn.add(Task("validate", [], {"engine": ENGINE_VERSION, "packs": pack_ids, "scenes": self.scenes, "final": self.final},
                    lambda: (save_json(validated, {"engine": ENGINE_VERSION, "packs": pack_ids, "scenes": self.scenes}), {"scenes": len(self.scenes)})[1], [validated]))
        rn.add(Task("pack-sync", ["validate"], {"src": R.pack_sync_source()[0]}, R.pack_sync, [R.GEN], order_only=["validate"]))
        rn.add(Task("bundle", ["pack-sync"], {"bundle_key": key}, lambda: R.bundle(key), [os.path.join(R.bundle_dir(key), "index.html")]))
        tlp = os.path.join(self.dir, "timeline.json")
        rn.add(Task("timeline", ["validate"], {"tl": self.tl}, lambda: (save_json(tlp, self.tl), {"total_s": self.tl["total_s"]})[1], [tlp], order_only=["validate"]))
        rnames = []
        for s in self.scenes:
            n, f = f"render:{s['id']}", self.scene_file(s["id"])
            rn.add(Task(n, ["bundle", "timeline"], {"scene": s, "profile": prof, "bundle": key},
                        (lambda s=s, f=f: R.render_scene(key, s, prof, f, os.path.join(self.cache, "props"))), [f], order_only=["timeline"]))
            rnames.append(n)
        rn.add(Task("concat", rnames, {"order": [s["id"] for s in self.scenes], "narr": self.tl["tracks"]["narration"]},
                    lambda: R.concat([self.scene_file(s["id"]) for s in self.scenes], self.video, self.tl), [self.video]))
        qap = os.path.join(self.out, "qa.json")
        def qa():
            res = QA.check(self.video, self.tl)
            save_json(qap, {"video": rel(self.video), "sha256": sha_file(self.video), "checks": [{"check": a, "ok": b, "detail": c} for a, b, c in res]})
            bad = [a for a, b, _ in res if not b]
            if bad: raise EngineError(f"QA gagal: {bad}")
            return {"checks": len(res)}
        rn.add(Task("qa", ["concat"], {"qa_version": 1}, qa, [qap]))
        return rn, key

def new_project(path, pid, title, packs, profile="youtube_1080p"):
    d = os.path.join(os.path.abspath(path), "engine")
    if os.path.exists(os.path.join(d, "project.json")): raise EngineError(f"proyek sudah ada: {rel(d)}")
    for pk in packs: load_pack(pk)
    save_json(os.path.join(d, "project.json"), {"id": pid, "title": title, "schema": SCHEMA_VERSION, "engine": ENGINE_VERSION, "packs": packs,
              "export_profile": profile, "mode": "draft", "created": time.strftime("%Y-%m-%d"), "tracks": {"narration": [], "music": [], "sfx": [], "subtitles": []}})
    save_json(os.path.join(d, "scenes.json"), {"scenes": [{"id": "s01", "mode": "card", "duration": 3, "layers": [
        {"type": "background", "top": "#1b1712", "bottom": "#0d0b08"}, {"type": "text", "role": "title", "text": title, "x": 960, "y": 560, "align": "center"}]}]})
    return d
