// node lab/v4/scenes/vbrender.mjs --still 0.2,5.5 [--sheet]   → lab/v4/out/vb/stills/
// node lab/v4/scenes/vbrender.mjs --range 0,30 --jobs 4         → lab/v4/out/vb/chunks/c_<a>_<b>.mp4 (dibagi per 10 dtk)
import { build } from "esbuild"; import { mkdirSync, rmSync, existsSync, renameSync } from "fs"; import { createRequire } from "module"; import { spawn } from "child_process";
const req = createRequire(import.meta.url);
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const still = opt("--still"), range = opt("--range"), jobs = Number(opt("--jobs") || 4), force = args.includes("--force"), sheet = args.includes("--sheet"), CH = Number(opt("--chunk") || 10);
const O = "lab/v4/out/vb", OC = `${O}/chunks`, OS = `${O}/stills`; mkdirSync(OC, { recursive: true }); mkdirSync(OS, { recursive: true });
if (sheet) process.env.VB_SHOT = "SHEET";
const f = `/tmp/claude-0/vb-${process.pid}.cjs`;
await build({ entryPoints: ["lab/v4/scenes/vbfilm.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: f, logLevel: "error", loader: { ".json": "json" } });
req(f); rmSync(f, { force: true }); const A = globalThis.VBF;
const { chromium } = req("/opt/node-tools/node_modules/playwright");
const br = await chromium.launch();
const html = (t) => `<html><body style="margin:0;background:#000">${A.frameSVG(t)}</body></html>`;
async function page() { const pg = await br.newPage(); await pg.setViewportSize({ width: 1080, height: 1920 }); return pg; }
if (still) {
  const ts = still.split(",").map(Number), q = [...ts];
  await Promise.all(Array.from({ length: Math.min(jobs, q.length) }, async () => { const pg = await page(); while (q.length) { const t = q.shift(); await pg.setContent(html(t)); await pg.screenshot({ path: `${OS}/${sheet ? "sheet" : "s"}_${t.toFixed(2)}.png` }); } await pg.close(); }));
} else {
  const [a0, b0] = (range || `0,${A.SCENE.dur}`).split(",").map(Number); const q = [];
  for (let a = a0; a < b0 - 1e-6; a += CH) q.push([a, Math.min(a + CH, b0)]);
  async function one([a, b]) {
    const out = `${OC}/c_${a.toFixed(1)}_${b.toFixed(1)}.mp4`; if (existsSync(out) && !force) return;
    const pg = await page(), tmp = out.replace(".mp4", ".part.mp4"), t0 = Date.now();
    const i0 = Math.round(a * 30), i1 = Math.round(b * 30);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    const done = new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
    for (let i = i0; i < i1; i++) { await pg.setContent(html(i / 30)); const buf = await pg.screenshot({ type: "jpeg", quality: 92 }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); }
    ff.stdin.end(); await done; renameSync(tmp, out); await pg.close(); console.log(`${a}-${b} ${i1 - i0}f ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  let fail = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, q.length) }, async () => { while (q.length) { const c = q.shift(); try { await one(c); } catch (e) { fail++; console.log("FAIL", c, String(e.message || e).slice(0, 400)); } } }));
  if (fail) process.exitCode = 1;
}
await br.close();
