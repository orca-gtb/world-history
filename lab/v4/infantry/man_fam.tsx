// lembar zoom pose luka + filmstrip jatuh (uji visual). LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { solve, FAM, simulate, frameAt, type Part } from "./man";
import { ManFigure, KIT, SKIN_TONES } from "./man_draw";
const T = (x: number, y: number, s: string, sz = 13) => <text x={x} y={y} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={sz} fill="#2a2620">{s}</text>;
export function famSVG(which: string[] = Object.keys(FAM)) {
  const W = 1800, px = 1.25, su = KIT.su(SKIN_TONES[1]); const cols = 3, cw = W / cols, rh = 230, H = Math.ceil(which.length / cols) * rh + 20;
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H}><rect width={W} height={H} fill="#e9e3d6" />
    {which.map((k, i) => { const b = solve((FAM as any)[k], "mosin"); const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * rh + rh - 20;
      return <g key={k}><line x1={x - cw / 2 + 10} x2={x + cw / 2 - 10} y1={y} y2={y} stroke="#6d6250" /><g transform={`translate(${x},${y - b.lift * px}) scale(${px},${px})`}><ManFigure b={b} kit={su} wounds={[]} t={0} /></g>{T(x - cw / 2 + 14, y - rh + 46, k)}</g>; })}
  </svg>);
}
export function fallSVG(part: Part, moving = true) {
  const W = 1900, H = 300, px = 0.9, su = KIT.su(SKIN_TONES[0]);
  const sim = simulate({ id: "f", weapon: "mosin", dir: 1, x0: 0, lane: 0, clips: moving ? [{ a: "run" }] : [{ a: "kneelAim" }], hits: [{ t: 0.6, part }] }, 6);
  const ts = [0.5, 0.65, 0.75, 0.85, 0.95, 1.05, 1.2, 1.35, 1.5, 1.7, 1.9, 2.2, 2.6, 3.4, 5.5];
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H}><rect width={W} height={H} fill="#e9e3d6" /><line x1={0} x2={W} y1={H - 30} y2={H - 30} stroke="#6d6250" />
    {T(10, 22, `${part} · ${moving ? "lari" : "berlutut"} · kena di 0,6 dtk · bingkai: ${ts.join(", ")} dtk (tiap bingkai digeser 125 px)`)}
    {ts.map((t, i) => { const f = frameAt(sim, t); return <g key={i} transform={`translate(${70 + i * 125},${H - 30 - f.body.lift * px}) scale(${px},${px})`}><ManFigure b={f.body} kit={su} wounds={f.wounds} t={t} dead={!f.alive} /></g>; })}
  </svg>);
}
(globalThis as any).MF = { famSVG, fallSVG };
