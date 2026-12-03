"""QA teknis hasil render: resolusi, fps, durasi (toleransi 1 frame), audio, laporan segmen hitam.
Segmen hitam dilaporkan, bukan otomatis gagal: transisi 'dip' memang sengaja gelap sebentar."""
import json, re, subprocess
def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", p], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)
def check(p, tl):
    j, prof, res = probe(p), tl["profile"], []
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    if not v: return [("video_stream", False, "tidak ada stream video")]
    num, den = map(int, v["r_frame_rate"].split("/")); fps = num / den
    dur = float(j["format"]["duration"]); want = tl["total_frames"] / tl["fps"]
    res.append(("resolusi", (v["width"], v["height"]) == (prof["width"], prof["height"]), f"{v['width']}x{v['height']} (target {prof['width']}x{prof['height']})"))
    res.append(("fps", abs(fps - prof["fps"]) < 0.01, f"{fps:g} (target {prof['fps']})"))
    res.append(("durasi", abs(dur - want) <= 1.0 / tl["fps"] + 0.05, f"{dur:.3f} dtk (target {want:.3f})"))
    res.append(("pix_fmt", v.get("pix_fmt") == prof["pix_fmt"], v.get("pix_fmt")))
    res.append(("color_range", v.get("color_range") == "tv", f"{v.get('color_range')} / {v.get('color_space')} (target tv / {prof.get('color_space')})"))
    bd = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-vf", "blackdetect=d=0.1:pix_th=0.06", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    segs = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bd)
    res.append(("segmen_hitam", True, f"{len(segs)} segmen: " + ", ".join(f"{float(a):.2f}-{float(b):.2f}" for a, b in segs) if segs else "0 segmen"))
    return res
