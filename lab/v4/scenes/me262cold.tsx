// Me 262 · COLD OPEN 16 dtk (2D murni, gaya tinta kontras tinggi). Kamera ikut formasi B-17; Me 262 menukik dari "six o'clock high".
// Render: BSC=cold_me262 node lab/v4/scenes/bagsc.mjs --still 3,9.4,15 | --demo --encode
// Skala: SATU px/m untuk semua pesawat di lapisan yang sama. B-17G panjang 22,66 m, Me 262 10,6 m (profil src/aces/Profiles.tsx).
// Siluet B-17 digambar dari proporsi (bukan dijiplak), cukup untuk jarak jauh/siluet; cek 3-view sebelum close-up.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

type P = [number, number];
const W = 1280, H = 720;
export const SCENE = { dur: 16, fps: 30 };

const ME262: P[] = [
  [0, 0.02], [0.1, 0.22], [0.45, 0.4], [1.0, 0.54], [1.7, 0.66],
  [2.35, 0.86], [2.85, 1.02], [3.35, 1.02], [3.85, 0.9], [4.35, 0.78], [5.1, 0.66], [6.2, 0.6], [7.4, 0.56], [8.5, 0.56],
  [9.0, 1.05], [9.45, 1.62], [9.95, 2.04], [10.36, 1.98], [10.5, 1.6], [10.6, 0.92], [10.52, 0.36], [10.2, 0.1],
  [9.0, -0.08], [8.0, -0.24], [7.0, -0.36], [6.0, -0.46], [5.0, -0.54], [4.0, -0.6], [3.2, -0.6], [2.5, -0.58], [1.8, -0.55], [1.1, -0.5], [0.5, -0.4], [0.12, -0.22],
];
const ME262_NAC: P[] = [[3.1, -0.5], [3.2, -0.78], [3.7, -1.0], [4.7, -1.1], [5.8, -1.06], [6.7, -0.94], [7.5, -0.78], [6.6, -0.62], [5.4, -0.5], [4.0, -0.46]];
const B17: P[] = [
  [0, 0], [0.2, 0.55], [0.8, 0.9], [1.8, 1.15], [3.2, 1.3], [4.6, 1.4], [5.3, 1.55], [5.7, 1.95], [6.4, 2.0], [6.9, 1.6], [8.5, 1.5], [11, 1.4], [13.5, 1.3],
  [15, 1.6], [17, 2.4], [18.8, 3.4], [19.8, 4.2], [20.6, 4.55], [21.4, 4.45], [21.9, 3.6], [22.3, 2.0], [22.45, 0.9], [22.66, 0.55], [22.6, 0.1], [22.2, -0.1],
  [20, -0.2], [17, -0.45], [14, -0.75], [11, -1.0], [8, -1.15], [5, -1.15], [3, -1.05], [1.8, -0.85], [0.8, -0.55], [0.2, -0.25],
];
const B17_WING: P[] = [[6.0, -0.25], [7.5, -0.2], [9.5, -0.25], [10.6, -0.35], [9.5, -0.55], [7.5, -0.58], [6.2, -0.45]];
const B17_NAC: P[] = [[2.9, -0.35], [3.1, -0.75], [4.0, -0.95], [6.0, -0.92], [8.0, -0.7], [7.0, -0.42], [4.5, -0.3]];
const B17_TAILPLANE: P[] = [[19.4, 0.62], [22.4, 0.72], [22.4, 0.52], [19.6, 0.48]];

const smooth = (pts: P[]) => {
  const n = pts.length, g = (i: number) => pts[(i + n) % n];
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + " Z";
};
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const eout = (v: number) => 1 - Math.pow(1 - v, 3);
const eio = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const nz = (t: number, s: number) => Math.sin(t * 41.3 + s) * 0.5 + Math.sin(t * 67.1 + s * 2.3) * 0.3 + Math.sin(t * 17.9 + s * 4.1) * 0.2;
let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// pesawat: hidung ke kanan, (x,y) = posisi ujung hidung di layar, k = px/m, rot derajat (2D)
const plane = (pts: P[], x: number, y: number, k: number) => smooth(pts.map(([a, z]) => [x - a * k, y - z * k] as P));

const INK = "#0d0f12";
const Bomber: React.FC<{ x: number; y: number; k: number; haze: number; t: number; id: number }> = ({ x, y, k, haze, t, id }) => {
  const col = `rgb(${Math.round(13 + haze * 90)},${Math.round(15 + haze * 95)},${Math.round(18 + haze * 100)})`;
  const prop = (px: number, pz: number) => <ellipse cx={x - px * k} cy={y - pz * k} rx={Math.max(0.8, 0.22 * k)} ry={1.75 * k} fill={col} opacity={0.12 + 0.04 * Math.sin(t * 90 + id)} />;
  return (
    <g>
      {/* jejak kondensasi dari 2 nasel yang terlihat (memanjang ke belakang = kiri) */}
      {[[-0.6, 0], [-0.75, 0.9]].map(([z, dx], i) => <path key={i} d={`M${x - (7 + dx) * k},${y - z * k} L${x - (7 + dx) * k - 900},${y - z * k + 6}`} stroke="#e8ecef" strokeWidth={Math.max(1, 0.35 * k)} opacity={(k > 10 ? 0.16 : 0.32) * (1 - haze * 0.5)} strokeLinecap="round" filter="url(#blur2)" />)}
      <path d={plane(B17_NAC, x + 0.9 * k, y + 0.05 * k, k)} fill={col} />
      <path d={plane(B17, x, y, k)} fill={col} />
      <path d={plane(B17_WING, x, y, k)} fill={col} />
      <path d={plane(B17_NAC, x, y, k)} fill={col} />
      <path d={plane(B17_TAILPLANE, x, y, k)} fill={col} />
      <circle cx={x - 11.5 * k} cy={y + 1.15 * k} r={0.55 * k} fill={col} />
      <circle cx={x - 1.0 * k} cy={y + 0.9 * k} r={0.4 * k} fill={col} />
      {prop(2.75, -0.62)}{prop(2.75 - 0.9, -0.67)}
      {/* kilau tepi atas (cahaya matahari dari atas) */}
      <path d={plane(B17, x, y, k)} fill="none" stroke="#c9d2d8" strokeWidth={0.8} opacity={0.18 * (1 - haze)} />
    </g>
  );
};

// teks radio (subtitle). Kata-kata = DRAMATISATION, bukan rekaman.
const LINES: [number, number, string][] = [
  [1.6, 4.0, "Bandits, six o'clock high!"],
  [4.6, 7.2, "Wait... what is that?"],
  [8.4, 11.0, "No props! It's got no propellers!"],
  [11.4, 14.2, "It went through us like we were standing still!"],
];

seed = 21;
const CLOUDS = Array.from({ length: 46 }, (_, i) => ({ x: i * 80 + rnd() * 90, y: 585 + rnd() * 70 - (i % 3) * 12, r: 30 + rnd() * 70 }));
const HIGH = Array.from({ length: 6 }, (_, i) => ({ x: i * 520 + rnd() * 200, y: 80 + rnd() * 120, w: 300 + rnd() * 300 }));

export function frameSVG(t: number) {
  const fadeIn = eout(seg(t, 0.4, 2.2));
  // kamera ikut formasi → awan bergeser ke kiri (parallax: jauh lambat, dekat cepat)
  const cloudOff = t * 38, highOff = t * 9;
  // Me 262: kecepatan relatif ±580 km/h ≈ 161 m/s; di lapisan k=12 px/m → ±1.930 px/dtk. Gerak konstan (fisik), lintasan menukik −9°.
  const T0 = 9.05, V = 1930, ang = (9 * Math.PI) / 180, kJ = 12;
  const dj = (t - T0) * V;
  const jx = -180 + dj * Math.cos(ang), jy = 150 + dj * Math.sin(ang);
  const jetOn = t > T0 - 0.05 && jx < W + 400;
  // getar: trauma saat lewat, meluruh
  const tr = t > 9.25 ? Math.exp(-(t - 9.25) * 2.2) * 4.5 : 0;
  const shx = nz(t, 1) * tr, shy = nz(t, 4) * tr * 0.6;
  // akhir: tinta merembes menutup layar (14,4–15,7), lalu hitam
  const ink = eio(seg(t, 14.3, 15.7));
  const bob = (i: number) => Math.sin(t * 0.9 + i * 1.7) * 2.2;

  const svg = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2128" /><stop offset="0.62" stopColor="#58606a" /><stop offset="1" stopColor="#8a9198" /></linearGradient>
        <radialGradient id="sun" cx="78%" cy="12%" r="60%"><stop offset="0" stopColor="#fff4dc" stopOpacity={0.35} /><stop offset="1" stopColor="#fff4dc" stopOpacity={0} /></radialGradient>
        <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient>
        <filter id="blur2"><feGaussianBlur stdDeviation={2} /></filter>
        <filter id="blur10" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
        <filter id="blur6"><feGaussianBlur stdDeviation={6} /></filter>
        <filter id="mblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9 0" /></filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 30) % 9} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.1 0" />
        </filter>
        <filter id="inkEdge"><feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={90} /></filter>
      </defs>

      <rect width={W} height={H} fill="#000" />
      <g opacity={fadeIn} transform={`translate(${shx.toFixed(2)} ${shy.toFixed(2)})`}>
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#sky)" />
        <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#sun)" />
        {/* cirrus tinggi (jauh, lambat) */}
        {HIGH.map((c, i) => { const x = ((c.x - highOff) % 3120 + 3120) % 3120 - 400; return <ellipse key={i} cx={x} cy={c.y} rx={c.w} ry={10} fill="#c8ced4" opacity={0.12} filter="url(#blur6)" />; })}
        {/* lapisan awan bawah (tinta putih, lebih cepat) */}
        {CLOUDS.map((c, i) => { const x = ((c.x - cloudOff) % 3680 + 3680) % 3680 - 200; return <ellipse key={i} cx={x} cy={c.y} rx={c.r * 1.4} ry={c.r * 0.6} fill={i % 2 ? "#d9dde0" : "#b9c0c6"} opacity={0.45} filter="url(#blur10)" />; })}
        <rect x={-20} y={620} width={W + 40} height={140} fill="#cfd4d8" opacity={0.55} filter="url(#blur6)" />

        {/* formasi B-17: jauh → dekat (haze = perspektif udara) */}
        {[[1210, 205, 4.2, 0.75], [930, 168, 4.2, 0.75], [520, 182, 4.2, 0.75], [300, 232, 4.2, 0.75]].map(([x, y, k, hz], i) => <Bomber key={"f" + i} x={x} y={y + bob(i)} k={k} haze={hz} t={t} id={i} />)}
        {[[1080, 300, 7.2, 0.45], [520, 318, 7.2, 0.45]].map(([x, y, k, hz], i) => <Bomber key={"m" + i} x={x} y={y + bob(i + 4)} k={k} haze={hz} t={t} id={i + 4} />)}

        {/* Me 262 lewat di antara lapisan tengah & dekat */}
        {jetOn && (
          <g>
            <path d={`M${jx - 5.5 * kJ},${jy + 0.8 * kJ} L${jx - 5.5 * kJ - 700 * Math.cos(ang)},${jy + 0.8 * kJ - 700 * Math.sin(ang)}`} stroke="#3a3d40" strokeWidth={3} opacity={0.35 * Math.exp(-Math.max(0, t - 10) * 0.8)} filter="url(#blur2)" />
            <g filter="url(#mblur)" opacity={0.55}>
              <g transform={`rotate(9 ${jx} ${jy})`}><path d={plane(ME262, jx - 30, jy, kJ)} fill={INK} /></g>
            </g>
            <g transform={`rotate(9 ${jx} ${jy})`}>
              <path d={plane(ME262, jx, jy, kJ)} fill={INK} />
              <path d={plane(ME262_NAC, jx, jy, kJ)} fill={INK} />
            </g>
          </g>
        )}

        {/* B-17 dekat (lapisan depan) */}
        <Bomber x={860} y={470 + bob(9)} k={14} haze={0} t={t} id={9} />

        {/* subtitle radio + label dramatisasi */}
        <text x={40} y={52} fill="#e8e3d6" opacity={0.7 * fadeIn} fontFamily="'DejaVu Sans Mono', monospace" fontSize={13} letterSpacing={1.5}>DRAMATISATION · B-17 RADIO, US 8TH AIR FORCE</text>
        {LINES.map(([a, b, s], i) => {
          const o = eout(seg(t, a, a + 0.25)) * (1 - eout(seg(t, b - 0.3, b)));
          return o > 0 && <text key={i} x={W / 2} y={H - 58} textAnchor="middle" fill="#f4efe2" opacity={o} fontFamily="'DejaVu Sans', sans-serif" fontSize={30} fontStyle="italic" stroke="#000" strokeWidth={4} paintOrder="stroke">{s}</text>;
        })}
      </g>

      <rect x={-20} y={-20} width={W + 40} height={H + 40} filter="url(#grain)" />
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#vig)" />
      {/* tinta merembes */}
      {ink > 0 && <g filter="url(#inkEdge)">{[[-80, -60], [W + 80, -40], [-60, H + 60], [W + 60, H + 80], [W / 2, H / 2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={(i === 4 ? 0.6 : 1) * 900 * ink} fill="#050505" />)}</g>}
      {t > 15.7 && <rect width={W} height={H} fill="#000" />}
    </svg>
  );
  return renderToStaticMarkup(svg);
}
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE: "cold_me262" };
