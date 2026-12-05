// lab/v4/aircraft/airscene.tsx — animasi pesawat: serangan udara (Il-2) dan dogfight (Yak-9 vs Bf 109). LAB SAJA.
// Mesin: jalur terbang = integrasi segmen {durasi, kecepatan, laju belok}; roll lewat scaleY = cos(roll).
// JUJUR SOAL SKALA: posisi & kecepatan memakai meter/detik nyata, tetapi sprite pesawat/kendaraan diperbesar (E×)
// supaya terbaca di layar. Jarak antar pesawat dan durasi manuver dipadatkan untuk tontonan (lihat README "Animasi pesawat").
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plane } from "./plane";
import { PLANES } from "./specs";
import { Blast, Scorch, BlastDefs, shake, type BlastEv } from "../infantry/fx_blast";
import { TextureDefs, TextureOverlay, TEX_ON } from "../fx/texture";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const W = 1280, H = 720, FPS = 30, D2R = Math.PI / 180;
const F = (n: number) => Math.round(n * 10) / 10;
export const MODE = ((globalThis as any).process?.env?.AIR || "attack") as "attack" | "dogfight";

// ---------- jalur terbang ----------
export type Seg = { d: number; v: number; turn?: number; roll?: number };   // turn: derajat/dtk (+ = hidung naik), roll: sudut roll akhir segmen
export type St = { t: number; x: number; y: number; h: number; r: number; v: number };
export function fly(x0: number, y0: number, h0: number, segs: Seg[], r0 = 0, dt = 0.01): St[] {
  const out: St[] = []; let x = x0, y = y0, h = h0, r = r0, t = 0; out.push({ t, x, y, h, r, v: segs[0].v });
  for (const s of segs) { const n = Math.max(1, Math.round(s.d / dt)), r1 = s.roll ?? r, rs = r;
    for (let i = 0; i < n; i++) { h += (s.turn ?? 0) * dt; r = rs + (r1 - rs) * ((i + 1) / n); x += s.v * Math.cos(h * D2R) * dt; y += s.v * Math.sin(h * D2R) * dt; t += dt;
      out.push({ t, x, y, h, r, v: s.v }); } }
  return out;
}
export const at = (P: St[], t: number): St => { if (t <= 0) { const a = P[0]; return { ...a, t, x: a.x + a.v * Math.cos(a.h * D2R) * t, y: a.y + a.v * Math.sin(a.h * D2R) * t }; }
  const i = Math.min(P.length - 1, Math.round(t / 0.01)); if (t <= P[P.length - 1].t) return P[i];
  const a = P[P.length - 1], e = t - a.t; return { ...a, t, x: a.x + a.v * Math.cos(a.h * D2R) * e, y: a.y + a.v * Math.sin(a.h * D2R) * e }; };
export const cut = (S: Seg[], T: number) => { const o: Seg[] = []; let acc = 0; for (const s of S) { if (acc >= T) break; o.push({ ...s, d: Math.min(s.d, T - acc) }); acc += s.d; } return o; };

type Actor = { id: string; P: St[]; E: number; layer?: number; dmg?: { smoke: number; fire?: number }; rpm?: number };
type Burst = { who: string; t0: number; t1: number; rate: number; target?: string; miss?: [number, number]; to?: [number, number]; v: number; cal: "20" | "12" | "37" };
type Ev = { t: number; kind: "rocket" | "bomb" | "flak88" | "hit" | "boom"; x: number; y: number; x0?: number; y0?: number; tgt?: string };

// ---------- SKENARIO 1: serangan udara ----------
const ATT = (() => {
  const v = 92;   // Il-2 ±330 km/j saat menukik dangkal
  const lead: Seg[] = [{ d: 2.6, v }, { d: 1.0, v, turn: -24 }, { d: 2.9, v }, { d: 1.2, v, turn: 34 }, { d: 4, v: v * 0.95, turn: 4 }, { d: 8, v: v * 0.95 }];
  const P1 = fly(-260, 190, 0, lead), P2 = fly(-360, 225, 0, lead);
  const actors: Actor[] = [{ id: "il2", P: P1, E: 3 }, { id: "il2", P: P2, E: 3 }];
  const T = { flak: 640, truck1: 712, truck2: 752, pak: 0 };
  // bom PTAB/FAB lepas di t=7,3 dari pesawat depan: lintasan balistik dengan kecepatan pesawat -> titik jatuh menentukan posisi Pak 40
  const rel = at(P1, 7.3), vx = rel.v * Math.cos(rel.h * D2R), vy = rel.v * Math.sin(rel.h * D2R), tf = (vy + Math.sqrt(vy * vy + 2 * 9.8 * rel.y)) / 9.8;
  T.pak = Math.round(rel.x + vx * tf);
  const evs: Ev[] = [
    { t: 7.3 + tf, kind: "bomb", x: T.pak, y: 0, x0: rel.x, y0: rel.y, tgt: "pak" },
    ...[0, 1].map((k) => { const s = at(P1, 6.5 + k * 0.15), tx = k ? T.truck2 : T.truck1, d = Math.hypot(tx - s.x, s.y); return { t: 6.5 + k * 0.15 + d / 380, kind: "rocket" as const, x: tx, y: 0, x0: s.x, y0: s.y, tgt: k ? "truck2" : "truck1" }; }),
    ...[0, 1].map((k) => { const s = at(P2, 7.6 + k * 0.2), tx = T.truck2 + 30 + k * 25, d = Math.hypot(tx - s.x, s.y); return { t: 7.6 + k * 0.2 + d / 380, kind: "rocket" as const, x: tx, y: 0, x0: s.x, y0: s.y }; }),
    { t: 6.95, kind: "boom", x: T.flak, y: 0, tgt: "flak" },
    ...[[1.4, -40, 70], [2.1, 60, 40], [2.6, 10, -35], [3.3, 90, 20], [4.0, -20, 55], [10.4, 30, 30], [11.0, -50, 60]].map(([t, dx, dy]) => { const p = at(P1, t); return { t, kind: "flak88" as const, x: p.x + dx, y: p.y + dy }; }),
  ];
  const bursts: Burst[] = [
    { who: "0", t0: 5.9, t1: 6.9, rate: 9, to: [T.flak, 0], v: 880, cal: "37" },          // VYa-23 / NS-37 ke posisi flak
    { who: "1", t0: 7.0, t1: 7.6, rate: 9, to: [T.truck1 + 15, 0], v: 880, cal: "20" },
    { who: "flak", t0: 3.2, t1: 6.8, rate: 4.5, target: "0", miss: [28, 14], v: 900, cal: "20" },   // 2 cm Flak 38: ±4–5 peluru/dtk praktis
  ];
  return { dur: 16, actors, evs, bursts, T, S: 2.3, ground: 600 };
})();

// ---------- SKENARIO 2: dogfight ----------
const DOG = (() => {
  const v = 125;   // ±450 km/j
  const bf: Seg[] = [{ d: 3.2, v }, { d: 3.6, v: v * 0.9, turn: 50 }, { d: 0.9, v: v * 0.85, roll: 180 }, { d: 2.4, v: v * 0.9 }, { d: 1.4, v: v * 0.9, turn: -12 }, { d: 9, v: v * 0.95, turn: -6 }];
  const lag = 1.15, bfP = fly(-120, 1500, 0, bf);
  const yak = fly(-120 - v * lag, 1500, 0, cut([{ d: lag, v }, ...bf], 10.6).concat([{ d: 2.2, v: v * 0.9, turn: -45, roll: 180 }, { d: 8, v: v * 0.85, turn: 6 }]));
  // latar (paralaks 0,5): La-7 mengejar Fw 190, jauh & berkabut
  const fw = fly(-500, 1900, 6, [{ d: 6, v: 150, turn: -2 }, { d: 14, v: 150, turn: 3 }]), la = fly(-680, 1880, 6, [{ d: 6.6, v: 150, turn: -2 }, { d: 14, v: 150, turn: 3 }]);
  const actors: Actor[] = [{ id: "bf109f4", P: bfP, E: 2, dmg: { smoke: 9.3, fire: 10.3 }, rpm: 1700 }, { id: "yak9", P: yak, E: 2, rpm: 1700 },
    { id: "fw190a8", P: fw, E: 2.4, layer: 0.5 }, { id: "la7", P: la, E: 2.4, layer: 0.5 }];
  const bursts: Burst[] = [
    { who: "1", t0: 2.2, t1: 2.75, rate: 12, target: "0", miss: [0, 9], v: 860, cal: "20" },   // meleset (Bf mulai menanjak)
    { who: "1", t0: 8.95, t1: 9.6, rate: 12, target: "0", v: 860, cal: "20" },                 // kena
    { who: "3", t0: 5, t1: 5.5, rate: 12, target: "2", miss: [0, 6], v: 860, cal: "20" },
  ];
  const evs: Ev[] = [9.1, 9.18, 9.27, 9.36, 9.45, 9.55].map((t) => ({ t, kind: "hit" as const, x: 0, y: 0, tgt: "0" }));
  return { dur: 18, actors, evs, bursts, S: 3.4 };
})();

export const SC = MODE === "attack" ? ATT : DOG;
const pos = (who: string, t: number) => at(SC.actors[+who].P, t);

// ---------- kamera ----------
function cam(t: number): [number, number] {
  if (MODE === "attack") { const p = at(ATT.actors[0].P, t), k = Math.min(1, Math.max(0, (t - 5.2) / 2.6)), e = k * k * (3 - 2 * k);
    return [(p.x + 110) * (1 - e) + 790 * e, 0]; }
  const a = pos("0", t), b = pos("1", t);
  const mid = (tt: number) => { const A = pos("0", tt), B = pos("1", tt); const k = Math.min(1, Math.max(0, (tt - 11) / 2.5)), e = k * k * (3 - 2 * k), w = 0.5 + 0.4 * e; return [A.x * w + B.x * (1 - w), A.y * w + B.y * (1 - w)]; };
  void a; void b; let sx = 0, sy = 0; for (let i = 0; i < 9; i++) { const m = mid(t - i * 0.08); sx += m[0]; sy += m[1]; }   // kamera sedikit telat (operator kamera)
  return [sx / 9, sy / 9];
}

// ---------- gambar ----------
const sp = (id: string) => PLANES.find((p) => p.id === id)!;
function PlaneAt({ a, t, S, cx, cy, k }: { a: Actor; t: number; S: number; cx: number; cy: number; k: string }) {
  const s = at(a.P, t), L = sp(a.id).len, par = a.layer ?? 1;
  const X = W / 2 + (s.x - cx * par) * S * par, Y = MODE === "attack" ? ATT.ground - s.y * S : H / 2 - (s.y - cy * par) * S * par;
  if (X < -200 || X > W + 200 || Y < -200 || Y > H + 200) return null;
  const sc = S * a.E * par, cr = Math.cos(s.r * D2R);
  return <g transform={`translate(${F(X)},${F(Y)}) rotate(${F(-s.h)}) scale(${F(sc * 100) / 100},${F(sc * cr * 100) / 100}) scale(-1,1) translate(${F(-L * 0.5)},0.6)`} opacity={par < 1 ? 0.55 : 1}>
    <Plane sp={sp(a.id)} t={t} gear={0} rpm={a.rpm ?? 1500} uid={k} /></g>;
}
const scr = (x: number, y: number, S: number, cx: number, cy: number, par = 1): [number, number] => MODE === "attack" ? [W / 2 + (x - cx) * S, ATT.ground - y * S] : [W / 2 + (x - cx * par) * S * par, H / 2 - (y - cy * par) * S * par];

/** semua proyektil (deterministik dari burst) */
type Rd = { t: number; x0: number; y0: number; vx: number; vy: number; tr: boolean; life: number; b: Burst };
export function rounds(): Rd[] {
  const o: Rd[] = [];
  for (const b of SC.bursts) for (let i = 0, n = Math.round((b.t1 - b.t0) * b.rate); i < n; i++) {
    const t = b.t0 + i / b.rate, j = hash(i * 7.3 + b.t0);
    let x0: number, y0: number;
    if (b.who === "flak") { x0 = ATT.T.flak; y0 = 2.5; } else { const s = pos(b.who, t); x0 = s.x + Math.cos(s.h * D2R) * 3; y0 = s.y + Math.sin(s.h * D2R) * 3; }
    let tx: number, ty: number;
    if (b.to) { tx = b.to[0] + (j - 0.5) * 18; ty = b.to[1]; }
    else { const tg = pos(b.target!, t + 0.25); tx = tg.x + (b.miss ? b.miss[0] * (j - 0.3) : (j - 0.5) * 3); ty = tg.y + (b.miss ? b.miss[1] * (0.6 + j) : (hash(i) - 0.5) * 2); }
    const d = Math.hypot(tx - x0, ty - y0), life = b.to ? d / b.v : Math.max(0.5, d / b.v * 1.8);
    o.push({ t, x0, y0, vx: (tx - x0) / d * b.v, vy: (ty - y0) / d * b.v, tr: i % 2 === 0 || b.who === "flak", life, b }); }
  return o;
}
const RD = rounds();

function sky(t: number, cx: number, cy: number) {
  if (MODE === "attack") return <g><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ea3ae" /><stop offset="1" stopColor="#d9d6c8" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#sk)" />
    {Array.from({ length: 7 }, (_, i) => { const x = ((i * 420 - cx * 0.25 * ATT.S) % 2940 + 2940) % 2940 - 400; return <ellipse key={i} cx={F(x)} cy={120 + 60 * hash(i)} rx={180 + 90 * hash(i + 3)} ry={26 + 10 * hash(i + 5)} fill="#eef0ea" opacity={0.5} />; })}</g>;
  const hz = H / 2 + (cy - 300) * 0.06 * SC.S, o: React.ReactNode[] = [];
  o.push(<defs key="d"><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f8ea3" /><stop offset="0.7" stopColor="#c9d3d2" /><stop offset="1" stopColor="#e2ddcc" /></linearGradient>
    <filter id="cl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9" /></filter></defs>);
  o.push(<rect key="s" width={W} height={H} fill="url(#sk)" />);
  o.push(<rect key="g" y={F(hz)} width={W} height={H} fill="#7c8467" opacity={0.55} />);
  // awan berlapis (paralaks 0,3 / 0,7 / 1,0)
  for (const [par, n, op, yb] of [[0.3, 8, 0.55, 1300], [0.7, 10, 0.75, 1050], [1, 9, 0.9, 820]] as const)
    for (let i = 0; i < n; i++) { const span = 5200, x = W / 2 + ((((i * 640 + hash(i * 3 + par) * 300) - cx * par) % span) + span) % span * SC.S * 1 - span * SC.S / 2;
      const y = H / 2 - ((yb + 900 * hash(i * 5 + par)) - cy * par) * SC.S;
      o.push(<g key={`c${par}${i}`} opacity={op} filter="url(#cl)">{[0, 1, 2, 3].map((j) => <ellipse key={j} cx={F(x + (j - 1.5) * 70 * (1 + par))} cy={F(y - 18 * hash(i + j))} rx={F((70 + 40 * hash(i * 7 + j)) * (1 + par * 0.6))} ry={F((28 + 18 * hash(i * 9 + j)) * (1 + par * 0.4))} fill={mixHex("#f4f3ee", "#cdd2d0", hash(i + j))} />)}</g>); }
  return <g>{o}</g>;
}

function groundLayer(t: number, cx: number, bl: (BlastEv & { tgt?: string })[]) {
  const S = ATT.S, G = ATT.ground, X = (x: number) => W / 2 + (x - cx) * S, E = 3, m = S * E, o: React.ReactNode[] = [];
  o.push(<rect key="far" y={G - 40} width={W} height={40} fill="#6f7a5c" />);
  for (let i = 0; i < 40; i++) { const x = ((i * 90 - cx * S * 0.6) % 3600 + 3600) % 3600 - 300; o.push(<ellipse key={"tr" + i} cx={F(x)} cy={G - 40} rx={30 + 20 * hash(i)} ry={14 + 10 * hash(i + 2)} fill="#4f5a3f" />); }
  o.push(<rect key="gr" y={G} width={W} height={H - G} fill="#8a845f" />);
  o.push(<rect key="rd" y={G + 14} width={W} height={18} fill="#a59a7c" opacity={0.8} />);
  const dead = (k: string) => bl.some((b) => b.tgt === k && t >= b.t);
  // 2 cm Flak 38 (perisai + laras) — laras mengikuti pesawat depan
  { const x = X(ATT.T.flak), d = dead("flak"), p = pos("0", t), ang = d ? 25 : Math.atan2(p.y - 2, p.x - ATT.T.flak) / D2R;
    o.push(<g key="flak" transform={`translate(${F(x)},${G + 6})`}><path d={`M${-1.6 * m},0 L${-0.9 * m},${-0.8 * m} L${0.9 * m},${-0.8 * m} L${1.6 * m},0 Z`} fill={d ? "#2b2a24" : "#5d6047"} />
      <line x1={0} y1={-0.9 * m} x2={F(Math.cos(ang * D2R) * 2.2 * m)} y2={F(-0.9 * m - Math.sin(ang * D2R) * 2.2 * m)} stroke="#2e2f28" strokeWidth={F(0.18 * m)} />
      <rect x={-0.5 * m} y={-1.5 * m} width={m} height={0.7 * m} fill={d ? "#2b2a24" : "#6a6c52"} /></g>); }
  // truk Opel Blitz (6 m) ×2, Pak 40 (6,2 m termasuk laras)
  for (const [k, x0] of [["truck1", ATT.T.truck1], ["truck2", ATT.T.truck2]] as const) { const x = X(x0), d = dead(k), c = d ? "#24221d" : "#5f604b";
    o.push(<g key={k} transform={`translate(${F(x)},${G + 22}) rotate(${d ? 6 : 0})`}><rect x={-3 * m} y={-2.4 * m} width={3.9 * m} height={2.1 * m} fill={c} /><path d={`M${0.9 * m},${-0.3 * m} L${0.9 * m},${-2 * m} L${2.2 * m},${-2 * m} L${3 * m},${-1 * m} L${3 * m},${-0.3 * m} Z`} fill={d ? "#1d1b17" : "#4f5040"} />
      {[-2.2, -1.2, 2.2].map((w, i) => <circle key={i} cx={w * m} cy={-0.3 * m} r={0.45 * m} fill="#1c1c19" />)}</g>); }
  { const x = X(ATT.T.pak), d = dead("pak");
    o.push(<g key="pak" transform={`translate(${F(x)},${G + 10}) rotate(${d ? -14 : 0})`}><path d={`M${-1 * m},0 L${-0.8 * m},${-1.1 * m} L${0.6 * m},${-1.2 * m} L${0.9 * m},0 Z`} fill={d ? "#26241e" : "#585a45"} />
      <line x1={0} y1={-0.8 * m} x2={-3.2 * m} y2={-0.9 * m} stroke="#2e2f28" strokeWidth={F(0.16 * m)} /><circle cx={0} cy={-0.1 * m} r={0.45 * m} fill="#1c1c19" /></g>); }
  return o;
}

/** asap/api dari pesawat rusak: sampel posisi masa lalu (jejak mengikuti lintasan) */
function damage(a: Actor, t: number, S: number, cx: number, cy: number) {
  if (!a.dmg || t < a.dmg.smoke) return null; const o: React.ReactNode[] = [];
  for (let i = 0; i < 200; i++) { const age = i * 0.02, te = t - age; if (te < a.dmg.smoke) break;
    const s = at(a.P, te), fire = a.dmg.fire != null && te > a.dmg.fire, [x, y] = scr(s.x - Math.cos(s.h * D2R) * 2, s.y + age * 2.5, S, cx, cy);
    const r = (fire ? 8 : 6) + age * (fire ? 10 : 7), dark = fire ? 0.15 : 0.55;
    o.push(<circle key={i} cx={F(x + (hash(i + Math.floor(te * 30)) - 0.5) * 4)} cy={F(y)} r={F(r)} fill={mixHex("#1d1b19", "#9a958b", dark + age * 0.12)} opacity={F(Math.max(0, 0.3 - age / 13))} filter="url(#bsoft)" />); }
  if (a.dmg.fire != null && t > a.dmg.fire) { const s = at(a.P, t), [x, y] = scr(s.x - Math.cos(s.h * D2R) * 1.5, s.y, S, cx, cy), fl = 0.7 + 0.3 * Math.sin(t * 41);
    o.push(<g key="f" filter="url(#bsoft)"><ellipse cx={F(x - Math.cos(s.h * D2R) * 14)} cy={F(y + Math.sin(s.h * D2R) * 14)} rx={F(18 * fl)} ry={F(9 * fl)} fill="#ff8a2a" opacity={0.85} /><ellipse cx={F(x)} cy={F(y)} rx={8} ry={5} fill="#ffe3a0" /></g>); }
  return <g key={"dm" + a.id}>{o}</g>;
}

export function frameSVG(t: number, labels = true) {
  const S = SC.S, [cx, cy] = cam(t), o: React.ReactNode[] = [];
  const bl: (BlastEv & { tgt?: string })[] = MODE === "attack" ? ATT.evs.filter((e) => e.kind !== "flak88").map((e) => ({ t: e.t, x: e.x * 100, y: 0, kind: "shell", size: e.kind === "bomb" ? 9 : e.kind === "rocket" ? 5 : 4, mat: "dirt", from: -1, tgt: e.tgt })) : [];
  const c = { X: (xcm: number) => W / 2 + (xcm / 100 - cx) * S, px: (S * 3) / 100, L: () => ATT.ground, t };
  const [sx, sy] = shake(bl.map((b) => ({ ...b, size: b.size * 0.08 })), t);
  o.push(sky(t, cx, cy));
  if (MODE === "attack") { o.push(...groundLayer(t, cx, bl)); bl.forEach((b, i) => o.push(<Scorch key={"sc" + i} b={b} c={c} />)); }
  // latar (paralaks)
  SC.actors.forEach((a, i) => { if ((a.layer ?? 1) < 1) o.push(<PlaneAt key={"pb" + i} a={a} t={t} S={S} cx={cx} cy={cy} k={"b" + i} />); });
  // flak 88: kepulan hitam di udara
  for (const e of SC.evs) { const a = t - e.t; if (e.kind !== "flak88" || a < 0 || a > 5) continue; const [x, y] = scr(e.x, e.y + a * 1.5, S, cx, cy);
    o.push(<g key={"fk" + e.t} filter="url(#bsoft)">{a < 0.08 && <circle cx={F(x)} cy={F(y)} r={16} fill="#ffd27a" />}{[0, 1, 2, 3].map((j) => <circle key={j} cx={F(x + (hash(j + e.t) - 0.5) * 20)} cy={F(y + (hash(j * 3 + e.t) - 0.5) * 14)} r={F(10 + 22 * Math.sqrt(Math.min(1, a / 1.2)))} fill="#25231f" opacity={F(0.75 * (1 - a / 5))} />)}</g>); }
  // jejak asap pesawat rusak (di belakang pesawat)
  SC.actors.forEach((a) => o.push(damage(a, t, S, cx, cy)));
  // pesawat depan
  SC.actors.forEach((a, i) => { if ((a.layer ?? 1) === 1) o.push(<PlaneAt key={"p" + i} a={a} t={t} S={S} cx={cx} cy={cy} k={"f" + i} />); });
  // peluru: garis tipis sepanjang jarak tempuh selama rana 90° (0,25/FPS), tracer lebih terang
  const SH = 0.25 / FPS;
  for (const r of RD) { const a = t - r.t; if (a < 0 || a > r.life + SH) continue; const par = r.b.who === "3" ? 0.5 : 1;
    const a1 = Math.min(a, r.life), a0 = Math.max(0, a - SH - (r.tr ? 0.02 : 0)), [x1, y1] = scr(r.x0 + r.vx * a1, r.y0 + r.vy * a1, S, cx, cy, par), [x0, y0] = scr(r.x0 + r.vx * a0, r.y0 + r.vy * a0, S, cx, cy, par);
    o.push(<line key={"r" + r.t + r.b.who} x1={F(x0)} y1={F(y0)} x2={F(x1)} y2={F(y1)} stroke={r.tr ? (r.b.who === "flak" ? "#ffd9a0" : "#fff3c4") : "#e9e2cf"} strokeWidth={r.b.cal === "37" ? 2 : r.tr ? 1.5 : 0.9} opacity={r.tr ? 0.95 * par : 0.5 * par} strokeLinecap="round" />);
    if (a < 0.05 && r.b.who !== "flak") { const [mx, my] = scr(r.x0, r.y0, S, cx, cy, par); o.push(<circle key={"mf" + r.t + r.b.who} cx={F(mx)} cy={F(my)} r={4 * par} fill="#ffe7a6" opacity={0.9} />); }
    if (r.b.who === "flak" && a < 0.06) { const [mx, my] = scr(r.x0, r.y0 + 2, S, cx, cy); o.push(<circle key={"ff" + r.t} cx={F(mx)} cy={F(my)} r={6} fill="#ffe7a6" opacity={0.85} />); } }
  // percikan kena (bunga api kecil di badan pesawat; tanpa gore)
  for (const e of SC.evs) { const a = t - e.t; if (e.kind !== "hit" || a < 0 || a > 0.25) continue; const s = pos(e.tgt!, e.t), [x, y] = scr(s.x + (hash(e.t * 9) - 0.5) * 4, s.y, S, cx, cy);
    o.push(<g key={"h" + e.t}>{[0, 1, 2, 3, 4].map((j) => { const an = hash(j + e.t * 7) * Math.PI * 2, l = 6 + 18 * a / 0.25; return <line key={j} x1={F(x)} y1={F(y)} x2={F(x + Math.cos(an) * l)} y2={F(y + Math.sin(an) * l)} stroke="#ffe08a" strokeWidth={1.4} opacity={F(1 - a / 0.25)} />; })}</g>); }
  // roket RS-82 dan bom yang sedang terbang
  for (const e of SC.evs) { if (e.x0 == null) continue; const T0 = e.kind === "bomb" ? 7.3 : e.t - Math.hypot(e.x - e.x0, e.y0!) / 380; if (t < T0 || t > e.t) continue; const k = (t - T0) / (e.t - T0);
    if (e.kind === "rocket") { const [x, y] = scr(e.x0 + (e.x - e.x0) * k, e.y0! * (1 - k), S, cx, cy), [tx, ty] = scr(e.x0 + (e.x - e.x0) * Math.max(0, k - 0.25), e.y0! * (1 - Math.max(0, k - 0.25)), S, cx, cy);
      o.push(<g key={"rk" + e.t}><line x1={F(tx)} y1={F(ty)} x2={F(x)} y2={F(y)} stroke="#cfc8b8" strokeWidth={5} opacity={0.5} strokeLinecap="round" /><circle cx={F(x)} cy={F(y)} r={3.5} fill="#ffe08a" /></g>); }
    else { const rel = at(ATT.actors[0].P, 7.3), vx = rel.v * Math.cos(rel.h * D2R), vy = rel.v * Math.sin(rel.h * D2R), a = t - 7.3, [x, y] = scr(rel.x + vx * a, rel.y + vy * a - 4.9 * a * a, S, cx, cy), ang = Math.atan2(-(vy - 9.8 * a), vx) / D2R;
      o.push(<g key="bomb" transform={`translate(${F(x)},${F(y)}) rotate(${F(ang)})`}><ellipse rx={7} ry={2.6} fill="#2e3029" /><path d="M-7,0 L-11,-3 L-11,3 Z" fill="#2e3029" /></g>); } }
  if (MODE === "attack") bl.forEach((b, i) => o.push(<Blast key={"bl" + i} b={b} c={c} />));
  const out = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><BlastDefs />{TEX_ON && <TextureDefs t={t} fps={FPS} />}</defs>
    <g transform={`translate(${sx},${sy})`}>{o}</g>
    {TEX_ON && <TextureOverlay W={W} H={H} />}
    {labels && <g fontFamily="DejaVu Sans" fontSize={14} fill="#1d1d1a"><rect x={10} y={10} width={560} height={46} fill="#efe9dc" opacity={0.8} />
      <text x={18} y={30}>{MODE === "attack" ? "LAB: Il-2 menyerang posisi Jerman (flak 2 cm, truk, Pak 40)" : "LAB: Yak-9 vs Bf 109 F-4 (latar: La-7 vs Fw 190)"}</text>
      <text x={18} y={49} fontSize={12}>{`t=${t.toFixed(2)} s · sprite ${MODE === "attack" ? "3" : "2"}× diperbesar · posisi/kecepatan m/s nyata · jarak dipadatkan`}</text></g>}
  </svg>;
  return renderToStaticMarkup(out);
}

/** data untuk audio: lintasan (50 Hz) relatif pendengar = kamera, + event */
export function audioScene() {
  const n = Math.round(SC.dur * 50), tracks = SC.actors.map((a) => ({ id: a.id, par: a.layer ?? 1, s: [] as number[][] }));
  for (let i = 0; i < n; i++) { const t = i / 50, [cx, cy] = cam(t);
    SC.actors.forEach((a, k) => { const s = at(a.P, t), par = a.layer ?? 1; tracks[k].s.push([F((s.x - cx * par)), F(MODE === "attack" ? s.y : s.y - cy * par), F(s.v)]); }); }
  return { mode: MODE, dur: SC.dur, fps: FPS, tracks, rounds: RD.map((r) => ({ t: r.t, who: r.b.who, cal: r.b.cal })), evs: SC.evs,
    cam: Array.from({ length: n }, (_, i) => F(cam(i / 50)[0])), flakx: MODE === "attack" ? ATT.T.flak : null };
}
export const SCENE = { dur: SC.dur, fps: FPS };
(globalThis as any).AIRSC = { frameSVG, audioScene, SCENE, MODE };
