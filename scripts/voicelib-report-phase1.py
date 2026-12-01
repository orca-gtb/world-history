"""PHASE 1 - laporan dari hasil voicelib-ingest-scribe2.py. Membuat:
 commit : qc/PHASE1-INGESTION-REPORT.md, qc/PHASE1-TIMESTAMP-ISSUES.md, qc/PHASE1-VERIFICATION-QUEUE.md (tanpa kutipan dialog), qc/WEHRMACHT-vs-OSTHEER-v2-transcript.md
 lokal  : reference/transcripts/PHASE1-CATALOG-verbatim.md (gitignored, dikirim ke operator)"""
import json, re, collections, random
import numpy as np
from scipy.stats import mannwhitneyu
R = "voice-library"; A = f"{R}/metadata/ingestion"; Q = f"{R}/qc"; V = f"{R}/reference/transcripts"
SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
S = json.load(open(f"{A}/summary.json")); ANN = {s: json.load(open(f"{A}/{s}-annotations.json")) for s in SRCS}
TXT = {s: {t["id"]: t for t in json.load(open(f"{V}/{s}.json"))} for s in SRCS}
TH = ANN["wehrmacht"]["thresholds"]; RULE = ANN["wehrmacht"]["p1_rule"]
TSF = {"ZERO_DUR", "COLLAPSED", "LONG_WORD", "LONG_UNIT", "WORD_OVER_SILENCE", "NO_ACOUSTIC_MATCH", "PARTIAL_ACOUSTIC_MATCH", "EVENT_LONG", "EVENT_OVER_SILENCE", "RATE_TOO_FAST", "RATE_TOO_SLOW"}
def tbl(h, rows): return "\n".join(["| " + " | ".join(h) + " |", "|" + "---|" * len(h)] + ["| " + " | ".join(str(c) for c in r) + " |" for r in rows])
def tm(u): return f"{u['t_start']:.2f}-{u['t_end']:.2f}"
# SUMBER KEBENARAN P1 = field `priority` pada metadata/ingestion/<src>-annotations.json (dihasilkan voicelib-ingest-scribe2.py). Semua keluaran di bawah diturunkan dari sini.
P1 = {s: [u["id"] for u in ANN[s]["units"] if u["priority"] == "P1"] for s in SRCS}; P1ALL = [i for s in SRCS for i in P1[s]]
P1TBL = tbl(["sumber", "jumlah P1", "ID unit P1"], [[s, len(P1[s]), ", ".join(P1[s])] for s in SRCS] + [["**total**", len(P1ALL), ""]])
P1BLK = "\n".join([f"- {s} ({len(P1[s])}): " + ", ".join(P1[s]) for s in SRCS] + [f"- **total: {len(P1ALL)}**"])

# ---------- laporan ingestion ----------
L = ["# PHASE 1: Laporan Ingestion Transkrip (Scribe)", "",
 "Status: **ingestion + validasi selesai untuk 5 sumber**. Belum ada status CONFIRMED (butuh verifikasi manusia atas audio). Transkrip Scribe adalah bukti awal, bukan ground truth. Teks asli tidak diubah; anotasi terpisah. Dokumen ini tidak memuat kutipan dialog.", "",
 "## 1. Integritas berkas", "", "Salinan mentah identik dengan upload (md5 di `metadata/ingestion/raw-integrity.json`). Format: `language_code` null, `segments[].{start_time,end_time,speaker,text,words[]}`, token spasi dipisah, audio event berkurung. Tidak ada `type`/`logprob`, jadi tidak ada skor keyakinan per kata.", ""]
rows = []
for s in SRCS:
    m = S[s]; rows.append([s, m["audio_dur_s"], m["last_word_end"], m["scribe_segments"], m["n_words"], m["n_event_tokens"], m["n_speaker_labels"], len(m["struct_issues"]), "ya" if m["last_end_over_audio"] else "tidak"])
L += [tbl(["sumber", "durasi audio (dtk)", "akhir kata terakhir", "segmen Scribe", "kata", "token event", "label speaker (teknis)", "masalah struktur", "melewati durasi audio"], rows), "",
 "Validasi struktur: segmen monoton, tidak ada durasi negatif, semua kata di dalam batas segmennya (toleransi 0,05 dtk), tidak ada token kurung terbelah. Hasil: 0 masalah struktur pada kelima berkas. Label speaker dipakai sebagai label teknis saja; jumlahnya (2 sampai 19) tidak boleh dibaca sebagai jumlah penutur, unit, atau identitas.", "",
 "## 2. Komposisi per sumber (unit = kalimat/kelompok kata atau satu event)", ""]
cl = ["DIALOG", "PROMO", "LYRICS_LIKELY", "MUSIC", "SFX", "NOISE", "VOCAL_NONSPEECH", "SPEECH_UNTRANSCRIBED", "EVENT_OTHER"]
L += [tbl(["sumber", "unit"] + cl + ["waktu dialog (dtk)"], [[s, S[s]["n_units"]] + [S[s]["by_cls"].get(c, 0) for c in cl] + [S[s]["dialog_time_s"]] for s in SRCS]), "",
 "## 3. Status dan prioritas verifikasi", "",
 tbl(["sumber", "CONFIRMED", "NEEDS REVIEW", "UNKNOWN", "P1", "P2", "P3 (sampel acak 15%)"], [[s, 0, S[s]["by_status"].get("NEEDS REVIEW", 0), S[s]["by_status"].get("UNKNOWN", 0), S[s]["by_priority"].get("P1", 0), S[s]["by_priority"].get("P2", 0), S[s]["by_priority"].get("P3", 0)] for s in SRCS]), "",
 f"- P1 = unit dialog dengan minimal satu flag berikut (aturan tunggal `p1_rule`, disimpan di tiap anotasi): {', '.join(RULE)}. P2: hanya UNVERIFIED atau istilah militer/kendaraan untuk dicek. P3: sampel acak dari unit tanpa flag (kontrol kualitas).",
 "- UNKNOWN = bukan dialog (musik, SFX, noise, vokal non-ucapan, ucapan tak tertranskripsi, promosi YouTube, kandidat lirik) atau tak dapat dinilai.", "",
 "## 3b. Daftar ID P1 (sumber kebenaran: anotasi)", "", P1TBL, "", "Daftar ini identik dengan baris P1 di `PHASE1-VERIFICATION-QUEUE.md` dan katalog verbatim lokal; kesamaannya dicek otomatis (lihat `PHASE1-P1-RECONCILIATION.md`).", "",
 "## 4. Flag per sumber", ""]
fl = sorted({f for s in SRCS for f in S[s]["flag_counts"]})
L += [tbl(["flag"] + SRCS, [[f] + [S[s]["flag_counts"].get(f, 0) for s in SRCS] for f in fl]), "",
 "Definisi (heuristik, ambang di `thresholds` pada tiap `*-annotations.json`): ZERO_DUR = ada kata berdurasi 0; COLLAPSED = ≥3 kata berstart sama; LONG_WORD = satu kata > 3 dtk; LONG_UNIT = unit > 12 dtk; WORD_OVER_SILENCE = >50% durasi kata jatuh pada audio < -55 dBFS; EVENT_LONG = event SFX/noise/vokal > 4 dtk atau musik > 20 dtk; EVENT_OVER_SILENCE = <30% bingkai event di atas -55 dBFS; NO/PARTIAL_ACOUSTIC_MATCH = unit tidak/sebagian tumpang tindih dengan 219 segmen akustik (toleransi 0,25 dtk); RATE_TOO_FAST/SLOW = karakter per detik > 25 atau < 3; MIXED_LANG_IN_UNIT dan LANG_MINORITY = heuristik stopword (bukan deteksi bahasa sungguhan); SPLIT_START/END = kalimat tampak terpotong di batas event/segmen/jeda; POST_MUSIC_CONTEXT = unit dalam 8 dtk setelah event musik (konteks, bukan vonis); MANUAL_TERM_CHECK = mengandung istilah militer/kendaraan; SEMANTIC_ODD, GRAMMAR_SUSPECT, LYRICS_LIKELY, SPLIT_PAIR = anotasi manual terpisah (`*-manual-annotations.json`), tanpa koreksi teks.", "",
 "## 5. Bahasa dominan unit dialog (heuristik)", "", tbl(["sumber", "sebaran"], [[s, S[s]["lang_dialog"]] for s in SRCS]), "",
 "Catatan: file US memuat unit berbahasa Jerman (termasuk satu baris yang juga muncul di file Ostheer) dan file Wehrmacht/Soviet/US masing-masing berisi satu ajakan like/subscribe. Itu artefak sumber video kompilasi, bukan voice line pasukan.", "",
 "## 6. Segmen akustik tanpa transkrip", ""]
L += [tbl(["sumber", "jumlah", "id (durasi dtk)"], [[s, len(S[s]["untranscribed_acoustic"]), ", ".join(f"{u['id']} ({u['dur']})" for u in S[s]["untranscribed_acoustic"]) or "-"] for s in SRCS]), "",
 "## 7. Istilah militer/kendaraan untuk cek manual (jumlah unit per kategori)", "", tbl(["sumber"] + ["VEHICLE", "WEAPON", "UNIT_TYPE", "RANK"], [[s] + [S[s]["term_cat_counts"].get(c, 0) for c in ["VEHICLE", "WEAPON", "UNIT_TYPE", "RANK"]] for s in SRCS]),
 "", "Daftar istilah per unit ada di katalog verbatim lokal (tidak di-commit). Nama kendaraan yang tertranskripsi (mis. nama tank) tidak boleh dipakai sebagai identitas unit sebelum diverifikasi ke audio dan sumber lain.", "",
 "## 8. Batas klaim", "", "- Timestamp cocok dengan audio tidak berarti teks benar. Pencocokan 219 segmen hanya mengecek ada/tidaknya suara pada waktu itu.",
 "- Tidak ada teks yang dikoreksi; frasa janggal ditandai, bukan diperbaiki. Tidak ada dialog yang dikarang.",
 "- Speaker ID bukan identitas, pangkat, atau jenis unit.",
 "- Pipeline identik untuk kelima sumber; US, Soviet, dan Active sudah ikut diproses dengan metode yang sama.", "",
 "## 9. Berikutnya (menunggu tinjauan)", "Verifikasi manusia atas antrean P1, lalu P2/P3 (lihat `PHASE1-VERIFICATION-QUEUE.md`). Voice Identity Bible final dan produksi ElevenLabs belum dimulai."]
open(f"{Q}/PHASE1-INGESTION-REPORT.md", "w").write("\n".join(L) + "\n")

# ---------- masalah timestamp ----------
rows = []
for s in SRCS:
    for u in ANN[s]["units"]:
        f = [x for x in u["flags"] if x in TSF]
        if f: rows.append([s, u["id"], u["cls"], tm(u), u["dur"], u["act_frac"], u["ac_overlap"], ", ".join(f)])
T = ["# PHASE 1: Daftar Timestamp Bermasalah", "", f"{len(rows)} unit. Tanpa kutipan dialog. `act_frac` = porsi bingkai 10 ms di atas -55 dBFS; `ac_overlap` = porsi unit yang tumpang tindih dengan segmen akustik. Event musik/SFX panjang yang melintasi keheningan adalah pola umum Scribe (label event membentang), jadi EVENT_* adalah petunjuk, bukan kesalahan pasti.", "",
 tbl(["sumber", "id", "kelas", "waktu (dtk)", "durasi", "act_frac", "ac_overlap", "flag"], rows), ""]
open(f"{Q}/PHASE1-TIMESTAMP-ISSUES.md", "w").write("\n".join(T) + "\n")

# ---------- antrean verifikasi (commit, tanpa teks) + katalog verbatim lokal ----------
rows = []; Vb = ["# PHASE 1: Katalog dialog sementara + antrean verifikasi (VERBATIM, LOKAL, JANGAN DI-COMMIT)", "",
 "Daftar ID P1 (sumber kebenaran: anotasi):", "", P1BLK, "", "Materi referensi berhak cipta: hanya untuk analisis internal. Status CONFIRMED hanya setelah manusia mendengar audio dan mencocokkan teks. Kolom `istilah` = istilah militer/kendaraan untuk dicek, bukan identitas unit.", ""]
for s in SRCS:
    Vb += [f"## {s} ({S[s]['title']})", "", "| id | waktu | spk(teknis) | kelas | status | prio | flag | istilah | teks (Scribe, apa adanya) |", "|---|---|---|---|---|---|---|---|---|"]
    for u in ANN[s]["units"]:
        t = TXT[s][u["id"]]; fl = ", ".join(x for x in u["flags"] if x not in ("UNVERIFIED_ONLY",))
        Vb.append(f"| {u['id']} | {tm(u)} | {u['spk']} | {u['cls']} | {u['status']} | {u['priority']} | {fl} | {', '.join(t['terms'])} | {t['text'].replace('|', '/')} |")
        if u["priority"] in ("P1", "P2", "P3"): rows.append([u["priority"], s, u["id"], tm(u), u["cls"], ", ".join(x for x in u["flags"] if x != "UNVERIFIED_ONLY") or "UNVERIFIED", u["manual_note"] or ""])
    Vb.append("")
rows.sort(key=lambda r: (r[0], r[1], r[2]))
Qm = ["# PHASE 1: Antrean Verifikasi Manusia", "", f"Total {len(rows)} unit dialog. Cara kerja per unit: putar audio pada rentang waktu (beri margin ±0,5 dtk), bandingkan dengan teks di katalog verbatim lokal, isi kolom hasil di salinan Anda (BENAR / SALAH-TULIS / TAK-JELAS / BUKAN-DIALOG). Jangan memperbaiki teks Scribe; catat koreksi di anotasi terpisah. Berkas ini tanpa kutipan dialog.", "",
 f"Ringkas: P1 {sum(r[0]=='P1' for r in rows)}, P2 {sum(r[0]=='P2' for r in rows)}, P3 {sum(r[0]=='P3' for r in rows)}. Kerjakan P1 dulu; P3 adalah sampel acak sebagai kontrol (jika sampel P3 menunjukkan banyak salah-tulis, seluruh P2 naik prioritas).", "",
 "## Daftar ID P1 (sumber kebenaran: anotasi; kerjakan ini dulu)", "", P1BLK, "", "## Seluruh antrean (P1, P2, P3)", "",
 tbl(["prio", "sumber", "id", "waktu (dtk)", "kelas", "flag", "catatan anotasi"], rows), ""]
open(f"{Q}/PHASE1-VERIFICATION-QUEUE.md", "w").write("\n".join(Qm) + "\n")
open(f"{V}/PHASE1-CATALOG-verbatim.md", "w").write("\n".join(Vb) + "\n")

# ---------- gerbang konsistensi: anotasi == ringkasan == laporan == antrean == katalog ----------
def _ids_rows(txt, col, pcol):
    return {l.split("|")[col].strip() for l in txt.splitlines() if l.startswith("| ") and len(l.split("|")) > pcol + 1 and l.split("|")[pcol].strip() == "P1" and re.match(r"\w+-u\d+$", l.split("|")[col].strip())}
rep_t = open(f"{Q}/PHASE1-INGESTION-REPORT.md").read(); que_t = open(f"{Q}/PHASE1-VERIFICATION-QUEUE.md").read(); cat_t = open(f"{V}/PHASE1-CATALOG-verbatim.md").read()
rep_cnt = {}
for l in rep_t.splitlines():
    c = [x.strip() for x in l.split("|")]
    if len(c) == 9 and c[1] in SRCS and c[2] == "0" and c[5].isdigit(): rep_cnt[c[1]] = int(c[5])
que_ids = _ids_rows(que_t, 3, 1); cat_ids = _ids_rows(cat_t, 1, 6)
que_list = set(re.findall(r"\b(?:wehrmacht|ostheer|us|soviet|active)-u\d+\b", que_t.split("## Daftar ID P1")[1].split("## Seluruh antrean")[0]))
rep_list = set(re.findall(r"\b(?:wehrmacht|ostheer|us|soviet|active)-u\d+\b", rep_t.split("## 3b.")[1].split("## 4.")[0]))
truth = set(P1ALL); chk = []
for nm, got in [("ringkasan JSON (counts)", None), ("laporan: tabel jumlah", None), ("laporan: daftar ID", rep_list), ("antrean: daftar ID eksplisit", que_list), ("antrean: baris tabel P1", que_ids), ("katalog verbatim: baris P1", cat_ids)]:
    if nm.startswith("ringkasan"): ok = {s: S[s]["by_priority"].get("P1", 0) for s in SRCS} == {s: len(P1[s]) for s in SRCS}; n = sum(S[s]["by_priority"].get("P1", 0) for s in SRCS)
    elif nm.startswith("laporan: tabel"): ok = rep_cnt == {s: len(P1[s]) for s in SRCS}; n = sum(rep_cnt.values())
    else: ok = got == truth; n = len(got)
    chk.append([nm, n, "LULUS" if ok else "GAGAL"])
GATE_OK = all(c[2] == "LULUS" for c in chk)
STATES = [["keadaan yang dikutip Angie sebagai 'laporan' (tabel di pesan chat saya)", 3, 5, 8, 2, 4, 22, "tidak pernah ada sebagai satu keadaan; campuran dua jalankan berbeda"],
 ["A: heuristik bahasa lama + anotasi manual (jalankan antara)", 3, 5, 8, 2, 6, 24, "Ostheer 5 berasal dari sini"],
 ["B: heuristik bahasa baru, tanpa anotasi manual (jalankan antara)", 1, 1, 5, 2, 4, 13, "Active 4 berasal dari sini"],
 ["FINAL (anotasi, laporan, antrean, katalog)", len(P1["wehrmacht"]), len(P1["ostheer"]), len(P1["us"]), len(P1["soviet"]), len(P1["active"]), len(P1ALL), "sumber kebenaran"]]
D = ["# PHASE 1: Rekonsiliasi Distribusi P1", "", "Tanpa kutipan dialog. Transkrip mentah tidak diubah (md5 di `metadata/ingestion/raw-integrity.json` tetap).", "",
 "## 1. Sumber selisih (hasil audit)", "",
 "Selisih 'laporan 5/4 vs katalog 3/6' berasal dari **tabel ringkasan di pesan chat saya**, bukan dari berkas. Tabel itu saya ketik dari keluaran konsol dua jalankan antara yang berbeda: Ostheer dari keadaan A (heuristik bahasa lama masih salah menandai dua kalimat Jerman sebagai campuran bahasa, anotasi manual sudah ada) dan Active dari keadaan B (anotasi manual belum ada). Keduanya tidak pernah ada bersamaan. Kebetulan jumlahnya sama-sama 22, sehingga selisih tidak terlihat dari total. Berkas laporan, antrean, dan katalog yang diterima Angie sudah konsisten satu sama lain (3/3/8/2/6) sejak commit `9b71e10`.", "",
 "Keadaan A dan B direproduksi ulang di folder scratch (tanpa menyentuh berkas asli) untuk membuktikan asal angka.", "",
 tbl(["keadaan", "Wehrmacht", "Ostheer", "US", "Soviet", "Active", "total", "catatan"], STATES), "",
 "Akar masalah kedua yang ditemukan saat audit: sampel acak P3 diundi hanya untuk unit tanpa flag, sehingga urutan undian bergeser setiap kali ada flag baru dan keanggotaan P3 ikut berubah diam-diam (15 pertukaran P2/P3 antara keadaan B dan final). P1 tidak terpengaruh, tetapi antrean bisa berbeda antar jalankan. Perbaikan: sampel P3 dibekukan di `metadata/ingestion/p3-sample-frozen.json` (isi = keadaan yang diterima Angie); jalankan ulang tidak mengubah keanggotaan.", "",
 "## 2. Pemeriksaan generator dan klasifikasi", "",
 "- Aturan P1 sekarang satu definisi: konstanta `P1_FLAGS` di `voicelib-ingest-scribe2.py`, disalin ke `p1_rule` pada tiap anotasi dan dikutip di laporan.",
 f"- Aturan: {', '.join(RULE)}. Kelas non-dialog (musik, SFX, noise, promo, kandidat lirik) bukan P1 (status UNKNOWN).",
 "- Prioritas dihitung ulang secara independen dari flag + kelas untuk seluruh 267 unit: 0 selisih dengan nilai tersimpan.",
 "- Laporan dan antrean membaca sumber yang sama (`*-annotations.json`), tidak lagi dari ringkasan yang diketik manual.", "",
 "## 3. Distribusi P1 yang ditetapkan (sumber kebenaran)", "", P1TBL, "",
 "## 4. Hasil gerbang konsistensi (dijalankan tiap generasi laporan)", "", tbl(["pemeriksaan", "jumlah P1", "hasil"], chk), "",
 "Generator berhenti dengan kode error jika ada yang GAGAL.", "",
 "## 5. Unit yang berpindah prioritas", "",
 "**Pada berkas yang diterima Angie (commit `9b71e10`) ke keadaan final sekarang: tidak ada unit yang berpindah.** Anotasi final identik per unit sebelum dan sesudah rekonsiliasi (diverifikasi otomatis); hanya ditambah kunci `p1_rule`.", "",
 "Perpindahan yang terjadi di antara jalankan antara (sebab perbedaan angka yang dikutip), untuk dokumentasi:", "",
 tbl(["dari keadaan", "unit", "perpindahan", "alasan"], [
  ["A", "ostheer-u045", "P1 -> P2", "heuristik bahasa lama menghitung kata fungsi ambigu (Jerman/Inggris) sebagai Inggris, sehingga salah menandai MIXED_LANG_IN_UNIT; diperbaiki"],
  ["A", "ostheer-u053", "P1 -> P2", "sama dengan di atas"],
  ["A", "ostheer-u050, ostheer-u052", "P2 <-> P3", "pertukaran sampel acak akibat undian bergeser (bukan perubahan isi)"],
  ["B", "wehrmacht-u011, wehrmacht-u018", "P2 -> P1", "anotasi manual SEMANTIC_ODD ditambahkan"],
  ["B", "ostheer-u028", "P2 -> P1", "anotasi manual GRAMMAR_SUSPECT"],
  ["B", "ostheer-u041", "P2 -> P1", "anotasi manual SEMANTIC_ODD"],
  ["B", "us-u028, us-u036, us-u045", "P2 -> P1", "anotasi manual SEMANTIC_ODD"],
  ["B", "active-u006", "P2 -> P1", "anotasi manual GRAMMAR_SUSPECT"],
  ["B", "active-u011", "P2 -> P1", "anotasi manual SEMANTIC_ODD"],
  ["B", "us-u051, us-u052", "P2 -> UNKNOWN", "anotasi manual LYRICS_LIKELY (kandidat lirik, bukan dialog); tidak masuk antrean verifikasi dialog"],
  ["B", "15 unit (wehrmacht 10, ostheer 2, active 3)", "P2 <-> P3", "pertukaran sampel acak akibat undian bergeser (bukan perubahan isi)"]]), "",
 "Ringkas: 9 unit masuk P1 karena anotasi manual, 2 unit keluar dari P1 karena perbaikan heuristik bahasa; P1 final = 22.", "",
 "## 6. Batas", "Tidak ada Phase 2 final, Voice Identity Bible final, atau produksi ElevenLabs. Verifikasi audio oleh operator belum dimulai; antrean P1 di atas yang dipakai."]
open(f"{Q}/PHASE1-P1-RECONCILIATION.md", "w").write("\n".join(D) + "\n")
print("gerbang:", [(c[0], c[1], c[2]) for c in chk])
if not GATE_OK: raise SystemExit("GERBANG KONSISTENSI GAGAL")

# ---------- Wehrmacht vs Ostheer (berbasis transkrip) ----------
def norm(t): return re.sub(r"[^\wÄÖÜäöüß ]", "", t.lower()).strip()
def sents(s):
    out = []
    for u in ANN[s]["units"]:
        if u["cls"] != "DIALOG": continue
        for x in re.split(r"(?<=[.!?])\s+", TXT[s][u["id"]]["text"]):
            if norm(x): out.append(norm(x))
    return out
sw, so = sents("wehrmacht"), sents("ostheer"); cw, co = collections.Counter(sw), collections.Counter(so)
shared = set(cw) & set(co); uw, uo = set(cw), set(co)
def toks(ss): return collections.Counter(w for x in ss for w in x.split())
tw, to = toks(sw), toks(so); vw, vo = set(tw), set(to)
def dialog(s): return [u for u in ANN[s]["units"] if u["cls"] == "DIALOG"]
def dstats(s):
    d = dialog(s); return dict(n=len(d), words=[u["n_words"] for u in d], dur=[u["dur"] for u in d if u["dur"] > 0],
        veh=sum("VEHICLE" in u["term_cats"] for u in d) / len(d), wpn=sum("WEAPON" in u["term_cats"] for u in d) / len(d), unit=sum("UNIT_TYPE" in u["term_cats"] for u in d) / len(d),
        excl=sum(TXT[s][u["id"]]["text"].strip().endswith("!") for u in d) / len(d), q=sum("?" in TXT[s][u["id"]]["text"] for u in d) / len(d))
dw, do = dstats("wehrmacht"), dstats("ostheer")
def cliff(a, b): a, b = np.array(a), np.array(b); return float(np.mean([int(x > y) - int(x < y) for x in a for y in b]))
def boot(a, b, fn, n=4000, seed=1):
    r = np.random.default_rng(seed); a, b = np.array(a), np.array(b); v = [fn(r.choice(a, len(a)), r.choice(b, len(b))) for _ in range(n)]; return np.percentile(v, [2.5, 97.5])
# akustik: hanya segmen akustik 1:1 dengan satu unit dialog
ref = {r["id"]: r for r in json.load(open(f"{R}/metadata/reference-segments.json"))["segments"]}
def ac(s):
    d = dialog(s); cnt = collections.Counter(i for u in ANN[s]["units"] for i in u["ref_ids"]); res = collections.defaultdict(list)
    for u in d:
        if len(u["ref_ids"]) == 1 and cnt[u["ref_ids"][0]] == 1:
            r = ref[u["ref_ids"][0]]
            for k in ("f0_med_hz", "f0_span_st", "syl_per_s_proxy", "rms_dbfs", "bw99_hz"):
                if r.get(k) is not None and not (isinstance(r[k], float) and np.isnan(r[k])): res[k].append(r[k])
    return res
aw, ao = ac("wehrmacht"), ac("ostheer")
mets = [("f0_med_hz", "F0 median (Hz)"), ("f0_span_st", "rentang F0 (semiton)"), ("syl_per_s_proxy", "laju suku kata (proksi)"), ("rms_dbfs", "RMS (dBFS)"), ("bw99_hz", "bw99 (Hz)")]
rows = []; ps = []
for k, nm in mets:
    a, b = aw[k], ao[k]
    if len(a) < 5 or len(b) < 5: rows.append([nm, len(a), len(b), "-", "-", "-", "-"]); continue
    p = mannwhitneyu(a, b).pvalue; ps.append(p); ci = boot(a, b, lambda x, y: np.median(x) - np.median(y))
    rows.append([nm, len(a), len(b), f"{np.median(a):.1f} / {np.median(b):.1f}", f"{cliff(a, b):+.2f}", f"[{ci[0]:.1f}, {ci[1]:.1f}]", f"{p:.3f}"])
# Holm
order = np.argsort(ps); m = len(ps); holm = [None] * m; run = 0
for rank, i in enumerate(order): run = max(run, min(1, (m - rank) * ps[i])); holm[i] = run
j = 0
for r in rows:
    if r[6] != "-": r.append(f"{holm[j]:.3f}"); j += 1
    else: r.append("-")
pw = mannwhitneyu(dw["words"], do["words"]).pvalue; pd_ = mannwhitneyu(dw["dur"], do["dur"]).pvalue
nsig = sum(h < 0.05 for h in holm)
C = ["# Wehrmacht vs Ostheer: perbandingan awal berbasis transkrip Scribe (v2)", "",
 "File lama `WEHRMACHT-vs-OSTHEER.md` (hanya akustik) tidak diubah. Berkas ini menambah bukti dari transkrip. Seluruh teks masih UNVERIFIED; angka di bawah menggambarkan hasil transkripsi otomatis, bukan fakta tentang rekaman asli. Tidak ada klaim tentang aksen: transkrip tidak membawa informasi aksen, dan label speaker Scribe bukan identitas.", "",
 "## 1. Pola komunikasi dan pilihan kata", "",
 tbl(["ukuran", "Wehrmacht", "Ostheer"], [["unit dialog", dw["n"], do["n"]], ["kalimat dialog (setelah pemisahan tanda baca)", len(sw), len(so)], ["kalimat unik", len(uw), len(uo)], ["kosakata unik (token)", len(vw), len(vo)],
   ["median kata/unit", f"{np.median(dw['words']):.0f}", f"{np.median(do['words']):.0f}"], ["median durasi unit (dtk)", f"{np.median(dw['dur']):.2f}", f"{np.median(do['dur']):.2f}"],
   ["unit memuat istilah kendaraan", f"{dw['veh']:.0%}", f"{do['veh']:.0%}"], ["unit memuat istilah senjata", f"{dw['wpn']:.0%}", f"{do['wpn']:.0%}"], ["unit memuat istilah jenis pasukan", f"{dw['unit']:.0%}", f"{do['unit']:.0%}"],
   ["unit berakhir tanda seru", f"{dw['excl']:.0%}", f"{do['excl']:.0%}"], ["unit memuat tanda tanya", f"{dw['q']:.0%}", f"{do['q']:.0%}"]]), "",
 f"- Panjang unit (kata): Mann-Whitney p = {pw:.3f}. Durasi unit: p = {pd_:.3f} (tanpa koreksi; n kecil).",
 f"- **Tumpang tindih kalimat**: {len(shared)} kalimat persis sama muncul di kedua file ({len(shared)/len(uw):.0%} dari kalimat unik Wehrmacht, {len(shared)/len(uo):.0%} dari Ostheer). Jaccard kalimat = {len(shared)/len(uw|uo):.2f}.",
 f"- **Tumpang tindih kosakata**: {len(vw & vo)} token bersama dari {len(vw | vo)} (Jaccard {len(vw & vo)/len(vw | vo):.2f}); token hanya di Wehrmacht {len(vw - vo)}, hanya di Ostheer {len(vo - vw)}.", "",
 "Kalimat identik (daftar ada di katalog lokal; di sini hanya jumlah per kalimat): " + (", ".join(f"{cw[x]}x/{co[x]}x" for x in sorted(shared)) or "-"), "",
 "## 2. Karakter vokal (hanya segmen akustik yang 1:1 dengan satu unit dialog)", "",
 tbl(["metrik", "n W", "n O", "median W / O", "Cliff δ (W−O)", "CI95 bootstrap selisih median", "p (MW)", "p Holm"], rows), "",
 f"Hasil: {nsig} dari {len(ps)} metrik signifikan setelah koreksi Holm (α=0,05). F0 hanya dipakai sebagai perbandingan relatif (validasi sintetis hanya membuktikan pelacak F0 akurat pada sinyal murni, bukan pada rekaman bermusik/efek).", "",
 "## 3. Kesimpulan yang boleh ditarik", ""]
if nsig == 0: C.append("- Tidak ada perbedaan vokal yang konsisten secara statistik antara Wehrmacht dan Ostheer pada sampel ini. Jangan membangun identitas suara berbeda di atas metrik akustik ini.")
else: C.append(f"- Ada {nsig} metrik dengan perbedaan yang bertahan setelah koreksi; cek ukuran efek dan CI sebelum dipakai, dan ulangi setelah teks diverifikasi.")
ovl = len(shared) / max(1, min(len(uw), len(uo)))
C += [f"- Isi ujaran hampir tidak tumpang tindih ({len(shared)} kalimat identik, {ovl:.0%} dari set terkecil). Ini menunjukkan inventaris kalimat kedua file berbeda; itu BUKAN bukti gaya bicara atau aksen berbeda, karena tiap faksi memang punya daftar voice line sendiri. Perbedaan kosakata yang tampak sebagian besar nama kendaraan/unit dan masih perlu verifikasi ke audio." if ovl < 0.2 else f"- Isi ujaran cukup tumpang tindih ({len(shared)} kalimat identik); pembeda faksi dari pilihan kata lemah.",
 "- Metrik RMS (level) bisa tampak berbeda tanpa koreksi, tetapi level mencerminkan mastering/mix kompilasi, bukan karakter suara; tidak dipakai sebagai pembeda.",
 "- Pembeda dari **fungsi dialog** (perintah, konfirmasi, laporan) belum diuji; butuh label fungsi yang dibuat manusia atas teks terverifikasi.",
 "- **Aksen**: tidak ada bukti dari data ini; jangan diasumsikan berbeda.",
 "- Tidak ada keputusan desain suara yang diambil dari berkas ini. Ini bukti awal untuk tinjauan Angie."]
open(f"{Q}/WEHRMACHT-vs-OSTHEER-v2-transcript.md", "w").write("\n".join(C) + "\n")
print("ok", "antrean", len(open(f"{Q}/PHASE1-VERIFICATION-QUEUE.md").read().splitlines()),"baris;", "shared sents", len(shared), "holm sig", nsig, "n acoustic W/O", len(aw["f0_med_hz"]), len(ao["f0_med_hz"]))
