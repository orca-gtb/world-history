// node lab/v4/fx/render_fx.mjs [--still t1,t2,..] [--demo] : output lab/v4/out/fx (gitignored)
import { build } from "esbuild"; import { mkdirSync, rmSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/fx", B = "/tmp/claude-0/lab-v4-fx.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/fx/render_fx.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const X = globalThis.FX; const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${X.fxSVG(t)}</body></html>`); await pg.screenshot({ path }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t}.png`);
if (process.argv.includes("--demo")) {
  const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const n = Math.round(X.demo.dur * X.demo.fps);
  for (let i = 0; i < n; i++) await shot(i / X.demo.fps, `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(X.demo.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/demo_silent.mp4`]);
  console.log("fx demo ok", n);
}
await br.close();
