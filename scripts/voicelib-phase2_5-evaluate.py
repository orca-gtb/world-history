"""PHASE 2.5 Scope C - evaluator arketipe. Dijalankan SETELAH operator mengisi hasil dengar (HUMAN-VERIFIED). Tidak ada data hasil yang dibuat di sini.
Pakai: python3 scripts/voicelib-phase2_5-evaluate.py <scopeA-results.csv> [scopeB-batch*-results.csv ...]   -> voice-library/phase2_5/ARCHETYPE_EVALUATION_<tanggal>.md
Aturan keputusan ditetapkan di PHASE2_5_REPORT.md sebelum hasil ada (pre-registered). Hasil = DUKUNG / KOREKSI / TOLAK / BELUM-CUKUP; BUKAN penetapan standar final."""
import csv, json, sys, statistics, datetime, collections, re
MAN = {r["hr"]: r["no"] for r in json.load(open("voice-library/reference/phase2_5/scopeA/manifest.json"))["rows"]}
IDX = {r["hr_item"]: r for r in (dict(zip(*[list(csv.reader(open("voice-library/phase2/VOICE_SAMPLE_INDEX.csv", encoding="utf-8-sig")))[0]] + [r])) for r in list(csv.reader(open("voice-library/phase2/VOICE_SAMPLE_INDEX.csv", encoding="utf-8-sig")))[2:])}
GROUP = {"Perintah / seruan tempur": ["HR-020", "HR-009", "HR-033", "HR-021"], "Konfirmasi / siap": ["HR-027", "HR-022", "HR-032", "HR-017"], "Laporan pengamatan / sasaran": ["HR-001"]}
def val(row, k):
    v = (row.get("HUMAN-VERIFIED: " + k) or "").strip(); return None if v == "" or v.upper() in ("TIDAK-YAKIN", "TIDAK-DIKETAHUI") else v
def energy(row):
    v = val(row, "energy_1_5")
    try: return int(float(v)) if v else None
    except ValueError: return None
def deliv(row):
    v = (val(row, "delivery") or "").lower()
    if re.search(r"shout|teriak|seru|command|perintah|order", v): return "keras/perintah"
    if re.search(r"ack|konfirm|siap|ready|calm|tenang|report|lapor", v): return "konfirmasi/laporan"
    return "lain" if v else None
rows = {}
for f in sys.argv[1:]:
    for r in csv.DictReader(open(f, encoding="utf-8-sig")): rows[r.get("hr_id") or r.get("candidate_id")] = r
out = ["# Evaluasi arketipe (Scope C)", "", f"Dibuat {datetime.date.today()} dari: " + ", ".join(sys.argv[1:]), "",
       "Aturan keputusan ditetapkan sebelum hasil ada (lihat PHASE2_5_REPORT.md §4). n kecil: hasil = **indikasi**, bukan standar final.", ""]
def stats(g):
    E = [energy(rows[h]) for h in GROUP[g] if h in rows and energy(rows[h]) is not None]; D = [deliv(rows[h]) for h in GROUP[g] if h in rows and deliv(rows[h])]
    return E, D
res = {}
for g in GROUP:
    E, D = stats(g); res[g] = (E, D); out += [f"## {g}", "", f"- sampel dinilai (energy): {len(E)} dari {len(GROUP[g])}; energy = {E}; median = {statistics.median(E) if E else 'n/a'}", f"- delivery terkelompok: {dict(collections.Counter(D))}", ""]
Ec, Dc = res["Perintah / seruan tempur"]; Ek, Dk = res["Konfirmasi / siap"]; El, Dl = res["Laporan pengamatan / sasaran"]
def verdict():
    v = {}
    if len(Ec) >= 3 and len(Ek) >= 3:
        diff = statistics.median(Ec) - statistics.median(Ek); kc = sum(d == "keras/perintah" for d in Dc); kk = sum(d == "konfirmasi/laporan" for d in Dk)
        if diff >= 1 and kc >= 3 and kk >= 3: v["H1+H2 (perintah lebih bertenaga dari konfirmasi; label delivery sesuai)"] = "DUKUNG (indikasi)"
        elif diff <= 0: v["H1+H2 (perintah lebih bertenaga dari konfirmasi; label delivery sesuai)"] = "TOLAK (energi perintah tidak lebih tinggi)"
        else: v["H1+H2 (perintah lebih bertenaga dari konfirmasi; label delivery sesuai)"] = f"KOREKSI (selisih median {diff:+.1f}; delivery sesuai {kc}/{len(Dc)} dan {kk}/{len(Dk)}; sempitkan atau ubah rumusan)"
    else: v["H1+H2"] = "BELUM-CUKUP (butuh ≥ 3 sampel dinilai energinya di tiap kelompok)"
    nl = len(El) + sum(1 for h in rows if h.startswith(("ostheer-vS11", "soviet-vS17")) and energy(rows[h]) is not None)
    v["H3 (laporan pengamatan jelas dan informatif, tanpa dramatisasi)"] = "BELUM-CUKUP (butuh ≥ 3 sampel laporan dinilai; Scope A hanya 1, tambah B1-ostheer-vS11 dan B4-soviet-vS17)" if nl < 3 else "evaluasi deskriptif manual (n kecil)"
    return v
V = verdict(); out += ["## Keputusan terhadap hipotesis", "", "| hipotesis | hasil |", "|---|---|"] + [f"| {k} | {x} |" for k, x in V.items()] + [""]
# korelasi proksi ukur vs energi dinilai (apakah F0 relatif menandai 'keras')
pairs = [(float(IDX[h]["f0_med_hz"]), energy(r)) for h, r in rows.items() if h in IDX and energy(r) is not None and IDX[h]["f0_med_hz"]]
if len(pairs) >= 6:
    from scipy.stats import spearmanr
    rho, p = spearmanr([a for a, _ in pairs], [b for _, b in pairs]); out += [f"## Proksi ukur vs penilaian manusia", "", f"F0 median (AUDIO-MEASURED) vs energy dinilai (HUMAN-VERIFIED): Spearman ρ = {rho:+.2f}, p = {p:.2f}, n = {len(pairs)}. Jika ρ rendah, F0 **bukan** penanda energi yang andal untuk library ini.", ""]
else: out += ["## Proksi ukur vs penilaian manusia", "", f"Belum cukup pasangan (n = {len(pairs)}; butuh ≥ 6).", ""]
out += ["## Catatan", "", "- Hanya kolom yang diisi operator yang dipakai; kosong/TIDAK-YAKIN diabaikan, bukan dianggap jawaban.", "- Arketipe tidak ditetapkan sebagai standar final oleh skrip ini; keputusan ada pada Angie/Nanda."]
open(f"voice-library/phase2_5/ARCHETYPE_EVALUATION_{datetime.date.today()}.md", "w").write("\n".join(out) + "\n"); print("\n".join(out))
