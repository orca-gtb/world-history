// lab/v3 tracks — adapter: spec running gear (JSON ber-provenance) -> RunningGear + GearStyle per tank/varian geometri.
// Semua angka geometri dibaca dari specs/*.rg.json; di sini hanya aturan turunan yang didokumentasikan.
import { readFileSync } from "fs";
import { solveTrack, type RunningGear, type Wheel } from "./track";
import type { GearStyle, Bogie } from "./render-track";
import type { SideGeo } from "../vehicles/core/solve-side";

type V = { value: any; kind: string; level: string; src: string; note?: string };
export type RG = { id: string; values: Record<string, V> };
const load = (n: string): RG => JSON.parse(readFileSync(`lab/v3/tracks/specs/${n}.rg.json`, "utf8"));
const num = (s: RG, k: string): number => { const v = s.values[k]; if (!v || typeof v.value !== "number") throw new Error(`${s.id}: ${k}`); return v.value; };
const arr = (s: RG, k: string): any[] => s.values[k].value;
export const SPEC = { pz4: load("pz4"), sherman: load("sherman"), t34: load("t34") };

/** Panzer IV G2: tata letak dari foto P-THUN (satuan p) + jangkar ujung hull v2. */
export function pz4Gear(): { g: RunningGear; st: GearStyle; derived: Record<string, number> } {
  const s = SPEC.pz4, T = num(s, "T"), p = num(s, "wheel_pitch"), r = num(s, "wheel_r"), hub = T + r;
  const rw1 = num(s, "fender_rear_x") + num(s, "rw1_from_fender_rear_p") * p;
  const wheels: Wheel[] = Array.from({ length: num(s, "wheel_n") }, (_, i) => ({ x: rw1 - i * p, h: hub, r }));
  const drive = { x: rw1 + num(s, "sprocket_ahead_p") * p, h: hub + num(s, "sprocket_hub_above_rw_hub"), r: num(s, "sprocket_tip_r") - T * 0.5, end: "front" as const };
  const idler = { x: rw1 - (num(s, "wheel_n") - 1 + num(s, "idler_behind_p")) * p, h: hub + num(s, "idler_hub_above_rw_hub"), r: num(s, "idler_r") };
  const rollers = (arr(s, "rollers_p") as number[]).map((t) => ({ x: rw1 - t * p, h: hub + num(s, "roller_hub_above_rw_hub"), r: num(s, "roller_r") }));
  const bogies: Bogie[] = (arr(s, "bogie_pairs") as number[][]).map(([a, b]) => ({ kind: "pz4_leaf", x0: wheels[b - 1].x - r * 0.15, x1: wheels[a - 1].x + r * 0.15, top: hub + num(s, "bogie_top_above_hub") }));
  const g: RunningGear = { wheels, drive, idler, rollers, T, pitch: num(s, "pitch"), sagPerSpan: num(s, "sag_per_span"), sagMax: num(s, "sag_max") };
  return { g, st: { wheel: "pz4", drive: "teeth", idlerSpokes: num(s, "idler_spokes"), idlerKind: "spoked", bogies, grousers: s.values.grousers.value }, derived: { rw1, p } };
}

/** Sherman: G1 = posisi x roda/sproket/idler v2; G2 = rasio foto P-NYSMM, skala P diselesaikan dari panjang sabuk 79 x 6 in.
 *  Tinggi (sproket, idler, run atas) = rasio foto x P (G1: P = jarak bogie v2 121 cm; G2: P hasil sabuk). */
export function shermanGear(variant: "G1" | "G2"): { g: RunningGear; st: GearStyle; derived: Record<string, number> } {
  const s = SPEC.sherman, T = num(s, "T"), r = num(s, "wheel_r"), hub = T + r, rr = num(s, "roller_r");
  const Pv2 = (() => { const xs = arr(s, "g1_wheels_x") as number[]; return ((xs[0] + xs[1]) - (xs[4] + xs[5])) / 4; })();
  const build = (P: number, xs: number[], sx: number, ix: number, rollX: number[]): RunningGear => {
    const Ph = P, upper = hub + num(s, "upper_run_above_rw_hub_P") * Ph;
    return {
      wheels: xs.map((x) => ({ x, h: hub, r })), T, pitch: num(s, "pitch"), sagPerSpan: num(s, "sag_per_span"), sagMax: num(s, "sag_max"),
      drive: { x: sx, h: hub + num(s, "sprocket_hub_above_rw_hub_P") * Ph, r: num(s, "sprocket_r"), end: "front" },
      idler: { x: ix, h: hub + num(s, "idler_hub_above_rw_hub_P") * Ph, r: num(s, "idler_r") },
      rollers: rollX.map((x) => ({ x, h: upper - rr, r: rr })),
    };
  };
  let g: RunningGear, P: number;
  if (variant === "G1") {
    const xs = arr(s, "g1_wheels_x") as number[]; P = Pv2;                                          // jarak bogie v2 (rata-rata)
    g = build(P, xs, num(s, "g1_sprocket_x"), num(s, "g1_idler_x"), arr(s, "rollers_x_v2"));
  } else {
    const d = num(s, "pair_ratio_dP"), ri = num(s, "idler_r"), ixFix = -294 + num(s, "idler_rear_clear") + ri;
    const mk = (P: number) => { const rear = ixFix + num(s, "idler_behind_P") * P, t = [2 + d, 2, 1 + d, 1, d, 0];
      const xs = t.map((k) => rear + k * P), rollX = [0, 1, 2].map((k) => rear + (2 - k + d / 2) * P);
      return build(P, xs, rear + (2 + d + num(s, "sprocket_ahead_P")) * P, ixFix, rollX); };
    let lo = 80, hi = 220;                                                                    // bisection: panjang sabuk tengah = 79 x pitch
    for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (solveTrack(mk(mid)).midLen > num(s, "belt_length")) hi = mid; else lo = mid; }
    P = (lo + hi) / 2; g = mk(P);
  }
  const xs = g.wheels.map((w) => w.x);
  const bogies: Bogie[] = [0, 2, 4].map((i, k) => ({ kind: "vvss", x0: Math.min(xs[i], xs[i + 1]) + r * 0.25, x1: Math.max(xs[i], xs[i + 1]) - r * 0.25, top: g.rollers[k].h }));
  return { g, st: { wheel: "sherman", drive: "teeth", idlerSpokes: 0, idlerKind: "disc", bogies, grousers: s.values.grousers.value }, derived: { P } };
}

/** T-34: posisi dari SideGeo a.3 apa adanya; pitch diturunkan dari panjang sabuk tengah / 72. */
export function t34Gear(geo: SideGeo): { g: RunningGear; st: GearStyle; derived: Record<string, number> } {
  const s = SPEC.t34, T = geo.input.trackT, links = num(s, "links");
  const base: RunningGear = {
    wheels: geo.wheels.map((w) => ({ x: w.x, h: w.h, r: w.r })), T, pitch: 1, rollers: [],
    drive: { x: geo.drive.x, h: geo.drive.h, r: geo.drive.r, end: geo.input.drive.end }, idler: { x: geo.idler.x, h: geo.idler.h, r: geo.idler.r },
    sagPerSpan: num(s, "sag_per_span"), sagMax: num(s, "sag_max"),
  };
  const pitch = solveTrack(base).midLen / links;
  return { g: { ...base, pitch }, st: { wheel: "t34", drive: "rollers", driveRollers: num(s, "drive_rollers"), idlerSpokes: 8, idlerKind: "spoked", bogies: [], grousers: s.values.grousers.value }, derived: { pitch } };
}
