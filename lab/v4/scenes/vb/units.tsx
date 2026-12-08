// Villers-Bocage · unit 2D (samping) DIGAMBAR DARI PROPORSI (bukan dijiplak). Satuan dalam meter; x dari buritan (0) ke haluan (L), z ke atas.
// Ukuran acuan: Tiger I panjang lambung 6,32 m / dengan meriam 8,45 m / tinggi 3,0 m; Cromwell 6,35 / 2,83 m; Sherman Firefly 5,89 (7,77 dg meriam) / 2,74 m;
// half-track M5 ±6,2 / 2,3 m; Universal Carrier 3,65 / 1,57 m; QF 6-pdr panjang ±4,6 m. Cek 3-view sebelum publish (aturan siluet).
import React from "react";
import { F, smooth, rng, c01, eout, nz, lerp, seg, sm } from "./kit";

type P = [number, number];
/** path dari titik meter (x, z) → koordinat lokal (x, -z) */
const pz = (pts: P[], close = true) => "M" + pts.map(([x, z]) => `${F(x)},${F(-z)}`).join(" L") + (close ? " Z" : "");
const sz = (pts: P[]) => smooth(pts.map(([x, z]) => [x, -z] as P));
const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 10): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });

/** wadah: (x,y) = titik tanah di tengah lambung di layar, k = px/m, dir 1 = menghadap kanan */
const Frame: React.FC<{ x: number; y: number; k: number; dir: number; L: number; pitch?: number; lift?: number; roll?: number; children: React.ReactNode; op?: number }> = ({ x, y, k, dir, L, pitch = 0, lift = 0, children, op = 1 }) => (
  <g transform={`translate(${F(x)} ${F(y)}) scale(${F(dir * k)} ${F(k)})`} opacity={op}>
    <g transform={`translate(0 ${F(-lift)}) rotate(${F(-pitch)} 0 -0.5) translate(${F(-L / 2)} 0)`}>{children}</g>
  </g>
);

/** rantai: loop dari idler/sprocket dengan gigi bergerak (dist = meter ditempuh) */
const Track: React.FC<{ a: [number, number, number]; b: [number, number, number]; g0: number; g1: number; top: number; dist: number; col?: string; sagPts?: P[] }> = ({ a, b, g0, g1, top, dist, col = "#26251f", sagPts }) => {
  const [ax, az, ar] = a, [bx, bz, br] = b; // a = belakang, b = depan
  const pts: P[] = [[g0, 0], [g1, 0], ...arc(bx, bz, br + 0.06, -70, 90, 8).map(([x, z]) => [x, z] as P), ...(sagPts ?? [[bx - 0.3, top], [ax + 0.3, top]]), ...arc(ax, az, ar + 0.06, 90, 250, 8)];
  const d = sz(pts);
  return (
    <g>
      <path d={d} fill={col} />
      <path d={d} fill="none" stroke="#141310" strokeWidth={0.08} strokeDasharray="0.09 0.07" strokeDashoffset={F(-dist)} opacity={0.85} />
      <path d={d} fill="none" stroke="#7a7466" strokeWidth={0.02} opacity={0.35} />
    </g>
  );
};
/** roda dengan lubang/baut yang berputar */
const Wheel: React.FC<{ x: number; z: number; r: number; dist: number; col?: string; hub?: string; holes?: number; rim?: string; teeth?: boolean }> = ({ x, z, r, dist, col = "#3c3a31", hub = "#24231e", holes = 0, rim = "#1b1a16", teeth }) => {
  const rot = (dist / r) * 180 / Math.PI;
  return (
    <g transform={`translate(${F(x)} ${F(-z)}) rotate(${F(rot)})`}>
      <circle r={r} fill={rim} />
      <circle r={r * 0.86} fill={col} />
      <circle r={r * 0.86} fill="url(#shade)" opacity={0.6} />
      {teeth && Array.from({ length: 16 }, (_, i) => <rect key={i} x={-0.03} y={-r - 0.05} width={0.06} height={0.09} fill={rim} transform={`rotate(${i * 22.5})`} />)}
      {Array.from({ length: holes }, (_, i) => <circle key={i} cx={F(r * 0.55 * Math.cos(i * 2 * Math.PI / holes))} cy={F(r * 0.55 * Math.sin(i * 2 * Math.PI / holes))} r={r * 0.09} fill={hub} />)}
      <circle r={r * 0.3} fill={hub} /><circle r={r * 0.14} fill="#5d594d" />
    </g>
  );
};
const Camo: React.FC<{ seed: number; x0: number; x1: number; z0: number; z1: number; cols: string[]; n?: number; clip: string }> = ({ seed, x0, x1, z0, z1, cols, n = 14, clip }) => {
  const r = rng(seed);
  return <g clipPath={`url(#${clip})`}>{Array.from({ length: n }, (_, i) => { const cx = lerp(x0, x1, r()), cz = lerp(z0, z1, r()), rr = 0.25 + r() * 0.45; const pts: P[] = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * Math.PI * 2, q = rr * (0.6 + r() * 0.7); return [cx + Math.cos(a) * q * 1.6, cz + Math.sin(a) * q * 0.8]; }); return <path key={i} d={sz(pts)} fill={cols[i % cols.length]} opacity={0.9} />; })}</g>;
};

// =============================================================== TIGER I (pertengahan 1944: zimmerit, tanpa pelontar asap)
export const TIGER_L = 6.32;
export type TigerP = { x: number; y: number; k: number; dir?: number; dist?: number; rec?: number; pitch?: number; lift?: number; elev?: number; broken?: number; op?: number; dark?: number; id?: string };
/** posisi moncong (layar) untuk efek kilat */
export function tigerMuzzle(p: TigerP): [number, number] {
  const dir = p.dir ?? 1, L = TIGER_L, e = ((p.elev ?? 0) + (p.pitch ?? 0)) * Math.PI / 180;
  const px = 4.75 - L / 2, pzz = 2.36 + (p.lift ?? 0), len = 8.45 - 4.75 - (p.rec ?? 0) * 0.58;
  return [p.x + dir * p.k * (px + len * Math.cos(e)), p.y - p.k * (pzz + len * Math.sin(e))];
}
export const Tiger: React.FC<TigerP> = (p) => {
  const { x, y, k, dir = 1, dist = 0, rec = 0, pitch = 0, lift = 0, elev = 0, broken = 0, op = 1, dark = 0, id = "tg" } = p;
  const L = TIGER_L, base = "#a8956a", ol = "#5f6342", br = "#6c4a31";
  const hull: P[] = [[0, 0.62], [0, 1.9], [0.05, 1.93], [5.15, 1.93], [5.2, 1.99], [5.85, 1.99], [5.9, 1.93], [6.22, 1.93], [6.28, 1.9], [6.3, 1.06], [6.08, 0.58], [5.6, 0.55], [0.9, 0.6]];
  const turret: P[] = [[1.98, 1.93], [1.92, 2.3], [1.96, 2.7], [2.08, 2.82], [4.45, 2.84], [4.62, 2.78], [4.64, 1.93]];
  const tilt = broken * 3.2;
  return (
    <Frame x={x} y={y} k={k} dir={dir} L={L} pitch={pitch - tilt} lift={lift} op={op}><g filter={dark > 0.5 ? "url(#silh)" : undefined}>
      <defs>
        <clipPath id={id + "c"}><path d={pz(hull)} /><path d={pz(turret)} /></clipPath>
        <pattern id={id + "z"} width={0.1} height={0.22} patternUnits="userSpaceOnUse"><path d="M0.02 0 L0.02 0.17 M0.07 0.05 L0.07 0.22" stroke="#000" strokeWidth={0.018} opacity={0.22} /></pattern>
      </defs>
      {/* tabung knalpot (di belakang pelat buritan) */}
      <rect x={0.08} y={-2.32} width={0.13} height={0.62} fill="#3b3226" /><rect x={0.05} y={-2.36} width={0.19} height={0.06} fill="#2a241c" />
      {/* roda baris dalam */}
      {[1.3, 1.9, 2.5, 3.1, 3.7, 4.3, 4.9].map((wx, i) => <Wheel key={"i" + i} x={wx} z={0.44} r={0.4} dist={dist} col="#4b4636" rim="#22211b" holes={0} />)}
      <Track a={[0.42, 0.8, 0.36]} b={[5.86, 0.96, 0.43]} g0={0.62} g1={5.55} top={0.9} dist={dist} sagPts={[[5.5, 0.9 + 0.01], [3.4, 0.88], [1.0, 0.88]]} />
      {/* roda baris luar (tumpang tindih khas Tiger) */}
      {[1.0, 1.6, 2.2, 2.8, 3.4, 4.0, 4.6, 5.2].filter((_, i) => i % 2 === 0).map((wx, i) => <Wheel key={"o" + i} x={wx} z={0.44} r={0.4} dist={dist} col={base} rim="#2b2a24" holes={8} hub="#4a4434" />)}
      {[1.0, 1.6, 2.2, 2.8, 3.4, 4.0, 4.6, 5.2].filter((_, i) => i % 2 === 1).map((wx, i) => <Wheel key={"m" + i} x={wx} z={0.44} r={0.4} dist={dist} col="#958457" rim="#2b2a24" holes={8} hub="#4a4434" />)}
      {broken < 0.5 ? <Wheel x={5.86} z={0.96} r={0.42} dist={dist} col="#4a4434" teeth rim="#24231d" /> :
        <g transform={`translate(5.9 -0.7) rotate(${F(30 * broken)})`}><Wheel x={0} z={0} r={0.42} dist={0} col="#3a3529" teeth rim="#1a1914" /></g>}
      <Wheel x={0.42} z={0.8} r={0.36} dist={dist} col="#4a4434" holes={6} />
      {/* lambung + turret */}
      <path d={pz(hull)} fill={base} />
      <path d={pz(turret)} fill={base} />
      <Camo seed={7} x0={0} x1={6.3} z0={0.6} z1={2.9} cols={[ol, br, ol]} n={16} clip={id + "c"} />
      <g clipPath={`url(#${id}c)`}><rect x={-0.1} y={-3} width={6.6} height={2.5} fill={`url(#${id}z)`} /></g>
      <path d={pz(hull)} fill="url(#shade)" /><path d={pz(turret)} fill="url(#shade)" />
      {/* spatbor + garis las */}
      <path d={pz([[-0.05, 1.06], [6.32, 1.06], [6.32, 1.1], [-0.05, 1.1]])} fill="#3d3627" opacity={0.85} />
      <path d={pz([[0.5, 1.22], [5.2, 1.2]], false)} stroke="#2d281f" strokeWidth={0.035} fill="none" />
      <path d={pz([[5.35, 1.42], [5.75, 1.42], [5.75, 1.62], [5.35, 1.62]])} fill="#3b3426" opacity={0.6} />
      {/* Balkenkreuz kecil di lambung (satu-satunya lambang) */}
      <g transform="translate(3.05 -1.47)"><rect x={-0.2} y={-0.06} width={0.4} height={0.12} fill="#f1efe8" /><rect x={-0.06} y={-0.2} width={0.12} height={0.4} fill="#f1efe8" /><rect x={-0.16} y={-0.035} width={0.32} height={0.07} fill="#16150f" /><rect x={-0.035} y={-0.16} width={0.07} height={0.32} fill="#16150f" /></g>
      {/* kotak simpan belakang turret (Rommelkiste) */}
      <path d={sz([[1.42, 2.1], [1.95, 2.08], [1.97, 2.68], [1.45, 2.66]])} fill="#94845c" /><path d={sz([[1.42, 2.1], [1.95, 2.08], [1.97, 2.68], [1.45, 2.66]])} fill="url(#shade)" />
      {/* kupola komandan */}
      <path d={pz([[2.14, 2.82], [2.18, 3.0], [2.76, 3.0], [2.8, 2.82]])} fill="#8c7c55" /><path d={pz([[2.2, 2.92], [2.74, 2.92]], false)} stroke="#1e1c16" strokeWidth={0.03} />
      {/* rantai cadangan di sisi turret */}
      {[0, 1, 2].map((i) => <rect key={i} x={4.0 + i * 0.17} y={-2.68} width={0.14} height={0.5} fill="#3d3a30" stroke="#1d1b16" strokeWidth={0.015} />)}
      {/* mantlet + laras KwK 36 L/56 (recoil 0,58 m) */}
      <g transform={`rotate(${F(-elev)} 4.75 -2.36)`}>
        <g transform={`translate(${F(-rec * 0.58)} 0)`}>
          <path d={pz([[5.0, 2.36 + 0.115], [7.98, 2.36 + 0.085], [7.98, 2.36 - 0.085], [5.0, 2.36 - 0.115]])} fill="#8f7f58" />
          <path d={pz([[5.0, 2.36 + 0.115], [7.98, 2.36 + 0.085], [7.98, 2.36 - 0.085], [5.0, 2.36 - 0.115]])} fill="url(#barrel)" />
          <path d={pz([[7.98, 2.36 + 0.17], [8.45, 2.36 + 0.16], [8.45, 2.36 - 0.16], [7.98, 2.36 - 0.17]])} fill="#6d6146" />
          <rect x={8.12} y={-2.36 - 0.17} width={0.06} height={0.34} fill="#1b1914" /><rect x={8.3} y={-2.36 - 0.16} width={0.05} height={0.32} fill="#1b1914" />
        </g>
        <path d={sz([[4.6, 2.02], [4.95, 2.0], [5.08, 2.12], [5.1, 2.6], [4.98, 2.72], [4.6, 2.74]])} fill="#9b8a60" />
        <path d={sz([[4.6, 2.02], [4.95, 2.0], [5.08, 2.12], [5.1, 2.6], [4.98, 2.72], [4.6, 2.74]])} fill="url(#shade)" />
      </g>
      {/* kotoran & debu bawah */}
      <path d={pz([[0, 0.62], [6.3, 0.62], [6.3, 1.3], [0, 1.3]])} fill="#3a3122" opacity={0.18} />
    </g></Frame>
  );
};

// =============================================================== CROMWELL (A27M)
export const CROM_L = 6.35;
export const Cromwell: React.FC<{ x: number; y: number; k: number; dir?: number; dist?: number; pitch?: number; lift?: number; op?: number; burnt?: number; id?: string; rec?: number }> = ({ x, y, k, dir = 1, dist = 0, pitch = 0, lift = 0, op = 1, burnt = 0, rec = 0, id = "cr" }) => {
  const L = CROM_L, base = burnt > 0 ? mix("#545539", "#2a2722", burnt) : "#545539";
  const hull: P[] = [[0, 0.62], [0, 1.85], [6.22, 1.85], [6.33, 1.8], [6.33, 1.05], [6.05, 0.62]];
  const tur: P[] = [[2.42, 1.85], [2.38, 2.52], [2.5, 2.58], [4.78, 2.58], [4.86, 2.5], [4.86, 1.85]];
  return (
    <Frame x={x} y={y} k={k} dir={dir} L={L} pitch={pitch} lift={lift} op={op}>
      <Track a={[0.4, 0.78, 0.37]} b={[5.95, 0.72, 0.34]} g0={0.7} g1={5.7} top={0.88} dist={dist} sagPts={[[5.6, 0.86], [4.78, 0.8], [4.25, 0.86], [3.72, 0.8], [3.2, 0.86], [2.68, 0.8], [2.15, 0.86], [1.6, 0.8], [1.05, 0.86]]} />
      {[1.05, 2.15, 3.2, 4.25, 5.3].map((wx, i) => <Wheel key={i} x={wx} z={0.44} r={0.41} dist={dist} col={mix("#4d4e35", "#222222", burnt * 0.7)} holes={0} hub="#2a2a20" />)}
      <Wheel x={0.4} z={0.78} r={0.37} dist={dist} teeth col="#3f3f2c" /><Wheel x={5.95} z={0.72} r={0.34} dist={dist} col="#3f3f2c" />
      <path d={pz(hull)} fill={base} /><path d={pz(hull)} fill="url(#shade)" />
      <path d={pz([[-0.04, 1.0], [6.38, 1.0], [6.38, 1.06], [-0.04, 1.06]])} fill="#2f3022" />
      {[[0.5, 1.3], [1.4, 1.3]].map(([a], i) => <rect key={i} x={a} y={-1.62} width={0.8} height={0.42} fill={mix("#5b5c41", "#222222", burnt)} stroke="#2a2b1f" strokeWidth={0.025} />)}
      <path d={pz([[5.95, 1.62], [6.3, 1.62], [6.3, 1.74], [5.95, 1.74]])} fill="#1c1c15" />
      <path d={pz([[-0.18, 1.2], [0, 1.2], [0, 1.78], [-0.18, 1.7]])} fill={mix("#45462f", "#1d1c18", burnt)} />
      <g transform={`translate(${F(-rec * 0.4)} 0)`}><path d={pz([[5.18, 2.25], [6.62, 2.24], [6.62, 2.13], [5.18, 2.12]])} fill={mix("#4a4b33", "#1d1c18", burnt)} /><rect x={6.55} y={-2.265} width={0.1} height={0.15} fill="#2d2e21" /></g>
      <path d={pz([[4.84, 1.95], [5.2, 1.97], [5.22, 2.42], [4.84, 2.45]])} fill={mix("#4a4b33", "#1d1c18", burnt)} />
      <path d={pz(tur)} fill={base} /><path d={pz(tur)} fill="url(#shade)" />
      <path d={pz([[3.0, 2.58], [3.05, 2.8], [3.5, 2.8], [3.55, 2.58]])} fill={mix("#4a4b33", "#1d1c18", burnt)} />
      {burnt < 0.5 && <path d={`M2.6,-2.58 Q2.55,${F(-3.3 - 0.04 * Math.sin(dist * 3))} 2.5,-4.0`} stroke="#151510" strokeWidth={0.02} fill="none" />}
      {burnt > 0 && <path d={pz(hull)} fill="#000" opacity={0.35 * burnt} />}
    </Frame>
  );
};
function mix(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * c01(k)).toString(16).padStart(2, "0")).join("");
}
export { mix };

// =============================================================== SHERMAN FIREFLY (VC, meriam 17-pdr)
export const FF_L = 5.89;
export const Firefly: React.FC<{ x: number; y: number; k: number; dir?: number; dist?: number; pitch?: number; lift?: number; op?: number; burnt?: number; rec?: number; id?: string }> = ({ x, y, k, dir = 1, dist = 0, pitch = 0, lift = 0, op = 1, burnt = 0, rec = 0 }) => {
  const L = FF_L, base = mix("#58573b", "#26231e", burnt), dk = mix("#45452f", "#1b1a16", burnt);
  const hull: P[] = [[0, 0.62], [0.05, 1.95], [5.05, 1.95], [5.85, 1.12], [5.9, 0.95], [5.75, 0.6], [5.4, 0.5], [0.4, 0.55]];
  const tur: P[] = [[1.98, 1.95], [1.95, 2.5], [2.2, 2.74], [3.6, 2.77], [4.05, 2.62], [4.22, 2.3], [4.22, 1.95]];
  return (
    <Frame x={x} y={y} k={k} dir={dir} L={L} pitch={pitch} lift={lift} op={op}>
      <Track a={[0.28, 0.44, 0.28]} b={[5.55, 0.8, 0.35]} g0={0.45} g1={4.95} top={1.0} dist={dist} sagPts={[[5.2, 1.0], [4.6, 1.02], [2.95, 1.02], [1.3, 1.02], [0.5, 0.8]]} />
      {[1.2, 2.85, 4.5].map((bx, i) => <g key={i}>
        <path d={pz([[bx - 0.5, 0.55], [bx + 0.5, 0.55], [bx + 0.3, 0.85], [bx - 0.3, 0.85]])} fill={dk} />
        <Wheel x={bx - 0.33} z={0.27} r={0.26} dist={dist} col={dk} holes={5} /><Wheel x={bx + 0.33} z={0.27} r={0.26} dist={dist} col={dk} holes={5} />
        <Wheel x={bx + 0.1} z={0.93} r={0.1} dist={dist} col={dk} />
      </g>)}
      <Wheel x={5.55} z={0.8} r={0.35} dist={dist} teeth col={dk} /><Wheel x={0.28} z={0.44} r={0.28} dist={dist} col={dk} />
      <path d={pz(hull)} fill={base} /><path d={pz(hull)} fill="url(#shade)" />
      <path d={pz([[4.95, 1.95], [5.0, 2.08], [5.35, 2.08], [5.42, 1.95]])} fill={dk} />
      <path d={pz([[1.35, 2.0], [1.98, 2.0], [1.98, 2.52], [1.38, 2.48]])} fill={base} /><path d={pz([[1.35, 2.0], [1.98, 2.0], [1.98, 2.52], [1.38, 2.48]])} fill="url(#shade)" />
      <g transform={`translate(${F(-rec * 0.5)} 0)`}>
        <path d={pz([[4.4, 2.33 + 0.075], [7.5, 2.33 + 0.062], [7.5, 2.33 - 0.062], [4.4, 2.33 - 0.075]])} fill={base} />
        <path d={pz([[4.4, 2.33 + 0.075], [7.5, 2.33 + 0.062], [7.5, 2.33 - 0.062], [4.4, 2.33 - 0.075]])} fill="url(#barrel)" />
        <path d={pz([[6.2, 2.33 + 0.068], [6.9, 2.33 + 0.065], [6.9, 2.33 - 0.065], [6.2, 2.33 - 0.068]])} fill="#c9c3a8" opacity={0.55 * (1 - burnt)} />
        <path d={pz([[7.5, 2.33 + 0.1], [7.77, 2.33 + 0.1], [7.77, 2.33 - 0.1], [7.5, 2.33 - 0.1]])} fill={dk} />
      </g>
      <path d={sz([[4.15, 2.05], [4.38, 2.08], [4.46, 2.3], [4.38, 2.52], [4.15, 2.56]])} fill={dk} />
      <path d={sz(tur)} fill={base} /><path d={sz(tur)} fill="url(#shade)" />
      <path d={pz([[2.6, 2.7], [2.65, 2.86], [3.1, 2.86], [3.15, 2.71]])} fill={dk} />
      {burnt < 0.5 && <path d={`M1.5,-2.5 Q1.46,-3.2 1.42,-3.9`} stroke="#151510" strokeWidth={0.025} fill="none" />}
      {/* bintang putih Sekutu kecil di lambung */}
      {burnt < 0.4 && <path d="M2.9,-1.66 l0.07,0.2 0.21,0 -0.17,0.13 0.07,0.2 -0.18,-0.12 -0.18,0.12 0.07,-0.2 -0.17,-0.13 0.21,0z" fill="#e8e4d4" opacity={0.75} />}
    </Frame>
  );
};

// =============================================================== HALF-TRACK M5 (Rifle Brigade) & UNIVERSAL CARRIER
export const HT_L = 6.2;
export const HalfTrack: React.FC<{ x: number; y: number; k: number; dir?: number; dist?: number; op?: number; burnt?: number; crew?: number; red?: boolean; pitch?: number; lift?: number }> = ({ x, y, k, dir = 1, dist = 0, op = 1, burnt = 0, crew = 0, red = false, pitch = 0, lift = 0 }) => {
  const L = HT_L, base = mix("#55563b", "#24221d", burnt), dk = mix("#3f402c", "#161511", burnt);
  return (
    <Frame x={x} y={y} k={k} dir={dir} L={L} op={op} pitch={pitch} lift={lift}>
      <Track a={[0.55, 0.42, 0.3]} b={[3.2, 0.44, 0.31]} g0={0.65} g1={3.05} top={0.78} dist={dist} />
      {[1.15, 1.6, 2.05, 2.5].map((wx, i) => <Wheel key={i} x={wx} z={0.2} r={0.19} dist={dist} col={dk} />)}
      <Wheel x={3.2} z={0.44} r={0.31} dist={dist} teeth col={dk} /><Wheel x={0.55} z={0.42} r={0.3} dist={dist} col={dk} />
      {/* kotak belakang terbuka */}
      {crew > 0 && [0.7, 1.4, 2.1, 2.8].map((cx, i) => <ellipse key={i} cx={cx} cy={-2.08} rx={0.2} ry={0.12} fill="#2c2d22" opacity={crew} />)}
      <path d={pz([[0, 0.85], [0, 1.94], [0.1, 2.0], [3.95, 2.0], [3.95, 0.85]])} fill={base} />
      <path d={pz([[0, 0.85], [0, 2.0], [3.95, 2.0], [3.95, 0.85]])} fill="url(#shade)" />
      <path d={pz([[0, 1.88], [3.95, 1.88]], false)} stroke={dk} strokeWidth={0.04} />
      {/* kabin + kaca lapis baja dilipat */}
      <path d={pz([[3.95, 0.9], [3.95, 2.02], [4.38, 2.02], [4.62, 1.72], [4.62, 0.9]])} fill={base} />
      <path d={pz([[4.3, 2.02], [4.62, 2.02], [4.62, 2.1], [4.3, 2.1]])} fill={dk} />
      {/* kap mesin + radiator berkisi + rol penolong */}
      <path d={pz([[4.6, 1.05], [4.6, 1.74], [5.95, 1.62], [6.08, 1.55], [6.08, 0.82], [4.6, 0.9]])} fill={base} />
      <path d={pz([[4.6, 1.05], [4.6, 1.74], [5.95, 1.62], [6.08, 1.55], [6.08, 0.82]])} fill="url(#shade)" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={6.0} y1={-0.92 - i * 0.11} x2={6.08} y2={-0.92 - i * 0.11} stroke={dk} strokeWidth={0.03} />)}
      <rect x={6.05} y={-0.88} width={0.32} height={0.3} rx={0.12} fill={dk} />
      <path d={sz([[4.5, 0.9], [4.8, 1.08], [5.4, 1.12], [5.9, 0.98], [5.95, 0.88]])} fill={dk} />
      <Wheel x={5.15} z={0.46} r={0.46} dist={dist} col="#232320" hub="#4d4e3a" holes={6} rim="#121210" />
      {red && burnt < 0.6 && <g transform="translate(2.0 -1.42)"><rect x={-0.34} y={-0.34} width={0.68} height={0.68} fill="#e9e6da" /><rect x={-0.24} y={-0.08} width={0.48} height={0.16} fill="#b52b22" /><rect x={-0.08} y={-0.24} width={0.16} height={0.48} fill="#b52b22" /></g>}
    </Frame>
  );
};
export const CAR_L = 3.65;
export const Carrier: React.FC<{ x: number; y: number; k: number; dir?: number; dist?: number; op?: number; burnt?: number }> = ({ x, y, k, dir = 1, dist = 0, op = 1, burnt = 0 }) => {
  const L = CAR_L, base = mix("#56573c", "#24221d", burnt), dk = mix("#3f402c", "#161511", burnt);
  return (
    <Frame x={x} y={y} k={k} dir={dir} L={L} op={op}>
      <Track a={[0.25, 0.42, 0.24]} b={[3.1, 0.42, 0.24]} g0={0.4} g1={2.95} top={0.62} dist={dist} />
      {[0.85, 1.55, 2.35].map((wx, i) => <Wheel key={i} x={wx} z={0.29} r={0.29} dist={dist} col={dk} holes={5} />)}
      <path d={pz([[0, 0.45], [0, 1.15], [2.45, 1.15], [2.5, 1.42], [3.25, 1.42], [3.65, 0.75], [3.45, 0.42]])} fill={base} />
      <path d={pz([[0, 0.45], [0, 1.15], [2.45, 1.15], [2.5, 1.42], [3.25, 1.42], [3.65, 0.75], [3.45, 0.42]])} fill="url(#shade)" />
      <path d={pz([[-0.05, 0.7], [3.55, 0.7]], false)} stroke={dk} strokeWidth={0.05} />
    </Frame>
  );
};

// =============================================================== QF 6-PDR (meriam anti-tank Inggris) + kru siluet
export const SixPdr: React.FC<{ x: number; y: number; k: number; dir?: number; rec?: number; op?: number }> = ({ x, y, k, dir = 1, rec = 0, op = 1 }) => (
  <Frame x={x} y={y} k={k} dir={dir} L={0} op={op}>
    <path d={pz([[0.1, 0.42], [-2.6, 0.04], [-2.75, 0.0], [-2.7, 0.12], [0.05, 0.55]])} fill="#3d3e2b" />
    <g transform={`translate(${F(-rec * 0.5)} 0)`}>
      <path d={pz([[-0.95, 0.76], [-0.35, 0.76], [-0.35, 1.0], [-0.95, 1.0]])} fill="#33342a" />
      <path d={pz([[-0.35, 0.88 + 0.075], [2.3, 0.88 + 0.055], [2.3, 0.88 - 0.055], [-0.35, 0.88 - 0.075]])} fill="#4e4f36" />
      <path d={pz([[-0.35, 0.88 + 0.075], [2.3, 0.88 + 0.055], [2.3, 0.88 - 0.055], [-0.35, 0.88 - 0.075]])} fill="url(#barrel)" />
      <path d={pz([[2.25, 0.88 + 0.09], [2.48, 0.88 + 0.09], [2.48, 0.88 - 0.09], [2.25, 0.88 - 0.09]])} fill="#33342a" />
    </g>
    <path d={pz([[0.06, 0.16], [0.42, 0.2], [0.36, 1.08], [0.12, 1.32], [-0.02, 1.3], [0.1, 1.08], [0.04, 0.95]])} fill="#4b4c34" />
    <path d={pz([[0.06, 0.16], [0.42, 0.2], [0.36, 1.08], [0.12, 1.32], [-0.02, 1.3]])} fill="url(#shade)" />
    <path d={pz([[0.36, 1.08], [0.12, 1.32]])} stroke="#6a6b4c" strokeWidth={0.03} fill="none" />
    <Wheel x={0} z={0.42} r={0.42} dist={0} col="#262620" hub="#4c4d38" holes={6} rim="#121210" />
  </Frame>
);

/** figur siluet tanpa wajah (meter). pose: stand | kneel | run | crouch. helm: uk | de */
export const Figure: React.FC<{ x: number; y: number; k: number; dir?: number; pose?: string; ph?: number; helm?: "uk" | "de" | "none"; col?: string; op?: number }> = ({ x, y, k, dir = 1, pose = "stand", ph = 0, helm = "uk", col = "#14140f", op = 1 }) => {
  const s = Math.sin(ph), c = Math.cos(ph);
  let hip: P = [0, 0.95], neck: P = [0.05, 1.48], kn1: P = [0.05, 0.5], ft1: P = [0.02, 0], kn2: P = [-0.05, 0.5], ft2: P = [-0.04, 0], hand1: P = [0.2, 1.0], hand2: P = [-0.1, 1.0];
  if (pose === "kneel") { hip = [0, 0.55]; neck = [0.12, 1.08]; kn1 = [0.35, 0.45]; ft1 = [0.35, 0]; kn2 = [-0.1, 0.03]; ft2 = [-0.45, 0.02]; hand1 = [0.45, 0.85]; hand2 = [0.3, 0.75]; }
  if (pose === "crouch") { hip = [0, 0.7]; neck = [0.28, 1.15]; kn1 = [0.3, 0.42]; ft1 = [0.15, 0]; kn2 = [-0.15, 0.35]; ft2 = [-0.3, 0]; hand1 = [0.5, 0.8]; hand2 = [0.4, 0.75]; }
  if (pose === "run") { hip = [0, 0.95 + 0.04 * Math.abs(s)]; neck = [0.2, 1.45]; kn1 = [0.22 * s + 0.1, 0.55]; ft1 = [0.42 * s, 0.05 + 0.12 * Math.max(0, c)]; kn2 = [-0.22 * s + 0.1, 0.55]; ft2 = [-0.42 * s, 0.05 + 0.12 * Math.max(0, -c)]; hand1 = [0.35 * -s + 0.15, 1.05]; hand2 = [0.35 * s + 0.15, 1.05]; }
  const head: P = [neck[0] + 0.06, neck[1] + 0.17];
  const L = (a: P, b: P, w: number) => <line x1={F(a[0])} y1={F(-a[1])} x2={F(b[0])} y2={F(-b[1])} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g transform={`translate(${F(x)} ${F(y)}) scale(${F(dir * k)} ${F(k)})`} opacity={op}>
      {L(hip, kn1, 0.15)}{L(kn1, ft1, 0.13)}{L(hip, kn2, 0.15)}{L(kn2, ft2, 0.13)}
      {L(hip, neck, 0.3)}{L(neck, hand1, 0.1)}{L(neck, hand2, 0.1)}
      <circle cx={F(head[0])} cy={F(-head[1])} r={0.11} fill={col} />
      {helm === "uk" && <ellipse cx={F(head[0])} cy={F(-head[1] - 0.06)} rx={0.2} ry={0.05} fill={col} />}
      {helm === "de" && <path d={`M${F(head[0] - 0.15)},${F(-head[1] + 0.02)} Q${F(head[0])},${F(-head[1] - 0.24)} ${F(head[0] + 0.15)},${F(-head[1] + 0.02)} Z`} fill={col} />}
    </g>
  );
};

// =============================================================== LINGKUNGAN (koordinat layar, px)
/** bocage: tanggul tanah + pagar semak tebal, DIJANGKAR KE DUNIA (px dunia). Bungkus dengan translate(-off) supaya tekstur ikut bergeser.
 *  wx0..wx1 = rentang dunia yang perlu digambar. depth 0 (dekat) .. 1 (jauh) → tint kabut. */
const hsh = (i: number, s: number) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const Hedge: React.FC<{ wx0: number; wx1: number; y: number; h: number; seed: number; depth?: number; bank?: number; trees?: number; shake?: number; haze?: string; gaps?: [number, number][] }> = ({ wx0, wx1, y, h, seed, depth = 0, bank = 0.26, trees = 0.3, shake = 0, haze = "#9aa09a", gaps = [] }) => {
  const step = Math.max(18, Math.round(h * 0.22)), i0 = Math.floor((wx0 - 260) / step), i1 = Math.ceil((wx1 + 260) / step);
  const top: P[] = [], tr: { x: number; h: number; w: number }[] = [];
  for (let i = i0; i <= i1; i++) {
    const xx = i * step; let hh = h * (0.78 + 0.22 * hsh(i, seed)) + (hsh(i, seed + 1) < trees * 0.12 ? h * (0.5 + hsh(i, seed + 2) * 0.7) : 0);
    for (const [g0, g1] of gaps) if (xx > g0 && xx < g1) hh = h * 0.05;
    top.push([xx, y - hh + shake * Math.sin(i * 1.7) * h * 0.04]);
    if (hsh(i, seed + 3) < trees * 0.07 && !gaps.some(([g0, g1]) => xx > g0 - 100 && xx < g1 + 100)) tr.push({ x: xx, h: h * (1.6 + hsh(i, seed + 4)), w: h * (0.7 + hsh(i, seed + 5) * 0.5) });
  }
  const X0 = i0 * step, X1 = i1 * step;
  const g = mix("#2f3a24", haze, depth * 0.78), g2 = mix("#4d5e35", haze, depth * 0.72), bk = mix("#3f3a26", haze, depth * 0.78), bk2 = mix("#55603a", haze, depth * 0.75);
  return (
    <g>
      {tr.map((q, i) => <g key={i}><rect x={q.x - q.w * 0.04} y={y - q.h * 0.72} width={q.w * 0.08} height={q.h * 0.72} fill={mix("#2a2418", haze, depth * 0.7)} /><ellipse cx={q.x} cy={y - q.h * 0.78} rx={q.w * 0.55} ry={q.h * 0.36} fill={g} filter="url(#leaf)" /><ellipse cx={q.x - q.w * 0.14} cy={y - q.h * 0.88} rx={q.w * 0.3} ry={q.h * 0.17} fill={g2} opacity={0.55} filter="url(#leaf)" /></g>)}
      <path d={smooth([[X0, y + 60], ...top, [X1, y + 60]])} fill={g} filter="url(#leaf)" />
      <path d={smooth([...top.map(([a, b]) => [a, b + h * 0.1] as P), [X1, y - h * 0.45], [X0, y - h * 0.45]])} fill={g2} opacity={0.4} filter="url(#leaf)" />
      <path d={`M${X0},${F(y - h * bank)} L${X1},${F(y - h * bank)} L${X1},${y + 60} L${X0},${y + 60} Z`} fill={bk} />
      <path d={`M${X0},${F(y - h * bank)} L${X1},${F(y - h * bank)}`} stroke={bk2} strokeWidth={h * 0.1} fill="none" filter="url(#leaf)" opacity={0.85} />
    </g>
  );
};

/** deretan rumah batu Normandia (fasad), skala s, tint kabut depth */
export const Facades: React.FC<{ x0: number; y: number; s: number; seed: number; n?: number; depth?: number; dmg?: number; haze?: string; lit?: number }> = ({ x0, y, s, seed, n = 6, depth = 0, dmg = 0, haze = "#8d8a80", lit = 0 }) => {
  const r = rng(seed); let x = x0; const out: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const w = (190 + r() * 120) * s, h = (230 + r() * 150) * s, roofH = (70 + r() * 70) * s, gable = r() < 0.45;
    const wall = mix(["#b7ab92", "#a99f8a", "#c2b59a", "#9f9582"][i % 4], haze, depth * 0.7), roof = mix("#4c5156", haze, depth * 0.6), sh = mix(["#5a6b72", "#6d5a45", "#56634a"][i % 3], haze, depth * 0.6);
    const fl = Math.max(2, Math.round(h / (120 * s)));
    out.push(<g key={i}>
      {gable ? <path d={`M${F(x)},${F(y - h)} L${F(x + w / 2)},${F(y - h - roofH * 1.4)} L${F(x + w)},${F(y - h)} Z`} fill={roof} /> :
        <path d={`M${F(x - 6 * s)},${F(y - h)} L${F(x + 22 * s)},${F(y - h - roofH)} L${F(x + w - 22 * s)},${F(y - h - roofH)} L${F(x + w + 6 * s)},${F(y - h)} Z`} fill={roof} />}
      <rect x={F(x + w * 0.7)} y={F(y - h - roofH * 1.25)} width={F(22 * s)} height={F(roofH * 0.8)} fill={mix("#6b6156", haze, depth * 0.6)} />
      <rect x={F(x)} y={F(y - h)} width={F(w)} height={F(h)} fill={wall} />
      <rect x={F(x)} y={F(y - h)} width={F(w)} height={F(h)} fill="url(#shade)" opacity={0.8} />
      {Array.from({ length: fl }, (_, f) => { const wy = y - h + (f + 0.3) * h / fl; const nw = Math.max(2, Math.floor(w / (85 * s))); return Array.from({ length: nw }, (_, j) => { const wx = x + (j + 0.5) * w / nw - 17 * s; const isDoor = f === fl - 1 && j === 0; return <g key={f + "-" + j}>
        <rect x={F(wx - 12 * s)} y={F(wy)} width={F(10 * s)} height={F(isDoor ? h / fl * 0.68 : 52 * s)} fill={sh} />
        <rect x={F(wx)} y={F(wy)} width={F(34 * s)} height={F(isDoor ? h / fl * 0.68 : 52 * s)} fill={lit > 0 && r() < 0.3 ? mix("#2a2420", "#e0903a", lit) : "#1f2124"} />
        <rect x={F(wx + 36 * s)} y={F(wy)} width={F(10 * s)} height={F(isDoor ? h / fl * 0.68 : 52 * s)} fill={sh} /></g>; }); })}
      {dmg > 0 && r() < 0.6 && <path d={`M${F(x + w * 0.2)},${F(y - h)} l${F(30 * s)},${F(40 * s)} l${F(-10 * s)},${F(30 * s)} l${F(40 * s)},${F(20 * s)} l${F(-30 * s)},${F(-90 * s)} Z`} fill="#1a1815" opacity={dmg} />}
    </g>);
    x += w + 2 * s;
  }
  return <g>{out}</g>;
};

// =============================================================== EFEK
/** kepulan asap: puff lahir tiap dt sejak t0; arah angin wind (px/s); gelap 0..1 */
export const Smoke: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; wind?: number; rise?: number; dark?: number; n?: number; dt?: number; life?: number; op?: number; seed?: number }> = ({ x, y, t, t0, s = 1, wind = 30, rise = 90, dark = 0.8, n = 14, dt = 0.35, life = 5, op = 1, seed = 1 }) => {
  if (t < t0) return null;
  const r = rng(seed), out: JSX.Element[] = [];
  const total = Math.floor((t - t0) / dt) + 1;
  for (let i = Math.max(0, total - n); i < total; i++) {
    const a = t - t0 - i * dt; if (a < 0 || a > life) continue;
    const jx = Math.sin(i * 12.9898 + seed) * 20 * s, k = a / life;
    const rr = (28 + 110 * Math.pow(k, 0.6)) * s, o = op * Math.min(1, a * 3) * (1 - k) * 0.75;
    const cx = x + jx + wind * a * s, cy = y - rise * Math.pow(a, 0.85) * s;
    const col = mix("#3a3630", "#121110", dark);
    out.push(<ellipse key={i} cx={F(cx)} cy={F(cy)} rx={F(rr * 1.1)} ry={F(rr * 0.9)} fill={col} opacity={F(o)} />);
  }
  r();
  return <g filter="url(#b16)">{out}</g>;
};
/** api berkedip + cahaya */
export const Fire: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; seed?: number }> = ({ x, y, t, t0, s = 1, seed = 1 }) => {
  if (t < t0) return null;
  const k = eout(seg(t, t0, t0 + 0.6));
  return (
    <g>
      <ellipse cx={x} cy={y - 30 * s} rx={180 * s * k} ry={140 * s * k} fill="url(#fireglow)" />
      {Array.from({ length: 7 }, (_, i) => {
        const fx = x + (i - 3) * 16 * s, hh = (60 + 40 * Math.abs(nz(t * 0.6 + i, seed + i))) * s * k, ww = (16 + (i % 3) * 5) * s;
        return <path key={i} d={`M${F(fx - ww)},${F(y)} Q${F(fx - ww * 0.6)},${F(y - hh * 0.6)} ${F(fx + 4 * s * nz(t, i))},${F(y - hh)} Q${F(fx + ww * 0.6)},${F(y - hh * 0.5)} ${F(fx + ww)},${F(y)} Z`} fill={i % 2 ? "#ffb347" : "#ff7a2a"} opacity={0.85} />;
      })}
      {Array.from({ length: 4 }, (_, i) => <path key={"c" + i} d={`M${F(x + (i - 1.5) * 18 * s - 8 * s)},${F(y)} Q${F(x + (i - 1.5) * 18 * s)},${F(y - (30 + 15 * Math.abs(nz(t * 0.8, i + 9))) * s * k)} ${F(x + (i - 1.5) * 18 * s + 8 * s)},${F(y)} Z`} fill="#ffe7a8" opacity={0.85} />)}
    </g>
  );
};
/** kilat moncong (2 frame) + semburan samping rem moncong. ang = arah tembak (deg, 0 = kanan) */
export const Muzzle: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; ang?: number; brake?: boolean }> = ({ x, y, t, t0, s = 1, ang = 0, brake = true }) => {
  const d = t - t0; if (d < 0 || d > 1.8) return null;
  const on = d < 2 / 30;
  const ring = eout(c01(d / 1.2));
  return (
    <g transform={`translate(${F(x)} ${F(y)}) rotate(${F(ang)})`}>
      {on && <g>
        <circle r={260 * s} fill="url(#glow)" />
        <path d={`M0,0 L${F(240 * s)},${F(-34 * s)} L${F(330 * s)},0 L${F(240 * s)},${F(34 * s)} Z`} fill="#fff6d8" />
        <path d={`M0,0 L${F(150 * s)},${F(-70 * s)} L${F(120 * s)},0 L${F(150 * s)},${F(70 * s)} Z`} fill="#ffd27a" opacity={0.9} />
        {brake && <g><path d={`M${F(-10 * s)},0 L${F(-30 * s)},${F(-150 * s)} L${F(15 * s)},${F(-40 * s)} Z`} fill="#ffe3a0" /><path d={`M${F(-10 * s)},0 L${F(-30 * s)},${F(150 * s)} L${F(15 * s)},${F(40 * s)} Z`} fill="#ffe3a0" /></g>}
      </g>}
      <g opacity={F(0.55 * (1 - ring))} filter="url(#b8)">
        <ellipse cx={F(120 * s + 200 * s * ring)} cy={0} rx={F(60 * s + 160 * s * ring)} ry={F(40 * s + 110 * s * ring)} fill="#cfc8b8" />
        {brake && <ellipse cx={0} cy={F(-90 * s * ring)} rx={F(50 * s + 70 * s * ring)} ry={F(40 * s + 60 * s * ring)} fill="#bfb8a8" />}
        {brake && <ellipse cx={0} cy={F(90 * s * ring)} rx={F(50 * s + 70 * s * ring)} ry={F(40 * s + 60 * s * ring)} fill="#bfb8a8" />}
      </g>
    </g>
  );
};
/** hantaman peluru: percikan + bola api + serpihan (parabola gravitasi) */
export const Impact: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; seed?: number; big?: boolean }> = ({ x, y, t, t0, s = 1, seed = 3, big = false }) => {
  const d = t - t0; if (d < 0 || d > 2.4) return null;
  const r = rng(seed), out: JSX.Element[] = [];
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI * (0.1 + 0.8 * r()), v = (300 + 700 * r()) * s, g = 900 * s;
    const px = x + Math.cos(a) * v * d * (r() < 0.5 ? -1 : 1), py = y + Math.sin(a) * v * d + 0.5 * g * d * d;
    if (d < 0.6) out.push(<line key={i} x1={F(px)} y1={F(py)} x2={F(px - Math.cos(a) * 26 * s)} y2={F(py - Math.sin(a) * 26 * s)} stroke="#ffd98a" strokeWidth={F(3 * s)} opacity={F(1 - d / 0.6)} />);
    else if (i < 9) out.push(<rect key={i} x={F(px)} y={F(py)} width={F(9 * s)} height={F(6 * s)} fill="#1a1815" transform={`rotate(${F(d * 400 * (i - 4))} ${F(px)} ${F(py)})`} opacity={F(1 - seg(d, 1.6, 2.4))} />);
  }
  const fb = eout(c01(d / 0.25)), fo = 1 - seg(d, 0.1, big ? 0.9 : 0.6);
  return (
    <g>
      {d < 0.07 && <circle cx={x} cy={y} r={F(300 * s)} fill="url(#glow)" />}
      {fo > 0 && <g opacity={F(fo)}><circle cx={x} cy={F(y - 30 * s * fb)} r={F((big ? 150 : 90) * s * fb)} fill="#ff8a2a" filter="url(#b8)" /><circle cx={x} cy={F(y - 20 * s * fb)} r={F((big ? 80 : 50) * s * fb)} fill="#ffe08a" filter="url(#b4)" /></g>}
      {out}
    </g>
  );
};
/** debu dari tanah (semburan moncong / tank lewat) */
export const Dust: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; dir?: number; op?: number }> = ({ x, y, t, t0, s = 1, dir = 1, op = 0.6 }) => {
  const d = t - t0; if (d < 0 || d > 3.5) return null;
  const k = eout(c01(d / 2.2)), o = op * (1 - c01(d / 3.5));
  return <g filter="url(#b16)" opacity={F(o)}>
    <ellipse cx={F(x + dir * 120 * s * k)} cy={F(y - 40 * s * k)} rx={F(80 * s + 260 * s * k)} ry={F(40 * s + 90 * s * k)} fill="#a39478" />
    <ellipse cx={F(x - dir * 80 * s * k)} cy={F(y - 20 * s * k)} rx={F(60 * s + 160 * s * k)} ry={F(30 * s + 60 * s * k)} fill="#8f8268" />
  </g>;
};
export { sm };
