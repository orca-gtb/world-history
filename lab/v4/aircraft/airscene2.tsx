// lab/v4/aircraft/airscene2.tsx — scene udara gaya "sinema 2D semi-realistis" (permintaan Nanda 5 Des 2026). LAB SAJA.
// AIR2 = dogfight | attack | stuka | bomber
//   dogfight : Yak-9 vs Bf 109 F-4 DI ATAS AWAN (tanpa tanah, lautan awan di bawah), kamera dekat
//   attack   : 2× Il-2 serang darat, kamera dekat, lanskap berperspektif
//   stuka    : Ju 87 D-5 menukik dengan sirene "Jericho-Trompete" (suara khusus HANYA untuk Stuka), sorotan dari darat
//   bomber   : 3× Il-4 (pembom jarak jauh VVS) — sorot pembom dulu, buka ruang bom, lepas bom, kamera turun menembus awan
//              -> lanjut ke klip darat assault2 ARTY=bomb (posisi Jerman di tepi kota terkena)
// Kejujuran skala: posisi/kecepatan m/s nyata; sprite diperbesar E×; jarak antar pesawat & waktu jatuh bom dipadatkan.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plane, toM } from "./plane";
import { PLANES } from "./specs";
import { fly, at, cut, type Seg, type St } from "./airscene";
import { Blast, Scorch, BlastDefs, shake, type BlastEv } from "../infantry/fx_blast";
import { TextureDefs, TextureOverlay, TEX_ON } from "../fx/texture";
import { CineDefs, Sky, SkyClouds, CloudSea, Land, CineGrade, Cumulus, W, H, BAR } from "../fx/cine";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const FPS = 30, D2R = Math.PI / 180, F = (n: number) => Math.round(n * 10) / 10;
export const MODE = ((globalThis as any).process?.env?.AIR2 || "dogfight") as "dogfight" | "attack" | "stuka" | "bomber";

type Actor = { id: string; P: St[]; E: number; z?: number; dmg?: { smoke: number; fire?: number }; rpm?: number; bay?: number; siren?: boolean };
type Burst = { who: string; t0: number; t1: number; rate: number; target?: string; miss?: [number, number]; to?: [number, number]; v: number; cal: "37" | "20" | "12"; from?: [number, number] };
type Bomb = { who: string; t: number; kg: number; tx?: number; ty?: number; ti?: number };
type Ev = { t: number; kind: "rocket" | "flak88" | "hit" | "boom"; x: number; y: number; x0?: number; y0?: number; tgt?: string };
type Gnd = { kind: "flak" | "truck" | "pak" | "t34" | "zis3" | "dshk"; x: number; side: "de" | "su"; dieAt?: number; vx?: number; stop?: number };
const gx = (g: Gnd, t: number) => g.x + (g.vx ?? 0) * Math.min(t, g.stop ?? 1e9, g.dieAt ?? 1e9);
type Cam = { cx: number; cy: number; S: number; white?: number; flash?: number };
type Sc = { dur: number; actors: Actor[]; bursts: Burst[]; bombs: Bomb[]; evs: Ev[]; gnd: Gnd[]; Eg: number; env: "above" | "land"; cloudTop?: number; cam: (t: number) => Cam; title: string; note: string };

const ease = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** bom: lintasan balistik dari pesawat saat lepas (tanpa hambatan udara — perkiraan) */
function bombPath(P: St[], tr: number) { const s = at(P, tr), vx = s.v * Math.cos(s.h * D2R), vy = s.v * Math.sin(s.h * D2R);
  const ti = (vy + Math.sqrt(vy * vy + 2 * 9.8 * s.y)) / 9.8; return { s, vx, vy, ti, x: (a: number) => s.x + vx * a, y: (a: number) => s.y + vy * a - 4.9 * a * a }; }

// ───────── DOGFIGHT di atas awan ─────────
const DOG = (): Sc => {
  const v = 125, lag = 0.6;
  const bf: Seg[] = [{ d: 3.0, v }, { d: 3.6, v: v * 0.9, turn: 50 }, { d: 0.9, v: v * 0.85, roll: 180 }, { d: 1.9, v: v * 0.9 }, { d: 1.4, v: v * 0.9, turn: 14 }, { d: 9, v: v * 0.95, turn: 7 }];
  const bfP = fly(-60, 3200, 0, bf), yak = fly(-60 - v * lag, 3200, 0, cut([{ d: lag, v }, ...bf], 10.2).concat([{ d: 2.2, v: v * 0.9, turn: -28 }, { d: 8, v: v * 0.85, turn: -3 }]));
  const fw = fly(-380, 3420, 4, [{ d: 7, v: 150, turn: -1.5 }, { d: 14, v: 150, turn: 2.5 }]), la = fly(-470, 3405, 4, [{ d: 7.6, v: 150, turn: -1.5 }, { d: 14, v: 150, turn: 2.5 }]);
  const actors: Actor[] = [{ id: "bf109f4", P: bfP, E: 1.6, dmg: { smoke: 8.9, fire: 9.9 }, rpm: 1700 }, { id: "yak9", P: yak, E: 1.6, rpm: 1700 },
    { id: "fw190a8", P: fw, E: 1.6, z: 3.2 }, { id: "la7", P: la, E: 1.6, z: 3.2 }];
  const cam = (t: number): Cam => { const m = (tt: number) => { const A = at(bfP, tt), B = at(yak, tt), w = lerp(0.5, 1, ease((tt - 10.2) / 1.6)); return [A.x * w + B.x * (1 - w), A.y * w + B.y * (1 - w)]; };
    let sx = 0, sy = 0; for (let i = 0; i < 9; i++) { const q = m(t - i * 0.03); sx += q[0]; sy += q[1]; } return { cx: sx / 9, cy: sy / 9, S: 8 }; };
  return { dur: 17, actors, Eg: 1, env: "above", cloudTop: 2650, cam, bombs: [],
    bursts: [{ who: "1", t0: 2.0, t1: 2.5, rate: 12, target: "0", miss: [0, 7], v: 860, cal: "20" }, { who: "1", t0: 8.6, t1: 9.25, rate: 12, target: "0", v: 860, cal: "20" },
      { who: "3", t0: 5, t1: 5.6, rate: 12, target: "2", miss: [0, 6], v: 860, cal: "20" }],
    evs: [8.75, 8.83, 8.92, 9.0, 9.1, 9.2].map((t) => ({ t, kind: "hit" as const, x: 0, y: 0, tgt: "0" })), gnd: [],
    title: "Yak-9 vs Bf 109 F-4 · di atas awan ±3.200 m", note: "sprite min. 160 px · jarak kejar dipadatkan (±75 m)" };
};

// ───────── SERANGAN Il-2 ─────────
const ATT = (): Sc => {
  // PENYERGAPAN KONVOI (revisi 5 Des 2026, permintaan Nanda): SKALA NYATA — pesawat & unit darat satu skala (Il-2 11,6 m, truk ±6 m, Flak 38 ±4 m),
  // tanpa pembesaran sprite. "Zoom" = kamera dekat (13 px/m), bukan unit yang dibesarkan.
  // Il-2 menukik ±22° dari ±270 m, tembak 37 mm + RS-82 dari ±400 m, lepas bom di ketinggian rendah (±30 m), terbang rendah melintasi konvoi.
  const v = 92, lead: Seg[] = [{ d: 1, v }, { d: 1, v, turn: -22 }, { d: 5.6, v }, { d: 1.6, v, turn: 13.2 }, { d: 1.8, v }, { d: 2, v, turn: 12 }, { d: 5, v }];
  const P1 = fly(-150, 256, 0, lead), P2 = fly(-215, 290, 0, lead);
  // konvoi 5 truk Opel Blitz bergerak 8 m/s ke kanan, berhenti saat roket pertama menghantam; Flak 38 pengawal diam di tepi jalan
  const rk = (P: St[], t: number, tx: number) => { const s = at(P, t), d = Math.hypot(tx - s.x, s.y); return { t: t + d / 380, kind: "rocket" as const, x: tx, y: 0, x0: s.x, y0: s.y }; };
  const rks = [rk(P1, 6.0, 702), rk(P1, 6.15, 724), rk(P2, 6.7, 746), rk(P2, 6.85, 736)], stop = rks[0].t;
  // bom lepas rendah, titik jatuh mengenai truk terakhir (x=790)
  let tr = 8.0; for (let t = 7.0; t < 10.5; t += 0.01) { const b = bombPath(P1, t); if (b.x(b.ti) >= 790) { tr = t; break; } }
  const fin = [702, 724, 746, 768, 790], bi = tr + bombPath(P1, tr).ti;
  const gnd: Gnd[] = [{ kind: "flak", x: 668, side: "de", dieAt: 6.35 },
    ...fin.map((x, k) => ({ kind: "truck" as const, x: x - 8 * stop, vx: 8, stop, side: "de" as const, dieAt: [rks[0].t, rks[1].t, rks[2].t + 0.4, undefined, bi][k] }))];
  const evs: Ev[] = [...rks, { t: 6.35, kind: "boom", x: 668, y: 0 },
    ...[[1.4, -25, 25], [2.2, 30, 18], [2.9, 8, -16], [3.3, 45, 10]].map(([t, dx, dy]) => { const p = at(P1, t); return { t, kind: "flak88" as const, x: p.x + dx, y: p.y + dy }; })];
  // shot 1 (0–6,6): ikut Il-2 terbang lalu menukik & menembak (dorong-masuk 13 -> 16 px/m hanya saat menembak = momen kunci).
  // shot 2 (6,6–15): kamera rendah di tepi jalan, 22 px/m: roket menghantam, Il-2 melintas ±15 m, bom jatuh di truk terakhir.
  const cam = (t: number): Cam => {
    if (t < 6.6) { const p = at(P1, t), S = lerp(13, 16, ease((t - 4.6) / 1.2)); return { cx: p.x + 18 - 10 * ease((t - 4.6) / 1.2), cy: p.y - 3, S }; }
    let cx = 0, n = 0; for (let i = 0; i < 12; i++) { const tt = Math.max(6.6, t - i * 0.06); cx += Math.max(714, Math.min(784, at(P1, tt).x + 8)); n++; }
    return { cx: cx / n, cy: 250 / 22, S: 22 }; };
  return { dur: 15, actors: [{ id: "il2", P: P1, E: 1 }, { id: "il2", P: P2, E: 1 }], Eg: 1, env: "land", cam, gnd, evs,
    bombs: [{ who: "0", t: tr, kg: 100 }, { who: "0", t: tr + 0.12, kg: 100 }],
    bursts: [{ who: "0", t0: 5.2, t1: 6.0, rate: 9, to: [668, 0], v: 880, cal: "37" }, { who: "1", t0: 7.0, t1: 7.8, rate: 9, to: [757, 0], v: 880, cal: "20" },
      { who: "flak", from: [668, 2.5], t0: 3.6, t1: 6.3, rate: 4.5, target: "0", miss: [14, 8], v: 900, cal: "20" }],
    title: "Il-2 menyergap konvoi truk Jerman", note: "SKALA NYATA pesawat : unit darat (13–22 px/m) · posisi/kecepatan nyata" };
};

// ───────── STUKA: tukikan + sirene ─────────
const STK = (): Sc => {
  const pre: Seg[] = [{ d: 2.4, v: 95 }, { d: 1.4, v: 105, turn: -55, roll: 180 }, { d: 0.7, v: 120, roll: 0 }];
  const y0 = at(fly(-300, 1250, 0, pre), 4.5).y, dive = (y0 - 480) / (140 * Math.sin(77 * D2R)), tr = 4.5 + dive;
  const P = fly(-300, 1250, 0, [...pre, { d: dive, v: 140 }, { d: 2.1, v: 140, turn: 38 }, { d: 8, v: 125, turn: 2 }]);
  const b = bombPath(P, tr + 0.05), ix = Math.round(b.x(b.ti));
  const gnd: Gnd[] = [{ kind: "dshk", x: ix - 110, side: "su" }, { kind: "zis3", x: ix - 40, side: "su", dieAt: tr + 0.05 + b.ti }, { kind: "t34", x: ix + 8, side: "su", dieAt: tr + 0.05 + b.ti }, { kind: "truck", x: ix + 60, side: "su" }];
  const cam = (t: number): Cam => {
    if (t < 5.6) { const p = at(P, t); return { cx: p.x + 20, cy: p.y - 10 * ease((t - 3) / 2), S: 4.5 }; }
    const k = ease((t - 5.6) / (tr + b.ti - 5.6)), S = lerp(0.85, 1.15, k); return { cx: ix - 60, cy: 195 / S, S };   // dorong-masuk pelan = momen kunci
  };
  return { dur: 15, actors: [{ id: "ju87d5", P, E: 1.7, siren: true, rpm: 1500 }], Eg: 9, env: "land", cam, gnd, evs: [], bombs: [{ who: "0", t: tr + 0.05, kg: 250 }],
    bursts: [{ who: "dshk", from: [ix - 110, 1.6], t0: 6.4, t1: 9.6, rate: 9, target: "0", miss: [30, 25], v: 850, cal: "12" }],
    title: "Ju 87 D-5 menukik ±77° · sirene Jericho", note: "sprite min. 120 px (udara) / 9× (darat) · dorong-masuk kamera hanya di momen tukikan" };
};

// ───────── PEMBOM Il-4 ─────────
const BMB = (): Sc => {
  const v = 95, seg: Seg[] = [{ d: 20, v }];
  const actors: Actor[] = [[0, 4200], [-48, 4182], [-96, 4166]].map(([x, y], i) => ({ id: "il4", P: fly(x - 200, y, 0, seg), E: 1.5, bay: 3.0 + i * 0.25, rpm: 1500 }));
  const bombs: Bomb[] = actors.flatMap((_, i) => [0, 1, 2, 3, 4, 5].map((k) => ({ who: String(i), t: 4.0 + i * 0.25 + k * 0.22, kg: 100 })));
  const cam = (t: number): Cam => {
    const p = at(actors[0].P, Math.min(t, 6.2));
    if (t < 6.2) return { cx: p.x - 30 + 25 * t, cy: p.y - 10, S: lerp(3.0, 3.9, ease(t / 6.2)) };
    const k = ease((t - 6.2) / 2.9);   // kamera menukik turun mengikuti arah jatuh bom, menembus awan (3.700 m)
    return { cx: p.x + 150 + 40 * (t - 6.2), cy: lerp(p.y - 10, 3560, k * k), S: lerp(3.9, 2.6, k), white: Math.max(0, Math.min(1, (3770 - lerp(p.y - 10, 3560, k * k)) / 160)) };
  };
  return { dur: 9.3, actors, Eg: 1, env: "above", cloudTop: 3700, cam, gnd: [], evs: [], bombs, bursts: [],
    title: "3× Il-4 (DB-3F) membuka ruang bom", note: "sprite min. 170 px · waktu jatuh bom ±28 dtk dipadatkan lewat potongan" };
};

export const SC: Sc = ({ dogfight: DOG, attack: ATT, stuka: STK, bomber: BMB } as const)[MODE]();
const sp = (id: string) => PLANES.find((p) => p.id === id)!;
const pos = (who: string, t: number) => at(SC.actors[+who].P, t);
for (const b of SC.bombs) { const p = bombPath(SC.actors[+b.who].P, b.t); b.ti = p.ti; b.tx = p.x(p.ti); }

// ───────── proyektil ─────────
type Rd = { t: number; x0: number; y0: number; vx: number; vy: number; tr: boolean; life: number; b: Burst };
export const RD: Rd[] = (() => { const o: Rd[] = [];
  for (const b of SC.bursts) for (let i = 0, n = Math.round((b.t1 - b.t0) * b.rate); i < n; i++) {
    const t = b.t0 + i / b.rate, j = hash(i * 7.3 + b.t0); let x0: number, y0: number;
    if (b.from) { x0 = b.from[0]; y0 = b.from[1]; } else { const s = pos(b.who, t); x0 = s.x + Math.cos(s.h * D2R) * 3; y0 = s.y + Math.sin(s.h * D2R) * 3; }
    let tx: number, ty: number;
    if (b.to) { tx = b.to[0] + (j - 0.5) * 14; ty = b.to[1]; }
    else { const d0 = Math.hypot(pos(b.target!, t).x - x0, pos(b.target!, t).y - y0), tg = pos(b.target!, t + d0 / b.v); tx = tg.x + (b.miss ? b.miss[0] * (j - 0.3) : (j - 0.5) * 3); ty = tg.y + (b.miss ? b.miss[1] * (0.6 + j) : (hash(i) - 0.5) * 2); }
    const d = Math.hypot(tx - x0, ty - y0), life = b.to ? d / b.v : Math.min(2.2, Math.max(0.5, (d / b.v) * 2));
    o.push({ t, x0, y0, vx: ((tx - x0) / d) * b.v, vy: ((ty - y0) / d) * b.v, tr: i % 2 === 0 || b.cal === "12", life, b }); }
  return o; })();

// ───────── gambar ─────────
/** perbesaran sprite: minimal panjang 120 px di layar (lensa sinema), kecuali latar */
const effE = (a: Actor, c: Cam) => (a.z ?? 1) > 1 || MODE === "attack" ? a.E : Math.max(a.E, (MODE === "dogfight" ? 160 : MODE === "bomber" ? 170 : 120) / (sp(a.id).len * c.S));
function PlaneAt({ a, t, c, k }: { a: Actor; t: number; c: Cam; k: string }) {
  const s = at(a.P, t), L = sp(a.id).len, z = a.z ?? 1, S = c.S / z;
  const X = W / 2 + (s.x - c.cx) * S, Y = H / 2 - (s.y - c.cy) * S, sc = S * effE(a, c), cr = Math.cos(s.r * D2R);
  if (X < -300 || X > W + 300 || Y < -300 || Y > H + 300) return null;
  const M = toM(sp(a.id)), zb = Math.min(...M.body.map((p) => p[1])), bayK = a.bay != null ? Math.max(0, Math.min(1, (t - a.bay) / 0.8)) : 0;
  return <g transform={`translate(${F(X)},${F(Y)}) rotate(${F(-s.h)}) scale(${F(sc * 100) / 100},${F(sc * cr * 100) / 100}) scale(-1,1) translate(${F(-L * 0.5)},0.6)`} opacity={z > 1 ? 0.6 : 1}>
    <Plane sp={sp(a.id)} t={t} gear={0} rpm={a.rpm ?? 1500} uid={k} />
    {bayK > 0 && <rect x={F(L * 0.4)} y={F(-zb - 0.05)} width={F(L * 0.17)} height={F(0.22 * bayK + 0.02)} fill="#141412" rx={0.05} />}</g>;
}
const scr = (x: number, y: number, c: Cam, z = 1): [number, number] => [W / 2 + (x - c.cx) * c.S / z, H / 2 - (y - c.cy) * c.S / z];

/** asap knalpot: kepulan tipis abu kebiruan dari leher knalpot, cepat memudar (0,7 dtk) */
function exhaust(a: Actor, t: number, c: Cam, key: string) {
  const L = sp(a.id).len, z = a.z ?? 1, o: React.ReactNode[] = [], twin = sp(a.id).engines.length > 1 || a.id === "il4";
  for (let i = 0; i < 22; i++) { const age = i * 0.016, te = t - age; const s = at(a.P, te);
    const E = effE(a, c), fx = (twin ? 0.18 : 0.32) * L * E, fy = -(twin ? 0.2 : 0.05) * L * E * Math.cos(s.r * D2R);   // lokal: depan, sedikit di bawah sumbu
    const wx = s.x + Math.cos(s.h * D2R) * fx - Math.sin(s.h * D2R) * fy, wy = s.y + Math.sin(s.h * D2R) * fx + Math.cos(s.h * D2R) * fy + age * 0.6;
    const [x, y] = scr(wx, wy, c, z), r = (0.12 + age * 1.4) * c.S / z * E;
    o.push(<circle key={i} cx={F(x)} cy={F(y)} r={F(Math.max(0.8, r))} fill={a.dmg && te > a.dmg.smoke ? "#2a2724" : "#6f7378"} opacity={F(Math.max(0, 0.22 - age * 0.6) / z)} filter="url(#bsoft)" />); }
  return <g key={key}>{o}</g>;
}

function damage(a: Actor, t: number, c: Cam, key: string) {
  if (!a.dmg || t < a.dmg.smoke) return null; const o: React.ReactNode[] = [];
  for (let i = 0; i < 160; i++) { const age = i * 0.025, te = t - age; if (te < a.dmg.smoke) break;
    const s = at(a.P, te), fire = a.dmg.fire != null && te > a.dmg.fire, [x, y] = scr(s.x - Math.cos(s.h * D2R) * 3, s.y + age * 2.5, c);
    const r = ((fire ? 1.2 : 0.8) + age * (fire ? 1.8 : 1.3)) * c.S;
    o.push(<circle key={i} cx={F(x + (hash(i + Math.floor(te * 30)) - 0.5) * 5)} cy={F(y)} r={F(r)} fill={mixHex("#191715", "#a29d93", (fire ? 0.08 : 0.45) + age * 0.11)} opacity={F(Math.max(0, 0.34 - age / 12))} filter="url(#bsoft)" />); }
  if (a.dmg.fire != null && t > a.dmg.fire) { const s = at(a.P, t), [x, y] = scr(s.x - Math.cos(s.h * D2R) * 1.5, s.y, c), fl = 0.7 + 0.3 * Math.sin(t * 41), k = c.S / 6;
    o.push(<g key="f" filter="url(#bsoft)"><ellipse cx={F(x - Math.cos(s.h * D2R) * 18 * k)} cy={F(y + Math.sin(s.h * D2R) * 18 * k)} rx={F(26 * fl * k)} ry={F(12 * fl * k)} fill="#ff8a2a" opacity={0.85} /><ellipse cx={F(x)} cy={F(y)} rx={F(11 * k)} ry={F(7 * k)} fill="#ffe3a0" /></g>); }
  return <g key={key}>{o}</g>;
}

function groundUnits(t: number, c: Cam) {
  const G = H / 2 + c.cy * c.S, m = c.S * SC.Eg, o: React.ReactNode[] = [];
  if (MODE === "attack" && G < H) o.push(<g key="road"><rect x={0} y={F(G - 0.5 * m)} width={W} height={F(1.6 * m)} fill="#7a6a4f" opacity={0.85} filter="url(#cg-ridge)" /><rect x={0} y={F(G - 0.1 * m)} width={W} height={F(0.12 * m)} fill="#5c4f3a" opacity={0.6} /><rect x={0} y={F(G + 0.6 * m)} width={W} height={F(0.12 * m)} fill="#5c4f3a" opacity={0.6} /></g>);
  for (const [i, g] of SC.gnd.entries()) { const x = W / 2 + (gx(g, t) - c.cx) * c.S, d = g.dieAt != null && t >= g.dieAt, base = g.side === "su" ? "#55603d" : "#5d6047", col = d ? "#24221d" : base;
    if (x < -200 || x > W + 200) continue;
    const tgt = SC.actors[0] ? at(SC.actors[0].P, t) : null, aim = tgt ? Math.atan2(tgt.y - 2, tgt.x - gx(g, t)) / D2R : 40;
    let el: React.ReactNode = null;
    if (g.kind === "truck") { const tarp = d ? "#2a2722" : mixHex(col, "#8a8466", 0.35), dk = mixHex(col, "#000", 0.25), sp = t * (g.vx ?? 0) / 0.45 * 57.3 * (g.stop != null && t > g.stop ? 0 : 1);
      // Opel Blitz 3 t (panjang ±6,0 m, tinggi bak terpal ±2,7 m), menghadap kanan
      el = <g transform={`rotate(${d ? 5 : 0})`}><rect x={-3.0 * m} y={-1.05 * m} width={5.9 * m} height={0.28 * m} fill="#23221e" />
        <rect x={-3.0 * m} y={-1.65 * m} width={3.35 * m} height={0.62 * m} fill={col} /><path d={`M${-3.0 * m},${-1.65 * m} L${-3.0 * m},${-2.55 * m} Q${-1.32 * m},${-2.85 * m} ${0.35 * m},${-2.55 * m} L${0.35 * m},${-1.65 * m} Z`} fill={tarp} />
        {[-2.2, -1.3, -0.4].map((q, j) => <line key={"r" + j} x1={q * m} y1={-1.65 * m} x2={q * m} y2={-2.62 * m} stroke={mixHex(tarp, "#000", 0.25)} strokeWidth={F(0.04 * m)} />)}
        <path d={`M${0.55 * m},${-1.0 * m} L${0.55 * m},${-2.15 * m} L${1.55 * m},${-2.2 * m} L${1.8 * m},${-1.55 * m} L${2.85 * m},${-1.42 * m} L${2.95 * m},${-1.0 * m} Z`} fill={dk} />
        {!d && <path d={`M${0.75 * m},${-1.6 * m} L${0.75 * m},${-2.02 * m} L${1.45 * m},${-2.05 * m} L${1.62 * m},${-1.6 * m} Z`} fill="#2c3330" opacity={0.9} />}
        <path d={`M${1.7 * m},${-0.75 * m} A${0.62 * m},${0.62 * m} 0 0 1 ${2.95 * m},${-0.75 * m}`} fill="none" stroke={dk} strokeWidth={F(0.12 * m)} />
        {[-2.1, -1.2, 2.3].map((w, j) => <g key={j} transform={`translate(${F(w * m)},${F(-0.45 * m)}) rotate(${F(sp % 360)})`}><circle r={0.45 * m} fill="#1c1c19" /><circle r={0.2 * m} fill="#4a4a42" /><line x1={0} y1={0} x2={0.2 * m} y2={0} stroke="#1c1c19" strokeWidth={F(0.05 * m)} /></g>)}</g>; }
    if (g.kind === "flak" || g.kind === "dshk") { const a2 = d ? 25 : Math.max(15, Math.min(165, aim)), Lb = g.kind === "flak" ? 2.2 : 1.6;
      el = <g><path d={`M${-1.4 * m},0 L${-0.8 * m},${-0.7 * m} L${0.8 * m},${-0.7 * m} L${1.4 * m},0 Z`} fill={col} /><line x1={0} y1={-0.9 * m} x2={F(Math.cos(a2 * D2R) * Lb * m)} y2={F(-0.9 * m - Math.sin(a2 * D2R) * Lb * m)} stroke="#2e2f28" strokeWidth={F(0.14 * m)} /><rect x={-0.4 * m} y={-1.4 * m} width={0.8 * m} height={0.6 * m} fill={col} /></g>; }
    if (g.kind === "pak" || g.kind === "zis3") el = <g transform={`rotate(${d ? -14 : 0})`}><path d={`M${-1 * m},0 L${-0.8 * m},${-1.1 * m} L${0.6 * m},${-1.2 * m} L${0.9 * m},0 Z`} fill={col} /><line x1={0} y1={-0.8 * m} x2={(g.side === "de" ? -1 : 1) * 3 * m} y2={-0.95 * m} stroke="#2e2f28" strokeWidth={F(0.15 * m)} /><circle cx={0} cy={-0.1 * m} r={0.45 * m} fill="#1c1c19" /></g>;
    if (g.kind === "t34") el = <g transform={`rotate(${d ? -5 : 0})`}><path d={`M${-3.3 * m},${-0.3 * m} L${-3.4 * m},${-1.3 * m} L${-2.6 * m},${-1.75 * m} L${2.6 * m},${-1.75 * m} L${3.4 * m},${-1.0 * m} L${3.2 * m},${-0.3 * m} Z`} fill={col} />
      <path d={`M${-1.6 * m},${-1.75 * m} L${-1.3 * m},${-2.5 * m} L${0.9 * m},${-2.5 * m} L${1.3 * m},${-1.75 * m} Z`} fill={mixHex(col, "#000", 0.12)} /><line x1={1 * m} y1={-2.15 * m} x2={4.4 * m} y2={-2.15 * m} stroke="#2e2f28" strokeWidth={F(0.16 * m)} />
      <rect x={-3.3 * m} y={-0.75 * m} width={6.6 * m} height={0.75 * m} rx={0.35 * m} fill="#2b2a25" /></g>;
    o.push(<g key={"g" + i} transform={`translate(${F(x)},${F(G)})`}>{el}</g>);
    if (d) { const a = t - g.dieAt!; for (let q = 0; q < 6; q++) { const age = (a + q * 0.6) % 3.6; o.push(<circle key={`gs${i}_${q}`} cx={F(x + (hash(q + i) - 0.5) * m + age * 6)} cy={F(G - 2 * m - age * 22)} r={F(m * (0.8 + age * 1.2))} fill="#2a2622" opacity={F(0.5 * (1 - age / 3.6))} filter="url(#bsoft)" />); }
      o.push(<ellipse key={"gf" + i} cx={F(x)} cy={F(G - 1.0 * m)} rx={F(0.45 * m * (0.8 + 0.2 * Math.sin(t * 37 + i)))} ry={F(0.3 * m)} fill="#ff9a3a" opacity={0.8} filter="url(#bsoft)" />); } }
  return o;
}

export function frameSVG(t: number, labels = true) {
  const c = SC.cam(t), o: React.ReactNode[] = [], G = H / 2 + c.cy * c.S;
  const bl: BlastEv[] = [...SC.bombs.filter((b) => b.ti! + b.t < SC.dur + 1).map((b) => ({ t: b.t + b.ti!, x: b.tx! * 100, y: 0, kind: "shell" as const, size: b.kg >= 250 ? 2.6 : 1.5, mat: "dirt" as const, from: -1 as const })),
    ...SC.evs.filter((e) => e.kind === "rocket" || e.kind === "boom").map((e) => ({ t: e.t, x: e.x * 100, y: 0, kind: "shell" as const, size: e.kind === "rocket" ? 1.0 : 0.8, mat: "dirt" as const, from: -1 as const }))];
  const bc = { X: (xcm: number) => W / 2 + (xcm / 100 - c.cx) * c.S, px: (c.S * SC.Eg) / 100 * 1.0, L: () => G, t };
  const [shx, shy] = SC.env === "land" ? shake(bl.map((b) => ({ ...b, size: b.size * 0.25 })), t) : [0, 0];
  o.push(<Sky key="sky" />);
  o.push(<SkyClouds key="sc" cx={c.cx} cy={c.cy} S={c.S} layers={SC.env === "above" ? [{ z: 9, alt: (SC.cloudTop ?? 3000) + 1200, n: 6, w: 260, op: 0.8 }, { z: 4, alt: (SC.cloudTop ?? 3000) + 700, n: 5, w: 380, op: 0.9 }]
    : [{ z: 12, alt: 1600, n: 7, w: 300, op: 0.85 }, { z: 5, alt: 900, n: 5, w: 360, op: 0.9 }]} />);
  if (SC.env === "above") o.push(<CloudSea key="sea" cx={c.cx} cy={c.cy} S={c.S} top={SC.cloudTop!} hz={H / 2} />);
  else { o.push(<Land key="land" cx={c.cx} alt={Math.max(2, c.cy)} S={c.S} hz={H / 2} />); o.push(...groundUnits(t, c)); bl.forEach((b, i) => o.push(<Scorch key={"sc" + i} b={b} c={bc} />)); }
  // latar (paralaks z>1)
  SC.actors.forEach((a, i) => { if ((a.z ?? 1) > 1) { o.push(exhaust(a, t, c, "ex" + i)); o.push(<PlaneAt key={"pb" + i} a={a} t={t} c={c} k={"b" + i} />); } });
  for (const e of SC.evs) { const a = t - e.t; if (e.kind !== "flak88" || a < 0 || a > 5) continue; const [x, y] = scr(e.x, e.y + a * 1.5, c), r0 = c.S * 2.5;
    o.push(<g key={"fk" + e.t} filter="url(#bsoft)">{a < 0.08 && <circle cx={F(x)} cy={F(y)} r={F(r0 * 1.4)} fill="#ffd27a" />}{[0, 1, 2, 3].map((j) => <circle key={j} cx={F(x + (hash(j + e.t) - 0.5) * r0 * 1.6)} cy={F(y + (hash(j * 3 + e.t) - 0.5) * r0)} r={F(r0 * (0.8 + 1.6 * Math.sqrt(Math.min(1, a / 1.2))))} fill="#25231f" opacity={F(0.7 * (1 - a / 5))} />)}</g>); }
  SC.actors.forEach((a, i) => { if ((a.z ?? 1) === 1) { o.push(damage(a, t, c, "dm" + i)); o.push(exhaust(a, t, c, "ex" + i)); } });
  SC.actors.forEach((a, i) => { if ((a.z ?? 1) === 1) o.push(<PlaneAt key={"p" + i} a={a} t={t} c={c} k={"f" + i} />); });
  // bom jatuh (berputar mengikuti arah kecepatan)
  for (const [j, b] of SC.bombs.entries()) { const a = t - b.t; if (a < 0 || a > b.ti!) continue; const p = bombPath(SC.actors[+b.who].P, b.t), [x, y] = scr(p.x(a), p.y(a), c), ang = Math.atan2(-(p.vy - 9.8 * a), p.vx) / D2R, s = c.S * (b.kg >= 250 ? 1.1 : 0.7) * 1.6;
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    o.push(<g key={"bm" + j} transform={`translate(${F(x)},${F(y)}) rotate(${F(ang)}) scale(${F(s * 10) / 10})`}><ellipse rx={1.1} ry={0.33} fill="#2e3029" /><path d="M-1.1,0 L-1.6,-0.4 L-1.6,0.4 Z" fill="#2e3029" /></g>); }
  // peluru: garis tipis sepanjang jarak tempuh selama rana 90° (0,25/FPS)
  const SH = 0.25 / FPS;
  for (const r of RD) { const a = t - r.t; if (a < 0 || a > r.life + SH) continue; const z = r.b.who === "3" ? 3.2 : 1;
    const a1 = Math.min(a, r.life), a0 = Math.max(0, a - SH - (r.tr ? 0.02 : 0)), [x1, y1] = scr(r.x0 + r.vx * a1, r.y0 + r.vy * a1, c, z), [x0, y0] = scr(r.x0 + r.vx * a0, r.y0 + r.vy * a0, c, z);
    o.push(<line key={"r" + r.t + r.b.who} x1={F(x0)} y1={F(y0)} x2={F(x1)} y2={F(y1)} stroke={r.tr ? "#fff1c0" : "#e9e2cf"} strokeWidth={(r.b.cal === "37" ? 2.2 : r.tr ? 1.6 : 1) / Math.sqrt(z)} opacity={(r.tr ? 0.95 : 0.5) / Math.sqrt(z)} strokeLinecap="round" />);
    if (a < 0.05 && !r.b.from) { const [mx, my] = scr(r.x0, r.y0, c, z); o.push(<circle key={"mf" + r.t + r.b.who} cx={F(mx)} cy={F(my)} r={F(c.S * 0.7 / z)} fill="#ffe7a6" opacity={0.9} />); } }
  for (const e of SC.evs) { const a = t - e.t; if (e.kind !== "hit" || a < 0 || a > 0.25) continue; const s = pos(e.tgt!, e.t), [x, y] = scr(s.x + (hash(e.t * 9) - 0.5) * 4, s.y, c);
    o.push(<g key={"h" + e.t}>{[0, 1, 2, 3, 4, 5].map((j) => { const an = hash(j + e.t * 7) * Math.PI * 2, l = (1 + 3 * a / 0.25) * c.S; return <line key={j} x1={F(x)} y1={F(y)} x2={F(x + Math.cos(an) * l)} y2={F(y + Math.sin(an) * l)} stroke="#ffe08a" strokeWidth={1.6} opacity={F(1 - a / 0.25)} />; })}</g>); }
  for (const e of SC.evs) { if (e.kind !== "rocket") continue; const T0 = e.t - Math.hypot(e.x - e.x0!, e.y0!) / 380; if (t < T0 || t > e.t) continue; const k = (t - T0) / (e.t - T0), kk = Math.max(0, k - 0.25);
    const [x, y] = scr(e.x0! + (e.x - e.x0!) * k, e.y0! * (1 - k), c), [tx, ty] = scr(e.x0! + (e.x - e.x0!) * kk, e.y0! * (1 - kk), c);
    o.push(<g key={"rk" + e.t}><line x1={F(tx)} y1={F(ty)} x2={F(x)} y2={F(y)} stroke="#cfc8b8" strokeWidth={F(c.S * 1.2)} opacity={0.5} strokeLinecap="round" /><circle cx={F(x)} cy={F(y)} r={F(c.S * 0.8)} fill="#ffe08a" /></g>); }
  if (SC.env === "land") bl.forEach((b, i) => o.push(<Blast key={"bl" + i} b={b} c={bc} />));
  // awan dekat di depan kamera (dogfight/pembom): lewat cepat = rasa kecepatan
  if (MODE === "dogfight") { const k = c.S / 0.6; for (let i = 0; i < 4; i++) { const span = 2600, wx = i * span / 4 + 400 * hash(i), rel = ((wx - c.cx) % span + span * 1.5) % span - span / 2, sx = W / 2 + rel * k * 0.2, sy = H / 2 - ((SC.cloudTop! + 260 + 140 * hash(i * 3)) - c.cy) * k * 0.2;
    if (sx > -500 && sx < W + 500 && sy > -300 && sy < H + 300) o.push(<Cumulus key={"near" + i} x={sx} y={sy} w={560} seed={i * 31} op={0.55} />); } }
  const flash = bl.reduce((m, b) => { const a = t - b.t; return a >= 0 && a < 0.12 ? Math.max(m, 0.35 * (1 - a / 0.12) * b.size / 2.6) : m; }, 0);
  const out = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><CineDefs /><BlastDefs />{TEX_ON && <TextureDefs t={t} fps={FPS} />}</defs>
    <g transform={`translate(${shx},${shy})`}>{o}</g>
    {c.white != null && c.white > 0 && <rect width={W} height={H} fill="#f3f4f2" opacity={F(c.white * 100) / 100} />}
    {TEX_ON && <TextureOverlay W={W} H={H} strength={0.7} />}
    <CineGrade flash={flash} />
    {labels && <g fontFamily="DejaVu Sans" fill="#e9e4d8"><text x={20} y={BAR - 30} fontSize={14}>{`LAB · ${SC.title}`}</text><text x={20} y={BAR - 12} fontSize={11}>{`t=${t.toFixed(2)} s · ${SC.note}`}</text></g>}
  </svg>;
  return renderToStaticMarkup(out);
}

/** data audio: lintasan relatif kamera (50 Hz), peluru (+ titik lintas terdekat kamera untuk desing), bom, event */
export function audioScene() {
  const n = Math.round(SC.dur * 50), depth = { dogfight: 22, attack: 30, stuka: 40, bomber: 35 }[MODE];
  const tracks = SC.actors.map((a) => ({ id: a.id, par: 1 / (a.z ?? 1), siren: !!a.siren, s: [] as number[][] }));
  const camx: number[] = [], camy: number[] = [];
  for (let i = 0; i < n; i++) { const t = i / 50, c = SC.cam(t); camx.push(F(c.cx)); camy.push(F(c.cy));
    SC.actors.forEach((a, k) => { const s = at(a.P, t), z = a.z ?? 1; tracks[k].s.push([F((s.x - c.cx) / z), F((s.y - c.cy) / z), F(s.v)]); }); }
  // desing: lintasan peluru melewati kamera (pendengar di kedalaman `depth` m) dalam jarak < 45 m
  const rounds = RD.map((r) => { let best = 1e9, tb = 0, xb = 0;
    for (let a = 0; a <= r.life; a += 0.005) { const t = r.t + a, c = SC.cam(t), dx = r.x0 + r.vx * a - c.cx, dy = r.y0 + r.vy * a - c.cy, d = Math.hypot(dx, dy, depth); if (d < best) { best = d; tb = t; xb = dx; } }
    return { t: +r.t.toFixed(3), who: r.b.who, cal: r.b.cal, from: r.b.from ?? null, whiz: best < 45 ? { t: +tb.toFixed(3), d: +best.toFixed(1), dir: Math.sign(r.vx) || 1, x: +xb.toFixed(1) } : null }; });
  const bombs = SC.bombs.map((b) => ({ t: b.t, who: b.who, ti: b.ti, x: b.tx, kg: b.kg }));
  return { mode: MODE, dur: SC.dur, fps: FPS, depth, tracks, rounds, bombs, evs: SC.evs, camx, camy, env: SC.env };
}
export const SCENE = { dur: SC.dur, fps: FPS };
(globalThis as any).AIRSC = { frameSVG, audioScene, SCENE, MODE };
