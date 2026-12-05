// node lab/v4/aircraft/render_air.mjs [id ...] -> lab/v4/out/air/<id>.png (+ _wire.png untuk overlay cek). Output gitignored.
import { build } from "esbuild"; import { mkdirSync, writeFileSync } from "fs"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const O = "lab/v4/out/air", B = "/tmp/claude-0/lab-v4-air.cjs"; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/aircraft/render_air.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error" });
req(B); const A = globalThis.AIR;
const ids = process.argv.slice(2).filter((a) => !a.startsWith("--")); const list = ids.length ? ids : A.ids;
const br = await chromium.launch(); const pg = await br.newPage();
async function shot(svg, path, transparent = false) {
  const w = +svg.match(/width="(\d+)"/)[1], h = +svg.match(/height="(\d+)"/)[1];
  await pg.setViewportSize({ width: w, height: h }); await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await pg.screenshot({ path, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: transparent });
}
const meta = {};
for (const id of list) {
  await shot(A.oneSVG(id, { gear: 1 }), `${O}/${id}.png`);
  await shot(A.oneSVG(id, { gear: 1, wire: true, bare: true, pxm: 60 }), `${O}/${id}_wire.png`, true);
  const sp = A.PLANES.find((p) => p.id === id); meta[id] = { cal: sp.cal, len: sp.len, nose: A.NOSE[id] };
}
writeFileSync(`${O}/meta.json`, JSON.stringify(meta)); writeFileSync(`${O}/specs.json`, JSON.stringify(A.PLANES));
await br.close(); console.log("ok", list.join(" "));
