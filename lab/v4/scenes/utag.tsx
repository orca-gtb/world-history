// lab/v4/scenes/utag.tsx — penanda unit untuk audit skala otomatis (scaleaudit di bagsc.mjs --audit).
// Tiap komponen unit dibungkus <g data-u=… data-upm=…>: satuan intrinsik per meter (dari calib.json, diukur piksel).
// Audit membaca skala layar (getCTM) × 1/upm = px per meter nyata, lalu membandingkan unit sebidang (data-band / garis tanah sama).
import React from "react";
import CAL from "./calib.json";
import { ManFigure as Man0 } from "../infantry/man_draw";
import { FleetVehicle as Fleet0 } from "../../v3/fleet/fleet_vehicle";
import { GunView as Gun0 } from "../artillery/gun";
import { Plane as Plane0 } from "../aircraft/plane";
import { Vehicle as Real0 } from "../fx/real";
import { SideVehicle as Side0 } from "../../v3/vehicles/core/render-side";
import { VEHICLES } from "../../../src/ww2/vehicles";
import { PAINT, Mark, LibPainted } from "./faction";
const C = CAL as Record<string, { units_per_m: number }>;
// satuan desain: manusia, fleet, meriam = cm; pesawat & Vehicle(real) = m; pustaka src/ww2 = tidak seragam → pakai hasil ukur
export const LIB_UPM: Record<string, number> = { su76m: C.su76m_lib.units_per_m, panzer_iv_h: C.p4h_lib.units_per_m, zis5_truck: C.zis5_lib.units_per_m, t34_76: C.t34_76_lib.units_per_m };
const tag = (u: string, upm: number, n: React.ReactNode, extra: Record<string, any> = {}) => <g data-u={u} data-upm={upm} {...extra}>{n}</g>;
export const ManFigure = (p: React.ComponentProps<typeof Man0>) => tag("man", 100, <Man0 {...p} />);
export const FleetVehicle = (p: React.ComponentProps<typeof Fleet0>) => tag("fleet:" + (p.S?.veh ?? "?"), 100, <Fleet0 {...p} />);
export const GunView = (p: React.ComponentProps<typeof Gun0>) => tag("gun:" + (p.S?.id ?? "?"), 100, <Gun0 {...p} />);
export const Plane = (p: React.ComponentProps<typeof Plane0>) => tag("plane:" + p.sp.id, 1, <Plane0 {...p} />, { "data-air": 1 });
export const Vehicle = (p: React.ComponentProps<typeof Real0>) => tag("real:" + (p.v as any).kind, 1, <Real0 {...p} />);
// SideVehicle menerapkan translate+scale(px) di dalam: penanda menyimpan px sebagai skala dalam
// T-34 terukur = Soviet: cat 4BO + bintang merah di sisi turret (keputusan 5 Des 2026). tone eksplisit (mis. papan triplek) tetap dihormati.
const SU_TONE = { body: PAINT.su.fill, side: PAINT.su.fill, gear: "#25251c", tyre: "#1b1a16", hi: PAINT.su.hi, link: "#3a3a2e" };
const turretMark = (g: any) => { const T = g.turret as number[][]; if (!T?.length) return null; const xs = T.map((q) => q[0]), ys = T.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2 - 8, cy = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.min(22, (Math.max(...ys) - Math.min(...ys)) * 0.3);
  return <Mark side="su" cx={cx} cy={-cy} r={r} />; };   // geometri v3 y ke atas
export const SideVehicle = (p: React.ComponentProps<typeof Side0>) => tag("side:t34", 100 * p.px, <Side0 tone={SU_TONE} mark={turretMark(p.g)} {...p} />);
/** gambar pustaka src/ww2 dengan skala BENAR: 1 satuan keluar = 1 cm (jadi setara fleet/manusia) */
export const libDraw = (id: string, col: string) => { const v = VEHICLES.find((x) => x.id === id)!, s = 100 / LIB_UPM[id]; return <g data-u={"lib:" + id} data-upm={100}><g transform={`scale(${s.toFixed(4)})`}>{col === "faction" ? <LibPainted id={id} draw={v.draw} /> : v.draw(col)}</g></g>; };
