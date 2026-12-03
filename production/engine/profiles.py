"""Profil gerak: core (period-free) + profil pack yang dibangun di atas profil core.
Profil pack = base core + parameter terdefinisi (tipe, default, rentang) + flag ke renderer.
Validasi parameter di sini supaya kesalahan ketahuan sebelum render."""
from .util import EngineError

CORE_PROFILES = {
    "static": {"base": "static", "applies_to": ["*"], "params": {}},
    "move_path": {"base": "move_path", "applies_to": ["*"], "params": {
        "path": {"type": "path", "required": True, "doc": "titik [x,y] dalam piksel layar 1920x1080"},
        "speed_px_s": {"type": "number", "default": 120, "min": 0, "max": 5000},
        "start": {"type": "number", "default": 0, "min": 0},
        "ease": {"enum": ["linear", "in_out", "out"], "default": "linear"}}},
    "fade_in": {"base": "fade_in", "applies_to": ["*"], "params": {"start": {"type": "number", "default": 0, "min": 0}, "dur": {"type": "number", "default": 0.6, "min": 0}}},
}

def check_param(name, spec, v):
    if "enum" in spec:
        if v not in spec["enum"]: raise EngineError(f"parameter '{name}'={v!r} harus salah satu {spec['enum']}")
        return v
    t = spec.get("type")
    if t == "number":
        if not isinstance(v, (int, float)) or isinstance(v, bool): raise EngineError(f"parameter '{name}' harus angka, dapat {v!r}")
        if "min" in spec and v < spec["min"] or "max" in spec and v > spec["max"]: raise EngineError(f"parameter '{name}'={v} di luar [{spec.get('min')}, {spec.get('max')}]")
    elif t == "path":
        if not (isinstance(v, list) and len(v) >= 2 and all(isinstance(p, list) and len(p) == 2 for p in v)): raise EngineError(f"parameter '{name}' harus daftar >=2 titik [x,y]")
    elif t == "bool" and not isinstance(v, bool): raise EngineError(f"parameter '{name}' harus true/false")
    return v

def resolve(profile_id, params, asset_kind, catalog):
    """catalog: dict id->profile (core + semua pack). Hasil: {id, base, params(lengkap), flags}."""
    if profile_id not in catalog: raise EngineError(f"profil gerak tidak dikenal: {profile_id}")
    pr = catalog[profile_id]
    if "*" not in pr["applies_to"] and asset_kind not in pr["applies_to"]:
        raise EngineError(f"profil '{profile_id}' tidak untuk jenis aset '{asset_kind}' (hanya {pr['applies_to']})")
    params = dict(params or {})
    unknown = set(params) - set(pr["params"])
    if unknown: raise EngineError(f"profil '{profile_id}': parameter tak dikenal {sorted(unknown)}")
    out = {}
    for k, spec in pr["params"].items():
        if k in params: out[k] = check_param(k, spec, params[k])
        elif "default" in spec: out[k] = spec["default"]
        elif spec.get("required"): raise EngineError(f"profil '{profile_id}': parameter wajib '{k}' kosong")
    base = pr["base"]
    if base not in CORE_PROFILES: raise EngineError(f"profil '{profile_id}' memakai base '{base}' yang bukan profil core")
    return {"id": profile_id, "base": base, "params": out, "flags": pr.get("flags", {})}
