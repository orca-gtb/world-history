// lab/v4/infantry/render_inf.tsx — sheet infanteri lab (semua skin x pose) -> SVG string. LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Inf, LAB_SKINS, SIDE_TINT } from "./inf";
import type { AnimId } from "../../../src/ww2/v2/gait";

type Col = { a: AnimId; t: number; label: string; crew?: { mode: "carry" | "load"; k?: number }; kneel?: boolean; shots?: number[] };
const COLS: Col[] = [
  { a: "idle", t: 1.1, label: "IDLE" }, { a: "walk", t: 0.1, label: "WALK" }, { a: "run", t: 0.05, label: "RUN a" }, { a: "run", t: 0.37, label: "RUN b" },
  { a: "aim", t: 3, label: "AIM" }, { a: "fire", t: 3.02, label: "FIRE", shots: [3] }, { a: "aim", t: 3, label: "KNEEL", kneel: true },
];
const CREW: Col[] = [
  { a: "idle", t: 1.1, label: "IDLE bawa", crew: { mode: "carry" } }, { a: "walk", t: 0.1, label: "WALK bawa", crew: { mode: "carry" } }, { a: "walk", t: 0.55, label: "WALK bawa b", crew: { mode: "carry" } },
  { a: "idle", t: 1.1, label: "LOAD 0", crew: { mode: "load", k: 0 } }, { a: "idle", t: 1.1, label: "LOAD 1", crew: { mode: "load", k: 1 } }, { a: "idle", t: 1.1, label: "KNEEL", kneel: true, crew: { mode: "carry" } },
];
export function sheetSVG() {
  const RH = 175, W = 1900, H = 70 + LAB_SKINS.length * RH, px = 0.74;
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <rect width={W} height={H} fill="#e9e3d6" />
      <text x={16} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={20} fontWeight={700} fill="#2a2620">Infanteri lab v4 · rig v2 (tidak diubah) · warna seragam asli: feldgrau Jerman · khaki Soviet · OD Amerika</text>
      <text x={16} y={52} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={12} fill="#4c463b">Bintang merah di helm Soviet; Jerman tanpa lambang/rune. Mantel, smock, dan pose kru = tambahan lab. LAB SAJA, belum produksi.</text>
      {LAB_SKINS.map((L, r) => { const gy = 70 + r * RH + RH - 22, cols = L.crew ? CREW : COLS; return (
        <g key={L.id}>
          <rect x={0} y={gy} width={W} height={22} fill="#d8cfbd" /><line x1={0} x2={W} y1={gy} y2={gy} stroke="#6d6250" />
          <rect x={14} y={70 + r * RH + 10} width={10} height={10} fill={SIDE_TINT[L.side]} />
          <text x={30} y={70 + r * RH + 20} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={13} fontWeight={700} fill="#2a2620">{L.label}</text>
          {L.note && <text x={30} y={70 + r * RH + 36} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={10} fill="#6a5f4c">{L.note}</text>}
          {cols.map((c, i) => <g key={i}>
            <Inf id={L.id} anim={c.a} t={c.t} x={470 + i * 205} y={gy} px={px} aimK={1} kneel={c.kneel} crew={c.crew} shots={c.shots} />
            <text x={445 + i * 205} y={gy + 16} fontFamily="monospace" fontSize={11} fill="#4a4030">{c.label}</text></g>)}
        </g>); })}
    </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).INF = { sheetSVG };

// ---- demo animasi infanteri (inf_demo.json = satu sumber waktu gambar + suara) ----
import DEMO from "./inf_demo.json";
import { Smoke } from "../artillery/gun";
const W = 1280, HH = 720;
const runClock = (t: number) => { let s = 0; for (const [a, b] of DEMO.su_path.run) s += Math.max(0, Math.min(t, b) - a); return s; };
const running = (t: number) => DEMO.su_path.run.some(([a, b]) => t >= a && t < b);
export function demoSVG(t: number) {
  const G = DEMO.ground, px = DEMO.px, g = DEMO.grenade;
  const boom = t - g.t1, shake = boom >= 0 && boom < 0.6 ? Math.exp(-boom * 6) * 5 : 0;
  const sx = shake * Math.sin(t * 91), sy = shake * Math.cos(t * 77);
  const units = DEMO.units.map((u: any, i: number) => {
    if (u.id.startsWith("su_")) {
      const x = u.x0 + runClock(t) * DEMO.su_path.v * px, run = running(t) && t < (u.throw ?? 99) + 0 || running(t);
      const hasShot = u.shots.length && t >= u.shots[0] - 0.6 && t < u.shots[u.shots.length - 1] + 0.5;
      const anim = run ? "run" : hasShot ? "fire" : "aim";
      return <Inf key={i} id={u.id} anim={anim as any} t={run ? runClock(t) + u.phase : t} phase={u.phase} x={x} y={G} px={px} aimK={1} shots={u.shots} />;
    }
    const kneel = u.kneel || (u.kneelAt !== undefined && t >= u.kneelAt);
    return <Inf key={i} id={u.id} anim="fire" t={t} x={u.x} y={G} px={px} flip aimK={1} shots={u.shots} kneel={kneel} />;
  });
  // granat: lempar dari avtomatchik, parabola ke depan karung pasir
  const th = DEMO.units[0] as any, gx0 = th.x0 + runClock(g.t0) * DEMO.su_path.v * px + 20;
  const gk = (t - g.t0) / (g.t1 - g.t0);
  const gren = gk >= 0 && gk < 1 ? <circle cx={gx0 + (g.x - gx0) * gk} cy={G - 95 * px - 200 * 4 * gk * (1 - gk) + 90 * px * gk} r={4} fill="#2b2a22" /> : null;
  const blast = boom >= 0 && boom < 0.35 ? <g opacity={1 - boom / 0.35}><circle cx={g.x} cy={G - 20} r={30 + boom * 260} fill="#ffd27a" opacity={0.5} /><circle cx={g.x} cy={G - 15} r={20 + boom * 120} fill="#fff3cf" /></g> : null;
  const dirt = boom >= 0 && boom < 1.4 ? Array.from({ length: 18 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * ((Math.sin(i * 12.9) * 4375.5) % 1 + 1) % 1), v = 260 + 200 * ((Math.sin(i * 7.3) * 9137.1) % 1 + 1) % 1;
    const x = g.x + Math.cos(a) * v * boom * 0.6, y = G - 10 - (Math.sin(a) * v * boom - 480 * boom * boom); return y < G ? <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#4a3d2c" /> : null; }) : null;
  const mx = (DEMO.units[5] as any).x, bs = px;
  const sandbags = Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={mx - 70 * bs + i * 26 * bs} cy={G - 10 * bs - (i % 2) * 2} rx={16 * bs} ry={10 * bs} fill={i % 2 ? "#8b7d5f" : "#7d7054"} stroke="#5c5240" strokeWidth={1.2} />);
  const sandbags2 = Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={mx - 57 * bs + i * 26 * bs} cy={G - 28 * bs} rx={16 * bs} ry={10 * bs} fill={i % 2 ? "#7d7054" : "#8b7d5f"} stroke="#5c5240" strokeWidth={1.2} />);
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={HH} viewBox={`0 0 ${W} ${HH}`}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9b4a6" /><stop offset="1" stopColor="#ddd6c4" /></linearGradient></defs>
      <rect width={W} height={HH} fill="url(#sky)" />
      <g transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)})`}>
        <path d={`M0,${G - 120} Q120,${G - 160} 240,${G - 128} T520,${G - 140} T820,${G - 118} T1100,${G - 150} T1300,${G - 125} L1300,${G} L0,${G} Z`} fill="#9a9580" opacity={0.6} />
        <rect x={-20} y={G} width={W + 40} height={HH - G + 20} fill="#6d6046" />
        <rect x={-20} y={G} width={W + 40} height={6} fill="#5a4f39" />
        {units.slice(4)}{sandbags}{sandbags2}{units.slice(0, 4)}
        {gren}{blast}{dirt}
        <g transform={`translate(0,${G})`}><Smoke x={g.x} y={10} since={boom} size={55} drift={-12} seed={7} color="#8d8576" /></g>
      </g>
      <text x={18} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={15} fontWeight={700} fill="#2a2620">Lab v4 · regu Soviet maju vs posisi MG 42</text>
      <text x={18} y={50} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={11} fill="#4c463b">Suara ElevenLabs = lisensi pending · LAB SAJA, bukan produksi</text>
    </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).INF.demoSVG = demoSVG; (globalThis as any).INF.demo = DEMO;
