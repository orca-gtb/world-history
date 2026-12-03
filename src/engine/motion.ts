import { Easing } from "remotion";
import type { Pt, Cam } from "./types";
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const EASE: Record<string, (u: number) => number> = { linear: (u) => u, in_out: Easing.bezier(0.65, 0, 0.35, 1), out: Easing.bezier(0.16, 1, 0.3, 1) };
export const polyLen = (p: Pt[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
/** Titik pada jarak d (px) sepanjang polyline + arah (dx) segmen aktif. */
export function atDist(p: Pt[], d: number): { pt: Pt; dx: number } {
  let rem = Math.max(0, d);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (rem <= L || i === p.length - 1) { const u = L ? Math.min(1, rem / L) : 0; return { pt: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dx: b[0] - a[0] }; }
    rem -= L;
  }
  return { pt: p[p.length - 1], dx: 0 };
}
export const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z * Math.pow(b.z / a.z, u) });
