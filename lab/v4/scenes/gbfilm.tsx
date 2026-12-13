// Goebbels "Total War" short · entry (waktu absolut).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, FPS, TOTAL, Defs, Finish, Captions } from "./gb/kit";
import { SHOTS } from "./gb/shots";
export const SCENE = { dur: TOTAL, fps: FPS };
export function frameSVG(t: number) {
  const s = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1];
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs t={t} />{s.f(t)}<Finish t={t} black={s.black ? s.black(t) : 0} /><Captions t={t} hide={s.caps === false} /></svg>);
}
(globalThis as any).VBF = { SCENE, frameSVG, shots: () => SHOTS.map(({ a, b }) => [a, b]) };
