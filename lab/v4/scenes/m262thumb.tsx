// Thumbnail Me 262 (1280×720). Siluet dari G (kit.tsx) yang sudah dicek ke 3-view. Tanpa marking apa pun.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plane, G, smooth, F } from "./m262/kit";
const W = 1280, H = 720;
const BOX: [number, number, number][] = [[0, 0, 1], [-46, -14, 0.95], [-46, 16, 0.95], [-96, -30, 0.9], [-92, 2, 0.9], [-96, 30, 0.9], [-150, -16, 0.85], [-146, 14, 0.85], [-198, -2, 0.8], [-40, 44, 0.9], [-120, 58, 0.85]];
function Sky() {
  return <g>
    <defs>
      <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05070a" /><stop offset="0.45" stopColor="#101820" /><stop offset="0.72" stopColor="#3a3a36" /><stop offset="0.86" stopColor="#8a6a40" /><stop offset="1" stopColor="#1a1410" /></linearGradient>
      <radialGradient id="sun" cx="0.72" cy="0.78" r="0.55"><stop offset="0" stopColor="#ffd9a0" stopOpacity="0.95" /><stop offset="0.25" stopColor="#e8a050" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <linearGradient id="streak" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#ffe6c0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe6c0" stopOpacity="0" /></linearGradient>
      <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.75" /></radialGradient>
      <filter id="b6"><feGaussianBlur stdDeviation="6" /></filter><filter id="b2"><feGaussianBlur stdDeviation="2" /></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.10 0" /></filter>
    </defs>
    <rect width={W} height={H} fill="url(#sk)" />
    <rect width={W} height={H} fill="url(#sun)" />
    {/* lapisan awan rendah */}
    {[[120, 640, 260], [420, 668, 300], [760, 650, 280], [1080, 672, 320], [1260, 640, 220]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.22} fill="#120e0b" opacity={0.85} filter="url(#b6)" />)}
  </g>;
}
export function thumb(v: "A" | "B") {
  const jx = 1010, jy = 452, k = 66, rot = -7;
  const fx = 1215, fy = 318, s = 1.4;
  const txt = v === "A"
    ? <g fontFamily="'Inter Display', 'Inter', sans-serif" fontWeight={900}>
        <text x={56} y={178} fontSize={176} fill="#fff4e0" letterSpacing={-2} stroke="#000" strokeWidth={6} paintOrder="stroke">870 KM/H</text>
        <text x={62} y={256} fontSize={60} fill="#f0b45a" stroke="#000" strokeWidth={5} paintOrder="stroke">...and it changed nothing</text>
      </g>
    : <g fontFamily="'Inter Display', 'Inter', sans-serif" fontWeight={900}>
        <text x={56} y={206} fontSize={220} fill="#fff4e0" letterSpacing={-2} stroke="#000" strokeWidth={7} paintOrder="stroke">TOO LATE</text>
        <rect x={60} y={228} width={300} height={12} fill="#d8452f" />
      </g>;
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Sky />
    {/* formasi B-17 kecil di latar */}
    <g>{BOX.map(([dx, dy, z], i) => <Plane key={i} g="b17" x={fx + dx * s} y={fy + dy * s} k={2.9 * z} col="#0b0d10" rim={0} op={0.92} />)}</g>
    {/* jejak kecepatan di belakang jet */}
    <g transform={`rotate(${rot} ${jx} ${jy})`}>
      <path d={`M${jx - 6.1 * k},${jy + 0.7 * k} L${jx - 6.1 * k - 760},${jy + 0.2 * k} L${jx - 6.1 * k - 760},${jy + 1.6 * k} L${jx - 6.1 * k},${jy + 1.05 * k} Z`} fill="url(#streak)" filter="url(#b6)" />
      {[-0.2, 0.35, 1.35].map((o, i) => <rect key={i} x={jx - 10.6 * k - 520 + i * 60} y={jy + o * k} width={520 - i * 40} height={2.2} fill="#ffe8c8" opacity={0.35} filter="url(#b2)" />)}
      <ellipse cx={jx - 6.15 * k} cy={jy + 0.86 * k} rx={0.55 * k} ry={0.2 * k} fill="#ffcf8a" opacity={0.85} filter="url(#b2)" />
    </g>
    <Plane g="me262" x={jx} y={jy} k={k} rot={rot} col="#07080a" rim={0.55} />
    <rect width={W} height={H} fill="url(#vig)" />
    <rect width={W} height={H} filter="url(#grain)" opacity={0.6} />
    {txt}
  </svg>);
}
(globalThis as any).THUMB = { thumb };
