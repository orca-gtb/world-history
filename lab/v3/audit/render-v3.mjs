// node lab/v3/audit/render-v3.mjs [outdir] : bundle t34-v3.tsx (esbuild) -> SVG + metrik JSON -> PNG (Playwright Chromium).
// Hanya menulis ke lab/v3/out. Tidak menyentuh aset produksi.
import { build } from "esbuild"; import { mkdirSync, readFileSync, readdirSync } from "fs"; import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const out = process.argv[2] || "lab/v3/out"; mkdirSync(out, { recursive: true });
await build({ entryPoints: ["lab/v3/audit/t34-v3.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: "/tmp/lab-v3-t34.cjs", logLevel: "error" });
process.on("unhandledRejection", () => {}); // font loader Remotion (via impor v2) gagal di node; tidak relevan untuk SVG
process.argv[2] = out; createRequire(import.meta.url)("/tmp/lab-v3-t34.cjs");
const b = await chromium.launch(); const pg = await b.newPage();
const shot = async (file, png) => { const svg = readFileSync(file, "utf8"); const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: w, height: h } }); };
for (const n of readdirSync(out).filter((f) => f.endsWith(".svg"))) await shot(`${out}/${n}`, `${out}/${n.replace(".svg", ".png")}`);
for (const n of readdirSync(`${out}/tiles`).filter((f) => f.endsWith(".svg"))) await shot(`${out}/tiles/${n}`, `${out}/tiles/${n.replace(".svg", ".png")}`);
await b.close(); console.log("png ok");
