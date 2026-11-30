"""Transkripsi per-klip (siap dijalankan begitu bobot Whisper bisa diunduh). Keluaran: voice-library/reference/transcripts/<sumber>.json (DI-GITIGNORE: dialog game berhak cipta).
Tiap klip: teks, bahasa terdeteksi + probabilitas, avg_logprob, no_speech_prob, compression_ratio (untuk menandai halusinasi pada musik/efek).
Pakai: python3 scripts/voicelib-transcribe.py [small|medium|large-v3]   Model default: medium (CPU int8 kira-kira 1x realtime)."""
import sys, json, os, glob, time
from faster_whisper import WhisperModel
size = sys.argv[1] if len(sys.argv) > 1 else "medium"; m = WhisperModel(size, device="cpu", compute_type="int8"); os.makedirs("voice-library/reference/transcripts", exist_ok=True)
seg = {s["id"]: s for s in json.load(open("voice-library/metadata/reference-segments.json"))["segments"]}
for src in ("wehrmacht", "ostheer", "us", "soviet", "active"):
    out = {}; t0 = time.time()
    for f in sorted(glob.glob(f"voice-library/reference/_clips/{src}/*.wav")):
        sid = os.path.basename(f)[:-4]; ss, info = m.transcribe(f, beam_size=5, vad_filter=False, condition_on_previous_text=False, word_timestamps=True); ss = list(ss)
        out[sid] = {"t_start": seg[sid]["t_start"], "t_end": seg[sid]["t_end"], "kind_guess": seg[sid]["kind_guess"], "language": info.language, "language_prob": round(info.language_probability, 3), "model": size,
                    "text": " ".join(x.text.strip() for x in ss), "avg_logprob": round(sum(x.avg_logprob for x in ss) / max(1, len(ss)), 3), "no_speech_prob": round(max([x.no_speech_prob for x in ss] or [1.0]), 3), "compression_ratio": round(max([x.compression_ratio for x in ss] or [0.0]), 2),
                    "words": [{"w": w.word, "t0": round(w.start, 2), "t1": round(w.end, 2), "p": round(w.probability, 2)} for x in ss for w in (x.words or [])]}
    json.dump(out, open(f"voice-library/reference/transcripts/{src}.json", "w"), indent=1, ensure_ascii=False); print(src, len(out), "klip", round(time.time() - t0), "dtk", flush=True)
