import { build } from "esbuild"; import { createRequire } from "module"; const req = createRequire(import.meta.url);
const f = "/tmp/claude-0/thumb.cjs"; await build({ entryPoints: ["lab/v4/scenes/m262thumb.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: f, logLevel: "error", loader: { ".json": "json" } });
req(f); const { thumb } = globalThis.THUMB; const { chromium } = req("/opt/node-tools/node_modules/playwright");
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1280, height: 720 });
for (const v of ["A", "B"]) { await pg.setContent(`<html><body style="margin:0">${thumb(v)}</body></html>`); await pg.screenshot({ path: `lab/v4/out/film_m262/me262_thumb_${v}_v1.png` }); }
await br.close();
