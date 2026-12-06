// BSC=sc04|sc07|sc09 node lab/v4/scenes/bagsc.mjs [--still 1,2] [--demo --part k/N] [--encode] -> lab/v4/out/scenes/<mode>/
import { build } from "esbuild"; import { mkdirSync, rmSync, existsSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const M = process.env.BSC || "sc04", O = `lab/v4/out/scenes/${M}`, B = `/tmp/claude-0/lab-v4-bagsc-${M}-${process.pid}.cjs`; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/scenes/bagsc.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error", loader: { ".png": "dataurl", ".jpg": "dataurl" },
  // pustaka src/ww2 menarik src/kit/theme.ts (loadFont Remotion, hanya jalan di browser Remotion) → stub di lab
  plugins: [{ name: "stub-fonts", setup(b) { b.onResolve({ filter: /^@remotion\/fonts$/ }, () => ({ path: "fonts", namespace: "stub" })); b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const loadFont = () => Promise.resolve();", loader: "js" })); } }] });
req(B); const A = globalThis.BAGSC;
const br = await chromium.launch(); const pg = await br.newPage(); pg.setDefaultTimeout(180000); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t)}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
const pi = process.argv.indexOf("--part"), [PK, PN] = pi > 0 ? process.argv[pi + 1].split("/").map(Number) : [0, 1];
const n = Math.round(A.SCENE.dur * A.SCENE.fps), FR = `${O}/frames`;
if (process.argv.includes("--demo")) { mkdirSync(FR, { recursive: true }); for (let i = PK; i < n; i += PN) { const f = `${FR}/f${String(i).padStart(4, "0")}.png`; if (!existsSync(f)) await shot(i / A.SCENE.fps, f); } }
if (process.argv.includes("--encode")) { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/${M}_silent.mp4`]); rmSync(FR, { recursive: true, force: true }); console.log("encoded", n); }
await br.close(); console.log("ok", M);
