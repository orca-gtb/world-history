// Villers-Bocage short · kit vertikal 1080×1920 (8 Des 2026). 2D murni, brief Dio. LAB SAJA.
// Waktu ABSOLUT (detik dalam short 2:30). Kata VO → T("vo_07","first") dari timeline.json (timestamp Scribe).
import React from "react";
import TL from "../../../../longform/villers-bocage/timeline.json";
export { c01, seg, eio, ein, eout, sm, lerp, nz, F, rng, smooth, poly } from "../m262/kit";
import { c01, seg, eout, F, nz } from "../m262/kit";

export const W = 1080, H = 1920, FPS = 30;
export const MONO = "'DejaVu Sans Mono', monospace", SANS = "'Inter', 'DejaVu Sans', sans-serif", SERIF = "'DejaVu Serif', serif";
export const INK = "#f1ece0", DIM = "#cfc7b3", RED = "#d2553f", AMBER = "#f0b545", PAPER = "#3a372f", PAPER2 = "#2a2822";

// ---------- timeline
type Clip = { name: string; at: number; dur: number; w?: [string, number, number][]; text?: string };
export const CLIPS = (TL as any).clips as Clip[];
export const TOTAL = (TL as any).total as number;
export const clip = (n: string) => { const c = CLIPS.find((x) => x.name === n); if (!c) throw new Error("klip " + n); return c; };
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9\-]/g, "");
function find(n: string, word: string, nth: number) {
  const c = clip(n), w = c.w!, ks = word.split(/\s+/).map(clean); let hit = 0;
  for (let i = 0; i + ks.length <= w.length; i++) if (ks.every((k, j) => clean(w[i + j][0]).startsWith(k))) { hit++; if (hit === nth) return { c, i, j: i + ks.length - 1 }; }
  throw new Error(`kata "${word}"#${nth} tidak ada di ${n}`);
}
/** awal kata (absolut) */
export const T = (n: string, word: string, nth = 1) => { const { c, i } = find(n, word, nth); return c.at + c.w![i][1]; };
/** akhir kata (absolut) */
export const TE = (n: string, word: string, nth = 1) => { const { c, j } = find(n, word, nth); return c.at + c.w![j][2]; };
export const START = (n: string) => clip(n).at;
export const END = (n: string) => clip(n).at + clip(n).dur;

// ---------- gerak
/** pegas teredam: respons impuls (0 di t<0), osilasi ±1,5 siklus. */
export const spring = (dt: number, f = 2.2, z = 4.0) => dt < 0 ? 0 : Math.exp(-z * dt) * Math.sin(2 * Math.PI * f * dt);
/** guncangan kamera meluruh dari daftar waktu tumbukan [t, amp] */
/** spline Catmull-Rom TERBUKA (tanpa segmen kembali ke awal) */
export const ospline = (pts: [number, number][]) => { const n = pts.length, g = (i: number) => pts[Math.max(0, Math.min(n - 1, i))]; let d = `M${F(pts[0][0])},${F(pts[0][1])}`; for (let i = 0; i < n - 1; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${F(p1[0] + (p2[0] - p0[0]) / 6)},${F(p1[1] + (p2[1] - p0[1]) / 6)} ${F(p2[0] - (p3[0] - p1[0]) / 6)},${F(p2[1] - (p3[1] - p1[1]) / 6)} ${F(p2[0])},${F(p2[1])}`; } return d; };
export function shake(t: number, hits: [number, number][], seed = 1) {
  let x = 0, y = 0, r = 0;
  for (const [h, a] of hits) {
    const d = t - h; if (d < 0 || d > 1.6) continue;
    const e = a * Math.exp(-3.2 * d);
    x += e * nz(t * 1.7, seed + h); y += e * nz(t * 1.9, seed + h + 3.3); r += e * 0.0007 * nz(t * 1.3, seed + h + 7);
  }
  return { x, y, r };
}
/** recoil laras: mundur cepat (2 frame) lalu kembali pelan dengan ease-out (± 0,6 dtk) */
export const recoil = (t: number, t0: number, amt = 1) => { const d = t - t0; if (d < 0) return 0; if (d < 2 / FPS) return amt * d / (2 / FPS); return amt * (1 - eout(c01((d - 2 / FPS) / 0.6))); };
/** kilat moncong: hanya 2 frame */
export const flashOn = (t: number, t0: number) => t >= t0 && t < t0 + 2 / FPS;

// ---------- defs vertikal
export const Defs: React.FC<{ t: number }> = ({ t }) => (
  <defs>
    <pattern id="gridS" width={24} height={24} patternUnits="userSpaceOnUse"><path d="M24 0 L0 0 0 24" fill="none" stroke={INK} strokeWidth={0.5} opacity={0.1} /></pattern>
    <pattern id="gridL" width={120} height={120} patternUnits="userSpaceOnUse"><path d="M120 0 L0 0 0 120" fill="none" stroke={INK} strokeWidth={0.8} opacity={0.18} /></pattern>
    <pattern id="zim" width={7} height={14} patternUnits="userSpaceOnUse"><path d="M1 1 L1 12 M4.5 3 L4.5 14" stroke="#000" strokeWidth={1.1} opacity={0.16} /></pattern>
    <radialGradient id="stain" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#15130f" stopOpacity={0.55} /><stop offset="1" stopColor="#15130f" stopOpacity={0} /></radialGradient>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.66} /></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff2c8" stopOpacity={1} /><stop offset="0.3" stopColor="#ffb054" stopOpacity={0.55} /><stop offset="1" stopColor="#ff7a20" stopOpacity={0} /></radialGradient>
    <radialGradient id="fireglow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.55} /><stop offset="1" stopColor="#ff5a10" stopOpacity={0} /></radialGradient>
    <radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#f3d9a4" stopOpacity={0.5} /><stop offset="0.55" stopColor="#c99a5a" stopOpacity={0.1} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={PAPER} /><stop offset="1" stopColor={PAPER2} /></linearGradient>
    <linearGradient id="news" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfc4a6" /><stop offset="1" stopColor="#a89c7d" /></linearGradient>
    <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d5a63" /><stop offset="0.55" stopColor="#97a0a0" /><stop offset="1" stopColor="#cfcbbd" /></linearGradient>
    <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2d30" /><stop offset="0.5" stopColor="#5f5a52" /><stop offset="1" stopColor="#9c8a72" /></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f6a5e" /><stop offset="1" stopColor="#4c483f" /></linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.2} /><stop offset="0.4" stopColor="#fff" stopOpacity={0} /><stop offset="0.75" stopColor="#000" stopOpacity={0.05} /><stop offset="1" stopColor="#000" stopOpacity={0.38} /></linearGradient>
    <linearGradient id="barrel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="0.35" stopColor="#fff" stopOpacity={0.05} /><stop offset="1" stopColor="#000" stopOpacity={0.4} /></linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d68a" /><stop offset="0.45" stopColor="#c8953f" /><stop offset="1" stopColor="#6e4c1c" /></linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={Math.floor(t * 30) % 9} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.085 0" /></filter>
    <filter id="silh"><feColorMatrix values="0.07 0 0 0 0.02  0 0.07 0 0 0.018  0 0 0.07 0 0.015  0 0 0 1 0" /></filter>
    <filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2} /></filter>
    <filter id="b4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={4} /></filter>
    <filter id="b8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={8} /></filter>
    <filter id="b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16} /></filter>
    <filter id="b30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={30} /></filter>
    <filter id="mblur" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="14 0" /></filter>
    <filter id="inkEdge"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={3} seed={5} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={70} /></filter>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={9} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={6} /></filter>
    <filter id="leaf" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={3} seed={2} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={26} /></filter>
    <filter id="smokeTex" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={Math.floor(t * 6) % 7 + 1} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={60} result="d" /><feGaussianBlur in="d" stdDeviation={6} /></filter>
    <filter id="paperTex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={4} seed={11} /><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0.22 0" /></filter>
  </defs>
);

/** kertas arsip vertikal (mode A) */
export const Paper: React.FC<{ grid?: number }> = ({ grid = 1 }) => (
  <g>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#paper)" />
    {[[180, 300, 320], [900, 1250, 380], [560, 1750, 300], [820, 520, 220]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.75} fill="url(#stain)" />)}
    <rect x={-40} y={-40} width={W + 80} height={H + 80} filter="url(#paperTex)" />
    {[640, 1280].map((y, i) => <g key={i}><line x1={-40} y1={y} x2={W + 40} y2={y} stroke="#000" strokeWidth={2.4} opacity={0.2} /><line x1={-40} y1={y + 2} x2={W + 40} y2={y + 2} stroke={INK} strokeWidth={0.9} opacity={0.07} /></g>)}
    <line x1={540} y1={-40} x2={540} y2={H + 40} stroke="#000" strokeWidth={2} opacity={0.14} />
    {grid > 0 && <g opacity={grid}><rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#gridS)" /><rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#gridL)" /></g>}
  </g>
);
export const Finish: React.FC<{ black?: number }> = ({ black = 0 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} filter="url(#grain)" />
    <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
    {black > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={F(c01(black))} />}
  </g>
);

/** teks diketik + kursor */
export const Typed: React.FC<{ x: number; y: number; s: string; t: number; t0: number; cps?: number; size?: number; c?: string; o?: number; bold?: boolean; anchor?: "start" | "middle" | "end"; ls?: number; font?: string }> =
  ({ x, y, s, t, t0, cps = 30, size = 30, c = INK, o = 1, bold, anchor = "start", ls = 1, font = MONO }) => {
    if (t < t0 || o <= 0) return null;
    const n = Math.floor(c01((t - t0) * cps / s.length) * s.length);
    const cur = (n < s.length || Math.floor(t * 2.2) % 2 === 0) && t - t0 < s.length / cps + 0.9;
    return <text x={F(x)} y={F(y)} fill={c} opacity={F(o)} fontFamily={font} fontSize={size} fontWeight={bold ? 700 : 400} letterSpacing={ls} textAnchor={anchor}>{s.slice(0, n)}{cur ? "▌" : ""}</text>;
  };

/** kartu identitas ketik (Cranley/Wittmann): teks polos, tanpa lambang */
export const IdCard: React.FC<{ t: number; t0: number; t1: number; y: number; lines: string[]; tag: string; tagCol?: string }> = ({ t, t0, t1, y, lines, tag, tagCol = INK }) => {
  if (t < t0 - 0.1 || t > t1 + 0.4) return null;
  const k = eout(seg(t, t0, t0 + 0.45)), o = 1 - seg(t, t1, t1 + 0.35);
  const h = 70 + lines.length * 50;
  return (
    <g opacity={F(o)} transform={`translate(${F(70 - 40 * (1 - k))} ${F(y)}) rotate(${F(-1.2 * (1 - k))})`}>
      <rect x={6} y={8} width={940} height={h} fill="#000" opacity={0.35} filter="url(#b8)" />
      <rect width={940} height={h} fill="#d9cfb4" />
      <rect width={940} height={h} filter="url(#paperTex)" />
      <rect x={0} y={0} width={14} height={h} fill={tagCol} opacity={0.85} />
      <text x={40} y={52} fontFamily={MONO} fontSize={28} fill="#5a5142" letterSpacing={3}>{tag}</text>
      {lines.map((s, i) => <Typed key={i} x={40} y={108 + i * 50} s={s} t={t} t0={t0 + 0.25 + i * 0.45} size={i === 0 ? 38 : 30} bold={i === 0} c="#1d1a14" cps={42} />)}
    </g>
  );
};

/** label kecil (keterangan/sumber/DRAMATISATION) di atas */
export const Tag: React.FC<{ s: string; o?: number; y?: number; x?: number; anchor?: "start" | "middle" | "end"; size?: number }> = ({ s, o = 1, y = 150, x = 60, anchor = "start", size = 26 }) =>
  o > 0 ? <text x={x} y={y} textAnchor={anchor} fill="#ece6d8" opacity={F(0.8 * o)} fontFamily={MONO} fontSize={size} letterSpacing={2}>{s}</text> : null;

/** teks hook besar di zona atas (aman dari UI Shorts) */
export const Hook: React.FC<{ s: string; t: number; t0: number; t1: number; y?: number; size?: number; col?: string }> = ({ s, t, t0, t1, y = 330, size = 104, col = INK }) => {
  if (t < t0 || t > t1) return null;
  const k = eout(seg(t, t0, t0 + 0.22)), o = 1 - seg(t, t1 - 0.15, t1);
  return <text x={W / 2} y={F(y + 24 * (1 - k))} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={col} opacity={F(o * k)} letterSpacing={2} stroke="#000" strokeWidth={6} paintOrder="stroke">{s}</text>;
};

// ---------- caption VO (burn-in, kata aktif kuning). Zona y≈1380 (di atas UI Shorts bawah).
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
      if (/[.,!?;:]$/.test(w[0]) || cur.length >= 3 || len > 15 || (nx && nx[1] - w[2] > 0.3) || (nx && (len + nx[0].length) > 18)) flush();
    });
    flush();
  }
  for (let i = 0; i < out.length; i++) { const last = out[i].w[out[i].w.length - 1][2], nx = out[i + 1]?.a ?? 1e9; out[i].b = Math.min(nx, last + 0.45); }
  return out;
}
const CH = chunks();
export const Captions: React.FC<{ t: number; y?: number; hide?: boolean }> = ({ t, y = 1400, hide }) => {
  if (hide) return null;
  const c = CH.find((x) => t >= x.a && t < x.b); if (!c) return null;
  const pop = eout(seg(t, c.a, c.a + 0.12));
  const words = c.w.map(([s]) => s.replace(/[,;:]$/, "").toUpperCase());
  return (
    <text x={W / 2} y={F(y + 10 * (1 - pop))} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} letterSpacing={1} stroke="#000" strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" opacity={F(pop)}>
      {words.map((s, i) => { const on = t >= c.w[i][1] - 0.04; return <tspan key={i} fill={on ? (t < c.w[i][2] + 0.1 ? AMBER : INK) : "#b9b3a6"}>{(i ? " " : "") + s}</tspan>; })}
    </text>
  );
};
/** subtitle baris radio / interkom (bukan narator) */
export const Sub: React.FC<{ t: number; a: number; b: number; lines: string[]; who: string; y?: number; size?: number }> = ({ t, a, b, lines, who, y = 1330, size = 60 }) => {
  if (t < a || t > b) return null;
  const o = seg(t, a, a + 0.2) * (1 - seg(t, b - 0.2, b));
  return (
    <g opacity={F(o)}>
      <text x={W / 2} y={y - 70} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={AMBER} letterSpacing={3}>{who}</text>
      {lines.map((s, i) => <text key={i} x={W / 2} y={y + i * size * 1.2} textAnchor="middle" fontFamily={SANS} fontStyle="italic" fontWeight={800} fontSize={size} fill={INK} stroke="#000" strokeWidth={9} paintOrder="stroke">{s}</text>)}
    </g>
  );
};
