# B2-05 — Spesifikasi Varian D: Glif Peta (dikenali di ±48 px)

Status: **spesifikasi, belum diimplementasikan.** Tidak mengganti `Counter` di `src/conquer/mapkit.tsx` (Counter tetap untuk simbol unit). Glif adalah komponen terpisah.

## 1. Dua glif, satu sumber data

| Glif | Untuk | Bisa menunjukkan | Tidak bisa |
|---|---|---|---|
| **D-side** (siluet samping) | ikon di peta/diorama 32–64 px, kartu unit | arah hull (kiri/kanan), siluet khas T-34 | arah turret selain searah/berlawanan hull |
| **D-top** (tampak atas) | panah/penanda gerak di peta | arah hull (360°), **yaw turret**, arah meriam | ciri siluet samping |

Alasan dua glif: tugas meminta uji orientasi turret dan arah meriam. Di tampak samping, yaw turret hanya terbaca sebagai foreshortening dan tidak terbaca di 48 px. Tampak atas memisahkan hull dan turret dengan jelas.

Keduanya **diturunkan** dari spec A (B2-04), lalu disederhanakan dengan aturan stilisasi tertulis (§3). Tidak ada klaim historis baru.

## 2. Data sumber (dari spec A + register)

| Data | Nilai | Kind |
|---|---|---|
| panjang hull / total | 592 / 662 cm | S |
| lebar | 300 cm | S |
| cincin turret | 142,5 cm | S |
| pusat turret | +47 cm dari tengah hull | F |
| ujung laras | +366 cm | D |
| ritme roda (5, celah ke-2/3 dari depan lebih lebar) | B2-04 | F |
| glacis panjang 30° | S | S |

Skala 48 px untuk panjang total 662 cm → **0,0725 px/cm**:
- roda jalan ≈ 6 px;
- laras menjorok dari hidung ≈ 5 px;
- dari pusat turret ke ujung laras ≈ 23 px;
- setengah lebar hull ≈ 11 px.

## 3. Aturan stilisasi (dicatat sebagai `kind: "H-style"`, bukan data sejarah)

| Aturan | Nilai | Alasan |
|---|---|---|
| tebal laras minimum | 1,5 px di ukuran render | laras asli ≈ 0,6 px, akan hilang |
| roda | 5 tonjolan di tepi bawah, tanpa jari-jari | detail jari-jari hilang di bawah 10 px |
| sproket/idler | tidak digambar terpisah | sudah terwakili ujung track |
| glacis | sudut dipertahankan (30°) | ciri utama T-34 (hidung miring panjang) |
| turret D-side | trapesium heksagonal, tanpa palka; kubah hanya kalau `roof = "hatch+cupola"`, digambar sebagai 1 tonjolan ≥2 px | konsisten dengan K1 |
| D-top | hull = persegi panjang terpotong di depan; turret = lingkaran/heksagon; laras = garis tebal | |
| warna | 1 isi + 1 garis tepi kontras (rasio kontras ≥ 3:1 terhadap latar peta) | terbaca di atas peta |
| titik pivot D-top | pusat turret (+47) untuk yaw turret; pusat hull untuk heading | |

## 4. Uji pengenalan

### Otomatis (masuk `t34_v3d_metrics.json`)

| Uji | Cara ukur | Lulus |
|---|---|---|
| T1 arah hull (D-side) | rasterisasi 48 px. Bandingkan profil tinggi 20% ujung depan vs belakang (indeks asimetri). Flip harus membalik tandanya | asimetri ≥ 0,15 dan tanda konsisten pada 4 kondisi (normal, flip, terang, gelap) |
| T2 yaw turret (D-top) | render yaw 0/45/90/135/180°. Ukur sudut garis laras dari piksel (PCA piksel laras di luar outline hull) | galat sudut ≤ 10° pada kelima yaw |
| T3 arah meriam | piksel laras yang berada di luar outline hull | ≥ 4 px pada yaw 0°, ≥ 10 px pada yaw 90° |
| T4 siluet khas | XOR siluet 48 px antara D-side T-34 dan glif Sherman/Panzer IV (diturunkan dengan aturan yang sama dari `Vehicles2.tsx`) | beda ≥ 15% luas siluet (**ambang usulan, H**) |
| T5 stabil ukuran | render 32 / 48 / 64 px | T1–T3 lulus di 48 dan 64; di 32 dilaporkan saja |

### Visual (Nanda, wajib sebelum dipakai)

- Satu lembar 48 px berisi 12 glif acak (arah, yaw, flip) tanpa label. Nanda menjawab arah hull dan arah meriam. Lulus kalau 12/12 benar. Kunci jawaban ada di halaman kedua lembar.
- Lembar berdampingan T-34 / Sherman / Panzer IV di 48 px di atas potongan peta asli.

## 5. Antarmuka

```ts
// usulan, belum ada kode
type GlyphProps = {
  view: "side" | "top";
  sizePx: number;          // panjang total dalam px
  headingDeg?: number;     // top: 0 = timur
  turretYawDeg?: number;   // top: relatif hull
  flip?: boolean;          // side
  roof?: "2hatch" | "hatch+cupola";
  tone: { fill: string; edge: string };
};
```

Tidak butuh perubahan engine untuk prototipe. Pemakaian di MapLayer baru dibahas setelah lulus uji dan disetujui.

## 6. Ketergantungan

- Spec A §2.1–2.4 (geometri sumber). D boleh dimulai dengan nilai A sekarang. Kalibrasi foto ortogonal nanti mungkin menggeser tinggi turret ±1 px di 48 px. Dampaknya kecil.
- Uji T4 butuh glif Sherman/Panzer IV dari aturan yang sama. Ini hanya pembanding uji, **bukan aset baru**.
