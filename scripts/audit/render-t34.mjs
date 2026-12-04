// node scripts/audit/render-t34.mjs <outdir> : bundle t34.tsx (esbuild) -> SVG -> PNG (Playwright Chromium). Read-only terhadap aset.
import { build } from "esbuild"; import { mkdirSync, readFileSync } from "fs"; import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const out = process.argv[2]; mkdirSync(out, { recursive: true });
await build({ entryPoints: ["scripts/audit/t34.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: "/tmp/ww2-audit-t34.cjs", logLevel: "error", loader: { ".json": "json" } });
process.on("unhandledRejection", () => {}); // font loader Remotion (kit/theme) gagal di node; tidak relevan untuk SVG
process.argv[2] = out; createRequire(import.meta.url)("/tmp/ww2-audit-t34.cjs");
const b = await chromium.launch(); const pg = await b.newPage();
for (const n of ["t34_v2_anatomy", "t34_v1_v2_reference", "t34_motion_strip", "t34_three_sizes"]) { const svg = readFileSync(`${out}/${n}.svg`, "utf8"); const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: `${out}/${n}.png`, fullPage: true }); }
await b.close(); console.log("ok");
