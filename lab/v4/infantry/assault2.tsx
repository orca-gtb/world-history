// lab/v4/infantry/assault2.tsx — demo lab v4 #2: regu Soviet dari padang terbuka menyerbu tepi kota yang dipertahankan infanteri Jerman. LAB SAJA.
// Beda dengan assault.tsx (dipertahankan, tidak dihapus): jarak awal ±68 m (dulu ±33 m), medan tepi kota (rumah bata hancur + puing),
// Jerman di jendela rumah (lantai dasar & atas) dan di balik puing; tiap tembakan diekspor (SCENE.shots/impacts) untuk suara peluru melesat.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { simulate, frameAt, reflect, type Script, type Frame, type Part, WOUND_AT } from "./man";
import { ManFigure, KIT, SKIN_TONES, type Kit } from "./man_draw";
import { WEAPON_ART } from "../../../src/ww2/v2/weapons2";
import { type V, add, hash } from "../../../src/ww2/v2/math";
import { TownDefs, At, HouseBack, HouseFront, HOUSE, Rubble, Cart, CraterLip, CraterPit, GardenWall, BurntTree, Pole, Fence, Wire, Skyline, C } from "./town";

const burst = (t0: number, d: number, rate = 20) => Array.from({ length: Math.max(1, Math.round(d * rate)) }, (_, i) => +(t0 + i / rate + 0.006 * Math.sin(i * 7.1)).toFixed(3));
const MG_B: [number, number][] = [[3.0, 1.4], [8.7, 0.6], [11.2, 1.1], [12.6, 0.45], [15.0, 0.35]];
const PP_S1: [number, number][] = [[7.3, 0.6], [9.3, 0.5], [15.6, 0.6], [17.75, 0.35]], PP_S6: [number, number][] = [[9.9, 0.4]];
const MG = MG_B.flatMap(([t, d]) => burst(t, d)), PPSH_S1 = PP_S1.flatMap(([t, d]) => burst(t, d, 15)), PPSH_S6 = PP_S6.flatMap(([t, d]) => burst(t, d, 15));
type Cast = Script & { kit: Kit; name: string; floor?: number };

// ── tata letak dunia (cm, Soviet maju ke +x) ──
// padang: kawah -500..-230 · gerobak 40..300 · tembok kebun 900..1180 · pohon hangus 1350 · tiang 2000 · pagar 2300..2700
// tepi kota: gudang runtuh 3300..3650 · kawat 4250..4550 · puing G4 4600..4730 · puing G1 4840..5010 · rumah A 5240..6050 · rumah B 6300..7100
const HA = 5240, HA_W = 810, HB = 6300, HB_W = 800;
const SU: Cast[] = [
  { id: "S1", name: "S1 avtomatchik", weapon: "ppsh", dir: 1, x0: -1500, lane: 1, phase: 0.0, kit: KIT.su(SKIN_TONES[0]), shots: PPSH_S1,
    clips: [{ a: "walk" }, { t: 3.15, a: "run", toX: 940 }, { a: "kneelAim" }, { t: 10.55, a: "sprint", toX: 2280 }, { a: "kneelAim" }], hits: [] },
  { id: "S2", name: "S2 strelok", weapon: "mosin", dir: 1, x0: -1670, lane: 0, phase: 0.31, stride: 1.03, kit: KIT.su(SKIN_TONES[3]), shots: [7.0, 9.4],
    clips: [{ a: "walk" }, { t: 3.3, a: "run", toX: 1640 }, { a: "proneAim" }, { t: 10.85, a: "run", toX: 2440 }, { a: "kneelAim" }], hits: [{ t: 11.62, part: "head" }] },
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
  { id: "G1", name: "G1 Schütze (puing)", weapon: "kar98k", dir: -1, x0: 5050, lane: 1, phase: 0.2, kit: KIT.de(SKIN_TONES[2]), shots: [3.6, 5.8, 8.2],
    clips: [{ a: "kneelAim", wa: 1.5 }], hits: [{ t: 9.62, part: "chest" }] },
  { id: "G2", name: "G2 MG-Schütze (jendela bawah)", weapon: "mg42", dir: -1, x0: HA + 92, lane: 0, phase: 0.5, kit: KIT.de(SKIN_TONES[0]), shots: MG,
    clips: [{ a: "standAim", wa: 1.5 }], hits: [{ t: 15.92, part: "belly" }, { t: 16.2, part: "chest" }] },
  { id: "G3", name: "G3 Schütze (lantai atas)", weapon: "kar98k", dir: -1, x0: HA + 108, lane: 0, phase: 0.8, floor: HOUSE.FH, kit: KIT.de(SKIN_TONES[4]), shots: [4.5, 7.4, 10.2, 12.7, 17.05],
    clips: [{ a: "standAim", wa: 1 }], hits: [{ t: 18.02, part: "head" }] },
  { id: "G4", name: "G4 Schütze (puing kiri)", weapon: "kar98k", dir: -1, x0: 4775, lane: 2, phase: 0.35, kit: KIT.de(SKIN_TONES[1]), shots: [4.0, 6.2, 8.1, 13.4, 16.4, 19.2, 21.6],
    clips: [{ a: "kneelAim", wa: 1 }], hits: [] },
];
const DUR = 23, FPS = 30;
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
  { t0: 15.5, px: 0.5, cx: 5330 },            // penembak MG & lantai atas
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
const DE_AIM: Record<string, [number, number]> = { G1: [5050, 95], G2: [HA + 30, 160], G3: [HA + 30, HOUSE.FH + 160], G4: [4700, 60] };
export type ShotEv = { t: number; id: string; side: "de" | "su"; weapon: string; x: number; y: number; tx: number; ty: number; i: number; tracer: boolean };
let SHOTLIST: ShotEv[] | null = null;
export function shots(): ShotEv[] {
  if (SHOTLIST) return SHOTLIST; const out: ShotEv[] = [];
  for (const c of CAST) (c.shots ?? []).forEach((t, i) => {
    const f = fx(c.id, t); if (!f.alive) return;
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
  el.push(<defs key="d"><TownDefs /><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9d998c" /><stop offset="1" stopColor="#cbc4b0" /></linearGradient>
    <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#75684c" /><stop offset="1" stopColor="#564b35" /></linearGradient>
    <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a8166" /><stop offset="1" stopColor="#76694d" /></linearGradient></defs>);
  el.push(<rect key="sky" width={W} height={H} fill="url(#sky)" />);
  // awan stratus mendung (paralaks 25, bergeser pelan) supaya langit tidak kosong
  for (let i = 0; i < 9; i++) { const span = W + 700, sx = ((((i * 470 + 37 * hash(i) - cx * px / 25 - t * 4) % span) + span) % span) - 350, y = 80 + 230 * hash(i * 3.3), rx = 170 + 170 * hash(i + 2), ry = 12 + 16 * hash(i + 5);
    el.push(<g key={"cl" + i} opacity={0.33}><ellipse cx={sx} cy={y} rx={rx} ry={ry} fill="#b8b2a1" /><ellipse cx={sx + rx * 0.3} cy={y - ry * 0.6} rx={rx * 0.55} ry={ry * 0.9} fill="#c4bead" /><ellipse cx={sx - rx * 0.1} cy={y + ry * 0.5} rx={rx * 0.8} ry={ry * 0.45} fill="#aaa493" /></g>); }
  // kota jauh (paralaks 5): hanya terlihat makin dekat ke kota
  const par = 8, skyX = W / 2 + (4300 - cx) * px / par;
  el.push(<Skyline key="skl" x0={skyX} W={W} base={HZ + 16} scale={0.75} t={t} />);
  const ridge = (p: number, base: number, amp: number, col: string, k: string, seed: number) => {
    let d = `M-10,${H}`; for (let sx = -10; sx <= W + 20; sx += 16) { const wx = (sx - W / 2) / (px * p) + cx; const y = base - amp * (0.5 + 0.3 * Math.sin(wx * 0.0011 + seed) + 0.2 * Math.sin(wx * 0.0043 + seed * 2)); d += ` L${sx},${y.toFixed(1)}`; }
    return <path key={k} d={d + ` L${W + 20},${H} Z`} fill={col} />; };
  el.push(ridge(3, HZ + 26, 22, "#857f69", "r2", 4.1));
  el.push(<rect key="fg" x={0} y={HZ + 20} width={W} height={G0 - HZ} fill="url(#far)" />);
  el.push(<rect key="g" x={0} y={G0 - 40} width={W} height={H - G0 + 40} fill="url(#gnd)" />);
  // jalan tanah (jejak roda) + tekstur rumput kering; puing kecil makin rapat dekat kota
  el.push(<path key="road" d={`M0,${G0 + 44} L${W},${G0 + 40} L${W},${G0 + 58} L0,${G0 + 62} Z`} fill="#6a5c43" opacity={0.55} />);
  for (let i = 0; i < 260; i++) { const wx = -3000 + i * 45 + 30 * hash(i * 3.1), sx = X(wx); if (sx < -20 || sx > W + 20) continue; const y = G0 - 30 + hash(i) * 120, town = Math.max(0, Math.min(1, (wx - 2800) / 1800));
    if (hash(i * 7.7) < town * 0.7) el.push(<rect key={"db" + i} x={sx} y={y} width={(6 + 10 * hash(i + 4)) * px * 2} height={3.5 * px * 2} fill={hash(i + 1) < 0.6 ? C.brick : C.plasterD} transform={`rotate(${(hash(i + 8) - 0.5) * 60},${sx},${y})`} />);
    else el.push(<path key={"tx" + i} d={`M${sx.toFixed(1)},${y.toFixed(1)} l${(3 + 5 * hash(i + 2)) * px * 2},-${(4 + 7 * hash(i + 5)) * px * 2} m${2 * px},${3 * px * 2} l${2 * px * 2},-${(5 + 5 * hash(i + 6)) * px * 2}`} stroke="#4f4632" strokeWidth={1.1} fill="none" opacity={0.6} />); }
  // lapisan belakang (di belakang prajurit)
  const back = (x: number, node: React.ReactNode, k: string, gy = G0 - 6, flip = false) => el.push(<At key={k} x={x} px={px} X={X} gy={gy} flip={flip}>{node}</At>);
  back(HB, <><HouseBack w={HB_W} seed={21} /><HouseFront w={HB_W} seed={22} /></>, "hb", G0 - 10);
  back(HA, <HouseBack w={HA_W} seed={11} />, "hab");
  back(-500, <CraterPit w={270} />, "cp", L(1));
  back(1350, <BurntTree h={420} seed={3} />, "tree", G0 - 4);
  back(2000, <Pole h={620} lean={-7} />, "pole", G0 - 6);
  back(2300, <Fence w={400} seed={5} />, "fence", G0 - 4);
  back(3300, <Rubble w={350} h={120} seed={31} />, "shed", G0 - 4);
  back(3360, <path d="M0,-120 L60,-260 L70,-250 L16,-110 Z M150,-110 L230,-200 L238,-192 L162,-100 Z" fill={C.woodD} />, "shedb", G0 - 4);
  // prajurit (jauh dulu), senjata jatuh, efek
  const ord = CAST.slice().sort((a, b) => a.lane - b.lane);
  const tracers: React.ReactNode[] = [], fxN: React.ReactNode[] = [], tags: React.ReactNode[] = [];
  const S = sims();
  const front: Record<string, React.ReactNode[]> = { 0: [], 1: [], 2: [] };
  for (const c of ord) {
    const f = frameAt(S.get(c.id)!, t), s = px * laneS(c.lane), gy = L(c.lane) - (c.floor ?? 0) * s, b = f.body;
    const sx = X(f.x), sy = gy - b.lift * s;
    if (sx < -260 || sx > W + 260) continue;
    const lying = Math.abs(Math.sin(b.tor * Math.PI / 180));
    el.push(<ellipse key={"sh" + c.id} cx={X(f.x + c.dir * (lying * 40))} cy={gy + 1} rx={(26 + 60 * lying) * s} ry={3.2 * s * 2} fill="#000" opacity={0.16} />);
    if (!f.weapon.held) el.push(<g key={"wd" + c.id} transform={`translate(${X(f.weapon.x).toFixed(1)},${(gy + f.weapon.y * s).toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)}) rotate(${f.weapon.ang.toFixed(1)})`}>{WEAPON_ART[c.weapon]("#3b3128", "#7d6649")}</g>);
    el.push(<g key={c.id} transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)})`}><ManFigure b={b} kit={c.kit} wounds={f.wounds} t={t} dead={!f.alive} /></g>);
    for (const w of f.wounds) { const a = t - w.t; if (a < 0) continue; const q = woundLocal(f, w.part), wx = sx + c.dir * q[0] * s, wy = sy + q[1] * s;
      if (a < 0.35) fxN.push(<g key={"hp" + c.id + w.t} opacity={1 - a / 0.35}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={wx + c.dir * (6 + 30 * a) * (0.5 + hash(i + w.t))} cy={wy - 10 * a * hash(i * 3 + w.t)} r={(2 + 8 * a) * (0.6 + hash(i + 1))} fill="#8e8574" />)}</g>);
      if (labels && a < 2.2) { const k = f.wounds.indexOf(w); tags.push(<g key={"tg" + c.id + w.t} opacity={a < 1.8 ? 1 : (2.2 - a) / 0.4}><rect x={wx - 26} y={sy - 125 * s - 26 - 18 * k} width={52} height={16} rx={3} fill="#2a2620" opacity={0.75} /><text x={wx} y={sy - 125 * s - 14 - 18 * k} textAnchor="middle" fontFamily="DejaVu Sans, Arial" fontSize={11} fill="#f2ead8">{PART_ID[w.part]}</text></g>); }
    }
    // MG 42: muzzle nyata dari rig untuk tracer
    if (c.id === "G2" && b.butt) {
      const mz = reflect(b, add(b.butt, [Math.cos(b.wAng * Math.PI / 180) * 124, Math.sin(b.wAng * Math.PI / 180) * 124]));
      for (const e of shots().filter((e) => e.id === "G2" && e.tracer)) {
        const a = t - e.t, mx = f.x + c.dir * mz[0], my = -b.lift + mz[1], fl = Math.abs(mx - e.tx) / VEL.mg42, p = a / fl;
        if (a < 0 || p > 1.15) continue; const p0 = Math.max(0, p - 0.22), p1 = Math.min(1, p), ty = -e.ty;
        tracers.push(<line key={"tc" + e.i} x1={X(mx + (e.tx - mx) * p0)} y1={L(0) + (my + (ty - my) * p0) * px} x2={X(mx + (e.tx - mx) * p1)} y2={L(0) + (my + (ty - my) * p1) * px} stroke="#ffd98a" strokeWidth={2.4} strokeLinecap="round" opacity={0.92} />);
      }
    }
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
  const fr = (x: number, node: React.ReactNode, k: string, gy: number) => el.push(<At key={k} x={x} px={px} X={X} gy={gy}>{node}</At>);
  fr(HA, <HouseFront w={HA_W} seed={11} />, "haf", G0 - 6);
  fr(4250, <Wire w={300} seed={2} />, "wire", L(0) + 4);
  fr(4600, <Rubble w={130} h={70} seed={41} beam={false} />, "rG4", L(2) + 6);
  fr(4840, <Rubble w={170} h={78} seed={43} />, "rG1", L(1) + 6);
  fr(-500, <CraterLip w={270} h={58} seed={7} />, "lip", L(2) + 8);
  fr(40, <Cart seed={4} />, "cart", L(1) + 6);
  fr(900, <GardenWall w={280} h={100} seed={9} />, "gw", L(1) + 4);
  el.push(<g key="fx">{fxN}</g>, <g key="tr">{tracers}</g>);
  if (labels) el.push(<g key="tags">{tags}</g>);
  void front;
  el.push(<text key="t1" x={18} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={15} fontWeight={700} fill="#24211b">Lab v4 · rig MAN · serbuan ke tepi kota (jarak awal ±68 m)</text>);
  el.push(<text key="t2" x={18} y={49} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={11} fill="#38322a">padang terbuka → kawah/gerobak/tembok → Jerman di jendela & puing · suara ElevenLabs lisensi pending + peluru sintetis · LAB SAJA</text>);
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{el}</svg>);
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
  for (const c of CAST) if (c.weapon === "kar98k" || c.weapon === "mosin") for (const t of c.shots ?? []) { if (!fx(c.id, t).alive) continue; out.push(wpn(t, fx(c.id, t).x, c.weapon === "mosin" ? "rifle_mosin.mp3" : "rifle_kar98k.mp3", -4, { dur: 1.5 })); }
  return out;
}
const vo = (t: number, file: string, x: number, g: number) => { const p = place(t, x); return A(t, `comms/${file}`, "vo", g + p.att * 0.5, p.pan, { lp: p.lp }); };
export const SCENE = {
  _note: "Demo lab #2 serbuan tepi kota (assault2.tsx). Aset ElevenLabs = lisensi pending, LAB SAJA. Peluru melesat/retak/pantul = sintetis milik sendiri (lab/audio/bullets.py).",
  dur: DUR, fps: FPS,
  audio: [
    A(0.0, "boots_march.mp3", "env", -12, -0.3, { dur: 3.4, fo: 0.5 }), A(3.2, "boots_run_mud.mp3", "env", -9, -0.3, { ss: 0.2, dur: 5.0, fo: 0.6 }), A(10.6, "boots_run_mud.mp3", "env", -9, -0.1, { ss: 6.0, dur: 4.4, fo: 0.6 }),
    vo(2.2, "de_feuer_frei.mp3", 5300, -2), vo(3.6, "ru_lozhis.mp3", -1500, 0), vo(5.0, "ru_sanitara.mp3", -1800, -1), vo(9.95, "de_sanitaeter.mp3", 5100, -2),
    vo(10.1, "ru_vperyod.mp3", -560, 0), vo(10.95, "ru_ura.mp3", -500, -2), vo(13.4, "ru_sanitara.mp3", 300, -1), vo(16.9, "de_mg_vorne.mp3", 5400, -2),
    ...weaponAudio(),
  ],
  shots: [] as any[], impacts: [] as any[], listener: [] as any[],
};
SCENE.shots = shots().map((s) => ({ t: s.t, side: s.side, weapon: s.weapon, x: Math.round(s.x), tx: Math.round(s.tx), i: s.i }));
SCENE.impacts = impacts().map((m) => ({ t: +m.t.toFixed(3), x: Math.round(m.x), kind: m.kind }));
SCENE.listener = Array.from({ length: Math.round(DUR * 20) + 1 }, (_, k) => { const c = cam(k / 20); return [+(k / 20).toFixed(2), Math.round(c.cx), c.px]; });
(globalThis as any).AS = { frameSVG, SCENE, cast: CAST.map((c) => ({ id: c.id, name: c.name, hits: c.hits })) };
