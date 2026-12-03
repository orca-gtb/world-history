"""Selftest engine Phase 1 (tanpa render): python3 -m unittest production.engine.tests.test_engine  (dari root repo)
atau: python3 production/tools/engine_cli.py ... tidak dibutuhkan; jalankan: python3 production/engine/tests/run.py"""
import json, os, re, shutil, tempfile, unittest
from engine.util import EngineError, ROOT, save_json, load_json
from engine.packs import load_pack, check_compat
from engine.registry import Registry
from engine.scenes import resolve_scenes, CM_PER_S_PER_KMH
from engine.profiles import resolve, CORE_PROFILES
from engine.tasks import Task, Runner
from engine import timeline as TL

def mini_pack(d, pid="testpack", engine=("0.1.0", "0.2.0"), lic="owned", schema=1):
    p = os.path.join(d, pid); os.makedirs(os.path.join(p, "animations"))
    save_json(os.path.join(p, "pack.json"), {"id": pid, "name": "Uji non-WWII", "version": "1.0.0", "schema": schema, "engine": {"min": engine[0], "max_exclusive": engine[1]},
        "period": {"from": -500, "to": -400, "label": "periode lain"}, "description": "uji", "capabilities": [], "assets": "assets.json", "profiles": "animations/profiles.json",
        "components": "pack.json", "code_deps": [], "limitations": []})
    save_json(os.path.join(p, "assets.json"), {"assets": [{"id": "marker", "name": "Penanda", "kind": "marker", "renderer": "core.marker", "version": "1.0.0", "profiles": ["march", "static"],
        "components": ["body"], "provenance": {"method": "core"}, "license": {"status": lic}}]})
    save_json(os.path.join(p, "animations/profiles.json"), {"profiles": {"march": {"base": "move_path", "applies_to": ["marker"], "params": {"path": {"type": "path", "required": True},
        "speed_kmh": {"type": "number", "default": 4, "min": 0, "max": 10}}, "flags": {"speed_units": "kmh"}}}})
    return p

class Packs(unittest.TestCase):
    def test_ww2_loads(self):
        pk = load_pack("ww2"); reg = Registry([pk])
        self.assertEqual(reg.validate_profiles(), []); self.assertIn("ww2:t34_43", reg.assets); self.assertIn("vehicle_advance", reg.profiles)
    def test_incompatible_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            mini_pack(d, "future", engine=("0.5.0", "0.6.0"))
            with self.assertRaisesRegex(EngineError, "di luar rentang"): load_pack("future", d)
            mini_pack(d, "oldschema", schema=0)
            with self.assertRaisesRegex(EngineError, "schema"): load_pack("oldschema", d)
    def test_id_mismatch(self):
        with tempfile.TemporaryDirectory() as d:
            p = mini_pack(d, "a"); os.rename(p, os.path.join(d, "b"))
            with self.assertRaisesRegex(EngineError, "id"): load_pack("b", d)
    def test_non_ww2_pack_same_engine(self):
        with tempfile.TemporaryDirectory() as d:
            pk = load_pack(mini_pack(d) and "testpack", d); reg = Registry([pk])
            sc = resolve_scenes({"scenes": [{"id": "a", "mode": "diagram", "duration": 2, "layers": [{"type": "actor", "asset": "testpack:marker", "scale": 0.5,
                 "motion": {"profile": "march", "params": {"path": [[0, 0], [100, 0]], "speed_kmh": 3.6}}}]}]}, reg)
            m = sc[0]["layers"][0]["motion"]; self.assertAlmostEqual(m["speed_px_s"], 100 * 0.5)   # 3,6 km/j = 100 cm/s
            self.assertEqual(sc[0]["layers"][0]["renderer"], "core.marker")

class Scenes(unittest.TestCase):
    def setUp(self): self.reg = Registry([load_pack("ww2")])
    def sc(self, layers, final=False): return resolve_scenes({"scenes": [{"id": "x", "mode": "cinematic", "duration": 3, "layers": layers}]}, self.reg, final)
    def test_speed_kmh(self):
        l = self.sc([{"type": "actor", "asset": "ww2:t34_43", "scale": 0.6, "motion": {"profile": "vehicle_advance", "params": {"path": [[0, 0], [10, 0]], "speed_kmh": 12}}}])[0]["layers"][0]
        self.assertAlmostEqual(l["motion"]["speed_px_s"], 12 * CM_PER_S_PER_KMH * 0.6); self.assertEqual(l["motion"]["flags"]["dust"], 0.6)
    def test_infantry_natural_speed(self):
        l = self.sc([{"type": "actor", "asset": "ww2:su_smg", "scale": 1, "motion": {"profile": "infantry_advance", "params": {"path": [[0, 0], [10, 0]], "gait": "run"}}}])[0]["layers"][0]
        self.assertIsNone(l["motion"]["speed_px_s"]); self.assertEqual(l["motion"]["flags"]["gait"], "run")
    def test_bad_params(self):
        for params, msg in (({"path": [[0, 0], [1, 1]], "speed_kmh": 400}, "di luar"), ({"path": [[0, 0], [1, 1]], "warp": 1}, "tak dikenal"), ({}, "wajib")):
            with self.assertRaisesRegex(EngineError, msg): self.sc([{"type": "actor", "asset": "ww2:t34_43", "scale": 1, "motion": {"profile": "vehicle_advance", "params": params}}])
    def test_profile_kind_mismatch(self):
        with self.assertRaisesRegex(EngineError, "tidak mendukung"):
            self.sc([{"type": "actor", "asset": "ww2:t34_43", "scale": 1, "motion": {"profile": "infantry_advance", "params": {"path": [[0, 0], [1, 1]]}}}])
    def test_unknown_asset(self):
        with self.assertRaisesRegex(EngineError, "tidak terdaftar"): self.sc([{"type": "actor", "asset": "ww2:tiger", "scale": 1}])
    def test_map_line_needs_source(self):
        m = {"type": "map", "basemap": "ne10m-belarus-theatre", "view": {"lon": 28, "lat": 54, "scale": 400}, "features": ["rivers"], "lines": [{"id": "l", "coords": [[28, 54], [29, 54]]}]}
        with self.assertRaisesRegex(EngineError, "source"): self.sc([m])
        m["lines"][0]["uncertainty"] = "ilustrasi"; self.assertEqual(self.sc([m])[0]["layers"][0]["source"][:13], "Natural Earth")
    def test_license_blocked_in_final(self):
        with tempfile.TemporaryDirectory() as d:
            reg = Registry([load_pack(mini_pack(d, "u", lic="unknown") and "u", d)])
            L = [{"type": "actor", "asset": "u:marker", "scale": 1, "motion": {"profile": "static"}}]
            resolve_scenes({"scenes": [{"id": "a", "mode": "diagram", "duration": 1, "layers": L}]}, reg, final=False)
            with self.assertRaisesRegex(EngineError, "diblokir"): resolve_scenes({"scenes": [{"id": "a", "mode": "diagram", "duration": 1, "layers": L}]}, reg, final=True)
    def test_dip_sets_transition_out(self):
        s = resolve_scenes({"scenes": [{"id": "a", "mode": "card", "duration": 1, "layers": []}, {"id": "b", "mode": "card", "duration": 1, "layers": [], "transition_in": {"type": "dip", "dur": 0.7}}]}, self.reg)
        self.assertEqual(s[0]["transition_out"]["type"], "dip")
    def test_geodata_ids_match_ts(self):
        js = set(load_json(os.path.join(ROOT, "production/engine/geodata.json"))["basemaps"])
        ts = set(re.findall(r'"([a-z0-9-]+)":\s*\{\s*rivers', open(os.path.join(ROOT, "src/engine/geodata.ts")).read()))
        self.assertEqual(js, ts)
    def test_timeline_frames(self):
        tl = TL.build({"export_profile": "youtube_1080p"}, [{"id": "a", "duration": 1.5}, {"id": "b", "duration": 2}])
        self.assertEqual(tl["total_frames"], 105); self.assertEqual(tl["tracks"]["video"][1]["start_frame"], 45)

class Tasks(unittest.TestCase):
    def mk(self, d, calls, val="1", fail=False):
        rn = Runner(d); o = lambda n: os.path.join(d, n)
        def w(n):
            def f():
                calls.append(n)
                if fail and n == "b": raise RuntimeError("gagal sengaja")
                open(o(n), "w").write(val)
            return f
        rn.add(Task("v", [], {"x": val}, w("v"), [o("v")]))
        rn.add(Task("a", ["v"], {"a": 1}, w("a"), [o("a")], order_only=["v"]))
        rn.add(Task("b", ["a", "v"], {"b": val}, w("b"), [o("b")], order_only=["v"]))
        return rn
    def test_cache_resume_orderonly(self):
        with tempfile.TemporaryDirectory() as d:
            c = []; self.mk(d, c).run(); self.assertEqual(c, ["v", "a", "b"])
            c = []; self.mk(d, c).run(); self.assertEqual(c, [])                         # semua segar
            c = []; self.mk(d, c, val="2").run(); self.assertEqual(c, ["v", "b"])        # 'a' tidak kotor: v hanya order_only
            c = []
            with self.assertRaises(RuntimeError): self.mk(d, c, val="3", fail=True).run()
            self.assertEqual(load_json(os.path.join(d, "state.json"))["tasks"]["b"]["status"], "failed")
            c = []; self.mk(d, c, val="3").run(); self.assertEqual(c, ["b"])             # resume: hanya yang gagal
    def test_missing_output_reruns(self):
        with tempfile.TemporaryDirectory() as d:
            c = []; self.mk(d, c).run(); os.remove(os.path.join(d, "b"))
            c = []; self.mk(d, c).run(); self.assertEqual(c, ["b"])
    def test_cycle(self):
        with tempfile.TemporaryDirectory() as d:
            rn = Runner(d); rn.add(Task("x", ["y"], {}, None, [])); rn.add(Task("y", ["x"], {}, None, []))
            with self.assertRaisesRegex(EngineError, "siklus"): rn.order()
    def test_lock(self):
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, ".lock"), "w").write("1")                               # pid 1 hidup -> ditolak
            with self.assertRaisesRegex(EngineError, "sedang diproses"): Runner(d).lock()
            open(os.path.join(d, ".lock"), "w").write("999999")                          # pid mati -> diambil alih
            rn = Runner(d); rn.lock(); self.assertEqual(open(os.path.join(d, ".lock")).read(), str(os.getpid())); rn.unlock()
