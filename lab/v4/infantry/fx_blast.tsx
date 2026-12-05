// lab/v4/infantry/fx_blast.tsx — ledakan artileri / roket Katyusha (lab v4). Prosedural, milik sendiri. LAB SAJA.
// Fase per ledakan (a = detik sejak ledak):
//   kilat 0–0,07 · bola api 0–0,35 · gelombang kejut (cincin) 0–0,28 · kolom tanah/bata naik 0–0,5 lalu luruh ±1,6
//   serpihan balistik (gravitasi 980 cm/dtk²) · asap tebal naik-melebar ±7 dtk · bekas hangus/kawah menetap.
// Roket: jejak asap + titik api turun miring dari kiri atas di 0,45 dtk terakhir (arah datang = sisi penyerang).
// Tidak ada gore: korban dilempar & roboh lewat rig MAN (man.ts, Hit.blast); luka = noda kecil.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

export type BlastEv = { t: number; x: number; y: number; kind: "rocket" | "shell" | "bomb"; size: number; mat: "dirt" | "brick" | "wood"; from: -1 | 1 };
type C = { X: (wx: number) => number; px: number; L: (lane: number) => number; t: number };
const F = (n: number) => Math.round(n * 10) / 10;
const MAT = { dirt: ["#5b4d36", "#3f3424", "#7a6a4c"], brick: ["#8b5a45", "#6d4636", "#b9ad97"], wood: ["#5d4a33", "#3d3023", "#8a7556"] };

/** filter lunak untuk asap/api (taruh di <defs>) */
export const BlastDefs = () => <filter id="bsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>;

/** guncangan kamera (piksel) dari semua ledakan yang sudah terjadi */
export function shake(bl: BlastEv[], t: number): [number, number] {
  let x = 0, y = 0;
  for (const b of bl) { const a = t - b.t; if (a < 0 || a > 0.9) continue; const k = 15 * b.size * Math.exp(-a / 0.16);
    x += k * Math.sin(a * 71 + b.x) * 0.7; y += k * Math.sin(a * 93 + b.x * 0.3); }
  return [F(x), F(y)];
}

/** bekas kawah hangus di tanah (gambar di lapisan belakang, sebelum prajurit) */
export function Scorch({ b, c }: { b: BlastEv; c: C }) {
  const a = c.t - b.t; if (a < 0.05 || b.y > 30) return null;
  const gx = c.X(b.x), gy = c.L(1) + 2, r = 150 * b.size * c.px, k = Math.min(1, a / 0.3);
  return <g opacity={0.85 * k}><ellipse cx={gx} cy={gy} rx={r * 1.25} ry={r * 0.2} fill="#2a241c" /><ellipse cx={gx} cy={gy + 1} rx={r * 0.7} ry={r * 0.11} fill="#17130f" />
    {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={gx + (hash(i + b.x) - 0.5) * r * 2.2} cy={gy - r * 0.06 * hash(i * 3 + b.x)} rx={r * (0.12 + 0.12 * hash(i * 5 + b.x))} ry={r * 0.07} fill={MAT[b.mat][1]} />)}</g>;
}

/** roket yang sedang datang (sebelum ledak) */
export function Incoming({ b, c }: { b: BlastEv; c: C }) {
  const a = b.t - c.t; if (b.kind !== "rocket" || a < 0 || a > 0.45) return null;
  const k = a / 0.45, gx = c.X(b.x), gy = c.L(1) - b.y * c.px, dx = -b.from * 1900 * c.px, dy = -1500 * c.px;   // dari sisi penyerang, menukik ±38°
  const hx = gx + dx * k, hy = gy + dy * k, tx = gx + dx * Math.min(1, k + 0.35), ty = gy + dy * Math.min(1, k + 0.35);
  return <g><line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#cfc8b8" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
    <line x1={hx + (tx - hx) * 0.25} y1={hy + (ty - hy) * 0.25} x2={hx} y2={hy} stroke="#fff1c0" strokeWidth={2.2} strokeLinecap="round" />
    <circle cx={hx} cy={hy} r={4} fill="#ffe08a" /></g>;
}

/** bom udara yang sedang jatuh (0,35 dtk terakhir, hampir tegak, sedikit miring searah terbang pembom) */
export function FallingBomb({ b, c }: { b: BlastEv; c: C }) {
  const a = b.t - c.t; if (b.kind !== "bomb" || a < 0 || a > 0.35) return null;
  const gx = c.X(b.x), gy = c.L(1) - b.y * c.px, d = 1400 * c.px * a / 0.35, x = gx - b.from * d * 0.25, y = gy - d, s = c.px * 55;
  return <g transform={`translate(${F(x)},${F(y)}) rotate(${F(90 - b.from * 14)}) scale(${F(s * 10) / 10})`}><ellipse rx={1.1} ry={0.33} fill="#2e3029" /><path d="M-1.1,0 L-1.6,-0.4 L-1.6,0.4 Z" fill="#2e3029" /></g>;
}

/** sisa jejak asap roket setelah ledak (memudar 3 dtk) */
export function Trail({ b, c }: { b: BlastEv; c: C }) {
  const a = c.t - b.t; if (b.kind !== "rocket" || a < 0 || a > 3) return null;
  const gx = c.X(b.x), gy = c.L(1) - b.y * c.px, dx = -b.from * 1900 * c.px, dy = -1500 * c.px, w = 5 + 18 * a;
  return <line x1={gx + dx * 0.15} y1={gy + dy * 0.15 - 20 * a} x2={gx + dx * 0.6} y2={gy + dy * 0.6 - 30 * a} stroke="#bdb6a6" strokeWidth={w} strokeLinecap="round" opacity={0.35 * (1 - a / 3)} />;
}

/** ledakan (lapisan depan, di atas prajurit & perlindungan) */
export function Blast({ b, c }: { b: BlastEv; c: C }) {
  const a = c.t - b.t; if (a < 0 || a > 8) return null;
  const s = b.size * c.px, gx = c.X(b.x), gy = c.L(1) - b.y * c.px, col = MAT[b.mat], o: React.ReactNode[] = [], sd = b.x * 0.37 + b.t;
  // asap tebal: gumpalan naik & melebar, makin transparan
  for (let i = 0; i < 9; i++) { const d = a - 0.08 * i; if (d < 0) continue; const life = 7 - i * 0.3; if (d > life) continue;
    const k = d / life, r = (60 + 160 * Math.sqrt(k) + 40 * hash(i + sd)) * s, x = gx + ((hash(i * 3 + sd) - 0.5) * 220 + 90 * d) * s, y = gy - (90 + 380 * Math.sqrt(k) * (0.6 + 0.6 * hash(i * 7 + sd))) * s;
    o.push(<circle key={"sm" + i} cx={F(x)} cy={F(y)} r={F(r)} fill={mixHex("#3f3a32", "#8e877a", Math.min(1, d / 2.5))} filter="url(#bsoft)" opacity={F(0.62 * (1 - k) * Math.min(1, d / 0.25 + 0.3))} />); }
  // kolom tanah/bata: paku-paku tipis yang menyembur lalu luruh (bukan kipas rata)
  if (a < 1.8) { const up = 1 - Math.pow(1 - Math.min(1, a / 0.3), 3), fall = Math.max(0, (a - 0.45) / 1.35), op = 1 - fall;
    for (let i = 0; i < 15; i++) { const ang = (-90 + (hash(i * 1.7 + sd) - 0.5) * 120) * Math.PI / 180, L = (150 + 380 * hash(i * 5 + sd) * (1 - Math.abs(Math.cos(ang)) * 0.5)) * s * up, w = (10 + 16 * hash(i * 2 + sd)) * s;
      const ex = gx + Math.cos(ang) * L, ey = gy + Math.sin(ang) * L + fall * fall * 220 * s, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
      o.push(<path key={"col" + i} d={`M${F(gx + nx * 2.2)},${F(gy + ny)} L${F(ex + nx * 0.6)},${F(ey + ny * 0.6)} L${F(ex - nx * 0.6)},${F(ey - ny * 0.6)} L${F(gx - nx * 2.2)},${F(gy - ny)} Z`} fill={col[i % 2]} opacity={F(0.9 * op)} />);
      for (let j = 0; j < 3; j++) o.push(<circle key={"ct" + i + "_" + j} cx={F(ex + (hash(i * 9 + j + sd) - 0.5) * w * 3)} cy={F(ey + (hash(i * 4 + j + sd) - 0.5) * w * 3)} r={F(w * (0.3 + 0.5 * hash(i + j * 3 + sd)) * (0.6 + up))} fill={col[(i + j) % 3]} opacity={F(0.85 * op)} />); }
    o.push(<ellipse key="base" cx={gx} cy={F(gy - 40 * s * up)} rx={F(170 * s * up)} ry={F(70 * s * up)} fill={col[1]} opacity={F(0.85 * op)} filter="url(#bsoft)" />); }
  // bola api tidak rata: gumpalan-gumpalan yang naik, inti terang -> merah -> asap hitam
  if (a < 0.45) { const k = a / 0.45;
    for (let i = 0; i < 7; i++) { const r = (40 + 70 * hash(i * 3 + sd)) * s * (0.5 + 1.2 * Math.sqrt(k)), ox = (hash(i + sd) - 0.5) * 200 * s * (0.4 + k), oy = -(30 + 160 * hash(i * 7 + sd)) * s * (0.3 + k);
      o.push(<circle key={"fb" + i} cx={F(gx + ox)} cy={F(gy + oy)} r={F(r)} fill={mixHex(i % 3 ? "#ffcf66" : "#fff0b0", k > 0.5 ? "#2c241c" : "#c2461d", Math.min(1, k * 1.4))} opacity={F(0.95 * (1 - k * k * k))} filter="url(#bsoft)" />); } }
  if (a < 0.06) o.push(<ellipse key="fl" cx={gx} cy={F(gy - 30 * s)} rx={F(200 * s)} ry={F(110 * s)} fill="#fff6d6" opacity={F(0.8 * (1 - a / 0.06))} filter="url(#bsoft)" />);
  // gelombang kejut: cincin elips di tanah (debu terdorong)
  if (a < 0.3) { const k = a / 0.3, r = (120 + 900 * k) * s;
    o.push(<ellipse key="sw" cx={gx} cy={gy} rx={F(r)} ry={F(r * 0.16)} fill="none" stroke="#cfc2a2" strokeWidth={F(4 + 10 * (1 - k))} opacity={F(0.45 * (1 - k))} filter="url(#bsoft)" />); }
  // serpihan: bongkah balistik (bata/tanah/kayu), berputar, berhenti di tanah
  for (let i = 0; i < 18; i++) { const vx = (hash(i * 11 + sd) - 0.5) * 1500, vy = -(500 + 900 * hash(i * 13 + sd)), tg = (-vy + Math.sqrt(vy * vy + 2 * 980 * (b.y + 10))) / 980;
    const d = Math.min(a, tg), x = gx + vx * d * s, y = gy + (vy * d + 490 * d * d) * s, sz = (5 + 13 * hash(i * 17 + sd)) * s * 2.2; if (a > tg + 4) continue;
    o.push(<rect key={"ch" + i} x={F(x - sz / 2)} y={F(y - sz / 2)} width={F(sz)} height={F(sz * 0.6)} fill={col[i % 3]} transform={`rotate(${F((a < tg ? a : tg) * 600 * (hash(i + sd) - 0.5))},${F(x)},${F(y)})`} opacity={a > tg ? F(Math.max(0, 1 - (a - tg) / 4)) : 1} />); }
  return <g>{o}</g>;
}

/** lubang tembok yang jebol (untuk mask): poligon bergerigi muncul di saat ledak, bila ledakan mengenai bangunan (y > 60) */
export function holePath(b: BlastEv, c: C) {
  if (b.y < 60 || c.t < b.t) return null; const gx = c.X(b.x), gy = c.L(1) - b.y * c.px, r = 165 * b.size * c.px; let d = "";
  for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2, rr = r * (0.65 + 0.55 * hash(i * 3 + b.x)); d += `${i ? "L" : "M"}${F(gx + Math.cos(an) * rr)},${F(gy + Math.sin(an) * rr * 1.1)} `; }
  return d + "Z";
}

/** onggok puing baru di kaki tembok yang jebol (tumbuh 0,2–1,2 dtk) */
export function NewRubble({ b, c, base }: { b: BlastEv; c: C; base: number }) {
  if (b.y < 60) return null; const a = c.t - b.t; if (a < 0.2) return null;
  const k = Math.min(1, (a - 0.2) / 1.0), gx = c.X(b.x), w = 340 * b.size * c.px, h = 90 * b.size * c.px * k, col = MAT[b.mat];
  return <g><path d={`M${F(gx - w)},${base} Q${F(gx - w * 0.4)},${F(base - h * 1.1)} ${F(gx)},${F(base - h)} Q${F(gx + w * 0.5)},${F(base - h * 0.9)} ${F(gx + w)},${base} Z`} fill={col[1]} />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={F(gx + (hash(i + b.x) - 0.5) * w * 1.6)} y={F(base - h * (0.3 + 0.6 * hash(i * 3 + b.x)))} width={F(14 * c.px * 2)} height={F(7 * c.px * 2)} fill={col[i % 3]} transform={`rotate(${F((hash(i * 7 + b.x) - 0.5) * 50)},${F(gx)},${base})`} />)}</g>;
}
