"""PHASE 2.5 Scope A - paket dengar 14 sampel andal (REFERENCE-V1, keandalan TINGGI/SEDANG). Data Phase 1B/2 hanya dibaca.
Klip = segmen target katalog (AUDIO-MEASURED) +/- 0,15 dtk, TANPA konteks tetangga (agar penilaian timbre tidak tercampur suara lain). Konteks ada di klip reel Phase 1B (lokal).
Urutan diacak (seed tetap) supaya operator tidak menilai per kelompok; operator memakai nomor urut, bukan HR ID. Angka ukur TIDAK ditampilkan di lembar dengar (cegah priming).
Lokal (gitignored): voice-library/reference/phase2_5/scopeA/  ·  Commit: voice-library/phase2_5/{PHASE2_5_REVIEW_PACK.md, PHASE2_5_REVIEW_TEMPLATE.csv}, metadata/phase2_5/..."""
import csv, json, glob, subprocess, os, random, shutil, zipfile, numpy as np
P2 = "voice-library/phase2/VOICE_SAMPLE_INDEX.csv"; OUTC = "voice-library/phase2_5"; LOC = "voice-library/reference/phase2_5/scopeA"
shutil.rmtree(LOC, ignore_errors=True); os.makedirs(f"{LOC}/clips"); os.makedirs(OUTC, exist_ok=True); os.makedirs("voice-library/metadata/phase2_5/human-review", exist_ok=True)
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"; MP3 = {"Wehrmacht": "c28e5b45", "Ostheer": "94cc69d4", "US": "0dbf8f05", "Soviet": "86546caa", "Active Skill": "7dd063ad"}
rows = list(csv.reader(open(P2, encoding="utf-8-sig"))); h = rows[0]; R = [dict(zip(h, r)) for r in rows[2:]]
A = [r for r in R if r["library_status"] == "REFERENCE-V1" and r["measurement_reliability"] in ("TINGGI", "SEDANG")]
assert len(A) == 14, len(A)
random.Random(20261203).shuffle(A)
SR = 44100; PAD = 0.15
def pcm(path, a, b): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, a):.3f}", "-to", f"{b:.3f}", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
tone = (0.25 * np.sin(2 * np.pi * 1000 * np.arange(int(0.15 * SR)) / SR)).astype(np.float32); z = lambda s: np.zeros(int(s * SR), np.float32)
parts = []; n = 0; mani = []
for i, r in enumerate(A, 1):
    src = glob.glob(f"{U}{MP3[r['source_group']]}-*.mp3")[0]; a, b = float(r["t_start"]) - PAD, float(r["t_end"]) + PAD
    x = pcm(src, a, b); fn = f"A{i:02d}.mp3"
    x.tofile(f"{LOC}/_t.f32"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", f"{LOC}/_t.f32", "-b:a", "128k", f"{LOC}/clips/{fn}"], check=True)
    start1 = (n + len(tone) + len(z(0.6))) / SR; seq = [tone, z(0.6), x, z(1.2), x, z(2.0)]; n += sum(len(s) for s in seq); parts += seq
    mani.append(dict(no=i, hr=r["hr_item"], visual_id=r["visual_id"], group=r["source_group"], file=fn, src_audio=r["source_audio_file"], src_window=[round(a, 2), round(b, 2)], target_segment=r["target_segment"],
                     function=r["communication_function"], reliability=r["measurement_reliability"], reel_clip=r["reel_clip"], reel_t=round(start1, 2), dur=round(len(x) / SR, 2)))
os.remove(f"{LOC}/_t.f32"); np.concatenate(parts).tofile(f"{LOC}/_r.f32")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", f"{LOC}/_r.f32", "-b:a", "128k", f"{LOC}/SCOPE_A_REEL.mp3"], check=True); os.remove(f"{LOC}/_r.f32")
json.dump(dict(seed=20261203, pad_s=PAD, reel_duration=n / SR, rows=mani), open(f"{LOC}/manifest.json", "w"), indent=1)
mm = lambda t: f"{int(t // 60)}:{t % 60:05.2f}"
FIELDS = ["no", "hr_id", "source_group", "timbre_bebas", "accent_kesan", "articulation", "energy_1_5", "delivery", "speaker_count", "character_impression", "faction_impression_opsional", "catatan", "reviewer", "tanggal"]
for path, full in ((f"{OUTC}/PHASE2_5_REVIEW_TEMPLATE.csv", True),):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(["no", "hr_id", "source_group", "HUMAN-VERIFIED: timbre_bebas", "HUMAN-VERIFIED: accent_kesan", "HUMAN-VERIFIED: articulation", "HUMAN-VERIFIED: energy_1_5",
                                      "HUMAN-VERIFIED: delivery", "HUMAN-VERIFIED: speaker_count", "HUMAN-VERIFIED: character_impression", "HUMAN-VERIFIED: faction_impression_opsional", "HUMAN-VERIFIED: catatan", "reviewer", "tanggal"])
        for m in mani: w.writerow([m["no"], m["hr"], m["group"]] + [""] * 11)
S = ["# PHASE 2.5 · Review Pack Scope A: 14 sampel andal", "",
     "Human Perceptual Voice Profiling · World History Voice Reference Library · referensi internal, bukan bahan tiruan. Sampel game hanya untuk didengar; **jangan** diunggah ke alat suara mana pun.", "",
     "Label bukti: yang kamu isi di sini menjadi **HUMAN-VERIFIED** hanya setelah kamu memberikannya. Kolom ukuran sinyal (AUDIO-MEASURED) sengaja **tidak ditampilkan** di lembar ini supaya tidak memengaruhi penilaianmu.", "",
     "## Cara dengar", "",
     f"1. Putar `SCOPE_A_REEL.mp3` ({mm(n / SR)}) atau klip satuan `A01.mp3`–`A14.mp3`. Di reel, tiap sampel didahului satu bip, **diputar dua kali** (jeda 1,2 dtk), lalu hening 2 dtk. Waktu mulai ada di tabel.",
     "2. Pakai **nomor urut** (A01–A14). Tidak perlu mengingat HR ID. Urutan diacak (seed tetap) supaya tidak berkelompok per sumber.",
     "3. Klip berisi segmen target saja (± 0,15 dtk), tanpa suara tetangga. Jika kamu mendengar lebih dari satu suara di dalam klip, itu informasi penting: catat di *speaker_count*.",
     "4. Isi `PHASE2_5_REVIEW_TEMPLATE.csv` (satu baris per sampel). **Boleh dikosongkan atau ditulis TIDAK-YAKIN** untuk kolom apa pun; kolom kosong tidak dianggap jawaban.",
     "5. Simpan hasil sebagai berkas baru (mis. `scopeA-results-YYYY-MM-DD.csv`); jangan menimpa template.", "",
     "## Kolom isian (semua opsional)", "",
     "| kolom | isi |", "|---|---|",
     "| timbre_bebas | deskripsi bebas tekstur suara (mis. serak, bersih, tipis, berat, nasal, kering, …) |",
     "| accent_kesan | kesan aksen yang terdengar, atau TIDAK-DIKETAHUI. Hanya yang benar-benar terdengar; tidak perlu menebak asal pembicara |",
     "| articulation | jelas / kurang jelas / tajam / santai / lain-lain |",
     "| energy_1_5 | 1 = sangat tenang … 5 = sangat bertenaga/berteriak |",
     "| delivery | command / acknowledgment / report / shout / deskripsi bebas |",
     "| speaker_count | 1 / >1 / TIDAK-YAKIN |",
     "| character_impression | kesan karakter vokal, bebas |",
     "| faction_impression_opsional | jika kamu mengenali faksi dari suaranya, tulis; jika tidak, kosongkan. Tidak diisi dari nama video |", "",
     "## Daftar dengar", "",
     "| no | HR ID | kelompok sumber (VISUAL, asal video) | file klip | audio sumber | fungsi komunikasi (INFERENCE dari caption) | keandalan ukur (AUDIO-MEASURED/INFERENCE) | reel (menit) |", "|---|---|---|---|---|---|---|---|"]
S += [f"| A{m['no']:02d} | {m['hr']} | {m['group']} | `{m['file']}` | `{m['src_audio']}` | {m['function']} | {m['reliability']} | {mm(m['reel_t'])} |" for m in mani]
S += ["", "Kolom \"audio sumber\" = MP3 kompilasi tempat segmen diambil; \"file klip\" = yang diputar operator. Konteks tambahan (jika diperlukan) ada di klip reel Phase 1B pada indeks library (`reel_clip`).", "",
      "## Catatan provenance", "",
      "- Segmen target dan batas waktu: `voice-library/phase2/VOICE_SAMPLE_INDEX.csv` (kolom target_segment, t_start, t_end). Manifest klip lokal: `voice-library/reference/phase2_5/scopeA/manifest.json`.",
      "- Pemilihan 14 sampel tidak diubah dari library v1: REFERENCE-V1 dengan keandalan TINGGI atau SEDANG; HR-034 (tercampur) tidak termasuk.",
      "- Setelah hasil masuk, HUMAN-VERIFIED disimpan di `voice-library/metadata/phase2_5/human-review/`; library v1 tidak ditimpa."]
open(f"{OUTC}/PHASE2_5_REVIEW_PACK.md", "w").write("\n".join(S) + "\n")
open("voice-library/metadata/phase2_5/human-review/README.md", "w").write("\n".join([
    "# Hasil Human Perceptual Voice Profiling (Phase 2.5)", "", "Folder ini hanya untuk hasil dengar manusia (HUMAN-VERIFIED). Library v1, data Phase 1B, dan Phase 2 tidak ditimpa.", "",
    "- Nama berkas: `scopeA-results-YYYY-MM-DD.csv`, `scopeB-batch<N>-results-YYYY-MM-DD.csv`. Revisi = berkas baru.",
    "- Kolom kunci (no, hr_id) disalin dari template; jangan diubah.", "- Kolom kosong = tidak dinilai; TIDAK-YAKIN = dinilai tetapi tidak pasti.",
    "- Teks bebas deskripsi suara aman di-commit; jangan menulis kutipan dialog game di kolom catatan.", ""]) + "\n")
zp = "voice-library/reference/phase2_5/scopeA.zip"
with zipfile.ZipFile(zp, "w") as zf:
    for root, _, fs in os.walk(LOC):
        for fn in fs: zf.write(os.path.join(root, fn), os.path.relpath(os.path.join(root, fn), os.path.dirname(LOC)))
print(f"{len(mani)} klip, reel {mm(n / SR)}, zip {os.path.getsize(zp) / 1e6:.1f} MB"); print([(m['no'], m['hr']) for m in mani])
