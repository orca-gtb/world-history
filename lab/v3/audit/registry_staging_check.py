# lab/v3 — cek entri registry staging Varian A TANPA menulis ke production/.
# Jalankan dari root repo:  python3 -I lab/v3/audit/registry_staging_check.py
# 1) skema wajib engine (production/engine/registry.py) diuji di memori bersama aset ww2 lama;
# 2) kolom tata kelola: need, evidence, confidence, limitations, kpi tidak kosong;
# 3) glif: size_px.min >= 48; tidak ada entri 32 px; status 'staged'; lisensi 'owned'.
import json, sys, hashlib
sys.path.insert(0, "production")
from engine.registry import Registry, ASSET_REQUIRED
st = json.load(open("lab/v3/registry/variant_a.staging.json"))
prod_path = "production/packs/ww2/assets.json"; before = hashlib.sha256(open(prod_path, "rb").read()).hexdigest()
prod = json.load(open(prod_path))["assets"]
class P:  # pack tiruan di memori: aset lama + staging
    id = "ww2"
    def profiles(self): return {}
    def assets(self): return prod + st["assets"]
reg = Registry([P()]); probs = [p for p in reg.problems]
for a in st["assets"]:
    for k in ("need", "evidence", "confidence", "limitations", "kpi"):
        if not a.get(k): probs.append(f"{a['id']}: kolom '{k}' kosong")
    if a["kind"] == "glyph" and a.get("size_px", {}).get("min", 0) < 48: probs.append(f"{a['id']}: size_px.min < 48")
    if "32" in a["id"]: probs.append(f"{a['id']}: entri 32 px tidak boleh ada")
    if a.get("status") != "staged": probs.append(f"{a['id']}: status harus 'staged'")
    if a["license"]["status"] != "owned": probs.append(f"{a['id']}: lisensi bukan 'owned'")
ids = [a["id"] for a in prod]; clash = [a["id"] for a in st["assets"] if a["id"] in ids]
if clash: probs.append(f"id bentrok dengan aset lama: {clash}")
after = hashlib.sha256(open(prod_path, "rb").read()).hexdigest()
print("aset lama:", len(prod), "| staging:", [a["id"] for a in st["assets"]])
print("assets.json produksi tidak disentuh:", before == after, before[:16])
print("masalah:", probs or "tidak ada")
sys.exit(1 if probs else 0)
