# R4: ukur siluet turret dan hull (4 Des 2026, lab saja, hanya pengukuran)

Pemicu: operator menilai siluet Panzer IV lab lebih mirip Churchill. **Tidak ada geometri yang diubah.** Hull dan turret butuh izin terpisah.

## Metode
- Siluet atas dan masker siluet penuh diambil dari referensi (latar putih, ambang 40) dan dari render aset (alpha). Garis vertikal tipis (antena) dibuang.
- Satuan p = jarak roda di gambar yang sama. Origin = hub roda depan R1, sumbu maju positif. Untuk cm dipakai p aset R3-Hp = 50,2 cm.
- Script: `profile.py`, `sil.py`, `feat_pz4.py`. Gambar referensi ada di scratchpad (`refs2/`) dan tidak di-commit.
- Lembar overlay yang memuat referensi juga tidak di-commit karena berlisensi.

## Panzer IV (P3 = Ausf. H, P1 = Ausf. F2/G)

| Besaran (p, di belakang hub R1) | P3 | P1 | Aset (hull/turret v2) | Selisih aset |
|---|---|---|---|---|
| Turret, ujung depan (h > 4,3 p) | 1,78 | 2,14 | 2,27 | dalam rentang ±0,2 |
| Turret, ujung belakang | 7,00 | 6,86 | 4,78 | **2,1 p (~107 cm) terlalu maju** |
| Panjang turret di atas 4,3 p | 5,22 (termasuk Schürzen turret) | 4,72 (termasuk kotak belakang) | 2,51 | **≈ 50 % dari ref** |
| Pusat kubah komandan | 5,12 | 5,00 | 4,07 | **~1 p (~50 cm) terlalu maju** |
| Lebar kubah (dengan palka) | 1,43 | 1,53 | 0,63 | **≈ 42 %** |
| Tinggi puncak kubah (p di atas tanah) | 5,21 | 5,23 | 4,98 (tanpa periskop "T") | −0,24 p (~12 cm) |
| Tinggi atap turret | 4,56 | 4,58 | 4,59 | cocok |
| Tinggi sumbu laras | ≈3,95 | ≈3,90 | 3,86 | cocok |
| Hidung hull di tinggi 1,4–2,0 p (maju dari R1) | 1,97 | 1,98 | 2,23 | +0,25 p (efek R3-Hp menggeser gear ke belakang) |

Cek silang skala: puncak kubah ref 5,21 p × 50,2–52 = 262–271 cm. Tinggi total Ausf. H = 2,68 m (tersier, `staging_review/PANZER_IV_V2_AUDIT.md`). Jadi skala ref konsisten.

**Schürzen samping (P3 saja, dibaca dari lembar berdampingan, ±0,1 p):**
- Ref: tepi atas ≈3,4 p, tepi bawah ≈0,87 p, membentang dari ≈+1,5 p (di depan R1) sampai belakang.
- Aset: tepi atas 3,03 p, tepi bawah 1,16 p, membentang dari −0,37 p sampai −8,8 p. Satu pelat sengaja dihilangkan.
- Akibatnya sekitar 1,9 p (~95 cm) sisi hull depan tidak tertutup, dan ada celah di tengah.

**Pembacaan tinggi dek hull tidak dipakai.** Di P3, yang terbaca adalah tepi atas Schürzen. Di P1, ada benda di atas dek (kotak, mantlet).

IoU siluet penuh:

| Ref | Aset B | Aset R3-Hp |
|---|---|---|
| P3 | 0,723 | 0,763 |
| P1 | 0,747 | 0,772 |

## Tank lain (IoU siluet penuh)

| Tank | Ref | IoU | Catatan |
|---|---|---|---|
| T-34 (aset A) | T2 | 0,829 | Siluet utama cocok. Tidak ada temuan besar |
| T-34 (aset A) | T3 | 0,850 | Siluet utama cocok |
| T-34 (aset A) | T1 | n/a | Masker gagal: foto berlatar abu-abu |
| Sherman (aset R3-d) | S2 | 0,614 | Turret dan dek aset lebih rendah daripada kedua ref, relatif terhadap jarak bogie P |
| Sherman (aset R3-d) | S3 | 0,671 | Arahnya sama dengan S2. Besarnya belum pasti, lihat di bawah |

Kenapa besar selisih Sherman belum pasti:
- Skala P aset Sherman masih estimasi.
- Rasio D/P antar-ilustrasi tidak sepakat (0,28 vs 0,38).

Untuk menetapkan besarnya, perlu dimensi primer: tinggi total dan panjang hull dari TM.
