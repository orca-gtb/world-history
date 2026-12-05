// AIR=attack|dogfight node lab/v4/aircraft/airscene.mjs [--still 1,6.5] [--demo] [--clean] -> lab/v4/out/air/scene_<mode>/
import { build } from "esbuild"; import { mkdirSync, rmSync, writeFileSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const M = process.env.AIR || "attack", O = `lab/v4/out/air/scene_${M}`, B = `/tmp/claude-0/lab-v4-airsc-${M}.cjs`; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/aircraft/airscene.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const A = globalThis.AIRSC; const labels = !process.argv.includes("--clean");
writeFileSync(`${O}/audio_scene.json`, JSON.stringify(A.audioScene()));
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t, labels)}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
if (process.argv.includes("--demo")) {
  const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const n = Math.round(A.SCENE.dur * A.SCENE.fps);
  for (let i = 0; i < n; i++) await shot(i / A.SCENE.fps, `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/${M}_silent.mp4`]);
  rmSync(FR, { recursive: true, force: true }); console.log("demo", n);
}
await br.close(); console.log("ok", M);
