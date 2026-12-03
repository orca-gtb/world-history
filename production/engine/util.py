import hashlib, json, os, re, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))   # root repo
PACKS_DIR = os.path.join(ROOT, "production", "packs")
EPISODES_DIR = os.path.join(ROOT, "production", "episodes")

class EngineError(Exception):
    pass

def load_json(p):
    try:
        with open(p) as f: return json.load(f)
    except FileNotFoundError: raise EngineError(f"berkas tidak ada: {rel(p)}")
    except json.JSONDecodeError as e: raise EngineError(f"JSON rusak {rel(p)}: {e}")

def save_json(p, obj):
    """Tulis atomik: tmp lalu rename, supaya proses yang mati tidak meninggalkan JSON setengah jadi."""
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(p) or ".", suffix=".tmp")
    with os.fdopen(fd, "w") as f: json.dump(obj, f, indent=1, ensure_ascii=False); f.write("\n")
    os.replace(tmp, p)

def rel(p):
    try: return os.path.relpath(p, ROOT)
    except ValueError: return p

def canon(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def sha_bytes(b): return hashlib.sha256(b).hexdigest()
def sha_obj(obj): return sha_bytes(canon(obj).encode())

def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()

def sha_tree(paths, exts=(".ts", ".tsx", ".json", ".js", ".mjs", ".css")):
    """Hash isi semua berkas kode di bawah daftar path (urut, deterministik)."""
    h = hashlib.sha256()
    for base in sorted(paths):
        a = base if os.path.isabs(base) else os.path.join(ROOT, base)
        files = [a] if os.path.isfile(a) else sorted(os.path.join(d, f) for d, _, fs in os.walk(a) for f in fs if f.endswith(exts))
        for p in files:
            h.update(rel(p).encode()); h.update(b"\0"); h.update(sha_file(p).encode())
    return h.hexdigest()

_SV = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")
def semver(s):
    m = _SV.match(str(s))
    if not m: raise EngineError(f"versi bukan semver x.y.z: {s!r}")
    return tuple(int(x) for x in m.groups())
