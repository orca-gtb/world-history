// node lab/v4/fx/test/aasheet.mjs [aim1,aim2,..] [fire] -> scratchpad/aasheet.png
import { build } from "esbuild"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const B = `/tmp/claude-0/aasheet-${process.pid}.cjs`, OUT = process.env.OUT || "/tmp/claude-0/-home-user/267031a5-7110-5417-9be4-16a0631cff09/scratchpad/aasheet.png";
await build({ entryPoints: ["lab/v4/fx/test/aasheet.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const aims = (process.argv[2] || "35").split(",").map(Number), fire = Number(process.argv[3] || 0);
const svg = globalThis.AASHEET(aims, fire), br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1680, height: 1500 });
await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: OUT, fullPage: true }); await br.close(); console.log("ok", OUT);
