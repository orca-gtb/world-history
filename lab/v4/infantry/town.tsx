// lab/v4/infantry/town.tsx — properti medan "tepi kota" untuk demo serbuan (LAB SAJA).
// Semua digambar dari bentuk dasar (tanpa foto/jiplakan). Koordinat lokal: 1 unit = 1 cm, asal = tanah di kiri objek, y ke bawah (tinggi = negatif).
// Pakai <At x px X gy> untuk menaruh objek di dunia (paralaks 1, ikut kamera).
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const F = (n: number) => Math.round(n * 10) / 10;
const R = (s: number, i: number) => hash(s * 13.7 + i * 1.91);
export const C = {
  brick: "#86573f", brickD: "#6c4432", mortar: "#a2927c", plaster: "#b3a890", plasterD: "#988d77", soot: "#2b2520",
  interior: "#3b342c", interiorD: "#2a251f", wood: "#5d4833", woodD: "#3e3022", woodL: "#7b6247", earth: "#6d5f45", earthD: "#54482f",
  stone: "#857c6c", stoneD: "#655d50", metal: "#3d3b36", ash: "#2f2a24",
};

/** pola bata (userSpaceOnUse ikut skala grup) — taruh sekali di <defs> */
export const TownDefs = () => <>
  <pattern id="brk" width={25} height={15} patternUnits="userSpaceOnUse">
    <rect width={25} height={15} fill={C.brick} /><rect x={0.6} y={0.6} width={11.4} height={6.3} fill={C.brickD} opacity={0.35} />
    <rect x={13.1} y={8.1} width={11.3} height={6.3} fill="#9a6a4f" opacity={0.3} />
    <path d="M0,7.5 H25 M0,15 H25 M0,0 V7.5 M12.5,7.5 V15" stroke={C.mortar} strokeWidth={1.1} />
  </pattern>
  <pattern id="brkD" width={25} height={15} patternUnits="userSpaceOnUse">
    <rect width={25} height={15} fill="#4a3428" /><path d="M0,7.5 H25 M0,15 H25 M0,0 V7.5 M12.5,7.5 V15" stroke="#5e4c3d" strokeWidth={1.1} />
  </pattern>
  <pattern id="plank" width={60} height={14} patternUnits="userSpaceOnUse">
    <rect width={60} height={14} fill={C.wood} /><path d="M0,13.5 H60 M38,0 V14" stroke={C.woodD} strokeWidth={1.2} /><path d="M4,5 q10,-2 22,0 M30,9 q12,2 26,-1" stroke="#4c3a29" strokeWidth={0.7} fill="none" />
  </pattern>
  <linearGradient id="inShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f1b17" stopOpacity={0.75} /><stop offset="0.55" stopColor="#1f1b17" stopOpacity={0.2} /><stop offset="1" stopColor="#1f1b17" stopOpacity={0.45} /></linearGradient>
</>;

export const At: React.FC<{ x: number; px: number; X: (wx: number) => number; gy: number; flip?: boolean; children: React.ReactNode }> = ({ x, px, X, gy, flip, children }) =>
  <g transform={`translate(${F(X(x))},${F(gy)}) scale(${flip ? -px : px},${px})`}>{children}</g>;

/** garis tepi bergerigi (patahan dinding) dari x0 ke x1 di sekitar ketinggian h (cm, positif ke atas) */
const jag = (x0: number, x1: number, h: number, amp: number, seed: number, n = 10) => {
  const p: [number, number][] = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push([x0 + (x1 - x0) * u, -(h + amp * (R(seed, i) - 0.5) * 2 + (i % 2 ? amp * 0.5 : 0))]); } return p; };
const path = (p: [number, number][]) => "M" + p.map(([a, b]) => `${F(a)},${F(b)}`).join(" L");
const rectP = (x: number, y: number, w: number, h: number) => `M${F(x)},${F(y)} h${F(w)} v${F(h)} h${F(-w)} Z`;

/** bekas peluru: lubang gelap + tepi terang (plester terkelupas) */
const Pocks: React.FC<{ x0: number; x1: number; y0: number; y1: number; n: number; seed: number }> = ({ x0, x1, y0, y1, n, seed }) => <g>{Array.from({ length: n }, (_, i) => {
  const x = x0 + (x1 - x0) * R(seed, i * 3), y = y0 + (y1 - y0) * R(seed, i * 3 + 1), r = 1.1 + 1.6 * R(seed, i * 3 + 2);
  return <g key={i}><circle cx={F(x)} cy={F(y)} r={F(r * 2.2)} fill={C.brick} opacity={0.55} /><circle cx={F(x)} cy={F(y)} r={F(r)} fill="#241e19" opacity={0.85} /></g>; })}</g>;

/** plester penuh dengan bagian terkelupas (bata terlihat), dipotong sesuai bentuk dinding `clip` (path d) */
const Plaster: React.FC<{ x0: number; x1: number; y0: number; y1: number; seed: number; col?: string; clip?: string; holes?: number }> = ({ x0, x1, y0, y1, seed, col = C.plaster, clip, holes }) => {
  const n = holes ?? Math.max(2, Math.round((x1 - x0) * (y1 - y0) / 26000)); let d = rectP(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < n; i++) {
    const cx = x0 + (x1 - x0) * R(seed, i * 5), cy = y0 + (y1 - y0) * R(seed, i * 5 + 1), w = 18 + 55 * R(seed, i * 5 + 2), h = 10 + 32 * R(seed, i * 5 + 3);
    const pts: [number, number][] = []; for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, rr = 0.6 + 0.55 * R(seed + i, k); pts.push([cx + Math.cos(a) * w * rr, cy + Math.sin(a) * h * rr]); }
    d += " " + path(pts) + " Z";
  }
  const id = "pc" + seed + "_" + Math.round(x0);
  return <g>{clip && <clipPath id={id}><path d={clip} /></clipPath>}<path d={d} fill={col} fillRule="evenodd" clipPath={clip ? `url(#${id})` : undefined} />
    <path d={d} fill="none" stroke={mixHex(col, "#000000", 0.35)} strokeWidth={1.2} opacity={0.5} clipPath={clip ? `url(#${id})` : undefined} /></g>;
};

/** Rumah bata dua lantai, hancur sebagian, tampak potong-samping. Dinding ujung (gable) di kiri x=0..T, menghadap musuh (kiri).
 *  back = dinding belakang + lantai + balok (digambar SEBELUM prajurit). front = dinding ujung berjendela + sisa fasad (SESUDAH prajurit). */
export const HOUSE = { T: 48, FH: 320, winY0: 95, winY1: 215 };
export const HouseBack: React.FC<{ w: number; seed: number; floors?: number }> = ({ w, seed, floors = 2 }) => {
  const { T, FH } = HOUSE, top = FH * floors + 40, o: React.ReactNode[] = [];
  const back = [...jag(w, T, top - 30, 55, seed, 12)];
  o.push(<path key="bw" d={`M${T},0 L${w},0 L${w},${-top + 20} ` + path(back).replace("M", "L") + " Z"} fill="url(#brkD)" />);
  const bwd = `M${T},0 L${w},0 L${w},${-top + 20} ` + path(back).replace("M", "L") + " Z";
  o.push(<Plaster key="bp" x0={T} x1={w} y0={-top - 80} y1={0} seed={seed + 3} col="#6e6656" clip={bwd} />);
  o.push(<g key="wp" opacity={0.18} clipPath={`url(#pc${seed + 3}_${Math.round(T)})`}>{Array.from({ length: Math.round((w - T) / 30) }, (_, i) => <rect key={i} x={T + i * 30} y={-FH + 30} width={10} height={FH - 60} fill="#4d4a3c" />)}</g>);
  o.push(<rect key="sh" x={T} y={-top - 60} width={w - T} height={top + 60} fill="url(#inShade)" />);
  // bekas lantai atas: balok-balok, papan patah menggantung, ujung balok di dinding belakang
  for (let f = 1; f < floors; f++) {
    const y = -FH * f, gap0 = T + (w - T) * (0.46 + 0.1 * R(seed, f)), gap1 = gap0 + 110;
    o.push(<rect key={"fl" + f} x={T} y={y} width={gap0 - T} height={22} fill="url(#plank)" />, <rect key={"fr" + f} x={gap1} y={y} width={w - gap1} height={22} fill="url(#plank)" />);
    o.push(<path key={"hg" + f} d={`M${F(gap0)},${y + 4} L${F(gap0 + 28)},${y + 70} L${F(gap0 + 40)},${y + 66} L${F(gap0 + 12)},${y + 2} Z M${F(gap1)},${y + 6} L${F(gap1 - 18)},${y + 96} L${F(gap1 - 6)},${y + 98} L${F(gap1 + 10)},${y + 8} Z`} fill={C.woodL} stroke={C.woodD} strokeWidth={1.5} />);
    for (let k = 0; k < 9; k++) { const bx = T + 30 + k * (w - T - 60) / 8; if (bx > gap0 - 10 && bx < gap1 + 10) continue; o.push(<rect key={"je" + f + k} x={F(bx)} y={y + 22} width={14} height={9} fill={C.woodD} />); }
  }
  // pintu di dinding belakang + bingkai foto miring + kertas dinding sobek
  const dx = T + (w - T) * 0.68;
  o.push(<g key="door"><rect x={F(dx)} y={-210} width={90} height={210} fill={C.interiorD} /><path d={rectP(dx - 8, -218, 106, 10)} fill={C.woodD} /><path d={`M${F(dx + 4)},${-206} l40,4 l-6,200 l-34,0 Z`} fill={C.wood} opacity={0.8} /></g>);
  o.push(<g key="pic" transform={`translate(${F(T + (w - T) * 0.3)},${-FH - 190}) rotate(-9)`}><rect width={46} height={34} fill={C.woodD} /><rect x={5} y={5} width={36} height={24} fill="#7d7766" /></g>);
  // usuk atap tersisa di kanan + genteng
  const rx = w - 40;
  o.push(<g key="raf" stroke={C.woodD} strokeWidth={11} strokeLinecap="round">{[0, 1, 2].map((k) => <line key={k} x1={F(rx - k * 70)} y1={-top + 30} x2={F(rx - 120 - k * 70)} y2={-top - 95 - 20 * R(seed, k)} />)}</g>);
  o.push(<path key="tile" d={`M${rx + 20},${-top + 20} L${rx - 60},${-top - 60} L${rx - 40},${-top - 70} L${rx + 30},${-top + 6} Z`} fill="#7a3f2e" />);
  return <g>{o}</g>;
};
export const HouseFront: React.FC<{ w: number; seed: number; floors?: number }> = ({ w, seed, floors = 2 }) => {
  const { T, FH, winY0, winY1 } = HOUSE, top = FH * floors + 40, o: React.ReactNode[] = [];
  // dinding ujung: garis atap pelana patah, lubang jendela tiap lantai (evenodd)
  const peak = top + 170, gab = jag(0, T, 0, 0, seed);
  void gab;
  let d = `M0,0 L0,${-top} L${T * 0.4},${-peak + 60} L${T * 0.55},${-peak + 140} L${T},${-top + 30} L${T},0 Z`;
  for (let f = 0; f < floors; f++) d += " " + rectP(-1, -(FH * f + winY1), T + 2, winY1 - winY0);
  o.push(<path key="g" d={d} fill="url(#brk)" fillRule="evenodd" />);
  o.push(<Plaster key="gp" x0={0} x1={T} y0={-peak} y1={0} seed={seed + 2} clip={d} holes={7} />);
  for (let f = 0; f < floors; f++) {
    const y1 = -(FH * f + winY0), y0 = -(FH * f + winY1);
    o.push(<g key={"wf" + f}><path d={`${rectP(-6, y1, T + 12, 9)} ${rectP(-3, y0 - 14, T + 6, 14)}`} fill={C.stone} /><path d={rectP(-6, y1 + 9, T + 12, 3)} fill={C.stoneD} />
      <path d={`M${T - 6},${y0} l5,0 l0,${winY1 - winY0} l-5,0 Z`} fill={C.woodD} />
      <path d={`M${T - 2},${y0 + 4} l${-34 - 8 * R(seed, f)},${18} l2,6 l${34},-14 Z`} fill={C.wood} /></g>);
    o.push(<path key={"so" + f} d={`M-4,${y0 - 14} q${T / 2},-70 ${T + 8},-10 l0,-50 q-${T / 2},-30 -${T + 8},10 Z`} fill={C.soot} opacity={0.45} />);
  }
  // sisa fasad depan: tembok rendah bergerigi + pilar sudut + ambang lantai atas patah
  const fac = jag(T, w, 72, 28, seed + 9, 14), px = T + (w - T) * 0.52;
  const facD = `M${T},0 ` + path(fac).replace("M", "L") + ` L${w},0 Z`;
  o.push(<path key="fac" d={facD} fill="url(#brk)" />, <Plaster key="fp" x0={T} x1={w} y0={-200} y1={0} seed={seed + 5} clip={facD} />);
  o.push(<path key="pil" d={`M${F(px)},0 L${F(px)},${-FH - 90} L${F(px + 22)},${-FH - 130} L${F(px + 48)},${-FH - 70} L${F(px + 52)},0 Z`} fill="url(#brk)" />);
  const corD = `M${w - 55},0 L${w - 55},${-top + 40} L${w - 30},${-top - 10} L${w},${-top + 60} L${w},0 Z`, pilD = `M${F(px)},0 L${F(px)},${-FH - 90} L${F(px + 22)},${-FH - 130} L${F(px + 48)},${-FH - 70} L${F(px + 52)},0 Z`;
  o.push(<path key="cor" d={corD} fill="url(#brk)" />, <Plaster key="cp" x0={w - 60} x1={w} y0={-top - 20} y1={0} seed={seed + 8} clip={corD} holes={4} />);
  o.push(<Plaster key="pp" x0={px} x1={px + 52} y0={-FH - 140} y1={0} seed={seed + 6} clip={pilD} holes={4} />);
  o.push(<path key="fl" d={`M${T},${-FH} L${F(px - 120)},${-FH} L${F(px - 100)},${-FH + 24} L${T},${-FH + 24} Z M${F(px + 52)},${-FH} L${w - 55},${-FH} L${w - 55},${-FH + 24} L${F(px + 70)},${-FH + 24} Z`} fill={C.stoneD} />);
  o.push(<Pocks key="pk" x0={2} x1={T - 2} y0={-top + 40} y1={-20} n={16} seed={seed + 11} />, <Pocks key="pk2" x0={T} x1={w} y0={-95} y1={-10} n={10} seed={seed + 12} />);
  o.push(<path key="st" d={`M0,0 L${w},0 L${w},6 L0,6 Z`} fill={C.stoneD} />);
  return <g>{o}</g>;
};

/** tumpukan puing bata: gundukan padat (bayangan bawah) + bata/plester di permukaan + balok mencuat */
export const Rubble: React.FC<{ w: number; h: number; seed: number; beam?: boolean }> = ({ w, h, seed, beam = true }) => {
  const o: React.ReactNode[] = []; const top = (u: number) => h * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.75);
  const pts: [number, number][] = [[-6, 4]]; for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push([w * u, -top(u) * (0.86 + 0.28 * R(seed, i))]); } pts.push([w + 6, 4]);
  if (beam) o.push(<path key="bm" d={`M${F(w * 0.28)},${F(-h * 0.4)} L${F(w * 0.72)},${F(-h * 1.55)} L${F(w * 0.72 + 12)},${F(-h * 1.5)} L${F(w * 0.32 + 12)},${F(-h * 0.3)} Z`} fill={C.woodD} />);
  o.push(<path key="m" d={path(pts) + " Z"} fill="#6a5a4c" />, <path key="m2" d={path(pts.map(([a, b]) => [a, b * 0.45 + 2] as [number, number])) + " Z"} fill="#55483b" />);
  const nb = Math.round(w / 5.5);
  for (let i = 0; i < nb; i++) {
    const u = R(seed, i + 40), x = w * u, ty = -top(u) * 0.92, y = ty * (0.15 + 0.85 * Math.pow(R(seed, i + 80), 0.5));
    const a = (R(seed, i + 120) - 0.5) * 50 - (u - 0.5) * 40, kind = R(seed, i + 160);
    const fill = kind < 0.1 ? C.plaster : kind < 0.16 ? C.stone : mixHex(C.brick, R(seed, i + 3) < 0.5 ? "#a87458" : "#5e3a2b", R(seed, i + 7));
    const bw = kind < 0.16 ? 18 + 14 * R(seed, i) : 22, bh = kind < 0.16 ? 10 + 6 * R(seed, i + 1) : 7;
    o.push(<rect key={"b" + i} x={F(x - bw / 2)} y={F(y - bh / 2)} width={F(bw)} height={F(bh)} transform={`rotate(${F(a)},${F(x)},${F(y)})`} fill={fill} stroke="#3a2a20" strokeWidth={0.7} />);
  }
  o.push(<path key="sh" d={`M-10,4 L${w + 10},4 L${w + 4},8 L-4,8 Z`} fill="#2e2720" opacity={0.5} />);
  return <g>{o}</g>;
};

/** gerobak kayu (telega) terbalik miring, satu roda lepas */
export const Cart: React.FC<{ seed: number }> = ({ seed }) => {
  const wheel = (cx: number, cy: number, r: number, k: string, broken = 0) => <g key={k}><circle cx={cx} cy={cy} r={r} fill="none" stroke={C.woodD} strokeWidth={8} />
    {Array.from({ length: 10 }, (_, i) => i < broken ? null : <line key={i} x1={cx} y1={cy} x2={F(cx + Math.cos(i * 0.628) * r)} y2={F(cy + Math.sin(i * 0.628) * r)} stroke={C.wood} strokeWidth={4} />)}
    <circle cx={cx} cy={cy} r={9} fill={C.metal} /></g>;
  return <g>
    <g transform="rotate(-13,120,-40)"><path d={rectP(0, -110, 260, 70)} fill="url(#plank)" stroke={C.woodD} strokeWidth={3} /><path d={rectP(-10, -46, 280, 12)} fill={C.woodD} />
      {[30, 100, 170, 240].map((x) => <rect key={x} x={x} y={-112} width={7} height={72} fill={C.woodD} />)}
      {wheel(60, -10, 52, "w1")}<line x1={-10} y1={-38} x2={-120} y2={-6} stroke={C.wood} strokeWidth={9} /><line x1={-6} y1={-50} x2={-110} y2={-30} stroke={C.wood} strokeWidth={8} /></g>
    <g transform={`translate(255,-8) scale(1,0.32) rotate(${F(20 + 30 * R(seed, 1))})`}>{wheel(0, 0, 54, "w2", 3)}</g>
    <ellipse cx={210} cy={-14} rx={40} ry={16} fill="#8c8166" /><ellipse cx={240} cy={-10} rx={30} ry={12} fill="#7c725a" /><path d="M180,-14 q20,-30 50,-12" stroke="#5b523f" strokeWidth={2} fill="none" />
  </g>;
};

/** bibir kawah peluru (digambar di DEPAN prajurit) + bongkahan tanah */
export const CraterLip: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => {
  const p: [number, number][] = [[0, 20]]; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([w * u, -h * Math.pow(Math.sin(Math.PI * u), 0.55) * (0.85 + 0.3 * R(seed, i)) + 16]); } p.push([w, 20]);
  return <g><path d={path(p) + " Z"} fill={C.earth} /><path d={path(p.map(([a, b]) => [a, b * 0.5 + 10] as [number, number])) + " Z"} fill={C.earthD} />
    {Array.from({ length: 14 }, (_, i) => { const x = w * R(seed, i + 30), r = 5 + 9 * R(seed, i + 50); return <ellipse key={i} cx={F(x)} cy={F(14 - h * 0.7 * Math.sin(Math.PI * x / w) * R(seed, i + 60))} rx={F(r)} ry={F(r * 0.7)} fill={i % 2 ? C.earthD : "#7c6c4f"} />; })}
    <path d={`M${F(w * 0.2)},${F(-h * 0.6)} l12,-18 l6,2 l-10,18 Z`} fill={C.woodD} /></g>;
};
/** lubang kawah (di BELAKANG prajurit, di tanah) */
export const CraterPit: React.FC<{ w: number }> = ({ w }) => <ellipse cx={w / 2} cy={10} rx={w * 0.55} ry={22} fill="#3e3424" opacity={0.85} />;

/** tembok kebun bata rendah, patah di tengah */
export const GardenWall: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => {
  const a = jag(0, w * 0.45, h, 10, seed, 6), b = jag(w * 0.62, w, h, 10, seed + 1, 6);
  return <g><path d={`M0,0 ${path(a).replace("M", "L")} L${F(w * 0.45)},${F(-h * 0.35)} L${F(w * 0.53)},${F(-h * 0.15)} L${F(w * 0.62)},${F(-h * 0.5)} ${path(b).replace("M", "L")} L${w},0 Z`} fill="url(#brk)" />
    <path d={`M0,${-h - 6} h${F(w * 0.42)} v10 h${F(-w * 0.42)} Z`} fill={C.stone} /><Pocks x0={10} x1={w - 10} y0={-h + 10} y1={-10} n={10} seed={seed + 4} />
    <Rubble w={w * 0.3} h={h * 0.3} seed={seed + 2} beam={false} /></g>;
};

/** pohon terbakar: batang hangus, dahan patah, ujung pecah */
export const BurntTree: React.FC<{ h: number; seed: number }> = ({ h, seed }) => <g fill={C.ash}>
  <path d={`M-16,0 L-10,${-h * 0.6} L-14,${-h * 0.8} L-4,${-h} L2,${-h * 0.86} L6,${-h * 0.95} L10,${-h * 0.62} L18,0 Z`} />
  <path d={`M-8,${-h * 0.55} L-70,${-h * 0.72} L-74,${-h * 0.69} L-10,${-h * 0.48} Z M6,${-h * 0.4} L60,${-h * 0.58} L62,${-h * 0.54} L8,${-h * 0.33} Z M-2,${-h * 0.75} L-40,${-h * 0.95} L-37,${-h * 0.96} L0,${-h * 0.7} Z`} />
  <path d={`M-30,4 L-16,-6 L18,-6 L34,4 Z`} fill="#3b332a" /><path d={`M-6,${-h * 0.3} l4,${-h * 0.25}`} stroke="#4a4035" strokeWidth={2} />
  {seed % 2 ? <path d={`M-4,${-h * 0.2} q-6,-10 0,-24 q6,10 0,24`} fill="#4a4035" /> : null}</g>;

/** tiang telegraf miring + palang + isolator, kabel kendur */
export const Pole: React.FC<{ h: number; lean: number }> = ({ h, lean }) => <g transform={`rotate(${lean})`}><rect x={-7} y={-h} width={14} height={h} fill={C.woodD} />
  <rect x={-55} y={-h + 30} width={110} height={10} fill={C.woodD} />{[-48, -20, 20, 48].map((x) => <rect key={x} x={x - 3} y={-h + 20} width={6} height={10} fill="#c9c1ad" />)}
  <path d={`M-48,${-h + 20} q-300,120 -620,40 M48,${-h + 20} q280,150 600,60`} stroke="#2a2620" strokeWidth={1.4} fill="none" /></g>;

/** pagar kayu sisa (beberapa tiang, papan miring) */
export const Fence: React.FC<{ w: number; seed: number }> = ({ w, seed }) => <g>
  {Array.from({ length: Math.round(w / 45) }, (_, i) => { if (R(seed, i) < 0.3) return null; const x = i * 45, a = (R(seed, i + 9) - 0.5) * 30, h = 90 + 40 * R(seed, i + 3);
    return <rect key={i} x={x} y={-h} width={9} height={h} fill={i % 3 ? C.wood : C.woodD} transform={`rotate(${F(a)},${x},0)`} />; })}
  <path d={`M0,-70 L${F(w * 0.55)},-62 L${F(w * 0.55)},-54 L0,-62 Z`} fill={C.woodL} /></g>;

/** rintangan kawat: kuda-kuda Spanyol (rangka X) + gulungan kawat */
export const Wire: React.FC<{ w: number; seed: number }> = ({ w, seed }) => {
  const n = Math.max(2, Math.round(w / 140)), o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const x = 40 + i * (w - 80) / (n - 1); o.push(<g key={i} stroke={C.woodD} strokeWidth={6} strokeLinecap="round"><line x1={x - 45} y1={0} x2={x + 35} y2={-95} /><line x1={x + 45} y1={0} x2={x - 35} y2={-95} /></g>); }
  let d = ""; for (let k = 0; k < 3; k++) { d += `M0,${-30 - k * 25}`; for (let x = 0; x <= w; x += 22) d += ` Q${x + 11},${F(-30 - k * 25 + (x / 22 % 2 ? 14 : -14) + 6 * R(seed, x + k))} ${x + 22},${F(-30 - k * 25)}`; }
  o.push(<path key="wr" d={d} stroke="#2c2924" strokeWidth={1.5} fill="none" />);
  o.push(<line key="bar" x1={0} y1={-70} x2={w} y2={-70} stroke={C.woodD} strokeWidth={7} />);
  return <g>{o}</g>;
};

/** siluet kota jauh (paralaks): atap, cerobong, gereja kubah bawang yang rusak, kolom asap */
export const Skyline: React.FC<{ x0: number; W: number; base: number; scale: number; t: number }> = ({ x0, W, base, scale, t }) => {
  const o: React.ReactNode[] = []; let x = x0;
  for (let i = 0; i < 26; i++) {
    const w = (60 + 70 * R(5, i)) * scale, h = (40 + 55 * R(6, i)) * scale, roof = R(7, i) < 0.55, broken = R(8, i) < 0.4;
    if (x > W + 50) break;
    if (x + w > -50) {
      let d = `M${F(x)},${base} L${F(x)},${F(base - h)}`;
      d += roof && !broken ? ` L${F(x + w / 2)},${F(base - h - 30 * scale)} L${F(x + w)},${F(base - h)}` : broken ? ` L${F(x + w * 0.3)},${F(base - h + 12 * scale)} L${F(x + w * 0.5)},${F(base - h - 8 * scale)} L${F(x + w * 0.8)},${F(base - h + 20 * scale)} L${F(x + w)},${F(base - h + 6 * scale)}` : ` L${F(x + w)},${F(base - h)}`;
      o.push(<path key={i} d={d + ` L${F(x + w)},${base} Z`} fill="#958f7e" />);
      if (R(9, i) < 0.4) o.push(<rect key={"c" + i} x={F(x + w * 0.7)} y={F(base - h - 22 * scale)} width={F(6 * scale)} height={F(22 * scale)} fill="#958f7e" />);
      if (i === 9) { const cx = x + w / 2; o.push(<g key="ch" fill="#8e8877"><rect x={F(cx - 18 * scale)} y={F(base - h - 90 * scale)} width={F(36 * scale)} height={F(90 * scale)} />
        <path d={`M${F(cx - 22 * scale)},${F(base - h - 90 * scale)} Q${F(cx - 26 * scale)},${F(base - h - 140 * scale)} ${F(cx)},${F(base - h - 160 * scale)} L${F(cx + 6 * scale)},${F(base - h - 130 * scale)} L${F(cx + 22 * scale)},${F(base - h - 110 * scale)} L${F(cx + 22 * scale)},${F(base - h - 90 * scale)} Z`} />
        <rect x={F(cx - 1.5 * scale)} y={F(base - h - 182 * scale)} width={F(3 * scale)} height={F(24 * scale)} transform={`rotate(14,${F(cx)},${F(base - h - 160 * scale)})`} /></g>); }
    }
    x += w + 6 * scale * R(10, i);
  }
  // kolom asap kebakaran (bergerak pelan)
  for (const [k, sx] of [[0, 0.22], [1, 0.61]] as const) { const cx = x0 + (x - x0) * sx;
    for (let j = 0; j < 9; j++) { const u = ((j / 9 + t * 0.03) % 1), r = (10 + 34 * u) * scale; o.push(<circle key={"s" + k + j} cx={F(cx + 90 * scale * u * u + 6 * Math.sin(j + t * 0.3))} cy={F(base - 40 * scale - 300 * scale * u)} r={F(r)} fill="#6f6a5e" opacity={F(0.3 * (1 - u))} />); } }
  return <g>{o}</g>;
};
