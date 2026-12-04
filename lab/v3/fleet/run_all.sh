#!/bin/bash
# lab/v3 fleet — jalankan seluruh pipeline lalu watchdog. Pakai: bash lab/v3/fleet/run_all.sh SCR [vehicle ...]
# SCR = folder scratch yang berisi fleet/refs/<id>.jpg (gambar referensi berlisensi, tidak pernah di-commit).
set -euo pipefail
cd "$(dirname "$0")/../../.."
SCR="$1"; shift || true
python3 lab/v3/fleet/masks.py "$SCR" "$@" > /dev/null
python3 lab/v3/fleet/measure.py "$SCR" "$@"
python3 lab/v3/fleet/geom.py "$SCR" "$@" > /dev/null
node lab/v3/fleet/render_fleet.mjs
python3 lab/v3/fleet/review_fleet.py "$SCR" > /dev/null
python3 lab/v3/fleet/watchdog.py
