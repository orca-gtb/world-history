// lab/v4/infantry/assault.tsx — demo lab v4: regu Soviet menembus posisi infanteri Jerman (rig MAN). LAB SAJA, bukan produksi.
// Alur: jalan waspada -> MG 42 menembak -> lari ke kawah peluru -> balas tembak -> maju lagi ke batang kayu -> korban & luka per bagian.
// Satu sumber waktu untuk gambar dan suara (SCENE.audio -> assault_scene.json -> lab/audio/demo_arty.py).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { simulate, frameAt, reflect, type Script, type Frame, type Part, WOUND_AT } from "./man";
import { ManFigure, KIT, SKIN_TONES, type Kit } from "./man_draw";
import { WEAPON_ART } from "../../../src/ww2/v2/weapons2";
import { type V, add, hash, mixHex } from "../../../src/ww2/v2/math";
import { Smoke } from "../artillery/gun";

const burst = (t0: number, d: number, rate = 20) => Array.from({ length: Math.max(1, Math.round(d * rate)) }, (_, i) => +(t0 + i / rate + 0.006 * Math.sin(i * 7.1)).toFixed(3));
const MG = [...burst(3.0, 1.4), ...burst(8.7, 0.6), ...burst(11.2, 1.1), ...burst(12.6, 0.45), ...burst(15.0, 0.35)];
const PPSH_S1 = [...burst(6.6, 0.6, 15), ...burst(9.3, 0.5, 15), ...burst(15.6, 0.6, 15), ...burst(17.75, 0.35, 15)];
const PPSH_S6 = burst(9.9, 0.4, 15);
type Cast = Script & { kit: Kit; name: string };
// x0 dalam cm dunia. Kawah peluru: bibir 1720–1980. Batang kayu: 2760–2980. Karung pasir Jerman: 3700–3880.
const SU: Cast[] = [
  { id: "S1", name: "S1 avtomatchik", weapon: "ppsh", dir: 1, x0: 600, lane: 1, phase: 0.0, kit: KIT.su(SKIN_TONES[0]), shots: PPSH_S1,
    clips: [{ a: "walk" }, { t: 3.15, a: "run", toX: 1060 }, { a: "kneelAim" }, { t: 10.55, a: "sprint", toX: 2110 }, { a: "kneelAim" }], hits: [] },
  { id: "S2", name: "S2 strelok", weapon: "mosin", dir: 1, x0: 430, lane: 0, phase: 0.31, stride: 1.03, kit: KIT.su(SKIN_TONES[3]), shots: [7.0, 9.4],
    clips: [{ a: "walk" }, { t: 3.3, a: "run", toX: 1180 }, { a: "proneAim" }, { t: 10.85, a: "run", toX: 2300 }, { a: "kneelAim" }], hits: [{ t: 11.62, part: "head" }] },
  { id: "S3", name: "S3 strelok", weapon: "mosin", dir: 1, x0: 300, lane: 2, phase: 0.62, stride: 0.97, lean: 2, kit: KIT.su(SKIN_TONES[2]), shots: [7.6],
    clips: [{ a: "walk" }, { t: 3.35, a: "run", toX: 1340 }, { a: "kneelAim", wa: -1 }], hits: [{ t: 9.02, part: "chest" }] },
  { id: "S4", name: "S4 shinel", weapon: "mosin", dir: 1, x0: 170, lane: 1, phase: 0.17, kit: KIT.su(SKIN_TONES[4], true), shots: [8.0],
    clips: [{ a: "walk" }, { t: 3.4, a: "run", toX: 1420 }, { a: "proneAim" }, { t: 11.0, a: "run", toX: 2500 }, { a: "kneelAim" }], hits: [{ t: 12.05, part: "knee" }] },
  { id: "S5", name: "S5 strelok", weapon: "mosin", dir: 1, x0: 50, lane: 2, phase: 0.45, stride: 1.02, kit: KIT.su(SKIN_TONES[5]),
    clips: [{ a: "walk" }, { t: 3.3, a: "run", toX: 1600 }, { a: "kneelAim" }], hits: [{ t: 4.32, part: "thigh" }, { t: 15.22, part: "belly" }] },
  { id: "S6", name: "S6 avtomatchik", weapon: "ppsh", dir: 1, x0: -80, lane: 0, phase: 0.8, lean: 2, kit: KIT.su(SKIN_TONES[1]), shots: PPSH_S6,
    clips: [{ a: "walk" }, { t: 3.45, a: "sprint", toX: 1600 }, { a: "kneelAim" }, { t: 11.2, a: "run", toX: 2700 }, { a: "kneelAim" }], hits: [{ t: 12.95, part: "shin" }, { t: 17.1, part: "chest" }] },
];
const DE: Cast[] = [
  { id: "G1", name: "G1 Schütze", weapon: "kar98k", dir: -1, x0: 3960, lane: 0, phase: 0.2, kit: KIT.de(SKIN_TONES[2]), shots: [3.6, 5.8],
    clips: [{ a: "kneelAim", wa: 1.5 }], hits: [{ t: 7.66, part: "chest" }] },
  { id: "G2", name: "G2 MG-Schütze", weapon: "mg42", dir: -1, x0: 4060, lane: 1, phase: 0.5, kit: KIT.de(SKIN_TONES[0]), shots: MG,
    clips: [{ a: "kneelAim", wa: 2 }], hits: [{ t: 15.92, part: "belly" }, { t: 16.2, part: "chest" }] },
  { id: "G3", name: "G3 Schütze", weapon: "kar98k", dir: -1, x0: 4170, lane: 2, phase: 0.8, kit: KIT.de(SKIN_TONES[4]), shots: [4.5, 7.4, 10.2, 12.7, 17.05],
    clips: [{ a: "kneelAim", wa: 1 }], hits: [{ t: 18.02, part: "head" }] },
];
const DUR = 20.5, FPS = 30;
const CAST = [...SU, ...DE];
let SIM: Map<string, Frame[]> | null = null;
const sims = () => { if (!SIM) { SIM = new Map(); for (const c of CAST) SIM.set(c.id, simulate(c, DUR)); } return SIM; };

// kamera: potongan gambar (cut) + ikut regu, digerakkan halus (rata-rata 0,6 dtk)
type Shot = { t0: number; px: number; follow?: string[]; lead?: number; cx?: number };
const SHOTS: Shot[] = [
  { t0: 0, px: 0.6, follow: ["S1", "S2", "S3", "S4", "S5", "S6"], lead: 420 },
  { t0: 5.9, px: 0.4, cx: 2930 },
  { t0: 9.7, px: 0.6, follow: ["S1"], lead: 300 },
  { t0: 14.6, px: 0.4, cx: 3020 },
];
function cam(t: number) {
  const sh = SHOTS.filter((s) => s.t0 <= t).pop() as Shot;
  if (sh.cx !== undefined) return { px: sh.px, cx: sh.cx };
  const ctr = (tt: number) => { const xs = sh.follow!.map((id) => frameAt(sims().get(id)!, Math.max(tt, sh.t0)).x); return xs.reduce((a, b) => a + b, 0) / xs.length + (sh.lead ?? 0); };
  let s = 0; const n = 12; for (let i = 0; i < n; i++) s += ctr(t - (0.6 * i) / n); return { px: sh.px, cx: s / n };
}

// ───────── gambar adegan ─────────
const W = 1280, H = 720, G0 = 590, HZ = 400;
const laneY = (l: number) => l * 14, laneS = (l: number) => 0.96 + l * 0.045;
const woundLocal = (f: Frame, part: Part): V => { const b = f.body, at = WOUND_AT[part];
  const q: V = at.seg === "torso" ? b.Pt(at.k, at.o) : at.seg === "head" ? b.head : at.seg.startsWith("thigh") ? [b.kN[0] * at.k, b.kN[1] * at.k] : at.seg === "upperN" ? b.S : [b.kN[0] + (b.fN.A[0] - b.kN[0]) * at.k, b.kN[1] + (b.fN.A[1] - b.kN[1]) * at.k];
  return reflect(b, q); };
const PART_ID: Record<Part, string> = { head: "kepala", chest: "dada", belly: "perut", thigh: "paha", knee: "lutut", shin: "betis", arm: "lengan" };

export function frameSVG(t: number, labels = true) {
  const S = sims(), { px, cx } = cam(t), X = (wx: number) => W / 2 + (wx - cx) * px;
  const el: React.ReactNode[] = [];
  // latar: langit mendung, garis pohon jauh (paralaks), bukit
  el.push(<defs key="d"><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9a597" /><stop offset="1" stopColor="#d3ccb8" /></linearGradient>
    <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a6d50" /><stop offset="1" stopColor="#5c5139" /></linearGradient><linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d8468" /><stop offset="1" stopColor="#7a6d50" /></linearGradient></defs>);
  el.push(<rect key="sky" width={W} height={H} fill="url(#sky)" />);
  const ridge = (par: number, base: number, amp: number, col: string, k: string, seed: number) => {
    let d = `M-10,${H}`; for (let sx = -10; sx <= W + 20; sx += 16) { const wx = (sx - W / 2) / (px * par) + cx * 1; const y = base - amp * (0.5 + 0.3 * Math.sin(wx * 0.0011 + seed) + 0.2 * Math.sin(wx * 0.0043 + seed * 2) + 0.12 * Math.sin(wx * 0.017 + seed)); d += ` L${sx},${y.toFixed(1)}`; }
    return <path key={k} d={d + ` L${W + 20},${H} Z`} fill={col} />; };
  el.push(ridge(6, HZ - 10, 60, "#94907f", "r1", 1.3));
  el.push(ridge(3, HZ + 20, 40, "#837f69", "r2", 4.1));
  el.push(<rect key="fg" x={0} y={HZ + 14} width={W} height={G0 - HZ} fill="url(#far)" />);
  // tiang/pohon patah di kejauhan
  for (let i = 0; i < 9; i++) { const wx = -2000 + i * 1700 + 500 * hash(i), sx = W / 2 + (wx - cx) * px / 3; if (sx < -20 || sx > W + 20) continue; const h = 50 + 40 * hash(i + 9);
    el.push(<path key={"tr" + i} d={`M${sx},${HZ + 30} L${sx + 1.5},${HZ + 30 - h} L${sx + 4},${HZ + 30 - h * 0.7} L${sx + 3},${HZ + 30}`} fill="#6a6655" />); }
  el.push(<rect key="g" x={0} y={G0 - 40} width={W} height={H - G0 + 40} fill="url(#gnd)" />);
  // tekstur tanah (paralaks 1)
  for (let i = 0; i < 160; i++) { const wx = -1500 + i * 45 + 30 * hash(i * 3.1), sx = X(wx); if (sx < -20 || sx > W + 20) continue; const y = G0 - 30 + (hash(i) * 110);
    el.push(<path key={"tx" + i} d={`M${sx.toFixed(1)},${y.toFixed(1)} l${(4 + 6 * hash(i + 2)) * px * 2},-${(2 + 5 * hash(i + 5)) * px * 2} l${3 * px * 2},${4 * px * 2}`} stroke="#4d4331" strokeWidth={1.2} fill="none" opacity={0.55} />); }
  // tiang kawat berduri
  for (const wx of [3260, 3420, 3580]) el.push(<g key={"bw" + wx}><path d={`M${X(wx)},${G0 + 2} L${X(wx) + 2},${G0 - 95 * px}`} stroke="#3e3426" strokeWidth={3 * px * 2} /></g>);
  el.push(<path key="bwl" d={`M${X(3260)},${G0 - 60 * px} Q${X(3340)},${G0 - 40 * px} ${X(3420)},${G0 - 70 * px} T${X(3580)},${G0 - 55 * px}`} stroke="#3b342b" strokeWidth={1} fill="none" />);
  // prajurit, urut jalur (jauh dulu); senjata jatuh
  const ord = CAST.slice().sort((a, b) => a.lane - b.lane);
  const tracers: React.ReactNode[] = [], fx: React.ReactNode[] = [], tags: React.ReactNode[] = [];
  for (const c of ord) {
    const f = frameAt(S.get(c.id)!, t), s = px * laneS(c.lane), gy = G0 + laneY(c.lane), b = f.body;
    const sx = X(f.x), sy = gy - b.lift * s;
    if (sx < -200 || sx > W + 200) continue;
    const lying = Math.abs(Math.sin(b.tor * Math.PI / 180));
    el.push(<ellipse key={"sh" + c.id} cx={X(f.x + c.dir * (lying * 40))} cy={gy + 1} rx={(26 + 60 * lying) * s} ry={3.2 * s * 2} fill="#000" opacity={0.16} />);
    if (!f.weapon.held) el.push(<g key={"wd" + c.id} transform={`translate(${X(f.weapon.x).toFixed(1)},${(gy + f.weapon.y * s).toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)}) rotate(${f.weapon.ang.toFixed(1)})`}>{WEAPON_ART[c.weapon]("#3b3128", "#7d6649")}</g>);
    el.push(<g key={c.id} transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${(c.dir * s).toFixed(3)},${s.toFixed(3)})`}><ManFigure b={b} kit={c.kit} wounds={f.wounds} t={t} dead={!f.alive} /></g>);
    // puff kain/debu saat terkena + label (untuk review)
    for (const w of f.wounds) { const a = t - w.t; if (a < 0) continue; const q = woundLocal(f, w.part), wx = sx + c.dir * q[0] * s, wy = sy + q[1] * s;
      if (a < 0.35) fx.push(<g key={"hp" + c.id + w.t} opacity={1 - a / 0.35}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={wx + c.dir * (6 + 30 * a) * (0.5 + hash(i + w.t)) } cy={wy - 10 * a * hash(i * 3 + w.t)} r={(2 + 8 * a) * (0.6 + hash(i + 1))} fill="#8e8574" />)}</g>);
      if (labels && a < 2.2) tags.push(<g key={"tg" + c.id + w.t} opacity={a < 1.8 ? 1 : (2.2 - a) / 0.4}><rect x={wx - 26} y={sy - 125 * s - 26 - 18 * f.wounds.indexOf(w)} width={52} height={16} rx={3} fill="#2a2620" opacity={0.75} /><text x={wx} y={sy - 125 * s - 14 - 18 * f.wounds.indexOf(w)} textAnchor="middle" fontFamily="DejaVu Sans, Arial" fontSize={11} fill="#f2ead8">{PART_ID[w.part]}</text></g>);
    }
    // tracer MG 42 (tiap peluru ke-3) dan debu di sekitar regu Soviet
    if (c.id === "G2" && b.butt) {
      const mz = reflect(b, add(b.butt, [Math.cos(b.wAng * Math.PI / 180) * 124, Math.sin(b.wAng * Math.PI / 180) * 124])), mx = f.x + c.dir * mz[0], my = -b.lift + mz[1];
      (c.shots ?? []).forEach((st, i) => {
        const a = t - st; if (a < 0 || a > 0.12) return;
        const tg = 400 + 1500 * hash(i * 1.7) + (st > 10 ? 900 : 0) + (st > 14 ? 500 : 0), ty = -40 - 110 * hash(i * 2.3), fl = (mx - tg) / 76000, p = a / fl;
        if (i % 3 === 0 && p < 1.15) { const p0 = Math.max(0, p - 0.25), p1 = Math.min(1, p); tracers.push(<line key={"tc" + i} x1={X(mx + (tg - mx) * p0)} y1={G0 + (my + (ty - my) * p0) * px} x2={X(mx + (tg - mx) * p1)} y2={G0 + (my + (ty - my) * p1) * px} stroke="#ffd98a" strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />); }
        const ai = a - fl; if (ai > 0 && ai < 0.11 && hash(i * 5.3) < 0.55) { const gx = X(tg + 300 * (hash(i * 9.1) - 0.5)); fx.push(<g key={"dk" + i} opacity={1 - ai / 0.11}>{[0, 1, 2].map((k) => <circle key={k} cx={gx + (k - 1) * 4} cy={G0 + 6 * hash(i + k) - (8 + 40 * ai) * (0.6 + hash(k + i))} r={2.5 + 30 * ai * hash(k * 2 + i)} fill="#6e6148" />)}</g>); }
      });
    }
    // tembakan Soviet: debu di karung pasir
    if (c.dir === 1 && c.shots) c.shots.forEach((st, i) => { const a = t - st - 0.05; if (a < 0 || a > 0.12 || hash(i * 3.7 + c.x0) > 0.6) return; const gx = X(3720 + 150 * hash(i * 1.3 + c.x0)), gy = G0 - (20 + 50 * hash(i * 4.1)) * px;
      fx.push(<g key={"sd" + c.id + i} opacity={1 - a / 0.12}><circle cx={gx} cy={gy} r={2 + 40 * a} fill="#8f8068" /><circle cx={gx + 3} cy={gy - 4} r={1.5 + 25 * a} fill="#a29274" /></g>); });
  }
  // perlindungan digambar DI DEPAN prajurit: bibir kawah, batang kayu, karung pasir
  const mound = (x0: number, x1: number, h: number, col: string, k: string) => { let d = `M${X(x0)},${G0 + 34}`; for (let i = 0; i <= 14; i++) { const u = i / 14, wx = x0 + (x1 - x0) * u, y = G0 + 30 - (h + 6 * Math.sin(i * 2.7 + x0)) * px * Math.pow(Math.sin(Math.PI * u), 0.6) - 30 * Math.sin(Math.PI * u) * 0; d += ` L${X(wx).toFixed(1)},${y.toFixed(1)}`; } return <path key={k} d={d + " Z"} fill={col} />; };
  el.push(mound(1700, 2010, 52, "#6b5c40", "m1"), mound(1760, 1980, 30, "#5d4f37", "m1b"));
  el.push(<g key="log"><path d={`M${X(2740)},${G0 + 26} L${X(2760)},${G0 - 42 * px} Q${X(2870)},${G0 - 58 * px} ${X(2990)},${G0 - 40 * px} L${X(3000)},${G0 + 26} Z`} fill="#4e4130" />
    <ellipse cx={X(2995)} cy={G0 - 12 * px} rx={10 * px * 2} ry={26 * px} fill="#6a5a42" /><path d={`M${X(2790)},${G0 - 28 * px} L${X(2960)},${G0 - 30 * px}`} stroke="#3c3226" strokeWidth={2} />{mound(2700, 2800, 26, "#62553b", "lg2")}</g>);
  const bags: React.ReactNode[] = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const bx = 3700 + r * 15 + i * 30, by = 12 + r * 24;
    bags.push(<ellipse key={"b" + r + i} cx={X(bx)} cy={G0 + 20 - by * px * 1.2} rx={17 * px * 1.25} ry={11 * px * 1.25} fill={(i + r) % 2 ? "#8b7d5f" : "#7d7054"} stroke="#5c5240" strokeWidth={1.1} />); }
  el.push(<g key="bags">{bags}</g>);
  // asap tipis melayang
  el.push(<g key="fx">{fx}</g>, <g key="tr">{tracers}</g>);
  if (labels) el.push(<g key="tags">{tags}</g>);
  // debu dari peluru yang mengenai tanah (paralaks 1) memakai Smoke kecil saat tembakan Jerman
  el.push(<g key="sm" transform={`translate(0,${G0})`}><Smoke x={X(3780)} y={-50 * px} since={t - 3.0} size={26} drift={-8} seed={3} color="#9b9484" /></g>);
  // teks kepala
  el.push(<text key="t1" x={18} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={15} fontWeight={700} fill="#2a2620">Lab v4 · rig MAN · regu Soviet menembus posisi Jerman (±32 m)</text>);
  el.push(<text key="t2" x={18} y={49} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={11} fill="#3c362b">jalan → lari → berlindung → balas tembak · reaksi luka per bagian · suara ElevenLabs lisensi pending · LAB SAJA</text>);
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{el}</svg>);
}

// ───────── suara (satu sumber waktu) ─────────
const A = (t: number, file: string, bus: string, gain_db: number, pan: number, extra: any = {}) => ({ t, file: `lab/audio/el2/${file}`, bus, gain_db, pan, ...extra });
const mgAud = [[3.0, 1.4], [8.7, 0.6], [11.2, 1.1], [12.6, 0.45], [15.0, 0.35]].map(([t, d]) => A(t, "mg42.mp3", "weapon", -4, 0.55, { ss: 0.85, dur: d + 0.25, fo: 0.12 }));
const ppAud = [[6.6, 0.6], [9.3, 0.5], [15.6, 0.6], [17.75, 0.35]].map(([t, d]) => A(t, "ppsh.mp3", "weapon", -4, -0.35, { ss: 0.1, dur: d + 0.2, fo: 0.08 }));
export const SCENE = {
  _note: "Demo lab infanteri rig MAN (assault.tsx). Semua aset ElevenLabs = lisensi pending, LAB SAJA.", dur: DUR, fps: FPS,
  audio: [
    A(0.0, "boots_march.mp3", "env", -12, -0.4, { dur: 3.4, fo: 0.5 }), A(3.2, "boots_run_mud.mp3", "env", -9, -0.4, { ss: 0.2, dur: 3.0, fo: 0.6 }), A(10.6, "boots_run_mud.mp3", "env", -9, -0.2, { ss: 6.0, dur: 3.8, fo: 0.6 }),
    A(2.45, "comms/de_feuer_frei.mp3", "vo", -2, 0.55), ...mgAud, A(3.55, "comms/ru_lozhis.mp3", "vo", 0, -0.4),
    A(3.6, "rifle_kar98k.mp3", "weapon", -6, 0.6, { dur: 1.5 }), A(4.5, "rifle_kar98k.mp3", "weapon", -6, 0.75, { dur: 1.5 }), A(5.8, "rifle_kar98k.mp3", "weapon", -6, 0.6, { dur: 1.5 }),
    A(5.0, "comms/ru_sanitara.mp3", "vo", -1, -0.5), ...ppAud, A(9.9, "ppsh.mp3", "weapon", -5, -0.5, { ss: 0.1, dur: 0.55, fo: 0.08 }),
    A(7.0, "rifle_mosin.mp3", "weapon", -5, -0.45, { dur: 1.5 }), A(7.4, "rifle_kar98k.mp3", "weapon", -6, 0.75, { dur: 1.5 }), A(7.6, "rifle_mosin.mp3", "weapon", -5, -0.3, { dur: 1.5 }),
    A(8.0, "rifle_mosin.mp3", "weapon", -6, -0.4, { dur: 1.5 }), A(8.1, "comms/de_sanitaeter.mp3", "vo", -2, 0.6), A(9.4, "rifle_mosin.mp3", "weapon", -6, -0.45, { dur: 1.5 }),
    A(10.2, "rifle_kar98k.mp3", "weapon", -6, 0.75, { dur: 1.5 }), A(10.1, "comms/ru_vperyod.mp3", "vo", 0, -0.3), A(10.95, "comms/ru_ura.mp3", "vo", -2, -0.2),
    A(12.7, "rifle_kar98k.mp3", "weapon", -6, 0.75, { dur: 1.5 }), A(17.05, "rifle_kar98k.mp3", "weapon", -6, 0.7, { dur: 1.5 }),
    A(13.9, "comms/ru_sanitara.mp3", "vo", -1, -0.3), A(18.6, "comms/de_mg_vorne.mp3", "vo", -3, 0.6),
  ],
};
(globalThis as any).AS = { frameSVG, SCENE, cast: CAST.map((c) => ({ id: c.id, name: c.name, hits: c.hits })) };
void mixHex;
