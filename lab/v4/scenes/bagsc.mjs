// BSC=sc04|sc07|sc09 node lab/v4/scenes/bagsc.mjs [--still 1,2] [--demo --part k/N] [--encode] -> lab/v4/out/scenes/<mode>/
import { build } from "esbuild"; import { mkdirSync, rmSync, existsSync, writeFileSync } from "fs"; import { createRequire } from "module"; import { execFileSync } from "child_process";
const req = createRequire(import.meta.url); const { chromium } = req("/opt/node-tools/node_modules/playwright");
const M = process.env.BSC || "sc04", O = `lab/v4/out/scenes/${M}`, B = `/tmp/claude-0/lab-v4-bagsc-${M}-${process.pid}.cjs`; mkdirSync(O, { recursive: true });
await build({ entryPoints: ["lab/v4/scenes/bagsc.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: B, logLevel: "error", loader: { ".png": "dataurl", ".jpg": "dataurl" },
  // pustaka src/ww2 menarik src/kit/theme.ts (loadFont Remotion, hanya jalan di browser Remotion) → stub di lab
  plugins: [{ name: "stub-fonts", setup(b) { b.onResolve({ filter: /^@remotion\/fonts$/ }, () => ({ path: "fonts", namespace: "stub" })); b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const loadFont = () => Promise.resolve();", loader: "js" })); } }] });
req(B); const A = globalThis.BAGSC;
const br = await chromium.launch(); const pg = await br.newPage(); pg.setDefaultTimeout(180000); await pg.setViewportSize({ width: 1280, height: 720 });
const shot = async (t, path) => { await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t)}</body></html>`); await pg.screenshot({ path, clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
const si = process.argv.indexOf("--still");
if (si > 0) for (const t of process.argv[si + 1].split(",").map(Number)) await shot(t, `${O}/still_${t.toFixed(2)}.png`);
// --audit t1,t2: AUDIT SKALA OTOMATIS. Tiap unit bertanda (utag.tsx) → px per meter nyata = skala layar × satuan/m.
// Unit sebidang (data-band yang sama, atau dasar bbox di garis tanah yang sama ±8 px) wajib selisih px/m ≤ 12 %.
const ai = process.argv.indexOf("--audit"); let auditFail = 0;
if (ai > 0) { mkdirSync("lab/v4/out/audit", { recursive: true }); const rep = [];
  for (const t of process.argv[ai + 1].split(",").map(Number)) {
    await pg.setContent(`<html><body style="margin:0">${A.frameSVG(t)}</body></html>`);
    const us = await pg.evaluate(() => [...document.querySelectorAll("[data-u]")].map((e) => { const m = e.getCTM(), r = e.getBoundingClientRect(), b = e.parentElement.closest("[data-band]");
      const rot = Math.abs(Math.atan2(m.b, m.a) * 57.3) % 180; return { rot: Math.min(rot, 180 - rot), u: e.dataset.u, pxm: Math.hypot(m.a, m.b) * (+e.dataset.upm), band: b ? b.dataset.band : null, air: !!e.dataset.air, bot: r.bottom, l: r.left, r: r.right, top: r.top }; })
      .filter((x) => x.r > 0 && x.l < 1280 && x.bot > 0 && x.top < 720 && x.pxm > 0.5));
    const hz = await pg.evaluate(() => { const v = document.querySelector("svg")?.getAttribute("data-hz"); return v == null ? null : +v; });
    const tol = (b) => hz == null ? 8 : Math.max(2, 0.03 * Math.abs(b - hz));   // 2.5D: 3 % jarak ke cakrawala (dekat cakrawala 8 px = puluhan meter kedalaman)
    const groups = {};
    for (const x of us) { if (x.air) continue; const key = x.band ? "band:" + x.band : null; if (key) (groups[key] ??= []).push(x); }
    const free = us.filter((x) => !x.air && !x.band && x.rot < 3);   // unit miring (bangkai terguling) dikecualikan dari uji garis tanah
    if (hz != null) {   // 2.5D: hukum perspektif tanah datar → px/m ÷ (dasar − cakrawala) harus sama untuk SEMUA unit di tanah
      for (const x of free) { if (x.bot - hz < 6) continue; x.pxm = x.pxm / (x.bot - hz) * 100; (groups["persp"] ??= []).push(x); } }
    else for (const x of free) { const g = Object.keys(groups).find((k) => k.startsWith("y:") && Math.abs(groups[k][0].bot - x.bot) <= 8); (groups[g ?? "y:" + Math.round(x.bot)] ??= []).push(x); }
    for (const [k, g] of Object.entries(groups)) { const kinds = new Set(g.map((x) => x.u.split(":")[0] + ":" + x.u)); if (kinds.size < 2) continue;
      const lo = g.reduce((a, b) => (b.pxm < a.pxm ? b : a)), hi = g.reduce((a, b) => (b.pxm > a.pxm ? b : a)), ratio = hi.pxm / lo.pxm;
      const row = { mode: process.env.BSC, t, group: k, n: g.length, members: g.map((x) => `${x.u}@${x.bot.toFixed(0)}=${x.pxm.toFixed(1)}`).join(" "), ratio: +ratio.toFixed(3), lo: `${lo.u} ${lo.pxm.toFixed(1)} px/m`, hi: `${hi.u} ${hi.pxm.toFixed(1)} px/m`, ok: ratio <= (k === "persp" ? 1.15 : 1.12) };
      rep.push(row); if (!row.ok) { auditFail++; console.log("SKALA FAIL", JSON.stringify(row)); } }
  }
  writeFileSync(`lab/v4/out/audit/${M}.json`, JSON.stringify(rep, null, 1)); console.log(`audit ${M}: ${rep.length} grup, ${auditFail} FAIL`);
}
const pi = process.argv.indexOf("--part"), [PK, PN] = pi > 0 ? process.argv[pi + 1].split("/").map(Number) : [0, 1];
const n = Math.round(A.SCENE.dur * A.SCENE.fps), FR = `${O}/frames`;
if (process.argv.includes("--demo")) { mkdirSync(FR, { recursive: true }); for (let i = PK; i < n; i += PN) { const f = `${FR}/f${String(i).padStart(4, "0")}.png`; if (!existsSync(f)) await shot(i / A.SCENE.fps, f); } }
if (process.argv.includes("--encode")) { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(A.SCENE.fps), "-i", `${FR}/f%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", `${O}/${M}_silent.mp4`]); rmSync(FR, { recursive: true, force: true }); console.log("encoded", n); }
await br.close(); console.log("ok", M); if (auditFail) process.exitCode = 3;
