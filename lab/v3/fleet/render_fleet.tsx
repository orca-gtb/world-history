// lab/v3 fleet — render siluet lab 18 kendaraan dari specs/<veh>.json ke lab/v3/out/fleet (SVG; PNG lewat render_fleet.mjs).
// Datar, tanpa marking/lambang (aturan CLAUDE.md). Gear tracked pakai RunningGearView yang sama dengan Sherman/Pz IV lab.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { FleetVehicle } from "./fleet_vehicle";

const O = "lab/v3/out/fleet"; mkdirSync(O, { recursive: true });
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const meta: any = {};
for (const f of readdirSync("lab/v3/fleet/specs").filter((f) => f.endsWith(".json") && !f.includes(".measure"))) {
  const S = JSON.parse(readFileSync(`lab/v3/fleet/specs/${f}`, "utf8"));
  const xs = S.body.map((p: number[]) => p[0]); const gw = S.gear.g ? [...S.gear.g.wheels, S.gear.g.drive, S.gear.g.idler] : S.gear.wheels;
  const xmin = Math.min(...xs, ...gw.map((w: any) => w.x - w.r)) - 15, xmax = Math.max(...xs, S.gun ? S.gun.x1 : -1e9, ...gw.map((w: any) => w.x + w.r)) + 15;
  const hmax = Math.max(...S.body.map((p: number[]) => p[1])) + 15;
  const vb = [Math.floor(xmin), -Math.ceil(hmax), Math.ceil(xmax - xmin), Math.ceil(hmax) + 8];
  const files: any = {};
  for (const [sz, W] of [["L", 1100], ["48", 48], ["32", 32]] as const) {
    const px = W / vb[2], H = Math.max(1, Math.round(vb[3] * px));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb.join(" ")}" shape-rendering="geometricPrecision">${renderToStaticMarkup(<FleetVehicle S={S} px={px} />)}</svg>`;
    writeFileSync(`${O}/${S.veh}_${sz}.svg`, svg); files[sz] = { sha256: sha(svg), W, H, px_per_cm: px, ground_y_px: -vb[1] * px, x0_cm: vb[0] };
  }
  meta[S.veh] = { vb, files };
}
writeFileSync(`${O}/meta_fleet.json`, JSON.stringify(meta, null, 1)); console.log("ok", Object.keys(meta).length);
