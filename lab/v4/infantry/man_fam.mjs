import { build } from "esbuild"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const B = "/tmp/claude-0/lab-v4-mf.cjs", O = process.env.OUT || "/tmp/claude-0";
await build({ entryPoints: ["lab/v4/infantry/man_fam.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const br = await chromium.launch(); const pg = await br.newPage();
const shot = async (svg, path) => { const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1]; await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path }); };
const args = process.argv.slice(2);
if (args[0] === "fam") await shot(globalThis.MF.famSVG(), `${O}/fam.png`);
else for (const a of args) { const [part, mode] = a.split(":"); await shot(globalThis.MF.fallSVG(part, mode !== "k"), `${O}/fall_${part}${mode === "k" ? "_k" : ""}.png`); }
await br.close(); console.log("ok");
