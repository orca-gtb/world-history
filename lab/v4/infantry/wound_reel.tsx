// lab/v4/infantry/wound_reel.tsx — klip close-up 8 panel: reaksi tiap bagian yang tertembak + multi-luka. LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { simulate, frameAt, SEV, type Script, type Part, type Frame } from "./man";
import { ManFigure, LooseHelmet, KIT, SKIN_TONES } from "./man_draw";
import { WEAPON_ART } from "../../../src/ww2/v2/weapons2";

type Pn = { label: string; sc: Script; note: string };
const run = (hits: { t: number; part: Part }[], extra: Partial<Script> = {}): Script => ({ id: "r", weapon: "mosin", dir: 1, x0: 0, lane: 0, clips: [{ a: "run" }], hits, ...extra });
const kneel = (hits: { t: number; part: Part }[]): Script => ({ id: "k", weapon: "mosin", dir: 1, x0: 420, lane: 0, clips: [{ a: "kneelAim" }], hits });
const PANELS: Pn[] = [
  { label: "PAHA · saat lari", sc: run([{ t: 1.2, part: "thigh" }]), note: "tersungkur → terlentang meringkuk, pegang paha" },
  { label: "LUTUT · saat lari", sc: run([{ t: 1.2, part: "knee" }], { phase: 0.4 }), note: "tersungkur → terlentang, lutut ditarik, pegang lutut" },
  { label: "BETIS · saat lari", sc: run([{ t: 1.2, part: "shin" }], { phase: 0.2 }), note: "tersungkur → duduk bersandar, kaki lurus, raih betis" },
  { label: "PERUT · saat lari", sc: run([{ t: 1.2, part: "belly" }], { phase: 0.6 }), note: "tersungkur → meringkuk, pegang perut" },
  { label: "DADA (vital) · saat lari", sc: run([{ t: 1.2, part: "chest" }], { phase: 0.1 }), note: "tengkurap sekarat, melemah perlahan → mati" },
  { label: "KEPALA · saat lari", sc: run([{ t: 1.2, part: "head" }], { phase: 0.7, helmetOff: true }), note: "mati seketika, helm terpental, tersungkur ke depan" },
  { label: "DADA · saat berlutut", sc: kneel([{ t: 1.2, part: "chest" }]), note: "terhempas ke belakang, tangan di dada, sekarat" },
  { label: "MULTI: paha → perut → dada", sc: run([{ t: 1.2, part: "thigh" }, { t: 3.6, part: "belly" }, { t: 4.6, part: "chest" }], { phase: 0.3 }), note: "luka bertambah → sekarat makin cepat" },
];
const ID: Record<Part, string> = { head: "kepala", chest: "dada", belly: "perut", thigh: "paha", knee: "lutut", shin: "betis", arm: "lengan" };
const DUR = 8.5, FPS = 30;
let SIMS: Frame[][] | null = null;
const sims = () => (SIMS ??= PANELS.map((p) => simulate(p.sc, DUR)));
export function reelSVG(t: number) {
  const W = 1280, H = 720, pw = 320, ph = 360, px = 0.92, su = KIT.su(SKIN_TONES[1]);
  const els = PANELS.map((p, i) => {
    const f = frameAt(sims()[i], t), ox = (i % 4) * pw, oy = Math.floor(i / 4) * ph, gy = oy + ph - 60;
    const X = (wx: number) => ox + 40 + wx * px * 0.4;   // x dipadatkan supaya lari 1,2 dtk + jatuh muat di panel
    const S = f.wounds.reduce((s, w) => s + SEV[w.part], 0);
    const st = !f.wounds.length ? "sehat" : !f.alive ? "mati" : f.life < 0.999 ? `sekarat (${Math.round(f.life * 100)}%)` : "terluka, sadar";
    const b = f.body;
    return <g key={i}>
      <clipPath id={"c" + i}><rect x={ox} y={oy} width={pw} height={ph} /></clipPath>
      <g clipPath={`url(#c${i})`}>
        <rect x={ox} y={oy} width={pw} height={ph} fill={i % 2 === Math.floor(i / 4) % 2 ? "#ddd5c2" : "#d5ccb7"} />
        <rect x={ox} y={gy} width={pw} height={60} fill="#7a6d50" />
        <ellipse cx={X(f.x)} cy={gy + 1} rx={30 + 40 * Math.abs(Math.sin(b.tor * Math.PI / 180))} ry={4} fill="#000" opacity={0.15} />
        {!f.weapon.held && <g transform={`translate(${X(f.weapon.x)},${gy + f.weapon.y * px}) scale(${px},${px}) rotate(${f.weapon.ang})`}>{WEAPON_ART.mosin("#3b3128", "#7d6649")}</g>}
        <g transform={`translate(${X(f.x)},${gy - b.lift * px}) scale(${px},${px})`}><ManFigure b={b} kit={su} wounds={f.wounds} t={t} dead={!f.alive} noHelmet={!f.helmet.on} /></g>
        {!f.helmet.on && <g transform={`translate(${X(f.helmet.x)},${gy + f.helmet.y * px}) scale(${px},${px}) rotate(${f.helmet.ang})`}><LooseHelmet kit={su} /></g>}
      </g>
      <rect x={ox} y={oy} width={pw} height={ph} fill="none" stroke="#6d6250" />
      <text x={ox + 10} y={oy + 22} fontFamily="DejaVu Sans, Arial" fontSize={13} fontWeight={700} fill="#2a2620">{p.label}</text>
      <text x={ox + 10} y={oy + 40} fontFamily="DejaVu Sans, Arial" fontSize={10} fill="#3c362b">{p.note}</text>
      <text x={ox + 10} y={gy + 22} fontFamily="DejaVu Sans, Arial" fontSize={11} fill="#f2ead8">{`status: ${st}`}</text>
      <text x={ox + 10} y={gy + 38} fontFamily="DejaVu Sans, Arial" fontSize={10} fill="#e6dcc6">{`keparahan ${S.toFixed(2)} · ${f.wounds.map((w) => ID[w.part]).join(" + ") || "-"}`}</text>
    </g>;
  });
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><rect width={W} height={H} fill="#e9e3d6" />{els}</svg>);
}
(globalThis as any).WR = { reelSVG, DUR, FPS };
