// lab/v3 R4 — Panzer IV dengan turret, kubah, selongsong meriam, dan Schürzen dari pengukuran P1/P3 (lab/v3/r4/specs/pz4_r4.json).
// HULL = salinan v2 yang sama persis dengan lab/v3/tracks/bodies.tsx (tidak diubah). bodies.tsx dan src/ tidak disentuh.
// Opsi `parts` memisahkan tiap perubahan supaya bisa dinilai satu per satu (turret, kubah, selongsong, schurzen).
import React from "react";
import { hash, type V } from "../../../src/ww2/v2/math";
import type { VTone, VState } from "../../../src/ww2/v2/Vehicles2";
import SPEC from "./specs/pz4_r4.json";

const F = (n: number) => Math.round(n * 10) / 10;
const poly = (p: V[]) => "M" + p.map((q) => `${F(q[0])},${F(q[1])}`).join(" L") + " Z";
const recoilOf = (t: number, fs?: number[]) => { let r = 0; if (fs) for (const s of fs) { const d = t - s; if (d >= 0 && d < 1.4) r = Math.max(r, (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) / 0.32))); } return r; };

export type R4Parts = { turret: boolean; cupola: boolean; sleeve: boolean; schurzen: boolean };
export const R4_ALL: R4Parts = { turret: true, cupola: true, sleeve: true, schurzen: true };
type P = { c: VTone; s: VState; gear: React.ReactNode; parts: R4Parts };

export const Panzer4R4: React.FC<P> = ({ c, s, gear, parts }) => {
  const rr = recoilOf(s.t, s.fireTimes);
  // hull v2, identik
  const hull = <>
    <path d={poly([[-290, -54], [-294, -136], [-270, -144], [-120, -146], [-86, -154], [-60, -164], [76, -164], [96, -158], [270, -142], [294, -132], [294, -54]])} fill={c.fill} />
    <path d="M96,-142 L270,-128 M-270,-130 L-120,-132" stroke={c.hi} strokeWidth={0.8} opacity={0.35} fill="none" />
  </>;
  // Schürzen v2 (pembanding)
  const skirtsV2 = Array.from({ length: 8 }).map((_, i) => { if (i === 3) return null; const x = -258 + i * 53, tilt = (hash(i * 3.1) - 0.5) * 3.2, top = -152 + (i % 3) * 1.4; return <g key={i} transform={`rotate(${F(tilt)} ${x + 25} -90)`}><path d={poly([[x, -58], [x, top], [x + 50, top - 2], [x + 50, -60]])} fill={c.gear} /><path d={`M${x + 4},${top + 6} L${x + 46},${top + 4}`} stroke={c.hi} strokeWidth={0.7} opacity={0.32} /></g>; });
  // Schürzen R4 (P3): satu garis luar menerus + garis sambungan pelat
  const hs = SPEC.hull_schurzen;
  // tinggi tepi atas/bawah garis luar Schürzen di x (interpolasi linear), supaya garis sambungan tidak keluar dari pelat
  const edgeY = (x: number, top: boolean) => {
    const P = hs.cm as V[], n = P.length, ys: number[] = [];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) ys.push(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])); }
    return top ? Math.min(...ys) : Math.max(...ys);
  };
  const skirtsR4 = <g>
    <path d={poly(hs.cm as V[])} fill={c.gear} />
    {hs.seams_x.map((x, i) => <path key={i} d={`M${F(x)},${F(edgeY(x, false) - 3)} L${F(x)},${F(edgeY(x, true) + 3)}`} stroke={c.hi} strokeWidth={0.9} opacity={0.3} />)}
    <path d={"M" + (hs.cm as V[]).slice(0, 5).map((q) => `${F(q[0])},${F(q[1] + 5)}`).join(" L")} stroke={c.hi} strokeWidth={0.7} opacity={0.3} fill="none" />
  </g>;
  // turret v2 (pembanding)
  const turretV2 = <>
    <path d={poly([[-58, -162], [-64, -208], [-48, -230], [60, -230], [72, -208], [72, -164]])} fill={c.fill} />
    {[-40, -14, 12, 38].map((x, i) => <path key={i} d={poly([[x - 4, -164], [x - 5.4 + hash(i) * 2, -204 + hash(i + 3) * 8], [x + 24, -206], [x + 25, -164]])} fill={c.gear} opacity={0.92} />)}
    <path d={poly([[-82, -176], [-82, -210], [-58, -210], [-58, -176]])} fill={c.gear} />
  </>;
  const cupolaV2 = <><rect x={-38} y={-250} width={32} height={22} rx={3} fill={c.fill} /><rect x={-35} y={-245} width={26} height={3} fill={c.hi} opacity={0.25} /><path d="M-22,-250 L-22,-266 M-28,-266 L-14,-266" stroke={c.fill} strokeWidth={2} fill="none" /></>;
  // turret R4: badan (P1) + skirt turret Ausf. H (P3)
  const ts = SPEC.turret_skirt.cm;
  const turretR4 = <>
    <path d={poly(SPEC.turret_body.cm as V[])} fill={c.fill} />
    <path d={poly([[ts.x0, ts.y_bot], [ts.x0, ts.y_top], [ts.x1, ts.y_top], [ts.x1, ts.y_bot]])} fill={c.gear} />
    {ts.seams_x.map((x, i) => <path key={i} d={`M${F(x)},${F(ts.y_bot - 2)} L${F(x)},${F(ts.y_top + 2)}`} stroke={c.hi} strokeWidth={0.8} opacity={0.3} />)}
    <path d={`M${F(ts.x0 + 3)},${F(ts.y_top + 4)} L${F(ts.x1 - 3)},${F(ts.y_top + 4)}`} stroke={c.hi} strokeWidth={0.7} opacity={0.3} />
  </>;
  const cu = SPEC.cupola.cm;
  const cupolaR4 = <>
    <rect x={cu.collar.x0} y={cu.collar.y0} width={F(cu.collar.x1 - cu.collar.x0)} height={F(cu.collar.y1 - cu.collar.y0)} fill={c.fill} />
    <rect x={cu.drum.x0} y={cu.drum.y0} width={F(cu.drum.x1 - cu.drum.x0)} height={F(cu.drum.y1 - cu.drum.y0) + 1} rx={2} fill={c.fill} />
    <path d={`M${F(cu.drum.x0 + 3)},${F(cu.drum.y0 + 7)} L${F(cu.drum.x1 - 3)},${F(cu.drum.y0 + 7)}`} stroke={c.hi} strokeWidth={2.2} opacity={0.28} />
    <rect x={cu.lid.x0} y={cu.lid.y0} width={F(cu.lid.x1 - cu.lid.x0)} height={F(cu.lid.y1 - cu.lid.y0) + 1} rx={2.5} fill={c.fill} />
  </>;
  // meriam v2 (dengan mundur/recoil). Mantlet v2 tetap digambar; di R4 tertutup skirt turret, sama seperti di P3.
  const gun = <g transform={`translate(${F(-rr * 24)},0) rotate(${F(-0.6 - 0.4 * rr)} 72 -192)`}><rect x={64} y={-208} width={24} height={34} rx={6} fill={c.fill} /><rect x={84} y={-196} width={300} height={9} fill={c.fill} /><rect x={378} y={-204} width={46} height={24} rx={2} fill={c.fill} /><rect x={392} y={-207} width={3.4} height={30} fill={c.gear} /><rect x={405} y={-207} width={3.4} height={30} fill={c.gear} /><rect x={417} y={-207} width={3.4} height={30} fill={c.gear} /></g>;
  // selongsong + rumah recoil (statis), dipusatkan ke sumbu laras v2 (y = -191.5, kemiringan v2 ikut)
  const g = SPEC.gun_sleeve.cm, ax = -191.5;
  const sleeve = <g transform={`rotate(-0.6 72 -192)`}>
    <rect x={g.housing[0] - 2} y={F(ax - g.housing[2] / 2)} width={F(g.housing[1] - g.housing[0] + 2)} height={g.housing[2]} rx={3} fill={c.fill} />
    <rect x={g.sleeve[0]} y={F(ax - g.sleeve[2] / 2)} width={F(g.sleeve[1] - g.sleeve[0])} height={g.sleeve[2]} rx={4} fill={c.fill} />
    <path d={`M${F(g.sleeve[1])},${F(ax - g.sleeve[2] / 2 + 2)} L${F(g.sleeve[1])},${F(ax + g.sleeve[2] / 2 - 2)}`} stroke={c.hi} strokeWidth={1} opacity={0.3} />
  </g>;
  return (
    <g>
      {hull}{gear}
      {parts.schurzen ? skirtsR4 : skirtsV2}
      {parts.turret ? <>{gun}{turretR4}</> : <>{turretV2}{gun}</>}
      {parts.sleeve && sleeve}
      {parts.cupola ? cupolaR4 : cupolaV2}
      <g fill={c.gear}><rect x={-296} y={-100} width={12} height={9} /><rect x={-296} y={-86} width={12} height={9} /></g>
    </g>
  );
};
