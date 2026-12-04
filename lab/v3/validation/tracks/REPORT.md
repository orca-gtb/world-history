# Track System Refinement — laporan lab (4 Des 2026)

Status: **LAB SAJA.** Tidak ada perubahan di `production/`, `src/`, registry produksi. v2 tetap rollback. Tidak ada port/merge.
Hull dan turret tidak diubah (dicek string-identik, lihat §0). Gambar: `panzer4_contact.png`, `panzer4_mech.png`, `sherman_contact.png`, `t34_contact.png`, `overview_before_after.png`. Angka: `metrics.json`.

Cara render ulang:
```
node lab/v3/audit/tracks_render.mjs     # SVG + PNG ke lab/v3/out/tracks (gitignored)
python3 lab/v3/audit/tracks_metrics.py  # metrik + contact sheet ke folder ini
```

## 0. Integritas bodi dan metode

| Cek | Hasil |
|---|---|
| Panzer IV: salinan hull/turret lab vs `Vehicle` v2 (tanpa gear) | string identik `true` |
| Sherman: idem | string identik `true` |
| T-34: hull + gear + rest == SideBody a.3 | `true` |
| Perubahan z-order (gear digambar di depan sisi hull) | tidak mengubah satu koordinat pun |

Level kepercayaan parameter: **A** = sumber tertulis (tier dicatat), **C** = ukur dari 1 foto / estimasi, **D** = asumsi atau warisan v2.
Semua nilai + sumber per parameter ada di `lab/v3/tracks/specs/*.rg.json`.

Metrik (lebar kanvas 48 dan 32 px):
- `cakram` = roda yang terbaca sebagai cakram terang terpisah (dari N roda asli)
- `celah` = roda yang hanya terbaca lewat celah terang di antaranya
- `noise` = rata-rata |Laplacian| di pita running gear (rendah = lebih tenang)
- `IoU` = kemiripan siluet alpha terhadap SEBELUM (tinggi = identitas siluet terjaga)

Varian: **A** detail penuh di semua ukuran · **B** LOD, celah antar roda ditutup bayangan gelap saat kecil · **C** LOD, celah dibiarkan terbuka.

### Keterbatasan referensi (wajib dibaca)
- Foto yang berhasil diambil hanya **2**: Panzer IV Ausf. H di Thun (P-THUN, CC BY 3.0) dan M4 di NYS Military Museum (P-NYSMM, CC BY-SA 4.0). Foto T-34 (Munster), Panzer IV lain, dan Sherman lain gagal (Wikimedia 400/429).
- Foto disimpan di scratchpad saja, tidak di-commit. Hanya hasil ukur yang masuk repo.
- Sumber tertulis: wiki RU/EN (tersier) dan TM 9-731A / TM 9-759 (primer, hasil OCR).
- Jadi semua posisi dari foto = **level C, satu foto**. Ini bukan bukti final; butuh minimal 1 foto/blueprint kedua per tank untuk naik level.

---

## 1. Panzer IV Ausf. H (prioritas 1)

### 1.1 Audit awal v2
| Aspek | v2 | Masalah |
|---|---|---|
| Roda jalan | 8 × r24, berpasangan rapat (jarak dalam pasangan 34 cm < Ø48 → **tumpang tindih**) | Foto P-THUN: 8 roda **berjarak seragam** (rms 1,2 px), tidak bertumpuk |
| Sproket | hub h 30, tepi bawah ~1 cm di atas tanah | Foto: hub sproket **±36 cm di atas** hub roda |
| Idler | h 24, sejajar roda | Foto: idler juga terangkat ±36 cm |
| Run atas + roller | digambar SEBELUM hull → tertutup hull (hull bawah y −54) | Track terlihat seperti strip datar di bawah roda; tidak ada lintasan atas |
| Bentuk sabuk | strip lurus di tanah | Tidak ada naik ke sproket/idler |
| 48 px | cakram 0/8, celah 3, noise .328, fragmen 6 | Roda melebur jadi 3–4 gumpal |

### 1.2 Referensi
R-PZ4-RU, R-PZ4-EN (tersier), foto P-THUN (C).

### 1.3 Parameter (bersumber vs estimasi)
| Parameter | Nilai | Level | Sumber |
|---|---|---|---|
| Pitch link | 12 cm | A (tersier) | R-PZ4-RU |
| Jumlah link | 99 | A (tersier) | R-PZ4-RU (sejak Ausf. F) |
| Ø roda | 47 cm | A (tersier) | R-PZ4-RU |
| Roda/sisi, bogie | 8, 4 × 2 pegas daun | A (tersier) | R-PZ4-EN |
| Roller balik | 4 | A (tersier) | R-PZ4-RU |
| Jarak roda p | 52 cm (rentang 50–54) | C | P-THUN |
| Sproket: depan R1 / naik / r ujung gigi | 1,07 p / +36 cm / 34 | C | P-THUN |
| Idler: belakang R8 / naik / r | 1,26 p / +36 cm / 31 (ukur 57–73, tidak konsisten) | C | P-THUN |
| Roller: posisi / r / tinggi hub | ~di atas tengah bogie / 10 / +64 cm | C | P-THUN |
| Jari-jari idler | 8 | C | P-THUN |
| Jangkar x (ujung fender = ujung hull v2 −294) | — | D | V2 |
| Tebal track, kendur run atas, bentuk braket bogie, cleat | — | D | asumsi |

**Cek silang independen:** panjang sabuk dari layout foto = **1192 cm**; 99 × 12 = 1188 cm → selisih **+0,4 %**. Foto (C) dan data link (A tersier) saling menguatkan.
Jarak run atas ke puncak roda: 46,9 cm (foto: ±50).

### 1.4 Alternatif (semua pakai layout foto yang sama; beda di LOD)
| Varian | 48 px | 32 px |
|---|---|---|
| v2 (sebelum) | cakram 0/8 · celah 3 · noise .328 · frag 6 | cakram 1/8 · celah 3 · noise .319 |
| A | celah 3 · noise .302 · IoU .828 | ≤1 unit |
| **B** | **cakram 7/8 · noise .249 · frag 2 · IoU .852** | cakram 1/8 · celah 0 · noise .288 · IoU .879 |
| C | cakram 5/8 · noise .295 · IoU .851 | cakram 1/8 · celah 2 · noise .321 |

Tambahan: `panzer4_mech.png` = render tanpa Schürzen, hanya untuk inspeksi mekanis (aset tetap pakai Schürzen).

### 1.5 Schürzen
Bentuk dan posisi Schürzen **tidak diubah sama sekali** (diambil dari v2). Konsekuensinya: run atas dan roller sebagian besar tertutup Schürzen di semua varian. Itu sesuai kenyataan pada kendaraan berpelindung samping, jadi tidak "diperbaiki" demi keterbacaan.

### 1.6 Rekomendasi: **B**
- Layout foto: 8 roda seragam tanpa tumpang tindih, sproket/idler terangkat, sabuk mekanis tertutup → bentuk track jauh lebih mirip foto referensi, dan cocok dengan panjang 99 link (+0,4 %).
- 48 px: cakram 0/8 → 7/8, noise turun 24 %, fragmen 6 → 2.
- Biaya: IoU .852 terhadap v2 (siluet bawah berubah karena sabuk naik ke sproket/idler; ini perubahan yang memang dicari).
- **32 px tetap gagal** di semua varian (maks 1 roda terbaca). Konsisten dengan status "32 px NOT APPROVED".

---

## 2. T-34 obr. 1942 (prioritas 2)

### 2.1 Audit awal a.3 (disetujui)
| Aspek | a.3 | Catatan |
|---|---|---|
| Posisi roda/sproket/idler | dari SideGeo a.3 | **tidak diubah** (aturan: jarak roda tetap tanpa referensi tambahan) |
| Run atas | sebelumnya lurus melayang di atas roda | T-34 tidak punya roller balik → run atas harus bertumpu di puncak roda |
| Cakram roda | detail kecil (baut, titik) | 48 px: cakram 1/5, noise .279 |

### 2.2 Referensi
R-T34-RU, R-T34-EN (tersier). **Tidak ada foto T-34 yang berhasil diambil.**

### 2.3 Parameter
| Parameter | Nilai | Level | Sumber |
|---|---|---|---|
| Posisi semua roda | SideGeo a.3 | — | lab a.3 |
| Ø roda | 83 cm | A (tersier) | R-T34-RU |
| Roller balik | 0 | A (tersier) | R-T34-EN |
| Link | 72 | A (tersier) | R-T34-RU |
| Pitch | 17,27 cm (= panjang sabuk / 72) | C, turunan | **tanpa sumber pitch** |
| Roller penggerak sproket | 6 | A (tersier) | R-T34-RU |
| Kendur run atas, pola waffle | 0,06 / 5 cm, waffle | D | asumsi |

Mekanika: run atas sekarang **menyentuh 4 roda** (sebelumnya 0), dengan kendur di antaranya.

### 2.4 Alternatif
| Varian | 48 px | 32 px |
|---|---|---|
| a.3 (sebelum) | cakram 1/5 · noise .279 | cakram 3/5 · noise .309 |
| **A** | **cakram 5/5 · noise .261 · IoU .998** | cakram 3/5 · noise .287 · IoU .995 |
| B | cakram 5/5 · noise .255 · IoU .948 | cakram 3/5 · noise .321 · IoU .934 |
| C | cakram 5/5 · noise .293 · IoU .964 | cakram 3/5 · noise .339 · IoU .943 |

### 2.5 Rekomendasi: **A**
- Roda besar T-34 sudah renggang alami, jadi tidak perlu trik celah ditutup. A sudah 5/5 cakram di 48 px dengan siluet hampir identik a.3 (IoU .998).
- B unggul tipis di noise 48 px (.255 vs .261) tapi lebih buruk di 32 px (.321 vs .287) dan menggeser siluet (IoU .948). Tidak sepadan.
- Ini **perbaikan keterbacaan + mekanika run atas**, bukan klaim akurasi historis baru (tidak ada foto pembanding).

---

## 3. M4 Sherman VVSS (prioritas 3)

### 3.1 Audit awal v2
| Aspek | v2 | Masalah |
|---|---|---|
| Roda dalam bogie | jarak 0,43 P, roda **tumpang tindih** | Foto P-NYSMM: 0,60 P |
| Idler | 0,72 P di belakang roda belakang | Foto: 0,43 P |
| Sproket | 1,07 P di depan roda depan | Foto: 0,319 P |
| Tepi bawah sproket/idler | 3 cm di atas tanah | Tidak masuk akal secara mekanis |
| Run atas, roller, blok bogie | tertutup hull (y < −56) | Tidak terlihat |
| 48 px | cakram 0/6, celah 2, noise .359 | Roda melebur |

### 3.2 Referensi
TM 9-731A, TM 9-759 (primer, OCR), R-M4-RU (tersier), foto P-NYSMM (C).

### 3.3 Parameter
| Parameter | Nilai | Level | Sumber |
|---|---|---|---|
| Pitch | 6 in = 15,24 cm | A (primer) | TM 9-731A, TM 9-759 |
| Blok/track | 79 → sabuk 1204 cm | A (primer) | TM 9-731A |
| Roda, bogie, roller | 6, 3, 3 | A (tersier) | R-M4-RU |
| Rasio jarak dalam bogie d/P | 0,60 | C | P-NYSMM |
| Idler di belakang / sproket di depan | 0,43 P / 0,319 P | C | P-NYSMM |
| Tinggi hub sproket / idler / run atas | +0,32 P / +0,31 P / +0,53 P | C | P-NYSMM |
| r roda, r sproket, r idler, r roller | 28 / 30 / 27 / 8,5 | D | warisan v2 |
| Jarak idler ke ujung hull | 6 cm | D | kesan foto |
| Track permukaan | karet halus ("rubber block") | A (primer) | TM 9-731A; foto memakai track baja bergrouser = varian lain |

**Skala G2:** P diselesaikan supaya panjang sabuk tepat 79 × 6 in = 1204 cm → **P = 145,65 cm**. (G1 dengan posisi v2: 1229 cm, +2 %.)

### 3.4 Alternatif
| Varian | 48 px | 32 px |
|---|---|---|
| v2 (sebelum) | cakram 0/6 · celah 2 · noise .359 | noise .451 |
| G1-A (posisi x v2, mekanis penuh) | cakram 4/6 · celah 1 · IoU .916 | — |
| G2-A (rasio foto, penuh) | celah 3 · IoU .835 | — |
| **G2-B** | **cakram 6/6 · noise .259 · IoU .865** | **cakram 6/6 · noise .268 · IoU .848** |
| G2-C | cakram 1/6 · celah 2 · IoU .830 | — |

### 3.5 Rekomendasi: **G2-B**
- Satu-satunya varian di seluruh pekerjaan ini yang **lolos 32 px** (6/6 roda terbaca).
- Rasio foto + panjang sabuk primer → sproket/idler terangkat, roda tidak lagi bertumpuk, blok bogie VVSS terlihat.
- Caveat: r roda/sproket/idler masih warisan v2 (D); rasio dari 1 foto (C); idler di foto ±0,19 P lebih kecil daripada r27 yang dipakai.

---

## 4. Trade-off lintas tank (harus jujur)

IoU siluet antar tank (makin tinggi = makin mirip satu sama lain, rata-rata 3 pasangan):

| Set | 48 px | 32 px |
|---|---|---|
| Sebelum | 0,648 | 0,646 |
| Alt A | 0,689 | 0,695 |
| Alt B | 0,742 | 0,745 |
| Alt C | 0,708 | 0,733 |

Menutup celah (B) membuat masker alpha ketiga tank **lebih mirip satu sama lain** (sabuk jadi blok utuh). Pembeda di ukuran kecil lalu bergantung pada nada (titik roda terang), bukan bentuk masker. Kombinasi yang saya rekomendasikan (Pz4 B, T-34 A, Sherman G2-B) berada di antara set A dan B. Kalau keterbedaan siluet lebih penting daripada keterbacaan roda, Pz4 C adalah cadangan.

## 5. Masalah hull/turret yang ditemukan (DILAPORKAN, TIDAK DIUBAH)

| # | Temuan | Bukti | Dampak ke track |
|---|---|---|---|
| H1 | Pz4 v2: dasar hull 54 cm di atas tanah, sumber menyebut ground clearance 40 cm | R-PZ4-RU (tersier) | Celah hull–roda terlihat lebih tinggi dari aslinya |
| H2 | Pz4 v2: tinggi keseluruhan terkompresi (catatan audit sebelumnya) | audit lama | Proporsi gear vs hull belum bisa dinilai final |
| H3 | Sherman v2: hull/dek mungkin terlalu rendah | **tanpa sumber**, kesan dari foto | Belum ditindaklanjuti |

Ketiganya butuh keputusan Nanda sebelum disentuh.

## 6. Ringkasan rekomendasi

| Tank | Pilihan | 48 px cakram | 32 px | Level bukti |
|---|---|---|---|---|
| Panzer IV | **B** | 0/8 → 7/8 | gagal | C (1 foto) + A tersier, cek silang +0,4 % |
| T-34 | **A** | 1/5 → 5/5 | 3/5 (sama) | A tersier; posisi a.3 tetap |
| Sherman | **G2-B** | 0/6 → 6/6 | **6/6** | A primer (sabuk) + C (1 foto) |

Langkah berikut hanya setelah review visual Nanda. Integrasi produksi belum dibahas.
