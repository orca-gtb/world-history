import { build } from "esbuild"; import { mkdirSync, rmSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/inf/reel", B = "/tmp/claude-0/lab-v4-wr.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/infantry/wound_reel.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const R = globalThis.WR; const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${R.reelSVG(t)}</body></html>`); await pg.screenshot({ path }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
if (process.argv.includes("--video")) { const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR); const n = Math.round(R.DUR * R.FPS);
  for (let i = 0; i < n; i++) await shot(i / R.FPS, `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(R.FPS), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/reaksi_luka.mp4`]); console.log("video", n); }
await br.close(); console.log("ok");
