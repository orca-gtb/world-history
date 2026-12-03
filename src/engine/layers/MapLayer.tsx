import React from "react";
import type { MapLayer as ML, Pt } from "../types";
import { GEO } from "../geodata";
import { clamp01, polyLen } from "../motion";
const DEF = { land: "#d9ceb0", water: "#5f86a6", rail: "#6d604b", city: "#2a2418", cityText: "#2a2418", line: "#a8372d" };
// Proyeksi equirectangular terpusat: scale = px per derajat lintang. Cukup akurat untuk skala teater/operasional.
export const proj = (v: ML["view"], W: number, H: number) => { const kx = Math.cos((v.lat * Math.PI) / 180); return ([lon, lat]: Pt): Pt => [W / 2 + (lon - v.lon) * kx * v.scale, H / 2 - (lat - v.lat) * v.scale]; };
const d = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
export const MapLayer: React.FC<{ l: ML & { basemap: string }; t: number; W: number; H: number; z: number }> = ({ l, t, W, H, z }) => {
  const P = proj(l.view, W, H), pal = { ...DEF, ...(l.palette ?? {}) }, g = GEO[l.basemap] ?? {}, k = 1 / z;
  return (
    <g>
      <rect x={-W} y={-H} width={W * 3} height={H * 3} fill={pal.land} />
      {l.features.includes("rivers") && (g.rivers ?? []).map((r, i) => <path key={"r" + i} d={d(r.pts.map(P))} fill="none" stroke={pal.water} strokeWidth={1.6 * k} opacity={0.85} />)}
      {l.features.includes("rail") && (g.rail ?? []).map((r, i) => <path key={"t" + i} d={d(r.pts.map(P))} fill="none" stroke={pal.rail} strokeWidth={1.1 * k} strokeDasharray={`${5 * k} ${3 * k}`} opacity={0.7} />)}
      {(l.lines ?? []).map((ln) => { const pts = ln.coords.map(P), L = polyLen(pts), u = ln.draw ? clamp01((t - ln.draw.start) / Math.max(0.01, ln.draw.dur)) : 1, s = ln.style ?? {};
        return <path key={ln.id} d={d(pts)} fill="none" stroke={s.color ?? pal.line} strokeWidth={(s.width ?? 5) * k} strokeLinecap="round" strokeLinejoin="round" opacity={s.opacity ?? 1}
          strokeDasharray={s.dash ? s.dash : `${L} ${L}`} strokeDashoffset={s.dash ? 0 : L * (1 - u)} />; })}
      {(l.cities ?? []).map((c) => { const [x, y] = P([c.lon, c.lat]), r = (c.size ?? 6) * k;
        return <g key={c.name}><rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={pal.city} /><text x={x + r * 1.8} y={y + r * 0.9} fontFamily="Barlow Condensed" fontWeight={700} fontSize={26 * k} fill={pal.cityText}>{c.name}</text></g>; })}
    </g>
  );
};
