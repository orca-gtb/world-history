// lab/v4/aircraft/airscene3.tsx — scene udara gaya "Realistic 2D / 2.5D" (arahan Nanda 5 Des 2026). LAB SAJA.
// AIR3 = konvoi | staffel
//   konvoi  : Il-2 menyergap konvoi Opel Blitz. Skala nyata pesawat : kendaraan, kamera dekat (bukan unit dibesarkan).
//   staffel : 1 Staffel Ju 87 D-5 = 4 Kette × 3 (3-3-3-3 = 12). Kette 1 diikuti penuh: V -> echelon -> rem tukik dibuka -> roll terbalik
//             -> tukikan 70–85° bergiliran tiap 3,5 dtk -> garpu bom (trapeze) mengayun -> lepas ±650 m -> pull-out berat
//             -> kabur rendah zig-zag (jinking) menghindari flak -> kumpul lagi. Kette 2 mulai menukik di kejauhan.
// Kamera: lensa (f px) -> jarak subjek D = f/S; pesawat di samping-belakang (lat m) tampak z = (D+lat)/D (paralaks nyata).
// Kejujuran: tampak samping 2D (bukan 3D); jarak antar-Kette dipadatkan; posisi/kecepatan/skala ukuran nyata.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plane, toM, smooth } from "./plane";
import { AAKind, AA_INFO } from "../fx/aa";
import { Ju87Rig, centerlineTransform } from "./ju87rig";
import { PLANES } from "./specs";
import { fly, at, type Seg, type St } from "./airscene";
import { Blast, Scorch, BlastDefs, type BlastEv } from "../infantry/fx_blast";
import { TextureDefs, TextureOverlay, TEX_ON } from "../fx/texture";
import { CineDefs, Sky, Land, CineGrade, Cumulus, W, H, BAR } from "../fx/cine";
import { RealDefs, RealGround, Foreground, Vehicle, Shadow } from "../fx/real";
import { PostProp, PostDefs, type Prop } from "../fx/post";
import { TerrainDefs, SmokeColumn, LongShadow, SnowGrade } from "../fx/terrain";
import { AtmosDefs, GVignette, gLoad, gShake, Dust, Sparks, RimSpill, SootFG, Casing, type Light } from "../fx/atmos";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const FPS = 30, D2R = Math.PI / 180, F = (n: number) => Math.round(n * 10) / 10;
export const MODE = ((globalThis as any).process?.env?.AIR3 || "staffel") as "konvoi" | "konvoi_il2" | "staffel" | "tank" | "bnz" | "level";
/** lapisan atmosfer Bagration (fx/atmos.tsx): aktif di adegan staffel, konvoi_il2, bnz, level; ATMOS=0 mematikan */
const ATM = ["staffel", "konvoi_il2", "bnz", "level"].includes(MODE) && (globalThis as any).process?.env?.ATMOS !== "0";
const ease = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const FN = 1256;   // lensa normal (±35 mm): FOV horizontal ±54°

type Cam = { cx: number; cy: number; S: number; hz: number; f?: number; roll?: number; /** serong pesawat terhadap kamera (°), untuk rig 2.5D */ yaw?: number; blur?: [number, number]; dof?: number; white?: number; hand?: number; shot: string };
type Actor = { id: string; P: St[]; lat: (t: number) => number; siren?: boolean; brakes?: [number, number]; trap?: number; gear?: number; rpm?: number;
  /** muzzle relatif pusat pesawat (m, maju; m, naik) */ gun?: [number, number]; zv?: number; /** jendela pull-out (jejak embun ujung sayap) */ pull?: [number, number];
  /** Ju 87 G: dua gondola meriam BK 3,7 di bawah sayap */ bk37?: boolean; /** mulai berasap (kena tembak), dtk */ smoke?: number };
type Burst = { who: string; t0: number; t1: number; rate: number; target?: string; miss?: [number, number]; to?: [number, number]; v: number; cal: "37" | "23" | "20" | "12"; from?: [number, number]; airburst?: boolean };
type Bomb = { who: string; t: number; kg: number; ti?: number; tx?: number };
type Gu = { v: "opel" | "zis5" | "t34" | AAKind; x: number; vx?: number; stop?: number; dead?: number; aimAt?: string };
type Ev = { t: number; kind: "rocket" | "boom" | "far"; x: number; y: number; x0?: number; y0?: number; lat?: number; size?: number; /** tank terbakar dari dalam (bukan ledakan tanah) */ brew?: boolean };
type Sc = { dur: number; actors: Actor[]; bursts: Burst[]; bombs: Bomb[]; gnd: Gu[]; props?: Prop[]; evs: Ev[]; cam: (t: number) => Cam; title: string; note: string;
  /** medan salju-lumpur + langit mendung */ snow?: boolean; /** posisi matahari di layar (px) */ sun?: [number, number]; /** senja (grade gelap-hangat) */ dusk?: boolean; /** unit darat yang mati saat peluru ke-n burst tiba: [indeks gnd, indeks burst, peluru ke-n] */ kills?: [number, number, number][] };

function bombPath(P: St[], tr: number) { const s = at(P, tr), vx = s.v * Math.cos(s.h * D2R), vy = s.v * Math.sin(s.h * D2R);
  const ti = (vy + Math.sqrt(vy * vy + 2 * 9.8 * s.y)) / 9.8; return { s, vx, vy, ti, x: (a: number) => s.x + vx * a, y: (a: number) => s.y + vy * a - 4.9 * a * a }; }
const shift = (P: St[], dx: number, dy = 0): St[] => P.map((s) => ({ ...s, x: s.x + dx, y: s.y + dy }));
const tWhen = (P: St[], f: (s: St) => boolean, t0 = 0) => { for (let t = t0; t < 80; t += 0.01) if (f(at(P, t))) return t; return 80; };
/** getaran kamera genggam (px) */
/** noise Perlin 1D (gradien) -1..1 */
const pn = (x: number, sd: number) => { const i = Math.floor(x), f = x - i, g0 = hash(i * 1.7 + sd) * 2 - 1, g1 = hash((i + 1) * 1.7 + sd) * 2 - 1, u = f * f * (3 - 2 * f); return 2 * lerp(g0 * f, g1 * (f - 1), u); };
const fbm = (x: number, sd: number) => pn(x, sd) * 0.65 + pn(x * 2.3, sd + 11) * 0.25 + pn(x * 5.1, sd + 23) * 0.1;
/** getaran kamera genggam (px) — Perlin, bukan sinus */
const hand = (t: number, a: number) => [a * 2.2 * fbm(t * 1.6, 3), a * 2.2 * fbm(t * 1.4, 41)];

// ═════════ KONVOI lama (Il-2), AIR3=konvoi_il2 ═════════
const KONVOI_IL2 = (): Sc => {
  const v = 92, lead: Seg[] = [{ d: 1, v }, { d: 1, v, turn: -22 }, { d: 5.6, v }, { d: 1.6, v, turn: 13.6 }, { d: 1.8, v }, { d: 2, v, turn: 12 }, { d: 5, v }];
  const P1 = fly(-150, 252, 0, lead), P2 = fly(-215, 286, 0, lead);
  const rk = (P: St[], t: number, tx: number) => { const s = at(P, t), d = Math.hypot(tx - s.x, s.y); return { t: t + d / 380, kind: "rocket" as const, x: tx, y: 0, x0: s.x, y0: s.y - 0.6 }; };
  const rks = [rk(P1, 6.0, 702), rk(P1, 6.15, 724), rk(P2, 6.7, 746), rk(P2, 6.85, 736)], stop = rks[0].t;
  let tr = 8.0; for (let t = 7.0; t < 10.5; t += 0.01) { const b = bombPath(P1, t); if (b.x(b.ti) >= 790) { tr = t; break; } }
  const bi = tr + bombPath(P1, tr).ti, fin = [702, 724, 746, 768, 790], deadAt = [rks[0].t, rks[1].t, rks[2].t + 0.4, undefined, bi];
  const gnd: Gu[] = [{ v: "flak38", x: 668, dead: 6.35, aimAt: "0" }, ...fin.map((x, k) => ({ v: "opel" as const, x: x - 8 * stop, vx: 8, stop, dead: deadAt[k] }))];
  const evs: Ev[] = [...rks, { t: 6.35, kind: "boom", x: 668, y: 0 }];
  const cam = (t: number): Cam => {
    if (t < 3.4) { const p = at(P1, t); return { cx: p.x + 6, cy: p.y - 2, S: 26, hz: 360, shot: "ikut Il-2 (85 mm)", f: 3200, hand: 1.2 }; }
    if (t < 6.6) { const p = at(P1, t), k = ease((t - 4.6) / 1.2); return { cx: p.x + 10 - 4 * k, cy: p.y - 1.5, S: lerp(22, 30, k), hz: 360, shot: "tukikan & tembakan", f: 3200, hand: 1.8 + 2 * k }; }
    // kamera rendah di tepi jalan (24 mm), menengadah saat Il-2 melintas
    let cx = 0; for (let i = 0; i < 12; i++) cx += Math.max(706, Math.min(782, at(P1, Math.max(6.6, t - i * 0.06)).x + 4)); cx /= 12;
    const up = ease((t - 9.0) / 0.9) * (1 - ease((t - 10.9) / 1.2));
    return { cx, cy: 1.6, S: 34, hz: 504 + 190 * up, shot: "tepi jalan, menengadah", hand: 2.2 };
  };
  return { dur: 15, actors: [{ id: "il2", P: P1, lat: () => 0, gun: [1.6, -0.4] }, { id: "il2", P: P2, lat: () => 28, gun: [1.6, -0.4] }], gnd, evs, cam,
    bombs: [{ who: "0", t: tr, kg: 100 }, { who: "0", t: tr + 0.12, kg: 100 }],
    bursts: [{ who: "0", t0: 5.2, t1: 6.0, rate: 9, to: [668, 0], v: 880, cal: "23" }, { who: "1", t0: 7.0, t1: 7.8, rate: 9, to: [757, 0], v: 880, cal: "23" },
      { who: "flak", from: [668, 1.6], t0: 3.6, t1: 6.3, rate: 4.5, target: "0", miss: [14, 8], v: 900, cal: "20" }],
    title: "Il-2 menyergap konvoi Opel Blitz", note: "skala nyata · Il-2 11,6 m : Opel Blitz 6,0 m" };
};

// ═════════ KONVOI v3: POV musuh, pos pertahanan Soviet (arahan Nanda 6 Des 2026) ═════════
// Target darat = pos pertahanan Soviet: truk ZiS-5 parkir di bawah jaring kamuflase, bunker kayu-tanah, parit karung pasir,
// tenda, drum BBM, meriam AA 61-K 37 mm + DShK di cincin karung pasir; hutan cemara/birch & izba di belakang (latar berlapis).
// Kette Ju 87 D-5 TETAP dalam formasi echelon rapat (25 m) sampai giliran menukik: #1 mendorong hidung dulu, #2 mulai
// tepat saat #1 baru selesai mendorong hidung (jeda acak 0,x dtk), #3 menyusul (jeda acak 1,x dtk). Tukik landai 30°,
// lepas ±110 m, lewat di atas kepala kamera (pos AA depan); bom #1 meledak 1,50 dtk setelah #1 lewat. Tiap pesawat
// mengincar sasaran berbeda di pos (truk parkir, bunker, pos AA belakang) karena titik tukiknya bergeser bersama giliran.
const KONVOI = (): Sc => {
  const REL = 110, SP = 25, seg0: Seg[] = [{ d: 2.0, v: 100 }, { d: 1.0, v: 112, turn: -30 }];
  const P0a = fly(0, 470, 0, [...seg0, { d: 30, v: 130 }]), rel = tWhen(P0a, (s) => s.y <= REL, 2.5);
  const segs: Seg[] = [...seg0, { d: rel - 3.0 + 0.25, v: 130 }, { d: 1.2, v: 128, turn: 25 }, { d: 2.2, v: 132 }, { d: 3, v: 134, turn: 3 }, { d: 20, v: 136, turn: 0.6 }];
  const b0 = bombPath(fly(0, 470, 0, segs), rel), tImp0 = rel + b0.ti;
  const r1 = hash(61.7), r2 = hash(19.3), gs = r1 < 0.5 ? [0.3 + 0.6 * r2, 1.1 + 0.5 * r1] : [1.1 + 0.5 * r2, 0.3 + 0.6 * r1];
  const dly = [0, gs[0], gs[0] + gs[1]], lats = [-46, -36, -26];
  const T0 = 4.0;
  const Ps = dly.map((d, k) => fly(-100 * T0 - SP * k, 470 + 4 * k, 0, [{ d: d + T0, v: 100 }, ...segs]));   // formasi rapat; giliran = segmen datar lebih panjang
  const tImp = dly.map((d) => tImp0 + d + T0), xImp = Ps.map((P, k) => { const b = bombPath(P, rel + T0 + dly[k]); return b.x(b.ti); }), X0 = xImp[0];
  const tPass = tImp[0] - 1.5, xc = at(Ps[0], tPass).x;   // kamera di pos AA depan
  const gnd: Gu[] = [{ v: "k61", x: xc + 18, aimAt: "0" }, { v: "dshk", x: xc - 10, aimAt: "1" },
    { v: "zis5", x: X0 - 22 }, { v: "zis5", x: X0 - 3, dead: tImp[0] }, { v: "zis5", x: X0 + 13, dead: tImp[0] + 0.12 }, { v: "t34", x: X0 + 38 },
    { v: "dshk", x: xImp[1] - 14, aimAt: "2", dead: tImp[1] + 0.05 }, { v: "zis5", x: xImp[1] + 26 }, { v: "zis5", x: xImp[1] + 46 },
    { v: "zis5", x: xImp[2] - 18 }, { v: "k61", x: xImp[2] + 2, aimAt: "0", dead: tImp[2] }];
  const props: Prop[] = [
    { k: "net", x: X0 - 22, lat: -0.3, w: 7, h: 3.3 }, { k: "net", x: X0 - 3, lat: -0.3, w: 7, h: 3.3, dead: tImp[0] }, { k: "net", x: xImp[1] + 26, lat: -0.3, w: 7, h: 3.3 }, { k: "net", x: xImp[1] + 46, lat: -0.3, w: 7, h: 3.3 },
    { k: "bunker", x: xImp[1], lat: 4, w: 6, h: 1.1, dead: tImp[1] }, { k: "bunker", x: xc + 60, lat: 6, w: 5, h: 1.0 },
    { k: "drums", x: X0 + 6, lat: 3, w: 4, dead: tImp[0] }, { k: "crates", x: X0 + 50, lat: 2, w: 5 }, { k: "crates", x: xc + 34, lat: 1, w: 4 }, { k: "drums", x: xImp[2] - 34, lat: 2, w: 3 },
    { k: "tent", x: X0 + 26, lat: 16, w: 5, h: 1.2 }, { k: "tent", x: X0 - 52, lat: 18, w: 5, h: 1.2 }, { k: "tent", x: xImp[2] + 30, lat: 20, w: 5, h: 1.2 },
    { k: "izba", x: X0 - 44, lat: 62, w: 9, h: 1 }, { k: "izba", x: X0 + 84, lat: 70, w: 8, h: 1 }, { k: "izba", x: xImp[2] + 36, lat: 58, w: 9, h: 1 }, { k: "izba", x: xc + 44, lat: 64, w: 8, h: 1 },
    { k: "ring", x: xc + 18, lat: -2.5, w: 5.5 }, { k: "ring", x: xc - 10, lat: -2.2, w: 3.5 }, { k: "ring", x: xImp[2] + 2, lat: -2.5, w: 5.5, dead: tImp[2] }, { k: "ring", x: xImp[1] - 14, lat: -2.2, w: 3.5 },
    { k: "sandbag", x: xc + 2, lat: -5, w: 10, h: 0.9 }];
  for (let x = Math.min(xc, X0) - 120; x < xImp[2] + 60; x += 40) props.push({ k: "trench", x, lat: 9, w: 34 });
  for (let x = Math.min(xc, X0) - 220, i = 0; x < xImp[2] + 340; x += 5 + 5 * hash(i * 1.9), i++)
    props.push({ k: hash(i * 3.3) < 0.62 ? "pine" : "birch", x, lat: 95 + 45 * hash(i * 7.7), h: 1.2 + 0.7 * hash(i * 5.1), seed: i });
  const latK = (k: number) => (t: number) => { const u = tPass + dly[k] - t; return u > 0 ? lats[k] + 650 * Math.pow(Math.min(u, 8) / 6, 1.3) : lats[k] - 4 * u; };
  const yPass = at(Ps[0], tPass).y, mid = (X0 + xImp[2]) / 2;
  const cam = (t: number): Cam => {
    // 1) establishing: pos pertahanan, truk parkir di bawah jaring, deru mesin mulai terdengar
    if (t < 3.6) { const k = ease(t / 3.6); return { cx: lerp(X0 - 26, X0 - 8, k), cy: 1.8, S: lerp(17, 19, k), hz: 476, shot: "pos pertahanan Soviet: truk parkir di bawah jaring, bunker, parit", hand: 0.8 }; }
    // 2) pos AA depan: 61-K & DShK mengangkat laras lalu menembak ke langit
    if (t < 6.2) { const k = ease((t - 3.6) / 2.6); return { cx: xc + 16 + 2 * k, cy: 1.3, S: lerp(52, 62, k), hz: 500, shot: "pos AA depan: 61-K menembak", hand: 1.2 + 1.6 * k }; }
    // 3) menoleh & menengadah: Kette echelon, flak meledak di sekitarnya, menukik bergiliran
    if (t < tPass - 0.9) { const k = ease((t - 6.2) / 0.45), z = ease((t - 6.6) / (tPass - 7.6)), S = lerp(30, lerp(3.4, 5.2, z), k), f = 3200;
      const tt = t - 0.25, p = at(Ps[1], tt), zz = Math.max(0.15, (f / S + latK(1)(tt)) / (f / S)), hzT = Math.max(590, 300 + (p.y - 1.8) * S / zz);
      return { cx: lerp(xc + 14, p.x + 10, k), cy: 1.8, S, f, hz: lerp(480, hzT, k), shot: "menoleh: Kette echelon menukik bergiliran", hand: 1.4 + 1.2 * z, blur: [14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 6.2) / 0.45))), 0] }; }
    // 4) melesat di atas kepala
    if (t < tPass + 1.2) { const k = ease((t - tPass + 0.9) / 2.1); return { cx: xc - 30 + 70 * k, cy: yPass - 20, S: 6, f: 900, hz: 700, shot: "melesat di atas kepala", hand: 2.8, blur: [5 * Math.sin(Math.PI * k), 0] }; }
    // 5) whip-pan ke pos: bom beruntun menghantam truk parkir, bunker, pos AA belakang
    // kamera mengejar tiap ledakan (pan cepat ke sasaran berikutnya, tiba sesaat sebelum bom jatuh)
    const fol = (t: number) => { let x = X0 + 4; for (let k = 1; k < 3; k++) { const a = tImp[k - 1] + 0.3, b = tImp[k] - 0.08; x = lerp(x, xImp[k] + 4, ease((t - a) / (b - a))); } return x; };
    if (t < tImp[2] + 2.0) { const q = Math.min(1, (t - tPass - 1.2) / 0.3), k = ease(q); return { cx: lerp(xc + 60, fol(t), k), cy: lerp(yPass - 20, 2.2, k), S: lerp(6, 10, k), f: lerp(900, 1256, k), hz: lerp(700, 470, k), shot: "pos dihantam", hand: 2.0, blur: [24 * Math.sin(Math.PI * q) + 10 * Math.max(0, Math.abs(fol(t + 0.03) - fol(t)) / 3 - 0.2), 0] }; }
    // 6) sisa: dorong pelan ke truk & bunker terbakar, deru Kette tertinggal
    const k = ease((t - tImp[2] - 2.0) / 4.5); return { cx: lerp(xImp[2] + 4, mid, k), cy: 2.2, S: lerp(10, 6.5, k), hz: 476, shot: "sisa: pos terbakar, deru tertinggal", hand: 1.2 };
  };
  const actors: Actor[] = Ps.map((P, k) => ({ id: "ju87d5", P, lat: latK(k), siren: true, gear: 1, brakes: [T0 + 1.4 + dly[k], rel + T0 + dly[k] + 0.8] as [number, number], trap: rel + T0 + dly[k], rpm: 1500 }));
  return { dur: Math.ceil(tImp[2] + 7), actors, gnd, props, evs: [], cam,
    bombs: Ps.map((_, k) => ({ who: String(k), t: rel + T0 + dly[k], kg: 250 })),
    bursts: [
      { who: "k61a", from: [xc + 18, 2.0], t0: 4.3, t1: tImp[0] + 0.6, rate: 2.0, target: "0", miss: [45, 35], v: 880, cal: "37", airburst: true },
      { who: "dshka", from: [xc - 10, 1.6], t0: 4.9, t1: tImp[0] + 1.0, rate: 9, target: "1", miss: [30, 20], v: 850, cal: "12" },
      { who: "k61b", from: [xImp[2] + 2, 2.0], t0: 5.6, t1: tImp[2] - 0.1, rate: 2.0, target: "1", miss: [55, 40], v: 880, cal: "37", airburst: true },
      { who: "dshkb", from: [xImp[1] - 14, 1.6], t0: 5.3, t1: tImp[1], rate: 9, target: "2", miss: [35, 25], v: 850, cal: "12" }],
    title: "POV pos pertahanan Soviet: Kette Ju 87 menyerang", note: `giliran tukik ${gs[0].toFixed(2)} / ${gs[1].toFixed(2)} dtk · lewat-ke-ledakan 1,50 dtk · formasi echelon ${SP} m · tukik 30°` };
};


// ═════════ TANK: Ju 87 G "Kanonenvogel" memburu kolom T-34 (arahan Nanda 6 Des 2026) ═════════
// Medan: no man's land musim dingin, salju tipis berlumpur, kawah, pohon patah, kawat berduri, bangkai kendaraan Jerman
// (Panzer IV, Sd.Kfz. 251, Opel Blitz) yang ditinggal saat mundur; kolom 5 T-34 maju di jalan lumpur untuk memukul mundur lagi.
// Kette 3 Ju 87 G datang dari belakang kolom (dari kiri) dalam echelon, menukik landai 20° bergiliran, menembak BK 3,7 dari
// ±420 m sampai ±160 m (sumber: akurasi menuntut jarak dekat, < ±400 yard; hanya beberapa tembakan per lintasan), lalu
// menarik naik di atas sasaran. Tiap pesawat mengincar T-34 berbeda (sasaran ditentukan oleh giliran, formasi tidak pecah).
// Perkiraan (belum bersumber primer): sudut tukik 20°, kecepatan peluru ±1.100 m/s, kecepatan kolom 5 m/s di lumpur.
const TANK = (): Sc => {
  const VT = 5, SPC = 40, NT = 5, tank0 = (j: number) => -SPC * j;   // T-34 ke-j (0 = kepala kolom) di t=0
  // setelah menembak: pull-out ke DATAR ±19 m di atas kolom (flatting / terbang rendah), liuk kecil, tidak naik lagi (koreksi Nanda 6 Des 2026)
  const H0 = 260, V0 = 95, GL = 20, YPU = 35, T1 = 7.0;
  const segs = (Tl: number, Tg: number): Seg[] => [{ d: Tl, v: V0 }, { d: 1.0, v: 98, turn: -GL }, { d: Tg, v: 104 }, { d: 0.9, v: 106, turn: GL / 0.9 }, { d: 2.6, v: 108 },
    { d: 0.8, v: 108, turn: 1.5 }, { d: 0.8, v: 108, turn: -1.5 }, { d: 0.8, v: 108, turn: 1.5 }, { d: 0.8, v: 108, turn: -1.5 }, { d: 30, v: 106 }];
  const Pp = fly(0, H0, 0, [{ d: T1, v: V0 }, { d: 1.0, v: 98, turn: -GL }, { d: 30, v: 104 }]), tpu0 = tWhen(Pp, (s) => s.y <= YPU, T1 + 1), Tg = tpu0 - T1 - 1.0;
  const HD = YPU / Math.tan(GL * D2R);   // jarak datar saat menarik naik
  const tgt = [NT - 1, 2, 0];   // #1 -> T-34 paling belakang, #2 -> tengah, #3 -> kepala kolom
  const dly = tgt.map((j, k) => (tank0(j) - tank0(tgt[0]) + 25 * k) / (V0 - VT));   // giliran: segmen datar lebih panjang
  const xp0 = at(fly(0, H0, 0, segs(T1, Tg)), tpu0).x, X0 = tank0(tgt[0]) + VT * tpu0 - HD - xp0;
  const Ps = dly.map((d, k) => fly(X0 - 25 * k, H0 + 5 * k, 0, segs(T1 + d, Tg)));
  const tPU = dly.map((d) => tpu0 + d), lats0 = [-30, -14, 2];
  const latK = (k: number) => (t: number) => lats0[k] * (1 - ease((t - T1 - dly[k] - 0.2) / 1.6)) + (t > tPU[k] + 1.5 ? 12 * k * ease((t - tPU[k] - 1.5) / 3) : 0);
  // jendela tembak per pesawat: jarak miring 420 -> 160 m ke sasaran
  const sl = (k: number, t: number) => { const s = at(Ps[k], t), x = tank0(tgt[k]) + VT * t; return Math.hypot(s.x - x, s.y - 2); };
  const fw = tgt.map((_, k) => { const a = tWhen(Ps[k], () => false, 0); let t0 = 0, t1 = 0; for (let t = T1 + dly[k]; t < tPU[k] + 0.5; t += 0.01) { const d = sl(k, t); if (!t0 && d <= 420) t0 = t; if (d >= 160) t1 = t; } void a; return [t0, Math.min(t1, tPU[k] - 0.15)]; });
  const gnd: Gu[] = Array.from({ length: NT }, (_, j) => ({ v: "t34" as const, x: tank0(j), vx: VT }));
  const bursts: Burst[] = tgt.map((j, k) => ({ who: String(k), t0: fw[k][0], t1: fw[k][1], rate: 2.6, target: "g" + j, miss: [3.2, 1.4] as [number, number], v: 1100, cal: "37" as const }));
  const kills: [number, number, number][] = tgt.map((j, k) => [j, k, 3]);   // tembakan ke-4 (pasangan ke-2) menembus dek mesin
  const props: Prop[] = [];
  const X1 = tank0(NT - 1) - 160, X2 = VT * 24 + 140;
  // bangkai Jerman (tanpa marka), dekat & jauh, miring di lumpur
  for (const [k, x, lat, h] of [["wpz4", -84, -7, -6], ["wtruck", -128, -3, 9], ["wpz4", -95, 9, -4], ["wht", -20, -5, 5], ["wtruck", 52, 14, 8], ["wpz4", 118, -3, 3], ["wht", 175, 22, -6], ["wtruck", -150, 26, 10],
    ["wpz4", -230, 38, -5], ["wpz4", 245, 46, 4], ["wht", 80, 64, 7], ["wtruck", 300, 30, -3], ["wht", -300, 12, 6], ["wpz4", 30, 95, 2]] as const)
    props.push({ k, x, lat, h, seed: x * 0.13 });
  for (let x = X1, i = 0; x < X2; x += 14 + 22 * hash(i * 2.3), i++) props.push({ k: "crater", x, lat: (i % 3 ? -9 + 14 * hash(i * 1.7) : 10 + 60 * hash(i * 4.1)), w: 3 + 4 * hash(i * 6.7), seed: i });
  for (let x = X1, i = 0; x < X2; x += 9 + 14 * hash(i * 3.9), i++) props.push({ k: hash(i * 1.1) < 0.55 ? "stump" : "bare", x, lat: 30 + 110 * hash(i * 8.3), h: 0.8 + 0.8 * hash(i * 5.5), seed: i });
  for (let x = X1; x < X2; x += 30) props.push({ k: "wire", x, lat: 18, w: 24, seed: x });
  for (let x = X1, i = 0; x < X2; x += 11 + 15 * hash(i * 7.1), i++) props.push({ k: "snow", x, lat: -6 + 40 * hash(i * 9.2), w: 2 + 4 * hash(i * 2.2), h: 0.6 + 0.6 * hash(i), seed: i });
  const tx = (j: number, t: number) => tank0(j) + VT * t;
  const kt = (k: number) => SC_KILL[k] ?? 99;
  const cam = (t: number): Cam => {
    // 1) establishing rendah: no man's land, bangkai Jerman di depan, kolom T-34 merayap di lumpur
    if (t < 4.0) { const k = ease(t / 4); return { cx: lerp(-112, -96, k), cy: 1.3, S: lerp(20, 23, k), hz: 470, shot: "no man's land: kolom T-34 maju melewati bangkai Jerman", hand: 0.8 }; }
    // 2) telefoto udara: Kette Ju 87 G echelon, gondola BK 3,7 di bawah sayap
    if (t < T1 + 0.7) { const p = at(Ps[0], t); return { cx: p.x + 6 - 0.6 * (t - 4), cy: p.y - 1.5, S: 21, hz: 380, f: 3200, yaw: 16, shot: "Kette Ju 87 G (Kanonenvogel) dari belakang kolom", hand: 0.9, dof: 2 }; }
    // 3) ikut #1 menukik & menembak (kamera di samping-belakang)
    if (t < kt(0) - 0.85) { const p = at(Ps[0], t), k = ease((t - T1 - 0.7) / 1.2); return { cx: p.x + lerp(6, 2, k), cy: p.y - lerp(1.5, 4, k), S: lerp(21, 15, k), hz: lerp(380, 300, k), f: 2400, yaw: 20, roll: -3 * k, shot: "#1 menukik 20°, BK 3,7 menembak", hand: 1.4 + 1.2 * k }; }
    // 4) darat dekat: T-34 paling belakang dihantam dari belakang, terbakar
    if (t < kt(0) + 1.9) { const x = tx(tgt[0], Math.min(t, kt(0))); return { cx: x + 4, cy: 1.4, S: 30, hz: 472, shot: "T-34 belakang dihantam dari belakang", hand: 1.6 }; }
    // 5) lebar dari samping kolom, menengadah: #2 & #3 menukik bergiliran, dua T-34 lagi terbakar
    if (t < kt(2) + 1.6) { const k = ease((t - kt(0) - 1.9) / 0.6), m = lerp(tx(2, t), tx(1, t), 0.5) + 6; return { cx: lerp(tx(tgt[0], kt(0)) + 4, m, k), cy: 1.6, S: lerp(30, 6.5, k), hz: lerp(472, 540, k), shot: "kolom dihantam bergiliran, pesawat mendatar rendah di atas kolom", hand: 1.4 }; }
    // 6) sisa: dorong pelan melewati T-34 terbakar di antara bangkai Jerman; Kette menjauh rendah
    const k = ease((t - kt(2) - 1.6) / 5); return { cx: lerp(tx(1, t), tx(0, kt(2)) - 2, k), cy: 1.5, S: lerp(11, 14, k), hz: lerp(520, 470, k), shot: "sisa: tiga T-34 terbakar di antara bangkai Jerman", hand: 1.0 };
  };
  const actors: Actor[] = Ps.map((P, k) => ({ id: "ju87d5", P, lat: latK(k), gear: 1, rpm: 1500, bk37: true, gun: [5.75, -0.9] as [number, number] }));
  return { dur: Math.ceil(tPU[2] + 8), actors, bursts, bombs: [], gnd, props, evs: [], cam, snow: true, kills,
    title: "Ju 87 G (BK 3,7) memburu kolom T-34 di no man's land", note: `skala nyata · giliran ${dly[1].toFixed(2)}/${(dly[2] - dly[1]).toFixed(2)} dtk · tukik 20° · tembak 420→160 m · lalu terbang rendah ±${Math.round(at(Ps[0], tPU[0] + 2).y)} m` };
};
const SC_KILL: number[] = [];


// ═════════ BNZ: pola boom-and-zoom generik "See–Decide–Attack–Break" (order Bagration F4, Nanda 6 Des 2026) ═════════
// Ilustrasi taktik pemburu Jerman 1944 secara umum, TANPA nama pilot. Bf 109 G (siluet F-4 dipakai sebagai pengganti; G-6 punya
// tonjolan kap MG 131) di atas & dari arah matahari, push-over (DB 605 injeksi langsung -> mesin tidak mati saat G negatif),
// tukik 30°, pull-out ±4–5 G, tembak jarak dekat (±110 m, MG 151/20 + 2× MG 131), lalu zoom climb (tidak dogfight belok).
// Sasaran: Yak-9 terbang datar, kena, berasap, turun. Angka laju tembak/kecepatan = pembulatan; lihat BAGRATION-AV-SPEC.md.
const BNZ = (): Sc => {
  const segT: Seg[] = [{ d: 10.6, v: 125 }, { d: 9, v: 118, turn: -3.2, roll: 35 }];
  const PT = fly(0, 2000, 0, segT);
  const seg: Seg[] = [{ d: 3.0, v: 150 }, { d: 3.0, v: 160, turn: -10 }, { d: 2.4, v: 190 }, { d: 1.6, v: 190, turn: 14 }, { d: 1.0, v: 185, turn: 1 }, { d: 4.0, v: 170, turn: 13 }, { d: 5, v: 135 }];
  const tF = 10.0, raw = fly(0, 0, 0, seg), pr = at(raw, tF), pt = at(PT, tF);
  const PB = shift(raw, pt.x - 110 - pr.x, pt.y + 22 - pr.y);
  const actors: Actor[] = [{ id: "bf109f4", P: PB, lat: () => 0, gun: [2.0, 0.1], pull: [11.0, 15.0], rpm: 2600 }, { id: "yak9", P: PT, lat: () => 14, smoke: tF + 0.22, rpm: 2200 }];
  const cam = (t: number): Cam => {
    const b = at(PB, t), y = at(PT, t);
    if (t < 3.0) return { cx: b.x - 2, cy: b.y + 1.5, S: 26, f: 3200, hz: 360, yaw: 14, shot: "SEE: Bf 109 tinggi, matahari di belakangnya (85 mm)", hand: 0.9 };
    if (t < 5.0) return { cx: y.x + 1, cy: y.y, S: 12, f: 6000, dof: 1, hz: 360, yaw: 10, shot: "SEE: sasaran jauh di bawah, Yak-9 terbang datar, belum sadar", hand: 1.2 };
    if (t < 8.4) { const k = ease((t - 5) / 3.4); return { cx: b.x - 4 + 3 * k, cy: b.y + 6 - 4 * k, S: lerp(13, 17, k), f: 2400, hz: 330, yaw: 20, roll: -4 * k, shot: "DECIDE: push-over, tukik 30° dari arah matahari", hand: 1.4 + 1.2 * k }; }
    if (t < tF) { const k = ease((t - 8.4) / 1.6); return { cx: b.x + 2 + 30 * k, cy: b.y - 2 - 8 * k, S: lerp(18, 9, k), f: 2400, hz: 360, yaw: 18, shot: "ATTACK: pull-out ±4–5 G, menutup jarak dari belakang-atas", hand: 2.2 }; }
    if (t < 11.3) { const mx = (b.x + y.x) / 2, my = (b.y + y.y) / 2; return { cx: mx + 6, cy: my, S: 7.2, f: 2400, hz: 360, yaw: 14, shot: "ATTACK: tembak jarak dekat ±110 m, rentetan singkat", hand: 1.8 }; }
    if (t >= 13.6) { const k = ease((t - 13.6) / 1.2); return { cx: y.x - 4 - 8 * k, cy: y.y + 2, S: lerp(10, 16, k), f: 2400, hz: 360, yaw: 12, roll: -6 * k, shot: "BREAK: Yak-9 berasap turun; Bf 109 sudah jauh di atas", hand: 1.6 }; }
    const k = ease((t - 11.3) / 2.5), mx = (b.x + y.x) / 2, my = (b.y + y.y) / 2, Sfit = Math.min(7.2, 0.62 * W / Math.max(1, Math.hypot(b.x - y.x, (b.y - y.y) * 1.8)));
    return { cx: lerp(mx + 6, mx, k), cy: my, S: lerp(7.2, Sfit, k), f: 2000, hz: 360, yaw: 18, shot: "BREAK: zoom climb, energi disimpan; Yak-9 berasap turun", hand: 1.3 };
  };
  return { dur: 18, actors, bombs: [], gnd: [], evs: [], cam, sun: [210, 130],
    bursts: [{ who: "0", t0: tF, t1: tF + 0.75, rate: 11, target: "1", miss: [2.6, 1.2], v: 800, cal: "20" }, { who: "0", t0: tF - 0.05, t1: tF + 0.75, rate: 14, target: "1", miss: [3.4, 1.6], v: 750, cal: "12" }],
    title: "Boom-and-zoom generik: Bf 109 dari arah matahari vs Yak-9", note: "ilustrasi taktik 1944 · siluet Bf 109 F-4 pengganti G-6 · tanpa nama pilot" };
};

// ═════════ LEVEL: formasi V He 111 + bom beruntun (stick/carpet), order Bagration F4 ═════════
// Kejujuran: Juni 1944 bomber Jerman di front tengah umumnya menyerang MALAM (simpul rel, gudang). Adegan ini senja & ilustratif.
// He 111 H Kette (3) formasi V, 700 m (dipadatkan dari ketinggian nyata yang lebih tinggi supaya jatuh bom ±12 dtk muat di layar),
// tiap pesawat melepas 8 × SC 50 berselang 0,12 dtk -> deret ledakan berjalan sepanjang sasaran (pos/kolom truk).
const LEVEL = (): Sc => {
  const v = 92, A = 700, segs: Seg[] = [{ d: 30, v }];
  const Ps = [fly(-460, A, 0, segs), fly(-498, A + 10, 0, segs), fly(-515, A - 8, 0, segs)], lats = [0, -38, 34];
  const tR = 5.0, bombs: Bomb[] = [];
  Ps.forEach((_, k) => { for (let j = 0; j < 8; j++) bombs.push({ who: String(k), t: tR + 0.25 * k + j * 0.12, kg: 50 }); });
  const ti = Math.sqrt(2 * A / 9.8), xImp = (k: number, j: number) => at(Ps[k], tR + 0.25 * k + j * 0.12).x + v * ti;
  const x0 = xImp(0, 0), x1 = xImp(0, 7), tI = tR + ti;
  const gnd: Gu[] = [{ v: "zis5", x: x0 - 10 }, { v: "zis5", x: x0 + 18, dead: tI + 0.4 }, { v: "t34", x: x0 + 52, dead: tI + 0.75 }, { v: "zis5", x: x1 + 14 }, { v: "zis5", x: x1 + 40 }];
  const props: Prop[] = [];
  for (let x = x0 - 160, i = 0; x < x1 + 220; x += 6 + 6 * hash(i * 1.9), i++) props.push({ k: hash(i * 3.3) < 0.6 ? "pine" : "birch", x, lat: 90 + 50 * hash(i * 7.7), h: 1.2 + 0.7 * hash(i * 5.1), seed: i });
  props.push({ k: "izba", x: x0 - 40, lat: 60, w: 9, h: 1 }, { k: "izba", x: x1 + 70, lat: 66, w: 8, h: 1 }, { k: "trench", x: x0 + 30, lat: 9, w: 40 }, { k: "drums", x: x0 + 36, lat: 3, w: 4, dead: tI + 0.6 });
  const cam = (t: number): Cam => {
    const L = at(Ps[0], t);
    if (t < 4.4) { const k = ease(t / 4.4); return { cx: L.x - 22 + 8 * k, cy: L.y - 16, S: 5.2, f: 2400, hz: 300, yaw: 16, shot: "formasi V He 111 (Kette), senja", hand: 0.7 }; }
    if (t < 7.6) return { cx: L.x + 4, cy: L.y - 3, S: 15, f: 2400, hz: 330, yaw: 12, shot: "pintu bom terbuka: 8 × SC 50 dilepas beruntun (0,12 dtk)", hand: 1.0 };
    if (t < tI - 0.8) { const k = ease((t - 7.6) / (tI - 8.4)), a = t - tR - 0.4, bx = at(Ps[0], tR + 0.4).x + v * a, by = A - 4.9 * a * a;
      return { cx: bx + 3, cy: by + 1, S: lerp(14, 11, k), f: 2400, hz: lerp(330, 420, k), yaw: 8, shot: "bom jatuh: deret bom miring searah laju pesawat", hand: 1.2 }; }
    const k = ease((t - tI + 0.8) / 7); return { cx: lerp(x0 + 4, (x0 + x1) / 2 + 14, k), cy: 1.8, S: lerp(9.5, 7.5, k), hz: 476, shot: "darat: ledakan berjalan sepanjang pos (carpet)", hand: 1.4 };
  };
  return { dur: Math.ceil(tI + 7), actors: Ps.map((P, k) => ({ id: "he111", P, lat: () => lats[k], rpm: 2300 })), bombs, gnd, props, evs: [], cam, dusk: true, sun: [1150, 300],
    bursts: [], title: "Formasi V He 111: bom beruntun (ilustratif, senja)", note: "Juni 1944 umumnya serangan malam · ketinggian dipadatkan ke 700 m · SC 50 × 8 per pesawat" };
};

// ═════════ STAFFEL Ju 87 ═════════
type Kp = { P: St[]; roll: number; rel: number; imp: number; ix: number };
const STAFFEL = (): Sc => {
  const A = 2200, REL = 650, VA = 95;
  // satu pesawat: datar sampai tRoll, roll terbalik + tarik hidung ke sudut tukik th, lurus, lepas bom di 650 m, pull-out ±6 G, turun ke ±30 m, zig-zag
  const build = (x0: number, y0: number, tRoll: number, th: number, jink: number, vEnd = 125, dv = 0): { P: St[]; rel: number } => {
    // roll-in bertahap (brief): rem tukik memperlambat, miring kanan 0->90° (0,7 dtk) -> 150° sambil hidung mulai turun (0,6 dtk) -> 180° & tarik ke sudut tukik (1,5 dtk) -> tegak dalam tukikan
    const pre: Seg[] = [{ d: 4.5, v: VA }, { d: tRoll - 4.5, v: VA - dv }, { d: 0.7, v: VA - 8, roll: 90 }, { d: 0.6, v: 92, roll: 150, turn: -th * 0.18 / 0.6 }, { d: 1.5, v: 108, turn: -th * 0.82 / 1.5, roll: 180 }, { d: 0.8, v: 130, roll: 360 }];
    const P0 = fly(x0, y0, 0, [...pre, { d: 40, v: 150 }]), rel = tWhen(P0, (s) => s.y <= REL, tRoll + 2.2);
    const head: Seg[] = [{ d: rel - (tRoll + 3.6), v: 150 }, { d: (th - 28) / 21, v: 148, turn: 21 }];
    const P1 = fly(x0, y0, 0, [...pre, ...head, { d: 30, v: 142 }]), tLow = tWhen(P1, (s) => s.y <= 95, rel + 1);   // turun lurus -28° ke ketinggian pohon
    const post: Seg[] = [...head, { d: tLow - (rel + (th - 28) / 21), v: 142 }, { d: 1.4, v: 138, turn: 20 }];
    post.push({ d: 0.35, v: 132, turn: -jink });
    for (let i = 0; i < 8; i++) post.push({ d: 0.7, v: 132, turn: (i % 2 ? -1 : 1) * jink });   // jinking (naik-turun) di atas pohon, rata-rata datar
    post.push({ d: 0.35, v: 130, turn: -jink }, { d: 2.5, v: (130 + vEnd) / 2, turn: 0.45 }, { d: 20, v: vEnd, turn: 0.3 });   // lepas flak: leader menurunkan gas, wingman menyusul ke V
    return { P: fly(x0, y0, 0, [...pre, ...post]), rel };
  };
  const T0 = 10.0, GAP = 3.5;
  const lead = (() => { const { P, rel } = build(0, A, T0, 72, 5, 98), b = bombPath(P, rel); const dx = 0 - b.x(b.ti); return { P: shift(P, dx), rel, dx }; })();
  // wingman: posisi formasi (x di belakang 22 m), giliran +3,5 dtk; sudut dicari supaya kena bidiknya
  // wingman: sudut tukik tetap 70–80° (brief), waktu roll-in digeser ±1,5 dtk di sekitar giliran 3,5 dtk supaya bom kena bidiknya
  // wingman: giliran tepat 3,5 dtk, sudut tukik tetap (70–80°); yang dicari = berapa wingman memperlambat diri saat formasi melebar ke echelon (t > 4,5 dtk)
  const wing = (k: number, aim: number, dxForm: number, th: number): Kp => { let lo = 0, hi = 60, best: any = null;
    for (let it = 0; it < 24; it++) { const dv = (lo + hi) / 2, tr = T0 + GAP * k, { P, rel } = build(lead.dx + dxForm, A + 4 * k, tr, th, 5 + k, 150, dv), b = bombPath(P, rel), ix = b.x(b.ti); best = { P, rel, ix, ti: b.ti, th, tr, dv };
      if (ix > aim) lo = dv; else hi = dv; }
    return { P: best.P, roll: best.tr, rel: best.rel, imp: best.rel + best.ti, ix: best.ix, th: best.th, dv: best.dv } as any; };
  const K: Kp[] = [{ P: lead.P, roll: T0, rel: lead.rel, imp: lead.rel + bombPath(lead.P, lead.rel).ti, ix: 0 }, wing(1, 15, -22, 76), wing(2, 33, -44, 79)];
  // formasi V -> echelon: lateral (menjauhi kamera) per pesawat
  // lateral: V -> echelon (t 4,5–6,7), liukan samping (jinking) setelah lepas bom, lalu kembali ke V saat kumpul ulang
  const tR = K[2].imp + 7, back = (t: number) => ease((t - tR) / 5), jk = (t: number, k: number, a: number, w: number, ph: number) => (t > K[k].rel + 4 ? a * Math.sin((t - K[k].rel) * w + ph) * (1 - back(t)) : 0);
  const latK = [(t: number) => jk(t, 0, 20, 1.2, 0),
    (t: number) => lerp(lerp(-26, 24, ease((t - 4.5) / 2.2)), -26, back(t)) + jk(t, 1, 18, 1.3, 0),
    (t: number) => lerp(lerp(26, 48, ease((t - 4.5) / 2.2)), 26, back(t)) + jk(t, 2, 18, 1.1, 1)];
  const actors: Actor[] = K.map((k, i) => ({ id: "ju87d5", P: k.P, lat: latK[i], siren: true, gear: 1, brakes: [k.roll - (i === 0 ? 1.2 : 0.6), k.rel + 1.6] as [number, number], trap: k.rel, rpm: 1500, pull: [k.rel + 0.25, k.rel + 0.25 + (((k as any).th ?? 72) - 28) / 21] as [number, number] }));
  // Kette 2–4 di latar: formasi V, lateral 160/320/480 m; kecepatan tampak lebih lambat (terbang menyerong dari kamera) — DIPADATKAN
  for (let q = 1; q <= 3; q++) for (let j = 0; j < 3; j++) {
    const dx = -60 * q - 22 * j, dy = 30 * q + 4 * j, lat0 = 160 * q + (j === 0 ? 0 : j === 1 ? -24 : 24), tr = 32.5 + (q - 1) * 6 + j * 3.5;
    const P = shift(fly(lead.dx + dx, A + dy, 0, [{ d: tr, v: VA }, { d: 0.7, v: VA - 8, roll: 90 }, { d: 0.6, v: 92, roll: 150, turn: -76 * 0.18 / 0.6 }, { d: 1.5, v: 108, turn: -76 * 0.82 / 1.5, roll: 180 }, { d: 0.8, v: 130, roll: 360 }, { d: 30, v: 150 }]), 0, 0);
    actors.push({ id: "ju87d5", P, lat: () => lat0, siren: true, gear: 1, brakes: [tr - 0.6, 99], rpm: 1500 }); }
  // kumpul ulang: setelah jinking semua mendatar ke ±40 m; wingman mengejar slot V (22 / 44 m di belakang leader)
  // dengan kecepatan maks leader + 55 m/s (Ju 87 D ±150 m/s di ketinggian rendah), melambat halus saat masuk slot — tanpa menyalip
  { const tA = K[2].imp + 3, L0 = K[0].P;
    K.forEach((k, i) => { const P = k.P; let xp = NaN;
      for (let n = 0; n < P.length; n++) { const q = P[n], w = ease((q.t - tA) / 4); if (w <= 0) { xp = q.x; continue; }
        let x = q.x;
        if (i > 0) { const lx = L0[Math.min(n, L0.length - 1)], vl = lx.v * Math.cos(lx.h * D2R), gap = lx.x - 22 * i - xp, vw = Math.min(vl + 55, vl + Math.max(-8, gap / 2.2));
          x = lerp(q.x, xp + vw * 0.01, w); }
        P[n] = { ...q, x, y: lerp(q.y, 40 + 3 * i, w), h: lerp(q.h, 0, w) }; xp = x; }
      for (let n = 1; n < P.length; n++) if (P[n].t > tA) P[n] = { ...P[n], v: Math.hypot(P[n].x - P[n - 1].x, P[n].y - P[n - 1].y) / 0.01 }; }); }
  if (process.env.AIRDBG) for (const tt of [38, 42, 46, 50, 54]) console.error('DBG', tt, K.map((k) => { const a = at(k.P, tt); return `${a.x.toFixed(0)},${a.y.toFixed(0)}`; }).join(' | '));
  const bombs: Bomb[] = K.map((k, i) => ({ who: String(i), t: k.rel, kg: 250 }));
  const gnd: Gu[] = [{ v: "dshk", x: -46, aimAt: "0" }, { v: "k61", x: -64, aimAt: "0" }, { v: "zis5", x: -15, dead: K[0].imp + 0.1 },
    { v: "t34", x: 0, dead: K[0].imp }, { v: "zis5", x: K[1].ix, dead: K[1].imp }, { v: "t34", x: K[2].ix - 2, dead: K[2].imp + 0.05 }, { v: "zis5", x: 47 }, { v: "k61", x: 62, aimAt: "1" }];
  const evs: Ev[] = [{ t: K[2].imp + 6.0, kind: "far", x: -140, y: 0, lat: 400, size: 3 }];
  const tE = K[0].imp, tB = K[1].imp, tC = K[2].imp;
  const cam = (t: number): Cam => {
    const L = K[0].P;
    if (t < 5.0) { const p = at(L, t); return { cx: p.x - 40 + 6 * t, cy: p.y + 12, S: 7.5, hz: 380, f: 3400, yaw: 22, shot: "establishing: Staffel 3-3-3-3 (135 mm)", hand: 0.8 }; }
    if (t < 8.3) { const p = at(L, t); return { cx: p.x - 22, cy: p.y + 4, S: 15, hz: 360, f: 2400, yaw: 18, shot: "Kette 1: V -> echelon", hand: 1.0 }; }
    if (t < 9.8) { const p = at(L, t); return { cx: p.x + 0.8, cy: p.y - 1.4, S: 70, hz: 360, f: 6000, dof: 1, yaw: 14, shot: "insert telefoto: rem tukik membuka", hand: 1.6 }; }
    if (t < 14.2) { const p = at(L, Math.min(t, 13.0)), q = at(L, t), k = ease((t - 12.4) / 0.6);   // ikut roll-in lalu whip-pan turun
      return { cx: lerp(p.x + 4, q.x, k), cy: lerp(p.y - 2, q.y + 25, k), S: lerp(16, 11, k), hz: 360, f: 2400, roll: -9 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 11.6) / 1.6))), blur: [0, 26 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 12.4) / 0.7)))], yaw: 28, shot: "roll terbalik -> whip pan", hand: 1.4 }; }
    if (t < 17.6) { const p = at(L, t); return { cx: p.x - 3, cy: p.y + 8, S: 12, hz: 300, f: 2400, yaw: 16, shot: "ikut tukikan (siren)", hand: 2.4, roll: 3 * fbm(t * 0.7, 5) }; }
    if (t < 20.0) return { cx: lerp(-52, -38, ease((t - 17.6) / 2.4)), cy: 1.7, S: 26, hz: 470, shot: "darat: kolom Soviet, flak menembak ke atas", hand: 1.5 };
    if (t < K[0].rel + 2.4) { const p = at(L, t), k = ease((t - K[0].rel - 0.3) / 1.2); return { cx: p.x + 1 - 6 * k, cy: p.y + 4 - 6 * k, S: lerp(20, 15, k), hz: 360, f: 2400, roll: 5 * k, yaw: 18, shot: k > 0 ? "pull-out 5–6 G, jejak embun ujung sayap" : "garpu bom mengayun, bom lepas", hand: 3 }; }
    if (t < tE + 2.6) return { cx: 2, cy: 1.6, S: 36, hz: 500, shot: "darat dekat: T-34 (bom pertama)", hand: 2 };
    if (t < tC + 1.8) { const k = ease((t - tE - 2.6) / 2); return { cx: lerp(8, 20, k), cy: 2.0, S: 10, hz: 506, shot: "lebar: bom #2 #3 menghantam kolom", hand: 1.8 }; }
    if (t < tC + 7) { const p = at(L, t); return { cx: p.x - 34, cy: Math.min(58, p.y - 13), S: 9, hz: 420, f: 2000, yaw: 24, shot: "kabur rendah di atas pohon (24 mm), zig-zag menghindari flak", hand: 1.6, roll: 2.5 * Math.sin((t - tC) * 1.2) }; }
    const p = at(L, t), q = at(K[2].P, t), cx = Math.max(q.x + 45, p.x - 40);   // ikut #3 mengejar; leader & #2 masuk frame dari kanan saat V terbentuk
    return { cx, cy: Math.min(58, q.y - 6), S: 9, hz: 470, f: 2000, yaw: 20, shot: "lepas flak: leader turunkan gas, wingman mengejar, Kette kumpul ulang ke V", hand: 1.0 };
  };
  return { dur: Math.ceil(tC + 23), actors, bursts: [
      { who: "dshk", from: [-46, 1.6], t0: 16.5, t1: tC + 3, rate: 9, target: "0", miss: [40, 30], v: 850, cal: "12" },
      { who: "k61", from: [-64, 1.9], t0: 17.2, t1: tC + 4, rate: 2.0, target: "0", miss: [55, 45], v: 880, cal: "37", airburst: true },
      { who: "k61b", from: [62, 1.9], t0: 18.0, t1: tC + 4, rate: 2.0, target: "1", miss: [60, 40], v: 880, cal: "37", airburst: true }],
    bombs, gnd, evs, cam, title: "Staffel Ju 87 D-5 (4 Kette × 3) menyerang kolom Soviet",
    note: `skala nyata · giliran ${(K[1].roll - K[0].roll).toFixed(1)}/${(K[2].roll - K[1].roll).toFixed(1)} dtk · tukik #1 ${72}° #2 ${Math.round((K[1] as any).th)}° #3 ${Math.round((K[2] as any).th)}° · lepas ±650 m · Kette 2–4 dipadatkan` };
};

export const SC: Sc = MODE === "konvoi" ? KONVOI() : MODE === "konvoi_il2" ? KONVOI_IL2() : MODE === "tank" ? TANK() : MODE === "bnz" ? BNZ() : MODE === "level" ? LEVEL() : STAFFEL();
const sp = (id: string) => PLANES.find((p) => p.id === id)!;
for (const b of SC.bombs) { const p = bombPath(SC.actors[+b.who].P, b.t); b.ti = p.ti; b.tx = p.x(p.ti); }
const gx = (g: Gu, t: number) => g.x + (g.vx ?? 0) * Math.min(t, g.stop ?? 1e9, g.dead ?? 1e9);

// ───────── proyeksi ─────────
const Dof = (c: Cam) => (c.f ?? FN) / c.S;
const zOf = (c: Cam, lat: number) => Math.max(0.15, (Dof(c) + lat) / Dof(c));
const P2 = (c: Cam, x: number, y: number, lat = 0): [number, number, number] => { const z = zOf(c, lat); return [W / 2 + (x - c.cx) * c.S / z, c.hz - (y - c.cy) * c.S / z, z]; };
const gunPos = (a: Actor, t: number) => { const s = at(a.P, t), [gf, gu] = a.gun ?? [2.2, -0.3], h = s.h * D2R, cr = Math.cos(s.r * D2R);
  return { x: s.x + Math.cos(h) * gf - Math.sin(h) * gu * cr, y: s.y + Math.sin(h) * gf + Math.cos(h) * gu * cr }; };
const posOf = (who: string, t: number) => { if (/^\d+$/.test(who)) { const s = at(SC.actors[+who].P, t); return { x: s.x, y: s.y }; }
  if (/^g\d+$/.test(who)) { const g = SC.gnd[+who.slice(1)]; return { x: gx(g, t) - 1.8, y: 1.3 }; }   // dek mesin (belakang lambung)
  return { x: 0, y: 0 }; };

// ───────── proyektil ─────────
type Rd = { t: number; x0: number; y0: number; vx: number; vy: number; tr: boolean; life: number; b: Burst };
/** kilatan moncong unit darat: 1 tepat saat peluru dilepas (jadwal sama dengan RD), meluruh dalam 60 ms */
const fireAt = (x: number, t: number) => { let f = 0;
  for (const b of SC.bursts) { if (!b.from || Math.abs(b.from[0] - x) > 0.5 || t < b.t0 || t > b.t1 + 0.1) continue; const n = Math.round((b.t1 - b.t0) * b.rate), i = Math.min(n - 1, Math.floor((t - b.t0) * b.rate));
    if (i >= 0) f = Math.max(f, 1 - (t - b.t0 - i / b.rate) / 0.06); }
  return Math.max(0, f); };
const mkRD = (): Rd[] => { const o: Rd[] = [];
  for (const b of SC.bursts) for (let i = 0, n = Math.round((b.t1 - b.t0) * b.rate); i < n; i++) {
    const t = b.t0 + i / b.rate, j = hash(i * 7.3 + b.t0); let x0: number, y0: number;
    if (b.from) { x0 = b.from[0]; y0 = b.from[1]; } else { const g = gunPos(SC.actors[+b.who], t); x0 = g.x; y0 = g.y; }
    let tx: number, ty: number;
    if (b.to) { tx = b.to[0] + (j - 0.5) * 14; ty = b.to[1]; }
    else { const p0 = posOf(b.target!, t), d0 = Math.hypot(p0.x - x0, p0.y - y0), tg = posOf(b.target!, t + d0 / b.v); tx = tg.x + (b.miss ? b.miss[0] * (j - 0.3) : 0); ty = tg.y + (b.miss ? b.miss[1] * (0.6 + j - 0.8) : 0); }
    const d = Math.hypot(tx - x0, ty - y0), life = b.to ? d / b.v : Math.min(4, d / b.v * 1.15);
    o.push({ t, x0, y0, vx: ((tx - x0) / d) * b.v, vy: ((ty - y0) / d) * b.v, tr: i % 2 === 0 || b.cal === "12" || b.cal === "37", life, b }); }
  return o; };
export let RD: Rd[] = mkRD();
// TANK: unit darat mati saat peluru ke-n dari burst-nya tiba; lintasan dihitung ulang supaya peluru berikutnya mengincar bangkai yang berhenti
if (SC.kills) { for (const [j, bi, nth] of SC.kills) { const rs = RD.filter((r) => r.b === SC.bursts[bi]), r = rs[Math.min(nth, rs.length - 1)], ta = r.t + r.life / 1.15;
    SC.gnd[j].dead = ta; SC_KILL[bi] = ta; SC.evs.push({ t: ta + 0.06, kind: "boom", x: gx(SC.gnd[j], ta), y: 0, size: 1.4, brew: true }); }
  RD = mkRD(); }

// ───────── pesawat ─────────
function PlaneAt({ a, t, c, k }: { a: Actor; t: number; c: Cam; k: string }) {
  const s = at(a.P, t), L = sp(a.id).len, [X, Y, z] = P2(c, s.x, s.y, a.lat(t)), sc = c.S / z, cr = Math.cos(s.r * D2R);
  if (X < -L * sc - 50 || X > W + L * sc + 50 || Y < -L * sc - 50 || Y > H + L * sc + 50) return null;
  const M = toM(sp(a.id)), isJu = a.id === "ju87d5", o: React.ReactNode[] = [];
  // rem tukik (Ju 87): bilah di bawah sayap, berputar 90° saat dibuka
  const RIG = isJu && process.env.RIG !== "0", kBr = a.brakes ? Math.min(ease((t - a.brakes[0]) / 0.6), 1 - ease((t - a.brakes[1]) / 0.6)) : 0;
  if (isJu && a.brakes && !RIG) { const k1 = kBr;
    const hgt = 0.08 + 0.42 * k1; o.push(<g key="br"><rect x={3.35} y={0.8} width={F(0.12 + 0.05 * (1 - k1))} height={F(hgt)} fill="#2d2f27" />
      {k1 > 0.3 && [0.25, 0.5, 0.75].map((q) => <line key={q} x1={3.35} y1={F(0.8 + hgt * q)} x2={3.52} y2={F(0.8 + hgt * q)} stroke="#8b8e80" strokeWidth={0.03} />)}</g>); }
  // bom SC 250 + garpu (trapeze) mengayun ke depan-bawah 0,35 dtk sebelum lepas, lalu kembali
  if (isJu && a.trap != null) { const sw = ease((t - (a.trap - 0.35)) / 0.35) * (1 - ease((t - a.trap - 0.6) / 0.8)), ang = (-151.6 + 45 * sw) * D2R, pvx = 4.95, pvz = -0.8;
    const bx = pvx + Math.cos(ang) * 0.6, bz = pvz + Math.sin(ang) * 0.6;
    o.push(<line key="arm" x1={pvx} y1={-pvz} x2={F(bx)} y2={F(-bz)} stroke="#25251f" strokeWidth={0.07} />);
    if (t < a.trap) o.push(<g key="bomb" transform={`translate(${F(bx)},${F(-bz + 0.05)})`}><ellipse rx={0.82} ry={0.19} fill="#3a3d33" /><ellipse rx={0.82} ry={0.19} fill="url(#rl-vsh)" />
      <path d="M0.75,0 L1.15,-0.22 L1.15,0.22 Z" fill="#30332a" /><rect x={-0.3} y={-0.19} width={0.06} height={0.38} fill="#8a6f2a" /></g>); }
  // Ju 87 G: gondola BK 3,7 di bawah sayap (luar roda), laras + rem moncong hampir sejajar spinner; kilatan saat menembak
  if (a.bk37) { const g = "#3c4035", fl = RD.some((r) => r.b.who === String(SC.actors.indexOf(a)) && t - r.t >= 0 && t - r.t < 0.05);
    o.push(<g key="bk">
      <rect x={3.55} y={0.52} width={1.2} height={0.26} fill="#2c2f27" />
      <path d="M2.25,0.92 Q2.25,0.74 2.55,0.73 L5.35,0.73 Q5.75,0.76 5.85,0.92 Q5.75,1.09 5.35,1.12 L2.55,1.12 Q2.25,1.1 2.25,0.92 Z" fill={g} stroke="#1d1f19" strokeWidth={0.025} />
      <path d="M2.25,0.92 Q2.25,0.74 2.55,0.73 L5.35,0.73 Q5.75,0.76 5.85,0.92 Q5.75,1.09 5.35,1.12 L2.55,1.12 Q2.25,1.1 2.25,0.92 Z" fill="url(#rl-vsh)" />
      <rect x={2.8} y={0.82} width={0.9} height={0.05} fill="#2a2c25" opacity={0.7} />
      <rect x={0.25} y={0.875} width={2.05} height={0.09} fill="#25271f" /><rect x={0.0} y={0.84} width={0.32} height={0.16} rx={0.03} fill="#1f211b" />
      {fl && <path d="M0.0,0.92 L-1.6,0.6 L-2.3,0.92 L-1.6,1.24 Z" fill="#ffe7a6" opacity={0.95} />}</g>); }
  // pesawat utama + rim light + kilau kanopi
  const glint = Math.max(0, Math.sin((s.h + 20) * D2R * 3 + t * 0.3)) ** 8;
  const glintN = M.canopy && glint > 0.05 ? (() => { const cc = M.canopy[0], gx0 = cc.reduce((m, p) => m + p[0], 0) / cc.length, gz = Math.max(...cc.map((p) => p[1])) - 0.1;
    return <g key="gl" transform={`translate(${F(gx0)},${F(-gz)})`} opacity={F(glint)}><path d="M-0.6,0 L0,-0.06 L0.6,0 L0,0.06 Z M0,-0.45 L0.05,0 L0,0.45 L-0.05,0 Z" fill="#fffbe8" /><circle r={0.12} fill="#fff" /></g>; })() : null;
  if (RIG) {   // rig 2.5D: proyeksi 3D per bagian (roll + elevasi kamera); benda garis tengah (bom, garpu, kilau kanopi) ikut z·cos(roll)
    const dist = Dof(c) * z, el = Math.max(-28, Math.min(28, Math.atan2(c.cy - s.y, Math.max(30, dist)) / D2R + 7));
    return <g transform={`translate(${F(X)},${F(Y)}) rotate(${F(-s.h)}) scale(${F(sc * 100) / 100},${F(sc * 100) / 100}) scale(-1,1) translate(${F(-L * 0.5)},0.6)`}>
      <Ju87Rig sp={sp(a.id)} v={{ roll: s.r, el, yaw: c.yaw ?? 0, brakes: kBr, gear: a.gear ?? 1, t, rpm: a.rpm ?? 1500, uid: k }} />
      <g transform={centerlineTransform(sp(a.id), s.r, c.yaw ?? 0)}>{o}{cr > 0.2 && glintN}</g>
    </g>;
  }
  return <g transform={`translate(${F(X)},${F(Y)}) rotate(${F(-s.h)}) scale(${F(sc * 100) / 100},${F(sc * cr * 100) / 100}) scale(-1,1) translate(${F(-L * 0.5)},0.6)`}>
    <Plane sp={sp(a.id)} t={t} gear={a.gear ?? 0} rpm={a.rpm ?? 1500} uid={k} />
    <path d={smooth(M.body)} fill="none" stroke="url(#rl-rim)" strokeWidth={0.07} opacity={cr > 0 ? 0.9 : 0.4} />
    {o}
    {glintN}
  </g>;
}

/** jejak embun ujung sayap saat pull-out 5–6 G: dua garis tipis putih dari ujung sayap (lateral ±7,5 m), memudar */
function vapor(a: Actor, t: number, c: Cam, key: string) {
  if (!a.pull || t < a.pull[0] || t > a.pull[1] + 1.2) return null; const o: React.ReactNode[] = [];
  for (const side of [-7.5, 7.5]) { const pts: string[] = []; let op = 0;
    for (let i = 0; i < 26; i++) { const te = t - i * 0.03; if (te < a.pull[0] || te > a.pull[1]) continue; const s = at(a.P, te), h = s.h * D2R, fx = -0.05 * sp(a.id).len;
      const [x, y] = P2(c, s.x + Math.cos(h) * fx, s.y + Math.sin(h) * fx + 0.3, a.lat(te) + side); pts.push(`${F(x)},${F(y)}`); op = Math.max(op, 1); }
    if (pts.length > 1) o.push(<polyline key={side} points={pts.join(" ")} fill="none" stroke="#f4f6f8" strokeWidth={F(Math.max(0.7, 0.05 * c.S / zOf(c, a.lat(t) + side)))} strokeLinecap="round"
      opacity={F(0.7 * Math.min(1, (a.pull[1] + 1.2 - t) / 1.2))} />); }
  return <g key={key}>{o}</g>;
}

/** asap knalpot dari leher knalpot (sisi badan), memudar; jejak jelaga sudah di tekstur badan */
function exhaust(a: Actor, t: number, c: Cam, key: string) {
  const L = sp(a.id).len, o: React.ReactNode[] = [];
  if (a.smoke != null && t >= a.smoke) {   // kena: asap minyak/glikol hitam-abu dari mesin, makin tebal, plus lidah api kecil
    const q = Math.min(1, (t - a.smoke) / 0.8);
    const sm: React.ReactNode[] = [];
    for (let i = 0; i < 130; i++) { const age = i * 0.018, te = t - age; if (te < a.smoke) break; const s = at(a.P, te), h = s.h * D2R, fx = 0.3 * L;
      const [x, y, z] = P2(c, s.x + Math.cos(h) * fx, s.y + Math.sin(h) * fx + age * 1.2, a.lat(te)), r = (0.7 + age * 2.4) * c.S / z;
      sm.push(<circle key={"sm" + i} cx={F(x)} cy={F(y)} r={F(Math.max(0.8, r))} fill={mixHex("#1e1c1a", "#77726b", Math.min(1, age / 2))} opacity={F(q * Math.max(0, 0.32 - age * 0.13))} />); }
    o.push(<g key="smk" filter="url(#tr-smoke)">{sm}</g>);
    const s = at(a.P, t), h = s.h * D2R, [fx0, fy0, z0] = P2(c, s.x + Math.cos(h) * 0.3 * L, s.y + Math.sin(h) * 0.3 * L, a.lat(t));
    o.push(<ellipse key="fl" cx={F(fx0)} cy={F(fy0)} rx={F(0.9 * c.S / z0 * (0.8 + 0.3 * Math.sin(t * 41)))} ry={F(0.45 * c.S / z0)} fill="#ff9d3c" opacity={F(0.8 * q)} filter="url(#bsoft)" />); }
  for (let i = 0; i < 18; i++) { const age = i * 0.018, te = t - age, s = at(a.P, te), h = s.h * D2R, fx = 0.18 * L, fy = 0.1;
    const wx = s.x + Math.cos(h) * fx - Math.sin(h) * fy, wy = s.y + Math.sin(h) * fx + Math.cos(h) * fy + age * 0.6;
    const [x, y, z] = P2(c, wx, wy, a.lat(te)), r = (0.1 + age * 1.3) * c.S / z;
    o.push(<circle key={i} cx={F(x)} cy={F(y)} r={F(Math.max(0.6, r))} fill="#6c7074" opacity={F(Math.max(0, 0.2 - age * 0.6))} filter="url(#bsoft)" />); }
  return <g key={key}>{o}</g>;
}

// ───────── frame ─────────
export function frameSVG(t: number, labels = true) {
  const c0 = SC.cam(t), [hx, hy] = hand(t, c0.hand ?? 0);
  const bl: BlastEv[] = [...SC.bombs.filter((b) => b.ti! + b.t < SC.dur + 1).map((b) => ({ t: b.t + b.ti!, x: b.tx! * 100, y: 0, kind: "bomb" as const, size: b.kg >= 250 ? 3.6 : 1.7, mat: "dirt" as const, from: -1 as const })),
    ...SC.evs.filter((e) => (e.kind === "rocket" || e.kind === "boom") && !e.brew).map((e) => ({ t: e.t, x: e.x * 100, y: 0, kind: "shell" as const, size: e.size ?? (e.kind === "rocket" ? 1.1 : 0.9), mat: (SC.snow ? "dirt" : "dirt") as "dirt", from: -1 as const }))];
  // guncangan ledakan sebanding jarak kamera (S besar = dekat)
  let bx = 0, by = 0, tr = 0; for (const b of bl) { const a = t - b.t; if (a < 0 || a > 1.2) continue; const k = Math.min(18, 0.5 * b.size * c0.S) * Math.exp(-a / 0.2) / (1 + Math.abs(b.x / 100 - c0.cx) / 40);
    bx += k * fbm(a * 22, b.x * 0.01) * 0.9; by += k * fbm(a * 25, b.x * 0.01 + 7); tr += k / 18; }   // trauma meluruh (Perlin)
  for (const e of SC.evs) { const a = t - e.t; if (!e.brew || a < 0 || a > 1) continue; const k = Math.min(12, 0.35 * c0.S) * Math.exp(-a / 0.18) / (1 + Math.abs(e.x - c0.cx) / 40);
    bx += k * fbm(a * 22, e.x) * 0.9; by += k * fbm(a * 25, e.x + 7); tr += k / 18; }
  // getaran mendadak tiap tembakan BK 3,7 (recoil 37 mm terasa di rangka; kamera dekat pesawat = keras, kamera darat = halus)
  if (SC.snow) for (const r of RD) { const a = t - r.t; if (r.b.from || r.b.cal !== "37" || a < 0 || a > 0.35) continue; const m = gunPos(SC.actors[+r.b.who], r.t);
    const k = Math.min(7, 420 / Math.max(25, Math.hypot(m.x - c0.cx, m.y - c0.cy, Dof(c0)))) * Math.exp(-a / 0.05);
    bx += k * fbm(a * 60, r.t * 3) * 0.7; by += k * (0.6 + 0.6 * fbm(a * 55, r.t * 5 + 3)); tr += k / 30; }
  // beban G pesawat yang sedang diikuti kamera (paling dekat pusat layar): vignette greyout + guncangan pull-up
  let gN = 1, gW = 0;
  if (ATM) { let best = 1e9; for (const a of SC.actors) { if (zOf(c0, a.lat(t)) > 1.6) continue; const s = at(a.P, t), [X, Y] = P2(c0, s.x, s.y, a.lat(t)), d = Math.hypot(X - W / 2, Y - H / 2);
      if (d >= best || X < 0 || X > W || Y < 0 || Y > H) continue; best = d; const s1 = at(a.P, t - 0.05), s2 = at(a.P, t + 0.05), dh = ((s2.h - s1.h + 540) % 360) - 180, cr = Math.cos(s.r * D2R);
      gN = gLoad(s.v, dh / 0.1, s.h) / (Math.abs(cr) < 0.3 ? 0.3 * Math.sign(cr || 1) : cr);
      if (a.pull && MODE === "staffel" && (t < a.pull[0] - 0.2 || t > a.pull[1] + 0.4)) gN = Math.min(gN, 2.5); }   // di luar jendela pull-out: laju belok model lintasan bergaya, jangan dipakai
    gW = c0.cy > 60 ? Math.max(0, Math.min(1, 1 - best / 520)) : 0;   // kamera darat tidak merasakan G
    const [gx1, gy1] = gShake(gN, t, fbm); bx += gx1 * gW; by += gy1 * gW;
    // recoil kanon 23 mm (VYa-23) terasa di kamera dekat, lebih halus dari BK 3,7
    for (const r of RD) { const a = t - r.t; if (r.b.from || (r.b.cal !== "23" && r.b.cal !== "20") || a < 0 || a > 0.3) continue; const m = gunPos(SC.actors[+r.b.who], r.t);
      const k = 0.5 * Math.min(7, 420 / Math.max(25, Math.hypot(m.x - c0.cx, m.y - c0.cy, Dof(c0)))) * Math.exp(-a / 0.05); bx += k * fbm(a * 60, r.t * 3) * 0.7; by += k * (0.5 + 0.5 * fbm(a * 55, r.t * 5 + 3)); tr += k / 30; } }
  const c = c0, G = c.hz + c.cy * c.S, o: React.ReactNode[] = [], bg: React.ReactNode[] = [];
  // sumber cahaya hangat (ledakan, tank terbakar, kendaraan membara) -> debu menyala + rim light
  const lights: Light[] = [];
  if (ATM) { const add = (x: number, y: number, a: number, size: number, tau: number) => { if (a < 0 || a > 6 * tau) return; const [X, Y, z] = P2(c, x, y, 0), m = c.S / z;
      lights.push({ x: X, y: Y, r: Math.min(900, (9 + 7 * size) * m), i: Math.exp(-a / tau) * Math.min(1, 0.4 + size / 3) }); };
    for (const b of bl) add(b.x / 100, 2, t - b.t, b.size, 0.45);
    for (const e of SC.evs) if (e.brew) add(e.x, 2, t - e.t, 2, 0.6);
    SC.gnd.forEach((g, i) => { if (g.dead == null || t < g.dead) return; const [X, Y, z] = P2(c, gx(g, g.dead), 1.6, 0), m = c.S / z;
      lights.push({ x: X, y: Y, r: Math.min(500, 7 * m), i: 0.22 + 0.08 * Math.sin(t * 23 + i * 3) + 0.06 * Math.sin(t * 41 + i) }); }); }
  const tFire = Math.min(1e9, ...bl.map((b) => b.t), ...SC.gnd.map((g) => g.dead ?? 1e9));
  const proj = (x: number, y: number, lat: number) => P2(c, x, y, lat);
  // motion blur latar (rana 180° @30 fps = 1/60 dtk): kecepatan pan kamera pada kedalaman tanah tengah-bawah frame
  const mbx = SC.snow ? (() => { const c1 = SC.cam(Math.max(0, t - 0.02)), c2 = SC.cam(t + 0.02); if (c1.shot !== c2.shot) return 0;
    const zr = Math.max(1, c.cy * c.S / Math.max(30, (H + c.hz) / 2 - c.hz + 60)), v = Math.abs(c2.cx - c1.cx) / 0.04 * c.S / zr; return Math.min(16, v / 60 / 2.2); })() : 0;
  const bc = { X: (xcm: number) => W / 2 + (xcm / 100 - c.cx) * c.S, px: c.S / 100, L: () => G, t };
  // langit + awan berlapis (paralaks)
  bg.push(<Sky key="sky" />);
  if (SC.snow) bg.push(<rect key="ovc" width={W} height={H} fill="#a7adb0" opacity={0.62} />);   // mendung musim dingin
  for (const [z, alt, n, w, op] of [[40, 3600, 6, 340, 0.75], [14, 2600, 5, 420, 0.9], [5, 1500, 4, 520, 0.95]] as const) { const k = c.S / Math.max(z, Dof(c) > 600 ? z * 0.3 : z) , span = (W + 1400) / k;
    for (let i = 0; i < n; i++) { const wx = (i + hash(i * 5 + z) * 0.6) * span / n, rel = ((wx - c.cx) % span + span * 1.5) % span - span / 2, sx = W / 2 + rel * k, sy = c.hz - (alt + 160 * hash(i * 7 + z) - c.cy) * k, ww = w * (0.7 + 0.6 * hash(i * 3 + z));
      if (sx < -ww || sx > W + ww || sy < -ww || sy > H + ww) continue; bg.push(<Cumulus key={`cl${z}-${i}`} x={sx} y={sy} w={ww} seed={i * 13 + z} op={op} dark={SC.snow || z < 8} />); } }
  bg.push(<RealGround key="rg" c={c} t={t} road={c.cy < 60} poles={c.cy < 60 && !SC.props} village={c.cy < 60 && !SC.snow} snow={!!SC.snow} />);
  const bgF = c.dof ? (c.dof === 2 ? "url(#rl-dof2)" : "url(#rl-dof)") : mbx > 0.4 ? "url(#mblur)" : undefined;
  o.push(<g key="bg" filter={bgF}>{bg}</g>);
  // bangkai Jerman yang masih membara: kolom asap hitam (terlihat juga dari udara -> kedalaman)
  if (SC.snow && SC.props) SC.props.forEach((p, i) => { if (!/^w/.test(p.k) || hash(i * 3.7) > 0.22) return;
    o.push(<SmokeColumn key={"ws" + i} key0={"ws" + i} proj={proj} S={c.S} x={p.x} lat={p.lat} t={t} age={t + 30 + 9 * hash(i)} seed={i * 11} heavy={0.45} />); });
  // pesawat jauh (z besar) di belakang tanah dekat
  const far = SC.actors.map((a, i) => ({ a, i, z: zOf(c, a.lat(t)) })).filter((q) => q.z > 1.6).sort((p, q) => q.z - p.z);
  far.forEach(({ a, i, z }) => o.push(<g key={"pf" + i} opacity={F(Math.max(0.35, 1 - (z - 1) / 14))}>{exhaust(a, t, c, "exf" + i)}<PlaneAt a={a} t={t} c={c} k={"pf" + i} /></g>));
  // ledakan jauh (Kette lain)
  for (const e of SC.evs) { const a = t - e.t; if (e.kind !== "far" || a < 0 || a > 9) continue; const [x, y, z] = P2(c, e.x, 0, e.lat ?? 0), k = c.S / z * (e.size ?? 2);
    o.push(<g key={"far" + e.t} filter="url(#bsoft)">{a < 0.15 && <circle cx={F(x)} cy={F(y - 2 * k)} r={F(4 * k)} fill="#ffcf7a" />}
      {[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={F(x + (hash(j + e.t) - 0.5) * 6 * k + a * 1.5 * k)} cy={F(y - (2 + j * 3 + a * 2.2) * k)} r={F((2 + 1.5 * j + a) * k)} fill="#3a352e" opacity={F(0.6 * (1 - a / 9))} />)}</g>); }
  // unit darat + bayangan
  // properti pos (lat > 0 di belakang unit, lat <= 0 di depan), plus asap untuk yang kena bom
  const propNodes = (front: boolean) => { const q: React.ReactNode[] = []; if (!SC.props || c.cy > 60) return q;
    const L = SC.props.map((p, i) => ({ p, i })).filter(({ p }) => (p.lat <= 0) === front).sort((a, b) => b.p.lat - a.p.lat);
    for (const { p, i } of L) { const z = zOf(c, p.lat), k = c.S / z, x = W / 2 + (p.x - c.cx) * k, y = c.hz + c.cy * k; if (x < -40 * k || x > W + 40 * k || y < 0) continue;
      const fade = Math.min(0.8, 1 - Math.exp(-(Dof(c) * z) / 2600));
      if (SC.snow && /^w/.test(p.k)) q.push(<LongShadow key={"lsp" + i} x={x} y={y} w={p.k === "wtruck" ? 6 : 5.5} k={k} />);
      q.push(<g key={"pr" + i} transform={`translate(${F(x)},${F(y)}) scale(${F(k * 100) / 100})`}><PostProp p={p} t={t} fade={fade} /></g>);
      if (p.dead != null && t >= p.dead) { const a = t - p.dead; for (let s = 0; s < 7; s++) { const age = (a + s * 0.6) % 4.5;
        q.push(<circle key={`ps${i}_${s}`} cx={F(x + (hash(s + i) - 0.5) * k + age * 0.8 * k)} cy={F(y - (1.8 + age * 3) * k)} r={F(k * (0.7 + age * 0.9))} fill={mixHex("#1c1a17", "#6d675e", age / 5)} opacity={F(0.5 * (1 - age / 4.5))} filter="url(#bsoft)" />); } } }
    return q; };
  o.push(<g key="propsB">{propNodes(false)}</g>);
  if (c.cy <= 60) { const m = c.S;
    for (const [i, g] of SC.gnd.entries()) { const x = W / 2 + (gx(g, t) - c.cx) * m; if (x < -12 * m || x > W + 12 * m) continue;
      const tg = g.aimAt ? posOf(g.aimAt, t) : null, aim = tg ? Math.atan2(tg.y - 2, tg.x - gx(g, t)) / D2R : 45, wl = (g.vx ?? 0) * Math.min(t, g.stop ?? 1e9, g.dead ?? 1e9);
      o.push(SC.snow ? <LongShadow key={"sh" + i} x={x} y={G} w={6} k={m} /> : <Shadow key={"sh" + i} x={x} y={G} w={g.v in AA_INFO ? AA_INFO[g.v as AAKind].len * 0.85 : 6} k={m} />);
      o.push(<g key={"gu" + i} transform={`translate(${F(x)},${F(G)}) scale(${F(m * 100) / 100})`}><Vehicle v={{ kind: g.v, dead: g.dead, aim, wheel: wl, fire: fireAt(gx(g, t), t) }} t={t} uid={"v" + i} /></g>);
      if (g.dead != null && t >= g.dead) { const a = t - g.dead;   // terbakar: asap hitam tebal + api
        if (SC.snow || ATM) o.push(<SmokeColumn key={"gsc" + i} key0={"gsc" + i} proj={proj} S={c.S} x={gx(g, g.dead)} lat={0} t={t} age={a} seed={i * 17 + 5} heavy={1} />);
        else for (let q = 0; q < 9; q++) { const age = (a + q * 0.55) % 5; o.push(<circle key={`gs${i}_${q}`} cx={F(x + (hash(q + i) - 0.5) * m + age * 0.8 * m)} cy={F(G - (2.2 + age * 3) * m)} r={F(m * (0.7 + age * 0.9))} fill={mixHex("#1c1a17", "#6d675e", age / 6)} opacity={F(0.55 * (1 - age / 5))} filter="url(#bsoft)" />); }
        o.push(<ellipse key={"gf" + i} cx={F(x)} cy={F(G - 1.6 * m)} rx={F(0.8 * m * (0.8 + 0.2 * Math.sin(t * 37 + i)))} ry={F(0.6 * m)} fill="#ff9a3a" opacity={0.85} filter="url(#bsoft)" />); } }
    bl.forEach((b, i) => o.push(<Scorch key={"sc" + i} b={b} c={bc} />));
    // tank terbakar dari dalam: kilat, bola api dari dek mesin & palka, semburan bunga api, lalu asap hitam (asap lanjut di blok unit mati)
    for (const e of SC.evs) { const a = t - e.t; if (!e.brew || a < 0 || a > 2.2) continue; const x = W / 2 + (e.x - c.cx) * m, y = G, sd = e.x;
      const q: React.ReactNode[] = [];
      if (a < 0.08) q.push(<circle key="fl" cx={F(x)} cy={F(y - 1.8 * m)} r={F(4.5 * m)} fill="#fff1c4" opacity={F(0.9 * (1 - a / 0.08))} />);
      for (let j = 0; j < 7; j++) { const aa = a - j * 0.04; if (aa < 0 || aa > 1.6) continue; const r = (0.6 + 1.9 * Math.sqrt(aa)) * m, cx = x + ((hash(sd + j) - 0.5) * 2.4 - 1.2) * m, cy = y - (1.8 + 3.2 * aa + 0.8 * hash(sd + j * 3)) * m;
        q.push(<circle key={"fb" + j} cx={F(cx)} cy={F(cy)} r={F(r)} fill={mixHex("#ffd27a", "#2a221b", Math.min(1, aa / 0.9))} opacity={F(0.9 * (1 - aa / 1.6))} />); }
      for (let j = 0; j < 14; j++) { const aa = a; if (aa > 0.9) break; const ang = -Math.PI / 2 + (hash(sd + j * 7) - 0.5) * 2.2, v = (6 + 10 * hash(sd + j * 5)) * m;
        const px = x + Math.cos(ang) * v * aa, py = y - 2 * m + Math.sin(ang) * v * aa + 4.9 * m * aa * aa; q.push(<circle key={"sp" + j} cx={F(px)} cy={F(py)} r={F(Math.max(1, 0.12 * m))} fill="#ffcf6a" opacity={F(1 - aa / 0.9)} />); }
      o.push(<g key={"brew" + e.t} filter="url(#bsoft)">{q}</g>); } }
  o.push(<g key="propsF">{propNodes(true)}</g>);
  // pesawat dekat
  const near = SC.actors.map((a, i) => ({ a, i, z: zOf(c, a.lat(t)) })).filter((q) => q.z <= 1.6).sort((p, q) => q.z - p.z);
  near.forEach(({ a, i }) => { o.push(exhaust(a, t, c, "ex" + i)); o.push(vapor(a, t, c, "vp" + i));
    // recoil: badan terdorong mundur sepanjang sumbu tiap tembakan kanon (0,12 m, dilebihkan agar terbaca), pulih dalam 80 ms
    let rx = 0, ry = 0; if (ATM) for (const r of RD) { const q = t - r.t; if (r.b.from || r.b.who !== String(i) || q < 0 || q > 0.08) continue;
      const s = at(a.P, t), sc = c.S / zOf(c, a.lat(t)), d = 0.12 * (1 - q / 0.08) * sc; rx = -Math.cos(s.h * D2R) * d; ry = Math.sin(s.h * D2R) * d; }
    o.push(<g key={"p" + i} transform={rx || ry ? `translate(${F(rx)},${F(ry)})` : undefined}><PlaneAt a={a} t={t} c={c} k={"p" + i} /></g>);
    // selongsong 20/23 mm keluar dari saluran bawah sayap: ikut laju pesawat lalu tertinggal (hambatan udara), jatuh berputar
    if (ATM) for (const r of RD) { const q = t - r.t; if (r.b.from || r.b.who !== String(i) || (r.b.cal !== "23" && r.b.cal !== "20") || q < 0 || q > 1.1) continue;
      const s = at(a.P, r.t), h = s.h * D2R, tau = 0.3, e = tau * (1 - Math.exp(-q / tau)), j = hash(r.t * 13.1), side = (j - 0.5) * 3;
      const [X, Y, z] = P2(c, s.x - Math.cos(h) * 1.0 + s.v * Math.cos(h) * e, s.y - 0.5 + s.v * Math.sin(h) * e - 2 * q - 4.9 * q * q, a.lat(t) + side);
      if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue;
      o.push(<Casing key={"cs" + r.t + i} x={X} y={Y} len={0.15 * c.S / z} rot={q * (900 + 900 * j) + 360 * j} op={Math.min(1, (1.1 - q) / 0.3)} />); } });
  // peluru mengenai pesawat sasaran: kilatan kecil di badan (HE 20 mm) tepat saat tiba
  if (ATM) for (const r of RD) { if (r.b.from || !r.b.target || !/^\d+$/.test(r.b.target)) continue; const ta = r.t + r.life / 1.15, q = t - ta; if (q < 0 || q > 0.07 || hash(r.t * 9.7) > 0.55) continue;
    const tg = SC.actors[+r.b.target], s = at(tg.P, ta), [X, Y, z] = P2(c, s.x + (hash(r.t * 3.1) - 0.5) * 5, s.y + (hash(r.t * 4.3) - 0.5) * 1.2, tg.lat(t)), k = c.S / z;
    o.push(<g key={"hit" + r.t + r.b.who}><circle cx={F(X)} cy={F(Y)} r={F(Math.max(2, 0.6 * k))} fill="#fff0b0" opacity={F(1 - q / 0.07)} /><Sparks x={X} y={Y} a={q * 4} m={k * 0.4} seed={r.t * 100} n={6} /></g>); }
  // bom jatuh
  for (const [j, b] of SC.bombs.entries()) { const a = t - b.t; if (a < 0 || a > b.ti!) continue; const p = bombPath(SC.actors[+b.who].P, b.t), [x, y, z] = P2(c, p.x(a), p.y(a), SC.actors[+b.who].lat(b.t)), ang = Math.atan2(-(p.vy - 9.8 * a), p.vx) / D2R, s = c.S / z;
    if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
    o.push(<g key={"bm" + j} transform={`translate(${F(x)},${F(y)}) rotate(${F(ang)}) scale(${F(s * 100) / 100})`}><ellipse rx={b.kg >= 250 ? 0.82 : 0.5} ry={b.kg >= 250 ? 0.19 : 0.12} fill="#3a3d33" /><path d={b.kg >= 250 ? "M-0.75,0 L-1.15,-0.22 L-1.15,0.22 Z" : "M-0.45,0 L-0.7,-0.14 L-0.7,0.14 Z"} fill="#30332a" /></g>); }
  // peluru (moncong ikut pesawat; ekor tracer tidak boleh di belakang moncong)
  const SH = 0.25 / FPS;
  for (const r of RD) { const a = t - r.t; if (a < 0 || a > r.life + SH) continue; const air = !r.b.from, lat = air ? SC.actors[+r.b.who].lat(t) : 0;
    const a1 = Math.min(a, r.life), a0 = Math.max(0, a - SH - (r.tr ? 0.025 : 0)); let x0w = r.x0 + r.vx * a0, y0w = r.y0 + r.vy * a0;
    if (air) { const m = gunPos(SC.actors[+r.b.who], t), dot = (x0w - m.x) * r.vx + (y0w - m.y) * r.vy; if (dot < 0) { x0w = m.x; y0w = m.y; } }
    const [x1, y1] = P2(c, r.x0 + r.vx * a1, r.y0 + r.vy * a1, lat), [x0, y0] = P2(c, x0w, y0w, lat), big = r.b.cal === "37" || r.b.cal === "23";
    if (a <= r.life) o.push(<line key={"r" + r.t + r.b.who} x1={F(x0)} y1={F(y0)} x2={F(x1)} y2={F(y1)} stroke={r.tr ? (r.b.from ? "#ffd2a0" : "#fff1c0") : "#e9e2cf"} strokeWidth={big ? 2.6 : r.tr ? 1.7 : 1} opacity={r.tr ? 0.95 : 0.5} strokeLinecap="round" />);
    if (r.b.airburst && a > r.life - 0.02 && a < r.life + 1.8) { const [ex, ey] = P2(c, r.x0 + r.vx * r.life, r.y0 + r.vy * r.life, 0), q = a - r.life, rr = (1.2 + 3 * Math.sqrt(Math.max(0, q))) * c.S / Math.max(1, Dof(c) / 120);
      o.push(<g key={"ab" + r.t + r.b.who} filter="url(#bsoft)">{q < 0.06 && <circle cx={F(ex)} cy={F(ey)} r={F(rr * 1.2)} fill="#ffe0a0" />}<circle cx={F(ex)} cy={F(ey)} r={F(rr)} fill="#3b3833" opacity={F(0.6 * (1 - q / 1.8))} /></g>); }
    if (air && r.b.cal === "37" && a > r.life / 1.15 && a < r.life / 1.15 + 0.9) {   // hantaman: percik bunga api + semburan lumpur/salju
      const q = a - r.life / 1.15, ex = r.x0 + r.vx * r.life / 1.15, ey = Math.max(0.2, r.y0 + r.vy * r.life / 1.15), [px, py, pz] = P2(c, ex, ey, 0), k = c.S / pz;
      o.push(<g key={"im" + r.t + r.b.who} filter="url(#bsoft)">{q < 0.07 && <circle cx={F(px)} cy={F(py)} r={F(Math.max(2, 0.9 * k))} fill="#fff0b8" />}
        <circle cx={F(px - 0.3 * k)} cy={F(py - (0.6 + 1.6 * q) * k)} r={F(Math.max(1.5, (0.5 + 1.4 * Math.sqrt(q)) * k))} fill={SC.snow ? "#5b4f42" : "#4a4034"} opacity={F(0.7 * (1 - q / 0.9))} /></g>); }
    if (a < 0.04 && air) { const m = gunPos(SC.actors[+r.b.who], t), [mx, my] = P2(c, m.x, m.y, lat), s = at(SC.actors[+r.b.who].P, t);
      o.push(<g key={"mf" + r.t + r.b.who} transform={`translate(${F(mx)},${F(my)}) rotate(${F(-s.h)})`}><path d={`M0,0 L${F(c.S * 1.6)},${F(-c.S * 0.25)} L${F(c.S * 2.2)},0 L${F(c.S * 1.6)},${F(c.S * 0.25)} Z`} fill="#ffe7a6" opacity={0.95} /><circle r={F(c.S * 0.35)} fill="#fff6d8" /></g>); }
    if (a < 0.05 && !air && !SC.gnd.some((g) => Math.abs(gx(g, r.t) - r.x0) < 0.6)) { const [mx, my] = P2(c, r.x0, r.y0, 0); o.push(<circle key={"gmf" + r.t + r.b.who} cx={F(mx)} cy={F(my)} r={F(c.S * 0.5)} fill="#ffe7a6" opacity={0.9} />); } }   // unit darat punya kilatan moncong sendiri (AAUnit)
  // roket RS-82 (jejak asap mulai dari rel bawah sayap, ikut pesawat di awal)
  for (const e of SC.evs) { if (e.kind !== "rocket") continue; const T0 = e.t - Math.hypot(e.x - e.x0!, e.y0!) / 380; if (t < T0 || t > e.t) continue; const k = (t - T0) / (e.t - T0), kk = Math.max(0, k - 0.3);
    const [x, y] = P2(c, e.x0! + (e.x - e.x0!) * k, e.y0! * (1 - k)), [tx, ty] = P2(c, e.x0! + (e.x - e.x0!) * kk, e.y0! * (1 - kk));
    o.push(<g key={"rk" + e.t}><line x1={F(tx)} y1={F(ty)} x2={F(x)} y2={F(y)} stroke="#d6d0c2" strokeWidth={F(c.S * 0.5)} opacity={0.45} strokeLinecap="round" filter="url(#bsoft)" /><circle cx={F(x)} cy={F(y)} r={F(c.S * 0.35)} fill="#ffe08a" /></g>); }
  if (c.cy <= 60) o.push(<g key="blasts" filter="url(#rl-smoke)">{bl.map((b, i) => <Blast key={"bl" + i} b={b} c={bc} />)}</g>);
  if (ATM) { bl.forEach((b, i) => { const a = t - b.t; if (a < 0 || a > 1.4) return; const [X, Y, z] = P2(c, b.x / 100, 0.5, 0); o.push(<Sparks key={"spk" + i} x={X} y={Y} a={a} m={c.S / z} seed={i * 31 + 7} big={Math.min(1.6, b.size / 2)} />); });
    o.push(<RimSpill key="rim" lights={lights} />); o.push(<Dust key="dust" t={t} panX={c.cx * c.S} strength={c.cy <= 60 ? 1 : 0.35} lights={lights} />); }
  if (c.cy <= 60) o.push(<Foreground key="fg" c={c} z={Math.max(0.12, 7 / Dof(c))} />);
  if (ATM) o.push(<SootFG key="soot" t={t} panX={c.cx * c.S} k={Math.max(0, Math.min(1, (t - tFire) / 2)) * (c.cy <= 60 ? 1 : 0.35)} />);
  const flash = bl.reduce((m, b) => { const a = t - b.t; return a >= 0 && a < 0.12 ? Math.max(m, 0.45 * (1 - a / 0.12) * Math.min(1, b.size / 2.6)) : m; }, 0);
  const blur = c.blur && (c.blur[0] > 0.3 || c.blur[1] > 0.3);
  const out = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><CineDefs sun={SC.sun} /><RealDefs /><PostDefs /><BlastDefs />{(SC.snow || ATM) && <TerrainDefs />}{mbx > 0.4 && <filter id="mblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${F(mbx)} 0`} /></filter>}{TEX_ON && <TextureDefs t={t} fps={FPS} />}{ATM && <AtmosDefs />}{blur && <filter id="whip" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={`${F(c.blur![0])} ${F(c.blur![1])}`} /></filter>}</defs>
    <g filter={SC.snow ? "url(#tr-grade)" : undefined}><g transform={`rotate(${F((c0.roll ?? 0) + 1.2 * tr * fbm(t * 9, 77))},${W / 2},${H / 2}) translate(${F(hx + bx)},${F(hy + by)}) scale(1.035) translate(-22.4,-12.6)`} filter={blur ? "url(#whip)" : undefined}>{o}</g></g>
    {SC.snow && <SnowGrade />}
    {SC.dusk && <g><rect width={W} height={H} fill="#3a2f45" opacity={0.42} style={{ mixBlendMode: "multiply" }} /><rect width={W} height={H} fill="#ff9a52" opacity={0.12} style={{ mixBlendMode: "soft-light" }} /></g>}
    {ATM && <GVignette g={gN} w={gW} />}
    {c.white != null && c.white > 0 && <rect width={W} height={H} fill="#f3f4f2" opacity={F(c.white * 100) / 100} />}
    {TEX_ON && <TextureOverlay W={W} H={H} strength={0.8} />}
    <CineGrade flash={flash} />
    {labels && <g fontFamily="DejaVu Sans" fill="#e9e4d8"><text x={20} y={BAR - 30} fontSize={14}>{`LAB · ${SC.title}`}</text><text x={20} y={BAR - 12} fontSize={11}>{`t=${t.toFixed(2)} s · ${c.shot} · ${SC.note}`}</text></g>}
  </svg>;
  return renderToStaticMarkup(out);
}

/** data audio (format air2.py, + kolom ke-4 = jarak lateral ke pendengar) */
export function audioScene() {
  const n = Math.round(SC.dur * 50);
  const tracks = SC.actors.map((a) => ({ id: a.id, par: 1, siren: !!a.siren, s: [] as number[][] }));
  const camx: number[] = [], camy: number[] = [], camd: number[] = [], cut: number[] = [];   // cut = indeks sampel tempat kamera berpindah shot
  let shotPrev = ""; for (let i = 0; i < n; i++) { const t = i / 50, c = SC.cam(t), D = Math.min(Dof(c), 140); if (c.shot.split(":")[0] !== shotPrev.split(":")[0] && i > 0) cut.push(i); shotPrev = c.shot; camx.push(F(c.cx)); camy.push(F(c.cy)); camd.push(F(D));
    SC.actors.forEach((a, k) => { const s = at(a.P, t); tracks[k].s.push([F(s.x - c.cx), F(s.y - c.cy), F(s.v), F(D + a.lat(t)), F(s.h), F(s.r)]); }); }   // + heading (°, negatif = menukik) & roll (°) untuk StukaAudioEngine
  const rounds = RD.map((r) => { let best = 1e9, tb = 0, xb = 0;
    for (let a = 0; a <= r.life; a += 0.005) { const t = r.t + a, c = SC.cam(t), dx = r.x0 + r.vx * a - c.cx, dy = r.y0 + r.vy * a - c.cy, d = Math.hypot(dx, dy, Math.min(Dof(c), 140)); if (d < best) { best = d; tb = t; xb = dx; } }
    return { t: +r.t.toFixed(3), who: r.b.who, cal: r.b.cal === "23" ? "20" : r.b.cal, from: r.b.from ?? null, life: +r.life.toFixed(2), airburst: !!r.b.airburst,
      end: [F(r.x0 + r.vx * r.life), F(r.y0 + r.vy * r.life)], whiz: best < 45 ? { t: +tb.toFixed(3), d: +best.toFixed(1), dir: Math.sign(r.vx) || 1, x: +xb.toFixed(1) } : null }; });
  const bombs = SC.bombs.map((b) => ({ t: b.t, who: b.who, ti: b.ti, x: b.tx, kg: b.kg }));
  const evs = SC.evs.map((e) => e.kind === "far" ? { ...e, kind: "boom", far: e.lat } : e);
  const gnd = SC.gnd.map((g) => ({ v: g.v, x: g.x, vx: g.vx ?? 0, stop: g.stop ?? null, dead: g.dead ?? null }));
  return { mode: MODE, dur: SC.dur, fps: FPS, depth: 40, tracks, rounds, bombs, evs, camx, camy, camd, cut, env: "land", gnd };
}
export const SCENE = { dur: SC.dur, fps: FPS };
(globalThis as any).AIRSC = { frameSVG, audioScene, SCENE, MODE };
