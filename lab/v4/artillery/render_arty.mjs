// node lab/v4/artillery/render_arty.mjs [--anim] : sheet PNG + strip 48/32 (+ mp4 siklus tembak 6 dtk, 30 fps). Output: lab/v4/out/arty (gitignored).
import { build } from "esbuild"; import { mkdirSync, writeFileSync, rmSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url);
const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/arty", B = "/tmp/claude-0/lab-v4-arty.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/artillery/render_arty.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const A = globalThis.ARTY;
const br = await chromium.launch(); const pg = await br.newPage();
async function shot(svg, path) {
  const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await pg.screenshot({ path, clip: { x: 0, y: 0, width: w, height: h } });
}
await shot(A.sheetSVG(0, false), `${O}/sheet.png`);
for (const px of [48, 32]) await shot(A.stripSVG(px), `${O}/strip_${px}.png`);
await shot(A.nationSVG(), `${O}/faksi_warna_lambang.png`);
await shot(A.germanSVG(), `${O}/opsi_penanda_jerman.png`);
console.log("sheet + strip ok,", A.n, "meriam");
if (process.argv.includes("--anim")) {
  const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const fps = 30, dur = 6;
  for (let i = 0; i < fps * dur; i++) await shot(A.sheetSVG(i / fps, true), `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", `${FR}/f%04d.png`, "-vf", "scale=1280:-2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", `${O}/fire_cycle_silent.mp4`]);
  console.log("anim ok");
}
if (process.argv.includes("--demo")) {
  const FR = `${O}/demo_frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const fps = A.demo.fps, n = Math.round(A.demo.dur * fps);
  for (let i = 0; i < n; i++) await shot(A.demoSVG(i / fps), `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/demo_silent.mp4`]);
  console.log("demo ok", n, "frame");
}
await br.close();
