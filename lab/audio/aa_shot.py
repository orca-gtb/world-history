"""lab/audio/aa_shot.py — satu tembakan AA sintetis dari parameter aa_grain.py (butir per tembakan + dentuman + saturasi). LAB SAJA.
(v2, 6 Des 2026: dulu aa_match.py; diganti setelah koreksi telinga Nanda "vierling terdengar seperti mesin".)
Tidak memuat sampel referensi: hanya angka di aa_grain_params.json. Bunyi latar (bed) referensi dibuang.
Pemetaan kaliber -> cetakan:
  "37" (61-K 37 mm Soviet)  <- flak37  (3,7 cm, kaliber terdekat yang ada referensinya)
  "20" dari sumber darat    <- flak38  (2 cm FlaK 38)
  "20q" (4 laras)           <- vierling_hist
Kaliber tanpa referensi ("12" DShK, meriam pesawat) tetap memakai air.shot lama.
Energi tiap tembakan disamakan dengan air.shot lama untuk kaliber yang sama, supaya keseimbangan mix tidak berubah."""
import json, os
import numpy as np
import aa_match as A
import aa_grain as AG
import synth as S
from air import shot as old_shot

MAP = {"37": "flak37", "20": "flak38", "20q": "vierling_hist"}
_P = None; _CACHE = {}


def _params():
    global _P
    if _P is None: _P = json.load(open(AG.PARAMS))
    return _P


def _base(name, seed):
    key = (name, seed % 8)                       # 8 varian derau per senjata, cukup untuk variasi tanpa biaya besar
    if key not in _CACHE:
        P = dict(_params()[name], bed_on=False)
        y = AG.synth(P, AG.GL, seed=1000 + seed % 8, on=[0.0], amp=[1.0]); _CACHE[key] = y / (np.sqrt(np.mean(y ** 2)) + 1e-12)
    return _CACHE[key]


def aa_shot(seed, cal, dist, ground=True):
    name = MAP.get(cal) if ground else None
    if name is None or name not in _params(): return old_shot(seed, cal, dist)
    g = np.random.default_rng(seed); y = _base(name, seed) * (0.85 + 0.3 * g.random())
    ref = old_shot(seed, "37" if cal == "37" else "20", 0)                      # samakan energi dengan versi lama
    y = y * np.sqrt(np.sum(ref ** 2) / (np.sum(y ** 2) + 1e-12))
    d = float(np.clip(dist / 600, 0, 1)); return S.lp(y, 12000 - 9000 * d)      # makin jauh makin tumpul
