// Me 262 film · kit bersama (8 Des 2026). 2D murni (skill living-archive-2d). LAB SAJA.
// Geometri pesawat: x = meter dari hidung ke belakang, z = tinggi (m). Semua siluet DIGAMBAR DARI PROPORSI (bukan dijiplak);
// Me 262 & B-17 dari kode yang sudah ada, P-51D / Tempest V / Mosquito / F-86 / MiG-15 baru (skematis, cek 3-view sebelum close-up).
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
  me262: {
    len: 10.6,
    body: [[0, 0.02], [0.1, 0.22], [0.45, 0.4], [1.0, 0.54], [1.7, 0.66], [2.35, 0.86], [2.85, 1.02], [3.35, 1.02], [3.85, 0.9], [4.35, 0.78], [5.1, 0.66], [6.2, 0.6], [7.4, 0.56], [8.5, 0.56],
      [9.0, 1.05], [9.45, 1.62], [9.95, 2.04], [10.36, 1.98], [10.5, 1.6], [10.6, 0.92], [10.52, 0.36], [10.2, 0.1], [9.0, -0.08], [8.0, -0.24], [7.0, -0.36], [6.0, -0.46], [5.0, -0.54], [4.0, -0.6], [3.2, -0.6], [2.5, -0.58], [1.8, -0.55], [1.1, -0.5], [0.5, -0.4], [0.12, -0.22]],
    parts: [[[3.0, -0.34], [4.2, -0.3], [5.8, -0.3], [7.0, -0.36], [6.0, -0.5], [4.4, -0.5], [3.2, -0.48]],
      [[3.1, -0.5], [3.2, -0.78], [3.7, -1.0], [4.7, -1.1], [5.8, -1.06], [6.7, -0.94], [7.5, -0.78], [6.6, -0.62], [5.4, -0.5], [4.0, -0.46]],
      [[9.4, 0.78], [10.55, 0.84], [10.55, 0.72], [9.5, 0.66]]],
    canopy: [[2.4, 0.86], [2.85, 1.02], [3.35, 1.02], [3.85, 0.9], [4.3, 0.78], [3.3, 0.74], [2.6, 0.78]],
  },
  b17: {
    len: 22.66,
    body: [[0, 0], [0.2, 0.55], [0.8, 0.9], [1.8, 1.15], [3.2, 1.3], [4.6, 1.4], [5.3, 1.55], [5.7, 1.95], [6.4, 2.0], [6.9, 1.6], [8.5, 1.5], [11, 1.4], [13.5, 1.3],
      [15, 1.6], [17, 2.4], [18.8, 3.4], [19.8, 4.2], [20.6, 4.55], [21.4, 4.45], [21.9, 3.6], [22.3, 2.0], [22.45, 0.9], [22.66, 0.55], [22.6, 0.1], [22.2, -0.1],
      [20, -0.2], [17, -0.45], [14, -0.75], [11, -1.0], [8, -1.15], [5, -1.15], [3, -1.05], [1.8, -0.85], [0.8, -0.55], [0.2, -0.25]],
    parts: [[[6.0, -0.25], [7.5, -0.2], [9.5, -0.25], [10.6, -0.35], [9.5, -0.55], [7.5, -0.58], [6.2, -0.45]],
      [[2.9, -0.35], [3.1, -0.75], [4.0, -0.95], [6.0, -0.92], [8.0, -0.7], [7.0, -0.42], [4.5, -0.3]],
      [[19.4, 0.62], [22.4, 0.72], [22.4, 0.52], [19.6, 0.48]]],
    prop: [2.75, -0.62, 1.75],
  },
  p51: {   // P-51D ±9,83 m. Kanopi gelembung, air scoop perut. Skematis.
    len: 9.83,
    body: [[0, 0], [0.12, 0.22], [0.45, 0.4], [1.2, 0.5], [2.2, 0.53], [2.9, 0.6], [3.25, 0.86], [3.65, 1.1], [4.1, 1.17], [4.55, 1.04], [4.95, 0.72], [6.3, 0.56], [8.1, 0.42],
      [8.6, 0.62], [9.05, 1.28], [9.4, 1.74], [9.68, 1.76], [9.83, 1.22], [9.8, 0.42], [9.6, 0.1], [8.5, -0.14], [7.3, -0.28], [6.7, -0.42], [6.35, -0.86], [5.4, -0.96], [4.45, -0.86], [3.85, -0.6],
      [2.4, -0.55], [1.2, -0.5], [0.5, -0.4], [0.12, -0.2]],
    parts: [[[2.2, -0.42], [3.0, -0.34], [4.0, -0.34], [4.6, -0.42], [4.0, -0.54], [2.8, -0.56]], [[8.4, 0.5], [9.75, 0.56], [9.75, 0.44], [8.5, 0.38]]],
    canopy: [[3.25, 0.86], [3.65, 1.1], [4.1, 1.17], [4.55, 1.04], [4.95, 0.72], [4.1, 0.66]],
    prop: [0.1, 0, 1.7],
  },
  tempest: {   // Hawker Tempest V ±10,26 m. Radiator dagu besar (Napier Sabre). Skematis.
    len: 10.26,
    body: [[0, 0], [0.12, 0.28], [0.5, 0.52], [1.4, 0.62], [2.6, 0.66], [3.6, 0.72], [3.95, 0.98], [4.4, 1.2], [4.9, 1.22], [5.35, 1.02], [5.7, 0.78], [7.0, 0.62], [8.6, 0.5],
      [9.0, 0.8], [9.35, 1.5], [9.7, 1.92], [10.05, 1.86], [10.26, 1.2], [10.2, 0.5], [9.9, 0.16], [8.6, -0.1], [7.0, -0.32], [5.4, -0.52], [3.6, -0.62], [2.2, -0.66],
      [1.9, -1.02], [1.2, -1.1], [0.55, -0.92], [0.3, -0.6], [0.1, -0.3]],
    parts: [[[2.9, -0.44], [3.6, -0.36], [4.6, -0.36], [5.3, -0.44], [4.6, -0.56], [3.4, -0.58]], [[8.8, 0.58], [10.2, 0.64], [10.2, 0.5], [8.9, 0.46]]],
    canopy: [[3.95, 0.98], [4.4, 1.2], [4.9, 1.22], [5.35, 1.02], [5.7, 0.78], [4.6, 0.74]],
    prop: [0.08, 0, 1.75],
  },
  mosquito: {   // DH.98 Mosquito PR ±13,57 m. Nasel Merlin di depan sayap. Skematis.
    len: 13.57,
    body: [[0, 0.05], [0.2, 0.42], [0.7, 0.7], [1.6, 0.86], [2.3, 1.0], [2.7, 1.24], [3.4, 1.3], [3.9, 1.12], [4.6, 0.92], [6.5, 0.76], [9.0, 0.56], [11.2, 0.46],
      [11.7, 0.84], [12.3, 1.7], [12.9, 2.28], [13.3, 2.26], [13.57, 1.5], [13.5, 0.6], [13.1, 0.2], [11.5, 0.0], [9.0, -0.2], [6.5, -0.42], [4.5, -0.6], [2.6, -0.66], [1.2, -0.56], [0.4, -0.34]],
    parts: [[[1.2, -0.25], [1.5, -0.55], [2.6, -0.82], [4.6, -0.86], [6.4, -0.66], [6.6, -0.46], [4.0, -0.36], [2.0, -0.26]], [[3.6, -0.3], [5.4, -0.24], [7.0, -0.28], [6.0, -0.44], [4.0, -0.44]],
      [[11.3, 0.62], [13.5, 0.7], [13.5, 0.56], [11.4, 0.5]]],
    canopy: [[2.3, 1.0], [2.7, 1.24], [3.4, 1.3], [3.9, 1.12], [4.3, 0.96], [3.0, 0.9]],
    prop: [1.25, -0.5, 1.85],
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
      <g transform={`rotate(${F(rot * fx)} ${F(x)} ${F(y)})`} opacity={op} filter={filter}>
        {gear > 0 && g === "me262" && <g stroke={col} strokeWidth={Math.max(1.2, 0.12 * k)} strokeLinecap="round">
          {[[1.3, -0.5, 1.3, -0.5 - 1.05 * gear], [4.9, -0.55, 5.1, -0.55 - 1.15 * gear]].map(([a, b, c, d], i) => { const p = m([[a, b], [c, d]]); return <g key={i}><line x1={F(p[0][0])} y1={F(p[0][1])} x2={F(p[1][0])} y2={F(p[1][1])} /><circle cx={F(p[1][0])} cy={F(p[1][1])} r={F((i ? 0.42 : 0.3) * k * gear)} fill={col} /></g>; })}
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
