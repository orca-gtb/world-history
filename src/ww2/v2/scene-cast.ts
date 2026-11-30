// Pemeran scene uji (MURNI, tanpa React): posisi, anim, transisi, reaksi, jadwal tracer. Dipakai Showcase.tsx DAN validator (scripts/ww2v2-scenevalidate.mjs)
// agar yang divalidasi = yang dirender.
import { clamp, hash } from "./math";
import { speedOf, type AnimId, type Traits } from "./gait";
import { dist } from "./scene-math";
import EV from "./showcase-events.json";
import type { SkinId } from "./Soldier";

type Rxn = { kind: "duck" | "fall"; t0: number; dir?: 1 | -1 };
export const TRAVEL = 0.2; // waktu tempuh tracer (dtk)
export const mgShots = () => { const o: number[] = []; for (const [a, b] of EV.mg) for (let t = a; t < b; t += EV.mgInterval) o.push(+t.toFixed(3)); return o; };
export type UsCast = { X0: number; Z: number; ph: number; tp: number; key: string; tr: Traits };
export const US_CAST: UsCast[] = [
  { X0: -9.6, Z: 9.5, ph: 0.0, tp: 1.0, key: "u0", tr: { stride: 1.0, lean: 2, look: 3 } },
  { X0: -11.8, Z: 10.3, ph: 0.37, tp: 1.04, key: "u1", tr: { stride: 0.94, crouch: 6, lean: 4, carry: "port", look: -4 } },
  { X0: -8.2, Z: 10.7, ph: 0.71, tp: 0.96, key: "u2", tr: { stride: 1.06, lean: -1, bob: 1.2, look: 5 } },
  { X0: -13.4, Z: 9.2, ph: 0.18, tp: 1.02, key: "u3", tr: { stride: 0.98, crouch: 3, carry: "port" } },
];
export const usFinalX = (u: UsCast) => u.X0 + dist((speedOf("walk", u.tr) / 100) * u.tp, 99, EV.stop, EV.blend);
// ---- jadwal tracer MG: HANYA selama burst; satu tracer (hitIndex) mengenai u1, sisanya melintas di sekitarnya ----
export type Tracer = { burst: number; r: number; t0: number; tArrive: number; hit: boolean; offX: number };
export const HIT_BURST = 0, HIT_R = 5;
export const TRACERS: Tracer[] = (() => {
  const o: Tracer[] = [];
  EV.mg.forEach(([a, b], bi) => { for (let r = 0; ; r++) { const t0 = a + r * 0.09 + hash(r + bi * 7) * 0.03; if (t0 > b - 0.04) break; const hit = bi === HIT_BURST && r === HIT_R; o.push({ burst: bi, r, t0, tArrive: t0 + TRAVEL, hit, offX: hit ? 0 : (hash(r * 3 + bi) - 0.5) * 2.6 + (hash(r * 3 + bi) > 0.5 ? 0.5 : -0.5) }); } });
  return o;
})();
export const HIT_TIME = TRACERS.find((x) => x.hit)!.tArrive; // saat tracer mengenai u1 = awal reaksi jatuh
export const reactionOf = (id: string): Rxn | undefined => { const r = (EV as any).reactions.find((q: any) => q.id === id) as Rxn | undefined; return r && id === "u1" && r.kind === "fall" ? { ...r, t0: HIT_TIME } : r; };
export type State = { X: number; anim: AnimId; from?: { anim: AnimId; phase: number }; k: number; aimK: number; shots?: number[]; react?: Rxn; stop?: { t0: number; dX: number; dXf: number } };
export const usState = (u: UsCast, t: number): State => {
  const v = (speedOf("walk", u.tr) / 100) * u.tp, X = u.X0 + dist(v, t, EV.stop, EV.blend), k = clamp((t - EV.stop) / EV.blend, 0, 1), aimK = clamp((t - EV.stop) / 0.9, 0, 1), after = t >= EV.stop;
  const shots = ((EV as any).us_shots[u.key] as number[] | undefined)?.filter((s) => u.key !== "u1" || s < HIT_TIME - 0.02);
  const Xs = u.X0 + dist(v, EV.stop, EV.stop, EV.blend), Xf = u.X0 + dist(v, 99, EV.stop, EV.blend), stop = { t0: EV.stop, dX: (X - Xs) * 100, dXf: (Xf - Xs) * 100 };
  return { X, stop, anim: after ? (t > 8.3 ? "fire" : "aim") : "walk", from: after && k < 1 ? { anim: "walk", phase: u.ph } : undefined, k, aimK, shots, react: reactionOf(u.key) };
};
export type DeCast = { skin: SkinId; X: number; key: string; tr: Traits; shots: number[] };
export const DE_CAST: DeCast[] = [
  { skin: "de_rifleman", X: 6.4, key: "d0", tr: { sway: 1.3, look: 5 }, shots: (EV as any).de_shots.d0 },
  { skin: "de_mg", X: 8.7, key: "mg", tr: { sway: 0.6 }, shots: mgShots() },
  { skin: "de_rifleman", X: 11.0, key: "d2", tr: { sway: 1.0, look: -4 }, shots: (EV as any).de_shots.d2 },
];
export const deState = (_d: DeCast, t: number, id: string): State => ({ X: _d.X, anim: t < 6.7 ? "idle" : t < 8.2 ? "aim" : "fire", k: 1, aimK: clamp((t - 6.7) / 0.7, 0, 1), react: reactionOf(id) });
