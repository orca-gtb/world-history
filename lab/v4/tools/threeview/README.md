# Alat cek siluet vs 3-view (Me 262 v6, 14 Des 2026)

Gambar referensi TIDAK di-commit (aturan repo). Unduh ulang ke `<dir>/ref3v/` (abu-abu di atas putih, lebar 1280):
| File | Sumber (Wikimedia Commons) | Lisensi |
|---|---|---|
| me262.png | Messerschmitt_Me_262_Schwalbe_3d_drawing.svg | cek halaman file |
| b17g.png | Boeing_B-17G_Flying_Fortress_3-view_line_drawing.svg (Kaboldy) | CC BY-SA 3.0 |
| p51d.png | North_American_P-51D_Mustang_3-view_line_drawing.png | PD (US mil) |
| mosq.png | De_Havilland_Mosquito_Mk_IX_3-view_line_drawing.svg | cek halaman file |
| typh.png | Hawker_Typhoon_3-view.svg | cek halaman file |
Commons membatasi laju (429): pakai ukuran thumbnail standar dan jeda 40–45 dtk antar unduhan.

1. `python3 trace.py <dir> [nama...]` → `tr_<g>.json` (titik dalam meter, hidung = 0) + `tr_<g>.png` (cek visual). Atur `crop`, `nose`, `len`, `erase`, `wipe`, `rot` di `trcfg.json`.
2. `python3 build_g.py <dir>` → `G_new.json` (P-51 difit tangan, Tempest V diturunkan dari Typhoon).
3. `python3 overlay.py <dir>` → `ov2_<g>.png` (siluet merah di atas 3-view).
Me 262 di `kit.tsx` difit tangan per komponen (badan, nasel, sayap, ekor, kanopi) karena `blueprint.tsx` memakai komponen terpisah.
