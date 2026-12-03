// node scripts/audit/render.mjs <outdir>  : bundle sheet.tsx (esbuild) -> SVG -> PNG (Playwright Chromium)
import { build } from "esbuild"; import { pathToFileURL } from "url"; import { mkdirSync, readFileSync } from "fs"; import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const out = process.argv[2]; mkdirSync(out, { recursive: true });
await build({ entryPoints: ["scripts/audit/sheet.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: "/tmp/ww2-audit-sheet.cjs", logLevel: "error" });
process.argv[2] = out; createRequire(import.meta.url)("/tmp/ww2-audit-sheet.cjs");
const b = await chromium.launch(); const pg = await b.newPage();
for (const n of ["tanks", "infantry"]) { const svg = readFileSync(`${out}/${n}.svg`, "utf8"); const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: `${out}/${n}.png`, fullPage: true }); }
await b.close(); console.log("ok");
