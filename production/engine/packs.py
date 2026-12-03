"""Pack loader: identitas, versi, kompatibilitas engine, kapabilitas, aset, profil gerak.
Pack yang tidak cocok DITOLAK dengan alasan jelas, bukan dimuat setengah."""
import os
from . import ENGINE_VERSION, SCHEMA_VERSION
from .util import EngineError, PACKS_DIR, load_json, semver, rel

REQUIRED = ["id", "name", "version", "schema", "engine", "period", "description", "capabilities", "assets", "profiles", "components", "code_deps", "limitations"]
CORE_CAPS = {"layer.background", "layer.text", "layer.map", "layer.actor", "layer.shape", "camera.pan_zoom", "transition.cut", "transition.dip", "transition.fade"}

class Pack:
    def __init__(self, path, data):
        self.path, self.d = path, data
        self.id, self.version = data["id"], data["version"]
    def file(self, key): return os.path.join(self.path, self.d[key])
    def assets(self):
        a = load_json(self.file("assets"))
        return a.get("assets", [])
    def profiles(self):
        return load_json(self.file("profiles")).get("profiles", {})
    def summary(self):
        d = self.d
        return {"id": d["id"], "name": d["name"], "version": d["version"], "period": d["period"], "engine": d["engine"], "capabilities": d["capabilities"], "path": rel(self.path)}

def check_compat(data, engine_version=ENGINE_VERSION):
    """Kembalikan daftar masalah (kosong = cocok)."""
    probs = [f"kolom wajib tidak ada: {k}" for k in REQUIRED if k not in data]
    if probs: return probs
    if data["schema"] != SCHEMA_VERSION:
        probs.append(f"schema pack {data['schema']} != schema engine {SCHEMA_VERSION}")
    try:
        ev, lo, hi = semver(engine_version), semver(data["engine"]["min"]), semver(data["engine"]["max_exclusive"])
        if not (lo <= ev < hi): probs.append(f"engine {engine_version} di luar rentang pack [{data['engine']['min']}, {data['engine']['max_exclusive']})")
        semver(data["version"])
    except (KeyError, TypeError): probs.append("engine harus {min, max_exclusive}")
    except EngineError as e: probs.append(str(e))
    for k in data.get("incompatible_with", []):
        if k.get("engine") == engine_version: probs.append(f"pack menyatakan tidak cocok dengan engine {engine_version}: {k.get('reason', '')}")
    return probs

def load_pack(pack_id, packs_dir=PACKS_DIR):
    p = os.path.join(packs_dir, pack_id)
    if not os.path.isdir(p): raise EngineError(f"pack '{pack_id}' tidak ditemukan di {rel(packs_dir)}")
    data = load_json(os.path.join(p, "pack.json"))
    if data.get("id") != pack_id: raise EngineError(f"pack.json id {data.get('id')!r} != folder {pack_id!r}")
    probs = check_compat(data)
    if probs: raise EngineError(f"pack '{pack_id}' ditolak: " + "; ".join(probs))
    for k in ("assets", "profiles", "components"):
        if not os.path.exists(os.path.join(p, data[k])): raise EngineError(f"pack '{pack_id}': berkas {k} tidak ada ({data[k]})")
    return Pack(p, data)

def list_packs(packs_dir=PACKS_DIR):
    out = []
    for n in sorted(os.listdir(packs_dir)) if os.path.isdir(packs_dir) else []:
        f = os.path.join(packs_dir, n, "pack.json")
        if not os.path.isfile(f): continue
        try: d = load_json(f); out.append((n, d, check_compat(d)))
        except EngineError as e: out.append((n, {}, [str(e)]))
    return out
