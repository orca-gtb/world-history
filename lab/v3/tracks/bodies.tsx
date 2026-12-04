// lab/v3 tracks — SALINAN hull + turret Panzer IV dan Sherman dari src/ww2/v2/Vehicles2.tsx (blob 52233079b9f8), statis t = 0.
// Geometri hull/turret TIDAK diubah: tanpa prop `gear`, keluaran harus identik string-per-string dengan v2 (diverifikasi di
// lab/v3/audit/tracks_render.tsx). Dengan `gear`, running gear v2 diganti dan digambar DI DEPAN sisi hull (track ada di luar hull),
// lalu Schürzen digambar di atas track. Hanya urutan lapisan running gear yang berubah; koordinat hull/turret tetap.
import React from "react";
import { hash, type V } from "../../../src/ww2/v2/math";
import type { VTone, VState } from "../../../src/ww2/v2/Vehicles2";

const F = (n: number) => Math.round(n * 10) / 10;
const poly = (p: V[]) => "M" + p.map((q) => `${F(q[0])},${F(q[1])}`).join(" L") + " Z";
const terr = (x: number) => 3.2 * Math.sin(x / 63) + 1.8 * Math.sin(x / 21 + 1.3) + 1.1 * Math.sin(x / 9.7 + 0.4);
const recoilOf = (t: number, fs?: number[]) => { let r = 0; if (fs) for (const s of fs) { const d = t - s; if (d >= 0 && d < 1.4) r = Math.max(r, (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) / 0.32))); } return r; };
const Wheel: React.FC<{ cx: number; cy: number; r: number; ang: number; c: VTone; spokes?: number; rim?: boolean }> = ({ cx, cy, r, ang, c, spokes = 5, rim = true }) => (
  <g transform={`translate(${F(cx)},${F(cy)})`}><circle r={r} fill={c.fill} />{rim && <circle r={r * 0.86} fill="none" stroke={c.hi} strokeWidth={0.7} opacity={0.35} />}
    <g transform={`rotate(${F(ang)})`}>{Array.from({ length: spokes }).map((_, i) => <rect key={i} x={-1.4} y={-r * 0.78} width={2.8} height={r * 0.5} fill={c.hi} opacity={0.4} transform={`rotate(${(360 / spokes) * i})`} />)}<circle r={r * 0.2} fill={c.hi} opacity={0.4} /></g></g>
);
const Track: React.FC<{ d: string; off: number; c: VTone; w?: number }> = ({ d, off, c, w = 7 }) => (<g fill="none"><path d={d} stroke={c.fill} strokeWidth={w} strokeLinejoin="round" /><path d={d} stroke={c.hi} strokeWidth={w - 1.5} strokeDasharray="7 5" strokeDashoffset={F(-off)} opacity={0.34} /></g>);

type P = { c: VTone; s: VState; gear?: React.ReactNode; schurzen?: boolean };

export const Panzer4Lab: React.FC<P> = ({ c, s, gear, schurzen = true }) => {
  const dist = s.dist ?? s.speed * s.t, rr = recoilOf(s.t, s.fireTimes), wx = [-217, -183, -115, -81, -13, 21, 89, 123], bump = wx.map((x) => terr(x + dist) * (s.moving ? 1 : 0));
  const pitch = s.moving ? (terr(190 + dist) - terr(-190 + dist)) * 0.07 : 0, ang = (dist / 24) * (180 / Math.PI);
  const v2gear = <>
    <Track d="M-268,-48 L-150,-56 L90,-56 L262,-60 A29 29 0 0 1 262,-2 L-268,-2 A24 24 0 0 1 -268,-48 Z" off={dist} c={c} />
    {[-160, -90, -20, 52].map((x, i) => <circle key={i} cx={x} cy={-60} r={9} fill={c.fill} />)}
    {wx.map((x, i) => <Wheel key={i} cx={x} cy={-24 - bump[i] * 0.45} r={24} ang={ang} c={c} spokes={6} />)}
    <Wheel cx={262} cy={-30} r={29} ang={ang * 0.8} c={c} spokes={8} /><Wheel cx={-268} cy={-24} r={24} ang={ang} c={c} />
  </>;
  const hull = <>
    <path d={poly([[-290, -54], [-294, -136], [-270, -144], [-120, -146], [-86, -154], [-60, -164], [76, -164], [96, -158], [270, -142], [294, -132], [294, -54]])} fill={c.fill} />
    <path d="M96,-142 L270,-128 M-270,-130 L-120,-132" stroke={c.hi} strokeWidth={0.8} opacity={0.35} fill="none" />
  </>;
  const skirts = schurzen ? Array.from({ length: 8 }).map((_, i) => { if (i === 3) return null; const x = -258 + i * 53, tilt = (hash(i * 3.1) - 0.5) * 3.2, top = -152 + (i % 3) * 1.4; return <g key={i} transform={`rotate(${F(tilt)} ${x + 25} -90)`}><path d={poly([[x, -58], [x, top], [x + 50, top - 2], [x + 50, -60]])} fill={c.gear} /><path d={`M${x + 4},${top + 6} L${x + 46},${top + 4}`} stroke={c.hi} strokeWidth={0.7} opacity={0.32} /></g>; }) : null;
  return (
    <g>
      <g transform={`translate(0,${F(-(bump[0] + bump[7]) * 0.15)}) rotate(${F(pitch)} 0 -60)`}>
        {gear === undefined ? <>{v2gear}{hull}</> : <>{hull}{gear}</>}
        {/* Schürzen: pelat samping, sebagian bengkok/hilang */}
        {skirts}
        <path d={poly([[-58, -162], [-64, -208], [-48, -230], [60, -230], [72, -208], [72, -164]])} fill={c.fill} />
        {[-40, -14, 12, 38].map((x, i) => <path key={i} d={poly([[x - 4, -164], [x - 5.4 + hash(i) * 2, -204 + hash(i + 3) * 8], [x + 24, -206], [x + 25, -164]])} fill={c.gear} opacity={0.92} />)}
        <path d={poly([[-82, -176], [-82, -210], [-58, -210], [-58, -176]])} fill={c.gear} />
        <rect x={-38} y={-250} width={32} height={22} rx={3} fill={c.fill} /><rect x={-35} y={-245} width={26} height={3} fill={c.hi} opacity={0.25} /><path d="M-22,-250 L-22,-266 M-28,-266 L-14,-266" stroke={c.fill} strokeWidth={2} fill="none" />
        <g transform={`translate(${F(-rr * 24)},0) rotate(${F(-0.6 - 0.4 * rr)} 72 -192)`}><rect x={64} y={-208} width={24} height={34} rx={6} fill={c.fill} /><rect x={84} y={-196} width={300} height={9} fill={c.fill} /><rect x={378} y={-204} width={46} height={24} rx={2} fill={c.fill} /><rect x={392} y={-207} width={3.4} height={30} fill={c.gear} /><rect x={405} y={-207} width={3.4} height={30} fill={c.gear} /><rect x={417} y={-207} width={3.4} height={30} fill={c.gear} /></g>
        <g fill={c.gear}><rect x={-296} y={-100} width={12} height={9} /><rect x={-296} y={-86} width={12} height={9} /></g>
      </g>
    </g>
  );
};

const smoothTurret = () => "M-96,-148 L-100,-176 Q-110,-196 -86,-210 Q-62,-228 -10,-230 Q38,-232 70,-222 Q96,-210 100,-196 L100,-150 Z";
export const ShermanLab: React.FC<P> = ({ c, s, gear }) => {
  const dist = s.dist ?? s.speed * s.t, rr = recoilOf(s.t, s.fireTimes), wx = [-171, -119, -47, 5, 71, 123], bump = wx.map((x) => terr(x + dist) * (s.moving ? 1 : 0));
  const hb = (bump[0] + bump[5]) * 0.18 + (s.moving ? 0 : 0), pitch = (s.moving ? (terr(190 + dist) - terr(-190 + dist)) * 0.07 : 0);
  const ang = (dist / 28) * (180 / Math.PI);
  const v2gear = <>
    <Track d="M-258,-58 L-150,-67 L100,-67 L252,-62 A30 30 0 0 1 252,-3 L-258,-3 A27 27 0 0 1 -258,-58 Z" off={dist} c={c} />
    {[-148, -24, 100].map((x, i) => <g key={i}><rect x={x - 5} y={-79} width={10} height={11} fill={c.gear} /><circle cx={x} cy={-72} r={8.5} fill={c.fill} /></g>)}
    {wx.map((x, i) => <Wheel key={i} cx={x} cy={-29 - bump[i] * 0.5} r={28} ang={ang} c={c} />)}
    <Wheel cx={252} cy={-33} r={30} ang={ang * 0.93} c={c} spokes={10} /><Wheel cx={-258} cy={-30} r={27} ang={ang} c={c} />
  </>;
  const fenderMarks = <>{[-190, -140, -90, -40, 10, 60, 110, 160, 205].map((x, i) => <rect key={i} x={x} y={-88} width={34} height={3} fill={c.hi} opacity={0.18} />)}</>;
  const hullPoly = <path d={poly([[-290, -56], [-294, -104], [-282, -127], [-110, -129], [-50, -136], [-22, -150], [118, -150], [150, -149], [282, -88], [294, -80], [294, -56]])} fill={c.fill} />;
  return (
    <g>
      <g transform={`translate(0,${F(-hb)}) rotate(${F(pitch)} 0 -60)`}>
        {gear === undefined ? <>{v2gear}{fenderMarks}{hullPoly}</> : <>{fenderMarks}{hullPoly}{gear}</>}
        <path d={poly([[-286, -128], [-110, -130], [-110, -136], [-286, -135]])} fill={c.gear} />
        <path d="M150,-149 L282,-88 M-110,-130 L-52,-136" stroke={c.hi} strokeWidth={0.8} opacity={0.4} fill="none" />
        <rect x={-300} y={-100} width={12} height={14} fill={c.gear} /><rect x={196} y={-104} width={26} height={8} fill={c.gear} opacity={0.8} />
        <g transform="translate(0,0)">
          <path d={smoothTurret()} fill={c.fill} /><path d="M-86,-222 L-50,-226" stroke={c.hi} strokeWidth={0.9} opacity={0.4} />
          <rect x={-58} y={-244} width={34} height={20} rx={4} fill={c.fill} /><rect x={-54} y={-239} width={26} height={3} fill={c.hi} opacity={0.3} /><path d="M-36,-244 L-36,-262 M-36,-258 L-22,-258" stroke={c.fill} strokeWidth={2.2} fill="none" />
          <g transform={`translate(${F(-rr * 22)},0) rotate(${F(-0.8 - 0.4 * rr)} 100 -186)`}><rect x={96} y={-196} width={26} height={20} rx={6} fill={c.fill} /><rect x={118} y={-190.5} width={228} height={9} fill={c.fill} /><rect x={340} y={-192} width={12} height={12} fill={c.fill} /></g>
        </g>
      </g>
    </g>
  );
};
