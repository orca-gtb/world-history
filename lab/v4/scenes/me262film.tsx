// Me 262 film · entry render per beat. BSC=m262_B07 → globalThis.BAGSC {SCENE, frameSVG, MODE}
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, FPS, beatLen, mkAt, Defs, Finish, seg } from "./m262/kit";
import * as A from "./m262/archive";
import * as B from "./m262/combat";
import * as M from "./m262/maps";
type Sc = (t: number, at: any, L: number) => JSX.Element;
export const ORDER = ["B02", "B03", "B04", "B04b", "B05", "B06", "B07", "B08", "B09", "B10", "B11", "B12", "B13", "B13b", "B14", "B15", "B16", "B17", "B17b", "B18", "B19", "B20", "B21", "B22", "B23", "B24", "B25", "B26", "B27", "B28", "B29", "B29b", "B30", "B31", "B32", "B32b", "B33", "B34", "B35", "B36"];
const REG: Record<string, [string, Sc]> = {};
for (const [mode, mod] of [["A", A], ["B", B], ["M", M]] as const) for (const [k, v] of Object.entries(mod)) if (/^B\d/.test(k) && typeof v === "function") REG[k] = [mode, v as Sc];
REG.B19 = ["T", M.B19];   // terowongan: mode sendiri
export const modeOf = (b: string) => REG[b]?.[0] ?? "?";
export const lenOf = (b: string) => beatLen(b) + (b === "B36" ? 6 : 0);
const beat = (process.env.BSC || "m262_B02").replace(/^m262_/, "");
if (!REG[beat]) throw new Error("beat tanpa adegan: " + beat + " · ada: " + Object.keys(REG).join(","));
const L = lenOf(beat), at = mkAt(beat), i = ORDER.indexOf(beat);
const prev = i > 0 ? modeOf(ORDER[i - 1]) : "cold", next = i < ORDER.length - 1 ? modeOf(ORDER[i + 1]) : "end";
const DIP = 0.3;
export const SCENE = { dur: L, fps: FPS };
export function frameSVG(t: number) {
  const [, sc] = REG[beat];
  const fi = prev !== modeOf(beat) ? seg(t, 0, DIP) : 1, fo = next !== modeOf(beat) ? 1 - seg(t, L - DIP, L) : 1;
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs t={t} />{sc(t, at, L)}<Finish fadeIn={fi} fadeOut={fo} /></svg>);
}
export const allBeats = () => ORDER.map((b) => ({ b, mode: modeOf(b), L: lenOf(b), has: !!REG[b] }));
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE: "m262_" + beat, allBeats };
