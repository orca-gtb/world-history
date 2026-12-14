// Me 262 film · kit bersama (8 Des 2026). 2D murni (skill living-archive-2d). LAB SAJA.
// Geometri pesawat: x = meter dari hidung ke belakang, z = tinggi (m). Semua siluet DIGAMBAR DARI PROPORSI (bukan dijiplak);
// Siluet v6 (14 Des 2026): Me 262, B-17G, P-51D, Mosquito dicek/ditrace dari 3-view; Tempest V turunan Typhoon 3-view (lab/v4/tools/threeview). F-86 / MiG-15 masih skematis (hanya planform & kecil).
import React from "react";
import TIMING from "../../../../longform/me262/vo/timing.json";

export type P = [number, number];
export const W = 1280, H = 720, FPS = 30;
export const LEAD = 0.5, TAIL = 1.3;
export const MONO = "'DejaVu Sans Mono', monospace", SANS = "'DejaVu Sans', sans-serif";

// ---------- waktu & kurva (tidak ada tween linier untuk gerak ruang)
export const c01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a || 1e-6));
export const eio = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
export const ein = (v: number) => v * v * v;
export const eout = (v: number) => 1 - Math.pow(1 - v, 3);
export const sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const nz = (t: number, s: number) => Math.sin(t * 37.1 + s) * 0.5 + Math.sin(t * 61.7 + s * 2.3) * 0.3 + Math.sin(t * 13.3 + s * 4.1) * 0.2;
export const F = (n: number) => Math.round(n * 100) / 100;
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ---------- timing kata VO (timestamp ElevenLabs). at("kata") = detik dalam klip beat (LEAD + start kata).
type TM = Record<string, { n: number; vo: number; w: [string, number][] }>;
export const TMG = TIMING as unknown as TM;
export const beatLen = (b: string) => LEAD + TMG[b].vo + TAIL;
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9.\-]/g, "").replace(/\.$/, "");
export function mkAt(b: string) {
  const w = TMG[b].w;
  return (word: string, nth = 1, dflt?: number) => {
    const ks = word.toLowerCase().split(/\s+/).map(clean); let hit = 0;
    for (let i = 0; i + ks.length <= w.length; i++) {
      if (ks.every((k, j) => clean(w[i + j][0]).startsWith(k))) { hit++; if (hit === nth) return LEAD + w[i][1]; }
    }
    if (dflt !== undefined) return dflt;
    throw new Error(`kata "${word}"#${nth} tidak ada di ${b}`);
  };
}

// ---------- path
export const smooth = (pts: P[]) => {
  const n = pts.length, g = (i: number) => pts[(i + n) % n];
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + " Z";
};
export const poly = (pts: P[], close = true) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + (close ? " Z" : "");

// ---------- palet
export const PAPER = "#3a372f", PAPER2 = "#2c2a24", INK = "#f1ece0", DIM = "#cfc7b3", RED = "#d2553f", AMBER = "#e3a84a", BLUEP = "#8fb3c9";
export const RLM76 = "#b4c0bd", RLM81 = "#5d5440", RLM82 = "#4b5a39";
export const NIGHT = "#0d0f12";

// ---------- primitif
export const Draw: React.FC<{ d: string; p: number; w?: number; c?: string; o?: number; dash?: string }> = ({ d, p, w = 1.6, c = INK, o = 1 }) =>
  p <= 0 ? null : <path d={d} fill="none" stroke={c} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c01(p)} strokeLinejoin="round" strokeLinecap="round" />;

/** teks diketik huruf per huruf + kursor (bukan cap) */
export const Typed: React.FC<{ x: number; y: number; s: string; t: number; t0: number; cps?: number; size?: number; c?: string; o?: number; bold?: boolean; anchor?: "start" | "middle" | "end"; ls?: number }> =
  ({ x, y, s, t, t0, cps = 34, size = 19, c = INK, o = 1, bold, anchor = "start", ls = 0.5 }) => {
    if (t < t0 || o <= 0) return null;
    const n = Math.floor(c01((t - t0) * cps / s.length) * s.length);
    const cur = (n < s.length || Math.floor(t * 2.2) % 2 === 0) && t - t0 < s.length / cps + 0.9;
    return <text x={F(x)} y={F(y)} fill={c} opacity={F(o)} fontFamily={MONO} fontSize={size} fontWeight={bold ? 700 : 400} letterSpacing={ls} textAnchor={anchor}>{s.slice(0, n)}{cur ? "▌" : ""}</text>;
  };
export const typedEnd = (s: string, t0: number, cps = 34) => t0 + s.length / cps;

export const Defs: React.FC<{ t: number }> = ({ t }) => (
  <defs>
    <pattern id="gridS" width={20} height={20} patternUnits="userSpaceOnUse"><path d="M20 0 L0 0 0 20" fill="none" stroke={INK} strokeWidth={0.4} opacity={0.12} /></pattern>
    <pattern id="gridL" width={100} height={100} patternUnits="userSpaceOnUse"><path d="M100 0 L0 0 0 100" fill="none" stroke={INK} strokeWidth={0.7} opacity={0.22} /></pattern>
    <radialGradient id="stain" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#1e1c17" stopOpacity={0.5} /><stop offset="1" stopColor="#1e1c17" stopOpacity={0} /></radialGradient>
    <radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.62} /></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.9} /><stop offset="0.35" stopColor="#ff9a40" stopOpacity={0.4} /><stop offset="1" stopColor="#ff7a20" stopOpacity={0} /></radialGradient>
    <radialGradient id="redglow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ff5a2a" stopOpacity={0.85} /><stop offset="1" stopColor="#ff2a00" stopOpacity={0} /></radialGradient>
    <radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#f3d9a4" stopOpacity={0.55} /><stop offset="0.5" stopColor="#c99a5a" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={PAPER} /><stop offset="1" stopColor={PAPER2} /></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2128" /><stop offset="0.62" stopColor="#58606a" /><stop offset="1" stopColor="#8a9198" /></linearGradient>
    <linearGradient id="skyHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a22" /><stop offset="0.7" stopColor="#3c4652" /><stop offset="1" stopColor="#6c7782" /></linearGradient>
    <linearGradient id="skyLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4249" /><stop offset="0.75" stopColor="#7d848a" /><stop offset="1" stopColor="#a3a7a8" /></linearGradient>
    <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2029" /><stop offset="0.6" stopColor="#5b5450" /><stop offset="1" stopColor="#a5876a" /></linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.16} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
    <radialGradient id="sun" cx="78%" cy="12%" r="60%"><stop offset="0" stopColor="#fff4dc" stopOpacity={0.35} /><stop offset="1" stopColor="#fff4dc" stopOpacity={0} /></radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 9} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0" /></filter>
    <filter id="spray" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.6} /></filter>
    <filter id="spray2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={1.6} /></filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={3} /></filter>
    <filter id="blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2} /></filter>
    <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={6} /></filter>
    <filter id="blur10" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
    <filter id="blur20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={20} /></filter>
    <filter id="mblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9 0" /></filter>
    <filter id="haze"><feTurbulence type="turbulence" baseFrequency="0.03 0.2" numOctaves={1} seed={Math.floor(t * 24) % 13} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} /></filter>
    <filter id="inkEdge"><feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={90} /></filter>
    <filter id="fog" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 0.75  0 0 0 0 0.72  0 0 0 0 0.66  0 0 0 0.5 -0.12" /></filter>
  </defs>
);

/** kertas arsip gelap (Living Archive). off = geser latar (px) */
export const Paper: React.FC<{ t: number; off?: number; grid?: number }> = ({ t, off = 0, grid = 1 }) => (
  <g>
    <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#paper)" />
    <g transform={`translate(${F(-off)} 0)`}>
      {[[180, 160, 260], [1040, 560, 320], [760, 120, 180], [2100, 380, 300], [3000, 200, 260]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="url(#stain)" />)}
      {[430, 860, 1720, 2580].map((x, i) => <g key={i}><line x1={x} y1={-20} x2={x} y2={H + 20} stroke="#000" strokeWidth={2} opacity={0.18} /><line x1={x + 2} y1={-20} x2={x + 2} y2={H + 20} stroke={INK} strokeWidth={0.8} opacity={0.07} /></g>)}
      <line x1={-20} y1={360} x2={4000} y2={360} stroke="#000" strokeWidth={1.5} opacity={0.13} />
    </g>
    {grid > 0 && <g opacity={grid}><rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#gridS)" /><rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#gridL)" /></g>}
  </g>
);
export const Finish: React.FC<{ fadeIn?: number; fadeOut?: number }> = ({ fadeIn = 1, fadeOut = 1 }) => (
  <g>
    <rect x={-20} y={-20} width={W + 40} height={H + 40} filter="url(#grain)" />
    <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#vig)" />
    {Math.min(fadeIn, fadeOut) < 1 && <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#000" opacity={F(1 - Math.min(fadeIn, fadeOut))} />}
  </g>
);
/** label kecil sudut (sumber/keterangan skematis) */
export const Note: React.FC<{ s: string; t: number; t0: number; x?: number; y?: number; anchor?: "start" | "end" }> = ({ s, t, t0, x = W - 40, y = H - 30, anchor = "end" }) =>
  <Typed x={x} y={y} s={s} t={t} t0={t0} size={11} c={DIM} o={0.75} cps={80} anchor={anchor} />;

// ---------- geometri pesawat (samping, hidung ke kanan saat digambar)
export const G: Record<string, { len: number; body: P[]; parts: P[][]; canopy?: P[]; prop?: [number, number, number]; col?: string }> = {
  me262: {   // Me 262 A-1a 10,6 m. Komponen difit titik demi titik dari 3-view (Commons: Messerschmitt_Me_262_Schwalbe_3d_drawing.svg), 14 Des 2026.
    len: 10.6,
    body: [[0.0, 0.0], [0.11, 0.16], [0.38, 0.28], [0.73, 0.39], [1.18, 0.47], [1.72, 0.54], [2.44, 0.59], [3.15, 0.63], [3.49, 0.67], [3.89, 0.93], [4.4, 0.98], [4.76, 0.94], [5.12, 0.84], [5.48, 0.7], [5.93, 0.55], [6.55, 0.46], [7.27, 0.39], [8.18, 0.31], [8.97, 1.08], [9.51, 1.59], [9.82, 1.84], [10.04, 1.9], [10.27, 1.84], [10.38, 1.58], [10.46, 1.04], [10.53, 0.41], [10.58, 0.04], [10.53, -0.11], [10.31, -0.16], [9.78, -0.23], [9.06, -0.33], [8.34, -0.43], [7.63, -0.52], [6.55, -0.61], [5.12, -0.63], [3.33, -0.6], [1.99, -0.54], [1.18, -0.46], [0.73, -0.38], [0.38, -0.29], [0.11, -0.15]],
    parts: [[[3.46, -0.36], [3.96, -0.14], [4.76, 0.01], [5.48, 0.04], [5.62, -0.05], [5.3, -0.21], [4.76, -0.41], [3.96, -0.47]],
      [[2.09, -0.8], [2.13, -0.59], [2.3, -0.45], [2.7, -0.38], [3.78, -0.4], [4.76, -0.46], [5.48, -0.54], [5.93, -0.64], [6.07, -0.86], [5.93, -1.06], [5.48, -1.2], [4.23, -1.26], [2.7, -1.26], [2.3, -1.2], [2.13, -1.02]],
      [[8.7, 0.65], [8.81, 0.76], [9.24, 0.78], [10.04, 0.69], [10.22, 0.63], [9.24, 0.55], [8.79, 0.56]]],
    canopy: [[3.49, 0.66], [3.69, 0.82], [3.89, 0.93], [4.4, 0.98], [4.76, 0.94], [5.12, 0.84], [5.48, 0.7], [5.93, 0.54], [4.76, 0.51], [3.96, 0.5], [3.6, 0.56]],
  },
  b17: {   // B-17G 22,66 m. Ditrace dari 3-view Kaboldy (CC BY-SA 3.0).
    len: 22.66,
    body: [[22.66, -0.03], [22.64, 0.07], [22.53, 0.15], [22.16, 0.23], [21.63, 0.25], [21.61, 0.5], [21.48, 0.7], [21.4, 0.75], [21.15, 0.75], [21.08, 0.8], [20.55, 3.52], [20.4, 3.92], [20.3, 4.07], [19.92, 4.4], [19.55, 4.55], [19.12, 4.57], [18.59, 4.4], [18.26, 4.12], [18.09, 3.82], [18.09, 3.69], [17.96, 3.32], [17.79, 2.94], [17.51, 2.54], [17.08, 2.11], [16.48, 1.73], [15.85, 1.53], [12.29, 1.05], [12.18, 1.1], [12.03, 1.0], [10.9, 0.88], [10.53, 0.9], [9.97, 1.03], [9.82, 1.13], [9.72, 1.08], [9.14, 1.18], [9.02, 1.26], [8.92, 1.21], [8.29, 1.31], [7.26, 1.38], [5.75, 1.38], [5.68, 1.43], [5.7, 1.61], [5.48, 1.78], [5.28, 1.83], [4.8, 1.83], [4.67, 1.76], [4.62, 1.63], [4.62, 1.43], [4.55, 1.38], [3.47, 1.36], [3.24, 1.26], [2.89, 0.95], [2.76, 0.9], [2.31, 0.88], [2.11, 1.03], [1.91, 1.03], [1.78, 0.93], [1.76, 0.83], [1.68, 0.78], [1.51, 0.75], [1.43, 0.8], [1.26, 0.68], [0.75, 0.53], [0.33, 0.3], [0.05, 0.05], [0.0, -0.15], [0.58, -0.75], [0.83, -0.85], [0.8, -1.23], [0.93, -1.41], [1.08, -1.46], [2.66, -1.18], [2.79, -1.26], [2.94, -1.18], [3.19, -1.26], [3.29, -1.36], [3.42, -1.28], [4.25, -1.33], [4.32, -1.28], [4.35, -1.05], [5.73, -1.05], [5.75, -1.31], [5.83, -1.36], [12.44, -1.38], [12.51, -1.33], [14.07, -1.26], [15.63, -1.1], [15.83, -1.13], [15.9, -1.08], [16.15, -1.08], [16.25, -1.03], [16.33, -0.9], [17.46, -0.88], [17.54, -0.93], [17.76, -0.93], [22.23, -0.53], [22.48, -0.48], [22.64, -0.4]],
    parts: [],
    canopy: [[3.2, 1.18], [3.47, 1.36], [4.55, 1.38], [4.6, 1.2]],
    prop: [2.75, -0.62, 1.75],
  },
  p51: {   // P-51D 9,83 m. Difit dari 3-view NAA (PD) titik demi titik.
    len: 9.83,
    body: [[0.0, -0.02], [0.08, 0.14], [0.28, 0.27], [0.61, 0.35], [0.97, 0.4], [1.62, 0.48], [2.43, 0.56], [3.16, 0.61], [3.39, 0.63], [3.55, 0.74], [3.77, 0.84], [4.14, 0.9], [4.7, 0.91], [5.07, 0.86], [5.51, 0.73], [5.76, 0.63], [6.25, 0.56], [6.89, 0.56], [7.62, 0.6], [8.27, 0.69], [8.52, 0.97], [8.64, 1.28], [8.72, 1.54], [8.84, 1.68], [9.16, 1.72], [9.45, 1.68], [9.51, 1.46], [9.61, 0.89], [9.73, 0.32], [9.83, 0.03], [9.57, -0.1], [8.92, -0.26], [7.95, -0.47], [6.97, -0.64], [6.33, -0.75], [6.0, -0.9], [5.51, -1.04], [4.87, -1.12], [4.22, -1.1], [4.01, -0.98], [3.99, -0.84], [3.65, -0.81], [3.08, -0.8], [2.51, -0.78], [1.86, -0.67], [1.14, -0.59], [0.73, -0.53], [0.53, -0.41], [0.24, -0.26], [0.07, -0.15]],
    parts: [],
    canopy: [[3.39, 0.62], [3.39, 0.63], [3.55, 0.74], [3.77, 0.84], [4.14, 0.9], [4.7, 0.91], [5.07, 0.86], [5.51, 0.73], [5.76, 0.63], [5.76, 0.62]],
    prop: [0.55, 0, 1.7],
  },
  tempest: {   // Tempest V 10,26 m. TURUNAN: trace Typhoon 3-view + sumbat badan 0,53 m depan kokpit + sirip lebih besar dgn dorsal fillet (3-view Tempest V tidak bisa diunduh).
    len: 10.26,
    body: [[0.0, 0.15], [0.01, 0.07], [0.1, -0.04], [0.36, -0.22], [0.67, -0.19], [0.7, -0.38], [0.75, -0.42], [0.75, -0.49], [0.79, -0.51], [0.88, -0.5], [0.99, -1.13], [1.03, -1.15], [1.09, -1.1], [3.54, -0.77], [3.58, -0.9], [3.63, -0.92], [4.49, -0.93], [4.57, -0.96], [4.6, -0.93], [4.74, -0.93], [4.85, -0.97], [4.89, -0.94], [4.96, -0.93], [5.34, -0.93], [6.29, -0.89], [8.34, -0.77], [8.44, -0.75], [8.5, -0.7], [8.6, -0.69], [8.68, -0.69], [9.27, -0.58], [9.31, -0.76], [9.45, -0.82], [9.74, -0.82], [9.94, -0.77], [10.07, -0.7], [10.19, -0.55], [10.24, -0.39], [10.26, 0.63], [10.24, 0.78], [10.2, 0.88], [10.12, 1.02], [10.02, 1.12], [9.9, 1.22], [9.78, 1.28], [9.61, 1.33], [9.46, 1.34], [9.32, 1.3], [9.21, 1.25], [8.98, 1.02], [8.77, 0.71], [8.35, 0.56], [7.7, 0.42], [8.54, 0.24], [8.49, 0.19], [8.45, 0.18], [7.01, 0.35], [6.39, 0.4], [6.29, 0.45], [6.23, 0.42], [5.72, 0.47], [5.62, 0.49], [5.37, 0.51], [5.15, 0.64], [4.84, 0.76], [4.53, 0.84], [4.18, 0.88], [3.99, 0.87], [3.88, 0.84], [3.55, 0.61], [3.5, 0.6], [2.3, 0.62], [1.53, 0.61], [0.91, 0.57], [0.47, 0.51], [0.4, 0.43], [0.23, 0.36], [0.09, 0.27]],
    parts: [],
    canopy: [[3.55, 0.6], [3.55, 0.61], [3.88, 0.84], [3.99, 0.87], [4.18, 0.88], [4.53, 0.84], [4.84, 0.76], [5.15, 0.64], [5.15, 0.6]],
    prop: [0.5, 0.02, 2.05],
  },
  mosquito: {   // Mosquito 13,57 m. Ditrace dari 3-view Mk IX (Commons).
    len: 13.57,
    body: [[13.57, 0.5], [13.41, 0.57], [12.86, 0.63], [12.77, 0.68], [12.76, 1.2], [12.63, 2.34], [12.58, 2.53], [12.4, 2.91], [12.26, 3.02], [12.12, 3.04], [12.01, 2.99], [11.88, 2.86], [11.7, 2.63], [11.61, 2.45], [11.51, 2.39], [11.52, 2.29], [11.3, 1.7], [11.07, 0.86], [11.02, 0.8], [10.94, 0.76], [5.76, 0.84], [5.19, 0.83], [4.06, 0.86], [3.29, 0.99], [2.45, 1.01], [2.22, 0.96], [2.13, 0.91], [1.77, 0.52], [1.44, 0.45], [0.83, 0.42], [0.78, 0.45], [0.58, 0.45], [0.49, 0.39], [0.26, 0.34], [0.18, 0.29], [0.03, 0.11], [0.0, -0.02], [0.0, -0.21], [0.03, -0.36], [0.1, -0.49], [0.34, -0.7], [0.39, -0.67], [0.41, -0.52], [0.86, -0.52], [0.88, -0.78], [0.93, -0.81], [1.33, -0.93], [1.85, -1.01], [1.95, -1.09], [2.0, -1.07], [2.26, -1.14], [2.58, -1.15], [2.66, -1.2], [2.76, -1.14], [3.1, -1.12], [3.31, -1.07], [4.22, -1.09], [5.32, -1.01], [5.79, -0.91], [5.99, -0.84], [6.13, -0.76], [7.16, -0.68], [11.95, 0.03], [12.12, 0.1], [12.16, 0.21], [13.0, 0.23], [13.41, 0.36], [13.57, 0.45]],
    parts: [],
    canopy: [[2.13, 0.88], [2.13, 0.91], [2.22, 0.96], [2.45, 1.01], [3.29, 0.99], [4.0, 0.86], [4.0, 0.88]],
    prop: [0.6, -0.2, 1.87],
  },
  f86: {   // F-86 Sabre ±11,4 m. Intake hidung, sirip menyapu. Skematis.
    len: 11.4,
    body: [[0, 0.0], [0.05, 0.42], [0.5, 0.58], [1.6, 0.66], [2.3, 0.72], [2.6, 0.96], [3.1, 1.14], [3.7, 1.14], [4.3, 0.92], [5.2, 0.74], [7.0, 0.68], [8.6, 0.6],
      [9.0, 0.9], [9.8, 1.9], [10.5, 2.7], [10.95, 2.68], [11.0, 1.6], [11.25, 0.6], [11.4, 0.42], [11.4, -0.28], [10.0, -0.44], [8.0, -0.6], [6.0, -0.7], [4.0, -0.72], [2.0, -0.66], [0.5, -0.56], [0.05, -0.42]],
    parts: [[[3.4, -0.3], [5.4, -0.22], [7.2, -0.3], [6.2, -0.42], [4.0, -0.44]], [[9.6, 0.36], [11.3, 0.44], [11.3, 0.3], [9.7, 0.24]]],
    canopy: [[2.6, 0.96], [3.1, 1.14], [3.7, 1.14], [4.3, 0.92], [3.4, 0.72]],
  },
  mig15: {   // MiG-15 ±10,1 m. Badan gemuk, sirip menyapu tinggi dengan penstabil di tengah sirip. Skematis.
    len: 10.1,
    body: [[0, 0.0], [0.05, 0.5], [0.6, 0.72], [1.6, 0.8], [2.3, 0.86], [2.55, 1.08], [3.0, 1.2], [3.6, 1.16], [4.0, 0.96], [5.5, 0.82], [7.0, 0.72],
      [7.4, 1.05], [8.3, 2.1], [9.1, 2.85], [9.6, 2.86], [9.7, 1.9], [9.9, 0.7], [10.1, 0.42], [10.1, -0.36], [9.0, -0.6], [7.0, -0.78], [5.0, -0.86], [3.0, -0.84], [1.4, -0.72], [0.5, -0.6], [0.05, -0.5]],
    parts: [[[3.2, -0.34], [5.0, -0.28], [6.8, -0.36], [5.8, -0.5], [3.8, -0.5]], [[8.6, 2.0], [9.95, 2.06], [9.95, 1.94], [8.7, 1.88]]],
    canopy: [[2.55, 1.08], [3.0, 1.2], [3.6, 1.16], [4.0, 0.96], [3.2, 0.86]],
  },
};

/** siluet pesawat. (x,y) = ujung hidung di layar, k = px/m, rot (derajat, + = hidung turun), flip = hidung ke kiri */
export const Plane: React.FC<{ g: string; x: number; y: number; k: number; rot?: number; col?: string; rim?: number; flip?: boolean; t?: number; gear?: number; op?: number; filter?: string }> =
  ({ g, x, y, k, rot = 0, col = NIGHT, rim = 0.18, flip = false, t = 0, gear = 0, op = 1, filter }) => {
    const s = G[g], fx = flip ? -1 : 1;
    const m = (pts: P[]) => pts.map(([a, z]) => [x - fx * a * k, y - z * k] as P);
    return (
      <g data-g={g} transform={`rotate(${F(rot * fx)} ${F(x)} ${F(y)})`} opacity={op} filter={filter}>
        {gear > 0 && g === "me262" && <g stroke={col} strokeWidth={Math.max(1.2, 0.12 * k)} strokeLinecap="round">
          {[[0.8, -0.42, 0.62, -0.42 - 1.08 * gear], [4.4, -0.62, 4.45, -0.62 - 1.1 * gear]].map(([a, b, c, d], i) => { const p = m([[a, b], [c, d]]); return <g key={i}><line x1={F(p[0][0])} y1={F(p[0][1])} x2={F(p[1][0])} y2={F(p[1][1])} /><circle cx={F(p[1][0])} cy={F(p[1][1])} r={F((i ? 0.42 : 0.3) * k * gear)} fill={col} /></g>; })}
        </g>}
        {g === "me262" && <path d={smooth(m(s.parts[1]).map(([a, b]) => [a + fx * 0.0, b + 0.06 * k] as P))} fill={col} opacity={0.85} />}
        <path d={smooth(m(s.body))} fill={col} />
        {s.parts.map((p, i) => <path key={i} d={p.length > 4 ? smooth(m(p)) : poly(m(p))} fill={col} />)}
        {s.canopy && <path d={smooth(m(s.canopy))} fill="#6f7d86" opacity={0.35} />}
        {s.prop && <ellipse cx={F(x - fx * s.prop[0] * k)} cy={F(y - s.prop[1] * k)} rx={F(Math.max(0.8, 0.2 * k))} ry={F(s.prop[2] * k)} fill={col} opacity={F(0.14 + 0.05 * Math.sin(t * 90))} />}
        {rim > 0 && <path d={smooth(m(s.body))} fill="none" stroke="#d6dde2" strokeWidth={0.9} opacity={rim} />}
      </g>
    );
  };

// ---------- langit & awan (mode B)
export function clouds(seed: number, n: number, y0: number, spread: number, rmin: number, rmax: number) {
  const r = rng(seed); return Array.from({ length: n }, (_, i) => ({ x: i * (3600 / n) + r() * 90, y: y0 + r() * spread, r: rmin + r() * (rmax - rmin), c: r() }));
}
export const CloudLayer: React.FC<{ cs: ReturnType<typeof clouds>; off: number; op?: number; light?: string; dark?: string; blur?: string }> = ({ cs, off, op = 0.45, light = "#d9dde0", dark = "#b9c0c6", blur = "url(#blur10)" }) => (
  <g filter={blur}>{cs.map((c, i) => { const x = ((c.x - off) % 3700 + 3700) % 3700 - 200; return x > -300 && x < W + 300 ? <ellipse key={i} cx={F(x)} cy={F(c.y)} rx={F(c.r * 1.4)} ry={F(c.r * 0.6)} fill={c.c > 0.5 ? light : dark} opacity={op} /> : null; })}</g>
);
export const Sky: React.FC<{ id?: string; sun?: boolean }> = ({ id = "sky", sun = true }) => (
  <g><rect x={-20} y={-20} width={W + 40} height={H + 40} fill={`url(#${id})`} />{sun && <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#sun)" />}</g>
);
/** judul kecil sudut kiri atas untuk mode B (tanggal/tempat) */
export const Caption: React.FC<{ s: string; t: number; t0: number; y?: number; size?: number }> = ({ s, t, t0, y = 56, size = 15 }) =>
  <Typed x={40} y={y} s={s} t={t} t0={t0} size={size} c="#ece6d8" o={0.85} cps={40} ls={1.5} />;
export const Dramat: React.FC<{ s: string; o: number }> = ({ s, o }) => o > 0 ? <text x={W - 40} y={56} textAnchor="end" fill="#e8e3d6" opacity={F(0.7 * o)} fontFamily={MONO} fontSize={13} letterSpacing={1.5}>{s}</text> : null;
