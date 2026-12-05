// lab/v4/aircraft/render_air.tsx — lembar profil + overlay cek. LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plane, toM, SCHEMES } from "./plane";
import { PLANES } from "./specs";

const PXM = 60; const NOSE: Record<string, number[]> = {};   // px per meter, sama untuk semua -> ukuran relatif benar
/** satu pesawat, skala tetap; wire = garis merah outline (untuk overlay dengan blueprint) */
export function oneSVG(id: string, opt: { gear?: number; t?: number; wire?: boolean; bare?: boolean; pxm?: number } = {}) {
  const sp = PLANES.find((p) => p.id === id)!, M = toM(sp), pxm = opt.pxm ?? PXM;
  const zs = M.body.map((p) => p[1]), zTop = Math.max(...zs) + 0.3, zBot = Math.min(...zs, M.gear.main.y - M.gear.main.r) - 0.3;
  const prop = Math.max(...M.engines.map((e) => e.prop.r));
  const xs = [...M.body, ...M.engines.flatMap((e) => [...e.nac, ...(e.spinner ?? [])])].map((p) => p[0]), xmin = Math.min(0, ...xs, ...M.engines.map((e) => e.prop.x - 0.1));
  const ml = 0.6 - xmin, W = Math.ceil((sp.len + 0.6 + ml) * pxm), H = Math.ceil((Math.max(zTop, prop) - Math.min(zBot, -prop) + 0.6) * pxm);
  NOSE[id] = [W - ml * pxm, (Math.max(zTop, prop) + 0.3) * pxm, pxm];
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    {!opt.bare && <rect width={W} height={H} fill="#efe9dc" />}
    {/* hidung ke kanan: cermin x */}
    <g transform={`translate(${W - ml * pxm},${(Math.max(zTop, prop) + 0.3) * pxm}) scale(${-pxm},${pxm})`}><Plane sp={sp} t={opt.t ?? 0.013} gear={opt.gear ?? 1} wire={opt.wire} /></g>
    {!opt.bare && <text x={8} y={16} fontFamily="DejaVu Sans" fontSize={13} fill="#2a2418">{`${sp.name} · ${sp.len} m · ${SCHEMES[sp.scheme].note}`}</text>}
  </svg>);
}
(globalThis as any).AIR = { NOSE, oneSVG, ids: PLANES.map((p) => p.id), PLANES, toM };
