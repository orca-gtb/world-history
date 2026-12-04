// node lab/v3/r3/render_r3.mjs : bundle + render SVG R3 -> PNG (transparan) di lab/v3/out/tracks_r3. Tidak menyentuh out/tracks (r2).
import { build } from "esbuild"; import { readFileSync, readdirSync } from "fs"; import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const O = "lab/v3/out/tracks_r3", B = "/tmp/claude-0/lab-v3-tracks-r3.cjs";
await build({ entryPoints: ["lab/v3/r3/render_r3.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
process.on("unhandledRejection", () => {}); createRequire(import.meta.url)(B);
const b = await chromium.launch(); const pg = await b.newPage();
for (const n of readdirSync(O).filter((f) => f.endsWith(".svg"))) {
  const s = readFileSync(`${O}/${n}`, "utf8"); const w = +s.match(/width="(\d+)"/)[1], h = +s.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
  await pg.screenshot({ path: `${O}/${n.replace(".svg", ".png")}`, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: true });
}
await b.close(); console.log("png ok");
