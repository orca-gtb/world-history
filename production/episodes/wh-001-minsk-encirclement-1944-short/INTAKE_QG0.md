# wh-001 · Draf Intake QG0: The Trap That Destroyed Germany's Army Group Centre

Status: **DRAF dari Claude, BELUM disetujui.** Hanya Nanda yang menjalankan QG0. Format Short, slug `minsk-encirclement-1944-short`, dibuat 2026-12-03 02:17 UTC.

## 1. Tesis (usulan)
> Army Group Centre's 4th Army was not simply outfought at Minsk: Hitler's hold-at-all-costs orders and "fortified places" (*Feste Plätze*) kept it east of the Berezina while two Soviet tank pincers met behind it at Minsk on 3 July 1944, so the trap was closed as much by German orders as by Soviet tanks.

| Bagian tesis | Jenis | Status sekarang | Dasar awal (perlu diperkuat di riset) |
|---|---|---|---|
| Hitler menetapkan kota sebagai *Feste Plätze* (dipertahankan apa pun risikonya) di Army Group Centre | Fakta (D) | Belum diverifikasi | Wikipedia "Operation Bagration" yang mengutip Citino 2017 hlm. 181–182 dan Adair 2004 hlm. 66–68 |
| 2nd Guards Tank Corps masuk Minsk dini hari 3 Juli 1944 | Fakta (D) | Belum diverifikasi | Wikipedia "Minsk offensive" dan "Operation Bagration" |
| Sekitar 100.000 tentara Axis dari 4th dan 9th Army terkepung di timur Minsk | Fakta, angka perkiraan (K) | Belum diverifikasi; angka sumber beda-beda | Wikipedia "Minsk offensive" (sitasi dicek di riset) |
| "Jebakan ditutup oleh perintah Jerman sama besarnya dengan oleh tank Soviet" | **Interpretasi (I)** | Pendapat analitis, bukan fakta | Harus didukung minimal 2 sumber sekunder sebelum masuk naskah. Bila tidak didukung, tesis diubah |

Sumber awal di atas berasal dari salinan Wikipedia lokal (`research/bobruisk/src/`, diambil 22 Nov 2026, tidak di-commit). Itu **sumber tersier**. Di tahap riset sumber ini dipakai sebagai peta menuju sumber sekunder, bukan bukti akhir.

**Pembeda dari kompetitor:** Short yang paling dekat topiknya ("Germany's Worst Defeat of WW2 Wasn't Stalingrad", Mapping Wars) mengambil sudut skala kekalahan. Usulan kita mengambil sudut sebab (perintah bertahan vs penjepit Soviet). Sudutnya beda, jadi bukan salinan.

## 2. Skor (usulan Claude, keputusan akhir di Nanda)
Syarat QG0: rata-rata ≥ 7,0. Usulan rata-ratanya **(6 + 9 + 5 + 8) / 4 = 7,0**. Ini **tepat di ambang**: geser satu skor turun satu poin dan QG0 gagal. Karena skor ini subjektif, kamu yang menilai ulang. Jangan anggap 7,0 ini otomatis aman.

| Skor | Usulan | Data pendukung (vidIQ, 3 Des 2026) | Yang tidak tersedia (n/a) |
|---|---|---|---|
| `audience_impact` | **6** | Permintaan topik terbukti di luar channel: "Germany's Worst Defeat of WW2 Wasn't Stalingrad" (Mapping Wars, 3,5K subs) **46,8K views, breakout 6x**, terbit 16 Nov 2026. Short WW2 sejenis: "325,000 German Troops Trapped in the Ruhr Pocket!" 43K views (5,2x); "The Battle of Moscow, Every Division on the Map" 44,3K (20x, channel 679 subs). Di channel sendiri, satu-satunya video Bagration (long-form P1, `JT19os6DZ0M`) hanya **68 views**, rata-rata ditonton **17,1%** (1–2 Des). | **Data Short Bagration di channel sendiri: n/a** (belum ada yang terbit). Retensi untuk audiens US/UK pada topik ini: n/a |
| `brand_fit` | **9** | WW2 Front Timur, lanjutan seri Bagration (P1 tayang, P3 ditahan), riset dasar sudah ada di repo | , |
| `search_potential` | **5** | "operation bagration": volume 72/100, kompetisi 57, ±64.820 pencarian/bulan, **permintaan −35%**, pasar teratas VN 19%, ET 14%, LY 10% (US/UK tidak masuk 3 besar). "army group centre" <750/bulan (+77%). "army group center", "belarus 1944" <750/bulan. Istilah payung kuat: "eastern front" ±209K/bulan (US 10%), "red army" ±399K (US 13%) | Volume "minsk 1944"/"minsk encirclement": belum dicek (hemat kredit). Bagian traffic Shorts dari search vs feed untuk channel ini: n/a |
| `credit_cost` | **8** | ElevenLabs paket **Creator**: terpakai 12.031 dari 121.617 karakter (sisa 109.586), reset 25 Des 2026. Perkiraan Short 60 dtk ±900 karakter VO; dengan ±3 take ≈ 2.700 karakter (±2,5% sisa kuota). Riset dasar sudah ada, jadi biaya riset rendah. Konvensi: 10 = paling hemat | Biaya visual (stills Angie, peta): n/a sampai storyboard |

## 3. Keputusan operator (wajib Nanda)
| Kolom | Status |
|---|---|
| `slot_available` | **n/a, sengaja `null`**. Isi `true` hanya kalau ada kapasitas tanpa menunda publikasi yang sudah siap. Catatan: `bagration-shorts-s1` (HQ, tahap S5) juga sedang berjalan |
| Skor final | Terima, ubah, atau tolak empat skor di atas |
| Tesis final | Terima, ubah, atau tolak. Bagian interpretasi (I) bisa gugur di riset |

## 4. Cara menyetujui (Nanda saja)
1. Edit `episode.json` → `intake` (skor final, `slot_available: true`, rapikan `thesis` bila perlu; penanda `[DRAF…]` boleh dihapus).
2. `python3 production/tools/wh.py validate wh-001-minsk-encirclement-1944-short`
3. `python3 production/tools/wh.py gate wh-001-minsk-encirclement-1944-short QG0 --by Nanda`

Claude tidak menjalankan langkah 3 dan tidak mulai riset sebelum QG0 PASS.

## 5. Ketidaksesuaian yang ditemukan saat intake
- `CLAUDE.md` (studio dan HQ) menyebut ElevenLabs paket **Starter**, tapi akun aktual = **Creator** (kuota 121.617 karakter/bulan). Belum diubah. Kamu konfirmasi dulu yang benar.
