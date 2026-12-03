// Foot slide di tingkat ENGINE: badan digerakkan vpx = speedOf*scale (ActorLayer), figur digambar pada skala scale*hs (Soldier).
import { build } from "esbuild"; import { pathToFileURL } from "url";
await build({ entryPoints: ["src/ww2/v2/rig2.ts"], bundle: true, format: "esm", outfile: "/tmp/ww2-audit-rig.mjs", logLevel: "error" });
const R = await import(pathToFileURL("/tmp/ww2-audit-rig.mjs").href);
const G = await import(pathToFileURL("/tmp/ww2-audit-rig.mjs").href);
const HS = { us: 1.0, de: 1.045, su: 0.965 };
const { GAITS, speedOf } = await (async () => { await build({ entryPoints: ["src/ww2/v2/gait.ts"], bundle: true, format: "esm", outfile: "/tmp/ww2-audit-gait.mjs", logLevel: "error" }); return import(pathToFileURL("/tmp/ww2-audit-gait.mjs").href); })();
const out = [];
for (const [fac, hs] of Object.entries(HS)) for (const a of ["walk", "run"]) {
  const g = GAITS[a], scale = 1, vpx = speedOf(a) * scale, s = scale * hs, dt = 1 / 240;
  let worst = 0, grp = [], last = -1;
  for (let i = 0; i < Math.round(g.T * 4 / dt); i++) {
    const t = i * dt, rig = R.solveRigScene({ weapon: "mosin", anim: a, t }), u = (t / g.T) % 1;
    if (u < g.duty && Math.abs(rig.pose.nearFoot.psi) < 0.5) { // fase telapak datar
      if (u < last) { grp.length && (worst = Math.max(worst, Math.max(...grp) - Math.min(...grp))); grp = []; }
      grp.push(vpx * t + s * rig.pose.nearFoot.ankle[0]); last = u;
    }
  }
  out.push({ faksi: fac, hs, gait: a, slide_cm_per_langkah_datar: +worst.toFixed(2) });
}
console.table(out);
