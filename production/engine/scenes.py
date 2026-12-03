"""Scene plan: validasi + resolusi scene authoring (scenes.json) menjadi scene siap render.
Aturan penting:
- Aktor merujuk aset terdaftar ('pack:id') + profil gerak. Kecepatan diubah ke px/s di sini (data, bukan kode).
- Garis/kota peta WAJIB punya 'source' atau 'uncertainty' (directive §13: tidak ada klaim peta tanpa dasar).
- Aset berlisensi 'unknown'/'restricted' ditolak di mode final."""
from .util import EngineError, load_json, ROOT
from .profiles import resolve
from .registry import LICENSE_OK
import os

MODES = {"map", "cinematic", "card", "diagram", "evidence"}
LAYER_TYPES = {"background", "text", "map", "actor", "shape"}
TRANSITIONS = {"cut", "dip", "fade"}
CM_PER_S_PER_KMH = 100000 / 3600
FLAG_SKIP = {"path", "start", "ease", "speed_kmh", "speed_px_s"}

def geodata():
    return load_json(os.path.join(os.path.dirname(__file__), "geodata.json"))["basemaps"]

def _map(l, sid, geo):
    bm = l.get("basemap")
    if bm not in geo: raise EngineError(f"scene {sid}: basemap tidak dikenal {bm!r} (ada: {sorted(geo)})")
    for f in l.get("features", []):
        if f not in geo[bm]["features"]: raise EngineError(f"scene {sid}: fitur '{f}' tidak ada di basemap {bm}")
    for kind, items, key in (("garis", l.get("lines", []), "id"), ("kota", l.get("cities", []), "name")):
        for it in items:
            if not (it.get("source") or it.get("uncertainty")):
                raise EngineError(f"scene {sid}: {kind} '{it.get(key)}' tanpa 'source' atau 'uncertainty'")
    v = l.get("view", {})
    if not all(k in v for k in ("lon", "lat", "scale")): raise EngineError(f"scene {sid}: view peta butuh lon, lat, scale")
    return {**l, "source": geo[bm]["source"]}

def _actor(l, sid, reg, final):
    a = reg.get(l.get("asset", "?"))
    if final and a["license"]["status"] not in LICENSE_OK:
        raise EngineError(f"scene {sid}: aset {a['ref']} lisensi '{a['license']['status']}' diblokir di render final")
    mo = l.get("motion", {"profile": "static"})
    pid = mo.get("profile", "static")
    if pid not in a["profiles"]: raise EngineError(f"scene {sid}: aset {a['ref']} tidak mendukung profil '{pid}' (bisa: {a['profiles']})")
    r = resolve(pid, mo.get("params"), a["kind"], reg.profiles)
    scale = l.get("scale")
    if not isinstance(scale, (int, float)) or scale <= 0: raise EngineError(f"scene {sid}: aktor {l.get('id')} butuh 'scale' (px per cm) > 0")
    units = r["flags"].get("speed_units")
    if r["base"] == "move_path":
        if units == "kmh": sp = r["params"]["speed_kmh"] * CM_PER_S_PER_KMH * scale
        elif units == "natural": sp = None
        else: sp = r["params"].get("speed_px_s")
    else: sp = None
    flags = {**r["flags"], **{k: v for k, v in r["params"].items() if k not in FLAG_SKIP}}
    return {"type": "actor", "id": l.get("id", a["id"]), "kind": a["kind"], "renderer": a["renderer"], "renderer_props": a.get("renderer_props", {}),
            "x": l.get("x", r["params"].get("path", [[0, 0]])[0][0]), "y": l.get("y", r["params"].get("path", [[0, 0]])[0][1]),
            "scale": scale, "flip": l.get("flip", "auto"), "depth": l.get("depth", 0),
            "motion": {"base": r["base"], "params": r["params"], "flags": flags, "speed_px_s": sp, "profile": pid}, "asset_ref": a["ref"], "asset_version": a["version"]}

def resolve_scenes(plan, reg, final=False):
    geo, out, ids = geodata(), [], set()
    sc = plan.get("scenes")
    if not sc: raise EngineError("scenes.json: daftar 'scenes' kosong")
    for i, s in enumerate(sc):
        sid = s.get("id") or f"#{i}"
        if sid in ids: raise EngineError(f"scene id ganda: {sid}")
        ids.add(sid)
        if s.get("mode") not in MODES: raise EngineError(f"scene {sid}: mode {s.get('mode')!r} bukan {sorted(MODES)}")
        d = s.get("duration")
        if not isinstance(d, (int, float)) or d <= 0: raise EngineError(f"scene {sid}: duration harus > 0")
        tin = s.get("transition_in", {"type": "cut", "dur": 0})
        if tin["type"] not in TRANSITIONS: raise EngineError(f"scene {sid}: transisi {tin['type']!r} tidak dikenal")
        layers = []
        for l in s.get("layers", []):
            t = l.get("type")
            if t not in LAYER_TYPES: raise EngineError(f"scene {sid}: tipe layer {t!r} tidak dikenal")
            if t == "map": layers.append(_map(l, sid, geo))
            elif t == "actor": layers.append(_actor(l, sid, reg, final))
            else: layers.append(dict(l))
        out.append({"id": sid, "mode": s["mode"], "duration": d, "layers": layers, "camera": s.get("camera"), "transition_in": tin, "note": s.get("note", "")})
    for a, b in zip(out, out[1:]):                       # transisi keluar = transisi masuk scene berikutnya (dip gelap simetris)
        if b["transition_in"]["type"] != "cut": a["transition_out"] = dict(b["transition_in"])
    return out
