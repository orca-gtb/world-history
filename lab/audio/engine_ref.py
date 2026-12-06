"""lab/audio/engine_ref.py — "mesin umum" dari model mesin Ju 87 cocok-referensi (engine_match_params.json). LAB SAJA.
Permintaan Nanda (6 Des 2026): semua pesawat pakai karakter mesin Stuka ini, bedanya hanya di pitch.
Cara: satu loop 8 dtk disintesis dari parameter (bukan sampel referensi), lalu diputar dengan laju variabel
(laju = rasio pitch). Basis eng_a (timbre LTAS 0,984 / MEL 0,947 pada pitch asli). Pitch dasar = frekuensi lintas-bilah Jumo 211J (2600 rpm x 0,645 x 3 bilah / 60 = 83,9 Hz);
pesawat lain diskalakan dengan rpm x reduksi x bilah dari tabel ENG (air2.py), lalu beban/kecepatan menggeser sedikit.
Kontur level referensi dibuang (diratakan) supaya bisa diulang tanpa pola yang terdengar."""
import json, os
import numpy as np
import stuka_match as M

HERE = os.path.dirname(os.path.abspath(__file__)); PARAMS = os.path.join(HERE, "engine_match_params.json")
SR = M.SR; BASE = "eng_a"; JUMO_BPF = 2600 * 0.645 * 3 / 60
_LOOP = {}


def loop(name=BASE, dur=8.0, seed=31, pr=1.0):
    """loop mulus (crossfade 0,5 dtk) dengan kontur level rata; pr = rasio pitch harmonik (EQ bodi tetap)"""
    if (name, seed, pr) in _LOOP: return _LOOP[(name, seed, pr)]
    P = dict(json.load(open(PARAMS))[name]); fit_dur = len(P["env"]) * M.EK
    reps = int(np.ceil((dur + 0.5) / fit_dur))
    for k in ("h1", "h2", "noise"):                     # jendela timbre diulang bolak-balik supaya tidak ada lompatan
        w = P[k]; seq = []
        for r in range(reps): seq += (w if r % 2 == 0 else w[::-1])
        P[k] = seq
    for k in ("p1", "p2"):                              # pitch rata = median knot (variasi pitch diatur pemakai)
        tk, v = P[k]; P[k] = [[0.0, dur + 0.5], [float(np.median(v)) * pr] * 2]
    P["env"] = [float(np.mean(P["env"]))] * int(np.ceil((dur + 0.5) / M.EK))
    y = M.synth(P, dur + 0.5, seed); x = int(0.5 * SR); n = int(dur * SR)
    out = y[:n].copy(); fade = np.linspace(0, 1, x); out[:x] = out[:x] * fade + y[n:n + x] * (1 - fade)
    out /= np.sqrt(np.mean(out ** 2)); f0 = float(np.median(json.load(open(PARAMS))[name]["p1"][1]))
    _LOOP[(name, seed, pr)] = (out, f0 * pr); return out, f0 * pr


def engine(n, ratio, seed=0, name=BASE):
    """ratio: array panjang n (rasio pitch terhadap Jumo 211J). Keluaran RMS ~1.
    Pitch digeser dengan laju putar: suaranya sama, hanya lebih tinggi/rendah (permintaan Nanda).
    Catatan uji 6 Des: geser harmonik dengan EQ bodi tetap (loop(pr=...)) malah lebih jauh dari referensi, jadi tidak dipakai."""
    buf, f0 = loop(name, seed=31 + seed % 3); k = JUMO_BPF / f0           # loop -> rasio pesawat
    pos = (np.cumsum(ratio * k) + seed * 7919) % len(buf)
    i = pos.astype(int); fr = pos - i; return buf[i] * (1 - fr) + buf[(i + 1) % len(buf)] * fr
