// Aula Sportpalast 2D (siluet chiaroscuro) + mikrofon + radio + waveform. Multiplane: tiap lapis punya faktor parallax.
// Massa digambar DARI BELAKANG (kepala + bahu), tanpa lengan terangkat (brief Dio: jangan terbaca sebagai salam).
import React from "react";
import { W, H, F, c01, nz, rng, RED, STEEL } from "./kit";

type Cam = { x: number; y: number; s: number };
const layer = (cam: Cam, depth: number, oy = 1000) => `translate(${F(W / 2 + cam.x * depth)} ${F(oy + cam.y * depth)}) scale(${F(1 + (cam.s - 1) * depth)}) translate(${-W / 2} ${-oy})`;

const ROWS = Array.from({ length: 7 }, (_, r) => {
  const R = rng(91 + r * 13), k = 0.35 + r * 0.17, y = 1060 + r * r * 16 + r * 60, step = 26 + k * 30;
  const heads: [number, number, number][] = [];
  for (let x = -260; x < W + 260; x += step * (0.8 + 0.4 * R())) heads.push([x, y + (R() - 0.5) * 10 * k, k * (24 + 6 * R())]);
  return { k, y, heads, seed: r };
});

/** baris massa: e = energi (0..1), mengangkat bahu + goyang */
const Row: React.FC<{ row: (typeof ROWS)[number]; t: number; e: number; light: number }> = ({ row, t, e, light }) => {
  const { k, heads, y, seed } = row;
  let d = `M-300,${y + 400} `;
  heads.forEach(([x, hy, r], i) => {
    const lift = e * r * 0.9 * (0.6 + 0.4 * Math.abs(nz(t * 1.3, i + seed * 7))), bob = e * r * 0.25 * nz(t * 3.1, i * 1.7 + seed);
    const yy = hy - lift + bob;
    d += `L${F(x - r * 1.9)},${F(yy + r * 2.6)} Q${F(x - r * 1.7)},${F(yy + r * 1.2)} ${F(x - r * 0.75)},${F(yy + r * 1.0)} `;
    d += `L${F(x - r * 0.45)},${F(yy + r * 0.6)} A${F(r * 0.72)},${F(r * 0.85)} 0 1 1 ${F(x + r * 0.45)},${F(yy + r * 0.6)} `;
    d += `L${F(x + r * 0.75)},${F(yy + r * 1.0)} Q${F(x + r * 1.7)},${F(yy + r * 1.2)} ${F(x + r * 1.9)},${F(yy + r * 2.6)} `;
  });
  d += `L${W + 300},${y + 400} Z`;
  const tone = Math.round(10 + 34 * (1 - k) * (0.5 + 0.5 * light));
  return <g>
    <path d={d} fill={`rgb(${tone + 4},${tone},${tone - 2})`} />
    {/* rim light dari panggung */}
    <path d={d} fill="none" stroke="#e9d9b4" strokeWidth={F(1.2 + k * 1.2)} opacity={F(0.18 * light * (1.2 - k))} />
  </g>;
};

export const LAMPS: [number, number, number][] = [[140, 260, 0.9], [380, 200, 1], [640, 230, 1], [880, 190, 0.95], [1080, 250, 0.8], [260, 420, 0.7], [760, 400, 0.7]];

/** aula penuh. light 0..1 (lampu), flick (kedipan per lampu dari audio), e = energi massa, off = jumlah lampu padam (penutup) */
export const Hall: React.FC<{ t: number; cam: Cam; light?: number; flick?: number; e?: number; off?: number; banner?: boolean; red?: number }> =
  ({ t, cam, light = 1, flick = 0, e = 0, off = 0, banner = true, red = 0.4 }) => (
  <g>
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#hallSky)" />
    {/* rusuk atap */}
    <g transform={layer(cam, 0.15, 600)} opacity={0.55}>
      {[-300, -100, 100, 300, 500].map((dx, i) => <path key={i} d={`M${540 + dx * 3},-80 Q540,${260 + i * 6} ${540 - dx * 3},-80`} fill="none" stroke="#2c2a28" strokeWidth={14} />)}
    </g>
    {/* balkon + spanduk (2D, teks Jerman asli) */}
    <g transform={layer(cam, 0.3, 700)}>
      <rect x={-200} y={560} width={W + 400} height={120} fill="#1e1c1a" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-180 + i * 38} cy={575 + (i % 3) * 6} r={9} fill="#2b2826" />)}
      {banner && <g>
        <rect x={-120} y={640} width={W + 240} height={96} fill="#c9c0ae" opacity={F(0.55 + 0.35 * light)} />
        <text x={540} y={708} textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontWeight={700} fontSize={62} letterSpacing={6} fill="#2a2522">TOTALER KRIEG – KÜRZESTER KRIEG</text>
      </g>}
      <rect x={-200} y={736} width={W + 400} height={120} fill="#191716" />
    </g>
    {/* lampu gantung + sorot */}
    <g transform={layer(cam, 0.35, 600)}>
      {LAMPS.map(([x, y, b], i) => {
        const lit = (i < LAMPS.length - off ? 1 : 0) * light * b * (1 - flick * (0.5 + 0.5 * nz(t * 9, i * 3.1)) * (i % 2 ? 1 : 0.6));
        return <g key={i}>
          <line x1={x} y1={-60} x2={x} y2={y - 14} stroke="#0d0d0d" strokeWidth={3} />
          <path d={`M${x - 34},${y} L${x + 34},${y} L${x + 22},${y - 22} L${x - 22},${y - 22} Z`} fill="#0f0f0f" />
          <ellipse cx={x} cy={y + 2} rx={30} ry={6} fill="#fff6dc" opacity={F(c01(lit))} />
          <ellipse cx={x} cy={y + 20} rx={130} ry={90} fill="url(#lampG)" opacity={F(0.55 * c01(lit))} />
          <path d={`M${x - 30},${y + 4} L${x + 30},${y + 4} L${x + 260},${y + 1500} L${x - 260},${y + 1500} Z`} fill="url(#beam)" opacity={F(0.55 * c01(lit))} filter="url(#b20)" style={{ mixBlendMode: "screen" }} />
        </g>;
      })}
    </g>
    <rect x={0} y={0} width={W} height={H} filter="url(#dust)" opacity={F(0.12 * light)} />
    {/* panggung jauh */}
    <g transform={layer(cam, 0.45, 900)}>
      <rect x={250} y={880} width={580} height={70} fill="#2a2725" />
      <rect x={250} y={880} width={580} height={6} fill="#e6dcc4" opacity={F(0.35 * light)} />
    </g>
    {/* massa: belakang → depan */}
    {ROWS.map((r, i) => <g key={i} transform={layer(cam, 0.5 + r.k * 0.6, 1100)}><Row row={r} t={t} e={e * (0.4 + r.k * 0.6)} light={light} /></g>)}
    <rect x={0} y={1100} width={W} height={820} fill="url(#redfloor)" opacity={F(red)} />
  </g>
);

/** gugus mikrofon siaran 1940-an (lapis depan, parallax paling cepat) */
export const Mics: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0.4 }) => (
  <g transform={`translate(${F(x)} ${F(y)}) scale(${F(s)})`}>
    <rect x={-8} y={0} width={16} height={700} fill="#080808" />
    {[[-70, -40, -14], [0, -90, 0], [72, -30, 12]].map(([dx, dy, r], i) => (
      <g key={i} transform={`translate(${dx} ${dy}) rotate(${r})`}>
        <line x1={0} y1={40} x2={-dx * 0.9} y2={110 - dy} stroke="#0a0a0a" strokeWidth={8} />
        <rect x={-34} y={-46} width={68} height={92} rx={16} fill="#0c0c0c" />
        {[-28, -16, -4, 8, 20, 32].map((yy) => <line key={yy} x1={-26} x2={26} y1={yy} y2={yy} stroke="#3c3a36" strokeWidth={2} />)}
        <rect x={-34} y={-46} width={68} height={92} rx={16} fill="none" stroke="#e8d6ad" strokeWidth={2.5} opacity={F(glow)} />
      </g>
    ))}
  </g>
);

/** podium (lapis tengah-depan) */
export const Podium: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0.3 }) => (
  <g transform={`translate(${F(x)} ${F(y)}) scale(${F(s)})`}>
    <path d="M-230,0 L230,0 L200,520 L-200,520 Z" fill="#0b0b0b" />
    <path d="M-250,-24 L250,-24 L230,0 L-230,0 Z" fill="#161514" />
    <line x1={-250} y1={-24} x2={250} y2={-24} stroke="#ead9b0" strokeWidth={3} opacity={F(glow)} />
    <rect x={-200} y={60} width={400} height={6} fill={RED} opacity={0.5} />
  </g>
);

/** waveform radio dari energi audio */
export const Wave: React.FC<{ t: number; e: number; y: number; h?: number; col?: string; o?: number; n?: number }> = ({ t, e, y, h = 140, col = "#e6dcc4", o = 1, n = 90 }) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = 60 + (W - 120) * i / n, env = Math.sin(Math.PI * i / n);
    const a = h * (0.04 + e) * env * (0.55 * nz(t * 6 + i * 0.37, 1) + 0.45 * nz(t * 11 + i * 0.91, 5));
    d += `${i ? "L" : "M"}${F(x)},${F(y + a)} `;
  }
  return <g opacity={F(o)}>
    <line x1={60} x2={W - 60} y1={y} y2={y} stroke={STEEL} strokeWidth={1} opacity={0.5} />
    <path d={d} fill="none" stroke={col} strokeWidth={3} />
    <path d={d} fill="none" stroke={col} strokeWidth={10} opacity={0.15} filter="url(#b3)" />
  </g>;
};

/** pesawat radio meja 1940-an (generik, tanpa lambang) */
export const RadioSet: React.FC<{ x: number; y: number; s?: number; dial?: number; t: number; e?: number }> = ({ x, y, s = 1, dial = 0.8, t, e = 0.3 }) => (
  <g transform={`translate(${F(x)} ${F(y)}) scale(${F(s)})`}>
    <ellipse cx={0} cy={330} rx={420} ry={40} fill="#000" opacity={0.6} filter="url(#b20)" />
    <path d="M-330,320 L330,320 L300,-260 Q0,-330 -300,-260 Z" fill="#1a1715" />
    <path d="M-330,320 L330,320 L300,-260 Q0,-330 -300,-260 Z" fill="none" stroke="#e5d4aa" strokeWidth={3} opacity={0.25} />
    <circle cx={0} cy={-40} r={190} fill="#0e0d0c" />
    {Array.from({ length: 11 }, (_, i) => <line key={i} x1={-180} x2={180} y1={-40 - 170 + i * 34} y2={-40 - 170 + i * 34} stroke="#2a2724" strokeWidth={8} />)}
    <rect x={-200} y={200} width={400} height={64} rx={10} fill="#e9c77d" opacity={F(0.25 + 0.6 * dial)} />
    <rect x={-200} y={200} width={400} height={64} rx={10} fill="#ffd98a" opacity={F(0.3 * dial)} filter="url(#b20)" />
    <line x1={F(-160 + 320 * 0.62)} x2={F(-160 + 320 * 0.62)} y1={206} y2={258} stroke="#5a1f18" strokeWidth={5} />
    {[-110, 110].map((dx) => <circle key={dx} cx={dx} cy={292} r={20} fill="#0c0b0a" />)}
  </g>
);
