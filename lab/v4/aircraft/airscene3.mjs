// AIR3=konvoi|staffel node lab/v4/aircraft/airscene3.mjs [--still 1,6.5] [--demo] [--clean] -> lab/v4/out/air/scene_<mode>/
import { build } from "esbuild"; import { mkdirSync, rmSync, writeFileSync, existsSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const M = process.env.AIR3 || "staffel", O = `lab/v4/out/air/cine3_${M}`, B = `/tmp/claude-0/lab-v4-airsc3-${M}-${process.pid}.cjs`; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/aircraft/airscene3.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const A = globalThis.AIRSC; const labels = !process.argv.includes("--clean");
writeFileSync(`${O}/audio_scene.json`, JSON.stringify(A.audioScene()));
const br = await chromium.launch(); const pg = await br.newPage(); pg.setDefaultTimeout(180000); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t, labels)}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
// --part k/N : render hanya frame i % N == k (jalankan N proses paralel), lalu --encode untuk menyatukan
const pi = process.argv.indexOf("--part"), [PK, PN] = pi > 0 ? process.argv[pi + 1].split("/").map(Number) : [0, 1];
if (process.argv.includes("--demo")) {
  const FR = `${O}/frames`; mkdirSync(FR, { recursive: true });
  const n = Math.round(A.SCENE.dur * A.SCENE.fps);
  for (let i = PK; i < n; i += PN) { const f = `${FR}/f${String(i).padStart(4, "0")}.png`; if (!existsSync(f)) await shot(i / A.SCENE.fps, f); }
}
if (process.argv.includes("--encode")) {
  const FR = `${O}/frames`, n = Math.round(A.SCENE.dur * A.SCENE.fps);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/${M}_silent.mp4`]);
  rmSync(FR, { recursive: true, force: true }); console.log("demo", n);
}
await br.close(); console.log("ok", M);
