import { build } from "esbuild"; import { mkdirSync } from "fs"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/inf", B = "/tmp/claude-0/lab-v4-mt.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/infantry/man_test.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const svg = globalThis.MT.testSVG(); const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: w, height: h });
await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: `${O}/man_pose.png` }); await br.close(); console.log("ok");
