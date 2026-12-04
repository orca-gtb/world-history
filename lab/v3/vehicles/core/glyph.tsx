// lab/v3 core — glif skala kecil (side + top) turunan dari geometri samping + parameter top. Generik.
import React from "react";
import { bbox, svgPath, type Pt } from "./geom";
import type { SideGeo } from "./solve-side";

export type GlyphStyle = { minBarrelPx: number; edgePx: number; wheelDotMinPx: number; roofMinPx: number };
export type GlyphTone = { fill: string; edge: string; turret: string; track: string; front: string; bg?: string };
export const GLYPH_TONE: GlyphTone = { fill: "#4f5a3a", edge: "#141810", turret: "#7d8a5c", track: "#22261a", front: "#a3ad80" };

/** Siluet samping: panjang total (ujung belakang track/hull s.d. moncong) = sizePx. */
export function sideExtent(g: SideGeo) {
  const pts: Pt[] = [...g.outerPoly, ...g.hull, ...g.turret, ...g.barrel, ...g.roofParts.flat(), ...g.mantletDome];
  const b = bbox(pts); return { x0: b[0], x1: b[2], h1: b[3] };
}
export const GlyphSide: React.FC<{ g: SideGeo; sizePx: number; flip?: boolean; style: GlyphStyle; tone?: GlyphTone; cx?: number; cy?: number }> = ({ g, sizePx, flip, style, tone = GLYPH_TONE, cx = 0, cy = 0 }) => {
  const e = sideExtent(g), s = sizePx / (e.x1 - e.x0), mid = (e.x0 + e.x1) / 2;
  const P = (p: Pt[]) => svgPath(p), ed = style.edgePx / s;
  const B = g.input.barrel, bw = Math.max(B.d, style.minBarrelPx / s);
  const barrel: Pt[] = [[g.trunnion[0], B.axisH + bw / 2], [g.muzzle[0], B.axisH + bw / 2], [g.muzzle[0], B.axisH - bw / 2], [g.trunnion[0], B.axisH - bw / 2]];
  const roofs = g.roofParts.filter((p) => (Math.max(...p.map((q) => q[1])) - g.input.turret.topH) * s >= style.roofMinPx);
  const showDots = g.wheels[0].r * 2 * s >= style.wheelDotMinPx;
  return (
    <g transform={`translate(${cx},${cy + (e.h1 * s) / 2}) scale(${flip ? -s : s},${s}) translate(${-mid},0)`}>
      <g stroke={tone.edge} strokeWidth={ed * 2} strokeLinejoin="round">
        <path d={P(g.outerPoly)} /><path d={P(g.hull)} />{g.collar.length > 0 && <path d={P(g.collar)} />}<path d={P(g.turret)} />{roofs.map((r, i) => <path key={i} d={P(r)} />)}{g.mantletDome.length > 0 && <path d={P(g.mantletDome)} />}<path d={P(g.mantlet)} /><path d={P(barrel)} />
      </g>
      {/* urutan seperti benda aslinya: hull bawah di belakang track; sponson (di atas fender) di depan */}
      <path d={P(g.hull)} fill={tone.fill} />
      <path d={P(g.outerPoly)} fill={tone.track} />
      {showDots && g.wheels.map((w) => <circle key={w.id} cx={w.x} cy={-w.h} r={w.r * 0.62} fill={tone.fill} />)}
      {g.hullUpper.length > 2 && <path d={P(g.hullUpper)} fill={tone.fill} />}
      <path d={svgPath([g.hull[2], g.hull[3], [g.hull[3][0], g.hull[3][1] - 1], [g.hull[2][0], g.hull[2][1] - 1]])} fill={tone.front} />
      {g.collar.length > 0 && <path d={P(g.collar)} fill={tone.fill} />}
      <path d={P(g.turret)} fill={tone.turret} />{roofs.map((r, i) => <path key={i} d={P(r)} fill={tone.turret} />)}
      {g.mantletDome.length > 0 && <path d={P(g.mantletDome)} fill={tone.turret} />}<path d={P(g.mantlet)} fill={tone.turret} /><path d={P(barrel)} fill={tone.turret} />
    </g>
  );
};

/** Parameter tampak atas (cm). Pusat hull di (0,0), depan +x. */
export type TopParams = { length: number; width: number; trackW: number; trackX0: number; trackX1: number; frontX: number; rearDeckX: number;
  turretX: number; turretLen: number; turretW: number; muzzleFromPivot: number; barrelD: number };
export const GlyphTop: React.FC<{ p: TopParams; sizePx: number; headingDeg: number; turretYawDeg: number; style: GlyphStyle; tone?: GlyphTone; cx?: number; cy?: number }> = ({ p, sizePx, headingDeg, turretYawDeg, style, tone = GLYPH_TONE, cx = 0, cy = 0 }) => {
  const s = sizePx / p.length, L2 = p.length / 2, W2 = p.width / 2, ed = style.edgePx / s, bw = Math.max(p.barrelD, style.minBarrelPx / s);
  const l = p.turretLen, w = p.turretW;
  const hex: Pt[] = [[-l / 2, -w / 2], [l * 0.22, -w / 2], [l / 2, -w * 0.28], [l / 2, w * 0.28], [l * 0.22, w / 2], [-l / 2, w / 2]];
  const T = (q: Pt[]) => "M" + q.map((a) => `${a[0].toFixed(1)},${a[1].toFixed(1)}`).join(" L") + " Z";
  // SVG: x kanan, y bawah. heading 0 = timur (+x), positif = berlawanan jarum jam (konvensi peta matematis) -> rotate(-heading)
  return (
    <g transform={`translate(${cx},${cy}) scale(${s}) rotate(${-headingDeg})`}>
      <rect x={p.trackX0} y={-W2} width={p.trackX1 - p.trackX0} height={p.width} fill={tone.track} stroke={tone.edge} strokeWidth={ed * 2} />
      <rect x={-L2} y={-W2 + p.trackW * 0.35} width={p.length} height={p.width - p.trackW * 0.7} fill={tone.fill} stroke={tone.edge} strokeWidth={ed} />
      <rect x={p.frontX} y={-W2 + p.trackW * 0.35} width={L2 - p.frontX} height={p.width - p.trackW * 0.7} fill={tone.front} />
      <rect x={-L2 + 6} y={-W2 * 0.55} width={p.rearDeckX + L2 - 6} height={p.width * 0.55} fill={tone.track} opacity={0.55} />
      <g transform={`translate(${p.turretX},0) rotate(${-turretYawDeg})`}>
        <rect x={0} y={-bw / 2} width={p.muzzleFromPivot} height={bw} fill={tone.turret} stroke={tone.edge} strokeWidth={ed} />
        <path d={T(hex)} fill={tone.turret} stroke={tone.edge} strokeWidth={ed * 2} />
        <rect x={0} y={-bw / 2} width={l / 2} height={bw} fill={tone.turret} />
      </g>
    </g>
  );
};
