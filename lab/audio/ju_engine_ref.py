"""lab/audio/ju_engine_ref.py — render mesin Ju 87 saja (tanpa sirene) dengan mesin cocok-referensi, spasial seperti air3. LAB SAJA.
Pakai: python3 lab/audio/ju_engine_ref.py audio_scene.json OUT.wav  (lalu: siren_v2.py ... OUT_v3.wav OUT.wav)"""
import json, sys, os
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import air3

sc = json.load(open(sys.argv[1])); n = int(sc["dur"] * air3.SR); out = np.zeros((2, n)); depth = float(sc["depth"])
for k, tr in enumerate(sc["tracks"]):
    if tr["id"] == "ju87d5": air3.render_track(out, dict(tr, siren=False), n, depth, k + 1)
out = out / np.abs(out).max() * 0.9; wavfile.write(sys.argv[2], air3.SR, (out.T * 32767).astype(np.int16)); print("ok", sys.argv[2])
