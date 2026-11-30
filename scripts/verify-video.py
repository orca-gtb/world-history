"""Verifikasi identitas file video SEBELUM dievaluasi (nama, ukuran, md5, resolusi, durasi, fps, luminansi frame 0) dan cocokkan dengan MANIFEST.json.
Dibuat karena R1 dan R2 pernah tertukar. Pakai: python3 scripts/verify-video.py <file.mp4> [manifest.json]"""
import sys, json, hashlib, subprocess, os, numpy as np
f = sys.argv[1]; man = sys.argv[2] if len(sys.argv) > 2 else "assets/ww2/v2/stage1b/MANIFEST.json"
h = hashlib.md5(open(f, "rb").read()).hexdigest(); pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,nb_frames:format=duration,size", "-of", "json", f]))
st = pr["streams"][0]; fr = eval(st["r_frame_rate"]); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "select='eq(n,0)',scale=96:54,format=gray", "-vsync", "0", "-frames:v", "1", "-f", "rawvideo", "-"], capture_output=True).stdout
lum = float(np.frombuffer(raw, np.uint8).mean()) if raw else -1
info = {"file": os.path.basename(f), "size": int(pr["format"]["size"]), "md5": h, "resolusi": f'{st["width"]}x{st["height"]}', "fps": round(fr, 2), "durasi_s": round(float(pr["format"]["duration"]), 2), "luminansi_frame0": round(lum, 1)}
print(json.dumps(info, indent=1))
M = json.load(open(man)) if os.path.exists(man) else {}; hit = [k for k, v in M.items() if v.get("md5") == h]
print("COCOK dengan MANIFEST:", hit[0] if hit else "TIDAK DIKENAL (bukan salah satu rilis tercatat)", "|", "frame 0 BUKAN hitam" if lum > 20 else "PERINGATAN: frame 0 gelap/hitam")
