// lab/v4/infantry/biome.tsx — latar & objek medan per jenis lokasi (LAB SAJA). Satu adegan serbuan, latar diganti sesuai terrain lokasi di peta.
// Semua digambar dari bentuk dasar. Koordinat objek: 1 unit = 1 cm, asal = tanah di kiri objek, y ke bawah (tinggi = negatif).
// Slot tata letak sama untuk semua medan supaya gerak prajurit tetap: cover Soviet A (−500, kawah), B (40), C (900); Jerman D (4600), E (4840), F (5240: posisi MG + G3).
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";
import { At, HouseBack, HouseFront, Rubble, Cart, GardenWall, BurntTree, Pole, Fence, Wire, Skyline, C, HOUSE } from "./town";

const F = (n: number) => Math.round(n * 10) / 10;
const R = (s: number, i: number) => hash(s * 17.3 + i * 2.17);
const path = (p: [number, number][]) => "M" + p.map(([a, b]) => `${F(a)},${F(b)}`).join(" L");

// ───────── objek umum ─────────
/** kawah peluru: bibir belakang (di belakang prajurit) */
export const CraterBack: React.FC<{ w: number; seed: number }> = ({ w, seed }) => {
  const p: [number, number][] = [[-20, 6]]; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([w * u, -22 * Math.pow(Math.sin(Math.PI * u), 0.6) * (0.8 + 0.4 * R(seed, i))]); } p.push([w + 20, 6]);
  return <g><path d={path(p) + " Z"} fill="#7a6b4e" /><ellipse cx={w / 2} cy={10} rx={w * 0.46} ry={16} fill="#3d3323" /><ellipse cx={w / 2} cy={12} rx={w * 0.3} ry={9} fill="#2d261a" />
    {seed % 2 ? <ellipse cx={w * 0.55} cy={13} rx={w * 0.18} ry={4} fill="#5d6466" opacity={0.7} /> : null}</g>;
};
/** kawah: bibir depan tinggi + bongkahan + akar/kayu tercabut (di DEPAN prajurit) */
export const CraterFront: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => {
  const p: [number, number][] = [[-30, 24]]; for (let i = 0; i <= 18; i++) { const u = i / 18; p.push([-30 + (w + 60) * u, 18 - h * Math.pow(Math.sin(Math.PI * u), 0.5) * (0.8 + 0.35 * R(seed, i))]); } p.push([w + 30, 24]);
  const hi = p.map(([a, b]) => [a, b + 10] as [number, number]);
  return <g><path d={path(p) + " Z"} fill="#6f6045" /><path d={path(hi) + " Z"} fill="#5b4e37" />
    <path d={path(p.slice(1, -1).map(([a, b]) => [a, b + 2] as [number, number]))} stroke="#86775a" strokeWidth={3} fill="none" />
    {Array.from({ length: 18 }, (_, i) => { const u = R(seed, i + 30), x = -20 + (w + 40) * u, top = 18 - h * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 30) / (w + 60)))), 0.5) * 0.85, r = 4 + 9 * R(seed, i + 50);
      return <ellipse key={i} cx={F(x)} cy={F(top + 4 + 10 * R(seed, i + 70))} rx={F(r)} ry={F(r * 0.65)} fill={i % 3 ? "#5f5139" : "#82725a"} transform={`rotate(${F((R(seed, i) - 0.5) * 40)},${F(x)},${F(top)})`} />; })}
    <path d={`M${F(w * 0.3)},${F(-h * 0.7)} l16,-26 l5,3 l-13,24 Z M${F(w * 0.32)},${F(-h * 0.72)} q-14,-16 -10,-30`} fill="#4a3c2b" stroke="#4a3c2b" strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => <path key={"g" + i} d={`M${F(w * R(seed, i + 90))},${F(14 - h * 0.6 * R(seed, i + 91))} l-3,-12 m3,12 l4,-10`} stroke="#6e6a3e" strokeWidth={1.6} />)}</g>;
};

/** pinus: batang + tingkat daun bergerigi */
export const Pine: React.FC<{ h: number; seed: number; col?: string; trunk?: string; broken?: boolean }> = ({ h, seed, col = "#3e4a33", trunk = "#4a3b2b", broken }) => {
  const tiers = 7, o: React.ReactNode[] = [<rect key="tr" x={-9} y={-h} width={18} height={h} fill={trunk} />];
  if (broken) return <g>{o}<path d={`M-9,${-h} L-3,${-h - 40} L2,${-h - 12} L9,${-h - 30} L9,${-h} Z`} fill={trunk} /><path d={`M-4,${-h * 0.6} L-60,${-h * 0.7} L-58,${-h * 0.66} Z`} fill={trunk} /></g>;
  for (let i = 0; i < tiers; i++) {
    const y = -h * (0.32 + 0.68 * i / tiers), wdt = (h * 0.22) * (1 - i / tiers * 0.82) * (0.85 + 0.3 * R(seed, i)), th = h * 0.2;
    let d = `M${F(-wdt)},${F(y)}`; const n = 6; for (let k = 0; k <= n; k++) { const u = k / n; d += ` L${F(-wdt + 2 * wdt * u)},${F(y + (k % 2 ? 6 : -4) + 4 * R(seed, i * 9 + k))}`; }
    d += ` L${F(wdt * 0.1)},${F(y - th)} Z`;
    o.push(<path key={i} d={d} fill={mixHex(col, "#1f261b", (i % 2) * 0.18)} />);
  }
  return <g>{o}</g>;
};
/** birch: batang putih bergaris hitam, tajuk tipis */
export const Birch: React.FC<{ h: number; seed: number }> = ({ h, seed }) => <g>
  <path d={`M-7,0 L-5,${-h} L5,${-h} L7,0 Z`} fill="#d8d3c4" />
  {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-6} y={F(-h * R(seed, i))} width={6 + 6 * R(seed, i + 20)} height={2.5} fill="#2b2a26" />)}
  {Array.from({ length: 22 }, (_, i) => { const y = -h * (0.5 + 0.5 * R(seed, i + 40)), sp = 30 + 60 * (1 - (-y / h - 0.5) * 1.4), cx = (R(seed, i + 50) - 0.5) * 2 * sp; return <ellipse key={"l" + i} cx={F(cx)} cy={F(y)} rx={F(12 + 12 * R(seed, i))} ry={F(9 + 7 * R(seed, i + 3))} fill={i % 3 ? "#6b7343" : "#59622f"} opacity={0.92} />; })}
  <path d={`M0,${-h * 0.6} L-50,${-h * 0.75} M0,${-h * 0.7} L45,${-h * 0.86}`} stroke="#bdb6a6" strokeWidth={3} /></g>;
export const Bush: React.FC<{ w: number; seed: number; col?: string }> = ({ w, seed, col = "#55603a" }) => <g>
  {Array.from({ length: 7 }, (_, i) => { const x = w * R(seed, i), r = w * (0.16 + 0.14 * R(seed, i + 9)); return <circle key={i} cx={F(x)} cy={F(-r * 0.7)} r={F(r)} fill={mixHex(col, "#2a3020", R(seed, i + 4) * 0.4)} />; })}</g>;
export const Stump: React.FC<{ seed: number }> = ({ seed }) => <g><path d={`M-22,0 L-18,-48 L-8,-56 L-2,-46 L8,-60 L16,-44 L22,0 Z`} fill="#4b3b2a" /><ellipse cx={0} cy={-46} rx={14} ry={4} fill="#8a6f4e" />{seed % 2 ? <path d="M-22,0 q-18,-4 -30,6 M22,0 q16,-6 26,4" stroke="#4b3b2a" strokeWidth={6} fill="none" /> : null}</g>;
/** batang pohon tumbang (cover): kulit kayu, cabang patah, ujung terpotong */
export const FallenLog: React.FC<{ w: number; d: number; seed: number }> = ({ w, d, seed }) => <g>
  <path d={`M0,2 L0,${-d} Q${w / 2},${-d - 10} ${w},${-d + 8} L${w},2 Z`} fill="#4d3d2b" />
  {Array.from({ length: Math.round(w / 40) }, (_, i) => <path key={i} d={`M${F(20 + i * 40 + 10 * R(seed, i))},${F(-d + 6)} l${F(6 * R(seed, i + 9))},${F(d - 10)}`} stroke="#3a2d20" strokeWidth={2} />)}
  <ellipse cx={w} cy={F(-d / 2 + 4)} rx={8} ry={F(d / 2 + 2)} fill="#9c7f5a" /><ellipse cx={w} cy={F(-d / 2 + 4)} rx={4} ry={F(d / 4)} fill="none" stroke="#7a6242" strokeWidth={1.5} />
  <path d={`M${F(w * 0.35)},${-d} l-20,-50 l6,-2 l18,48 Z M${F(w * 0.7)},${-d + 2} l26,-38 l5,3 l-24,36 Z`} fill="#4d3d2b" />
  <Bush w={70} seed={seed + 3} col="#4f5a36" /></g>;
/** bunker kayu (blindazh): dinding balok + atap tanah + lubang tembak. back = dinding dalam, front = dinding balok depan dengan celah tembak */
export const BunkerBack: React.FC<{ w: number }> = ({ w }) => <g><rect x={0} y={-210} width={w} height={210} fill="#2c261e" /><path d={`M-30,-210 L${w + 60},-210 L${w + 20},-260 L10,-262 Z`} fill="#5e5238" /></g>;
export const BunkerFront: React.FC<{ w: number; seed: number; slit: [number, number] }> = ({ w, seed, slit }) => {
  const o: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) { const y = -i * 24 - 24; if (-y - 24 >= slit[0] && -y <= slit[1]) continue;
    o.push(<g key={i}><rect x={-6} y={y} width={60} height={23} rx={10} fill={i % 2 ? "#5a4631" : "#634e37"} /><ellipse cx={-6} cy={y + 11.5} rx={6} ry={11} fill="#8b6e4c" /></g>); }
  for (let i = 0; i < 4; i++) { const y = -i * 24 - 24; o.push(<rect key={"lf" + i} x={54} y={y} width={F(w - 54 - 30 * R(seed, i))} height={23} rx={10} fill={i % 2 ? "#5a4631" : "#634e37"} />); }   // dinding depan rendah (potong-samping)
  o.push(<path key="roof" d={`M-60,-214 Q${w / 2},-300 ${w + 90},-214 L${w + 90},-206 L-60,-206 Z`} fill="#6b5c40" />, <Bush key="b" w={120} seed={seed} col="#4c5734" />);
  o.push(<g key="r" transform="translate(-40,-214)"><Bush w={90} seed={seed + 2} col="#56603b" /></g>);
  return <g>{o}</g>;
};

/** parit Jerman (padang): parapet tanah + papan revetment + beberapa karung (di DEPAN prajurit yang berdiri di parit) */
export const TrenchFront: React.FC<{ w: number; seed: number }> = ({ w, seed }) => {
  const p: [number, number][] = [[-40, 10]]; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([-40 + (w + 80) * u, -72 - 14 * Math.sin(Math.PI * u) - 8 * R(seed, i)]); } p.push([w + 40, 10]);
  return <g><path d={path(p) + " Z"} fill="#7d6d4c" /><path d={path(p.map(([a, b]) => [a, b * 0.45 + 4] as [number, number])) + " Z"} fill="#685a3e" />
    {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={F(w * 0.15 + i * 30)} cy={F(-78 - 14 * Math.sin(Math.PI * (0.15 + i * 0.1)))} rx={17} ry={10} fill={i % 2 ? "#8a7c5d" : "#7c6f52"} stroke="#5a5040" strokeWidth={1} />)}
    {Array.from({ length: 14 }, (_, i) => <path key={"g" + i} d={`M${F(-30 + (w + 60) * R(seed, i + 9))},${F(-100 - 16 * R(seed, i))} l-4,-16 m4,16 l5,-14 m-5,14 l1,-18`} stroke="#8b8450" strokeWidth={1.6} />)}</g>;
};
export const TrenchBack: React.FC<{ w: number }> = ({ w }) => <g><path d={`M-40,0 L${w + 40},0 L${w + 20},-40 L-20,-36 Z`} fill="#5f5136" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * (w / 4) - 4} y={-60} width={8} height={60} fill="#4c3d2b" />)}<rect x={-20} y={-58} width={w + 40} height={6} fill="#4c3d2b" /></g>;
/** tumpukan jerami (stepa/desa) */
export const Haystack: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => <g>
  <path d={`M0,0 Q${-w * 0.05},${-h * 0.7} ${w * 0.5},${-h} Q${w * 1.05},${-h * 0.7} ${w},0 Z`} fill="#a58c56" />
  {Array.from({ length: 22 }, (_, i) => { const x = w * R(seed, i), y = -h * 0.9 * R(seed, i + 30) * Math.sin(Math.PI * x / w); return <path key={i} d={`M${F(x)},${F(y)} l${F(14 * (R(seed, i + 2) - 0.5))},${F(-10 - 8 * R(seed, i + 3))}`} stroke="#7f6a3e" strokeWidth={1.5} />; })}
  <path d={`M${F(w * 0.5)},${-h} l0,-30`} stroke="#4a3b2a" strokeWidth={4} /><path d={`M0,0 Q${w * 0.5},${-h * 0.35} ${w},0`} fill="#8a7447" opacity={0.6} /></g>;
/** bangkai kendaraan lapis baja generik yang hangus (tanpa tanda/lambang; siluet umum, bukan tipe tertentu) */
export const Wreck: React.FC<{ seed: number }> = ({ seed }) => <g>
  <path d="M0,-30 L20,-95 L330,-95 L360,-40 L345,-10 L15,-10 Z" fill="#3b3833" /><path d="M110,-95 L130,-150 L250,-150 L262,-95 Z" fill="#35322e" />
  <rect x={250} y={-132} width={170} height={12} fill="#2e2c28" transform="rotate(-8,250,-126)" />
  {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={45 + i * 55} cy={-22} r={20} fill="#2a2825" stroke="#46423b" strokeWidth={3} />)}
  <path d="M20,-95 L330,-95" stroke="#5a4a3a" strokeWidth={4} opacity={0.6} /><path d="M140,-150 q30,-20 70,-6" stroke="#6e3f2a" strokeWidth={6} fill="none" opacity={0.5} />
  {seed % 2 ? <path d="M330,-10 L380,6 L300,6 Z" fill="#2a2825" /> : null}</g>;
/** gandum/rumput tinggi stepa (strip di depan, menutup kaki) */
export const TallGrass: React.FC<{ w: number; seed: number; col?: string }> = ({ w, seed, col = "#9c8a52" }) => <g>
  {Array.from({ length: Math.round(w / 6) }, (_, i) => { const x = i * 6 + 4 * R(seed, i), h = 26 + 30 * R(seed, i + 7), b = (R(seed, i + 3) - 0.5) * 16;
    return <path key={i} d={`M${F(x)},4 Q${F(x + b * 0.4)},${F(-h * 0.6)} ${F(x + b)},${F(-h)}`} stroke={mixHex(col, "#5e5230", R(seed, i + 11) * 0.5)} strokeWidth={2} fill="none" />; })}</g>;

/** izba (rumah kayu desa): dinding balok, jendela berbingkai ukir, atap papan/jerami, rusak sebagian. back+front seperti rumah kota */
export const IzbaBack: React.FC<{ w: number }> = ({ w }) => <g><rect x={0} y={-300} width={w} height={300} fill="#2e271f" /><path d={`M-40,-300 L${w / 2},-470 L${w + 40},-300 Z`} fill="#3a3025" /></g>;
export const IzbaFront: React.FC<{ w: number; seed: number; win: [number, number] }> = ({ w, seed, win }) => {
  const o: React.ReactNode[] = [], T = 44;
  // dinding ujung (kiri) dari balok bertumpuk, celah jendela
  for (let i = 0; i < 12; i++) { const y = -i * 25 - 25; if (-y - 25 >= win[0] - 5 && -y <= win[1] + 5) continue;
    o.push(<g key={"g" + i}><rect x={-8} y={y} width={T + 16} height={24} rx={11} fill={i % 2 ? "#6a5238" : "#735a3e"} /><ellipse cx={-8} cy={y + 12} rx={7} ry={11} fill="#97784f" /></g>); }
  o.push(<g key="nal"><path d={`M-16,${-win[1] - 10} h${T + 32} v12 h${-T - 32} Z M-16,${-win[0] - 2} h${T + 32} v12 h${-T - 32} Z`} fill="#c9bfa6" />
    <path d={`M-16,${-win[1] - 10} l${(T + 32) / 2},-22 l${(T + 32) / 2},22 Z`} fill="#b8ad93" /><rect x={T - 4} y={-win[1]} width={5} height={win[1] - win[0]} fill="#3e3022" /></g>);
  // fasad depan: dinding balok rendah (sebagian runtuh) + pagar
  for (let i = 0; i < 4; i++) { const y = -i * 25 - 25, x1 = w - 40 * R(seed, i) - (i > 1 ? 220 * R(seed, i + 5) : 0);
    o.push(<rect key={"f" + i} x={T} y={y} width={F(x1 - T)} height={24} rx={11} fill={i % 2 ? "#6a5238" : "#735a3e"} />); }
  o.push(<path key="corner" d={`M${w - 46},0 L${w - 46},-300 L${w},-300 L${w},0 Z`} fill="#6a5238" />);
  // atap: papan sobek menyisakan rangka
  o.push(<path key="roof" d={`M-50,-298 L${F(w * 0.42)},-462 L${F(w * 0.48)},-455 L-34,-292 Z`} fill="#5d4f3c" />);
  o.push(<g key="raf" stroke="#4a3b2a" strokeWidth={8}>{[0.55, 0.7, 0.85].map((k, i) => <line key={i} x1={F(w * k)} y1={F(-300 - 0)} x2={F(w * 0.5)} y2={-466} />)}</g>);
  o.push(<path key="sm" d={`M-10,${-win[1] - 30} q${T / 2},-50 ${T + 20},-6`} stroke="#1f1b17" strokeWidth={14} fill="none" opacity={0.35} />);
  return <g>{o}</g>;
};
export const Wattle: React.FC<{ w: number; seed: number }> = ({ w, seed }) => <g>
  {Array.from({ length: Math.round(w / 50) + 1 }, (_, i) => <rect key={i} x={i * 50} y={-110 - 10 * R(seed, i)} width={6} height={115} fill="#4d3d2b" transform={`rotate(${F((R(seed, i + 4) - 0.5) * 10)},${i * 50},0)`} />)}
  {Array.from({ length: 7 }, (_, k) => <path key={"w" + k} d={`M0,${-18 - k * 12} ` + Array.from({ length: Math.round(w / 25) }, (_, i) => `Q${i * 25 + 12},${-18 - k * 12 + (i % 2 ? 4 : -4)} ${i * 25 + 25},${-18 - k * 12}`).join(" ")} stroke={k % 2 ? "#7a6446" : "#6a5539"} strokeWidth={4} fill="none" />)}</g>;
/** sumur kerek (zhuravl / shadoof) */
export const Well: React.FC = () => <g><rect x={-40} y={-70} width={80} height={70} fill="#6a5238" /><path d="M-40,-70 h80" stroke="#4a3b2a" strokeWidth={6} />
  <rect x={70} y={-320} width={12} height={320} fill="#4a3b2a" /><line x1={-120} y1={-150} x2={260} y2={-420} stroke="#5d4a34" strokeWidth={9} /><line x1={-110} y1={-150} x2={-110} y2={-70} stroke="#2b2620" strokeWidth={2} /></g>;

// ───────── definisi medan ─────────
export type Ctx = { X: (wx: number) => number; px: number; cx: number; t: number; L: (lane: number) => number; G0: number; HZ: number; W: number; H: number };
type Put = (x: number, node: React.ReactNode, k: string, gy: number) => React.ReactNode;
const put: (c: Ctx) => Put = (c) => (x, node, k, gy) => <At key={k} x={x} px={c.px} X={c.X} gy={gy}>{node}</At>;
/** posisi Jerman yang bisa berubah per medan (G3: lantai atas rumah kota; di medan lain berdiri di tanah di posisi MG) */
export type DePlace = { G2: { x0: number; floor: number }; G3: { x0: number; floor: number }; G1x: number; G4x: number; aim: Record<string, [number, number]> };
export type Biome = {
  id: string; name: string; terrain: string; sky: [string, string]; far: [string, string]; ground: [string, string]; ridge: string; tick: string;
  farLayer: (c: Ctx) => React.ReactNode; back: (c: Ctx) => React.ReactNode[]; front: (c: Ctx) => React.ReactNode[];
  debris?: { from: number; cols: string[] }; de: DePlace;
};
const treeLine = (c: Ctx, par: number, base: number, h: number, col: string, seed: number, k: string, density = 26) => {
  const o: React.ReactNode[] = []; const off = c.cx * c.px / par;
  for (let i = -2; i < density + 2; i++) { const span = c.W + 200, sx = ((((i * span / density - off) % span) + span) % span) - 100, hh = h * (0.7 + 0.6 * R(seed, ((i % density) + density) % density));
    o.push(<path key={k + i} d={`M${F(sx - hh * 0.22)},${base} L${F(sx)},${F(base - hh)} L${F(sx + hh * 0.22)},${base} Z`} fill={col} />); }
  return <g key={k}>{o}<rect x={0} y={base - 2} width={c.W} height={8} fill={col} /></g>;
};
const clouds = (c: Ctx, col: string, op: number) => <g key="cl" opacity={op}>{Array.from({ length: 9 }, (_, i) => { const span = c.W + 700, sx = ((((i * 470 + 37 * hash(i) - c.cx * c.px / 25 - c.t * 4) % span) + span) % span) - 350, y = 80 + 230 * hash(i * 3.3), rx = 170 + 170 * hash(i + 2), ry = 12 + 16 * hash(i + 5);
  return <g key={i}><ellipse cx={sx} cy={y} rx={rx} ry={ry} fill={col} /><ellipse cx={sx + rx * 0.3} cy={y - ry * 0.6} rx={rx * 0.55} ry={ry * 0.9} fill={mixHex(col, "#ffffff", 0.08)} /><ellipse cx={sx - rx * 0.1} cy={y + ry * 0.5} rx={rx * 0.8} ry={ry * 0.45} fill={mixHex(col, "#000000", 0.08)} /></g>; })}</g>;
export { clouds };

const HA = 5240, HA_W = 810;
const TOWN_DE: DePlace = { G2: { x0: HA + 92, floor: 0 }, G3: { x0: HA + 108, floor: HOUSE.FH }, G1x: 5050, G4x: 4775,
  aim: { G1: [5050, 95], G2: [HA + 30, 160], G3: [HA + 30, HOUSE.FH + 160], G4: [4700, 60] } };
const FIELD_DE = (g2: number, g3: number): DePlace => ({ G2: { x0: g2, floor: 0 }, G3: { x0: g3, floor: 0 }, G1x: 5050, G4x: 4775,
  aim: { G1: [5050, 95], G2: [g2 - 60, 140], G3: [g3 - 60, 140], G4: [4700, 60] } });

export const BIOMES: Record<string, Biome> = {
  kota: {
    id: "kota", name: "Pinggiran kota (jalur masuk kota)", terrain: "urban edge / suburb", sky: ["#9d998c", "#cbc4b0"], far: ["#8a8166", "#76694d"], ground: ["#75684c", "#564b35"], ridge: "#857f69", tick: "#4f4632",
    debris: { from: 2800, cols: [C.brick, C.plasterD] }, de: TOWN_DE,
    farLayer: (c) => <g key="far"><Skyline x0={c.W / 2 + (4300 - c.cx) * c.px / 8} W={c.W} base={c.HZ + 16} scale={0.75} t={c.t} /></g>,
    back: (c) => { const p = put(c), G = c.G0; return [
      p(6300, <><HouseBack w={800} seed={21} /><HouseFront w={800} seed={22} /></>, "hb", G - 10), p(HA, <HouseBack w={HA_W} seed={11} />, "hab"  , G - 6),
      p(-500, <CraterBack w={270} seed={7} />, "cb", c.L(1)), p(1350, <BurntTree h={420} seed={3} />, "tree", G - 4), p(2000, <Pole h={620} lean={-7} />, "pole", G - 6),
      p(2300, <Fence w={400} seed={5} />, "fence", G - 4), p(3300, <Rubble w={350} h={120} seed={31} />, "shed", G - 4)]; },
    front: (c) => { const p = put(c), L = c.L; return [
      p(HA, <HouseFront w={HA_W} seed={11} />, "haf", c.G0 - 6), p(4250, <Wire w={300} seed={2} />, "wire", L(0) + 4), p(4600, <Rubble w={130} h={70} seed={41} beam={false} />, "rG4", L(2) + 6),
      p(4840, <Rubble w={170} h={78} seed={43} />, "rG1", L(1) + 6), p(-500, <CraterFront w={270} h={58} seed={7} />, "lip", L(2) + 8), p(40, <Cart seed={4} />, "cart", L(1) + 6),
      p(900, <GardenWall w={280} h={100} seed={9} />, "gw", L(1) + 4)]; },
  },
  hutan: {
    id: "hutan", name: "Tepi hutan (pinus & birch)", terrain: "forest / forest edge", sky: ["#8f9488", "#c2c3b2"], far: ["#4e5840", "#4a5038"], ground: ["#5b5a3c", "#3f3f2b"], ridge: "#56604a", tick: "#38391f",
    debris: { from: -4000, cols: ["#6b5a3e", "#4f4a2e"] }, de: FIELD_DE(5330, 5600),
    farLayer: (c) => <g key="far">{treeLine(c, 14, c.HZ + 24, 150, "#7a8173", "tl1", 1, 34)}{treeLine(c, 7, c.HZ + 34, 210, "#4c5642", "tl2", 2, 26)}</g>,
    back: (c) => { const p = put(c), G = c.G0, out: React.ReactNode[] = [];
      // hutan rapat: pohon tiap ±3–5 m (lebih rapat di belakang posisi Jerman), birch sesekali, semak di bawah
      for (let i = 0, x = -3600; x < 8400; i++) { const b = R(41, i) < 0.28, h = 800 + 450 * R(42, i);
        out.push(p(x, b ? <Birch h={h * 0.8} seed={i} /> : <Pine h={h} seed={i} broken={R(43, i) < 0.08} col={R(44, i) < 0.5 ? "#3e4a33" : "#35402c"} />, "pt" + i, G - 8 - 6 * R(45, i)));
        if (R(46, i) < 0.5) out.push(p(x + 60, <Bush w={120 + 80 * R(47, i)} seed={i} col="#4a5534" />, "bu" + i, G - 4));
        x += (x > 4200 ? 260 : 380) + 220 * R(48, i); }
      out.push(p(5240, <BunkerBack w={300} />, "bk", G - 6), p(-500, <CraterBack w={270} seed={8} />, "cb", c.L(1)), p(2200, <Stump seed={1} />, "st", G - 4), p(3200, <Bush w={160} seed={4} />, "bs", G - 4));
      return out; },
    front: (c) => { const p = put(c), L = c.L; return [
      p(5240, <BunkerFront w={300} seed={6} slit={[120, 190]} />, "bkf", c.G0 - 6), p(4600, <FallenLog w={150} d={52} seed={2} />, "lG4", L(2) + 6), p(4840, <FallenLog w={190} d={60} seed={5} />, "lG1", L(1) + 6),
      p(-500, <CraterFront w={270} h={58} seed={8} />, "lip", L(2) + 8), p(40, <FallenLog w={260} d={64} seed={9} />, "log", L(1) + 6), p(900, <g><Stump seed={2} /><g transform="translate(40,0)"><Bush w={220} seed={11} /></g></g>, "bush", L(1) + 4),
      p(1700, <Pine h={1050} seed={12} />, "near", L(2) + 30)]; },
  },
  padang: {
    id: "padang", name: "Padang stepa terbuka", terrain: "open steppe / flat farmland", sky: ["#a7a796", "#d6d0b6"], far: ["#a39466", "#8c7d52"], ground: ["#8d7d50", "#6a5c38"], ridge: "#9a9273", tick: "#6e6136",
    de: FIELD_DE(5300, 5520),
    farLayer: (c) => { const sx = c.W / 2 + (2600 - c.cx) * c.px / 10; return <g key="far">
      <g transform={`translate(${F(sx)},${c.HZ + 20})`} fill="#8f8a78"><rect x={0} y={-70} width={34} height={70} /><path d="M-6,-70 L17,-92 L40,-70 Z" /><g transform="translate(17,-74)">{[0, 90, 180, 270].map((a) => <rect key={a} x={-2} y={-46} width={4} height={46} transform={`rotate(${a + 20})`} />)}</g></g>
      <g transform={`translate(${F(sx + 380)},${c.HZ + 20})`} fill="#8f8a78"><rect x={0} y={-120} width={70} height={120} /><rect x={74} y={-90} width={40} height={90} /></g>
      <path d={`M0,${c.HZ + 18} L${c.W},${c.HZ + 18}`} stroke="#8f8a78" strokeWidth={2} /></g>; },
    back: (c) => { const p = put(c), G = c.G0; return [
      p(-2200, <Haystack w={260} h={240} seed={1} />, "h1", G - 8), p(1500, <Haystack w={240} h={220} seed={2} />, "h2", G - 8), p(2600, <Wreck seed={1} />, "wr", G - 4),
      p(2000, <Pole h={620} lean={4} />, "pole", G - 6), p(4600, <TrenchBack w={1050} />, "tb", G - 6), p(-500, <CraterBack w={270} seed={9} />, "cb", c.L(1)),
      p(-3000, <TallGrass w={9000} seed={3} col="#a59460" />, "gr0", G - 10)]; },
    front: (c) => { const p = put(c), L = c.L; return [
      p(4560, <TrenchFront w={1100} seed={4} />, "tr", L(2) + 8), p(4250, <Wire w={260} seed={3} />, "wire", L(0) + 4),
      p(-500, <CraterFront w={270} h={58} seed={9} />, "lip", L(2) + 8), p(40, <Haystack w={240} h={150} seed={5} />, "hs", L(1) + 10), p(900, <Wreck seed={2} />, "wr2", L(1) + 4),
      p(-3000, <TallGrass w={7000} seed={7} />, "gr", L(2) + 26)]; },
  },
  desa: {
    id: "desa", name: "Desa (izba kayu)", terrain: "village / rural settlement", sky: ["#9c9a8e", "#c9c3ae"], far: ["#7f7a5d", "#6d6648"], ground: ["#6c6043", "#4f4530"], ridge: "#7a7860", tick: "#4a4229",
    debris: { from: 3800, cols: ["#6a5238", "#8a7447"] }, de: FIELD_DE(5332, 5560),
    farLayer: (c) => <g key="far">{treeLine(c, 12, c.HZ + 26, 90, "#7d8070", "tl", 3, 26)}<g transform={`translate(${F(c.W / 2 + (5800 - c.cx) * c.px / 8)},${c.HZ + 24})`} fill="#888371">
      {[0, 160, 300, 470].map((x, i) => <path key={i} d={`M${x},0 L${x},-40 L${x + 55},-80 L${x + 110},-40 L${x + 110},0 Z`} />)}<rect x={590} y={-100} width={30} height={100} /><path d="M584,-100 Q605,-140 626,-100 Z" /></g></g>,
    back: (c) => { const p = put(c), G = c.G0; return [
      p(6400, <><IzbaBack w={560} /><IzbaFront w={560} seed={3} win={[100, 190]} /></>, "iz2", G - 10), p(5240, <IzbaBack w={560} />, "izb", G - 6),
      p(3300, <Well />, "well", G - 4), p(2300, <Wattle w={500} seed={2} />, "wt", G - 4), p(1350, <Birch h={800} seed={4} />, "bi", G - 4), p(-500, <CraterBack w={270} seed={10} />, "cb", c.L(1)),
      p(-2400, <Haystack w={240} h={220} seed={8} />, "hs0", G - 8)]; },
    front: (c) => { const p = put(c), L = c.L; return [
      p(5240, <IzbaFront w={560} seed={1} win={[100, 200]} />, "izf", c.G0 - 6), p(4560, <Wattle w={180} seed={5} />, "wG4", L(2) + 6), p(4840, <><Rubble w={170} h={70} seed={45} beam={false} /><g transform="translate(20,0)"><Wattle w={150} seed={7} /></g></>, "wG1", L(1) + 6),
      p(-500, <CraterFront w={270} h={58} seed={10} />, "lip", L(2) + 8), p(40, <Cart seed={6} />, "cart", L(1) + 6), p(900, <Haystack w={260} h={170} seed={12} />, "hs", L(1) + 8)]; },
  },
};
/** pilih medan dari tag terrain lokasi peta (mis. dari data episode): urban/suburb → kota, forest → hutan, steppe/field → padang, village → desa */
export function biomeFor(terrain: string): Biome {
  const t = terrain.toLowerCase();
  if (/forest|wood|hutan|taiga/.test(t)) return BIOMES.hutan;
  if (/village|desa|rural|farm.?stead/.test(t)) return BIOMES.desa;
  if (/steppe|field|plain|padang|flat|farmland/.test(t)) return BIOMES.padang;
  return BIOMES.kota;
}
void Fence;
