// lab/v3 TRACK SYSTEM REFINEMENT — render before/alternatif tiap tank ke lab/v3/out/tracks/*.svg + meta.json.
// 1) Verifikasi bodi: salinan hull/turret v2 (Panzer IV, Sherman) harus identik string dgn Vehicle v2; T-34: hull+gear+rest == SideBody a.3.
// 2) Render ukuran besar, 48 px, 32 px (lebar bbox tampilan), LOD dihitung dari skala render sebenarnya.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { Vehicle, VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { Panzer4Lab, ShermanLab } from "../tracks/bodies";
import { RunningGearView, lodRules, type GearTone, type Lod } from "../tracks/render-track";
import { solveTrack } from "../tracks/track";
import { pz4Gear, shermanGear, t34Gear } from "../tracks/adapters";
import { T34BodyLab, splitSideBody } from "../tracks/t34body";
import { type Spec } from "../vehicles/core/spec";
import { solveSide, poseSide } from "../vehicles/core/solve-side";
import { SideBody, DEFAULT_TONE } from "../vehicles/core/render-side";
import { t34Input } from "../vehicles/packs/ww2/t34_obr42";

const O = "lab/v3/out/tracks"; mkdirSync(O, { recursive: true });
const RS = (n: React.ReactElement) => renderToStaticMarkup(n);
const st0 = { t: 0, speed: 0 };
const vtone = (kind: "panzer4" | "sherman"): VTone => { const fill = mixHex(VEH_TINT[kind], "#b99a70", 0); return { fill, hi: mixHex("#8d7a5a", "#b99a70", 0), gear: mixHex(fill, "#6c5f48", 0.16) }; };
const gtoneV2 = (c: VTone): GearTone => ({ track: mixHex(c.fill, "#000000", 0.35), link: c.gear, tyre: mixHex(c.fill, "#000000", 0.2), face: mixHex(c.fill, c.hi, 0.3), dark: "#060708", hub: mixHex(c.fill, c.hi, 0.6) });
const T = DEFAULT_TONE, gtoneT34: GearTone = { track: T.gear, link: T.link, tyre: T.tyre, face: T.side, dark: "#0e0d0a", hub: mixHex(T.side, T.hi, 0.35) };

// ---------- 1. verifikasi identitas bodi ----------
const checks: Record<string, unknown> = {};
for (const kind of ["panzer4", "sherman"] as const) {
  const ref = RS(<Vehicle kind={kind} t={0} x={0} y={0} px={1} rim={false} shadow={false} />);
  const c = vtone(kind), B = kind === "panzer4" ? Panzer4Lab : ShermanLab;
  const lab = RS(<g><g transform="translate(0,0) scale(1,1)"><B c={c} s={st0} /></g></g>);
  checks[kind] = { identical_to_v2: ref === lab, len: ref.length };
}
const spec: Spec = JSON.parse(readFileSync("lab/v3/vehicles/packs/ww2/t34_obr42.spec.json", "utf8"));
const geo = solveSide(t34Input(spec, "2hatch")), pose = poseSide(geo, 0);
{
  const m = RS(<SideBody g={geo} pose={pose} tone={T} />), sp = splitSideBody(m), open = m.slice(0, m.indexOf(">") + 1);
  checks.t34 = { concat_identical: open + sp.hull + sp.gear + sp.rest + "</g>" === m, hull_paths: (sp.hull.match(/<path/g) || []).length,
    gear_has_evenodd: sp.gear.includes("evenodd"), gear_paths: (sp.gear.match(/<path/g) || []).length, rest_starts_path: sp.rest.startsWith("<path") };
}

// ---------- 2. varian ----------
const pz = pz4Gear(), shG1 = shermanGear("G1"), shG2 = shermanGear("G2"), t3 = t34Gear(geo);
type Var = { id: string; label: string; draw: (px: number) => React.ReactElement; sizes?: ("L" | "48" | "32")[]; cfg?: { gear: string; lod: Lod | null } };
// SATU sumber kebenaran rekomendasi (review 4 Des 2026: T-34 = A). Skrip metrik/contact sheet membaca ini dari meta.json, tidak hardcode.
export const RECOMMENDED: Record<string, string> = { panzer4: "B", sherman: "G2B", t34: "A" };
export const BEFORE_ID: Record<string, string> = { panzer4: "v2", sherman: "v2", t34: "a3" };
const gearEl = (G: typeof pz, tone: GearTone, px: number, lod: Lod, shadowTop?: number) => <RunningGearView g={G.g} st={G.st} tone={tone} px={px} lod={lod} shadowTop={shadowTop} />;
const pzC = vtone("panzer4"), shC = vtone("sherman");
const t34Wrap = (gear?: string) => <T34BodyLab g={geo} pose={pose} tone={T} gearSvg={gear} renderStatic={RS} />;
const TANKS: Record<string, { vb: [number, number, number, number]; vars: Var[] }> = {
  panzer4: { vb: [-306, -276, 740, 282], vars: [
    { id: "v2", label: "SEBELUM: v2 (produksi)", draw: () => <Panzer4Lab c={pzC} s={st0} /> },
    { id: "A", label: "A: mekanis penuh", draw: (px) => <Panzer4Lab c={pzC} s={st0} gear={gearEl(pz, gtoneV2(pzC), px, "A", 54)} /> },
    { id: "B", label: "B: LOD, celah ditutup saat kecil", draw: (px) => <Panzer4Lab c={pzC} s={st0} gear={gearEl(pz, gtoneV2(pzC), px, "B", 54)} /> },
    { id: "C", label: "C: LOD, celah terbuka", draw: (px) => <Panzer4Lab c={pzC} s={st0} gear={gearEl(pz, gtoneV2(pzC), px, "C", 54)} /> },
    { id: "v2_noskirt", label: "v2 tanpa Schürzen (cek mekanis)", draw: () => <Panzer4Lab c={pzC} s={st0} schurzen={false} gear={undefined} />, sizes: ["L"] },
    { id: "A_noskirt", label: "A tanpa Schürzen (cek mekanis)", draw: (px) => <Panzer4Lab c={pzC} s={st0} schurzen={false} gear={gearEl(pz, gtoneV2(pzC), px, "A", 54)} />, sizes: ["L"] },
  ] },
  sherman: { vb: [-310, -272, 672, 278], vars: [
    { id: "v2", label: "SEBELUM: v2 (produksi)", draw: () => <ShermanLab c={shC} s={st0} /> },
    { id: "G1A", label: "G1-A: posisi x v2, mekanis penuh", draw: (px) => <ShermanLab c={shC} s={st0} gear={gearEl(shG1, gtoneV2(shC), px, "A", 56)} /> },
    { id: "G2A", label: "G2-A: rasio foto + sabuk 79x6 in, mekanis penuh", draw: (px) => <ShermanLab c={shC} s={st0} gear={gearEl(shG2, gtoneV2(shC), px, "A", 56)} /> },
    { id: "G2B", label: "G2-B: LOD, celah ditutup saat kecil", draw: (px) => <ShermanLab c={shC} s={st0} gear={gearEl(shG2, gtoneV2(shC), px, "B", 56)} /> },
    { id: "G2C", label: "G2-C: LOD, celah terbuka", draw: (px) => <ShermanLab c={shC} s={st0} gear={gearEl(shG2, gtoneV2(shC), px, "C", 56)} /> },
  ] },
  t34: { vb: [0, 0, 0, 0], vars: [
    { id: "a3", label: "SEBELUM: Varian A a.3 (lab, disetujui)", draw: () => t34Wrap() },
    { id: "A", label: "A: mekanis penuh (posisi roda tetap)", draw: (px) => t34Wrap(RS(gearEl(t3, gtoneT34, px, "A", geo.input.groundClearance))) },
    { id: "B", label: "B: LOD, celah ditutup saat kecil", draw: (px) => t34Wrap(RS(gearEl(t3, gtoneT34, px, "B", geo.input.groundClearance))) },
    { id: "C", label: "C: LOD, celah terbuka", draw: (px) => t34Wrap(RS(gearEl(t3, gtoneT34, px, "C", geo.input.groundClearance))) },
  ] },
};
{ // viewBox T-34 dari geometri a.3
  const xs = geo.outerPoly.map((p) => p[0]), x0 = Math.min(...xs, ...geo.hull.map((p) => p[0])) - 8, x1 = geo.muzzle[0] + 8;
  const top = Math.max(...geo.turret.map((p) => p[1]), ...geo.roofParts.flat().map((p) => p[1])) + 8;
  TANKS.t34.vb = [Math.floor(x0), -Math.ceil(top), Math.ceil(x1 - x0), Math.ceil(top) + 6];
}

const cfgOf = (tank: string, id: string) => {
  if (id === BEFORE_ID[tank] || id === "v2_noskirt") return { gear: "none (bodi asli)", lod: null };
  const gear = tank === "panzer4" ? "pz4Gear() G2" : tank === "sherman" ? (id.startsWith("G1") ? "shermanGear(G1)" : "shermanGear(G2)") : "t34Gear(a3 geo)";
  return { gear, lod: id.replace("_noskirt", "").slice(-1) as Lod };
};
const meta: Record<string, any> = { checks, tanks: {}, recommended: RECOMMENDED, before: BEFORE_ID };
const SIZES: Record<"L" | "48" | "32", number> = { L: 1100, "48": 48, "32": 32 };
for (const [tank, def] of Object.entries(TANKS)) {
  const [vx, vy, vw, vh] = def.vb; meta.tanks[tank] = { vb: def.vb, vars: {} };
  for (const v of def.vars) {
    meta.tanks[tank].vars[v.id] = { label: v.label, cfg: cfgOf(tank, v.id), recommended: RECOMMENDED[tank] === v.id, files: {} };
    for (const sz of v.sizes ?? (["L", "48", "32"] as const)) {
      const W = SIZES[sz], px = W / vw, H = Math.max(1, Math.round(vh * px));
      const body = RS(v.draw(px));
      writeFileSync(`${O}/${tank}_${v.id}_${sz}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}" shape-rendering="geometricPrecision">${body}</svg>`);
      meta.tanks[tank].vars[v.id].files[sz] = { sha256: require("crypto").createHash("sha256").update(readFileSync(`${O}/${tank}_${v.id}_${sz}.svg`)).digest("hex"), file: `${tank}_${v.id}_${sz}.svg`, W, H, px_per_cm: px, ground_y_px: (0 - vy) * px };
    }
  }
}
// ---------- 3. laporan mekanis + aturan LOD ----------
const mech = (name: string, G: { g: any; derived: Record<string, number> }, linksRef?: number) => {
  const tg = solveTrack(G.g), vw = (TANKS as any)[name.split(":")[0]].vb[2];
  return { name, derived: G.derived, wheels_x: G.g.wheels.map((w: any) => Math.round(w.x * 10) / 10), wheel_hub_h: G.g.wheels[0].h,
    drive: G.g.drive, idler: G.g.idler, rollers: G.g.rollers, T: G.g.T, pitch: Math.round(G.g.pitch * 100) / 100, report: tg.report, n_links_drawn: tg.nLinks,
    links_ref: linksRef ?? null, belt_vs_ref_pct: linksRef ? Math.round((tg.midLen / (linksRef * G.g.pitch) - 1) * 1000) / 10 : null,
    lod: Object.fromEntries((["48", "32", "L"] as const).map((s) => [s, Object.fromEntries((["B", "C"] as Lod[]).map((m) => [m, lodRules(G.g, SIZES[s] / vw, m)]))])) };
};
meta.mechanics = [mech("panzer4:G2", pz, 99), mech("sherman:G1", shG1, 79), mech("sherman:G2", shG2, 79), mech("t34:a3pos", t3, 72)];
// v2 sebagai pembanding: jarak antar roda & tumpang tindih
meta.v2_geometry = {
  panzer4: { wheels_x: [-217, -183, -115, -81, -13, 21, 89, 123], r: 24, hub_h: 24, sprocket: [262, 30, 29], idler: [-268, 24, 24], rollers: { x: [-160, -90, -20, 52], h: 60, r: 9 }, hull_bottom_h: 54, note: "run atas & roller digambar SEBELUM hull -> tertutup hull (y < -54)" },
  sherman: { wheels_x: [-171, -119, -47, 5, 71, 123], r: 28, hub_h: 29, sprocket: [252, 33, 30], idler: [-258, 30, 27], rollers: { x: [-148, -24, 100], h: 72, r: 8.5 }, hull_bottom_h: 56, note: "run atas, roller, blok bogie tertutup hull (y < -56); tepi bawah sproket/idler 3 cm di atas tanah" },
};
writeFileSync(`${O}/meta.json`, JSON.stringify(meta, null, 1));
console.log(JSON.stringify(checks));
console.log(JSON.stringify(meta.mechanics.map((m: any) => ({ n: m.name, derived: m.derived, len: m.report.length_cm, links: m.report.links_from_pitch, ref: m.links_ref, pct: m.belt_vs_ref_pct, clear: m.report.upper_min_clear_cm, spans: m.report.spans, contacts: m.report.wheel_contacts_upper }))));
