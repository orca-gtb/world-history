# T-34/76 — Resep Gerak (Batch 1, analisis; TIDAK diimplementasikan)

Bukti visual: `t34_motion_strip.png` (6 frame jarak 0–200 cm, zoom roda belakang, 6 frame recoil). Metrik: `t34_metrics.json`.

## 1. Status per kanal (implemented / statis / rencana)

| Kanal | v2 sekarang | v1 sekarang | Status |
|---|---|---|---|
| Hull: translasi | engine `move_path` (ActorLayer L13–20) | posisi dari Diorama | **Implemented** |
| Hull: bounce + pitch | `translate(0, −(b0+b4)·0,18)`, `rotate((terr(200+d) − terr(−200+d))·0,08 @ (0,−60))` — maks 1,88 cm / 0,22° | tidak | Implemented, **tidak fisik** (faktor 0,18 dan 0,08 ad hoc, tidak diturunkan dari posisi roda) |
| Track | path statis + dash bergerak 1:1 | statis | Tekstur implemented; **bentuk statis** |
| Roda jalan | rotasi `d/41` rad, offset vertikal `0,6·terr` | rotasi dari pemanggil | Implemented |
| Sproket / idler | rotasi ×0,9 / ×1,1 | statis | Implemented, laju salah |
| Suspensi | offset vertikal per roda | tidak | Placeholder (bukan lengan Christie) |
| Traverse turret | — | — | **Tidak ada** |
| Elevasi laras | −0,9° tetap | 0 | **Statis** |
| Recoil | translate 20·rr cm, elevasi −0,5·rr° | 24·e^(−9t) cm | Implemented (panjang recoil tanpa sumber) |
| Belok | — | — | **Tidak ada** (engine hanya flip sprite) |
| Mundur | — | — | **Tidak ada** (path ke kiri = tank berbalik, bukan mundur) |
| Penyajian relatif kamera | `px` dari layer scale, flip otomatis | `s`, `dir` | Implemented (samping saja) |

## 2. Masalah yang terukur

| Metrik | Nilai | Target (P3/R1 §7 kontak) | Lulus |
|---|---|---|---|
| Offset roda vs track statis | maks 3,36 cm | ≤ 0,5 cm | ✗ |
| Tepi bawah track tembus tanah | maks 4,67 cm (2 cm sudah saat diam) | ≤ 0,5 cm | ✗ |
| Track melayang | maks 0,62 cm | ≤ 0,5 cm | ✗ (tipis) |
| Slip roda jalan v2 | 0% | ≤ 1% | ✓ |
| Slip roda v1 (Diorama) | 3,1% | ≤ 1% | ✗ |
| Slip sproket v2 | 1 − 0,9/1,108 = 18,8% | ≤ 1% | ✗ |
| Slip idler v2 | 1 − 1,1/1,323 = 16,9% | ≤ 1% | ✗ |
| Medan bump vs tanah yang digambar | `terr()` tidak digambar di layer mana pun | bump harus berasal dari tanah yang terlihat | ✗ |

## 3. Hierarki komponen dan pivot yang diusulkan

```
VehicleRoot            translate(x_world, y_ground) · scale(px·flip, px)
└─ Chassis             translate(0, heave) · rotate(pitch @ P_cg)        ← dihitung dari kontak roda
   ├─ Hull             (statis terhadap Chassis)
   ├─ RunningGear[side]
   │  ├─ SuspensionArm[i]   rotate(θ_i @ A_i)     A_i = pivot lengan di hull
   │  │  └─ RoadWheel[i]    rotate(φ_road @ W_i)  W_i = A_i + L_arm·(cos θ_i, sin θ_i)
   │  ├─ Sprocket (belakang) rotate(φ_spr @ S)
   │  ├─ Idler (depan)       rotate(φ_idl @ I)
   │  └─ Track              path = f(W_i, S, I, ground), fase = s mod pitch
   └─ TurretRing        @ R (pusat cincin di atap hull)
      └─ Turret         yaw ψ (tampak samping: ganti siluet/foreshortening)
         └─ GunMount    rotate(elev @ G_trunnion)
            └─ Barrel   translate(−recoil(t) sepanjang sumbu laras)
Efek (debu, asap, kilatan) menempel ke node: kilatan → ujung Barrel, debu → kontak track belakang
```

Aturan: tiap efek ditempel ke node yang menggerakkannya (kilatan v2 sekarang lepas dari Chassis).

## 4. Matematika

Notasi: `v` kecepatan maju (cm/s), `s = ∫v dt` jarak tempuh (cm, bisa negatif saat mundur), `r` jari-jari.

**Rotasi roda (tanpa slip)**
- Roda jalan: `φ_road = s / r_road`
- Sproket: `φ_spr = s / r_spr_pitch` (jari-jari lingkar pitch, bukan tepi luar)
- Idler: `φ_idl = s / r_idl`
- Contoh v2: r 41 / 37 / 31 → faktor 1 / 1,108 / 1,323 terhadap roda jalan (kode: 1 / 0,9 / 1,1).

**Track**
- Fase tekstur: `phase = s mod p`. `p` = pitch mata rantai (`n/a`, R1 memberi 74 mata rantai; panjang total track belum diketahui). Dash v2 sekarang periode 12 cm tanpa dasar.
- Di frame hull, run bawah bergerak −v, run atas +v (v2 sudah benar).
- Bentuk: run bawah = garis singgung bawah roda yang menyentuh tanah. Run atas = bertumpu di puncak roda, melengkung (R1: "middle part … rest on top of the bogie wheels"), tanpa roller balik. Ujung = busur di sproket (belakang) dan idler (depan).

**Suspensi Christie (tampak samping)**
- Roda i punya pivot lengan `A_i`, panjang `L`, sudut `θ_i`. Pusat roda `W_i = A_i + L·(cos θ_i, sin θ_i)`.
- Kontak: `W_i.y + r = y_ground(x_i)`, dengan `θ_i` dibatasi `[θ_min, θ_max]`. Nilai `L` dan langkah: `n/a`, perlu gambar.
- Fallback tanpa data lengan: offset vertikal murni `Δy_i = clamp(y_ground(x_i) − y_rest, ±travel)`. Track **wajib** dibangun ulang dari `W_i`.

**Pitch dan heave hull dari kontak** (menggantikan faktor 0,18/0,08)
- Regresi garis pada titik kontak roda `(x_i, y_ground(x_i))`: `pitch = atan(slope)`, `heave` = rata-rata tinggi sisa setelah offset suspensi.
- Sumber `y_ground` harus **sama** dengan tanah yang digambar layer environment, dalam koordinat dunia (`x_world + x_i·px`).

**Belok (skid steer)**
- Lebar jejak `B ≈ 3,00 − 0,55 = 2,45 m` (D, dari R3; dari tepi ke tepi, bukan tengah track → tandai estimasi).
- `v_luar = v + ω·B/2`, `v_dalam = v − ω·B/2`. Belok di tempat: `v = 0`, track berlawanan arah.
- Tampak samping: belok = perubahan yaw → butuh siluet 3/4/depan atau transisi singkat. Track kiri/kanan yang terlihat berputar dengan laju berbeda.

**Mundur**
- `v < 0`: `s` turun, semua `φ` negatif, run bawah bergerak maju di frame hull, debu di depan track belakang mengecil. Orientasi **tidak** di-flip.
- Engine sekarang mem-flip otomatis kalau path ke kiri (ActorLayer L19, L22). Butuh flag `reverse: true` di profil supaya hadap tetap dan `s` negatif.

**Turret dan laras**
- Traverse `ψ` (0 = searah hull). Tampak samping: panjang laras terlihat `L_b·cos ψ`, siluet turret berganti. Sumber panjang laras F-34 41,5 kal = 3162 mm (S).
- Elevasi `ε ∈ [−5°, +25°]` (S) di pivot trunnion.
- Recoil `x_r(t)` di sepanjang sumbu laras: bentuk `naik cepat → luruh` dari v2 bisa dipakai. Amplitudo `n/a`, v2 = 20 cm tanpa sumber.

**Penyajian relatif kamera**
- Semua besaran dalam cm. Konversi layar hanya di root (`px`).
- Kamera menggeser `x_world`, dan `y_ground` dibaca di koordinat dunia. Dengan begitu bump tetap menempel ke tanah walau kamera bergerak (aturan CLAUDE.md: kamera meluncur, zoom hanya momen penting).

## 5. Profil gerak yang diusulkan (data, bukan kode)

| Profil | Parameter | Catatan |
|---|---|---|
| `vehicle_advance` (ada) | + `reverse`, + `terrain` benar-benar dipakai, + `fire_times` | perbaikan integrasi |
| `vehicle_turn` | `yaw_from`, `yaw_to`, `rate` | butuh siluet 3/4 |
| `vehicle_fire` | `times`, `traverse`, `elevation` | sekarang tidak tersambung |
| `vehicle_idle` (ada) | + getar mesin kecil | — |

Tidak ada perubahan kode di batch ini. Semua angka `n/a` di atas harus diisi dari sumber sebelum v3-lab.
