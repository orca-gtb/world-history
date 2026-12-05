// lab/v4/infantry/man_test.tsx — lembar uji rig MAN: siklus jalan/lari, pose statis, pose luka. LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GAITS, gaitPose, gaitLift, solve, staticPose, FAM, simulate, frameAt, type Pose } from "./man";
import { ManFigure, KIT, SKIN_TONES } from "./man_draw";

const T = (x: number, y: number, s: string, sz = 12, w = 400) => <text x={x} y={y} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={sz} fontWeight={w} fill="#2a2620">{s}</text>;
function Fig({ p, x, y, px, kit, weapon, gl, flip }: { p: Pose; x: number; y: number; px: number; kit: any; weapon: string; gl?: number; flip?: boolean }) {
  const b = solve(p, weapon, gl);
  return <g transform={`translate(${x},${y - b.lift * px}) scale(${flip ? -px : px},${px})`}><ManFigure b={b} kit={kit} wounds={[]} t={0} /></g>;
}
export function testSVG() {
  const W = 1900, H = 1500, px = 0.62, su = KIT.su(SKIN_TONES[0]), de = KIT.de(SKIN_TONES[2]);
  const rows: React.ReactNode[] = [];
  const gaitRow = (name: "walk" | "run" | "sprint", y: number, kit: any, weapon: string) => {
    const g = GAITS[name];
    rows.push(<g key={name + y}>{T(16, y - 120, `${name.toUpperCase()} · siklus ${g.T}s · 10 fase`, 13, 700)}<line x1={0} x2={W} y1={y} y2={y} stroke="#6d6250" />
      {Array.from({ length: 10 }, (_, i) => { const u = i / 10; return <g key={i}><Fig p={gaitPose(g, u, "rifle")} gl={gaitLift(g, u, "rifle", weapon)} x={110 + i * 175} y={y} px={px} kit={kit} weapon={weapon} />{T(90 + i * 175, y + 16, `u=${u.toFixed(1)}`, 10)}</g>; })}</g>);
  };
  gaitRow("walk", 190, su, "mosin"); gaitRow("run", 390, su, "mosin"); gaitRow("sprint", 590, de, "kar98k");
  const st = ["stand", "standAim", "kneelAim", "crouch", "proneAim"] as const;
  rows.push(<g key="st">{T(16, 680, "POSE STATIS", 13, 700)}<line x1={0} x2={W} y1={790} y2={790} stroke="#6d6250" />
    {st.map((k, i) => <g key={k}><Fig p={staticPose(k, "rifle", 0, 0)} x={110 + i * 260} y={790} px={px} kit={su} weapon="mosin" />{T(70 + i * 260, 806, k, 10)}</g>)}
    {st.slice(2).map((k, i) => <g key={"d" + k}><Fig p={staticPose(k, k === "kneelAim" ? "mg" : "rifle", 0, 0)} x={1450 + i * 170} y={790} px={px} kit={de} weapon={k === "kneelAim" ? "mg42" : "kar98k"} flip />{T(1390 + i * 170, 806, "DE " + k, 10)}</g>)}</g>);
  const fams = Object.keys(FAM) as (keyof typeof FAM)[];
  rows.push(<g key="fam">{T(16, 880, "POSE LUKA (akhir, sebelum gerak menggeliat)", 13, 700)}<line x1={0} x2={W} y1={1000} y2={1000} stroke="#6d6250" />
    {fams.map((k, i) => <g key={k}><Fig p={FAM[k]} x={120 + i * 190} y={1000} px={px} kit={su} weapon="mosin" />{T(70 + i * 190, 1016, k, 11)}</g>)}</g>);
  // simulasi: jalan -> lari -> berlutut, lalu kena paha saat lari (filmstrip)
  const sim = simulate({ id: "a", weapon: "mosin", dir: 1, x0: 0, lane: 0, clips: [{ a: "walk" }, { t: 1.2, a: "run", toX: 600 }, { a: "kneelAim" }], hits: [] }, 4.5);
  const sim2 = simulate({ id: "b", weapon: "mosin", dir: 1, x0: 0, lane: 0, clips: [{ a: "run" }], hits: [{ t: 1.0, part: "thigh" }] }, 4.5);
  const strip = (fr: typeof sim, y: number, label: string, kit: any) => <g>{T(16, y - 110, label, 13, 700)}<line x1={0} x2={W} y1={y} y2={y} stroke="#6d6250" />
    {Array.from({ length: 19 }, (_, i) => { const f = frameAt(fr, i * 0.25); return <g key={i} opacity={0.35 + 0.65 * (i % 2)}><g transform={`translate(${60 + f.x * 0.27},${y - f.body.lift * px}) scale(${px},${px})`}><ManFigure b={f.body} kit={kit} wounds={f.wounds} t={f.t} dead={!f.alive} /></g></g>; })}</g>;
  rows.push(<g key="s1">{strip(sim, 1220, "SIM: jalan -> lari -> berlutut membidik (tiap 0,25 dtk; x dipadatkan 0,27)", su)}</g>);
  rows.push(<g key="s2">{strip(sim2, 1440, "SIM: lari, kena PAHA di 1,0 dtk -> tersungkur -> terguling terlentang meringkuk", su)}</g>);
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><rect width={W} height={H} fill="#e9e3d6" />{rows}</svg>);
}
(globalThis as any).MT = { testSVG };
