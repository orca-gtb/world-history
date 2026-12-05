// node lab/v4/artillery/render_katyusha.mjs [--still t1,t2,..] [--demo] → lab/v4/out/katyusha (gitignored). LAB SAJA.
import { build } from "esbuild"; import { mkdirSync, rmSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url);
const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/katyusha", B = "/tmp/claude-0/lab-v4-kat.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/artillery/render_katyusha.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const K = globalThis.KAT;
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
async function shot(svg, path) { await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); }
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",")) await shot(K.katyushaSVG(+t), `${O}/still_${t}.png`);
if (process.argv.includes("--demo")) {
  const FR = `${O}/frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const fps = K.scene.fps, n = Math.round(K.scene.dur * fps);
  for (let i = 0; i < n; i++) await shot(K.katyushaSVG(i / fps), `${FR}/f${String(i).padStart(4, "0")}.png`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/katyusha_silent.mp4`]);
  console.log("demo ok", n);
}
await br.close();
