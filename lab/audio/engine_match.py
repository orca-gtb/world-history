"""lab/audio/engine_match.py — mesin Ju 87 (Jumo 211) cocok-referensi, memakai ulang model & metrik stuka_match.py. LAB SAJA.
Referensi = 3 short YouTube yang sama dengan referensi sirene (TIDAK di-commit, hanya diukur). Jendela mesin dipilih tanpa sirene
dan tanpa narasi (indeks modulasi bicara <= 0,15):
  eng_a  ref2 0,15-4,4 dtk  dengung mesin berdenyut, f0 ~91 Hz
  eng_b  ref3 3,3-9,0 dtk   Stuka terbang (deru lebar), f0 ~71 Hz
Dikecualikan: ref2/ref3 bagian dengan nada tetap 270/311/498 Hz yang muncul identik di dua video (kemungkinan musik latar),
dan ref1 0-3 / 26-47 dtk (ada narasi).
Pakai: python3 lab/audio/engine_match.py fit|score REF_DIR [OUT_DIR]"""
import os, sys, json
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import stuka_match as M

M.SEGS = [
    ("eng_a", "ref2.wav", 0.15, 4.4, (82, 100), (120, 150)),
    ("eng_b", "ref3.wav", 3.3, 9.0, (62, 80), (100, 140)),
]
M.PARAMS = os.path.join(HERE, "engine_match_params.json")

if __name__ == "__main__":
    if len(sys.argv) < 4: sys.argv.append(os.path.join(HERE, "..", "v4", "out", "audio", "engine_match"))
    M.main()
