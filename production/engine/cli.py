"""CLI engine produksi dokumenter.
  new <dir> --id --title --packs ww2     buat proyek engine
  validate -p <dir>                       validasi saja (pack, registry, scene, timeline)
  status -p <dir>                         status tugas + rencana cache
  packs                                   daftar pack + kompatibilitas
  assets [--pack ww2] [--sheet out.png]   inspeksi aset; --sheet = render katalog visual
  produce -p <dir>                        jalankan seluruh graf (yang masih segar dilewati)
  resume -p <dir>                         lanjutkan run yang terputus (sama dengan produce + laporan tugas terputus)
  render -p <dir> --scene <id>            render-only satu scene
  preview -p <dir> [--out sheet.png]      still tengah tiap scene -> contact sheet"""
import argparse, json, os, sys, time
from .util import EngineError, rel, load_json
from .packs import list_packs, load_pack
from .registry import Registry
from .project import Project, new_project
from . import render as R

def _p(a): return Project(a.project, final=getattr(a, "final", False))

def cmd_validate(a):
    pr = _p(a)
    print(f"OK  proyek {pr.p['id']}: {len(pr.scenes)} scene, {pr.tl['total_s']} dtk, {pr.tl['total_frames']} frame @ {pr.tl['fps']} fps, profil {pr.tl['profile_id']}")
    print(f"    pack: " + ", ".join(f"{pk.id}@{pk.version}" for pk in pr.packs) + f" | aset terdaftar: {len(pr.reg.assets)} | profil gerak: {len(pr.reg.profiles)}")
    for s in pr.scenes:
        acts = [f"{l['asset_ref']}[{l['motion']['profile']}]" for l in s["layers"] if l["type"] == "actor"]
        print(f"    {s['id']:<10} {s['mode']:<10} {s['duration']:>5} dtk  in={s['transition_in']['type']:<4} aktor={acts or '-'}")

def cmd_status(a):
    pr = _p(a); rn, key = pr.runner(); st = rn.state["tasks"]
    print(f"proyek {pr.p['id']}  bundle {key[:12]}  state {rel(rn.state_p)}")
    for n, mode in rn.plan():
        s = st.get(n, {}); print(f"  {n:<20} {s.get('status', '-'):<8} {('segar (cache)' if mode == 'cache' else 'perlu dijalankan'):<16} {s.get('secs', '')}")

def _run(a, targets=None):
    pr = _p(a); rn, key = pr.runner()
    pend = [n for n, v in rn.state["tasks"].items() if v.get("status") in ("running", "failed")]
    if pend: print("tugas terputus/gagal dari run sebelumnya: " + ", ".join(pend))
    rn.lock()
    try:
        t0 = time.time(); rec = rn.run(targets)
    finally: rn.unlock()
    print(f"selesai {time.time() - t0:.1f} dtk | dikerjakan {len(rec['ran'])}: {', '.join(rec['ran']) or '-'} | dari cache {len(rec['cached'])}")
    if os.path.exists(pr.video) and (not targets or "qa" in targets): print(f"video: {rel(pr.video)}")

def cmd_produce(a): _run(a)
def cmd_resume(a): _run(a)
def cmd_render(a): _run(a, [f"render:{a.scene}"])

def cmd_preview(a):
    from PIL import Image, ImageDraw
    pr = _p(a); rn, key = pr.runner(); rn.lock()
    try: rn.run(["bundle"])
    finally: rn.unlock()
    shots = []
    for s in pr.scenes:
        f = os.path.join(pr.cache, "preview", f"{s['id']}.png")
        R.still(key, "EngineScene", {"scene": s, "width": 1920, "height": 1080, "fps": pr.tl["fps"]}, round(s["duration"] * pr.tl["fps"] / 2), f, scale=0.25)
        shots.append((s, f))
    W, H, cols = 480, 270, 3; rows = (len(shots) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (W + 16) + 16, rows * (H + 50) + 16), "#16130f"); d = ImageDraw.Draw(sheet)
    for i, (s, f) in enumerate(shots):
        x, y = 16 + (i % cols) * (W + 16), 16 + (i // cols) * (H + 50)
        sheet.paste(Image.open(f).convert("RGB").resize((W, H)), (x, y)); d.text((x, y + H + 8), f"{s['id']}  {s['mode']}  {s['duration']}s  (frame tengah)", fill="#f4efe4")
    out = a.out or os.path.join(pr.out, "preview-sheet.png"); os.makedirs(os.path.dirname(out), exist_ok=True); sheet.save(out); print(f"contact sheet: {rel(out)}")

def cmd_packs(a):
    for n, d, probs in list_packs():
        print(f"{'OK ' if not probs else 'TOLAK'} {n:<10} v{d.get('version', '?'):<8} engine [{d.get('engine', {}).get('min')}, {d.get('engine', {}).get('max_exclusive')})  {d.get('name', '')}")
        for p in probs: print(f"      - {p}")

def cmd_assets(a):
    pk = load_pack(a.pack); reg = Registry([pk])
    for ref, x in reg.assets.items():
        print(f"{ref:<18} {x['kind']:<9} {x.get('faction', ''):<8} v{x['version']:<6} lisensi={x['license']['status']:<8} profil={','.join(x['profiles'])}")
    if a.sheet:
        key = R.bundle_key(); R.pack_sync(); R.bundle(key)
        cat = [{"ref": r, "name": x["name"], "faction": x.get("faction", ""), "designation": x.get("designation", ""), "kind": x["kind"], "renderer": x["renderer"],
                "renderer_props": x.get("renderer_props", {}), "profiles": x["profiles"], "components": x["components"],
                "source": f"{x['provenance']['method']} · {x['provenance']['source']}", "license": x["license"]["status"], "version": x["version"], "preview": x.get("preview", {"px": 1, "t": 0, "moving": False})}
               for r, x in reg.assets.items()]
        R.still(key, "EngineCatalog", {"title": f"{pk.d['name']} · v{pk.version}", "assets": cat}, 0, os.path.abspath(a.sheet)); print(f"katalog: {a.sheet}")

def cmd_new(a):
    d = new_project(a.dir, a.id, a.title, a.packs.split(","), a.profile); print(f"proyek dibuat: {rel(d)}")

def main(argv=None):
    ap = argparse.ArgumentParser(prog="engine", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    for n, f in (("validate", cmd_validate), ("status", cmd_status), ("produce", cmd_produce), ("resume", cmd_resume), ("render", cmd_render), ("preview", cmd_preview)):
        p = sp.add_parser(n); p.add_argument("-p", "--project", required=True); p.add_argument("--final", action="store_true"); p.set_defaults(f=f)
        if n == "render": p.add_argument("--scene", required=True)
        if n == "preview": p.add_argument("--out")
    p = sp.add_parser("packs"); p.set_defaults(f=cmd_packs)
    p = sp.add_parser("assets"); p.add_argument("--pack", default="ww2"); p.add_argument("--sheet"); p.set_defaults(f=cmd_assets)
    p = sp.add_parser("new"); p.add_argument("dir"); p.add_argument("--id", required=True); p.add_argument("--title", required=True); p.add_argument("--packs", default="ww2"); p.add_argument("--profile", default="youtube_1080p"); p.set_defaults(f=cmd_new)
    a = ap.parse_args(argv)
    try: a.f(a)
    except EngineError as e: print(f"GAGAL: {e}", file=sys.stderr); sys.exit(2)
