// node lab/v4/scenes/calib.mjs -> lab/v4/scenes/calib.json (satuan intrinsik per meter tiap komponen)
import { build } from "esbuild"; import { writeFileSync } from "fs"; import { createRequire } from "module";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const B = `/tmp/claude-0/calib-${process.pid}.cjs`;
await build({ entryPoints: ["lab/v4/scenes/calib.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error", loader: { ".png": "dataurl", ".jpg": "dataurl" },
  plugins: [{ name: "stub-fonts", setup(b) { b.onResolve({ filter: /^@remotion\/fonts$/ }, () => ({ path: "fonts", namespace: "stub" })); b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const loadFont = () => Promise.resolve();", loader: "js" })); } }] });
req(B); const C = globalThis.CALIB;
const br = await chromium.launch(); const pg = await br.newPage(); await pg.setViewportSize({ width: 2400, height: 1200 });
const out = {};
for (const c of C.list) {
  await pg.setContent(`<html><body style="margin:0;background:transparent">${C.svg(c.id)}</body></html>`);
  const buf = await pg.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: 2400, height: 1200 } });
  const b = await pg.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height; const x = cv.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, im.width, im.height).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < im.height; y++) for (let q = 0; q < im.width; q++) if (d[(y * im.width + q) * 4 + 3] > 60) { if (q < x0) x0 = q; if (q > x1) x1 = q; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { w: x1 - x0 + 1, h: y1 - y0 + 1, x0, x1, y0, y1 }; }, buf.toString("base64"));
  const w = b.w / c.s, h = b.h / c.s; out[c.id] = { w_units: +w.toFixed(2), h_units: +h.toFixed(2), real_m: c.m, axis: c.ax, units_per_m: +((c.ax === "w" ? w : h) / c.m).toFixed(3), below_origin_units: +((b.y1 - 700) / c.s).toFixed(2), above_origin_units: +((700 - b.y0) / c.s).toFixed(2), clipped: b.x0 <= 0 || b.y0 <= 0 || b.x1 >= 2399 || b.y1 >= 1199 };
}
console.table(out); writeFileSync("lab/v4/scenes/calib.json", JSON.stringify(out, null, 1)); await br.close();
