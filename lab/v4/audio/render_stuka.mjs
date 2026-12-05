// lab/v4/audio/render_stuka.mjs — render StukaAudioEngine offline (OfflineAudioContext di Chromium headless) -> WAV 48 kHz stereo. LAB SAJA.
// Pakai: node lab/v4/audio/render_stuka.mjs lab/v4/out/air/cine3_staffel/audio_scene.json OUT.wav   (STUKA_SIREN=0 -> tanpa sirene, untuk sirene v2 dari lab/audio/siren_v2.py)
import { build } from "esbuild"; import { createRequire } from "module"; import fs from "fs";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const [scenePath, outPath] = process.argv.slice(2); if (!scenePath || !outPath) { console.error("pakai: render_stuka.mjs audio_scene.json out.wav"); process.exit(1); }
const js = (await build({ entryPoints: [new URL("./StukaAudioEngine.ts", import.meta.url).pathname], bundle: true, format: "iife", write: false, logLevel: "error" })).outputFiles[0].text;
const scene = JSON.parse(fs.readFileSync(scenePath, "utf8"));
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setContent("<html><body></body></html>"); await pg.addScriptTag({ content: js });
const b64 = await pg.evaluate(async ([sc, siren]) => {
  const [L, R] = await globalThis.StukaAudio.renderStaffel(sc, 48000, { siren }); let pk = 1e-9; for (const ch of [L, R]) for (let i = 0; i < ch.length; i++) pk = Math.max(pk, Math.abs(ch[i]));
  const g = 0.9 / pk, n = L.length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, 48000, true); v.setUint32(28, 192000, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * g)) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * g)) * 32767, true); }
  const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s);
}, [scene, process.env.STUKA_SIREN !== "0"]);
fs.writeFileSync(outPath, Buffer.from(b64, "base64")); await br.close(); console.log("ok", outPath);
