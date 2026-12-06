"""lab/v4/trailer/trailer_air.py — trailer lab dari scene udara v3 (staffel + konvoi). LAB SAJA, bukan publish (QG5 = Nanda).
Potongan = (file, mulai, durasi). Kartu judul hitam singkat di sela (teks Inggris, tanpa klaim angka).
Pakai: python3 lab/v4/trailer/trailer_air.py  -> lab/v4/out/trailer/air_trailer.mp4"""
import os, subprocess
O = "lab/v4/out/air"; OUT = "lab/v4/out/trailer"; os.makedirs(OUT, exist_ok=True)
ST, KV = f"{O}/cine3_staffel/staffel_cine3.mp4", f"{O}/cine3_konvoi/konvoi_cine3.mp4"
CARD = lambda txt, d: ("card", txt, d)
CUTS = [CARD("EASTERN FRONT", 1.6),
        (ST, 0.6, 3.0),   # establishing Staffel 3-3-3-3
        (ST, 6.0, 1.6),   # V -> echelon
        (ST, 8.4, 1.3),   # rem tukik membuka (telefoto)
        CARD("ONE KETTE. THREE DIVES.", 1.4),
        (ST, 11.8, 1.9),  # roll terbalik + whip pan
        (ST, 18.0, 1.5),  # flak dari darat
        (ST, 20.2, 1.9),  # tukik, sirene dive v2 mendekati puncak (bersambung ke garpu bom)
        (ST, 22.3, 2.2),  # garpu bom + pull-out
        (ST, 26.6, 2.0),  # T-34 kena
        CARD("NOW YOU ARE THE TARGET.", 1.4),
        (KV, 4.6, 1.5),   # pos AA depan: 61-K menembak
        (KV, 9.6, 2.0),   # POV pos Soviet: Kette echelon menukik bergiliran
        (KV, 11.3, 1.9),  # melesat di atas kepala
        (KV, 13.3, 2.9),  # bom beruntun di kepala kolom (jeda acak)
        (ST, 30.4, 2.8),  # bom #2 #3
        (ST, 37.0, 2.2),  # kabur rendah
        (ST, 52.0, 3.2),  # kumpul ulang V
        CARD("WORLD HISTORY", 2.2)]
FPS, W, H = 30, 1280, 720


def main():
    parts = []
    for i, c in enumerate(CUTS):
        f = f"{OUT}/_p{i:02d}.mp4"
        if c[0] == "card":
            vf = f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf:text='{c[1]}':fontcolor=0xE9E4D8:fontsize=44:x=(w-tw)/2:y=(h-th)/2:alpha='min(1,t/0.3)*min(1,({c[2]}-t)/0.3)'"
            cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=black:s={W}x{H}:r={FPS}:d={c[2]}", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo",
                   "-t", str(c[2]), "-vf", vf, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-c:a", "aac", "-ar", "48000", f]
        else:
            src, ss, d = c
            cmd = ["ffmpeg", "-y", "-loglevel", "error", "-ss", str(ss), "-t", str(d), "-i", src, "-vf", f"fps={FPS},scale={W}:{H}",
                   "-af", f"afade=t=in:d=0.04,afade=t=out:st={d - 0.08}:d=0.08", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-c:a", "aac", "-ar", "48000", f]
        subprocess.run(cmd, check=True); parts.append(f)
    lst = f"{OUT}/_list.txt"; open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    raw = f"{OUT}/_raw.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", raw], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "256k", f"{OUT}/air_trailer.mp4"], check=True)
    for p in parts + [lst, raw]: os.remove(p)
    print("ok", f"{OUT}/air_trailer.mp4")


if __name__ == "__main__":
    main()
