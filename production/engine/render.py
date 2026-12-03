"""Jembatan ke renderer Remotion: pack-sync, bundle (sekali, di-cache per hash kode), render per scene, concat, still.
Bundle memakai public-dir khusus engine (hanya font) supaya tidak menyalin public/ repo yang besar."""
import os, shutil, subprocess, tempfile
from .util import ROOT, PACKS_DIR, EngineError, sha_tree, sha_bytes, save_json, rel
from .packs import list_packs

ENTRY = "src/engine/index.tsx"
GEN = os.path.join(ROOT, "src/engine/packs.generated.ts")
PUBLIC = os.path.join(os.path.dirname(__file__), "public")
CACHE = os.path.join(os.path.dirname(__file__), ".cache")
NPX = ["npx", "--no-install", "remotion"]

def pack_sync_source():
    """Isi packs.generated.ts untuk SEMUA pack yang cocok dengan engine (deterministik, tidak tergantung proyek)."""
    ok = [(n, d) for n, d, probs in list_packs() if not probs]
    lines = ["// DIBUAT OTOMATIS oleh production/engine (pack-sync). Jangan diedit manual.", 'import type { ActorModule } from "./types";']
    for i, (n, d) in enumerate(ok):
        comp = os.path.splitext(os.path.join("production/packs", n, d["components"]))[0]
        lines.append(f'import {{ ACTORS as P{i} }} from "../../{comp}";')
    lines.append("export const PACK_ACTORS: Record<string, ActorModule> = { " + ", ".join(f"...P{i}" for i in range(len(ok))) + " };")
    return "\n".join(lines) + "\n", [n for n, _ in ok], [d for _, d in ok]

def pack_sync():
    src, names, _ = pack_sync_source()
    old = open(GEN).read() if os.path.exists(GEN) else ""
    if old != src:
        with open(GEN, "w") as f: f.write(src)
    return {"packs": names, "changed": old != src}

def bundle_key():
    src, names, datas = pack_sync_source()
    deps = ["src/engine", "src/kit", "src/conquer/basemap-theatre.json", rel(PUBLIC)] + [os.path.join("production/packs", n, "components") for n in names]
    for d in datas: deps += d.get("code_deps", [])
    return sha_bytes((sha_tree(deps, (".ts", ".tsx", ".json", ".ttf")) + sha_bytes(src.encode())).encode())

def bundle_dir(key): return os.path.join(CACHE, f"bundle-{key[:12]}")

def bundle(key):
    out = bundle_dir(key)
    if os.path.exists(os.path.join(out, "index.html")): return {"reused": True}
    os.makedirs(CACHE, exist_ok=True)
    tmp = tempfile.mkdtemp(dir=CACHE, prefix="tmp-bundle-")
    r = subprocess.run(NPX + ["bundle", ENTRY, "--public-dir", PUBLIC, "--out-dir", tmp, "--log", "error"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0: raise EngineError("bundle gagal:\n" + (r.stderr or r.stdout)[-3000:])
    if os.path.exists(out): shutil.rmtree(out)
    os.replace(tmp, out)
    return {"reused": False}

def render_scene(key, scene, prof, out, props_dir, concurrency=4):
    os.makedirs(os.path.dirname(out), exist_ok=True); os.makedirs(props_dir, exist_ok=True)
    pp = os.path.join(props_dir, f"{scene['id']}.props.json")
    save_json(pp, {"scene": scene, "width": prof["width"], "height": prof["height"], "fps": prof["fps"]})
    part = out[:-4] + ".part.mp4"
    cmd = NPX + ["render", bundle_dir(key), "EngineScene", part, f"--props={pp}", "--codec=h264", f"--crf={prof['crf']}", f"--pixel-format={prof['pix_fmt']}",
                 f"--x264-preset={prof['preset']}", f"--color-space={prof['color_space']}", f"--concurrency={concurrency}", "--log=error", "--muted"]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0: raise EngineError(f"render scene {scene['id']} gagal:\n" + (r.stderr or r.stdout)[-3000:])
    os.replace(part, out)
    return {"bytes": os.path.getsize(out)}

def concat(parts, out, tl):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    lst = out + ".list.txt"
    with open(lst, "w") as f: f.writelines(f"file '{os.path.abspath(p)}'\n" for p in parts)
    part = out[:-4] + ".part.mp4"
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst]
    narr = [n for n in tl["tracks"]["narration"] if n.get("file")]
    for n in narr: cmd += ["-i", os.path.join(ROOT, n["file"])]
    cmd += ["-map", "0:v", "-c:v", "copy"]
    if narr: cmd += ["-map", "1:a", "-c:a", tl["profile"]["acodec"], "-b:a", tl["profile"]["abitrate"], "-t", str(tl["total_s"])]
    cmd += ["-movflags", "+faststart", part]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0: raise EngineError("concat gagal: " + r.stderr[-2000:])
    os.replace(part, out); os.remove(lst)
    return {"bytes": os.path.getsize(out)}

def still(key, comp, props, frame, out, scale=1.0):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    pp = out + ".props.json"; save_json(pp, props)
    r = subprocess.run(NPX + ["still", bundle_dir(key), comp, out, f"--props={pp}", f"--frame={frame}", f"--scale={scale}", "--log=error"], cwd=ROOT, capture_output=True, text=True)
    os.remove(pp)
    if r.returncode != 0: raise EngineError(f"still {comp} gagal:\n" + (r.stderr or r.stdout)[-3000:])
    return out
