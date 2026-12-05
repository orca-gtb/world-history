// lab/v4/infantry/man.ts — rig infanteri lab v4 "MAN": kinematika maju (sudut sendi) + simulasi kontak tanah + sistem luka.
// LAB SAJA. src/ww2/v2 TIDAK diubah (hanya math & data senjata diimpor).
// Kenapa rig baru: lari v2 dibentuk dari jalur pergelangan kaki + IK, hasilnya lutut/pinggul terlihat "dipaksa" (kritik Nanda 5 Des 2026).
// Di sini kaki digerakkan dari kurva sudut pinggul/lutut/pergelangan per fase langkah (bentuk kurva mengikuti pola umum
// biomekanika jalan & lari: pinggul fleksi ±25–40° saat kontak, lutut menekuk ±60° (jalan) / ±105° (lari) saat ayun),
// lalu posisi badan diturunkan dari titik kontak telapak dengan tanah -> tidak ada kaki "meluncur".
import { type V, add, sub, mul, lerp, clamp, ik2, frac, hash } from "../../../src/ww2/v2/math";
import { WD } from "../../../src/ww2/v2/rig2";

const R = Math.PI / 180;
export const LEN = { torso: 52, thigh: 44, shin: 43, upper: 30, fore: 27 };
/** arah segmen dari sudut absolut a (derajat dari arah BAWAH, + = ke depan/+x), koordinat layar (y ke bawah) */
export const dv = (a: number): V => [Math.sin(a * R), Math.cos(a * R)];
export const upv = (t: number): V => [Math.sin(t * R), -Math.cos(t * R)];
export const frv = (t: number): V => [Math.cos(t * R), Math.sin(t * R)];
/** rotasi SVG untuk gambar yang menghadap +x agar sejajar arah sudut a */
export const segRot = (a: number) => 90 - a;
const sm = (x: number) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));

export type Seg = "torso" | "thighN" | "thighF" | "shinN" | "shinF" | "head" | "upperN";
export type Arm = { m: "w" } | { m: "fk"; s: number; e: number } | { m: "at"; seg: Seg; k: number; o: number } | { m: "tf"; t: number; o: number } | { m: "mix"; a: Arm; b: Arm; k: number };
export type Hold = { t: number; o: number; wa: number };   // popor di bingkai badan (t sepanjang tulang punggung, o ke depan), wa = sudut senjata di layar
/** Pose: tor = condong badan dari tegak (+ ke depan); h* = fleksi pinggul RELATIF badan; k* = tekuk lutut; a* = plantarfleksi (+ ujung kaki turun).
 *  roll 0..1 = badan berguling (1 = sisi depan menghadap sisi lain sumbu badan; dipakai untuk "terlentang" setelah jatuh tengkurap). */
export type Pose = { tor: number; head: number; hN: number; kN: number; aN: number; hF: number; kF: number; aF: number; roll: number; air: number; armN: Arm; armF: Arm; hold: Hold | null; kick: number };

export const P0: Pose = { tor: 0, head: 0, hN: 0, kN: 4, aN: 0, hF: 0, kF: 4, aF: 0, roll: 0, air: 0, armN: { m: "fk", s: 8, e: 15 }, armF: { m: "fk", s: -6, e: 15 }, hold: null, kick: 0 };
export const mixArm = (a: Arm, b: Arm, k: number): Arm => (k <= 0 ? a : k >= 1 ? b : { m: "mix", a, b, k });
export function mixPose(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a; if (k >= 1) return b;
  const l = (x: number, y: number) => lerp(x, y, k);
  const hold = a.hold && b.hold ? { t: l(a.hold.t, b.hold.t), o: l(a.hold.o, b.hold.o), wa: l(a.hold.wa, b.hold.wa) } : (a.hold ?? b.hold);
  return { tor: l(a.tor, b.tor), head: l(a.head, b.head), hN: l(a.hN, b.hN), kN: l(a.kN, b.kN), aN: l(a.aN, b.aN), hF: l(a.hF, b.hF), kF: l(a.kF, b.kF), aF: l(a.aF, b.aF),
    roll: l(a.roll, b.roll), air: l(a.air, b.air), armN: mixArm(a.armN, b.armN, k), armF: mixArm(a.armF, b.armF, k), hold, kick: l(a.kick, b.kick) };
}

// ───────── kinematika maju ─────────
export type Foot = { A: V; fa: number; heel: V; ball: V; toe: V };
export type Body = {
  pose: Pose; tor: number; Pt: (t: number, o: number) => V; S: V; Sf: V; neck: V; head: V; headAng: number;
  thN: number; shN: number; thF: number; shF: number; kN: V; kF: V; fN: Foot; fF: Foot;
  eN: V; hN: V; eF: V; hF: V; butt: V | null; wAng: number; weapon: string;
  s: number; M: [number, number, number, number]; lift: number; contact: { id: number; x: number; y: number }[];
};
const footOf = (A: V, fa: number): Foot => { const f = dv(fa), n = dv(fa - 90); return { A, fa, heel: add(A, add(mul(n, 8), mul(f, -6.5))), ball: add(A, add(mul(n, 8), mul(f, 13))), toe: add(A, add(mul(n, 7), mul(f, 19.5))) }; };
const nrm = (a: number): V => [Math.cos(a * R), -Math.sin(a * R)];   // sisi "depan" sebuah segmen tungkai

export function solve(p: Pose, weapon: string, gaitLift?: number): Body {
  const tor = p.tor, u = upv(tor), f = frv(tor);
  const Pt = (t: number, o: number): V => add(mul(u, t), mul(f, o));
  const S = Pt(LEN.torso - 3, 0), Sf = add(S, [-2.2, -0.4]), neck = Pt(LEN.torso + 1, 1);
  const headAng = tor + p.head, head = add(neck, rotS([3.2, -12.2], headAng));
  const thN = p.hN - tor, shN = thN - p.kN, thF = p.hF - tor, shF = thF - p.kF;
  const kN = mul(dv(thN), LEN.thigh), kF = mul(dv(thF), LEN.thigh);
  const fN = footOf(add(kN, mul(dv(shN), LEN.shin)), shN + 90 - p.aN), fF = footOf(add(kF, mul(dv(shF), LEN.shin)), shF + 90 - p.aF);
  // senjata
  const wd = WD[weapon]; let butt: V | null = null, wAng = 0;
  if (p.hold) { butt = Pt(p.hold.t, p.hold.o - p.kick * 0.5); wAng = p.hold.wa - p.kick * 3.2; }
  const W = (q: V): V => add(butt as V, rotS(q, wAng));
  const segP = (seg: Seg, k: number, o: number): V => {
    if (seg === "torso") return Pt(k, o);
    if (seg === "head") return add(head, rotS([k, o], headAng));
    if (seg === "upperN") return add(lerpV(S, eNguess, k), [0, -o]);
    const th = seg.endsWith("N") ? thN : thF, sh = seg.endsWith("N") ? shN : shF, K = seg.endsWith("N") ? kN : kF, A = seg.endsWith("N") ? fN.A : fF.A;
    return seg.startsWith("thigh") ? add(lerpV([0, 0], K, k), mul(nrm(th), o)) : add(lerpV(K, A, k), mul(nrm(sh), o));
  };
  let eNguess: V = add(S, [0, 30]);
  const handOf = (a: Arm, near: boolean): V => {
    if (a.m === "mix") return lerpV(handOf(a.a, near), handOf(a.b, near), a.k);
    if (a.m === "tf") return Pt(a.t, a.o);
    if (a.m === "at") return segP(a.seg, a.k, a.o);
    if (a.m === "fk") { const sh = near ? S : Sf, ua = a.s - tor, el = add(sh, mul(dv(ua), LEN.upper)); return add(el, mul(dv(ua + a.e), LEN.fore)); }
    if (!butt) return add(near ? S : Sf, [4, 40]);
    if (near) return W(wd.rear);
    let fx = wd.fore[0]; for (; fx > wd.rear[0] + 4; fx -= 1.5) { const q = W([fx, wd.fore[1]]); if (Math.hypot(q[0] - Sf[0], q[1] - Sf[1]) <= (LEN.upper + LEN.fore) * 0.975) break; }
    return W([fx, wd.fore[1]]);
  };
  const a1 = ik2(S, handOf(p.armN, true), LEN.upper, LEN.fore, 1); eNguess = a1.mid;
  const a2 = ik2(Sf, handOf(p.armF, false), LEN.upper, LEN.fore, 1);
  // guling: refleksi terhadap sumbu badan, s = cos(pi*roll)
  const s = Math.cos(Math.PI * clamp(p.roll, 0, 1));
  const M: [number, number, number, number] = [u[0] * u[0] + s * f[0] * f[0], u[0] * u[1] + s * f[0] * f[1], u[0] * u[1] + s * f[0] * f[1], u[1] * u[1] + s * f[1] * f[1]];
  const tr = (q: V): V => [M[0] * q[0] + M[2] * q[1], M[1] * q[0] + M[3] * q[1]];
  // titik kontak (setelah refleksi) + jari-jari
  const pts: [V, number][] = [[fN.heel, 0], [fN.ball, 0], [fN.toe, 0], [fF.heel, 0], [fF.ball, 0], [fF.toe, 0], [kN, 6], [kF, 6], [[0, 0], 10], [Pt(0, -11), 2], [Pt(0, 11), 2],
    [Pt(26, -12.5), 1], [Pt(26, 13), 1], [Pt(48, -13), 2], [Pt(48, 14), 2], [S, 6], [head, 11], [a1.mid, 4.5], [a2.mid, 4.5], [a1.end, 3.5], [a2.end, 3.5]];
  let lift = -1e9; const ys = pts.map(([q, r]) => { const w = tr(q); const y = w[1] + r; if (y > lift) lift = y; return [w[0], y] as V; });
  if (gaitLift !== undefined) lift = Math.max(lift, gaitLift);
  const contact = ys.map((q, i) => ({ id: i, x: q[0], y: lift - q[1] })).filter((c) => c.y < 0.8);
  return { pose: p, tor, Pt, S, Sf, neck, head, headAng, thN, shN, thF, shF, kN, kF, fN, fF, eN: a1.mid, hN: a1.end, eF: a2.mid, hF: a2.end, butt, wAng, weapon, s, M, lift, contact };
}
export const rotS = (a: V, deg: number): V => { const c = Math.cos(deg * R), s = Math.sin(deg * R); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; };
const lerpV = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** titik lokal (pra-refleksi) -> lokal setelah refleksi guling */
export const reflect = (b: Body, q: V): V => [b.M[0] * q[0] + b.M[2] * q[1], b.M[1] * q[0] + b.M[3] * q[1]];

// ───────── gait: kurva sudut periodik (Hermite) ─────────
type KF = [number, number][];
function per(k: KF, u: number) {
  u = frac(u); const n = k.length; let i = n - 1; for (let j = 0; j < n; j++) if (k[j][0] <= u) i = j;
  const P = (j: number): [number, number] => { const q = ((j % n) + n) % n, w = Math.floor(j / n); return [k[q][0] + w, k[q][1]]; };
  const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), h = p2[0] - p1[0], s = (u - p1[0]) / h;
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h, m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p1[1] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1] + (s3 - s2) * m2;
}
export type Gait = { T: number; duty: number; th: KF; kn: KF; pf: KF; lean: number; leanA: number; air: number; hold: (wc: string) => Hold; armSway: number };
const HOLD_RUN = (wc: string): Hold => (wc === "smg" ? { t: 24, o: 6, wa: -14 } : wc === "mg" ? { t: 20, o: 4, wa: -22 } : { t: 18, o: 5, wa: -30 });
const HOLD_WALK = (wc: string): Hold => (wc === "smg" ? { t: 26, o: 7, wa: -8 } : wc === "mg" ? { t: 20, o: 4, wa: -18 } : { t: 22, o: 6, wa: -22 });
export const GAITS: Record<"walk" | "run" | "sprint", Gait> = {
  // jalan waspada (siaga), siklus 1,1 dtk
  walk: { T: 1.1, duty: 0.6, lean: 8, leanA: 1.2, air: 0, hold: HOLD_WALK, armSway: 1.5,
    th: [[0, 22], [0.1, 19], [0.3, 4], [0.5, -12], [0.6, -8], [0.72, 6], [0.86, 24]],
    kn: [[0, 5], [0.12, 17], [0.4, 5], [0.52, 16], [0.62, 38], [0.73, 60], [0.86, 26], [0.95, 6]],
    pf: [[0, 0], [0.08, 7], [0.3, -5], [0.45, -8], [0.55, 5], [0.62, 15], [0.72, 4], [0.86, -2]] },
  // lari tempur membungkuk (bawa senapan), siklus 0,74 dtk
  run: { T: 0.74, duty: 0.38, lean: 17, leanA: 2.2, air: 3.2, hold: HOLD_RUN, armSway: 2.6,
    th: [[0, 29], [0.1, 19], [0.25, 1], [0.37, -15], [0.47, -10], [0.58, 8], [0.72, 34], [0.84, 40], [0.93, 34]],
    kn: [[0, 20], [0.11, 38], [0.25, 26], [0.37, 14], [0.5, 62], [0.63, 100], [0.73, 104], [0.84, 66], [0.94, 30]],
    pf: [[0, -3], [0.11, -14], [0.25, -8], [0.37, 22], [0.5, 18], [0.66, 5], [0.82, -2]] },
  // sprint ke perlindungan
  sprint: { T: 0.66, duty: 0.34, lean: 20, leanA: 2.6, air: 4.5, hold: HOLD_RUN, armSway: 3.2,
    th: [[0, 32], [0.1, 20], [0.24, 0], [0.34, -19], [0.45, -12], [0.56, 12], [0.7, 40], [0.82, 46], [0.92, 38]],
    kn: [[0, 22], [0.1, 40], [0.24, 24], [0.34, 14], [0.48, 70], [0.6, 110], [0.7, 112], [0.82, 72], [0.93, 32]],
    pf: [[0, -3], [0.1, -14], [0.24, -6], [0.34, 26], [0.48, 20], [0.64, 6], [0.8, -2]] },
};
export function gaitPose(g: Gait, u: number, wc: string, tr: { lean?: number; stride?: number } = {}): Pose {
  const st = tr.stride ?? 1, tor = g.lean + (tr.lean ?? 0) + g.leanA * Math.cos(4 * Math.PI * (u - 0.12));
  const th = (q: number) => per(g.th, q) * st, h0 = g.hold(wc), sw = Math.sin(4 * Math.PI * (u - 0.1));
  return { tor, head: -tor * 0.6 + 2 * Math.sin(4 * Math.PI * u), hN: th(u) + tor, kN: per(g.kn, u), aN: per(g.pf, u), hF: th(u + 0.5) + tor, kF: per(g.kn, u + 0.5), aF: per(g.pf, u + 0.5),
    roll: 0, air: 0, armN: { m: "w" }, armF: { m: "w" }, hold: { t: h0.t + g.armSway * 0.4 * sw, o: h0.o + g.armSway * 0.5 * Math.sin(2 * Math.PI * u), wa: h0.wa + g.armSway * sw }, kick: 0 };
}
/** tinggi pinggul dari kaki tumpu; saat melayang (lari) = interpolasi antar-kontak + busur */
export function gaitLift(g: Gait, u: number, wc: string, weapon: string, tr = {}): number {
  u = frac(u); const legLift = (q: number, near: boolean) => { const b = solve(gaitPose(g, q, wc, tr), weapon); const F = near ? b.fN : b.fF; return Math.max(F.heel[1], F.ball[1], F.toe[1]); };
  if (u < g.duty) return legLift(u, true);
  if (u >= 0.5 && u < 0.5 + g.duty) return legLift(u, false);
  const a = u < 0.5 ? g.duty : 0.5 + g.duty, b = u < 0.5 ? 0.5 : 1.0, s = (u - a) / (b - a);
  const y0 = legLift(a - 1e-4, u < 0.5), y1 = legLift(b % 1, u >= 0.5);
  return lerp(y0, y1, ease(s)) + g.air * Math.sin(Math.PI * s);
}

// ───────── pose statis ─────────
export const wclass = (w: string) => WD[w].cls;
export function staticPose(kind: "stand" | "standAim" | "kneelAim" | "crouch" | "proneAim", wc: string, t: number, ph: number, wa = 0): Pose {
  const br = Math.sin(2 * Math.PI * (t / 3.6 + ph)), sway = 0.6 * Math.sin(2 * Math.PI * (t / 5.1 + ph * 1.7));
  const aim: Hold = { t: wc === "mg" ? 45 : 49, o: wc === "mg" ? 6 : 7, wa: wa + 0.5 * sway };
  if (kind === "standAim") return { ...P0, tor: 9 + 0.5 * br, head: -5, hN: -3, kN: 6, aN: -18, hF: 19, kF: 8, aF: 2, armN: { m: "w" }, armF: { m: "w" }, hold: aim };
  if (kind === "stand") return { ...P0, tor: 4 + 0.6 * br, head: -2, hN: 1, kN: 4, aN: -3, hF: 8, kF: 5, aF: 3, armN: { m: "w" }, armF: { m: "w" }, hold: HOLD_WALK(wc) };
  if (kind === "kneelAim") return { ...P0, tor: 10 + 0.5 * br, head: -5, hN: 6, kN: 104, aN: -46, hF: 90, kF: 86, aF: -6, armN: { m: "w" }, armF: { m: "w" }, hold: aim };
  if (kind === "crouch") return { ...P0, tor: 28 + 0.8 * br, head: -12, hN: 22, kN: 112, aN: -50, hF: 112, kF: 98, aF: -4, armN: { m: "w" }, armF: { m: "w" }, hold: { t: 18, o: 6, wa: -48 } };
  // tiarap membidik: badan bertumpu siku, kepala tegak ke sasaran
  return { ...P0, tor: 78 + 0.4 * br, head: -66, hN: -10, kN: 8, aN: -14, hF: 0, kF: 30, aF: -14, armN: { m: "w" }, armF: { m: "w" }, hold: { ...aim, wa: wa + 0.3 * sway } };
}
const shotKick = (t: number, shots: number[] | undefined) => { let r = 0; if (shots) for (const s of shots) { const d = t - s; if (d >= 0 && d < 0.35) r += Math.exp(-d / 0.055); } return Math.min(1.4, r); };

// ───────── luka ─────────
export type Part = "head" | "chest" | "belly" | "thigh" | "knee" | "shin" | "arm";
/** bobot keparahan per bagian. Kepala = mati seketika. Jumlah >= 1 -> mati seketika; >= 0,55 atau dada -> sekarat (makin banyak luka, makin cepat). */
export const SEV: Record<Part, number> = { head: 1.0, chest: 0.6, belly: 0.38, thigh: 0.3, knee: 0.24, shin: 0.17, arm: 0.12 };
export const WOUND_AT: Record<Part, { seg: Seg; k: number; o: number }> = {
  head: { seg: "head", k: 6, o: -3 }, chest: { seg: "torso", k: 38, o: 13 }, belly: { seg: "torso", k: 12, o: 12 },
  thigh: { seg: "thighN", k: 0.52, o: 7.5 }, knee: { seg: "thighN", k: 1.0, o: 6 }, shin: { seg: "shinN", k: 0.45, o: 5.5 }, arm: { seg: "upperN", k: 0.5, o: 0 },
};
export type Fam = "thigh" | "knee" | "shin" | "belly" | "arm" | "chestFwd" | "chestBack" | "deadFwd" | "deadBack" | "deadSlump";
const cl = (seg: Seg, k: number, o: number): Arm => ({ m: "at", seg, k, o });
// Pose akhir per keluarga luka (setelah jatuh). Angka disetel visual di lembar pose (out/inf/man_pose.png).
export const FAM: Record<Fam, Pose> = {
  // paha: terlentang meringkuk, kedua lutut ditarik ke dada, kedua tangan menekan paha
  thigh: { ...P0, roll: 1, tor: 82, head: 30, hN: 112, kN: 146, aN: 10, hF: 92, kF: 140, aF: 12, armN: cl("thighN", 0.6, 7), armF: cl("thighN", 0.32, 8) },
  // lutut: terlentang, kaki yang kena ditekuk tinggi, kaki lain lurus, kedua tangan memegang lutut, kepala terangkat
  knee: { ...P0, roll: 1, tor: 80, head: 22, hN: 100, kN: 128, aN: 14, hF: 8, kF: 14, aF: 20, armN: cl("thighN", 0.98, 6), armF: cl("shinN", 0.08, 7) },
  // betis: duduk bersandar, badan dan kaki "lurus", menunduk meraih betis
  shin: { ...P0, roll: 1, tor: 44, head: 26, hN: 62, kN: 34, aN: 18, hF: 50, kF: 8, aF: 22, armN: cl("shinN", 0.42, 6), armF: cl("shinN", 0.62, 7) },
  // perut: meringkuk tengkurap-miring, lutut di bawah badan, kedua tangan di perut
  belly: { ...P0, roll: 0, tor: 112, head: 26, hN: 108, kN: 94, aN: 40, hF: 100, kF: 98, aF: 40, armN: cl("torso", 12, 13), armF: cl("torso", 8, 14) },
  arm: { ...P0, roll: 0, tor: 108, head: 26, hN: 100, kN: 92, aN: 40, hF: 94, kF: 96, aF: 40, armN: cl("upperN", 0.5, 0), armF: cl("torso", 30, 14) },
  // dada (jatuh ke depan): tengkurap, satu tangan di bawah dada, tangan lain meraih ke depan lemah
  chestFwd: { ...P0, roll: 0, tor: 90, head: -18, hN: 4, kN: 16, aN: -12, hF: 18, kF: 40, aF: -12, armN: { m: "fk", s: 150, e: 40 }, armF: cl("torso", 36, 13) },
  // dada (dari berlutut): terhempas ke belakang, terlentang, tangan di dada
  chestBack: { ...P0, roll: 0, tor: -92, head: 6, hN: -6, kN: 26, aN: 10, hF: 12, kF: 62, aF: 10, armN: cl("torso", 38, 13), armF: { m: "fk", s: -150, e: 30 } },
  // mati seketika saat lari: tersungkur tengkurap, lengan tertinggal
  deadFwd: { ...P0, roll: 0, tor: 93, head: 12, hN: 2, kN: 10, aN: -14, hF: 16, kF: 34, aF: -14, armN: { m: "fk", s: 6, e: 10 }, armF: { m: "fk", s: 168, e: 28 } },
  deadBack: { ...P0, roll: 0, tor: -94, head: 14, hN: -8, kN: 14, aN: 10, hF: 4, kF: 40, aF: 10, armN: { m: "fk", s: -170, e: 20 }, armF: { m: "fk", s: -40, e: 30 } },
  // mati seketika saat berlutut: rebah ke depan di atas lutut
  deadSlump: { ...P0, roll: 0, tor: 104, head: 10, hN: 126, kN: 136, aN: -30, hF: 112, kF: 128, aF: -30, armN: { m: "fk", s: 20, e: 25 }, armF: { m: "fk", s: 150, e: 30 } },
};
const relax = (p: Pose): Pose => ({ ...p, head: p.head * 0.35 + (p.roll > 0.5 ? -10 : 8), hN: p.hN * 0.55, kN: p.kN * 0.55, hF: p.hF * 0.55, kF: p.kF * 0.6, armN: p.roll > 0.5 ? { m: "fk", s: 70, e: 25 } : { m: "fk", s: 12, e: 15 }, armF: p.roll > 0.5 ? { m: "fk", s: 40, e: 30 } : { m: "fk", s: 120, e: 35 } });
const writhe = (f: Fam, t: number, a: number): Partial<Pose> => {
  const S = (w: number, p: number) => Math.sin(w * t + p) + 0.45 * Math.sin(w * 2.3 * t + p * 1.7);
  if (f === "thigh") return { tor: 3 * a * S(0.9, 0), hN: 11 * a * S(1.4, 1), kN: 9 * a * S(1.4, 2), hF: 8 * a * S(1.1, 3), head: 8 * a * S(1.2, 0.5) };
  if (f === "knee") return { tor: 3 * a * S(0.8, 0), hN: 9 * a * S(1.2, 1), kN: 6 * a * S(1.3, 2), hF: 12 * a * S(0.7, 3), kF: 14 * a * S(0.9, 1), head: 7 * a * S(1.0, 2) };
  if (f === "shin") return { tor: 6 * a * S(0.9, 0), head: 6 * a * S(1.1, 1), kN: 10 * a * S(1.0, 2), hF: 5 * a * S(0.8, 2) };
  if (f === "belly" || f === "arm") return { tor: 4 * a * S(1.0, 0), hN: 7 * a * S(1.2, 1), hF: 6 * a * S(1.0, 2), head: 6 * a * S(1.3, 0) };
  if (f === "chestFwd") return { tor: -6 * a * Math.max(0, S(0.7, 0)), head: -16 * a * Math.max(0, S(0.7, 0.4)), hF: 8 * a * S(0.6, 2), kF: 10 * a * S(0.6, 2.5) };
  if (f === "chestBack") return { head: 10 * a * S(0.8, 0), hF: 10 * a * S(0.7, 1), kF: 12 * a * S(0.7, 1.4), tor: 3 * a * S(0.9, 2) };
  return {};
};
const addP = (p: Pose, d: Partial<Pose>): Pose => { const o: any = { ...p }; for (const k of Object.keys(d)) o[k] = (o[k] as number) + (d as any)[k]; return o; };

// ───────── naskah + simulasi ─────────
export type Clip = { t?: number; a: "walk" | "run" | "sprint" | "standAim" | "kneelAim" | "crouch" | "proneAim" | "stand"; toX?: number; wa?: number };
/** blast: kena ledakan (artileri/roket). power 0..1 (>0,8 tewas, 0,5–0,8 sekarat, <0,5 roboh terluka), from = x dunia titik ledak,
 *  drop = jatuh ke bawah lantai (cm) bila pijakan runtuh (mis. penembak lantai atas). Luka serpihan = noda kecil, tanpa gore. */
export type Blast = { power: number; from: number; drop?: number };
export type Hit = { t: number; part: Part; blast?: Blast };
export type Script = { id: string; weapon: string; dir: 1 | -1; x0: number; lane: number; phase?: number; stride?: number; lean?: number; clips: Clip[]; shots?: number[]; hits?: Hit[]; skin?: string;
  /** helm terpental saat kena kepala: true/false memaksa; kosong = acak deterministik dengan peluang HELMET_OFF_P */ helmetOff?: boolean };
/** peluang helm terlepas saat peluru kena kepala (keputusan desain lab, bukan statistik sejarah) */
export const HELMET_OFF_P = 0.4;
/** bobot bagian tubuh untuk luka acak: kepala sengaja kecil (permintaan Nanda 5 Des 2026: headshot jangan terlalu sering).
 *  Perkiraan luas sasaran yang terlihat + desain; bukan data medis. */
export const HIT_WEIGHTS: Record<Part, number> = { head: 0.06, chest: 0.22, belly: 0.18, thigh: 0.18, knee: 0.08, shin: 0.12, arm: 0.16 };
export function rollPart(seed: number): Part { let u = hash(seed * 7.13 + 0.5), acc = 0; for (const [k, w] of Object.entries(HIT_WEIGHTS)) { acc += w; if (u <= acc) return k as Part; } return "arm"; }
export type Frame = { t: number; x: number; body: Body; alive: boolean; life: number; wounds: { part: Part; t: number }[]; weapon: { x: number; y: number; ang: number; held: boolean }; helmet: { on: boolean; x: number; y: number; ang: number }; firing: boolean;
  /** terlempar ledakan: dy = geser vertikal (cm, negatif = naik), rot = putar badan di pinggul (derajat lokal) */ dy: number; rot: number; airborne: boolean };

type Snap = Pose;
export function simulate(sc: Script, dur: number, hz = 120): Frame[] {
  const dt = 1 / hz, wc = wclass(sc.weapon), tr = { lean: sc.lean ?? 0, stride: sc.stride ?? 1 };
  let x = 0, v = 0, phase = sc.phase ?? 0, ci = 0, prevPose: Pose | null = null, blendFrom: Pose | null = null, blendT0 = 0, blendDur = 0.35;
  let anchor: { id: number; w: number } | null = null, slideUntil = -1;
  const hits = (sc.hits ?? []).slice().sort((a, b) => a.t - b.t);
  let react: null | { t0: number; snap: Snap; moving: boolean; fam: Fam; keys: { dt: number; p: Pose }[]; dieT: number; tau: number; deadT: number; S: number } = null;
  const wounds: { part: Part; t: number }[] = [];
  let wpn = { x: 0, y: 0, ang: 0, held: true, vx: 0, vy: 0, va: 0, rest: false };
  let hel = { on: true, x: 0, y: 0, ang: 0, vx: 0, vy: 0, va: 0, rest: false };
  let air: null | { t0: number; vx: number; vy: number; T: number; spin: number; drop: number; landed: boolean } = null, dyNow = 0, rotNow = 0, ground = 0;
  const out: Frame[] = [];
  const clips = sc.clips;
  for (let n = 0; n <= Math.ceil(dur * hz); n++) {
    const t = n * dt;
    // pergantian klip
    if (!react) {
      const cur = clips[ci], nx = clips[ci + 1];
      if (nx) {
        const arrived = cur.toX !== undefined && x >= cur.toX;
        const go = nx.t !== undefined ? t >= nx.t && (cur.toX === undefined || arrived) : arrived;
        if (go) {
          blendFrom = prevPose; blendT0 = t; ci++;
          const g0 = ["walk", "run", "sprint"].includes(cur.a), g1 = ["walk", "run", "sprint"].includes(clips[ci].a);
          blendDur = g0 && !g1 ? 0.42 : !g0 && g1 ? 0.3 : 0.4;
          if (g0 && !g1) slideUntil = t + 0.3;
          if (!g0 && g1) phase = 0.9;   // mulai dari dorongan kaki
        }
      }
    }
    // pose klip
    const c = clips[ci], isG = ["walk", "run", "sprint"].includes(c.a);
    let pose: Pose, gl: number | undefined;
    if (isG) {
      const g = GAITS[c.a as "walk"];
      phase += dt / g.T;
      pose = gaitPose(g, phase, wc, tr); gl = gaitLift(g, phase, wc, sc.weapon, tr);
    } else {
      pose = staticPose(c.a as any, wc, t, sc.phase ?? 0, c.wa ?? 0);
      if (sc.shots) pose = { ...pose, kick: c.a.endsWith("Aim") ? shotKick(t, sc.shots) : 0 };
    }
    if (blendFrom && t - blendT0 < blendDur) { const k = ease((t - blendT0) / blendDur); pose = mixPose(blendFrom, pose, k); gl = gl !== undefined ? gl * k : undefined; }
    // luka
    let alive = true, life = 1;
    while (hits.length && t >= hits[0].t) {
      const h = hits.shift() as Hit;
      if (h.blast) {
        // ── terlempar ledakan ──
        const P = clamp(h.blast.power, 0, 1), wx = sc.x0 + sc.dir * x, away = Math.sign(wx - h.blast.from) || -sc.dir, loc = away * sc.dir;
        const sev: Part[] = P > 0.8 ? ["chest", "belly", "arm", "thigh"] : P >= 0.5 ? ["belly", "thigh", "arm"] : ["thigh", "arm"];
        sev.forEach((pt, i) => wounds.push({ part: pt, t: h.t + i * 0.02 }));
        if (react) continue;   // jenazah tidak dilempar ulang (cukup noda serpihan)
        const vy = 160 + 520 * P, vx = loc * (180 + 620 * P), drop = h.blast.drop ?? 0;
        const T = (vy + Math.sqrt(vy * vy + 4 * 490 * drop)) / 980;
        air = { t0: h.t, vx, vy, T, spin: P > 0.8 ? loc * 360 : 0, drop, landed: false }; ground = drop;
        const fam: Fam = P > 0.8 ? (loc > 0 ? "deadFwd" : "deadBack") : (loc > 0 ? "chestFwd" : "chestBack"), F = FAM[fam];
        const b = solve(pose, sc.weapon), snap: Pose = { ...pose, hold: null, armN: { m: "fk", s: 40, e: 30 }, armF: { m: "fk", s: -30, e: 30 } };
        const flail: Pose = { ...P0, tor: F.tor * 0.35 - loc * 15, head: -loc * 28, hN: 55, kN: 80, aN: 10, hF: -25, kF: 50, aF: 0, armN: { m: "fk", s: 160, e: 40 }, armF: { m: "fk", s: -130, e: 30 } };
        const tuck: Pose = { ...F, roll: 0, tor: F.tor * 0.8, head: F.head - loc * 10, hN: F.hN + 30, kN: F.kN + 40, hF: F.hF + 20, kF: F.kF + 30 };
        const keys = [{ dt: 0.05, p: snap }, { dt: 0.05 + T * 0.45, p: flail }, { dt: T * 0.95, p: tuck }, { dt: T + 0.35, p: F }];
        if (P < 0.5) keys.push({ dt: T + 1.3, p: { ...F, hN: F.hN + 25, kN: F.kN + 30 } });
        const S = wounds.reduce((s2, w) => s2 + SEV[w.part], 0);
        react = { t0: h.t, snap, moving: false, fam, keys, dieT: P > 0.8 ? 1e9 : P >= 0.5 ? h.t : 1e9, tau: P >= 0.5 && P <= 0.8 ? 2.6 : 0, deadT: P > 0.8 ? h.t : 1e9, S };
        if (wpn.held && b.butt) { const bw = reflect(b, b.butt); wpn = { x: sc.dir * (x + bw[0]), y: bw[1] - b.lift, ang: b.wAng, held: false, vx: sc.dir * vx * 1.3, vy: -vy * 1.1, va: 400 + 300 * hash(t), rest: false }; }
        if (hel.on && P > 0.55 && hash(h.t * 5.1 + sc.x0) < 0.7) { const hq = reflect(b, b.head); hel = { on: false, x: sc.dir * (x + hq[0]), y: hq[1] - b.lift - 6, ang: 0, vx: sc.dir * vx * 1.5, vy: -vy * 1.3, va: loc * 700, rest: false }; }
        continue;
      }
      wounds.push({ part: h.part, t: h.t });
      if (h.part === "head" && hel.on && (sc.helmetOff ?? hash(h.t * 3.7 + sc.x0 * 0.013) < HELMET_OFF_P)) {
        // helm terpental: dorongan peluru ke belakang (menjauhi penembak di depan) + naik + berputar
        const bh = solve(pose, sc.weapon), hq = reflect(bh, bh.head), k = hash(h.t + sc.x0);
        hel = { on: false, x: sc.dir * (x + hq[0]), y: hq[1] - bh.lift - 6, ang: 0, vx: sc.dir * (v * 0.6 - 110 - 110 * k), vy: -130 - 70 * k, va: -sc.dir * (500 + 400 * k), rest: false };
      }
      const S = wounds.reduce((s, w) => s + SEV[w.part], 0), instant = h.part === "head" || S >= 1, dying = !instant && (h.part === "chest" || S >= 0.55);
      if (!react) {
        const moving = Math.abs(v) > 90, b = solve(pose, sc.weapon), loc = (q: V): Arm => { const r = sub(q, [0, 0]); const u = upv(b.tor), f = frv(b.tor); return { m: "tf", t: r[0] * u[0] + r[1] * u[1], o: r[0] * f[0] + r[1] * f[1] }; };
        const snap: Pose = { ...pose, hold: null, armN: loc(b.hN), armF: loc(b.hF) };
        const prone = c.a === "proneAim";
        const fam: Fam = instant ? (moving || prone ? "deadFwd" : h.part === "head" ? "deadSlump" : "deadBack") : dying ? (moving || prone ? "chestFwd" : "chestBack") : (h.part === "head" ? "belly" : h.part === "chest" ? "chestBack" : h.part as Fam);
        const F = FAM[fam], keys: { dt: number; p: Pose }[] = [];
        if (moving && instant) {
          // mati seketika saat lari: langsung lemas, tidak menahan jatuh dengan tangan, tersungkur oleh momentum
          keys.push({ dt: 0.08, p: { ...snap, tor: snap.tor + 6, head: snap.head - 26, armN: { m: "fk", s: 30, e: 20 }, armF: { m: "fk", s: 10, e: 15 } } });
          keys.push({ dt: 0.36, p: { ...P0, tor: 52, head: 18, hN: 40, kN: 70, aN: -10, hF: 20, kF: 40, aF: 0, armN: { m: "fk", s: -10, e: 12 }, armF: { m: "fk", s: 20, e: 18 } } });
          keys.push({ dt: 0.6, p: { ...P0, tor: 94, head: 16, hN: 8, kN: 30, aN: -12, hF: 14, kF: 40, aF: -12, armN: { m: "fk", s: 0, e: 10 }, armF: { m: "fk", s: 40, e: 20 } } });
          keys.push({ dt: 0.95, p: F });
        } else if (moving) {
          const legHit = ["thigh", "knee", "shin"].includes(h.part);
          keys.push({ dt: 0.13, p: { ...snap, tor: snap.tor + (h.part === "head" ? 18 : 12), head: snap.head + (h.part === "head" ? -22 : 6), kN: snap.kN + (legHit ? 48 : 20), hN: snap.hN + (legHit ? -10 : 0), armN: { m: "fk", s: 60, e: 45 }, armF: { m: "fk", s: -25, e: 35 } } });
          keys.push({ dt: 0.42, p: { ...P0, tor: 58, head: -8, hN: 62, kN: legHit ? 96 : 62, aN: -10, hF: 40, kF: 44, aF: 0, armN: { m: "fk", s: 152, e: 24 }, armF: { m: "fk", s: 138, e: 30 } } });
          keys.push({ dt: 0.72, p: { ...P0, tor: 91, head: 6, hN: 10, kN: 28, aN: -12, hF: 22, kF: 40, aF: -12, armN: { m: "fk", s: 160, e: 74 }, armF: { m: "fk", s: 142, e: 92 } } });
          const toFam = F.roll > 0.5 ? 1.75 : 1.5;
          if (F.roll > 0.5) keys.push({ dt: 1.1, p: { ...keys[2].p, tor: 86, head: 10, kN: 50, kF: 60, armN: { m: "fk", s: 120, e: 80 } } });
          keys.push({ dt: instant ? 1.05 : toFam, p: F });
        } else if (prone) {
          keys.push({ dt: 0.1, p: { ...snap, tor: snap.tor + 4, head: snap.head + (h.part === "head" ? 40 : 15) } });
          if (F.roll > 0.5) keys.push({ dt: 0.6, p: { ...FAM.chestFwd, roll: 0, armN: { m: "fk", s: 120, e: 80 } } });
          keys.push({ dt: instant ? 0.45 : 1.3, p: F });
        } else {
          const back = fam === "chestBack" || fam === "deadBack";
          keys.push({ dt: 0.09, p: { ...snap, tor: snap.tor + (back ? -16 : 16), head: snap.head + (h.part === "head" ? -28 : back ? -14 : 14), armN: { m: "fk", s: back ? 50 : 30, e: 40 }, armF: { m: "fk", s: back ? -20 : 40, e: 40 } } });
          if (back) keys.push({ dt: 0.55, p: { ...F, tor: -50, hN: 70, kN: 90, hF: 80, kF: 90, head: -10 } });
          else if (fam === "deadSlump") keys.push({ dt: 0.4, p: { ...F, tor: 60, armN: { m: "fk", s: 40, e: 20 } } });
          else keys.push({ dt: 0.5, p: { ...F, roll: 0, tor: 50, head: 20, hN: 90, kN: 110, hF: 100, kF: 100 } });
          keys.push({ dt: instant ? 0.95 : 1.4, p: F });
        }
        react = { t0: h.t, snap, moving, fam, keys, dieT: dying ? h.t : instant ? h.t : 1e9, tau: 0, deadT: instant ? h.t : 1e9, S };
        if (dying) react.tau = lerp(3.2, 0.7, clamp((S - 0.55) / 0.45, 0, 1));
        if (moving) slideUntil = h.t + 0.85;
        // senjata terlepas
        if (wpn.held && b.butt) { const bw = reflect(b, b.butt); wpn = { x: sc.dir * (x + bw[0]), y: bw[1] - b.lift, ang: b.wAng, held: false, vx: sc.dir * (v * 0.8 + 60), vy: -50, va: 140 + 160 * hash(t), rest: false }; }
      } else {
        // luka tambahan: hentakan + percepat kematian
        react.S = S;
        if (instant) react.deadT = Math.min(react.deadT, h.t);
        else if (dying) { if (react.dieT > 1e8) react.dieT = h.t; react.tau = Math.min(react.tau || 9, lerp(3.2, 0.7, clamp((S - 0.55) / 0.45, 0, 1))); }
      }
    }
    if (react) {
      const r = t - react.t0; let p: Pose = react.snap, prev = 0;
      for (const k of react.keys) { if (r >= k.dt) { p = k.p; prev = k.dt; continue; } p = mixPose(p, k.p, ease((r - prev) / (k.dt - prev))); break; }
      const settled = r >= react.keys[react.keys.length - 1].dt;
      // hidup / sekarat / mati
      if (t >= react.deadT) life = 0;
      else if (t >= react.dieT) { life = Math.exp(-(t - react.dieT) / react.tau); if (life < 0.06) { react.deadT = t; life = 0; } }
      alive = life > 0;
      const fam = react.fam, deadFam = fam.startsWith("dead");
      const wr = deadFam ? 0 : clamp(life, 0, 1) * (react.dieT < 1e8 ? 0.8 : 1);
      // hentakan tiap luka
      let jerk = 0; for (const w of wounds) { const d = t - w.t; if (d >= 0 && d < 0.4) jerk += Math.exp(-d / 0.07); }
      p = addP(p, { tor: (p.roll > 0.5 ? -1 : 1) * 7 * jerk, head: -9 * jerk });
      if (settled || r > 0.9) {
        const ws = clamp((r - 0.9) / 0.8, 0, 1);
        p = addP(p, writhe(fam, t, wr * ws));
        // napas
        p = addP(p, { tor: 1.4 * wr * Math.sin(2 * Math.PI * t / (react.dieT < 1e8 ? 1.4 : 1.9)) });
      }
      // lepas pegangan saat mati (badan melemas)
      if (!deadFam && react.deadT < 1e8 && t >= react.deadT) { const k = ease((t - react.deadT) / 0.9); p = mixPose(p, relax(p), k); }
      else if (!deadFam && react.dieT < 1e8) { p = mixPose(p, relax(p), clamp(1 - life, 0, 1) * 0.55); }
      pose = p; gl = undefined;
    }
    const body = solve(pose, sc.weapon, gl);
    // posisi x: kunci titik kontak (tanpa kaki meluncur) atau momentum (meluncur/terhempas)
    const xPrev = x;
    if (air && !air.landed) {
      const r = t - air.t0; x += air.vx * dt; anchor = null;
      dyNow = -(air.vy * r - 490 * r * r); rotNow = air.spin * ease(clamp(r / air.T, 0, 1));
      if (r >= air.T) { air.landed = true; dyNow = air.drop; rotNow = 0; ground = air.drop; v = air.vx * 0.35; slideUntil = t + 0.4; }
    } else if (t < slideUntil) { x += v * dt; v *= Math.exp(-(react ? 3.2 : 7) * dt); anchor = null; }
    else if (body.contact.length) {
      const keep = anchor && body.contact.find((q) => q.id === anchor!.id);
      if (keep) x = anchor!.w - keep.x;
      else { const c0 = body.contact.reduce((a, b) => (b.y < a.y ? b : a)); anchor = { id: c0.id, w: x + c0.x }; }
    } else { x += v * dt; anchor = null; }
    if (t >= slideUntil) v = lerp(v, (x - xPrev) / dt, 0.25);
    prevPose = pose;
    // senjata jatuh
    if (!wpn.held && !wpn.rest) {
      // senapan jatuh: berputar ke posisi rebah (sudut 0), ujung laras tidak boleh menembus tanah
      wpn.vy += 980 * dt; wpn.x += wpn.vx * dt; wpn.y += wpn.vy * dt; wpn.vx *= Math.exp(-1.2 * dt);
      wpn.ang += (0 - wpn.ang) * (1 - Math.exp(-5 * dt));
      const low = ground - 4 - Math.max(0, Math.sin(wpn.ang * R) * 110);
      if (wpn.y >= low) { wpn.y = low; wpn.vy = 0; wpn.vx *= Math.exp(-14 * dt); wpn.ang += (0 - wpn.ang) * (1 - Math.exp(-9 * dt)); if (Math.abs(wpn.ang) < 0.5 && Math.abs(wpn.vx) < 3) { wpn.rest = true; wpn.ang = 0; wpn.y = ground - 4; } }
    }
    if (!hel.on && !hel.rest) {
      // helm jatuh: memantul kecil sekali, bergoyang, lalu diam (bisa terbalik)
      hel.vy += 980 * dt; hel.x += hel.vx * dt; hel.y += hel.vy * dt; hel.ang += hel.va * dt; hel.vx *= Math.exp(-0.8 * dt);
      if (hel.y >= ground - 7) { hel.y = ground - 7; if (hel.vy > 160) { hel.vy *= -0.3; hel.va *= 0.4; hel.vx *= 0.5; } else { hel.vy = 0; hel.vx *= Math.exp(-10 * dt); hel.va *= Math.exp(-8 * dt);
        const tgt = Math.round(hel.ang / 180) * 180; hel.ang += (tgt - hel.ang) * (1 - Math.exp(-6 * dt)); if (Math.abs(hel.vx) < 2 && Math.abs(tgt - hel.ang) < 1) { hel.ang = tgt; hel.rest = true; } } }
    }
    const fr = !react && pose.kick > 0.75;
    out.push({ t, x: sc.x0 + sc.dir * x, body, alive, life, wounds: wounds.slice(), weapon: { x: sc.x0 + (wpn.held ? 0 : wpn.x), y: wpn.y, ang: wpn.ang, held: wpn.held }, helmet: { on: hel.on, x: sc.x0 + hel.x, y: hel.y, ang: hel.ang }, firing: fr, dy: dyNow, rot: rotNow, airborne: !!air && !air.landed });
  }
  return out;
}
export const frameAt = (fr: Frame[], t: number, hz = 120) => fr[clamp(Math.round(t * hz), 0, fr.length - 1)];
