// node lab/v4/infantry/assault2.mjs [--still 1,4.5,...] [--demo] [--clean]  -> lab/v4/out/inf/assault2/
import { build } from "esbuild"; import { mkdirSync, rmSync, writeFileSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/inf/assault2" + (process.env.BIOME && process.env.BIOME !== "kota" ? "_" + process.env.BIOME : "") + (process.env.ARTY ? "_" + process.env.ARTY : ""), B = `/tmp/claude-0/lab-v4-assault2-${process.pid}.cjs`; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/infantry/assault2.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const A = globalThis.AS; const labels = !process.argv.includes("--clean");
writeFileSync((process.env.BIOME && process.env.BIOME !== "kota") || process.env.ARTY ? `${O}/scene.json` : "lab/v4/infantry/assault2_scene.json", JSON.stringify(A.SCENE, null, 1));
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t, labels)}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
// --range a,b [--part k/N] : render potongan a..b dtk saja (mis. klip kota setelah pembom), lalu --range a,b --encode
const ri = process.argv.indexOf("--range");
if (ri > 0) {
  const [ra, rb] = process.argv[ri + 1].split(",").map(Number), FR = `${O}/frames_r`; mkdirSync(FR, { recursive: true });
  const pi = process.argv.indexOf("--part"), [PK, PN] = pi > 0 ? process.argv[pi + 1].split("/").map(Number) : [0, 1];
  const i0 = Math.round(ra * A.SCENE.fps), i1 = Math.round(rb * A.SCENE.fps);
  if (!process.argv.includes("--encode")) for (let i = i0 + PK; i < i1; i += PN) await shot(i / A.SCENE.fps, `${FR}/f${String(i - i0).padStart(4, "0")}.png`);
  else { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/range_${ra}_${rb}_silent.mp4`]); rmSync(FR, { recursive: true, force: true }); }
}
if (process.argv.includes("--demo")) {
  const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const n = Math.round(A.SCENE.dur * A.SCENE.fps);
  for (let i = 0; i < n; i++) await shot(i / A.SCENE.fps, `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/assault_silent.mp4`]);
  console.log("demo", n);
}
await br.close(); console.log("ok");
