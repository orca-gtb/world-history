// lab/v3 R4 — render varian turret/kubah/selongsong/Schürzen Panzer IV ke lab/v3/out/tracks_r4. Tidak menyentuh out/tracks atau out/tracks_r3.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { RunningGearView, type GearTone } from "../tracks/render-track";
import { SPEC, pz4Gear, type RG } from "../tracks/adapters";
import { Panzer4R4, R4_ALL, type R4Parts } from "./body_r4";

const O = "lab/v3/out/tracks_r4"; mkdirSync(O, { recursive: true });
const PROP = JSON.parse(readFileSync("lab/v3/r3/specs/proposals_r3.json", "utf8"));
const M3 = JSON.parse(readFileSync("lab/v3/out/tracks_r3/meta_r3.json", "utf8"));
const fill = mixHex(VEH_TINT.panzer4, "#b99a70", 0);
const C: VTone = { fill, hi: mixHex("#8d7a5a", "#b99a70", 0), gear: mixHex(fill, "#6c5f48", 0.16) };
const GT: GearTone = { track: mixHex(C.fill, "#000000", 0.35), link: C.gear, tyre: mixHex(C.fill, "#000000", 0.2), face: mixHex(C.fill, C.hi, 0.3), dark: "#060708", hub: mixHex(C.fill, C.hi, 0.6) };
function withSpec<T>(ov: Record<string, number>, f: () => T): T {
  const saved = SPEC.pz4; const cl: RG = JSON.parse(JSON.stringify(saved));
  for (const [k, v] of Object.entries(ov)) cl.values[k] = { ...cl.values[k], value: v, kind: "R3", level: "C", src: "proposals_r3.json" };
  (SPEC as any).pz4 = cl; try { return f(); } finally { (SPEC as any).pz4 = saved; }
}
const G_Hp = withSpec(PROP.panzer4.R3Hp.overrides, pz4Gear), G_B = pz4Gear();
const NONE: R4Parts = { turret: false, cupola: false, sleeve: false, schurzen: false };
const VARS: Record<string, { label: string; G: any; parts: R4Parts }> = {
  R4_base: { label: "Pembanding: hull/turret v2 + gear R3-Hp (harus = R3Hp_B)", G: G_Hp, parts: NONE },
  R4_S: { label: "R4-S: hanya Schürzen P3", G: G_Hp, parts: { ...NONE, schurzen: true } },
  R4_TC: { label: "R4-TC: turret + kubah", G: G_Hp, parts: { ...NONE, turret: true, cupola: true } },
  R4_TCG: { label: "R4-TCG: turret + kubah + selongsong", G: G_Hp, parts: { ...R4_ALL, schurzen: false } },
  R4_ALL: { label: "R4-ALL: semua, gear R3-Hp", G: G_Hp, parts: R4_ALL },
  R4_ALL_onB: { label: "R4-ALL di atas gear r2-B (rollback gear)", G: G_B, parts: R4_ALL },
};
const [vx, vy, vw, vh] = M3.tanks.panzer4.vb as number[];
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const meta: any = { vb: [vx, vy, vw, vh], vars: {} };
for (const [id, v] of Object.entries(VARS)) {
  const files: any = {};
  for (const [sz, W] of [["L", 1100], ["48", 48], ["32", 32]] as const) {
    const px = W / vw, H = Math.max(1, Math.round(vh * px));
    const body = renderToStaticMarkup(<Panzer4R4 c={C} s={{ t: 0, speed: 0 } as any} parts={v.parts} gear={<RunningGearView g={v.G.g} st={v.G.st} tone={GT} px={px} lod="B" shadowTop={54} />} />);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}" shape-rendering="geometricPrecision">${body}</svg>`;
    writeFileSync(`${O}/panzer4_${id}_${sz}.svg`, svg); files[sz] = { sha256: sha(svg), W, H, px_per_cm: px, ground_y_px: -vy * px };
  }
  meta.vars[id] = { label: v.label, parts: v.parts, gear: v.G === G_Hp ? "R3Hp" : "B", wheels_x: v.G.g.wheels.map((w: any) => Math.round(w.x * 10) / 10), files };
}
writeFileSync(`${O}/meta_r4.json`, JSON.stringify(meta, null, 1)); console.log("ok", Object.keys(meta.vars));
