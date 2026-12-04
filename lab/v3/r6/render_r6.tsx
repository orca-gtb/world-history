// lab/v3 R6 — render varian Sherman (hull TM, laras pendek, geser gear) ke lab/v3/out/tracks_r6. Tidak menyentuh out/tracks*, r3-r5.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { RunningGearView, type GearTone } from "../tracks/render-track";
import { SPEC, shermanGear, type RG } from "../tracks/adapters";
import { ShermanR6 } from "./body_r6";
import R6 from "./specs/sherman_r6.json";

const O = "lab/v3/out/tracks_r6"; mkdirSync(O, { recursive: true });
const PROP = JSON.parse(readFileSync("lab/v3/r3/specs/proposals_r3.json", "utf8"));
const M3 = JSON.parse(readFileSync("lab/v3/out/tracks_r3/meta_r3.json", "utf8"));
const fill = mixHex(VEH_TINT.sherman, "#b99a70", 0);
const C: VTone = { fill, hi: mixHex("#8d7a5a", "#b99a70", 0), gear: mixHex(fill, "#6c5f48", 0.16) };
const GT: GearTone = { track: mixHex(C.fill, "#000000", 0.35), link: C.gear, tyre: mixHex(C.fill, "#000000", 0.2), face: mixHex(C.fill, C.hi, 0.3), dark: "#060708", hub: mixHex(C.fill, C.hi, 0.6) };
function withSpec<T>(ov: Record<string, number>, f: () => T): T {
  const saved = SPEC.sherman; const cl: RG = JSON.parse(JSON.stringify(saved));
  for (const [k, v] of Object.entries(ov)) cl.values[k] = { ...cl.values[k], value: v, kind: "R3", level: "C", src: "proposals_r3.json" };
  (SPEC as any).sherman = cl; try { return f(); } finally { (SPEC as any).sherman = saved; }
}
const G_d = withSpec(PROP.sherman.R3d.overrides, () => shermanGear("G2"));
// geser seluruh gear maju dx cm (jarak roda tidak berubah)
const shift = (G: any, dx: number) => { const g = JSON.parse(JSON.stringify(G.g)), st = JSON.parse(JSON.stringify(G.st));
  for (const w of [...g.wheels, ...g.rollers, g.drive, g.idler]) w.x += dx; for (const b of st.bogies) { b.x0 += dx; b.x1 += dx; } return { g, st }; };
const G_dx = shift(G_d, R6.gear_shift.dx_cm);
const VARS: Record<string, { label: string; G: any; short: boolean; gunShort: boolean }> = {
  R6_base: { label: "Pembanding: R5-H (harus = R5_H)", G: G_d, short: false, gunShort: false },
  R6_S: { label: "R6-S: hull 563,9 cm (TM), gear R3-d", G: G_d, short: true, gunShort: false },
  R6_SG: { label: "R6-SG: hull TM + laras -62 cm, gear R3-d", G: G_d, short: true, gunShort: true },
  R6_SGX: { label: "R6-SGX: R6-SG + gear R3-d digeser maju 25 cm", G: G_dx, short: true, gunShort: true },
};
const VB0 = M3.tanks.sherman.vb as number[], VBX = [VB0[0], -320, VB0[2], VB0[3] + 48];  // sama dengan vb_ext R5
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const meta: any = { vb: VB0, vb_ext: VBX, vars: {} };
for (const [id, v] of Object.entries(VARS)) {
  const files: any = {}; const [vx, vy, vw, vh] = VBX;
  for (const [sz, W] of [["L", 1100], ["48", 48], ["32", 32]] as const) {
    const px = W / vw, H = Math.max(1, Math.round(vh * px));
    const body = renderToStaticMarkup(<ShermanR6 c={C} s={{ t: 0, speed: 0 } as any} short={v.short} gunShort={v.gunShort} gear={<RunningGearView g={v.G.g} st={v.G.st} tone={GT} px={px} lod="B" shadowTop={56} />} />);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}" shape-rendering="geometricPrecision">${body}</svg>`;
    writeFileSync(`${O}/sherman_${id}_${sz}.svg`, svg); files[sz] = { sha256: sha(svg), W, H, px_per_cm: px, ground_y_px: -vy * px };
  }
  meta.vars[id] = { label: v.label, short: v.short, gunShort: v.gunShort, vb: VBX, wheels_x: v.G.g.wheels.map((w: any) => Math.round(w.x * 10) / 10), files };
}
writeFileSync(`${O}/meta_r6.json`, JSON.stringify(meta, null, 1)); console.log("ok", Object.keys(meta.vars));
