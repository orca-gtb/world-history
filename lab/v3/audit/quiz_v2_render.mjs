// node lab/v3/audit/quiz_v2_render.mjs : bundle + render tile tersegel -> PNG transparan (di folder tersegel). Output: "ok" saja.
import { build } from "esbuild"; import { readFileSync, readdirSync } from "fs"; import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const T = "/root/.wh_quiz_v2_sealed/tiles";
await build({ entryPoints: ["lab/v3/audit/quiz_v2_render.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: "/root/.wh_quiz_v2_sealed/r.cjs", logLevel: "silent" });
process.on("unhandledRejection", () => {}); const err = console.error; console.error = () => {};
createRequire(import.meta.url)("/root/.wh_quiz_v2_sealed/r.cjs"); console.error = err;
const b = await chromium.launch(); const pg = await b.newPage();
for (const n of readdirSync(T).filter((f) => f.endsWith(".svg"))) {
  const s = readFileSync(`${T}/${n}`, "utf8"); const w = +s.match(/width="(\d+)"/)[1], h = +s.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
  await pg.screenshot({ path: `${T}/${n.replace(".svg", ".png")}`, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: true });
}
await b.close(); console.log("ok");
