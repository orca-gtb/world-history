"""Timeline: susunan scene di sumbu waktu + track (video, narasi, musik, sfx, subtitle) + profil ekspor.
Phase 1: track video penuh; track audio/subtitle sudah ada di skema, diisi Phase 4-5."""
EXPORT_PROFILES = {
    "youtube_1080p": {"width": 1920, "height": 1080, "fps": 30, "vcodec": "libx264", "crf": 18, "preset": "medium", "pix_fmt": "yuv420p", "color_space": "bt709", "acodec": "aac", "abitrate": "192k"},
    "draft_540p": {"width": 960, "height": 540, "fps": 30, "vcodec": "libx264", "crf": 26, "preset": "veryfast", "pix_fmt": "yuv420p", "color_space": "bt709", "acodec": "aac", "abitrate": "128k"},
    "shorts_1080x1920": {"width": 1080, "height": 1920, "fps": 30, "vcodec": "libx264", "crf": 18, "preset": "medium", "pix_fmt": "yuv420p", "color_space": "bt709", "acodec": "aac", "abitrate": "192k"},
}

def build(project, scenes):
    prof_id = project.get("export_profile", "youtube_1080p")
    if prof_id not in EXPORT_PROFILES: raise ValueError(f"export_profile tidak dikenal: {prof_id}")
    prof, fps, t, clips = EXPORT_PROFILES[prof_id], EXPORT_PROFILES[prof_id]["fps"], 0, []
    for s in scenes:
        n = round(s["duration"] * fps)
        clips.append({"scene": s["id"], "start_frame": t, "frames": n, "start_s": round(t / fps, 3), "dur_s": n / fps})
        t += n
    tl = {"profile_id": prof_id, "profile": prof, "fps": fps, "total_frames": t, "total_s": round(t / fps, 3),
          "tracks": {"video": clips, "narration": [], "music": [], "sfx": [], "subtitles": []}}
    for k in ("narration", "music", "sfx", "subtitles"):
        for it in project.get("tracks", {}).get(k, []): tl["tracks"][k].append(it)
    return tl
