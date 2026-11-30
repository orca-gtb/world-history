"""Perbandingan Wehrmacht vs Ostheer. Bagian AKUSTIK diisi dari segmentasi; bagian leksikal/fungsi diisi setelah transkrip ada.
Uji: selisih median (W-O), CI 95% bootstrap (5000x), p permutasi (20000x), Cliff's delta, koreksi Holm. 'Beda konsisten' hanya bila CI tidak mencakup 0 DAN p terkoreksi < 0,05."""
import json, numpy as np
rng = np.random.default_rng(20261203); seg = json.load(open("voice-library/metadata/reference-segments.json"))["segments"]
sel = lambda src: [s for s in seg if s["source"] == src and s["kind_guess"] == "ucapan"]; W, O = sel("wehrmacht"), sel("ostheer")
FEATS = [("f0_med_hz", "F0 median (Hz)", "vokal"), ("f0_span_st", "Rentang nada (semiton)", "intonasi"), ("syl_per_s_proxy", "Laju (suku kata/dtk, proksi)", "energi/tempo"), ("dur_s", "Durasi line (dtk)", "pola"), ("internal_pauses", "Jeda internal per line", "pola"),
         ("dyn_db", "Dinamika dalam line (dB)", "energi"), ("bw99_hz", "Lebar pita bw99 (Hz)", "vokal*"), ("rms_dbfs", "Level RMS (dBFS)", "energi*")]
rows = []; ps = []
for k, name, dim in FEATS:
    a = np.array([s[k] for s in W if s[k] is not None], float); b = np.array([s[k] for s in O if s[k] is not None], float); obs = np.median(a) - np.median(b)
    bs = [np.median(rng.choice(a, len(a))) - np.median(rng.choice(b, len(b))) for _ in range(5000)]; ci = (np.percentile(bs, 2.5), np.percentile(bs, 97.5))
    allv = np.concatenate([a, b]); pm = 0
    for _ in range(20000):
        rng.shuffle(allv); pm += abs(np.median(allv[:len(a)]) - np.median(allv[len(a):])) >= abs(obs)
    p = (pm + 1) / 20001; cd = (np.sum(a[:, None] > b[None]) - np.sum(a[:, None] < b[None])) / (len(a) * len(b)); rows.append([name, dim, len(a), len(b), np.median(a), np.median(b), obs, ci, p, cd]); ps.append(p)
order = np.argsort(ps); holm = np.empty(len(ps)); run = 0
for rank, i in enumerate(order): run = max(run, min(1, ps[i] * (len(ps) - rank))); holm[i] = run
L = ["# Wehrmacht vs Ostheer — tabel perbandingan", "", "**Aturan baca:** perbedaan dinyatakan KONSISTEN hanya jika CI 95% tidak mencakup 0 dan p terkoreksi Holm < 0,05. Selain itu: *tidak ditemukan perbedaan yang konsisten*. Tidak ada asumsi bahwa keduanya harus beda aksen.", "",
     "## 1. Bagian AKUSTIK (terisi; segmen heuristik `ucapan`, n Wehrmacht = %d, n Ostheer = %d)" % (len(W), len(O)), "", "| Dimensi | Fitur | Wehrmacht (median) | Ostheer (median) | Selisih W−O | CI 95% | p (Holm) | Cliff δ | Putusan |", "|---|---|---|---|---|---|---|---|---|"]
for r, h in zip(rows, holm):
    ok = (r[7][0] > 0 or r[7][1] < 0) and h < 0.05; L.append(f"| {r[1]} | {r[0]} | {r[4]:.1f} | {r[5]:.1f} | {r[6]:+.1f} | [{r[7][0]:+.1f}, {r[7][1]:+.1f}] | {h:.3f} | {r[9]:+.2f} | {'**BEDA konsisten**' if ok else 'tidak ada bukti beda'} |")
L += ["", "`*` = terkontaminasi mastering sumber (tiap file di-mix terpisah); jangan ditafsirkan sebagai karakter suara.", "",
      "## 2. Bagian yang MENUNGGU TRANSKRIP (belum ada data; sengaja kosong, tidak ditebak)", "", "| Dimensi | Pertanyaan yang akan dijawab | Metode | Status |", "|---|---|---|---|",
      "| Pola komunikasi | Distribusi kategori line (konfirmasi, gerak, tempur, tertekan, komando); panjang kata per line; rasio kalimat perintah | Hitung dari transkrip + label fungsi (interpretasi, terpisah dari dialog) | MENUNGGU |",
      "| Pilihan kata | Kosakata bersama vs unik; kata fungsi/jargon militer; formal vs lugas; tumpang tindih Jaccard dan kata khas tiap faksi | Frekuensi leksikal, uji permutasi | MENUNGGU |",
      "| Fungsi dialog | Fungsi tiap line yang jelas dari kata-katanya; sisanya UNKNOWN | Label manual per line dengan tingkat keyakinan | MENUNGGU |",
      "| Bahasa/aksen | Apakah kedua faksi berbahasa sama; apakah ada dasar menyebut 'aksen berbeda' | Bahasa terdeteksi Scribe + pemeriksaan manusia (penutur) | MENUNGGU; **tidak diasumsikan** |",
      "| Karakter vokal (pendengaran) | Warna suara, usia terkesan, ketegangan | Hanya dari pendengaran manusia; bukan dari angka | BUTUH PENDENGAR MANUSIA |", "",
      "## 3. Putusan sementara", "", "Hanya dari akustik (bukti awal, bukan hasil akhir). Lihat kolom Putusan di atas; yang bertuliskan 'tidak ada bukti beda' berarti sampel (n ≈ 28 vs 29) tidak cukup untuk menyatakan perbedaan, bukan bukti bahwa keduanya sama."]
open("voice-library/qc/WEHRMACHT-vs-OSTHEER.md", "w").write("\n".join(L) + "\n"); print("\n".join(L[5:15]))
