import { build } from "esbuild"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");

const B = `/tmp/claude-0/rigsheet-${process.pid}.cjs`;
await build({ entryPoints: ["lab/v4/aircraft/test/rigsheet.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 1500, height: 1100 });
await pg.setContent(`<html><body style="margin:0">${globalThis.RIGSHEET()}</body></html>`); await pg.screenshot({ path: "/tmp/claude-0/-home-user/267031a5-7110-5417-9be4-16a0631cff09/scratchpad/rigsheet.png" }); await br.close(); console.log("ok");
