# lab/v4 — artileri + infanteri (LAB SAJA)

Batas: tidak mengubah `src/` (rig v2 hanya diimpor), tidak menyentuh registry produksi, tidak ada aset referensi foto yang di-commit. Kendaraan/tokoh Jerman tanpa salib, swastika, rune SS, atau elang. Warna faksi: Jerman abu `#4f565f`, Soviet merah `#7e261f`, Sekutu biru `#2b4a73`.

## Artileri (`artillery/`)
- `gun.tsx`: mesin parametrik tampak samping (cm, titik asal = tanah di bawah as roda): recoil, hop, kilatan, asap.
- `specs.ts`: 22 meriam (12 Jerman, 9 Soviet, bonus BM-13). Dimensi dari Wikipedia (URL per spek), bentuk detail = perkiraan ±10%.
  - Tanpa foto referensi: NbW 42, PM-38, MT-13. Panjang laras PM-38 belum dicek ulang.
- `render_arty.mjs`: `sheet.png` + strip 48/32 px; `--anim` siklus tembak; `--demo` demo baterai 24 dtk (`demo_scene.json`).

## Infanteri (`infantry/`)
- `inf.tsx`: 11 skin lab di atas rig v2 (Schütze, MG-Schütze, mantel, smock kamuflase tanpa lambang, Kanonier; Strelok, Avtomatchik, shinel, Artillerist; US rifleman, US radio) + pose kru (bawa/masukkan peluru via IK).
  - Belum ada: helm Brodie Inggris, art MP 40 (smock sementara pakai Kar 98k).
- `render_inf.mjs`: `sheet.png`; `--demo` demo regu 16 dtk (`inf_demo.json`).

## Jalankan
```
node lab/v4/artillery/render_arty.mjs --demo
python3 lab/audio/demo_arty.py lab/v4/artillery/demo_scene.json lab/v4/out/arty/demo_silent.mp4 out/lab-audio/demo_arty
node lab/v4/infantry/render_inf.mjs --demo
python3 lab/audio/demo_arty.py lab/v4/infantry/inf_demo.json lab/v4/out/inf/demo_silent.mp4 out/lab-audio/demo_inf demo_inf
```
Output ke `lab/v4/out/` dan `out/` (tidak di-commit).
