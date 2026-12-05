// lab/v4/infantry/assault2.tsx — demo lab v4 #2: regu Soviet dari padang terbuka menyerbu tepi kota yang dipertahankan infanteri Jerman. LAB SAJA.
// Beda dengan assault.tsx (dipertahankan, tidak dihapus): jarak awal ±68 m (dulu ±33 m), medan tepi kota (rumah bata hancur + puing),
// Jerman di jendela rumah (lantai dasar & atas) dan di balik puing; tiap tembakan diekspor (SCENE.shots/impacts) untuk suara peluru melesat.
import { TextureDefs, TextureOverlay, TEX_ON } from "../fx/texture";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { simulate, frameAt, reflect, type Script, type Frame, type Part, WOUND_AT } from "./man";
import { ManFigure, LooseHelmet, KIT, SKIN_TONES, type Kit } from "./man_draw";
import { WEAPON_ART } from "../../../src/ww2/v2/weapons2";
import { type V, add, hash, mixHex } from "../../../src/ww2/v2/math";
import { TownDefs, HOUSE } from "./town";
import { BIOMES, clouds, type Biome } from "./biome";
import { Blast, BlastDefs, Scorch, Incoming, Trail, FallingBomb, NewRubble, holePath, shake, type BlastEv } from "./fx_blast";
/** medan dipilih lewat env BIOME (kota|hutan|padang|desa); di produksi nanti dari tag terrain lokasi peta (biomeFor) */
export const BIOME: Biome = BIOMES[(typeof process !== "undefined" && process.env.BIOME) || "kota"] ?? BIOMES.kota;
/** bombardemen ke posisi Jerman (env ARTY = katyusha | howitzer; kosong = tanpa). Penyerangnya Soviet, jadi artileri Soviet yang menembak.
 *  attacker dibuat parameter supaya nanti adegan serangan Jerman memakai artileri Jerman ke posisi Soviet (belum dibuat). */
export const ARTY = ((typeof process !== "undefined" && process.env.ARTY) || "") as "" | "katyusha" | "howitzer" | "bomb";
export const ATTACKER: "su" | "de" = "su";

const burst = (t0: number, d: number, rate = 20) => Array.from({ length: Math.max(1, Math.round(d * rate)) }, (_, i) => +(t0 + i / rate + 0.006 * Math.sin(i * 7.1)).toFixed(3));
const MG_B: [number, number][] = [[3.0, 1.4], [8.7, 0.6], [11.2, 1.1], [12.6, 0.45], [15.0, 0.35]].filter(([t]) => !ARTY || t < 13) as [number, number][];
const PP_S1: [number, number][] = [[7.3, 0.6], [9.3, 0.5], [15.6, 0.6], [17.75, 0.35]], PP_S6: [number, number][] = [[9.9, 0.4]];
const MG = MG_B.flatMap(([t, d]) => burst(t, d)), PPSH_S1 = PP_S1.flatMap(([t, d]) => burst(t, d, 15)), PPSH_S6 = PP_S6.flatMap(([t, d]) => burst(t, d, 15));
type Cast = Script & { kit: Kit; name: string; floor?: number };

// ── tata letak dunia (cm, Soviet maju ke +x) ──
// padang: kawah -500..-230 · gerobak 40..300 · tembok kebun 900..1180 · pohon hangus 1350 · tiang 2000 · pagar 2300..2700
// tepi kota: gudang runtuh 3300..3650 · kawat 4250..4550 · puing G4 4600..4730 · puing G1 4840..5010 · rumah A 5240..6050 · rumah B 6300..7100
const HA = 5240, DP = BIOME.de;
// ── rencana ledakan. y = tinggi titik kena (cm; >60 = menghantam tembok/lantai atas -> lubang + puing). hit = korban yang dilempar ──
// Katyusha: 11 roket jatuh dalam ±2,3 dtk (gaya sinematik; salvo BM-13 asli 16 roket dalam 7–10 dtk per peluncur, sebaran ratusan meter).
// Howitzer: 5 peluru 122 mm (M-30) berselang 0,7–1,3 dtk (juga dipadatkan untuk demo).
type Plan = { t: number; x: number; y: number; size: number; mat?: BlastEv["mat"]; hit?: { id: string; power: number; drop?: number }[] };
const G3F = DP.G3.floor, bm = (y: number): BlastEv["mat"] => (y > 60 ? (BIOME.id === "kota" ? "brick" : "wood") : "dirt");
const PLAN: Record<string, Plan[]> = {
  katyusha: [
    { t: 13.55, x: DP.G4x - 80, y: 0, size: 1.0, hit: [{ id: "G4", power: 0.95 }] }, { t: 13.8, x: 5900, y: BIOME.id === "kota" ? 360 : 0, size: 1.0 },
    { t: 14.05, x: 4430, y: 0, size: 0.9 }, { t: 14.3, x: 5120, y: 0, size: 0.95 }, { t: 14.55, x: 6550, y: BIOME.id === "kota" ? 250 : 0, size: 0.9 },
    { t: 14.8, x: 4930, y: 0, size: 0.85 }, { t: 15.0, x: DP.G2.x0 - 150, y: 0, size: 1.0, hit: [{ id: "G2", power: 0.7 }] },
    { t: 15.08, x: DP.G3.x0 + 70, y: G3F > 0 ? G3F - 20 : 0, size: 1.05, hit: [{ id: "G3", power: 0.45, drop: G3F }] },
    { t: 15.3, x: 3950, y: 0, size: 0.8 }, { t: 15.55, x: 5700, y: 0, size: 0.9 }, { t: 15.85, x: 6250, y: BIOME.id === "kota" ? 200 : 0, size: 0.9 }],
  howitzer: [
    { t: 13.3, x: 4420, y: 0, size: 1.1 }, { t: 14.0, x: DP.G4x - 60, y: 0, size: 1.15, hit: [{ id: "G4", power: 0.95 }] },
    { t: 15.0, x: DP.G3.x0 + 40, y: G3F > 0 ? G3F - 20 : 0, size: 1.2, hit: [{ id: "G2", power: 0.7 }, { id: "G3", power: 0.45, drop: G3F }] },
    { t: 15.9, x: 5600, y: BIOME.id === "kota" ? 300 : 0, size: 1.1 }, { t: 17.2, x: 5000, y: 0, size: 1.1 }],
  // bom FAB-100 dari 3× Il-4 (airscene2 AIR2=bomber): satu "tali" bom jatuh beruntun ±0,25 dtk dari timur ke barat posisi Jerman
  bomb: [
    { t: 13.3, x: 4380, y: 0, size: 1.5 }, { t: 13.55, x: DP.G4x - 70, y: 0, size: 1.6, hit: [{ id: "G4", power: 1.0 }] },
    { t: 13.8, x: 5650, y: BIOME.id === "kota" ? 330 : 0, size: 1.5 }, { t: 14.05, x: DP.G3.x0 + 50, y: G3F > 0 ? G3F - 20 : 0, size: 1.6, hit: [{ id: "G2", power: 0.8 }, { id: "G3", power: 0.5, drop: G3F }] },
    { t: 14.3, x: 6450, y: BIOME.id === "kota" ? 260 : 0, size: 1.5 }, { t: 14.6, x: 4950, y: 0, size: 1.4 }, { t: 14.9, x: 6100, y: 0, size: 1.5 }],
};
export const BLASTS: (BlastEv & { hit?: Plan["hit"] })[] = (PLAN[ARTY] ?? []).map((p) => ({ t: p.t, x: p.x, y: p.y, size: p.size, mat: p.mat ?? bm(p.y), kind: ARTY === "katyusha" ? "rocket" : ARTY === "bomb" ? "bomb" : "shell", from: ATTACKER === "su" ? 1 : -1, hit: p.hit }));
const blastHits = (id: string) => BLASTS.flatMap((b) => (b.hit ?? []).filter((h) => h.id === id).map((h) => ({ t: b.t, part: "chest" as Part, blast: { power: h.power, from: b.x, drop: h.drop } })));
const SU: Cast[] = [
  { id: "S1", name: "S1 avtomatchik", weapon: "ppsh", dir: 1, x0: -1500, lane: 1, phase: 0.0, kit: KIT.su(SKIN_TONES[0]), shots: PPSH_S1,
    clips: [{ a: "walk" }, { t: 3.15, a: "run", toX: 940 }, { a: "kneelAim" }, { t: 10.55, a: "sprint", toX: 2280 }, { a: "kneelAim" }], hits: [] },
  { id: "S2", name: "S2 strelok", weapon: "mosin", dir: 1, x0: -1670, lane: 0, phase: 0.31, stride: 1.03, kit: KIT.su(SKIN_TONES[3]), shots: [7.0, 9.4],
    clips: [{ a: "walk" }, { t: 3.3, a: "run", toX: 1640 }, { a: "proneAim" }, { t: 10.85, a: "run", toX: 2440 }, { a: "kneelAim" }], hits: [{ t: 11.62, part: "head" }], helmetOff: true },
  { id: "S3", name: "S3 strelok", weapon: "mosin", dir: 1, x0: -1800, lane: 2, phase: 0.62, stride: 0.97, lean: 2, kit: KIT.su(SKIN_TONES[2]), shots: [7.6],
    clips: [{ a: "walk" }, { t: 3.35, a: "run", toX: 1220 }, { a: "kneelAim", wa: -1 }], hits: [{ t: 9.02, part: "chest" }] },
  { id: "S4", name: "S4 shinel", weapon: "mosin", dir: 1, x0: -1930, lane: 1, phase: 0.17, kit: KIT.su(SKIN_TONES[4], true), shots: [8.0],
    clips: [{ a: "walk" }, { t: 3.4, a: "run", toX: 1890 }, { a: "proneAim" }, { t: 11.0, a: "run", toX: 2750 }, { a: "kneelAim" }], hits: [{ t: 12.05, part: "knee" }] },
  { id: "S5", name: "S5 strelok", weapon: "mosin", dir: 1, x0: -2050, lane: 2, phase: 0.45, stride: 1.02, kit: KIT.su(SKIN_TONES[5]),
    clips: [{ a: "walk" }, { t: 3.3, a: "run", toX: 1450 }, { a: "kneelAim" }], hits: [{ t: 4.32, part: "thigh" }, { t: 19.3, part: "belly" }] },
  { id: "S6", name: "S6 avtomatchik", weapon: "ppsh", dir: 1, x0: -2180, lane: 0, phase: 0.8, lean: 2, kit: KIT.su(SKIN_TONES[1]), shots: PPSH_S6,
    clips: [{ a: "walk" }, { t: 3.45, a: "sprint", toX: 1620 }, { a: "kneelAim" }, { t: 11.2, a: "run", toX: 2420 }, { a: "kneelAim" }], hits: [{ t: 12.95, part: "shin" }, { t: 19.8, part: "chest" }] },
];
const DE: Cast[] = [
  { id: "G1", name: "G1 Schütze", weapon: "kar98k", dir: -1, x0: DP.G1x, lane: 1, phase: 0.2, kit: KIT.de(SKIN_TONES[2]), shots: [3.6, 5.8, 8.2],
    clips: [{ a: "kneelAim", wa: 1.5 }], hits: [{ t: 9.62, part: "chest" }] },
  { id: "G2", name: "G2 MG-Schütze", weapon: "mg42", dir: -1, x0: DP.G2.x0, floor: DP.G2.floor, lane: 0, phase: 0.5, kit: KIT.de(SKIN_TONES[0]), shots: MG,
    clips: [{ a: "standAim", wa: 1.5 }], hits: [{ t: 15.92, part: "belly" }, { t: 16.2, part: "chest" }] },
  { id: "G3", name: "G3 Schütze", weapon: "kar98k", dir: -1, x0: DP.G3.x0, lane: 0, phase: 0.8, floor: DP.G3.floor, kit: KIT.de(SKIN_TONES[4]), shots: [4.5, 7.4, 10.2, 12.7, 17.05],
    clips: [{ a: "standAim", wa: 1 }], hits: [{ t: 17.9, part: "belly" }, { t: 18.1, part: "chest" }] },
  { id: "G4", name: "G4 Schütze", weapon: "kar98k", dir: -1, x0: DP.G4x, lane: 2, phase: 0.35, kit: KIT.de(SKIN_TONES[1]), shots: [4.0, 6.2, 8.1, 13.4, 16.4, 19.2, 21.6],
    clips: [{ a: "kneelAim", wa: 1 }], hits: [] },
];
const DUR = 23, FPS = 30;
if (ARTY) {
  // bombardemen menggantikan tembakan akhir: Jerman G2–G4 kena ledakan; Soviet tidak lagi tertembak setelah posisi Jerman lumpuh
  for (const c of DE) if (c.id !== "G1") c.hits = blastHits(c.id);
  for (const c of SU) c.hits = (c.hits ?? []).filter((h) => h.t < 13);
}
const CAST = [...SU, ...DE];
let SIM: Map<string, Frame[]> | null = null;
const sims = () => { if (!SIM) { SIM = new Map(); for (const c of CAST) SIM.set(c.id, simulate(c, DUR)); } return SIM; };
const fx = (id: string, t: number) => frameAt(sims().get(id)!, t);

// ── kamera: cut antar-posisi + ikut regu (rata-rata 0,6 dtk) ──
type Shot = { t0: number; px: number; follow?: string[]; lead?: number; cx?: number };
const SQ = ["S1", "S2", "S3", "S4", "S5", "S6"];
export const SHOTS: Shot[] = [
  { t0: 0, px: 0.55, follow: SQ, lead: 380 },
  { t0: 2.85, px: 0.5, cx: 5180 },            // MG 42 di jendela mulai menembak
  { t0: 4.05, px: 0.55, follow: SQ, lead: 300 },
  { t0: 9.2, px: 0.55, cx: 5150 },            // G1 tertembak di balik puing
  { t0: 10.5, px: 0.6, follow: ["S1"], lead: 280 },
  ...(ARTY ? [{ t0: 13.0, px: 0.46, cx: 5150 }] : [{ t0: 15.5, px: 0.5, cx: 5330 }]),   // bombardemen: bidik lebar seluruh posisi Jerman / penembak MG & lantai atas
  { t0: 18.6, px: 0.45, follow: SQ, lead: 500 },
];
export function cam(t: number) {
  const sh = SHOTS.filter((s) => s.t0 <= t).pop() as Shot;
  if (sh.cx !== undefined) return { px: sh.px, cx: sh.cx };
  const ctr = (tt: number) => { const xs = sh.follow!.map((id) => fx(id, Math.max(tt, sh.t0)).x); return xs.reduce((a, b) => a + b, 0) / xs.length + (sh.lead ?? 0); };
  let s = 0; const n = 12; for (let i = 0; i < n; i++) s += ctr(t - (0.6 * i) / n); return { px: sh.px, cx: s / n };
}

// ── tembakan & titik kena (satu sumber untuk gambar dan suara) ──
const suMean = (t: number) => { const xs = SU.map((c) => fx(c.id, t)).filter((f) => f.alive).map((f) => f.x); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0; };
const DE_AIM = DP.aim;
export type ShotEv = { t: number; id: string; side: "de" | "su"; weapon: string; x: number; y: number; tx: number; ty: number; i: number; tracer: boolean };
let SHOTLIST: ShotEv[] | null = null;
export function shots(): ShotEv[] {
  if (SHOTLIST) return SHOTLIST; const out: ShotEv[] = [];
  for (const c of CAST) (c.shots ?? []).forEach((t, i) => {
    const f = fx(c.id, t); if (!f.alive || f.wounds.some((w) => w.t <= t)) return;
    const de = c.dir === -1, mz = f.x + c.dir * (c.weapon === "ppsh" ? 95 : 125), my = (c.floor ?? 0) + (c.clips[0].a === "standAim" ? 140 : 95);
    let tx: number, ty: number;
    if (de) { tx = suMean(t) + 900 * (hash(i * 1.7 + c.x0) - 0.5); ty = 20 + 120 * hash(i * 2.3 + c.x0); }
    else { const k = ["G1", "G2", "G3", "G4"][Math.floor(hash(i * 3.1 + c.x0) * 4)], a = DE_AIM[k]; tx = a[0] + 120 * (hash(i * 5.7 + c.x0) - 0.5); ty = a[1] + 80 * (hash(i * 4.1 + c.x0) - 0.5); }
    out.push({ t, id: c.id, side: de ? "de" : "su", weapon: c.weapon, x: mz, y: my, tx, ty, i, tracer: c.weapon === "mg42" && i % 3 === 0 });
  });
  SHOTLIST = out.sort((a, b) => a.t - b.t); return SHOTLIST;
}
const VEL: Record<string, number> = { mg42: 74000, kar98k: 76000, mosin: 82000, ppsh: 49000 };   // cm/dtk (kecepatan moncong, dibulatkan)
export type Impact = { t: number; x: number; y: number; kind: "dirt" | "brick" | "ric" };
export function impacts(): Impact[] {
  return shots().flatMap((s) => { const t = s.t + Math.abs(s.tx - s.x) / VEL[s.weapon], h = hash(s.i * 9.3 + s.x * 0.01);
    if (s.side === "de") return h < 0.5 ? [{ t, x: s.tx, y: 0, kind: (h < 0.07 ? "ric" : "dirt") as Impact["kind"] }] : [];
    return h < 0.55 ? [{ t, x: s.tx, y: s.ty, kind: "brick" as const }] : []; });
}

// ───────── gambar ─────────
const W = 1280, H = 720, G0 = 590, HZ = 400;
const laneY = (l: number) => l * 14, laneS = (l: number) => 0.96 + l * 0.045;
const woundLocal = (f: Frame, part: Part): V => { const b = f.body, at = WOUND_AT[part];
  const q: V = at.seg === "torso" ? b.Pt(at.k, at.o) : at.seg === "head" ? b.head : at.seg.startsWith("thigh") ? [b.kN[0] * at.k, b.kN[1] * at.k] : at.seg === "upperN" ? b.S : [b.kN[0] + (b.fN.A[0] - b.kN[0]) * at.k, b.kN[1] + (b.fN.A[1] - b.kN[1]) * at.k];
  return reflect(b, q); };
const PART_ID: Record<Part, string> = { head: "kepala", chest: "dada", belly: "perut", thigh: "paha", knee: "lutut", shin: "betis", arm: "lengan" };

export function frameSVG(t: number, labels = true) {
  const { px, cx } = cam(t), X = (wx: number) => W / 2 + (wx - cx) * px, el: React.ReactNode[] = [];
  const L = (lane: number) => G0 + laneY(lane);
  const B = BIOME, ctx = { X, px, cx, t, L, G0, HZ, W, H }, bc = { X, px, L, t };
  const holes = BLASTS.map((b) => holePath(b, bc)).filter(Boolean) as string[];
  el.push(<defs key="d"><TownDefs /><BlastDefs /><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={B.sky[0]} /><stop offset="1" stopColor={B.sky[1]} /></linearGradient>
    <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={B.ground[0]} /><stop offset="1" stopColor={B.ground[1]} /></linearGradient>
    {holes.length > 0 && <mask id="dmg" maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}><rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#fff" />{holes.map((d, i) => <path key={i} d={d} fill="#000" />)}</mask>}
    <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={B.far[0]} /><stop offset="1" stopColor={B.far[1]} /></linearGradient></defs>);
  el.push(<rect key="sky" width={W} height={H} fill="url(#sky)" />);
  el.push(clouds(ctx, mixHex(B.sky[1], "#8a8577", 0.25), 0.33));   // awan stratus mendung (paralaks 25)
  el.push(B.farLayer(ctx));
  const ridge = (p: number, base: number, amp: number, col: string, k: string, seed: number) => {
    let d = `M-10,${H}`; for (let sx = -10; sx <= W + 20; sx += 16) { const wx = (sx - W / 2) / (px * p) + cx; const y = base - amp * (0.5 + 0.3 * Math.sin(wx * 0.0011 + seed) + 0.2 * Math.sin(wx * 0.0043 + seed * 2)); d += ` L${sx},${y.toFixed(1)}`; }
    return <path key={k} d={d + ` L${W + 20},${H} Z`} fill={col} />; };
  el.push(ridge(3, HZ + 26, 22, B.ridge, "r2", 4.1));
  el.push(<rect key="fg" x={0} y={HZ + 20} width={W} height={G0 - HZ} fill="url(#far)" />);
  el.push(<rect key="g" x={0} y={G0 - 40} width={W} height={H - G0 + 40} fill="url(#gnd)" />);
  // jalan tanah (jejak roda) + tekstur rumput; serpih (bata / ranting) makin rapat dekat posisi Jerman
  el.push(<path key="road" d={`M0,${G0 + 44} L${W},${G0 + 40} L${W},${G0 + 58} L0,${G0 + 62} Z`} fill={mixHex(B.ground[0], "#000000", 0.12)} opacity={0.55} />);
  for (let i = 0; i < 260; i++) { const wx = -3000 + i * 45 + 30 * hash(i * 3.1), sx = X(wx); if (sx < -20 || sx > W + 20) continue; const y = G0 - 30 + hash(i) * 120, dz = B.debris ? Math.max(0, Math.min(1, (wx - B.debris.from) / 1800)) : 0;
    if (B.debris && hash(i * 7.7) < dz * 0.7) el.push(<rect key={"db" + i} x={sx} y={y} width={(6 + 10 * hash(i + 4)) * px * 2} height={3.5 * px * 2} fill={B.debris.cols[hash(i + 1) < 0.6 ? 0 : 1]} transform={`rotate(${(hash(i + 8) - 0.5) * 60},${sx},${y})`} />);
    else el.push(<path key={"tx" + i} d={`M${sx.toFixed(1)},${y.toFixed(1)} l${(3 + 5 * hash(i + 2)) * px * 2},-${(4 + 7 * hash(i + 5)) * px * 2} m${2 * px},${3 * px * 2} l${2 * px * 2},-${(5 + 5 * hash(i + 6)) * px * 2}`} stroke={B.tick} strokeWidth={1.1} fill="none" opacity={0.6} />); }
  // lapisan belakang (di belakang prajurit)
  el.push(<g key="backL" mask={holes.length ? "url(#dmg)" : undefined}>{B.back(ctx)}</g>);
  el.push(<g key="scorch">{BLASTS.map((b, i) => <Scorch key={i} b={b} c={bc} />)}</g>);
  // prajurit (jauh dulu), senjata jatuh, efek
  const ord = CAST.slice().sort((a, b) => a.lane - b.lane);
  const tracers: React.ReactNode[] = [], fxN: React.ReactNode[] = [], tags: React.ReactNode[] = [];
  const S = sims();
  const front: Record<string, React.ReactNode[]> = { 0: [], 1: [], 2: [] };
  for (const c of ord) {
    const f = frameAt(S.get(c.id)!, t), s = px * laneS(c.lane), gy = L(c.lane) - (c.floor ?? 0) * s, b = f.body;
    const sx = X(f.x), sy = gy - b.lift * s;
    if (sx < -260 || sx > W + 260) continue;
    const blT = (c.hits ?? []).filter((h) => h.blast).map((h) => h.t);
    const lying = Math.abs(Math.sin(b.tor * Math.PI / 180));
    const gyS = gy + Math.max(0, f.dy) * s, up = Math.max(0, -f.dy); el.push(<ellipse key={"sh" + c.id} cx={X(f.x + c.dir * (lying * 40))} cy={gyS + 1} rx={(26 + 60 * lying) * s / (1 + up / 150)} ry={3.2 * s * 2} fill="#000" opacity={0.16 / (1 + up / 100)} />);
    if (!f.weapon.held) el.push(<g key={"wd" + c.id} transform={`translate(${X(f.weapon.x).toFixed(1)},${(gy + f.weapon.y * s).toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)}) rotate(${f.weapon.ang.toFixed(1)})`}>{WEAPON_ART[c.weapon]("#3b3128", "#7d6649")}</g>);
    el.push(<g key={c.id} transform={`translate(${sx.toFixed(1)},${(sy + f.dy * s).toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)}) rotate(${f.rot.toFixed(1)})`}><ManFigure b={b} kit={c.kit} wounds={f.wounds} t={t} dead={!f.alive} noHelmet={!f.helmet.on} /></g>);
    if (!f.helmet.on) el.push(<g key={"hm" + c.id} transform={`translate(${X(f.helmet.x).toFixed(1)},${(gy + f.helmet.y * s).toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)}) rotate(${f.helmet.ang.toFixed(1)})`}><LooseHelmet kit={c.kit} /></g>);
    for (const w of f.wounds) { const a = t - w.t; if (a < 0) continue; const q = woundLocal(f, w.part), wx = sx + c.dir * q[0] * s, wy = sy + (q[1] + f.dy) * s, isBl = blT.some((bt) => w.t >= bt && w.t < bt + 0.1);
      if (a < 0.35) fxN.push(<g key={"hp" + c.id + w.t} opacity={1 - a / 0.35}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={wx + c.dir * (6 + 30 * a) * (0.5 + hash(i + w.t))} cy={wy - 10 * a * hash(i * 3 + w.t)} r={(2 + 8 * a) * (0.6 + hash(i + 1))} fill="#8e8574" />)}</g>);
      if (labels && a < 2.2 && (!isBl || blT.includes(w.t))) { const k = isBl ? 0 : f.wounds.indexOf(w); tags.push(<g key={"tg" + c.id + w.t} opacity={a < 1.8 ? 1 : (2.2 - a) / 0.4}><rect x={wx - 26} y={sy - 125 * s - 26 - 18 * k} width={52} height={16} rx={3} fill="#2a2620" opacity={0.75} /><text x={wx} y={sy - 125 * s - 14 - 18 * k} textAnchor="middle" fontFamily="DejaVu Sans, Arial" fontSize={11} fill="#f2ead8">{isBl ? "ledakan" : PART_ID[w.part]}</text></g>); }
    }
  }
  // lesatan peluru (permintaan Nanda 5 Des 2026): garis tipis yang melesat secepat aslinya.
  // Panjang garis = jarak tempuh peluru selama seperempat durasi frame (rana 90°): MG 42 740 m/dtk @30 fps ≈ 6 m.
  // Jadi tiap peluru hanya tampak 2–4 frame, seperti kamera sungguhan. Tracer MG 42 (tiap peluru ke-3) lebih terang.
  const SHUT = 0.25 / FPS;   // rana 90° (film aksi): garis ±6 m, tetap tipis
  for (const e of shots()) {
    const a = t - e.t, v = VEL[e.weapon], fl = Math.abs(e.tx - e.x) / v; if (a < 0 || a > fl + SHUT) continue;
    const p1 = Math.min(1, a / fl), p0 = Math.max(0, (a - SHUT) / fl); if (p1 - p0 < 0.002) continue;
    const P = (q: number): [number, number] => [X(e.x + (e.tx - e.x) * q), L(0) - (e.y + (e.ty - e.y) * q) * px];
    const [x0, y0] = P(p0), [x1, y1] = P(p1), gid = `bl${e.id}${e.i}`, tr = e.tracer;
    tracers.push(<g key={"bs" + e.id + e.i}><defs><linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0} y1={y0} x2={x1} y2={y1}>
      <stop offset="0" stopColor={tr ? "#ffb347" : "#fff6dc"} stopOpacity={0} /><stop offset="1" stopColor={tr ? "#ffe2a0" : "#fff6dc"} stopOpacity={tr ? 0.95 : 0.6} /></linearGradient></defs>
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={`url(#${gid})`} strokeWidth={tr ? 1.5 : 0.9} strokeLinecap="round" /></g>);
  }
  // titik kena: tanah (Soviet), bata/plester (Jerman), percikan pantul
  for (const im of impacts()) { const a = t - im.t; if (a < 0 || a > 0.45) continue; const gx = X(im.x), k = im.t * 31;
    if (im.kind === "brick") { const gy = L(0) - im.y * px; fxN.push(<g key={"ib" + k} opacity={1 - a / 0.45}>{[0, 1, 2, 3].map((j) => <circle key={j} cx={gx + (j - 1.5) * 3 + 50 * a * (hash(j + k) - 0.6)} cy={gy - 30 * a * hash(j * 2 + k) + 40 * a * a} r={1.5 + 26 * a * (0.5 + hash(j * 3 + k))} fill={j % 2 ? "#a0735a" : "#b9ad97"} />)}
      {a < 0.06 && <circle cx={gx} cy={gy} r={3} fill="#ffe2a0" />}</g>); }
    else { const gy = L(1) + 6 * hash(k); fxN.push(<g key={"id" + k} opacity={1 - a / 0.45}>{[0, 1, 2].map((j) => <circle key={j} cx={gx + (j - 1) * 5} cy={gy - (10 + 70 * a) * (0.6 + hash(j + k))} r={2.5 + 28 * a * hash(j * 2 + k)} fill="#6e6148" />)}
      {[0, 1, 2, 3].map((j) => <rect key={"c" + j} x={gx + (j - 1.5) * 9 * (1 + 6 * a)} y={gy - 90 * a + 160 * a * a} width={2.5} height={2.5} fill="#4f4430" />)}
      {im.kind === "ric" && a < 0.05 && <path d={`M${gx},${gy} l${-22},${-12}`} stroke="#ffe7b0" strokeWidth={1.6} />}</g>); }
  }
  // perlindungan di DEPAN prajurit
  el.push(<g key="frontL" mask={holes.length ? "url(#dmg)" : undefined}>{B.front(ctx)}</g>);
  el.push(<g key="rub">{BLASTS.map((b, i) => <NewRubble key={i} b={b} c={bc} base={L(0) + 4} />)}</g>);
  el.push(<g key="fx">{fxN}</g>, <g key="tr">{tracers}</g>);
  el.push(<g key="blast">{BLASTS.map((b, i) => <Trail key={"tr" + i} b={b} c={bc} />)}{BLASTS.map((b, i) => <Blast key={"bl" + i} b={b} c={bc} />)}{BLASTS.map((b, i) => <Incoming key={"in" + i} b={b} c={bc} />)}{BLASTS.map((b, i) => <FallingBomb key={"fb" + i} b={b} c={bc} />)}</g>);
  if (labels) el.push(<g key="tags">{tags}</g>);
  void front;
  el.push(<text key="t1" x={18} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={15} fontWeight={700} fill="#24211b">{`Lab v4 · rig MAN · serbuan · medan: ${BIOME.name}${ARTY ? ` · bombardemen ${ARTY === "katyusha" ? "Katyusha" : "howitzer 122 mm"}` : ""}`}</text>);
  el.push(<text key="t2" x={18} y={49} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={11} fill="#38322a">jalan → lari → cover → balas tembak · luka per bagian · helm bisa terpental · suara ElevenLabs lisensi pending + peluru sintetis · LAB SAJA</text>);
  const [shx, shy] = shake(BLASTS, t), title = el.splice(el.length - 2, 2);
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{TEX_ON && <defs><TextureDefs t={t} fps={FPS} /></defs>}<g transform={`translate(${640 + shx},${360 + shy}) scale(${(1 + (Math.abs(shx) + Math.abs(shy)) / 600).toFixed(4)}) translate(-640,-360)`}>{el}</g>{TEX_ON && <TextureOverlay W={W} H={H} />}{title}</svg>);
}

// ───────── suara (satu sumber waktu) ─────────
// gain & pan per kejadian dari posisi kamera saat itu (jauh = lebih pelan + lebih redup)
const place = (t: number, x: number) => { const { px, cx } = cam(t), sx = W / 2 + (x - cx) * px, D = Math.hypot((x - cx) / 100, 8);
  return { pan: Math.max(-0.9, Math.min(0.9, (sx - W / 2) / (W / 2))), att: -Math.min(14, 20 * Math.log10(Math.max(1, D / 15))), lp: D > 40 ? 4500 : undefined, src: x }; };
const A = (t: number, file: string, bus: string, gain_db: number, pan: number, extra: any = {}) => ({ t, file: `lab/audio/el2/${file}`, bus, gain_db, pan, ...extra });
const wpn = (t: number, x: number, file: string, base: number, extra: any = {}) => { const p = place(t, x); return A(t, file, "weapon", base + p.att, p.pan, { lp: p.lp, src: x, ...extra }); };
function weaponAudio() {
  const out: any[] = [], g2 = DE.find((c) => c.id === "G2")!, s1x = (t: number) => fx("S1", t).x, s6x = (t: number) => fx("S6", t).x;
  for (const [t, d] of MG_B) out.push(wpn(t, g2.x0, "mg42.mp3", -2, { ss: 0.85, dur: d + 0.25, fo: 0.12 }));
  for (const [t, d] of PP_S1) out.push(wpn(t, s1x(t), "ppsh.mp3", -3, { ss: 0.1, dur: d + 0.2, fo: 0.08 }));
  for (const [t, d] of PP_S6) out.push(wpn(t, s6x(t), "ppsh.mp3", -3, { ss: 0.1, dur: d + 0.2, fo: 0.08 }));
  for (const c of CAST) if (c.weapon === "kar98k" || c.weapon === "mosin") for (const t of c.shots ?? []) { const ff = fx(c.id, t); if (!ff.alive || ff.wounds.some((w) => w.t <= t)) continue; out.push(wpn(t, fx(c.id, t).x, c.weapon === "mosin" ? "rifle_mosin.mp3" : "rifle_kar98k.mp3", -4, { dur: 1.5 })); }
  return out;
}
// komando: tidak diredam jarak (kejelasan suara > efek, aturan Nanda); hanya posisi stereo + redup frekuensi tinggi bila jauh
const vo = (t: number, file: string, x: number, g: number) => { const p = place(t, x); return A(t, `comms/${file}`, "vo", g + 1, p.pan * 0.7, { lp: p.lp ? 6000 : undefined }); };
export const SCENE = {
  _note: "Demo lab #2 serbuan tepi kota (assault2.tsx). Aset ElevenLabs = lisensi pending, LAB SAJA. Peluru melesat/retak/pantul = sintetis milik sendiri (lab/audio/bullets.py).",
  dur: DUR, fps: FPS,
  audio: [
    A(0.0, "boots_march.mp3", "env", -12, -0.3, { dur: 3.4, fo: 0.5 }), A(3.2, "boots_run_mud.mp3", "env", -9, -0.3, { ss: 0.2, dur: 5.0, fo: 0.6 }), A(10.6, "boots_run_mud.mp3", "env", -9, -0.1, { ss: 6.0, dur: 4.4, fo: 0.6 }),
    vo(2.2, "de_feuer_frei.mp3", 5300, -2), vo(3.6, "ru_lozhis.mp3", -1500, 0), vo(5.0, "ru_sanitara.mp3", -1800, -1), vo(9.95, "de_sanitaeter.mp3", 5100, -2),
    vo(10.1, "ru_vperyod.mp3", -560, 0), vo(10.95, "ru_ura.mp3", -500, -2), vo(13.4, "ru_sanitara.mp3", 300, -1), ...(ARTY ? [vo(17.3, "de_sanitaeter.mp3", DP.G3.x0, -2)] : [vo(16.9, "de_mg_vorne.mp3", 5400, -2)]),
    ...weaponAudio(),
  ],
  shots: [] as any[], impacts: [] as any[], listener: [] as any[], blasts: [] as any[], arty: ARTY, attacker: ATTACKER,
};
SCENE.shots = shots().map((s) => ({ t: s.t, side: s.side, weapon: s.weapon, x: Math.round(s.x), tx: Math.round(s.tx), i: s.i }));
SCENE.impacts = impacts().map((m) => ({ t: +m.t.toFixed(3), x: Math.round(m.x), kind: m.kind }));
SCENE.blasts = BLASTS.map((b) => ({ t: b.t, x: b.x, y: b.y, kind: b.kind, size: b.size }));
SCENE.listener = Array.from({ length: Math.round(DUR * 20) + 1 }, (_, k) => { const c = cam(k / 20); return [+(k / 20).toFixed(2), Math.round(c.cx), c.px]; });
(globalThis as any).AS = { frameSVG, SCENE, cast: CAST.map((c) => ({ id: c.id, name: c.name, hits: c.hits })) };
