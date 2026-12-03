# Peta artefak lama → struktur produksi baru

Adopsi non-destruktif: tidak ada berkas lama yang dipindah, diubah, atau dihapus. Episode lama dibuat ulang sebagai episode baru hanya bila Nanda memutuskan.

| Artefak lama | Lokasi | Setara di struktur baru | Catatan |
|---|---|---|---|
| Entri jurnal data per video | `jurnal/*.md` | `01_research/notes.md` | Tetap sumber rujukan; salin ringkasan bila episode diadopsi |
| Ledger sumber | `longform/source-ledger.md` | `01_research/sources.json` + `claims.json` | Kosakata D/K/I ↔ verified/corroborated/contested/unverified |
| Skema episode Remotion | `src/episodes/schema.ts` | status klaim | Kosakata dipakai ulang |
| VO per video | `vo*/` | `03_voice/audio/` | Tidak dimigrasi |
| Rencana upload | `upload/UPLOAD-PLAN.md` | `06_publish/publish.json` | Tidak dimigrasi |
| Voice Library | `voice-library/` | rujukan ID `HR-xxx` di `voice.json` | Dibaca, tidak ditulis |
| Config narator | CLAUDE.md | `production/voice/narrators.json` | Liam Dale utama |
| Registry HQ | repo `ai-senator-workspace` | `python3 production/tools/wh.py export-hq` | Hanya ekspor; tidak menulis ke HQ |
