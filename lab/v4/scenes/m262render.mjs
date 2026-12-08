// node lab/v4/scenes/m262render.mjs B07 B08 ... | all  [--still 1,5] [--jobs 4]
// Satu bundle per beat (BSC dibaca saat load) → Chromium → JPEG di-pipe ke ffmpeg → lab/v4/out/m262/beats/<B>.mp4 (tanpa frame di disk).
import { build } from "esbuild"; import { mkdirSync, rmSync, existsSync, renameSync } from "fs"; import { createRequire } from "module"; import { spawn } from "child_process";
const req = createRequire(import.meta.url);
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const still = opt("--still"), jobs = Number(opt("--jobs") || 4), force = args.includes("--force");
let beats = args.filter((a, i) => /^(B\d|COLD)/.test(a) && !String(args[i - 1]).startsWith("--"));
const ORDER = ["B02", "B03", "B04", "B04b", "B05", "B06", "B07", "B08", "B09", "B10", "B11", "B12", "B13", "B13b", "B14", "B15", "B16", "B17", "B17b", "B18", "B19", "B20", "B21", "B22", "B23", "B24", "B25", "B26", "B27", "B28", "B29", "B29b", "B30", "B31", "B32", "B32b", "B33", "B34", "B35", "B36"];
if (args.includes("all")) beats = ORDER;
const O = "lab/v4/out/m262", OB = `${O}/beats`, OS = `${O}/stills`; mkdirSync(OB, { recursive: true }); mkdirSync(OS, { recursive: true });

async function load(b) {
  const f = `/tmp/claude-0/m262-${b}-${process.pid}-${Math.random().toString(36).slice(2)}.cjs`;
  await build({ entryPoints: ["lab/v4/scenes/me262film.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: f, logLevel: "error", loader: { ".json": "json" } });
  delete globalThis.BAGSC; try { delete req.cache[req.resolve(f)]; } catch {}
  process.env.BSC = "m262_" + b;   // dibaca sinkron saat require → aman dari balapan antar job
  try { req(f); if (globalThis.BAGSC.MODE !== "m262_" + b) throw new Error("salah beat"); return { ...globalThis.BAGSC }; } finally { rmSync(f, { force: true }); }
}
const { chromium } = req("/opt/node-tools/node_modules/playwright");
const br = await chromium.launch();
async function one(b) {
  const A = await load(b); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
  const html = (t) => `<html><body style="margin:0;background:#000">${A.frameSVG(t)}</body></html>`;
  if (still) { for (const t of still.split(",").map(Number)) { const tt = t < 0 ? A.SCENE.dur + t : t; await pg.setContent(html(tt)); await pg.screenshot({ path: `${OS}/${b}_${tt.toFixed(1)}.png` }); } await pg.close(); return; }
  const out = `${OB}/${b}.mp4`; if (existsSync(out) && !force) { await pg.close(); return; }
  const n = Math.round(A.SCENE.dur * A.SCENE.fps), tmp = `${OB}/${b}.part.mp4`, t0 = Date.now();
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", tmp], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
  for (let i = 0; i < n; i++) {
    await pg.setContent(html(i / A.SCENE.fps));
    const buf = await pg.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; renameSync(tmp, out); await pg.close();
  console.log(`${b} ${n}f ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
const q = [...beats]; let fail = 0;
await Promise.all(Array.from({ length: Math.min(jobs, q.length) }, async () => { while (q.length) { const b = q.shift(); try { await one(b); } catch (e) { fail++; console.log("FAIL", b, String(e.message || e).slice(0, 300)); } } }));
await br.close(); if (fail) process.exit(1);
