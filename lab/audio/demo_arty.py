"""lab/audio/demo_arty.py — mix suara demo baterai artileri (lab/v4/artillery/demo_scene.json) + mux ke video senyap.
Tanpa narasi, jadi tidak lewat penjaga-VO mixer.py; yang dijaga: komando kru tetap terdengar di atas tembakan
(ducking latar -6 dB saat komando aktif), LUFS -14 ±1, true peak <= -1 dBTP. LAB SAJA — semua aset ElevenLabs lisensi pending.
Pakai: python3 lab/audio/demo_arty.py SCENE.json VIDEO_SENYAP.mp4 OUTDIR [NAMA]  (juga dipakai demo infanteri: lab/v4/infantry/inf_demo.json)"""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import synth as S
from mixer import sample, pan2, place, fades, env_follow, band_db, _w, _lufs, _tp
import subprocess

SR = S.SR


def main():
    sc = json.load(open(sys.argv[1])); video = sys.argv[2]; OUT = sys.argv[3]; os.makedirs(OUT, exist_ok=True)
    NAME = sys.argv[4] if len(sys.argv) > 4 else "demo_arty"
    D = sc["dur"]; N = int(D * SR)
    bus = {k: np.zeros((2, N)) for k in ["vo", "weapon", "impact", "env"]}
    for f in sc["audio"]:
        if f.get("stereo"):   # lapisan stereo jadi (mis. peluru sintetis dengan panning bergerak): tidak di-downmix
            a = subprocess.run(["ffmpeg", "-v", "error", "-i", f["file"], "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
            x2 = np.frombuffer(a, np.float32).reshape(-1, 2).T.astype(np.float64); x2 = x2 / (np.abs(x2).max() + 1e-9) * 0.9 * 10 ** (f.get("gain_db", 0) / 20)
            place(bus[f["bus"]], x2, f["t"], 0.0); continue
        x = sample(f["file"], f.get("ss", 0.0), f.get("dur"), lvl=0.9) * 10 ** (f.get("gain_db", 0) / 20)
        if f.get("lp"): x = S.lp(x, f["lp"])
        place(bus[f["bus"]], fades(pan2(x, f.get("pan", 0.0)), f.get("fi", 0.01), f.get("fo", 0.15)), f["t"], 0.0)
    if not sc.get("no_env"): bus["env"] += np.stack([S.wind(D, 6), S.wind(D, 9)]) * 0.05   # no_env: latar sudah dicampur & difilter pemanggil (pov.py)
    if not sc.get("no_battle_far") and not sc.get("no_env"): bus["env"] += pan2(S.battle_far(D, 7), 0.0) * 0.25   # di udara (dogfight) tanpa gemuruh pertempuran darat
    # ducking latar saat komando (bukan transien senjata yang baru meledak: komando ditaruh di sela tembakan)
    vo = bus["vo"].mean(0); has_vo = bool(np.abs(vo).max() > 1e-4)
    if has_vo:
        ev = env_follow(vo); pres = np.clip(ev / (np.percentile(ev[ev > 1e-4], 50) + 1e-9), 0, 1)
        for b in ["weapon", "impact", "env"]: bus[b] = bus[b] * 10 ** (-6 * pres / 20)
    mix = fades(sum(bus.values()), 0.3, 0.8)
    _w(f"{OUT}/pre.wav", mix); gain = -14.0 - _lufs(f"{OUT}/pre.wav")
    for _ in range(3):   # limiter memangkas transien -> ukur ulang dan koreksi gain (materi ledakan padat)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/pre.wav", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=0", "-ar", str(SR), "-c:a", "pcm_s24le", f"{OUT}/mix.wav"], check=True)
        d = -14.0 - _lufs(f"{OUT}/mix.wav")
        if abs(d) < 0.4: break
        gain += d
    # QC: margin komando vs latar pada pita bicara (300–4000 Hz), hanya saat komando aktif
    qc = {"lufs_I": _lufs(f"{OUT}/mix.wav"), "true_peak_dBTP": _tp(f"{OUT}/mix.wav"), "command_margin_db": "n/a (tanpa komando)"}
    ok_margin = True
    if has_vo:
        hop = int(0.05 * SR); vdb = band_db(vo, hop); bed = sum(bus[b] for b in ["weapon", "impact", "env"]).mean(0); bdb = band_db(bed, hop)
        act = vdb > (vdb.max() - 25); mg = (vdb - bdb)[act]
        qc["command_margin_db"] = {"p5": round(float(np.percentile(mg, 5)), 1), "median": round(float(np.median(mg)), 1), "target_p5": 6.0}
        ok_margin = qc["command_margin_db"]["p5"] >= 6
    qc["pass"] = bool(abs(qc["lufs_I"] + 14) <= 1 and qc["true_peak_dBTP"] <= -1 and ok_margin)
    json.dump(qc, open(f"{OUT}/qc.json", "w"), indent=1); print(json.dumps(qc, indent=1))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", f"{OUT}/{NAME}.mp4"], check=True)
    print("mp4", f"{OUT}/{NAME}.mp4")


if __name__ == "__main__":
    main()
