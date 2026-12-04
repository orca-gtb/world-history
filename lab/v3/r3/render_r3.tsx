// lab/v3 Track R3 — render varian geometri baru ke lab/v3/out/tracks_r3 (TIDAK menimpa lab/v3/out/tracks r2).
// Geometri = spec r2 (lab/v3/tracks/specs/*.rg.json) + override dari lab/v3/r3/specs/proposals_r3.json, dirakit lewat adapter r2
// yang sama (pz4Gear/shermanGear) dengan spec ditukar sementara (withSpec). Hull/turret = salinan v2 yang sama dengan r2.
// LOD semua varian = "B" (LOD rekomendasi r2) supaya perbandingan hanya memisahkan GEOMETRI.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { Panzer4Lab, ShermanLab } from "../tracks/bodies";
import { RunningGearView, lodRules, type GearTone, type Lod } from "../tracks/render-track";
import { solveTrack } from "../tracks/track";
import { SPEC, pz4Gear, shermanGear, type RG } from "../tracks/adapters";

const O = "lab/v3/out/tracks_r3"; mkdirSync(O, { recursive: true });
const RS = (n: React.ReactElement) => renderToStaticMarkup(n);
const st0 = { t: 0, speed: 0 };
const vtone = (kind: "panzer4" | "sherman"): VTone => { const fill = mixHex(VEH_TINT[kind], "#b99a70", 0); return { fill, hi: mixHex("#8d7a5a", "#b99a70", 0), gear: mixHex(fill, "#6c5f48", 0.16) }; };
const gtoneV2 = (c: VTone): GearTone => ({ track: mixHex(c.fill, "#000000", 0.35), link: c.gear, tyre: mixHex(c.fill, "#000000", 0.2), face: mixHex(c.fill, c.hi, 0.3), dark: "#060708", hub: mixHex(c.fill, c.hi, 0.6) });
const PROP = JSON.parse(readFileSync("lab/v3/r3/specs/proposals_r3.json", "utf8"));
const R2META = JSON.parse(readFileSync("lab/v3/out/tracks/meta.json", "utf8"));

function withSpec<T>(key: "pz4" | "sherman", ov: Record<string, number>, f: () => T): T {
  const saved = SPEC[key]; const cl: RG = JSON.parse(JSON.stringify(saved));
  for (const [k, v] of Object.entries(ov)) { if (!cl.values[k]) throw new Error(`override tak dikenal ${k}`); cl.values[k] = { ...cl.values[k], value: v, kind: "R3", level: "C", src: "proposals_r3.json" }; }
  (SPEC as any)[key] = cl; try { return f(); } finally { (SPEC as any)[key] = saved; }
}
type G = ReturnType<typeof pz4Gear>;
const GEARS: Record<string, Record<string, { label: string; G: G | null; ov: Record<string, number> }>> = {
  panzer4: {
    v2: { label: "SEBELUM: v2 (produksi)", G: null, ov: {} },
    B: { label: "R2-B (rekomendasi r2, geometri lab G2)", G: pz4Gear(), ov: {} },
    R3H_B: { label: "R3-H: ujung dari P3 (Ausf. H), LOD B", G: withSpec("pz4", PROP.panzer4.R3H.overrides, pz4Gear), ov: PROP.panzer4.R3H.overrides },
    R3Hp_B: { label: "R3-Hp: proporsi P3 penuh, p = " + PROP.panzer4.R3Hp.overrides.wheel_pitch + " cm, LOD B", G: withSpec("pz4", PROP.panzer4.R3Hp.overrides, pz4Gear), ov: PROP.panzer4.R3Hp.overrides },
    R3FG_B: { label: "R3-FG: ujung dari P1 (F2/G, sensitivitas), LOD B", G: withSpec("pz4", PROP.panzer4.R3FG.overrides, pz4Gear), ov: PROP.panzer4.R3FG.overrides },
  },
  sherman: {
    v2: { label: "SEBELUM: v2 (produksi)", G: null, ov: {} },
    G2B: { label: "R2-G2B (rekomendasi r2)", G: shermanGear("G2"), ov: {} },
    R3d_B: { label: "R3-d: d/P 0,600 -> " + PROP.sherman.R3d.overrides.pair_ratio_dP + " (S2+S3), LOD B", G: withSpec("sherman", PROP.sherman.R3d.overrides, () => shermanGear("G2")), ov: PROP.sherman.R3d.overrides },
  },
};
const VB: Record<string, [number, number, number, number]> = { panzer4: R2META.tanks.panzer4.vb, sherman: R2META.tanks.sherman.vb };
const SIZES: Record<"L" | "48" | "32", number> = { L: 1100, "48": 48, "32": 32 };
const pzC = vtone("panzer4"), shC = vtone("sherman");
const draw = (tank: string, G: G | null, px: number, lod: Lod) => {
  const gear = G ? <RunningGearView g={G.g} st={G.st} tone={gtoneV2(tank === "panzer4" ? pzC : shC)} px={px} lod={lod} shadowTop={tank === "panzer4" ? 54 : 56} /> : undefined;
  return tank === "panzer4" ? <Panzer4Lab c={pzC} s={st0} gear={gear} /> : <ShermanLab c={shC} s={st0} gear={gear} />;
};
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const meta: Record<string, any> = { tanks: {}, r2_identity: {} };
for (const [tank, vars] of Object.entries(GEARS)) {
  const [vx, vy, vw, vh] = VB[tank]; meta.tanks[tank] = { vb: VB[tank], vars: {} };
  for (const [id, v] of Object.entries(vars)) {
    const files: Record<string, any> = {};
    for (const sz of ["L", "48", "32"] as const) {
      const W = SIZES[sz], px = W / vw, H = Math.max(1, Math.round(vh * px));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}" shape-rendering="geometricPrecision">${RS(draw(tank, v.G, px, "B"))}</svg>`;
      writeFileSync(`${O}/${tank}_${id}_${sz}.svg`, svg); files[sz] = { sha256: sha(svg), W, H, px_per_cm: px, ground_y_px: (0 - vy) * px };
    }
    let mech: any = null;
    if (v.G) {
      const tg = solveTrack(v.G.g), g = v.G.g, ref = tank === "panzer4" ? 99 : 79;
      const tipR = g.drive.r + (tank === "panzer4" ? g.T * 0.5 : 0);
      mech = { derived: v.G.derived, wheels_x: g.wheels.map((w) => Math.round(w.x * 10) / 10), hub_h: g.wheels[0].h, wheel_r: g.wheels[0].r, drive: g.drive, idler: g.idler, rollers: g.rollers, T: g.T,
        belt_cm: Math.round(tg.midLen), links_from_pitch: tg.report.links_from_pitch, links_ref: ref, belt_vs_ref_pct: Math.round((tg.midLen / (ref * g.pitch) - 1) * 1000) / 10,
        upper_min_clear_cm: tg.report.upper_min_clear_cm, wheel_contacts_upper: tg.report.wheel_contacts_upper, spans: tg.report.spans,
        sprocket_front_edge_x: Math.round((g.drive.x + tipR) * 10) / 10, idler_rear_edge_x: Math.round((g.idler.x - g.idler.r) * 10) / 10, hull_x: [-294, 294],
        lod_48: lodRules(g, 48 / vw, "B"), lod_32: lodRules(g, 32 / vw, "B") };
    }
    meta.tanks[tank].vars[id] = { label: v.label, overrides: v.ov, lod: v.G ? "B" : null, files, mech };
  }
}
// identitas: render R2 rekomendasi lewat pipeline R3 harus byte-identik dengan file r2 (geometri dasar tidak bergeser)
for (const [tank, id2, id3] of [["panzer4", "B", "B"], ["sherman", "G2B", "G2B"], ["panzer4", "v2", "v2"], ["sherman", "v2", "v2"]]) {
  meta.r2_identity[`${tank}:${id3}`] = Object.fromEntries((["L", "48", "32"] as const).map((sz) => [sz, R2META.tanks[tank].vars[id2].files[sz].sha256 === meta.tanks[tank].vars[id3].files[sz].sha256]));
}
writeFileSync(`${O}/meta_r3.json`, JSON.stringify(meta, null, 1));
console.log(JSON.stringify(meta.r2_identity));
for (const t of Object.keys(GEARS)) for (const [id, v] of Object.entries(meta.tanks[t].vars) as any) if (v.mech) console.log(t, id, JSON.stringify({ links: v.mech.links_from_pitch, pct: v.mech.belt_vs_ref_pct, drive: [Math.round(v.mech.drive.x * 10) / 10, v.mech.drive.h], idler: [Math.round(v.mech.idler.x * 10) / 10, v.mech.idler.h], sfront: v.mech.sprocket_front_edge_x, irear: v.mech.idler_rear_edge_x, P: v.mech.derived.P, clear: v.mech.upper_min_clear_cm, wx: v.mech.wheels_x }));
