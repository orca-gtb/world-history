"""PHASE 1B: lima deliverable dari lines.json + classification.json + analysis.json.
Lengkap (teks verbatim, gitignored): voice-library/reference/phase1b/deliverables/*.md
Redaksi (tanpa kutipan, untuk commit): voice-library/qc/phase1b/*.md
Label sumber: VISUAL / AUDIO / TRANSCRIPT / INFERENCE."""
import json, collections, hashlib, glob, os, numpy as np
B = "voice-library/reference/phase1b"; SRCS = ["wehrmacht", "ostheer", "us", "soviet", "active"]
NAME = {"wehrmacht": "Wehrmacht", "ostheer": "Ostheer", "us": "US", "soviet": "Soviet / Russian", "active": "Active Skill"}
U = "/root/.claude/uploads/267031a5-7110-5417-9be4-16a0631cff09/"
VID = {"wehrmacht": "9546b928", "ostheer": "eb697f95", "us": "16baa7ce", "soviet": "c105e641", "active": "45f4e75d"}
lines = json.load(open(f"{B}/lines.json")); CLJ = json.load(open("voice-library/metadata/phase1b/classification.json")); CL = CLJ["lines"]
AN = json.load(open(f"{B}/analysis.json")); AR = {r["id"]: r for r in AN["lines"]}
TR = {}
for s in SRCS:
    for u in json.load(open(f"voice-library/reference/transcripts/{s}.json")): TR[u["id"]] = u
CAT = CLJ["codes"]; CARD = CLJ["card_codes"]; ORDER = ["ACK", "MOVE", "COMBAT", "UF", "PREP", "CAS", "CMD", "SPOT", "VEHCOM", "REINF", "SKILL", "OTHER"]
ONSCREEN_UNIT = {"ostheer-vS22": "Wurfrahmen 40", "ostheer-vS23": "Sd Kfz 234/2", "us-vS35": "Grenadiers", "soviet-vS26": "Truck",
                 "soviet-vS27": "DEPLOYED CONSCRIPTS", "soviet-vS28": "DEPLOYED GRENADIERS", "soviet-vS35": "Guardian Squad / Shock Trooper Squad",
                 "soviet-vS36": "Guardian Squad / Shock Trooper Squad", "soviet-vS39": "Nikolas Makarov / Guardian Squad", "soviet-vS40": "Nikolas (label skill)",
                 "us-vS43": "Grenadiers / Lewarly Chilton (ejaan belum pasti)"}
STAT_TXT = {"MATCH_ALIGNED": "tercatat, waktu cocok", "MATCH_SHIFTED": "teks ada di Scribe, waktu bergeser (bisa baris lain dgn teks sama)", "CONTAINED": "tercatat, digabung Scribe dgn baris lain",
            "TEXT_DIFFERS": "teks mirip tapi berbeda", "TEXT_CONFLICT": "teks berbeda pada waktu sama", "PARTLY_CONFLICT": "sebagian konflik", "NOT_IN_TRANSCRIPT": "belum tercatat di Scribe (audio ada)",
            "PARTLY_NOT_FOUND": "sebagian belum tercatat", "NOT_IN_TRANSCRIPT_NO_AUDIO": "belum tercatat, segmen audio tak terdeteksi", "AUDIO_PRESENT_NO_CAPTION": "audio ada, tanpa caption"}
def md5(p):
    h = hashlib.md5()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
VINFO = {s: dict(file=os.path.basename(glob.glob(f"{U}{VID[s]}-*.mp4")[0]), md5=md5(glob.glob(f"{U}{VID[s]}-*.mp4")[0])) for s in SRCS}
def tbl(h, rows): return "\n".join(["| " + " | ".join(h) + " |", "|" + "---|" * len(h)] + ["| " + " | ".join(str(c).replace("|", "/").replace("\n", " ") for c in r) + " |" for r in rows])
def tm(t0, t1): return f"{t0:.1f}–{t1:.1f}"
def txt(x, red): return "[redaksi]" if red and x not in ("-", "", None) else (x or "-")
LEG = "Label sumber: **VISUAL** = dibaca dari frame video · **AUDIO** = diukur dari sinyal audio (bukan didengar) · **TRANSCRIPT** = Scribe/katalog Phase 1 · **INFERENCE** = klasifikasi/kesimpulan saya."
HEAD = lambda title, red: [f"# {title}", "", "Phase 1B · World History Faction Voice Library · referensi internal Road to Valor: WWII (bukan materi produksi; dialog World History wajib orisinal).", "",
                           LEG, "", ("Versi **redaksi**: teks game diganti `[redaksi]`; versi lengkap ada lokal (gitignored)." if red else "Versi **lengkap** (lokal, JANGAN di-commit: memuat teks game verbatim)."), ""]
VL = [o for o in lines if o["kind"] == "VOICELINE"]

def inventory(red):
    L = HEAD("FACTION VOICE INVENTORY", red)
    L += ["## Sumber video", "", tbl(["faksi", "berkas (upload operator)", "md5", "resolusi", "durasi", "voice line terbaca"],
           [[NAME[s], txt(VINFO[s]["file"], False), VINFO[s]["md5"][:12], "640×360", {"wehrmacht": "342.1", "ostheer": "331.9", "us": "377.2", "soviet": "371.8", "active": "226.4"}[s] + " dtk", sum(o["src"] == s for o in VL)] for s in SRCS]), "",
          "Catatan: nama berkas di brief (37064–37067.mp4) tidak sama dengan berkas yang diterima. Pemetaan faksi memakai judul di nama berkas dan layar judul di video (VISUAL). Audio kelima video identik dengan MP3 Phase 1 (offset 0 ms, korelasi amplop 1,000; AUDIO), jadi semua timestamp berada di sumbu waktu yang sama dengan katalog dan Scribe.", "",
          "## Metode jalur visual", "",
          "1. Deteksi pergantian caption otomatis (beda terhadap latar, ambang Otsu bertingkat, 5 fps), divalidasi pada Wehrmacht: 36/36 caption tertangkap, 0 terpecah, 0 tergabung.",
          "2. Frame tengah tiap segmen dibaca satu per satu (lembar kontak 640×360).",
          "3. Pindai seluruh celah per 0,5 dtk + cek rapat per 1 dtk pada celah panjang. Ini menemukan **6 caption yang terlewat** deteksi otomatis (font tipis di latar terang/teks kecil): Ostheer 1, US 2, Active 2, plus 1 di Wehrmacht v1→v2. Semua sudah masuk inventaris.",
          "4. Teks dicatat persis seperti di layar, termasuk salah ketik, tanpa koreksi. Kepastian baca: HIGH = jelas; MED = huruf kecil/kontras rendah, masih terbaca; tidak ada yang UNREADABLE sebagai caption utuh.",
          "5. Identitas unit = UNKNOWN kecuali nama tertulis di layar. Deskripsi gambar kartu bukan identitas pembicara.", "",
          "## Ringkasan isi video (VISUAL)", ""]
    kc = collections.Counter((o["src"], o["kind"]) for o in lines)
    kinds = ["VOICELINE", "CARD_NO_CAPTION", "CARD_NO_CAPTION+MEME", "MEME_INSERT", "CREATOR_NOTE", "TITLE", "INTRO", "CREDITS", "OUTRO", "OTHER"]
    L += [tbl(["faksi"] + kinds, [[NAME[s]] + [kc.get((s, k), 0) for k in kinds] for s in SRCS]), ""]
    for s in SRCS:
        L += [f"## {NAME[s]}", "", f"Video: `{VINFO[s]['file']}`", ""]
        rows = []
        for o in [o for o in VL if o["src"] == s]:
            c = CL[o["id"]]
            rows.append([o["id"], tm(o["t0"], o["t1"]), txt(o["lang_label"], False), txt(o["text_orig"], red), txt(o["text_en"], red), txt(o["action_label"], red),
                         ONSCREEN_UNIT.get(o["id"], "UNKNOWN"), f"{CARD[c['card_type']]} · biaya {o['cost']} · Lv {o['level']}" + ("" if red else f" · {o['card_visual']}"),
                         ", ".join(CAT[k] for k in c["cats"]), o["conf"], txt(o["note"], red)])
        L += [tbl(["ID", "waktu (dtk) [VISUAL]", "label bahasa [VISUAL]", "teks asli [VISUAL]", "terjemahan di video [VISUAL]", "label aksi [VISUAL]", "unit (nama di layar) [VISUAL]", "kartu [VISUAL]", "situasi komunikasi [INFERENCE]", "kepastian baca", "catatan"], rows), ""]
        other = [o for o in lines if o["src"] == s and o["kind"] != "VOICELINE"]
        L += ["Elemen non-voice-line:", "", tbl(["ID", "waktu", "jenis", "keterangan"], [[o["id"], tm(o["t0"], o["t1"]), o["kind"], txt(o["card_visual"], False) + ("" if red else " — " + (o["note"] or ""))] for o in other]), ""]
    return L

def timeline(red):
    L = HEAD("FACTION VOICE TIMELINE", red)
    L += ["Kronologi lengkap per video. Kolom AUDIO = ada segmen suara terdeteksi di jendela [awal caption − 2 dtk, akhir caption]. Kolom TRANSCRIPT = status pencocokan dengan Scribe (lihat GAP REPORT).", "",
          "Ketelitian waktu: deteksi otomatis ±0,4 dtk (5 fps, tepi fade); baris yang ditemukan manual ±1 dtk. Ucapan terukur mulai median 0,1–0,4 dtk SEBELUM caption muncul (AUDIO).", ""]
    for s in SRCS:
        L += [f"## {NAME[s]}", ""]
        rows = []
        for o in sorted([o for o in lines if o["src"] == s], key=lambda o: o["t0"]):
            r = AR.get(o["id"]); au = ("ya (" + ", ".join(r["acoustic_ids"]) + ")" if r["acoustic_ids"] else "tidak") if r else "-"
            st = STAT_TXT.get(r["status"], r["status"]) if r else "-"
            rows.append([tm(o["t0"], o["t1"]), o["id"], o["kind"], txt(o["text_orig"], red) if o["kind"] == "VOICELINE" else (o["card_visual"] if red else o["card_visual"] + " — " + (o["note"] or "")), au, st])
        L += [tbl(["waktu (dtk) [VISUAL]", "ID", "jenis [VISUAL]", "isi [VISUAL]", "segmen suara [AUDIO]", "Scribe [TRANSCRIPT]"], rows), ""]
    return L

def matrix(red):
    L = HEAD("COMMUNICATION CATEGORY MATRIX", red)
    L += ["Kategori fungsi = **INFERENCE** dari makna teks caption + label skill di layar. Satu baris boleh >1 kategori. Tipe kartu = **VISUAL**; BUKAN identitas pembicara.", "",
          "## Definisi kategori yang dipakai", "", tbl(["kode", "kategori", "dipakai untuk"], [
          ["ACK", "Acknowledgment", "menjawab/menunggu perintah, laporan siap terima perintah, konfirmasi"], ["MOVE", "Movement", "bergerak, maju, berangkat"],
          ["COMBAT", "Combat", "menembak, menyerang, seruan tempur"], ["UF", "Under Fire", "berlindung, tiarap"], ["PREP", "Reload / Preparation", "siap tempur/siap dipakai, cek senjata, persiapan"],
          ["CAS", "Casualty", "medis / memanggil medis (tidak ada ucapan terluka/gugur)"], ["CMD", "Command", "kalimat perintah atau seruan kepada pasukan"], ["SPOT", "Enemy Spotted", "melihat/mencari/mendapat target"],
          ["VEHCOM", "Vehicle Communication", "teks menyebut kendaraan/awak kendaraan"], ["REINF", "Reinforcement", "bantuan datang/diminta, pasukan diturunkan"],
          ["SKILL", "Active Skill", "caption berlabel aksi (Using/Deployed/nama skill) atau ikon skill aktif"], ["OTHER", "Other / Unknown", "motto, bunyi hewan, fungsi tidak jelas, caption yang ditandai ragu oleh pembuat video"]]), "",
          "## Matriks kategori × faksi (jumlah baris) [INFERENCE]", ""]
    cnt = collections.Counter((o["src"], k) for o in VL for k in CL[o["id"]]["cats"]); tot = collections.Counter(o["src"] for o in VL)
    L += [tbl(["kategori"] + [NAME[s] for s in SRCS] + ["total"], [[CAT[k]] + [cnt.get((s, k), 0) for s in SRCS] + [sum(cnt.get((s, k), 0) for s in SRCS)] for k in ORDER] + [["**voice line**"] + [tot[s] for s in SRCS] + [len(VL)]]), "",
          "Persentase baris yang memuat kategori:", "", tbl(["kategori"] + [NAME[s] for s in SRCS], [[CAT[k]] + [f"{cnt.get((s, k), 0) / tot[s]:.0%}" for s in SRCS] for k in ORDER]), "",
          "## Tipe kartu × faksi [VISUAL]", ""]
    cc = collections.Counter((o["src"], CL[o["id"]]["card_type"]) for o in VL)
    L += [tbl(["tipe kartu"] + [NAME[s] for s in SRCS], [[CARD[k]] + [cc.get((s, k), 0) for s in SRCS] for k in CARD]), "",
          "## Kategori × tipe kartu (semua faksi) [INFERENCE × VISUAL]", ""]
    ck = collections.Counter((k, CL[o["id"]]["card_type"]) for o in VL for k in CL[o["id"]]["cats"])
    L += [tbl(["kategori"] + list(CARD), [[CAT[k]] + [ck.get((k, c), 0) for c in CARD] for k in ORDER]), "",
          "Catatan: video Active hampir seluruhnya ikon skill, jadi kolom SKILL didominasi Active. Kartu potret ungu (HERO) bukan bukti bahwa pembicaranya komandan.", "",
          "## Daftar per baris", ""]
    for s in SRCS:
        L += [f"### {NAME[s]}", "", tbl(["ID", "waktu", "teks [VISUAL]", "kategori [INFERENCE]", "tipe kartu [VISUAL]"],
              [[o["id"], tm(o["t0"], o["t1"]), txt(o["text_orig"], red), ", ".join(CL[o["id"]]["cats"]), CL[o["id"]]["card_type"]] for o in VL if o["src"] == s]), ""]
    return L

def performance(red):
    L = HEAD("VOICE PERFORMANCE ANALYSIS", red)
    L += ["## Batas kemampuan (dibaca dulu)", "",
          "- Saya **tidak bisa mendengarkan** audio. Yang bisa saya lakukan adalah **mengukur** sinyal: durasi, level (RMS/peak), nada dasar (F0) dan rentangnya, proksi laju suku kata, jeda, warna spektrum.",
          "- Karena itu **tempo yang dirasakan, intonasi, tekanan kata, emosi, pola penyampaian perintah, dan perbedaan peran (prajurit/pemimpin regu/operator radio/komandan) = NEEDS HUMAN AUDIO REVIEW.** Bagian ini tidak diisi dari asumsi visual.",
          "- Peran pembicara tidak dapat diidentifikasi dari data: kartu menunjukkan unit, bukan siapa yang berbicara; label speaker Scribe bukan identitas.",
          "- Audio adalah mix kompilasi YouTube (ada musik/efek di bawah suara). Level mencerminkan mastering video, bukan suara aktor. F0 bisa meleset satu oktaf pada teriakan/musik; dipakai untuk perbandingan relatif saja.",
          "- Fitur diambil dari katalog 219 segmen Phase 1 (`metadata/reference-segments.json`); tiap caption dipasangkan dengan segmen akustik terpanjang di jendela [awal caption − 2 dtk, akhir caption].", "",
          "## A. Observasi AUDIO per faksi (median [Q1–Q3])", ""]
    F = AN["faction_audio"]
    def cell(s, k, f=1): d = F[s][k]; return "n/a" if d["med"] is None else f"{d['med']:.{f}f} [{d['q1']:.{f}f}–{d['q3']:.{f}f}]"
    MET = [("dur_s", "durasi segmen (dtk)", 2), ("rms_dbfs", "RMS (dBFS)", 1), ("peak_dbfs", "peak (dBFS)", 1), ("f0_med_hz", "F0 median (Hz)", 0), ("f0_span_st", "rentang F0 p10–p90 (semiton)", 1),
           ("voiced_ratio", "porsi bersuara", 2), ("syl_per_s_proxy", "proksi laju suku kata (/dtk)", 1), ("internal_pauses", "jeda internal (jumlah)", 0), ("centroid_hz", "centroid spektrum (Hz)", 0)]
    L += [tbl(["metrik [AUDIO]"] + [f"{NAME[s]} (n={F[s]['dur_s']['n']})" for s in SRCS], [[nm] + [cell(s, k, f) for s in SRCS] for k, nm, f in MET]), "",
          "Uji Kruskal-Wallis antar lima video (AUDIO): " + ", ".join(f"{k} p={v:.3g}" for k, v in AN["kruskal_p"].items()) + ".", "",
          "Interpretasi yang boleh [INFERENCE]: perbedaan antar video itu nyata secara statistik, tetapi **tidak bisa dipisahkan** dari perbedaan mixing, bahasa, dan aktor per video. Ini tidak cukup untuk mendefinisikan \"karakter vokal faksi\".", "",
          "## B. Fungsi komunikasi vs sinyal (semua faksi)", "",
          "Kelompok 1 = baris COMBAT/CMD/UF tanpa ACK/PREP; Kelompok 2 = ACK/PREP tanpa COMBAT/CMD/UF. Kategori = INFERENCE; metrik = AUDIO.", ""]
    FN = AN["function_audio"]
    L += [tbl(["metrik", "n1", "n2", "median K1", "median K2", "Cliff δ (K1−K2)", "p Holm"], [[k, v["n1"], v["n2"], f"{v['med1']:.1f}", f"{v['med2']:.1f}", f"{v['cliff']:+.2f}", f"{v['p_holm']:.3g}"] for k, v in FN.items()]), "",
          "Observasi AUDIO: baris perintah/tempur punya **F0 median lebih tinggi** (efek sedang, bertahan koreksi Holm) dan **segmen sedikit lebih panjang**; level, rentang F0, dan proksi laju tidak berbeda bermakna.",
          "Interpretasi [INFERENCE, perlu dikonfirmasi telinga]: nada lebih tinggi pada perintah/seruan konsisten dengan penyampaian berseru/berteriak, tetapi bisa juga artefak pelacak F0 pada teriakan. **NEEDS HUMAN AUDIO REVIEW** sebelum dipakai sebagai aturan desain suara.", "",
          "## C. Tipe kartu vs sinyal (eksploratif, BUKAN peran pembicara)", ""]
    rows = []
    for c in CARD:
        R = [AR[o["id"]] for o in VL if CL[o["id"]]["card_type"] == c and AR[o["id"]]["acoustic_ids"]]
        def m(k): a = [r["audio"][k] for r in R if r["audio"][k] is not None and not (isinstance(r["audio"][k], float) and np.isnan(r["audio"][k]))]; return f"{np.median(a):.1f}" if a else "n/a"
        rows.append([CARD[c], len(R), m("f0_med_hz"), m("f0_span_st"), m("rms_dbfs"), m("syl_per_s_proxy"), m("dur_s")])
    L += [tbl(["tipe kartu [VISUAL]", "n", "F0 med", "rentang F0", "RMS", "proksi laju", "durasi"], rows), "",
          "Tidak ada uji statistik di sini: kelompok tidak seimbang, faksi tercampur, dan kartu bukan identitas pembicara.", "",
          "## D. Yang harus didengar manusia (NEEDS HUMAN AUDIO REVIEW)", "",
          tbl(["aspek", "status", "cara cek yang diusulkan"], [
              ["Tempo yang dirasakan", "NEEDS HUMAN AUDIO REVIEW", "dengar 5 baris ACK + 5 baris CMD per faksi; nilai lambat/sedang/cepat"],
              ["Intonasi (naik/turun/datar)", "NEEDS HUMAN AUDIO REVIEW", "tandai kontur akhir kalimat per baris"],
              ["Tekanan kata", "NEEDS HUMAN AUDIO REVIEW", "garis bawahi kata yang ditekan pada baris perintah"],
              ["Intensitas yang dirasakan", "sebagian terukur (RMS/peak di atas); persepsi = NEEDS HUMAN AUDIO REVIEW", "skala 1–5"],
              ["Emosi", "NEEDS HUMAN AUDIO REVIEW", "label bebas: tenang/tegang/marah/semangat/lelah"],
              ["Pola penyampaian perintah", "NEEDS HUMAN AUDIO REVIEW", "bandingkan baris CMD lintas faksi: berseru vs datar, satu kata vs kalimat"],
              ["Perbedaan prajurit / pemimpin regu / radio / komandan", "TIDAK TERIDENTIFIKASI dari data; NEEDS HUMAN AUDIO REVIEW", "catat jika terdengar efek radio (band sempit), jarak, atau gaya pidato"]]), "",
          "Usulan sampel dengar per faksi (ID, dipilih dari kategori berbeda):", ""]
    for s in SRCS:
        pick = []
        for k in ["ACK", "CMD", "COMBAT", "SPOT", "PREP", "SKILL"]:
            c = [o["id"] for o in VL if o["src"] == s and k in CL[o["id"]]["cats"] and AR[o["id"]]["status"] in ("MATCH_ALIGNED", "CONTAINED") and o["id"] not in pick]
            if c: pick.append(c[0])
        L.append(f"- {NAME[s]}: " + ", ".join(pick))
    return L

def gap(red):
    L = HEAD("VOICE LIBRARY GAP REPORT", red)
    st = collections.Counter((r["src"], r["status"]) for r in AN["lines"] if r["kind"] == "VOICELINE")
    keys = ["MATCH_ALIGNED", "CONTAINED", "MATCH_SHIFTED", "TEXT_DIFFERS", "TEXT_CONFLICT", "PARTLY_CONFLICT", "PARTLY_NOT_FOUND", "NOT_IN_TRANSCRIPT", "NOT_IN_TRANSCRIPT_NO_AUDIO"]
    L += ["Pembanding: katalog 219 segmen akustik Phase 1 (AUDIO) dan unit Scribe Phase 1 (TRANSCRIPT). Data mentah sebelumnya **tidak diubah**.",
          "Caption video BUKAN ground truth (pembuat video sendiri menulis tanda tanya di beberapa baris), dan Scribe juga bukan ground truth. Kalau keduanya berbeda, yang memutuskan adalah pendengaran manusia.", "",
          "## 1. Status pencocokan per faksi (voice line VISUAL vs TRANSCRIPT)", "",
          tbl(["status"] + [NAME[s] for s in SRCS] + ["total"], [[f"{k} — {STAT_TXT[k]}"] + [st.get((s, k), 0) for s in SRCS] + [sum(st.get((s, k), 0) for s in SRCS)] for k in keys]), "",
          "Metode [INFERENCE]: tiap bagian caption (dipecah di `|` dan `+`) dicari pasangan teks terbaik di Scribe dalam ±15 dtk (1–3 unit berurutan). Skor ≥0,85 = cocok; teks utuh di dalam unit Scribe yang lebih panjang = CONTAINED; 0,5–0,85 = mirip-berbeda; <0,5 = tidak ditemukan. Cocok di waktu yang sama = ALIGNED (−2,5 dtk s/d akhir caption). Tidak ditemukan tetapi ada teks Scribe lain di jendela yang sama = TEXT_CONFLICT.", ""]
    ACT = {"MATCH_SHIFTED": "cek: baris dengan teks sama di waktu lain atau timestamp Scribe bergeser", "TEXT_DIFFERS": "dengar; pilih ejaan yang benar", "TEXT_CONFLICT": "dengar; tentukan caption atau Scribe yang benar",
           "PARTLY_CONFLICT": "dengar per bagian", "PARTLY_NOT_FOUND": "dengar per bagian", "NOT_IN_TRANSCRIPT": "tambahkan ke katalog setelah didengar", "CONTAINED": "pecah unit Scribe saat verifikasi"}
    for k in ["TEXT_CONFLICT", "PARTLY_CONFLICT", "TEXT_DIFFERS", "NOT_IN_TRANSCRIPT", "PARTLY_NOT_FOUND", "MATCH_SHIFTED", "CONTAINED"]:
        R = [r for r in AN["lines"] if r["status"] == k]
        if not R: continue
        L += [f"## {k}: {STAT_TXT[k]} ({len(R)})", "", f"Tindakan: {ACT[k]} (NEEDS HUMAN AUDIO REVIEW).", ""]
        rows = []
        for r in R:
            o = next(x for x in lines if x["id"] == r["id"]); sc = r.get("conflict_units") or [i for q in r["parts"] for i in q["unit_ids"]]
            rows.append([r["id"], tm(o["t0"], o["t1"]), txt(o["text_orig"], red), ", ".join(dict.fromkeys(sc)) or "-", "[redaksi]" if red else " / ".join(dict.fromkeys(TR[i]["text"] for i in sc)) or "-",
                         ", ".join(f"{q['score']}" for q in r["parts"]) if not r.get("conflict_units") else "konflik (skor terbaik lain: " + ", ".join(f"{q['score']}" for q in r["parts"]) + ")",
                         ", ".join(f"{TR[i]['t_start'] - o['t0']:+.2f}" for i in dict.fromkeys(sc)) if r.get("conflict_units") else ", ".join(str(q["dt"]) for q in r["parts"])])
        L += [tbl(["ID", "waktu caption", "caption [VISUAL]", "unit Scribe", "teks Scribe [TRANSCRIPT]", "skor", "Δt Scribe−caption (dtk)"], rows), ""]
    L += ["## Kartu tampil tanpa caption (VISUAL) dengan suara (AUDIO)", ""]
    rows = []
    for r in AN["lines"]:
        if r["kind"] != "VOICELINE":
            o = next(x for x in lines if x["id"] == r["id"]); win = [u for u in r["scribe_in_window"]]
            rows.append([r["id"], tm(o["t0"], o["t1"]), o["card_visual"], ", ".join(r["acoustic_ids"]) or "-", ", ".join(win) or "-", "[redaksi]" if red else " / ".join(TR[i]["text"] for i in win) or "-"])
    L += [tbl(["ID", "waktu", "kartu [VISUAL]", "segmen suara [AUDIO]", "unit Scribe", "teks Scribe [TRANSCRIPT]"], rows), "",
          "Baris ini kemungkinan voice line yang tidak diberi caption oleh pembuat video [INFERENCE]; teksnya hanya ada dari Scribe sehingga **belum boleh dianggap tercatat**.", "",
          "## Hanya di Scribe: unit dialog tanpa pasangan caption (TRANSCRIPT)", ""]
    rows = [[s, u["id"], f"{u['t_start']:.2f}", TR[u["id"]]["cls"], "[redaksi]" if red else TR[u["id"]]["text"]] for s in SRCS for u in AN["orphan_units"][s]]
    L += [tbl(["faksi", "unit", "mulai (dtk)", "kelas", "teks"], rows), "",
          "Sebagian adalah promosi like/subscribe dan kandidat lirik (bukan voice line). Sisanya baris yang Scribe dengar, tetapi caption di layar berbeda atau tidak ada.", "",
          "## Segmen akustik katalog tanpa caption (AUDIO)", ""]
    rows = [[s, len(AN["orphan_segs"][s]), ", ".join(f"{g['id']} ({g['dur']}s, {g['kind_guess']})" for g in AN["orphan_segs"][s])] for s in SRCS]
    L += [tbl(["faksi", "jumlah", "segmen (durasi, tebakan jenis Phase 1)"], rows), "", "Umumnya intro/outro musik, sisipan meme, dan ekor efek; dicek bersama human audio review.", "",
          "## Duplikasi teks (VISUAL)", ""]
    byid = {o["id"]: o for o in lines}
    rows = [[len(v), ", ".join(v), "[redaksi]" if red else byid[v[0]]["text_orig"]] for k, v in sorted(AN["duplicates"].items(), key=lambda x: -len(x[1]))]
    L += [tbl(["jumlah", "ID", "teks"], rows), "", "Duplikat lintas kartu berbeda = satu voice line dipakai beberapa unit; untuk library World History dihitung sekali per fungsi.", "",
          "## Fungsi komunikasi yang belum/kurang terwakili [INFERENCE]", ""]
    cnt = collections.Counter((o["src"], k) for o in VL for k in CL[o["id"]]["cats"])
    rows = [[CAT[k]] + [cnt.get((s, k), 0) for s in SRCS] + ["**kosong di ≥1 faksi**" if any(cnt.get((s, k), 0) == 0 for s in SRCS) else ("tipis (≤2 di ≥1 faksi)" if any(cnt.get((s, k), 0) <= 2 for s in SRCS) else "")] for k in ORDER]
    L += [tbl(["kategori"] + [NAME[s] for s in SRCS] + ["catatan"], rows), "",
          "Celah yang paling jelas:", "",
          "- **Casualty**: tidak ada ucapan terluka, kesakitan, atau gugur di kelima video. Yang ada hanya baris medis.",
          "- **Under Fire**: sangat tipis (berlindung/tiarap, kebanyakan saat skill). Tidak ada reaksi ditembaki, panik, atau mundur.",
          "- **Reload**: tidak ada ucapan isi ulang amunisi. Kategori Preparation diisi ucapan \"siap\".",
          "- **Retreat / mundur, minta bantuan medis, laporan korban, radio/artileri** (selain 1 permintaan bombardemen Wehrmacht): tidak ada.",
          "- Hampir semua baris adalah ucapan saat **kartu dipilih/diturunkan**. Video ini katalog barker kartu, bukan percakapan pertempuran. Library World History perlu dialog orisinal untuk situasi yang tidak ada di sini.", "",
          "## Ketidaksesuaian di layar (VISUAL)", "",
          ("- Terjemahan tidak cocok dengan teks asli: soviet-vS07 (teks Rusia menyebut molotov, terjemahan Inggris adalah perintah tiarap); soviet-vS06 (dua frasa Rusia, satu terjemahan)." if red else "- Terjemahan tidak cocok dengan teks asli: soviet-vS07 (teks Rusia 'молотов.', terjemahan Inggris 'Get down.'); soviet-vS06 (dua frasa Rusia, satu terjemahan)."),
          "- Pembuat video ragu dan menulis dua kemungkinan: us-vS15, us-vS36.",
          "- Urutan terjemahan berbeda dari urutan baris asli: active-vS06.",
          "- Salah ketik di layar dibiarkan apa adanya (contoh pola: huruf hilang, umlaut hilang)." if red else "- Salah ketik di layar dibiarkan apa adanya: 'Flammenwefer', 'Vernictet', 'aufhoren', 'advancd', 'Panzershreck', 'basterds', 'гадиную', 'выдвигатся'.", "",
          "## Langkah berikut yang diusulkan (menunggu persetujuan Angie)", "",
          "1. Human audio review untuk TEXT_CONFLICT, TEXT_DIFFERS, NOT_IN_TRANSCRIPT, kartu tanpa caption (bisa dibuat pack dengar seperti P1).",
          "2. Setelah itu baru putuskan teks final per baris referensi dan tandai CONFIRMED.",
          "3. Voice Identity Bible belum dimulai; celah fungsi di atas menjadi daftar kebutuhan dialog orisinal."]
    return L

for red, out in ((False, f"{B}/deliverables"), (True, "voice-library/qc/phase1b")):
    os.makedirs(out, exist_ok=True)
    for name, fn in [("FACTION-VOICE-INVENTORY", inventory), ("FACTION-VOICE-TIMELINE", timeline), ("COMMUNICATION-CATEGORY-MATRIX", matrix), ("VOICE-PERFORMANCE-ANALYSIS", performance), ("VOICE-LIBRARY-GAP-REPORT", gap)]:
        open(f"{out}/{name}.md", "w").write("\n".join(fn(red)) + "\n")
print("ok")
