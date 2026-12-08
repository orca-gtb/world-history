// Villers-Bocage short · entry. VB_SHOT=SHEET untuk lembar QA; selain itu film penuh (waktu absolut).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, FPS, TOTAL, Defs, Finish, Captions } from "./vb/kit";
import { VBCLOCK } from "./vb/labunits";
import { Sheet } from "./vb/sheet";
let SHOTS: { a: number; b: number; f: (t: number) => JSX.Element; caps?: boolean; black?: (t: number) => number }[] = [];
try { SHOTS = require("./vb/shots").SHOTS; } catch (e) { if (process.env.VB_SHOT !== "SHEET") throw e; }
const sheet = process.env.VB_SHOT === "SHEET";
export const SCENE = { dur: sheet ? 1 : TOTAL, fps: FPS };
export function frameSVG(t: number) {
  VBCLOCK.t = t;
  let body: JSX.Element, caps = true, black = 0;
  if (sheet) { body = Sheet(t); caps = false; }
  else { const s = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1]; body = s.f(t); caps = s.caps !== false; black = s.black ? s.black(t) : 0; }
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs t={t} />{body}<Finish black={black} /><Captions t={t} hide={!caps} /></svg>);
}
(globalThis as any).VBF = { SCENE, frameSVG, shots: () => SHOTS.map(({ a, b }) => [a, b]), events: () => { const m = require("./vb/shots"), b = require("./vb/shotsB"); return { ...m.EVENTS_A(), ...b.EVENTS_B() }; } };
