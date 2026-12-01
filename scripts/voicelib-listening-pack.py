"""Pack dengar untuk verifikasi manusia (operator). Dibuat dari anotasi (sumber kebenaran P1), BUKAN dari angka yang diketik manual.
Keluaran (gitignored: voice-library/reference/ berisi materi berhak cipta, hanya untuk analisis internal):
  voice-library/reference/listening-pack-<PRIO>/clips/NN_<id>.mp3, reel.mp3, SHEET.md, RESULTS.csv, + zip.
Pakai: python3 scripts/voicelib-listening-pack.py [P1|P2|P3]"""
import json, glob, subprocess, os, sys, csv, shutil, zipfile
PR = sys.argv[1] if len(sys.argv) > 1 else "P1"
SR = ["wehrmacht", "ostheer", "us", "soviet", "active"]
PFX = {"wehrmacht": "c28e5b45", "ostheer": "94cc69d4", "us": "0dbf8f05", "soviet": "86546caa", "active": "7dd063ad"}
AUD = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
A = "voice-library/metadata/ingestion"; V = "voice-library/reference/transcripts"
OUT = f"voice-library/reference/listening-pack-{PR}"; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(f"{OUT}/clips")
HINT = {"ZERO_DUR": "waktu kata tidak valid (durasi 0): catat ada/tidaknya ucapan dan kira-kira di detik ke berapa DALAM KLIP",
        "COLLAPSED": "beberapa kata punya waktu sama: catat apakah urutan/jumlah kata yang tertulis sesuai",
        "LONG_WORD": "satu kata ditandai sangat panjang: catat di detik berapa ucapan sebenarnya (dalam klip)",
        "LONG_UNIT": "unit sangat panjang: catat bagian mana yang benar-benar ucapan",
        "WORD_OVER_SILENCE": "teks jatuh di atas audio hening: catat apakah ada ucapan sama sekali",
        "PARTIAL_ACOUSTIC_MATCH": "waktu hanya sebagian cocok dengan suara: catat selisih waktunya",
        "SEMANTIC_ODD": "frasa terasa janggal: tulis apa yang Anda dengar, jangan dikoreksi dari teks",
        "GRAMMAR_SUSPECT": "tata bahasa janggal: tulis apa yang Anda dengar",
        "LANG_MINORITY": "bahasa unit beda dari mayoritas file: catat bahasa yang diucapkan",
        "MIXED_LANG_IN_UNIT": "campuran bahasa: catat bahasa tiap bagian",
        "MANUAL_TERM_CHECK": "ada istilah militer/kendaraan: cek ejaan/nama yang diucapkan",
        "RATE_TOO_FAST": "kata terlalu rapat untuk durasinya: catat apakah ada kata yang hilang/dobel",
        "RATE_TOO_SLOW": "kata terlalu renggang untuk durasinya: catat apakah ada jeda/sisipan lain"}
units = []
for s in SR:
    T = {t["id"]: t for t in json.load(open(f"{V}/{s}.json"))}
    for u in json.load(open(f"{A}/{s}-annotations.json"))["units"]:
        if u["priority"] == PR: units.append((s, u, T[u["id"]]))
rows = []; reel_parts = []; t_reel = 0.0; GAP = 1.2; BEEP = 0.25
def mm(t): return f"{int(t // 60)}:{t % 60:05.2f}"
sil = f"{OUT}/_gap.mp3"; beep = f"{OUT}/_beep.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=mono", "-t", str(GAP), "-b:a", "128k", sil], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"sine=f=880:d={BEEP}:r=44100", "-af", "volume=0.25", "-ac", "1", "-b:a", "128k", beep], check=True)
for n, (s, u, t) in enumerate(units, 1):
    src = glob.glob(f"{AUD}{PFX[s]}-*.mp3")[0]
    pad = 1.5 if u["dur"] < 0.3 else 0.75
    a = max(0.0, u["t_start"] - pad); b = u["t_end"] + pad; fn = f"{n:02d}_{u['id']}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", src, "-ac", "1", "-ar", "44100", "-b:a", "128k", f"{OUT}/clips/{fn}"], check=True)
    d = b - a; start_in_clip = u["t_start"] - a
    rows.append(dict(n=n, id=u["id"], src=s, file=f"clips/{fn}", reel=t_reel + BEEP, clip_dur=d, win=f"{a:.2f}-{b:.2f}", unit=f"{u['t_start']:.2f}-{u['t_end']:.2f}", in_clip=f"{start_in_clip:.2f}-{start_in_clip + u['dur']:.2f}",
                     flags=[f for f in u["flags"] if f != "UNVERIFIED_ONLY"], text=t["text"], terms=t["terms"], note=u.get("manual_note")))
    reel_parts += [beep, f"{OUT}/clips/{fn}", sil]; t_reel += BEEP + d + GAP
with open(f"{OUT}/_list.txt", "w") as f:
    for p in reel_parts: f.write(f"file '{os.path.abspath(p)}'\n")
subprocess.run(["ffmpeg", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{OUT}/_list.txt", "-c:a", "libmp3lame", "-b:a", "128k", f"{OUT}/reel.mp3"], check=True)
for p in (sil, beep, f"{OUT}/_list.txt"): os.remove(p)
S = [f"# Pack dengar {PR} ({len(rows)} unit)", "",
 "Materi referensi berhak cipta: hanya untuk didengarkan sendiri, jangan di-upload/commit. Teks di bawah adalah keluaran Scribe apa adanya (belum terverifikasi). Tugas Anda: dengarkan, lalu tulis apa yang Anda DENGAR (jangan menyalin dari teks).", "",
 "## Cara pakai", "",
 "1. **reel.mp3**: semua klip berurutan. Tiap klip didahului bunyi bip pendek, lalu jeda 1,2 dtk setelahnya. Kolom `reel` di tabel = menit:detik awal klip di reel.",
 "2. **clips/**: satu berkas per unit (nama = nomor_id) kalau mau mengulang satu per satu.",
 "3. Tiap klip diberi margin (0,75 dtk sebelum/sesudah; 1,5 dtk untuk unit berdurasi ~0). Kolom `dalam klip` = perkiraan posisi ucapan menurut Scribe di dalam klip; kalau ucapan sebenarnya di tempat lain, catat itu di `catatan_waktu`.",
 "4. Isi `RESULTS.csv` (kolom hasil: **BENAR** teks sesuai ucapan / **SALAH-TULIS** ada kata beda / **TAK-JELAS** tidak bisa dipastikan / **BUKAN-DIALOG** bukan voice line, mis. lagu/promo/efek). Kolom `yang_kudengar` diisi apa adanya, bahasa asli.",
 "5. Jangan memperbaiki teks sumber. Koreksi kita simpan sebagai anotasi terpisah setelah hasilnya masuk.", "",
 "## Daftar", ""]
S += ["| no | id | reel | klip (dtk) | waktu di file asli | dalam klip | flag | petunjuk dengar | teks Scribe (apa adanya) |", "|---|---|---|---|---|---|---|---|---|"]
for r in rows:
    hints = "; ".join(HINT[f] for f in r["flags"] if f in HINT)
    S.append(f"| {r['n']} | {r['id']} | {mm(r['reel'])} | {r['clip_dur']:.1f} | {r['unit']} | {r['in_clip']} | {', '.join(r['flags'])} | {hints} | {r['text'].replace('|', '/')} |")
S += ["", "Istilah militer/kendaraan untuk dicek ejaannya (bukan identitas unit): " + "; ".join(f"{r['id']}: {', '.join(r['terms'])}" for r in rows if r["terms"]), ""]
open(f"{OUT}/SHEET.md", "w").write("\n".join(S) + "\n")
with open(f"{OUT}/RESULTS.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f); w.writerow(["no", "id", "hasil (BENAR/SALAH-TULIS/TAK-JELAS/BUKAN-DIALOG)", "yang_kudengar", "bahasa_diucapkan", "catatan_waktu", "catatan"])
    for r in rows: w.writerow([r["n"], r["id"], "", "", "", "", ""])
zp = f"voice-library/reference/listening-pack-{PR}.zip"
with zipfile.ZipFile(zp, "w", zipfile.ZIP_STORED) as z:
    for root, _, fs in os.walk(OUT):
        for fn in fs: z.write(os.path.join(root, fn), os.path.relpath(os.path.join(root, fn), os.path.dirname(OUT)))
tot = sum(r["clip_dur"] for r in rows)
print(f"{PR}: {len(rows)} klip, total klip {tot:.0f} dtk, reel {t_reel:.0f} dtk, zip {os.path.getsize(zp)/1e6:.1f} MB")
