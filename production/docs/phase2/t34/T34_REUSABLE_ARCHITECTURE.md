# Arsitektur Konstruksi Kendaraan yang Bisa Dipakai Ulang (Batch 1, blueprint)

Tujuan: T-34 jadi kasus pertama dari resep umum. Core tidak boleh tahu soal WWII. Pengetahuan WWII cukup dimuat sebagai data di content pack (sesuai prinsip Phase 1). Belum ada kode; ini rancangan untuk v3-lab.

## 1. Prinsip

1. **Spesifikasi → solver → renderer.** Dimensi dan relasi ditulis sebagai data. Solver menghitung posisi per frame. Renderer hanya menggambar. Ini menggantikan pola sekarang (titik poligon ditulis langsung di komponen React).
2. **Setiap angka punya provenance**: `{value, unit, kind: M|S|D|F|H, source_id}`. Validator menolak angka tanpa sumber, kecuali yang ditandai `kind: "H"` (dan itu muncul di laporan).
3. **Satu tanah.** Kontak dibaca dari fungsi tanah yang sama dengan yang digambar layer environment.
4. **Efek menempel ke node** (kilatan → ujung laras, debu → kontak track).
5. v1/v2 tidak disentuh; spec baru hidup berdampingan.

## 2. Skema spesifikasi (usulan)

```jsonc
// production/packs/ww2/vehicles/t34_43.spec.json  (contoh, angka dari register)
{
  "id": "t34_43", "variant": "T-34/76 obr. 1943, turret heksagonal, F-34", "subvariant": {"cupola": false},
  "frame": {"units": "cm", "origin": "ground_center", "forward": "+x", "up": "-y"},
  "dims": {
    "hull_length": {"value": 592, "kind": "S", "src": "R3"},
    "overall_length": {"value": 662, "kind": "S", "src": "R3"},
    "height": {"value": 252, "kind": "S", "src": "R3", "note": "termasuk kubah? belum pasti"}
  },
  "hull": {"profile": [[x, y], ...], "plates": [{"name": "glacis_upper", "angle_from_vertical": {"value": 60, "kind": "S", "src": "R3"}}]},
  "turret": {"ring_center": {"x": null, "kind": "gap"}, "profile": [...], "yaw_range": [-180, 180]},
  "gun": {"trunnion": [x, y], "length_total": {"value": 316.2, "kind": "S", "src": "R3"},
          "elevation": {"min": -5, "max": 25, "kind": "S", "src": "R3"}, "recoil": {"value": null, "kind": "gap"}},
  "running_gear": {
    "type": "tracked",
    "road_wheels": [{"x": null, "r": {"value": 41.5, "kind": "S", "src": "R3"}, "arm": {"pivot": null, "length": null}}],
    "sprocket": {"position": "rear", "kind": "M", "src": "R1", "r_pitch": null},
    "idler": {"position": "front", "kind": "M", "src": "R1", "r": null},
    "return_rollers": [], "track": {"width": 55, "links": 74, "pitch": null, "top_run": "rests_on_wheels"}
  },
  "materials": {"slots": ["hull", "gear", "track", "highlight"]},
  "views": ["side"], "glyph": {"min_px": 0, "max_px": 64, "profile": [...]}
}
```

`null` + `kind: "gap"` adalah keadaan sah. Solver memakai fallback dan melaporkan gap itu di lembar audit.

## 3. Generik vs spesifik kendaraan

| Bagian | Generik (core, `src/engine/vehicles/`) | Spesifik (pack) |
|---|---|---|
| Frame & satuan | cm, origin tanah, forward +x, flip | — |
| Hull | renderer poligon/pelat, highlight dari sudut pelat | profil, sudut pelat, detail (tangki, kotak) |
| Turret | node yaw + pivot cincin, foreshortening samping | profil turret, posisi cincin, kubah/palka |
| Gun | trunnion, elevasi terbatas, recoil sepanjang sumbu, kilatan di ujung | panjang, batas elevasi, kurva recoil |
| Running gear | tipe `tracked` / `wheeled` / `halftrack`; solver kontak, suspensi (offset / lengan ayun / bogie), track builder (tangent hull + sag) | jumlah/posisi roda, r, sproket depan/belakang, roller balik, pitch |
| Motion profile | advance, reverse, turn, idle, fire (dalam cm/s; km/h hanya konversi di pack) | kecepatan default, batas |
| Material | slot warna + tone/haze/rim/shadow | palet faksi |
| Glif peta | renderer siluet sederhana per ukuran | profil glif |
| Validator | dims vs ref (toleransi), sudut pelat, kontak ≤0,5 cm, slip ≤1%, tembus tanah ≤0,5 cm, provenance lengkap | ambang khusus kalau perlu |

Tidak ada yang WWII-spesifik di kolom generik. Kereta perang kuno, truk, traktor artileri, atau tank modern masuk lewat `running_gear.type` dan data pack.

## 4. Pipa per frame

```
spec + motion state (s, v, yaw, elev, fireTimes) + ground(x_world)
  → suspension solve (W_i per roda)      → chassis pitch/heave dari kontak
  → track build (run bawah, run atas, busur)  → fase track = s mod pitch
  → turret/gun transforms                 → efek menempel ke node
  → SVG (layer order dari spec)           → metrics hook (audit mode)
```

## 5. Integrasi dengan engine yang ada

| Titik | Sekarang | Perubahan yang diperlukan |
|---|---|---|
| `ActorProps` | `t,x,y,px,flip,props,moving,speedCmS,distCm,flags` | tambah opsional `ground?: (xWorld) => y`, `reverse?` (tanpa merusak aktor lama) |
| Pack wrapper | tidak oper `fireTimes`, abaikan `terrain` | oper flag profil ke spec renderer |
| `assets.json` | `references: []` | isi `references` dengan ID register, `size_cm` dari spec |
| Registry/validate | cek skema aset | tambah cek provenance spec |

## 6. Verifikasi (definisi lulus per kendaraan)

1. Lembar anatomi otomatis: profil kode di atas kotak referensi (seperti `t34_v1_v2_reference.png`).
2. Metrik JSON: kontak, slip, tembus tanah, dims vs ref.
3. Uji 3 ukuran (900/240/48 px).
4. Before/after terhadap baseline v2.
5. Persetujuan visual Nanda sebelum mengganti aset apa pun.
