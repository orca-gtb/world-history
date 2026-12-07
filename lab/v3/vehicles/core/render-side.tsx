// lab/v3 core — renderer SVG profil samping dari SideGeo + SidePose. Generik; hanya menggambar.
import React from "react";
import { svgPath, type Circle, type Pt } from "./geom";
import type { SideGeo, SidePose } from "./solve-side";

export type Tone = { body: string; side: string; gear: string; tyre: string; hi: string; link: string };
export const DEFAULT_TONE: Tone = { body: "#5b5a3e", side: "#6c6b4b", gear: "#2c2b22", tyre: "#1b1a16", hi: "#a9a77e", link: "#4a4836" };
const F = (n: number) => Math.round(n * 100) / 100;

const Disc: React.FC<{ c: Circle; deg: number; kind: "road" | "drive" | "idler"; tone: Tone }> = ({ c, deg, kind, tone }) => {
  const r = c.r;
  return (
    <g transform={`translate(${F(c.x)},${F(-c.h)})`}>
      {kind === "road" && <circle r={r} fill={tone.tyre} />}
      <circle r={kind === "road" ? r * 0.82 : r} fill={kind === "road" ? tone.side : tone.gear} />
      <g transform={`rotate(${F(deg)})`}>
        {kind === "road" && Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={0} cy={-r * 0.55} r={r * 0.045} fill={tone.gear} transform={`rotate(${i * 36})`} />)}
        {kind === "drive" && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={0} cy={-r * 0.56} r={r * 0.2} fill={tone.tyre} transform={`rotate(${i * 60})`} />)}
        {kind === "idler" && Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-r * 0.07} y={-r * 0.9} width={r * 0.14} height={r * 0.62} fill={tone.side} transform={`rotate(${i * 45})`} />)}
        <rect x={-r * 0.04} y={-r * 0.34} width={r * 0.08} height={r * 0.2} fill={tone.hi} opacity={0.7} />
      </g>
      <circle r={r * 0.22} fill={kind === "road" ? tone.gear : tone.side} />
    </g>
  );
};

/** Digambar dalam frame cm (tanah y=0, depan +x). Pemanggil menskalakan dengan transform. */
export const SideBody: React.FC<{ g: SideGeo; pose: SidePose; tone?: Tone; links?: boolean; flash?: boolean; mark?: React.ReactNode }> = ({ g, pose, tone = DEFAULT_TONE, links = true, flash = false, mark }) => {
  const P = (p: Pt[]) => svgPath(p);
  return (
    <g>
      {/* hull bawah ada DI BELAKANG track/roda; sponson di atas fender ada di depan track */}
      <path d={P(g.hull)} fill={tone.body} />
      <path d={P(g.outerPoly) + " " + P(g.innerPoly)} fill={tone.gear} fillRule="evenodd" />
      {links && pose.links.map((l, i) => (
        <rect key={i} x={-g.linkPitch * 0.22} y={-g.input.trackT / 2} width={g.linkPitch * 0.44} height={g.input.trackT} fill={tone.link}
          transform={`translate(${F(l.p[0])},${F(-l.p[1])}) rotate(${F((-l.ang * 180) / Math.PI)})`} />
      ))}
      <Disc c={g.drive} deg={pose.driveDeg} kind="drive" tone={tone} />
      <Disc c={g.idler} deg={pose.idlerDeg} kind="idler" tone={tone} />
      {g.wheels.map((w, i) => <Disc key={w.id} c={w} deg={pose.wheelDeg[i]} kind="road" tone={tone} />)}
      {g.hullUpper.length > 2 && <path d={P(g.hullUpper)} fill={tone.side} />}
      <path d={svgPath([g.hull[2], g.hull[3]], false)} stroke={tone.hi} strokeWidth={1.2} opacity={0.6} fill="none" />
      {/* pita di bawah turret: P1 menunjukkan bayangan/celah gelap, bukan bidang berwarna badan (rev2) */}
      {g.collar.length > 0 && <path d={P(g.collar)} fill={tone.gear} />}
      <path d={P(g.turret)} fill={tone.side} />
      <path d={svgPath([g.turret[1], g.turret[2]], false)} stroke={tone.hi} strokeWidth={1.2} opacity={0.6} fill="none" />
      {mark}
      {g.roofParts.map((p, i) => <path key={i} d={P(p)} fill={tone.side} />)}
      {g.mantletDome.length > 0 && <path d={P(g.barrel)} fill={tone.body} />}
      {g.mantletDome.length > 0 && <g><path d={P(g.mantletDome)} fill={tone.side} />
        <path d={svgPath(g.mantletDome.slice(4, 20), false)} stroke={tone.hi} strokeWidth={1.4} opacity={0.55} fill="none" /></g>}
      <path d={P(g.mantlet)} fill={tone.body} />
      {g.mantletDome.length > 0 && g.mantlet.length === 4 && [0.25, 0.75].map((f) => {
        const a = g.mantlet[0], b = g.mantlet[3], c = g.mantlet[1], d = g.mantlet[2];
        const top: Pt = [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f - 4], bot: Pt = [b[0] + (d[0] - b[0]) * f, b[1] + (d[1] - b[1]) * f + 4];
        return <g key={f}><circle cx={F(top[0])} cy={F(-top[1])} r={1.6} fill={tone.gear} /><circle cx={F(bot[0])} cy={F(-bot[1])} r={1.6} fill={tone.gear} /></g>; })}
      {g.mantletDome.length === 0 && <path d={P(g.barrel)} fill={tone.body} />}
      {flash && <g transform={`translate(${F(g.muzzle[0])},${F(-g.muzzle[1])})`}><circle r={18} fill="#ffcf73" opacity={0.35} /><path d="M0,0 L36,-12 L18,-2 L54,0 L18,2 L36,12 Z" fill="#fff0c0" /></g>}
    </g>
  );
};

/** Penempatan di layar: ground point (x,y) px, skala px per cm, flip = hadap kiri. */
export const SideVehicle: React.FC<{ g: SideGeo; pose: SidePose; x: number; y: number; px: number; flip?: boolean; tone?: Tone; links?: boolean; flash?: boolean; mark?: React.ReactNode }> = (p) => (
  <g transform={`translate(${F(p.x)},${F(p.y)}) scale(${F(p.px * (p.flip ? -1 : 1))},${F(p.px)})`}>
    <SideBody g={p.g} pose={p.pose} tone={p.tone} links={p.links} flash={p.flash} mark={p.mark} />
  </g>
);
