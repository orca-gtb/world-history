// lab/v3 R5 — Sherman dengan hull atas dari pengukuran S2/S3 + TM 9-731A (lab/v3/r5/specs/sherman_r5.json).
// hull=false: salinan ShermanLab (lab/v3/tracks/bodies.tsx) tanpa perubahan. hull=true: atap/dek/glacis/hidung baru,
// turret + meriam digeser vertikal utuh (bentuk dan posisi x turret v2 TIDAK diubah; ukurannya sudah cocok dengan ref).
import React from "react";
import type { V } from "../../../src/ww2/v2/math";
import type { VTone, VState } from "../../../src/ww2/v2/Vehicles2";
import SPEC from "../r5/specs/sherman_r5.json";
import R6 from "./specs/sherman_r6.json";

const F = (n: number) => Math.round(n * 10) / 10;
const poly = (p: V[]) => "M" + p.map((q) => `${F(q[0])},${F(q[1])}`).join(" L") + " Z";
const recoilOf = (t: number, fs?: number[]) => { let r = 0; if (fs) for (const s of fs) { const d = t - s; if (d >= 0 && d < 1.4) r = Math.max(r, (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) / 0.32))); } return r; };
const smoothTurret = () => "M-96,-148 L-100,-176 Q-110,-196 -86,-210 Q-62,-228 -10,-230 Q38,-232 70,-222 Q96,-210 100,-196 L100,-150 Z";

type P = { c: VTone; s: VState; gear: React.ReactNode; short: boolean; gunShort: boolean };
export const ShermanR6: React.FC<P> = ({ c, s, gear, short, gunShort }) => {
  const hull = true, xr = short ? R6.hull.rear_x : -294, gcut = gunShort ? R6.gun.shorten_cm : 0;
  const rr = recoilOf(s.t, s.fireTimes), K = SPEC.cm;
  const fenderMarks = <>{[-190, -140, -90, -40, 10, 60, 110, 160, 205].map((x, i) => <rect key={i} x={x} y={-88} width={34} height={3} fill={c.hi} opacity={0.18} />)}</>;
  const hullV2 = <>
    <path d={poly([[-290, -56], [-294, -104], [-282, -127], [-110, -129], [-50, -136], [-22, -150], [118, -150], [150, -149], [282, -88], [294, -80], [294, -56]])} fill={c.fill} />
  </>;
  const decoV2 = <>
    <path d={poly([[-286, -128], [-110, -130], [-110, -136], [-286, -135]])} fill={c.gear} />
    <path d="M150,-149 L282,-88 M-110,-130 L-52,-136" stroke={c.hi} strokeWidth={0.8} opacity={0.4} fill="none" />
    <rect x={-300} y={-100} width={12} height={14} fill={c.gear} /><rect x={196} y={-104} width={26} height={8} fill={c.gear} opacity={0.8} />
  </>;
  // hull R5: dek belakang miring dari ujung belakang (rear_top) ke awal atap, atap datar, glacis, tutup transmisi membulat
  const [gx, gy] = K.glacis_low as number[];
  const hullR5 = <path d={poly([[xr + 4, -56], [xr, -120], [xr, K.rear_top_y], [xr + 8, K.rear_top_y - 1.5], [K.deck_slope_start_x, K.roof_y], [K.roof_front_x, K.roof_y], [gx, gy], [280, K.nose_top_y - 2], [294, K.nose_top_y + 12], [294, -70], [290, -56]])} fill={c.fill} />;
  const gyAt = (x: number) => K.roof_y + ((x - K.roof_front_x) / (gx - K.roof_front_x)) * (gy - K.roof_y);
  const decoR5 = <>
    <path d={poly([[xr + 8, K.rear_top_y + 6], [K.deck_slope_start_x, K.roof_y + 6], [K.deck_slope_start_x, K.roof_y + 12], [xr + 8, K.rear_top_y + 12]])} fill={c.gear} />
    <path d={`M${F(K.roof_front_x)},${F(K.roof_y)} L${F(gx)},${F(gy)} M${F(K.deck_slope_start_x)},${F(K.roof_y + 1)} L${F(xr + 8)},${F(K.rear_top_y + 1)}`} stroke={c.hi} strokeWidth={0.8} opacity={0.4} fill="none" />
    <path d={`M${F(xr + 8)},${F(SPEC.sponson_edge.y)} L${F(gx + 10)},${F(SPEC.sponson_edge.y)}`} stroke={c.hi} strokeWidth={1} opacity={0.32} fill="none" />
    <rect x={F(xr - 6)} y={-140} width={12} height={14} fill={c.gear} /><rect x={196} y={F(gyAt(209) - 4)} width={26} height={8} fill={c.gear} opacity={0.8} />
  </>;
  const dy = hull ? K.turret_shift_y : 0;
  const turret = <g transform={`translate(0,${F(dy)})`}>
    <path d={smoothTurret()} fill={c.fill} /><path d="M-86,-222 L-50,-226" stroke={c.hi} strokeWidth={0.9} opacity={0.4} />
    <rect x={-58} y={-244} width={34} height={20} rx={4} fill={c.fill} /><rect x={-54} y={-239} width={26} height={3} fill={c.hi} opacity={0.3} /><path d="M-36,-244 L-36,-262 M-36,-258 L-22,-258" stroke={c.fill} strokeWidth={2.2} fill="none" />
    <g transform={`translate(${F(-rr * 22)},0) rotate(${F(-0.8 - 0.4 * rr)} 100 -186)`}><rect x={96} y={-196} width={26} height={20} rx={6} fill={c.fill} /><rect x={118} y={-190.5} width={F(228 - gcut)} height={9} fill={c.fill} /><rect x={F(340 - gcut)} y={-192} width={12} height={12} fill={c.fill} /></g>
  </g>;
  return (
    <g>
      {fenderMarks}{hull ? hullR5 : hullV2}{gear}
      {hull ? decoR5 : decoV2}
      {turret}
    </g>
  );
};
