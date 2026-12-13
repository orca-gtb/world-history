// Goebbels "Total War" short · kit vertikal 1080×1920 (13 Des 2026). Chiaroscuro 2D (brief Dio): arang, abu baja, merah tua pudar.
// Waktu ABSOLUT dari longform/goebbels-remake/timeline.json. Foto Bundesarchiv (CC BY-SA) di-embed sebagai data URI. LAB SAJA.
import React from "react";
import * as fs from "fs";
import TL from "../../../../longform/goebbels-remake/timeline.json";
import ENV from "../../../../longform/goebbels-remake/arc_env.json";
export { c01, seg, eio, ein, eout, sm, lerp, nz, F, rng } from "../m262/kit";
import { c01, seg, eout, F, nz, rng } from "../m262/kit";

export const W = 1080, H = 1920, FPS = 30;
export const MONO = "'DejaVu Sans Mono', monospace", SANS = "'Inter', 'DejaVu Sans', sans-serif", SERIF = "'DejaVu Serif', serif";
export const INK = "#e6e1d6", DIM = "#a9aaa6", STEEL = "#6f7a80", CHAR = "#121212", RED = "#8f2b22", RED2 = "#b3392c", PALE = "#d8b56c";

// ---------- timeline
type Clip = { name: string; at: number; dur: number; w?: [string, number, number][] };
export const CLIPS = (TL as any).clips as Clip[];
export const TOTAL = (TL as any).total as number;
export const clip = (n: string) => { const c = CLIPS.find((x) => x.name === n); if (!c) throw new Error("klip " + n); return c; };
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9\-]/g, "");
function find(n: string, word: string, nth: number) {
  const c = clip(n), w = c.w!, ks = word.split(/\s+/).map(clean); let hit = 0;
  for (let i = 0; i + ks.length <= w.length; i++) if (ks.every((k, j) => clean(w[i + j][0]).startsWith(k))) { hit++; if (hit === nth) return { c, i, j: i + ks.length - 1 }; }
  throw new Error(`kata "${word}"#${nth} tidak ada di ${n}`);
}
export const T = (n: string, word: string, nth = 1) => { const { c, i } = find(n, word, nth); return c.at + c.w![i][1]; };
export const TE = (n: string, word: string, nth = 1) => { const { c, j } = find(n, word, nth); return c.at + c.w![j][2]; };
export const START = (n: string) => clip(n).at;
export const END = (n: string) => clip(n).at + clip(n).dur;
/** energi audio arsip (0..1) pada waktu absolut t */
export const env = (n: "ARC" | "ARC_END", t: number) => { const e = (ENV as any)[n] as number[], i = (t - START(n)) * 30; if (i < 0 || i >= e.length - 1) return 0; const k = Math.floor(i); return e[k] + (e[k + 1] - e[k]) * (i - k); };

// ---------- foto
const _img: Record<string, string> = {};
export const IMG = (n: string) => (_img[n] ??= "data:image/jpeg;base64," + fs.readFileSync(`lab/v4/out/gb/img/${n}.jpg`).toString("base64"));

// ---------- gerak
export const spring = (dt: number, f = 2.2, z = 4.0) => dt < 0 ? 0 : Math.exp(-z * dt) * Math.sin(2 * Math.PI * f * dt);
/** ease-out dengan overshoot kecil (cap mendarat) */
export const eback = (v: number) => { const c = 1.9, k = c01(v) - 1; return 1 + (c + 1) * k * k * k + c * k * k; };
export function shake(t: number, hits: [number, number][], seed = 1) {
  let x = 0, y = 0;
  for (const [h, a] of hits) { const d = t - h; if (d < 0 || d > 1.2) continue; const e = a * Math.exp(-4.5 * d); x += e * nz(t * 1.7, seed + h); y += e * nz(t * 1.9, seed + h + 3.3); }
  return { x, y };
}

// ---------- defs
export const Defs: React.FC<{ t: number }> = ({ t }) => (
  <defs>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%"><stop offset="0.42" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.8} /></radialGradient>
    <radialGradient id="lampG" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff4d8" stopOpacity={1} /><stop offset="0.25" stopColor="#f1d9a2" stopOpacity={0.5} /><stop offset="1" stopColor="#f1d9a2" stopOpacity={0} /></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e2bb" stopOpacity={0.42} /><stop offset="0.7" stopColor="#f3e2bb" stopOpacity={0.08} /><stop offset="1" stopColor="#f3e2bb" stopOpacity={0} /></linearGradient>
    <linearGradient id="hallSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070707" /><stop offset="0.6" stopColor="#1b1a19" /><stop offset="1" stopColor="#2a2524" /></linearGradient>
    <linearGradient id="redfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b1612" stopOpacity={0} /><stop offset="1" stopColor="#3b1612" stopOpacity={0.55} /></linearGradient>
    <linearGradient id="paperG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d6cdb7" /><stop offset="1" stopColor="#b3a88e" /></linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 11} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.11 0" /></filter>
    <filter id="dust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={3} seed={3} result="n" /><feOffset dx={F(-t * 14)} dy={F(-t * 22)} /><feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.88  0 0 0 0 0.75  0 0 0 1.4 -0.55" /></filter>
    <filter id="paperTex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={4} seed={11} /><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0.25 0" /></filter>
    <filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} result="d" /><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={4} result="h" /><feColorMatrix in="h" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="m" /><feComposite in="d" in2="m" operator="in" /></filter>
    <filter id="tone" colorInterpolationFilters="sRGB"><feColorMatrix values="0.36 0.62 0.14 0 -0.04  0.33 0.6 0.12 0 -0.05  0.3 0.55 0.12 0 -0.06  0 0 0 1 0" /></filter>
    <filter id="b3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={3} /></filter>
    <filter id="b8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={8} /></filter>
    <filter id="b20" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={20} /></filter>
    <filter id="b40" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={40} /></filter>
  </defs>
);

/** finishing 16mm: flicker, goresan vertikal, debu, grain, vignette */
export const Finish: React.FC<{ t: number; black?: number }> = ({ t, black = 0 }) => {
  const fr = Math.floor(t * 30), r = rng(fr * 7 + 3), flick = 0.045 + 0.03 * (0.5 + 0.5 * nz(t * 0.9, 2));
  const scr = r() < 0.18 ? [[r() * W, 0.25 + r() * 0.3]] : [];
  const specks = Array.from({ length: r() < 0.5 ? 2 : 0 }, () => [r() * W, r() * H, 1.5 + r() * 3.5]);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#000" opacity={F(flick)} />
      {scr.map(([x, o], i) => <line key={i} x1={F(x)} x2={F(x + 4)} y1={0} y2={H} stroke="#e8e2d2" strokeWidth={1.4} opacity={F(o * 0.5)} />)}
      {specks.map(([x, y, s], i) => <circle key={i} cx={F(x)} cy={F(y)} r={F(s)} fill={i ? "#000" : "#ddd6c4"} opacity={0.55} />)}
      <rect x={0} y={0} width={W} height={H} filter="url(#grain)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
      {black > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={F(c01(black))} />}
    </g>
  );
};

/** sorot lampu panggung menembus debu */
export const Beams: React.FC<{ t: number; xs: number[]; o?: number; top?: number; spread?: number; len?: number }> = ({ t, xs, o = 1, top = -40, spread = 260, len = 2100 }) => (
  <g opacity={F(o)} style={{ mixBlendMode: "screen" }}>
    {xs.map((x, i) => { const sw = 18 * Math.sin(t * 0.25 + i * 1.7); return <path key={i} d={`M${x - 24},${top} L${x + 24},${top} L${F(x + spread / 2 + sw)},${top + len} L${F(x - spread / 2 + sw)},${top + len} Z`} fill="url(#beam)" filter="url(#b8)" />; })}
    <rect x={0} y={0} width={W} height={H} filter="url(#dust)" opacity={0.16} />
  </g>
);

/** teks diketik + kursor */
export const Typed: React.FC<{ x: number; y: number; s: string; t: number; t0: number; cps?: number; size?: number; c?: string; o?: number; bold?: boolean; anchor?: "start" | "middle" | "end"; ls?: number; font?: string; cursor?: boolean }> =
  ({ x, y, s, t, t0, cps = 26, size = 30, c = INK, o = 1, bold, anchor = "start", ls = 1, font = MONO, cursor = true }) => {
    if (t < t0 || o <= 0) return null;
    const n = Math.floor(c01((t - t0) * cps / s.length) * s.length);
    const cur = cursor && (n < s.length || Math.floor(t * 2.2) % 2 === 0) && t - t0 < s.length / cps + 0.9;
    return <text x={F(x)} y={F(y)} fill={c} opacity={F(o)} fontFamily={font} fontSize={size} fontWeight={bold ? 700 : 400} letterSpacing={ls} textAnchor={anchor}>{s.slice(0, n)}{cur ? "▌" : ""}</text>;
  };

/** cap arsip kinetik: jatuh dari skala 1,7 → 1 (6 frame, overshoot), tinta bertekstur */
export const Stamp: React.FC<{ t: number; t0: number; x: number; y: number; s: string; size?: number; rot?: number; col?: string; box?: boolean; o?: number; sub?: string }> =
  ({ t, t0, x, y, s, size = 96, rot = -6, col = RED2, box = true, o = 1, sub }) => {
    if (t < t0) return null;
    const k = c01((t - t0) / 0.2), sc = 1.7 - 0.7 * eback(k), op = c01((t - t0) / 0.05) * o;
    const wdt = s.length * size * 0.64 + 60, hgt = size * 1.25 + (sub ? size * 0.45 : 0);
    return (
      <g transform={`translate(${F(x)} ${F(y)}) rotate(${rot}) scale(${F(sc)})`} opacity={F(op)}>
        <g filter="url(#ink)">
          {box && <rect x={-wdt / 2} y={-hgt / 2} width={wdt} height={hgt} fill="none" stroke={col} strokeWidth={size * 0.08} rx={8} />}
          <text x={0} y={sub ? -size * 0.05 : size * 0.35} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={col} letterSpacing={size * 0.06}>{s}</text>
          {sub && <text x={0} y={size * 0.55} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={size * 0.3} fill={col} letterSpacing={4}>{sub}</text>}
        </g>
      </g>
    );
  };

/** label kecil arsip */
export const Tag: React.FC<{ s: string; o?: number; y?: number; x?: number; anchor?: "start" | "middle" | "end"; size?: number; col?: string }> = ({ s, o = 1, y = 160, x = 60, anchor = "start", size = 26, col = "#d9d4c8" }) =>
  o > 0 ? <text x={x} y={y} textAnchor={anchor} fill={col} opacity={F(0.85 * o)} fontFamily={MONO} fontSize={size} letterSpacing={3}>{s}</text> : null;

/** teks hook besar zona atas */
export const Hook: React.FC<{ s: string; t: number; t0: number; t1: number; y?: number; size?: number; col?: string }> = ({ s, t, t0, t1, y = 330, size = 96, col = INK }) => {
  if (t < t0 || t > t1) return null;
  const k = eout(seg(t, t0, t0 + 0.22)), o = 1 - seg(t, t1 - 0.15, t1);
  return <text x={W / 2} y={F(y + 24 * (1 - k))} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={col} opacity={F(o * k)} letterSpacing={2} stroke="#000" strokeWidth={6} paintOrder="stroke">{s}</text>;
};

/** foto arsip ber-grade (sudah grayscale-warm dari ffmpeg) */
export const Photo: React.FC<{ n: string; x: number; y: number; w: number; h: number; o?: number }> = ({ n, x, y, w, h, o = 1 }) =>
  <image href={IMG(n)} x={F(x)} y={F(y)} width={F(w)} height={F(h)} opacity={F(o)} preserveAspectRatio="none" />;

// ---------- caption VO (burn-in, kata aktif pucat-emas)
type Chunk = { a: number; b: number; w: [string, number, number][] };
function chunks(): Chunk[] {
  const out: Chunk[] = [];
  for (const c of CLIPS) {
    if (!c.w) continue;
    let cur: [string, number, number][] = [];
    const flush = () => { if (cur.length) out.push({ a: c.at + cur[0][1], b: 0, w: cur.map(([s, a, b]) => [s, c.at + a, c.at + b]) }); cur = []; };
    c.w.forEach((w, i) => {
      cur.push(w);
      const len = cur.map((x) => x[0]).join(" ").length, nx = c.w![i + 1];
      if (/[.,!?;:"]$/.test(w[0]) || cur.length >= 3 || len > 15 || (nx && nx[1] - w[2] > 0.3) || (nx && (len + nx[0].length) > 18)) flush();
    });
    flush();
  }
  for (let i = 0; i < out.length; i++) { const last = out[i].w[out[i].w.length - 1][2], nx = out[i + 1]?.a ?? 1e9; out[i].b = Math.min(nx, last + 0.45); }
  return out;
}
const CH = chunks();
export const Captions: React.FC<{ t: number; y?: number; hide?: boolean }> = ({ t, y = 1420, hide }) => {
  if (hide) return null;
  const c = CH.find((x) => t >= x.a && t < x.b); if (!c) return null;
  const pop = eout(seg(t, c.a, c.a + 0.12));
  const words = c.w.map(([s]) => s.replace(/[,;:]$/, "").replace(/"/g, "").toUpperCase());
  return (
    <text x={W / 2} y={F(y + 10 * (1 - pop))} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={76} letterSpacing={1} stroke="#000" strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" opacity={F(pop)}>
      {words.map((s, i) => { const on = t >= c.w[i][1] - 0.04; return <tspan key={i} fill={on ? (t < c.w[i][2] + 0.1 ? PALE : INK) : "#a9a49a"}>{(i ? " " : "") + s}</tspan>; })}
    </text>
  );
};
/** subtitle arsip (bukan narator) */
export const Sub: React.FC<{ t: number; a: number; b: number; lines: string[]; who: string; y?: number; size?: number; col?: string }> = ({ t, a, b, lines, who, y = 1420, size = 64, col = INK }) => {
  if (t < a || t > b) return null;
  const o = seg(t, a, a + 0.15) * (1 - seg(t, b - 0.2, b));
  return (
    <g opacity={F(o)}>
      <text x={W / 2} y={y - 80} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={PALE} letterSpacing={3}>{who}</text>
      {lines.map((s, i) => <text key={i} x={W / 2} y={y + i * size * 1.2} textAnchor="middle" fontFamily={SANS} fontStyle="italic" fontWeight={800} fontSize={size} fill={col} stroke="#000" strokeWidth={9} paintOrder="stroke">{s}</text>)}
    </g>
  );
};
