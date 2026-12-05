// node lab/v4/infantry/render_inf.mjs : sheet infanteri -> lab/v4/out/inf/sheet.png
import { build } from "esbuild"; import { mkdirSync } from "fs"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/inf", B = "/tmp/claude-0/lab-v4-inf.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/infantry/render_inf.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const I = globalThis.INF; const br = await chromium.launch(); const pg = await br.newPage();
const svg = I.sheetSVG(), w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
await pg.screenshot({ path: `${O}/sheet.png`, clip: { x: 0, y: 0, width: w, height: h } }); await br.close(); console.log("inf sheet ok");
if (process.argv.includes("--demo")) {
  const { rmSync } = await import("fs"); const { execFileSync } = await import("child_process");
  const FR = `${O}/demo_frames`; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const b2 = await chromium.launch(); const p2 = await b2.newPage(); await p2.setViewportSize({ width: 1280, height: 720 });
  const fps = I.demo.fps, n = Math.round(I.demo.dur * fps);
  for (let i = 0; i < n; i++) { await p2.setContent(`<html><body style="margin:0">${I.demoSVG(i / fps)}</body></html>`); await p2.screenshot({ path: `${FR}/f${String(i).padStart(4, "0")}.png`, clip: { x: 0, y: 0, width: 1280, height: 720 } }); }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/demo_silent.mp4`]);
  await b2.close(); console.log("demo ok", n);
}
