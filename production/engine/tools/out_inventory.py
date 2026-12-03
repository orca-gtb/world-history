"""Inventaris read-only folder out/ (keputusan D9): path, ukuran, SHA-256, jenis, klasifikasi.
Tidak menghapus/memindah apa pun. Klasifikasi dari nama berkas = PERKIRAAN, wajib dicek Nanda.
Pakai: python3 production/engine/tools/out_inventory.py [out] [laporan.json] [laporan.md]"""
import hashlib, json, os, re, sys, time
root = sys.argv[1] if len(sys.argv) > 1 else "out"
oj = sys.argv[2] if len(sys.argv) > 2 else "production/docs/out-inventory.json"
om = sys.argv[3] if len(sys.argv) > 3 else "production/docs/OUT_INVENTORY.md"
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
def klass(rel):
    n = rel.lower()
    if re.search(r"(share|final)", n) and n.endswith(".mp4"): return "kandidat-final"
    if "preview" in n: return "preview"
    if re.search(r"(test|proto|tmp|check|crops|fg-with|glb_)", n): return "uji/prototipe"
    if re.search(r"\.(wav|mp3|m4a)$", n): return "audio-antara"
    if re.search(r"\.(png|jpg|jpeg)$", n): return "gambar-cek"
    if re.search(r"-v\d+", n): return "versi-render"
    if n.endswith(".log") or n.endswith(".json") or n.endswith(".md"): return "log/metadata"
    return "lain"
rows = []; t0 = time.time()
for d, _, fs in os.walk(root):
    for f in sorted(fs):
        p = os.path.join(d, f); rel = os.path.relpath(p, root); st = os.stat(p)
        rows.append({"path": rel, "bytes": st.st_size, "sha256": sha(p), "mtime": time.strftime("%Y-%m-%d %H:%M", time.gmtime(st.st_mtime)), "class": klass(rel), "class_basis": "nama berkas (perkiraan)"})
rows.sort(key=lambda r: -r["bytes"])
tot = sum(r["bytes"] for r in rows)
json.dump({"root": root, "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "files": len(rows), "bytes": tot, "seconds": round(time.time() - t0, 1), "items": rows}, open(oj, "w"), indent=1)
by = {}
for r in rows: by.setdefault(r["class"], [0, 0]); by[r["class"]][0] += 1; by[r["class"]][1] += r["bytes"]
L = [f"# Inventaris `out/` (D9, read-only)", "", f"Dibuat {time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}. {len(rows)} berkas, {tot/1e9:.2f} GB. Tidak ada berkas yang dihapus atau dipindah.",
     "Klasifikasi dari pola nama berkas = **perkiraan**. Keputusan hapus/pindah tetap di Nanda. Daftar lengkap + SHA-256: `production/docs/out-inventory.json`.", "",
     "## Ringkasan per kelas", "| Kelas | Berkas | GB |", "|---|---|---|"]
L += [f"| {k} | {v[0]} | {v[1]/1e9:.2f} |" for k, v in sorted(by.items(), key=lambda x: -x[1][1])]
L += ["", "## 40 berkas terbesar", "| Berkas | MB | Kelas | SHA-256 (16 awal) |", "|---|---|---|---|"]
L += [f"| `{r['path']}` | {r['bytes']/1e6:.0f} | {r['class']} | `{r['sha256'][:16]}` |" for r in rows[:40]]
open(om, "w").write("\n".join(L) + "\n"); print(len(rows), "berkas", round(tot / 1e9, 2), "GB", round(time.time() - t0), "dtk")
