// POC 10 dtk "Ghost Blueprint Assemble" Me 262 A-1a (skill living-archive-2d). 2D murni, profil samping ortografis.
// Render: BSC=poc_me262 node lab/v4/scenes/bagsc.mjs --still 1.5,5,9 | --demo --encode
// Geometri profil = ME262 di src/aces/Profiles.tsx (digambar dari proporsi, panjang 10,6 m). Skematik, bukan gambar teknik asli.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

type P = [number, number];
const W = 1280, H = 720;
export const SCENE = { dur: 10, fps: 30 };

// ---------- geometri (salinan identik dari src/aces/Profiles.tsx, x = meter dari hidung ke belakang, z = tinggi)
const ME262: P[] = [
  [0, 0.02], [0.1, 0.22], [0.45, 0.4], [1.0, 0.54], [1.7, 0.66],
  [2.35, 0.86], [2.85, 1.02], [3.35, 1.02], [3.85, 0.9], [4.35, 0.78], [5.1, 0.66], [6.2, 0.6], [7.4, 0.56], [8.5, 0.56],
  [9.0, 1.05], [9.45, 1.62], [9.95, 2.04], [10.36, 1.98], [10.5, 1.6], [10.6, 0.92], [10.52, 0.36], [10.2, 0.1],
  [9.0, -0.08], [8.0, -0.24], [7.0, -0.36], [6.0, -0.46], [5.0, -0.54], [4.0, -0.6], [3.2, -0.6], [2.5, -0.58], [1.8, -0.55], [1.1, -0.5], [0.5, -0.4], [0.12, -0.22],
];
const CANOPY: P[] = [[2.4, 0.86], [2.85, 1.02], [3.35, 1.02], [3.85, 0.9], [4.3, 0.78]];
const WING: P[] = [[3.0, -0.34], [4.2, -0.3], [5.8, -0.3], [7.0, -0.36], [6.0, -0.5], [4.4, -0.5], [3.2, -0.48]];
const NACELLE: P[] = [[3.1, -0.5], [3.2, -0.78], [3.7, -1.0], [4.7, -1.1], [5.8, -1.06], [6.7, -0.94], [7.5, -0.78], [6.6, -0.62], [5.4, -0.5], [4.0, -0.46]];
const TAILPLANE: P[] = [[9.4, 0.78], [10.55, 0.84], [10.55, 0.72], [9.5, 0.66]];

const S = 80; // px per meter (skala tetap)
const NOSE_X = 640 + (10.6 * S) / 2, AXIS_Y = 392;
const mk = (ox: number, oy: number) => ([x, z]: P): P => [ox + NOSE_X - x * S, oy + AXIS_Y - z * S];

const smooth = (pts: P[]) => {
  const n = pts.length, g = (i: number) => pts[(i + n) % n];
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + " Z";
};
const poly = (pts: P[], close = true) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + (close ? " Z" : "");

// ---------- waktu & kurva (TIDAK ada gerak linier untuk ruang)
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const eio = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2); // cubic in-out
const ein = (v: number) => v * v * v;
const eout = (v: number) => 1 - Math.pow(1 - v, 3);
// derau halus deterministik (jumlah sinus) untuk getar kamera
const nz = (t: number, s: number) => Math.sin(t * 37.1 + s) * 0.5 + Math.sin(t * 61.7 + s * 2.3) * 0.3 + Math.sin(t * 13.3 + s * 4.1) * 0.2;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// warna (perkiraan layar, bukan chip warna resmi)
const PAPER = "#3a372f", PAPER2 = "#2c2a24", INK = "#f1ece0", INK_DIM = "#cfc7b3";
const RLM76 = "#b4c0bd", RLM81 = "#5d5440", RLM82 = "#4b5a39";

// bercak kamuflase: titik tetap (seed tetap), dalam koordinat meter
seed = 11;
const BLOTCH = Array.from({ length: 22 }, () => ({ x: 0.6 + rnd() * 9.6, z: 0.2 + rnd() * 0.8, rx: 0.35 + rnd() * 0.55, rz: 0.14 + rnd() * 0.16, c: rnd() < 0.55 ? RLM81 : RLM82 }));
const MOTTLE = Array.from({ length: 42 }, () => ({ x: 0.8 + rnd() * 9.2, z: -0.55 + rnd() * 0.85, r: 0.05 + rnd() * 0.09, c: rnd() < 0.5 ? RLM81 : RLM82, o: 0.35 + rnd() * 0.4 }));
const NAC_MOTTLE = Array.from({ length: 16 }, () => ({ x: 3.6 + rnd() * 3.2, z: -0.65 - rnd() * 0.3, r: 0.05 + rnd() * 0.07, c: rnd() < 0.5 ? RLM81 : RLM82, o: 0.3 + rnd() * 0.3 }));
const blob = (cx: number, cz: number, rx: number, rz: number, k: number): P[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, f = 0.65 + 0.55 * Math.abs(Math.sin(k * 7.3 + i * 2.1)); return [cx + Math.cos(a) * rx * f, cz + Math.sin(a) * rz * f] as P; });
const RIVETS = Array.from({ length: 60 }, (_, i) => ({ x: 0.9 + (i % 30) * 0.3, z: i < 30 ? 0.28 : -0.22 }));
const SPEED = Array.from({ length: 26 }, () => ({ y: 70 + rnd() * 580, len: 120 + rnd() * 380, ph: rnd(), w: 0.6 + rnd() * 1.4 }));

// garis yang "digambar" (pathLength=1)
const Draw: React.FC<{ d: string; p: number; w?: number; c?: string; o?: number }> = ({ d, p, w = 1.6, c = INK, o = 1 }) =>
  p <= 0 ? null : <path d={d} fill="none" stroke={c} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinejoin="round" strokeLinecap="round" />;

// teks diketik (bukan dicap): huruf muncul satu-satu, kursor berkedip di ujung baris aktif
const Typed: React.FC<{ x: number; y: number; s: string; t: number; t0: number; cps?: number; size?: number; c?: string; o?: number; bold?: boolean }> = ({ x, y, s, t, t0, cps = 34, size = 19, c = INK, o = 1, bold }) => {
  const n = Math.floor(c01((t - t0) * cps / s.length) * s.length);
  if (t < t0) return null;
  const cur = n < s.length || Math.floor(t * 2.2) % 2 === 0;
  return <text x={x} y={y} fill={c} opacity={o} fontFamily="'DejaVu Sans Mono', monospace" fontSize={size} fontWeight={bold ? 700 : 400} letterSpacing={0.5}>{s.slice(0, n)}{cur && n < s.length + 1 && t - t0 < s.length / cps + 0.9 ? "▌" : ""}</text>;
};

export function frameSVG(t: number) {
  // ---------- fase
  const pDraw = seg(t, 0.25, 3.0);          // garis teknik
  const pFill = seg(t, 4.0, 5.5);           // warna dasar menyapu dari hidung ke ekor
  const pCamo = seg(t, 5.0, 6.3);           // bercak 81/82
  const pDet = seg(t, 6.0, 7.0);            // panel, rivet, Balkenkreuz, laras
  const pRun = seg(t, 7.6, 8.4);            // mesin hidup (glow & shimmer)
  const pBg = seg(t, 8.0, 10.0);            // latar tersapu
  const pOut = seg(t, 9.25, 10.0);          // pesawat melesat keluar
  const uiFade = 1 - eout(seg(t, 7.8, 8.4));

  // geser latar: percepatan berbobot (integral kecepatan ease-in) → kecepatan naik halus, tanpa lompatan
  const bgOff = 2600 * ein(pBg);
  // pesawat: dorongan maju kecil (8,0–9,25) lalu melesat (ease-in)
  const surge = 110 * eio(seg(t, 8.0, 9.25));
  const px = surge + 1250 * ein(pOut);
  const pitch = -1.6 * eio(seg(t, 8.2, 9.4)); // pitch 2D di bidang layar saja (hidung sedikit naik)
  // getar mikro: hanya saat breakout, naik lalu reda
  const shA = 2.4 * Math.sin(Math.PI * seg(t, 7.9, 10.0));
  const shx = nz(t, 1) * shA, shy = nz(t, 7) * shA * 0.7;

  const v = mk(px, 0);
  const body = smooth(ME262.map(v));
  const nose: P = v([0, 0]);
  const tailX = v([10.6, 0])[0];
  const wipeX = nose[0] - (nose[0] - tailX + 20) * eio(pFill);       // sapuan warna dasar
  const wipeC = nose[0] - (nose[0] - tailX + 20) * eio(pCamo);
  const lineO = 1 - 0.75 * eout(seg(t, 4.6, 6.6));                    // garis putih meredup setelah berwarna

  // konstruksi: sumbu, stasiun
  const stations = [0, 2, 4, 6, 8, 10].map((x) => v([x, 0])[0]);
  const dimY = AXIS_Y + 1.85 * S;
  const exh: P = v([7.55, -0.8]);
  const flick = 0.55 + 0.45 * (Math.sin(t * 113) * 0.5 + Math.sin(t * 71 + 1) * 0.5);

  const svg = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <pattern id="gridS" width={20} height={20} patternUnits="userSpaceOnUse" patternTransform={`translate(${-bgOff % 100} 0)`}>
          <path d="M20 0 L0 0 0 20" fill="none" stroke={INK} strokeWidth={0.4} opacity={0.12} />
        </pattern>
        <pattern id="gridL" width={100} height={100} patternUnits="userSpaceOnUse" patternTransform={`translate(${-bgOff % 100} 0)`}>
          <path d="M100 0 L0 0 0 100" fill="none" stroke={INK} strokeWidth={0.7} opacity={0.22} />
        </pattern>
        <radialGradient id="stain" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#1e1c17" stopOpacity={0.5} /><stop offset="1" stopColor="#1e1c17" stopOpacity={0} /></radialGradient>
        <radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.62} /></radialGradient>
        <radialGradient id="glow" cx="0%" cy="50%" r="100%"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.85} /><stop offset="0.35" stopColor="#ff9a40" stopOpacity={0.35} /><stop offset="1" stopColor="#ff7a20" stopOpacity={0} /></radialGradient>
        <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={PAPER} /><stop offset="1" stopColor={PAPER2} /></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.16} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
        <clipPath id="body"><path d={body} /></clipPath>
        <clipPath id="nac"><path d={smooth(NACELLE.map(v))} /></clipPath>
        <clipPath id="wipe"><rect x={wipeX} y={0} width={W} height={H} /></clipPath>
        <clipPath id="wipeC"><rect x={wipeC} y={0} width={W} height={H} /></clipPath>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 9} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0" />
        </filter>
        <filter id="spray" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.6} /></filter>
        <filter id="spray2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={1.6} /></filter>
        <filter id="soft"><feGaussianBlur stdDeviation={3} /></filter>
        <filter id="haze"><feTurbulence type="turbulence" baseFrequency="0.03 0.2" numOctaves={1} seed={Math.floor(t * 24) % 13} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} /></filter>
      </defs>

      <g transform={`translate(${shx.toFixed(2)} ${shy.toFixed(2)})`}>
        {/* ---------- kertas arsip: noda, lipatan, kisi */}
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#paper)" />
        <g transform={`translate(${-bgOff} 0)`}>
          {[[180, 160, 260], [1040, 560, 320], [760, 120, 180], [2100, 380, 300], [3000, 200, 260], [3600, 560, 300]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="url(#stain)" />)}
          {[430, 860, 1720, 2580, 3440].map((x, i) => <g key={i}><line x1={x} y1={-20} x2={x} y2={H + 20} stroke="#000" strokeWidth={2} opacity={0.18} /><line x1={x + 2} y1={-20} x2={x + 2} y2={H + 20} stroke={INK} strokeWidth={0.8} opacity={0.07} /></g>)}
          <line x1={-20} y1={360} x2={4000} y2={360} stroke="#000" strokeWidth={1.5} opacity={0.13} />
        </g>
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#gridS)" opacity={c01(t / 0.6)} />
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#gridL)" opacity={c01(t / 0.6)} />

        {/* ---------- garis kecepatan (breakout) */}
        {pBg > 0 && SPEED.map((s, i) => {
          const sp = 1400 + s.len * 3;
          const x = W + 200 - ((t - 8) * sp * (0.4 + 0.6 * ein(pBg)) + s.ph * (W + 600)) % (W + 600);
          return <line key={i} x1={x} y1={s.y} x2={x + s.len * (0.3 + ein(pBg))} y2={s.y} stroke={INK} strokeWidth={s.w} opacity={0.5 * eout(pBg) * (0.4 + s.ph * 0.6)} />;
        })}

        {/* ---------- konstruksi drafting */}
        <g opacity={uiFade}>
          <Draw d={`M${tailX - 40},${AXIS_Y} L${nose[0] + 40},${AXIS_Y}`} p={seg(t, 0.2, 1.0)} w={0.8} c={INK_DIM} o={0.55} />
          {stations.map((x, i) => <Draw key={i} d={`M${x},${AXIS_Y - 14} L${x},${AXIS_Y + 14}`} p={seg(t, 0.5 + i * 0.08, 0.9 + i * 0.08)} w={0.8} c={INK_DIM} o={0.6} />)}
          {stations.map((x, i) => t > 0.9 + i * 0.08 && <text key={"s" + i} x={x + 4} y={AXIS_Y + 26} fill={INK_DIM} opacity={0.6} fontFamily="'DejaVu Sans Mono', monospace" fontSize={11}>{`${i * 2} m`}</text>)}
          {/* garis ukur panjang keseluruhan */}
          <Draw d={`M${nose[0]},${v([0, -0.6])[1] + 10} L${nose[0]},${dimY + 10}`} p={seg(t, 1.9, 2.3)} w={0.8} c={INK_DIM} />
          <Draw d={`M${tailX},${v([10.6, 0.9])[1] + 10} L${tailX},${dimY + 10}`} p={seg(t, 1.9, 2.3)} w={0.8} c={INK_DIM} />
          <Draw d={`M${tailX},${dimY} L${nose[0]},${dimY}`} p={seg(t, 2.2, 2.9)} w={1} />
          {t > 2.9 && <path d={`M${tailX},${dimY} l14,-5 0,10 Z M${nose[0]},${dimY} l-14,-5 0,10 Z`} fill={INK} />}
          {t > 2.9 && <rect x={(tailX + nose[0]) / 2 - 52} y={dimY - 13} width={104} height={26} fill={PAPER} />}
          <Typed x={(tailX + nose[0]) / 2 - 42} y={dimY + 6} s="10.6 m" t={t} t0={2.95} size={17} />
        </g>

        {/* ---------- pesawat */}
        <g transform={`rotate(${pitch} ${v([5, 0])[0]} ${AXIS_Y})`}>
          {/* gas buang: shimmer + kilau halus (Jumo 004 siang hari: lebih banyak panas & asap tipis daripada api) */}
          {pRun > 0 && (
            <g>
              <path d={`M${exh[0]},${exh[1] - 6} q-${180 + 160 * pBg},6 -${360 + 420 * pBg},${-2} l0,${18} q${200 + 160 * pBg},2 ${360 + 420 * pBg},-6 Z`} fill="#9a9488" opacity={0.18 * eout(pRun)} filter="url(#soft)" />
              <ellipse cx={exh[0] - 34} cy={exh[1] + 3} rx={44 + 10 * flick} ry={7 + 2 * flick} fill="url(#glow)" opacity={eout(pRun) * (0.35 + 0.35 * flick)} transform={`rotate(180 ${exh[0] - 34} ${exh[1] + 3})`} />
              <g filter="url(#haze)" opacity={0.35 * eout(pRun)}>
                <ellipse cx={exh[0] - 80} cy={exh[1] + 3} rx={90} ry={10} fill="#e9dcc0" opacity={0.25} />
              </g>
            </g>
          )}

          {/* warna dasar (sapuan hidung → ekor) */}
          <g clipPath="url(#wipe)">
            <g clipPath="url(#body)">
              <rect x={0} y={0} width={W * 3} height={H} fill={RLM76} transform={`translate(${-W} 0)`} />
              <path d={smooth([[-0.5, 0.18], [3, 0.12], [6, 0.18], [8.5, 0.2], [11, 0.25], [11, 3], [-0.5, 3]].map(v)).replace(/ Z$/, " Z")} fill={RLM82} />
            </g>
            <path d={smooth(WING.map(v))} fill={RLM82} />
            <g clipPath="url(#nac)"><rect x={-W} y={0} width={W * 3} height={H} fill={RLM76} /></g>
            <path d={poly(TAILPLANE.map(v))} fill={RLM82} />
          </g>
          {/* bercak 81/82 + mottle samping */}
          <g clipPath="url(#wipeC)">
            <g clipPath="url(#body)">
              <g filter="url(#spray)">{BLOTCH.map((b, i) => <path key={i} d={smooth(blob(b.x, b.z, b.rx, b.rz, i).map(v))} fill={b.c} opacity={0.9} />)}</g>
              <g filter="url(#spray2)">{MOTTLE.map((m, i) => <path key={i} d={smooth(blob(m.x, m.z, m.r * 1.3, m.r, i + 40).map(v))} fill={m.c} opacity={m.o * 0.8} />)}</g>
              <rect x={-W} y={0} width={W * 3} height={H} fill="url(#shade)" />
            </g>
            <g clipPath="url(#nac)">
              <g filter="url(#spray2)">{NAC_MOTTLE.map((m, i) => <path key={i} d={smooth(blob(m.x, m.z, m.r * 1.3, m.r, i + 90).map(v))} fill={m.c} opacity={m.o * 0.8} />)}</g>
              <rect x={-W} y={0} width={W * 3} height={H} fill="url(#shade)" />
            </g>
          </g>

          {/* detail: panel, rivet, kanopi, laras, intake/knalpot, Balkenkreuz */}
          <g opacity={eout(pDet)}>
            <g clipPath="url(#body)" stroke="#1c1a14" strokeWidth={0.9} opacity={0.55} fill="none">
              {[1.6, 2.3, 4.5, 6.1, 7.6, 8.8].map((x, i) => { const a = v([x, 1.2]), b = v([x, -0.7]); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
              <path d={poly([[0.2, 0.08], [10, 0.08]].map(v), false)} />
            </g>
            <g clipPath="url(#body)">{RIVETS.map((r, i) => { const [x, y] = v([r.x, r.z]); return <circle key={i} cx={x} cy={y} r={0.9} fill="#1c1a14" opacity={0.4} />; })}</g>
            {/* kanopi */}
            <path d={smooth(CANOPY.concat([[3.3, 0.74], [2.6, 0.78]]).map(v))} fill="#8fa3a8" opacity={0.85} />
            <path d={poly([[2.7, 0.9], [3.3, 0.98]].map(v), false)} stroke="#e8f0f0" strokeWidth={1.4} opacity={0.7} />
            <path d={poly([[2.85, 1.0], [2.9, 0.8]].map(v), false) + poly([[3.85, 0.88], [3.8, 0.76]].map(v), false)} stroke="#2a2820" strokeWidth={1.4} />
            {/* 4 × MK 108: tampak samping terlihat 2 lubang laras di hidung (pasangan atas & bawah) */}
            {[[0.42, 0.24], [0.62, 0.06]].map(([x, z], i) => { const [a, b] = v([x, z]); return <g key={i}><rect x={a - 3} y={b - 3.2} width={14} height={6.4} rx={3} fill="#141310" /><rect x={a - 3} y={b - 3.2} width={14} height={2} rx={1} fill="#6a675e" opacity={0.5} /></g>; })}
            {/* intake ring depan nasel & kerucut knalpot belakang */}
            <ellipse cx={v([3.17, -0.75])[0]} cy={v([3.17, -0.75])[1]} rx={4} ry={0.26 * S} fill="#1a1915" />
            <path d={poly([[7.1, -0.66], [7.55, -0.72], [7.55, -0.86], [7.1, -0.9]].map(v))} fill="#5f5c55" />
            {/* Balkenkreuz di badan (sirip polos) */}
            {(() => { const [cx, cy] = v([6.6, 0.08]); const a = 0.42 * S, w = 0.12 * S; return <g>
              <path d={`M${cx - a},${cy - w} H${cx - w} V${cy - a} H${cx + w} V${cy - w} H${cx + a} V${cy + w} H${cx + w} V${cy + a} H${cx - w} V${cy + w} H${cx - a} Z`} fill="#121212" stroke="#f2f2ee" strokeWidth={2.4} />
            </g>; })()}
          </g>

          {/* garis teknik putih (digambar 0–3 dtk, meredup setelah berwarna) */}
          <g opacity={lineO}>
            <Draw d={body} p={eio(seg(t, 0.25, 2.4))} w={1.8} />
            <Draw d={smooth(CANOPY.concat([[3.3, 0.74], [2.6, 0.78]]).map(v))} p={eio(seg(t, 1.0, 2.2))} w={1.2} />
            <Draw d={smooth(WING.map(v))} p={eio(seg(t, 1.2, 2.5))} w={1.3} />
            <Draw d={smooth(NACELLE.map(v))} p={eio(seg(t, 1.4, 2.8))} w={1.4} />
            <Draw d={poly(TAILPLANE.map(v))} p={eio(seg(t, 1.8, 2.8))} w={1.2} />
            <Draw d={poly([[3.17, -0.5], [3.17, -1.0]].map(v), false)} p={seg(t, 2.4, 2.8)} w={1} />
            <Draw d={poly([[7.1, -0.66], [7.1, -0.9]].map(v), false)} p={seg(t, 2.5, 2.9)} w={1} />
          </g>
        </g>

        {/* ---------- data diketik (angka bersumber, lihat lab/v4/scenes/me262poc.md) */}
        <g opacity={uiFade}>
          <Typed x={70} y={92} s="MESSERSCHMITT Me 262 A-1a" t={t} t0={0.3} size={24} bold />
          <Typed x={70} y={126} s="POWERPLANT  2 × Junkers Jumo 004 B · ≈ 8.8 kN each" t={t} t0={1.05} />
          <Typed x={70} y={154} s="MAX SPEED   ≈ 870 km/h (540 mph)" t={t} t0={1.85} />
          <Typed x={70} y={182} s="ARMAMENT    4 × 30 mm MK 108 cannon" t={t} t0={2.45} />
          <Typed x={W - 250} y={H - 46} s="SIDE ELEVATION · SCHEMATIC" t={t} t0={2.6} size={10} c={INK_DIM} o={0.75} cps={80} />
        </g>

        <rect x={-20} y={-20} width={W + 40} height={H + 40} filter="url(#grain)" />
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#vig)" />
      </g>
    </svg>
  );
  return renderToStaticMarkup(svg);
}
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE: "poc_me262" };
