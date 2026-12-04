// node lab/v3/audit/identity.mjs [outdir] [scratchFotoDir] : model terpisah (SVG) -> PNG transparan -> identity.py (lembar + IoU).
// Hanya menulis ke lab/v3/out/identity (dan overlay foto ke folder scratch bila diberikan). Tidak menyentuh aset produksi.
import { build } from "esbuild"; import { readFileSync, readdirSync, existsSync } from "fs"; import { createRequire } from "module"; import { resolve } from "path";
const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const out = process.argv[2] || "lab/v3/out", scratch = process.argv[3];
await build({ entryPoints: ["lab/v3/audit/identity.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: "/tmp/lab-v3-identity.cjs", logLevel: "error" });
process.on("unhandledRejection", () => {});
process.argv[2] = out; process.argv[3] = scratch; createRequire(import.meta.url)("/tmp/lab-v3-identity.cjs");
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const pg = await b.newPage();
const shot = async (file, png, transparent) => { const svg = readFileSync(file, "utf8"); const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.goto("file://" + resolve(file)); await pg.waitForTimeout(150);
  await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: transparent }); };
const md = `${out}/identity/models`;
for (const n of readdirSync(md).filter((f) => f.endsWith(".svg"))) await shot(`${md}/${n}`, `${md}/${n.replace(".svg", ".png")}`, true);
if (scratch && existsSync(`${scratch}/q3_overlay.svg`)) await shot(`${scratch}/q3_overlay.svg`, `${scratch}/q3_overlay.png`, false);
await b.close(); console.log("png ok");
