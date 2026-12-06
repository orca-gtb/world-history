"""lab/audio/pov.py — audio adegan POV musuh (konvoi Soviet diserang Kette Ju 87). LAB SAJA.
Arahan Nanda (6 Des 2026): audiens diposisikan sebagai MUSUH yang diserang.
  * Mesin Stuka KHUSUS = eng_b (model cocok-referensi, ref3) pada pitch aslinya (~71 Hz lintas-bilah), dihaluskan:
    lowpass lembut + saturasi halus, lalu dipoles derau bernada (derau pita sempit yang mengikuti harmonik lintas-bilah
    + rengekan baling-baling) supaya raungannya khas & mudah diingat. Pesawat lain tetap memakai mesin umum (eng_a).
  * Datang (incoming): jarak lateral dinamis dari scene (makin dekat makin keras, Doppler fisik dari air3).
  * Melesat di atas kepala: semburan udara (whoosh) yang memuncak saat jarak terdekat, terang saat mendekat, gelap saat menjauh.
  * Yang tertinggal: gema panjang gelap pada bus pesawat (pantulan barisan pohon 0,35 dtk + ekor ±1,6 dtk).
  * Filter gelap (SEMUA bunyi adegan): bass +3 dB, treble diredam, saturasi halus, reverb gelap, drone tegang (detik kecil
    55/58,3 Hz + sub 38 Hz) yang membengkak sampai bom pertama lalu putus, dan efek "telinga budek" (lowpass 700 Hz) sesaat
    setelah ledakan pertama.
Tidak memakai sampel referensi: hanya parameter engine_match_params.json. Bom, flak, dll. tetap dari air3.build().
Pakai: python3 lab/audio/pov.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR NAMA
       python3 lab/audio/pov.py score REF_DIR   (ukur kemiripan mesin Stuka yang dipoles vs eng_b referensi)"""
import json, os, sys, subprocess
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
import engine_ref
import air3
from air2 import up, C
from mixer import _w

SR = S.SR
F0_B = None


def _f0b():
    global F0_B
    if F0_B is None: F0_B = engine_ref.loop("eng_b")[1]
    return F0_B


def narrow_noise(fc, bw, n, seed):
    """derau pita sempit yang pusatnya mengikuti fc(t): derau kompleks low-pass (lebar bw) digeser ke fc"""
    g = np.random.default_rng(seed); sos = signal.butter(2, max(bw, 2.0), fs=SR, output="sos")
    z = signal.sosfilt(sos, g.standard_normal(n)) + 1j * signal.sosfilt(sos, g.standard_normal(n))
    ph = 2 * np.pi * np.cumsum(fc) / SR; y = np.real(z * np.exp(1j * ph)); return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def stuka_engine(n, ratio, seed=0, polish=0.35):
    """ratio: rasio terhadap Jumo 211J (dari air3). Dipetakan ke pitch asli eng_b (lintas-bilah ~71 Hz)."""
    ratio = np.asarray(ratio, float) * np.ones(n); r_b = ratio * _f0b() / engine_ref.JUMO_BPF
    y = engine_ref.engine(n, r_b, seed, name="eng_b")
    y = S.lp(y, 4200); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-12)
    y = np.tanh(0.55 * y) / 0.55                                                   # haluskan puncak kasar (saturasi lembut)
    fb = r_b * engine_ref.JUMO_BPF                                                 # frekuensi lintas-bilah sesaat
    tone = sum(w * narrow_noise(k * fb, 0.035 * k * fb.mean() / 2, n, seed * 31 + k) for k, w in ((1, 1.0), (2, 0.75), (3, 0.5), (4, 0.35)))
    whine = narrow_noise(8 * fb, 0.06 * 8 * fb.mean() / 2, n, seed * 31 + 9) * 0.45   # rengekan baling-baling
    pn = tone + whine; pn = pn / (np.sqrt(np.mean(pn ** 2)) + 1e-12)
    out = y + polish * pn; return out / (np.sqrt(np.mean(out ** 2)) + 1e-12)


def flyby(tr, n, depth, seed):
    """semburan udara saat pesawat lewat dekat; terang saat mendekat, gelap saat menjauh; ikut jeda tempuh suara"""
    x, y, v, r, dl = air3.geometry(tr, depth)
    dpos = np.clip(np.arange(n) - up(dl, n) * SR, 0, n - 1); R = up(r, n); V = up(v, n)
    dr = np.gradient(R) * SR; appr = np.clip(-dr / np.maximum(V, 1), -1, 1)           # +1 mendekat, -1 menjauh
    g = np.random.default_rng(seed); nz = g.standard_normal(n)
    hi, lo = S.bp(nz, 1800, 7000), S.bp(nz, 180, 1500)
    src = (lo + hi * np.clip(0.5 + 0.6 * appr, 0.1, 1.1)) * (V / 130) ** 2
    src = np.interp(dpos, np.arange(n), src)
    a = src * 0.5 * (45.0 / np.maximum(R, 25)) ** 1.6
    pan = np.clip(up(x / np.maximum(r, 1), n), -0.95, 0.95)
    return np.stack([a * np.cos((pan + 1) * np.pi / 4), a * np.sin((pan + 1) * np.pi / 4)])


def dark_reverb(x, seed, tail=1.6, lp=2400, pre=0.06, slap=0.35):
    g = np.random.default_rng(seed); m = int((tail * 2.2 + pre) * SR); t = np.arange(m) / SR
    out = []
    for ch in range(2):
        ir = g.standard_normal(m) * np.exp(-t / (tail / 6.9) * 1.0) * (t > pre); ir = S.lp(ir, lp)
        k = int((pre + slap) * SR); ir[k:k + 64] += 0.6 * np.hanning(64) * np.sign(ir[k] + 1e-9) * np.abs(ir).max()
        ir /= np.sqrt((ir ** 2).sum()) + 1e-12
        out.append(signal.fftconvolve(x[ch], ir)[:x.shape[1]])
    return np.array(out)


def shelf(x, fc, db, kind):
    sos = signal.butter(2, fc, btype="low" if kind == "low" else "high", fs=SR, output="sos")
    return x + (10 ** (db / 20) - 1) * signal.sosfiltfilt(sos, x, axis=-1)


def drone(n, t_hit, seed):
    t = np.arange(n) / SR; g = np.random.default_rng(seed)
    sw = np.clip((t - 1.0) / max(t_hit - 1.0, 1), 0, 1) ** 2.2 * (t < t_hit) + 0.18 * (t >= t_hit + 1.5) * np.clip((t - t_hit - 1.5) / 2, 0, 1)
    saw = lambda f: sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 7))
    d = S.lp(saw(55.0) + saw(58.27) * 0.9, 420) * 0.5 + np.sin(2 * np.pi * 38 * t) * 0.9
    d = d * (1 + 0.25 * np.sin(2 * np.pi * 0.37 * t)) + S.lp(g.standard_normal(n), 120) * 0.6
    d = d * sw; return np.stack([d, np.roll(d, int(0.011 * SR))])


def dark_chain(mix, t_hit, seed=5):
    n = mix.shape[1]
    y = shelf(mix, 150, 3.0, "low"); y = shelf(y, 2500, -5.0, "high"); y = np.array([S.lp(c, 6500) for c in y])
    s = np.abs(y).max() + 1e-12; y = np.tanh(1.4 * y / s) / np.tanh(1.4) * s               # saturasi halus
    y = y + 0.18 * dark_reverb(y, seed, tail=2.2, lp=1800, pre=0.03, slap=0.0)
    y = y + drone(n, t_hit, seed + 1) * 0.06 * np.sqrt(np.mean(y ** 2)) / 0.06
    # "telinga budek" setelah ledakan pertama: campur ke versi lowpass 700 Hz, pulih ±1,8 dtk
    t = np.arange(n) / SR; m = np.where(t < t_hit, 0, np.exp(-np.clip(t - t_hit - 0.15, 0, None) / 0.9)) * np.clip((t - t_hit) / 0.03, 0, 1)
    muff = np.array([S.lp(c, 700) for c in y]) * 1.25
    return y * (1 - 0.85 * m) + muff * 0.85 * m


def main():
    if sys.argv[1] == "score": return score(sys.argv[2])
    sc = json.load(open(sys.argv[1])); video, OUT, NAME = sys.argv[2], sys.argv[3], sys.argv[4]; os.makedirs(OUT, exist_ok=True)
    D = sc["dur"]; n = int(D * SR); depth = float(sc["depth"])
    air3.ENGINE_BY_ID["ju87d5"] = stuka_engine
    planes = np.zeros((2, n)); rest = air3.build(sc, track_bus=planes)
    for k, tr in enumerate(sc["tracks"]): planes += flyby(tr, n, depth, 60 + k)
    planes = planes + 0.45 * dark_reverb(planes, 11)                                    # yang tertinggal setelah lewat
    env = np.stack([S.wind(D, 6), S.wind(D, 9)])[:, :n] * 0.05 * np.sqrt(np.mean(rest ** 2)) / 0.05 * 0.25
    t_hit = min(b["t"] + b["ti"] for b in sc["bombs"])
    mix = dark_chain(2.2 * planes + rest + env, t_hit)                                  # +7 dB: raungan lewat kepala hampir setara ledakan (POV diserang)
    wav = f"{OUT}/{NAME}_air.wav"; mix = mix / (np.abs(mix).max() + 1e-9) * 0.9; _w(wav, mix)
    js = f"{OUT}/{NAME}_mix.json"; json.dump({"dur": D, "audio": [{"file": os.path.abspath(wav), "stereo": True, "bus": "weapon", "t": 0}], "no_env": True}, open(js, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "demo_arty.py"), js, video, OUT, NAME], check=True)


def score(ref_dir):
    import stuka_match as M
    import engine_match  # noqa: F401  (mengisi M.SEGS untuk eng_b)
    ref = M.load(os.path.join(ref_dir, "ref3.wav"), 3.3, 9.0); n = len(ref)
    for pol in (0.0, 0.2, 0.35, 0.5):
        y = stuka_engine(n, np.full(n, engine_ref.JUMO_BPF / _f0b() * _f0b() / engine_ref.JUMO_BPF), 0, polish=pol) if pol else None
        if y is None: y = engine_ref.engine(n, np.full(n, _f0b() / engine_ref.JUMO_BPF), 0, name="eng_b")
        q = M.score(ref, y, 62, 80); print(f"polish {pol}: skor {q['skor']:.1f}  " + " ".join(f"{k}={v:.3f}" if isinstance(v, float) else f"{k}={v}" for k, v in q.items() if k != "skor"))


if __name__ == "__main__":
    main()
