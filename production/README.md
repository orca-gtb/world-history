# production/

Mesin produksi episode World History (Phase 3). Repo GitHub: `orca-gtb/world-history` (folder lokal `ww-template`). Mulai dari `docs/PRODUCTION_OPERATIONS_GUIDE.md`.

Menjalankan (dari root repo; tidak ada alias `wh` terpasang):
```
python3 production/tools/wh.py --help
python3 production/tools/selftest.py
```

- `tools/wh.py` CLI, `tools/selftest.py` uji end-to-end (media sintetis, folder sementara)
- `config.json` ambang/aturan, `voice/narrators.json`, `shared/assets.json`
- `templates/episode/` kerangka tiap episode (hasil review QG6 di `07_archive/review.json`, manifest arsip `07_archive/archive.json`), `episodes/` episode nyata (ada satu dummy `wh-000-pilot-dummy`)
- `docs/` arsitektur, panduan operasi, peta artefak lama, laporan implementasi, prosedur episode nyata pertama (`FIRST_REAL_EPISODE.md`)
