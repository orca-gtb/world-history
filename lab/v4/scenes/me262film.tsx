// Me 262 film · entry render per beat. BSC=m262_B07 → globalThis.BAGSC {SCENE, frameSVG, MODE}
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, FPS, beatLen, mkAt, Defs, Finish, seg } from "./m262/kit";
import * as A from "./m262/archive";
import * as B from "./m262/combat";
import * as M from "./m262/maps";
import * as V from "./m262/pov";
type Sc = (t: number, at: any, L: number) => JSX.Element;
export const ORDER = ["B02", "B03", "B04", "B04b", "B05", "B06", "B07", "B08", "B09", "B10", "B11", "B12", "B13", "B13b", "B14", "B15", "B16", "B17", "B17b", "B18", "B19", "B20", "B21", "B22", "B23", "B24", "B25", "B26", "B27", "B28", "B29", "B29b", "B30", "B31", "B32", "B32b", "B33", "B34", "B35", "B36"];
const REG: Record<string, [string, Sc]> = {};
for (const [mode, mod] of [["A", A], ["B", B], ["M", M]] as const) for (const [k, v] of Object.entries(mod)) if (/^B\d/.test(k) && typeof v === "function") REG[k] = [mode, v as Sc];
REG.B19 = ["T", M.B19];   // terowongan: mode sendiri
REG.COLD = ["C", (t) => V.ColdOpen(t)];   // cold open "jolt" (brief Dio 8 Des 2026)

// ---- Overhaul ritme: potongan keras ke sudut kamera baru, dikunci ke kata VO. [kata, nth, durasi, adegan]
type Ins = [string, number, number, (t: number, u: number, d: number) => JSX.Element];
const OVR: Record<string, Ins[]> = {
  B02: [["rising", 1, 2.6, (t, u, d) => <V.FrontJet t={t} u={u} d={d} />], ["eight", 1, 6.3, (t, u, d) => <V.Split t={t} u={u} d={d} />]],
  B05: [["Both", 1, 3.2, (t, u, d) => <V.Gauge t={t} u={u} d={d} kind="rpm" from={8} to={0.4} shake={1.4} label="BOTH JETS FAILED" />]],
  B09: [["spinning", 2, 3.4, (t, u, d) => <V.Turbine t={t} u={u} d={d} />]],
  B11: [["closing", 1, 4.4, (t, u, d) => <V.Cockpit t={t} u={u} d={d} grow={[900, 90]} />], ["heartbeat", 1, 3.0, (t, u, d) => <V.NoseCannons t={t} u={u} d={d} />]],
  B12: [["angels", 1, 3.6, (t, u, d) => <V.Cockpit t={t} u={u} d={d} target="none" wob={0.5} bank={6} />]],
  B13: [["carry", 1, 5.4, (t, u, d) => <A.BlitzIns t={t} u={u} d={d} />]],
  B13b: [["chased", 1, 3.6, (t, u, d) => <V.Cockpit t={t} u={u} d={d} target="mosquito" grow={[300, 38]} />]],
  B14: [["glowing", 1, 3.5, (t, u, d) => <V.Turbine t={t} u={u} d={d} heat={1.2} />]],
  B15: [["terrifying", 1, 3.2, (t, u, d) => <V.Gauge t={t} u={u} d={d} kind="rpm" from={8.2} to={8.7} shake={2.2} />], ["burning", 1, 2.6, (t, u, d) => <V.Turbine t={t} u={u} d={d} heat={1.5} />]],
  B16: [["slams", 1, 3.0, (t, u, d) => <V.Throttle t={t} u={u} d={d} mode="slam" />], ["gently", 1, 3.6, (t, u, d) => <V.Throttle t={t} u={u} d={d} mode="slow" />]],
  B17: [["spooled", 1, 3.5, (t, u, d) => <V.Gauge t={t} u={u} d={d} kind="rpm" from={3} to={6.2} shake={0.6} />]],
  B20: [["climbed", 1, 3.6, (t, u, d) => <V.Cockpit t={t} u={u} d={d} target="none" wob={0.6} />], ["moved", 1, 2.2, (t, u, d) => <V.Throttle t={t} u={u} d={d} mode="slam" />]],
  B24: [["behind", 1, 6.5, (t, u, d) => <V.TopDown t={t} u={u} d={d} />], ["close", 1, 3.2, (t, u, d) => <V.Cockpit t={t} u={u} d={d} grow={[520, 60]} fire={0.9} />], ["gunners", 1, 5.2, (t, u, d) => <V.TailGunner t={t} u={u} d={d} />]],
  B27: [["wheels", 1, 5.6, (t, u, d) => <V.GunsightDown t={t} u={u} d={d} />]],
  B06: [["flew", 1, 3.0, (t, u, d) => <V.FrontJet t={t} u={u} d={d} />]],
  B23: [["Engines", 1, 3.0, (t, u, d) => <V.Gauge t={t} u={u} d={d} kind="rpm" from={8.2} to={0.4} shake={1.4} />]],
  B26: [["attacked", 1, 3.6, (t, u, d) => <V.Cockpit t={t} u={u} d={d} grow={[600, 70]} />]],
  B28: [["timing", 1, 3.4, (t, u, d) => <V.GunsightDown t={t} u={u} d={d} />]],
  B36: [["shape", 1, 3.8, (t, u, d) => <V.TailGunner t={t} u={u} d={d} pass={[0.05, 0.9]} />]],
};
export const modeOf = (b: string) => REG[b]?.[0] ?? "?";
export const lenOf = (b: string) => b === "COLD" ? V.COLD_LEN : beatLen(b) + (b === "B36" ? 6 : 0);
const beat = (process.env.BSC || "m262_B02").replace(/^m262_/, "");
if (!REG[beat]) throw new Error("beat tanpa adegan: " + beat + " · ada: " + Object.keys(REG).join(","));
const L = lenOf(beat), at = beat === "COLD" ? (() => 0) as any : mkAt(beat), i = ORDER.indexOf(beat);
const WIN = (OVR[beat] || []).map(([w, n, d, f]) => { const a = at(w, n); return { a, b: Math.min(a + d, L), d, f }; });
export const insertsOf = () => WIN.map(({ a, b }) => [a, b]);
const prev = beat === "COLD" ? "C" : i > 0 ? modeOf(ORDER[i - 1]) : "cold", next = beat === "COLD" ? "C" : i < ORDER.length - 1 ? modeOf(ORDER[i + 1]) : "end";
const DIP = 0.3;
export const SCENE = { dur: L, fps: FPS };
export function frameSVG(t: number) {
  const [, sc] = REG[beat];
  const fi = prev !== modeOf(beat) ? seg(t, 0, DIP) : 1, fo = next !== modeOf(beat) ? 1 - seg(t, L - DIP, L) : 1;
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs t={t} />{(() => { const w = WIN.find((x) => t >= x.a && t < x.b); return w ? w.f(t, t - w.a, w.d) : sc(t, at, L); })()}<Finish fadeIn={fi} fadeOut={fo} /></svg>);
}
export const allBeats = () => ORDER.map((b) => ({ b, mode: modeOf(b), L: lenOf(b), has: !!REG[b] }));
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE: "m262_" + beat, allBeats, insertsOf };
