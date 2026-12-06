// lab/v4/aircraft/ju87rig.tsx — rig 2.5D multi-bagian Ju 87 D-5 (5 Des 2026). LAB SAJA.
// Menggantikan "kartu datar yang di-flip" (skala vertikal cos(roll)) dengan proyeksi 3D nyata per bagian.
//
// Sumbu badan (meter): x = dari hidung ke belakang, y = ke kanan (sayap kanan / starboard), z = naik dari sumbu badan.
// Pesawat terbang ke kanan layar, jadi kamera berada di sisi sayap kanan (+y), sedikit dari atas/bawah (elevasi el).
// Roll positif = sayap kanan turun (miring kanan). Rotasi roll terhadap sumbu x:
//   y' = y·cos r + z·sin r      z' = −y·sin r + z·cos r
// Elevasi kamera el (positif = kamera di atas): layar-atas v = z'·cos el − y'·sin el, kedalaman d = y'·cos el + z'·sin el (d > 0 = lebih dekat kamera).
// Konsekuensi geometris di tampak samping: roll 0° = profil samping (sayap hampir garis), roll 90° kanan = PUNGGUNG menghadap kamera,
// roll 180° = terbalik, perut biru RLM 65 di atas. (Untuk kamera dari belakang/atas, urutannya seperti brief: punggung -> samping -> perut.)
//
// Geometri sayap gull terbalik ("W"): perkiraan dari dimensi umum Ju 87 D (bentang 13,8 m, panjang 11,5 m; Wikipedia),
// pangkal turun (anhedral ±12°) sampai lutut di y ±2,5 m, lalu naik (dihedral ±8°) ke ujung. Angka chord/lutut = PERKIRAAN, belum dicek ke 3-view.
import React from "react";
import { toM, smooth, SCHEMES, type PlaneSpec } from "./plane";
import { Insignia } from "../artillery/gun";
import { SurfaceTexDefs, TEX_ON } from "../fx/texture";

type V3 = [number, number, number];
const D2R = Math.PI / 180, F = (n: number) => Math.round(n * 1000) / 1000;
const mixc = (a: string, b: string, k: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join(""); };

export type RigView = { roll: number; el: number; brakes: number; gear: number; t: number; rpm: number; uid: string; /** sudut serong (°), + = hidung ke arah kamera; 3/4 view memperlihatkan sayap gull 'W' */ yaw?: number };

/** proyektor untuk satu frame: titik badan -> [X layar lokal, Y layar lokal (ke bawah), kedalaman] */
function projector(roll: number, el: number, zAx: number, yaw = 0, xc = 5.75) {
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), ce = Math.cos(el * D2R), se = Math.sin(el * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  // roll (sumbu x badan) lalu yaw (sumbu tegak, pusat xc): u = x − xc ke arah ekor
  const rot = (p: V3): V3 => { const y1 = p[1] * cr + p[2] * sr, z1 = -p[1] * sr + p[2] * cr, u = p[0] - xc; return [xc + u * cy + y1 * sy, -u * sy + y1 * cy, z1]; };
  const P = (p: V3): [number, number, number] => { const [x, y, z] = rot(p); return [x, -(zAx + z * ce - y * se), y * ce + z * se]; };
  /** komponen normal yang menghadap kamera (>0 = sisi ini terlihat) & cahaya (matahari tinggi, sedikit dari arah kamera) */
  const face = (n: V3) => { const y1 = n[1] * cr + n[2] * sr, z = -n[1] * sr + n[2] * cr, y = -n[0] * sy + y1 * cy; return { cam: y * ce + z * se, sun: Math.max(0, (0.35 * y + 0.94 * z)) }; };
  return { P, face, rot, cr, sr };
}

/** convex hull 2D (monotone chain) untuk ekstrusi kanopi */
const hull = (ps: [number, number, number][]) => { const p = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr2 = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: typeof ps = [], up: typeof ps = []; for (const q of p) { while (lo.length >= 2 && cr2(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr2(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
const poly = (pts: [number, number, number][]) => pts.map((p) => `${F(p[0])},${F(p[1])}`).join(" ");
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nrm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function Ju87Rig({ sp, v }: { sp: PlaneSpec; v: RigView }) {
  const M = toM(sp), S = SCHEMES[sp.scheme], L = sp.len, id = (s: string) => `${v.uid}-rig-${s}`;
  // sumbu & jari-jari badan dari profil samping (bagian tengah badan, di luar kanopi & sirip)
  const mid = M.body.filter((p) => p[0] > 0.22 * L && p[0] < 0.55 * L), zHi = Math.max(...mid.map((p) => p[1])), zLo = Math.min(...mid.map((p) => p[1]));
  const zAx = (zHi + zLo) / 2, R = (zHi - zLo) / 2;
  const yw = v.yaw ?? 0, { P, face, cr, sr } = projector(v.roll, v.el, zAx, yw, L / 2), cyw = Math.cos(yw * D2R), XS = (x: number) => L / 2 + (x - L / 2) * cyw;
  const o: React.ReactNode[] = [], back: { d: number; n: React.ReactNode }[] = [], front: { d: number; n: React.ReactNode }[] = [];
  const put = (d: number, n: React.ReactNode) => (d < 0 ? back : front).push({ d, n });

  // ── sayap: 2 panel per sisi (pangkal anhedral, luar dihedral) ──
  const zr = -R * 0.62;                                   // pangkal sayap di badan bawah
  const st = (y: number, z: number, le: number, te: number) => ({ y, z, le, te });
  const half = [st(0.55, zr, 3.05, 5.75), st(2.55, zr - 0.52, 3.2, 5.6), st(6.9, zr - 0.52 + 0.62, 3.85, 5.15)];
  for (const sd of [1, -1]) {                             // +1 = sayap kanan (sisi kamera)
    for (let k = 0; k < 2; k++) {
      const a = half[k], b = half[k + 1], yA = sd * a.y, yB = sd * b.y;
      const q: V3[] = [[a.le, yA, a.z], [b.le, yB, b.z], [b.te, yB, b.z], [a.te, yA, a.z]];
      let n = nrm(cross(sub(q[1], q[0]), sub(q[3], q[0]))); if (n[2] < 0) n = [-n[0], -n[1], -n[2]];   // normal permukaan ATAS
      const f = face(n), upper = f.cam > 0, fn: V3 = upper ? n : [-n[0], -n[1], -n[2]], lit = face(fn).sun;
      const base = upper ? S.up : S.low, col = mixc(mixc(base, "#000000", 0.32 - 0.32 * lit), "#ffffff", upper ? 0.1 * lit : 0.05 * lit);
      const pp = q.map(P), dep = pp.reduce((m, p) => m + p[2], 0) / 4;
      const node = <g key={`w${sd}${k}`}>
        <polygon points={poly(pp)} fill={col} stroke={S.line} strokeWidth={0.02} strokeLinejoin="round" />
        {/* tepi depan menangkap cahaya (rim light) saat sisi atas menghadap matahari */}
        {upper && lit > 0.55 && <line x1={F(pp[0][0])} y1={F(pp[0][1])} x2={F(pp[1][0])} y2={F(pp[1][1])} stroke="#fff6dc" strokeWidth={0.05} opacity={F((lit - 0.55) * 1.6)} />}
        {/* garis aileron/flap */}
        <line x1={F(P([a.te - 0.55, yA, a.z])[0])} y1={F(P([a.te - 0.55, yA, a.z])[1])} x2={F(P([b.te - 0.5, yB, b.z])[0])} y2={F(P([b.te - 0.5, yB, b.z])[1])} stroke={S.line} strokeWidth={0.015} opacity={0.5} />
        {/* Balkenkreuz sayap (atas & bawah), digambar di bidang panel luar */}
        {k === 1 && (() => { const cx = 4.3, cy = (yA + yB) * 0.62, cz = a.z + (b.z - a.z) * 0.62, s = 0.42, w = 0.13;
          const bar = (dx: number, dy: number, ex: number, ey: number, c: string, kk: string) => <polygon key={kk} fill={c} points={poly([[cx - dx, cy - dy, cz], [cx + dx, cy - dy, cz], [cx + dx, cy + dy, cz], [cx - dx, cy + dy, cz]].map((p) => P([p[0] + ex, p[1] + ey, p[2] + (p[1] - cy) * (b.z - a.z) / (yB - yA)] as V3)))} />;
          return <g opacity={0.92}>{bar(s, w, 0, 0, "#f2f2ee", "c1")}{bar(w, s, 0, 0, "#f2f2ee", "c2")}{bar(s * 0.8, w * 0.55, 0, 0, "#141414", "c3")}{bar(w * 0.55, s * 0.8, 0, 0, "#141414", "c4")}</g>; })()}
        {/* rem tukik: bilah di bawah panel luar, berputar 90° keluar dari permukaan bawah saat dibuka */}
        {k === 1 && v.brakes > 0.02 && (() => { const y0 = yA + (yB - yA) * 0.15, y1 = yA + (yB - yA) * 0.9, z0 = a.z + (b.z - a.z) * 0.15, z1 = a.z + (b.z - a.z) * 0.9, x = 3.95, h = 0.38 * v.brakes;
          const pts: V3[] = [[x, y0, z0], [x, y1, z1], [x - 0.05, y1, z1 - h], [x - 0.05, y0, z0 - h]], bp = pts.map(P);
          return <g><polygon points={poly(bp)} fill="#2a2b26" stroke="#121210" strokeWidth={0.015} />
            {[0.33, 0.66].map((u) => <line key={u} x1={F(bp[0][0] + (bp[3][0] - bp[0][0]) * u)} y1={F(bp[0][1] + (bp[3][1] - bp[0][1]) * u)} x2={F(bp[1][0] + (bp[2][0] - bp[1][0]) * u)} y2={F(bp[1][1] + (bp[2][1] - bp[1][1]) * u)} stroke="#6d6f66" strokeWidth={0.02} />)}</g>; })()}
      </g>;
      put(dep, node);
    }
    // roda pendarat tetap + spat di lutut sayap
    const kn = half[1], gy = sd * kn.y, top: V3 = [4.15, gy, kn.z], bot: V3 = [4.0, gy, kn.z - 1.15], tp = P(top), bt = P(bot);
    const ax = bt[0] - tp[0], ay = bt[1] - tp[1], ang = Math.atan2(ay, ax) / D2R - 90, len = Math.hypot(ax, ay);
    put((tp[2] + bt[2]) / 2, <g key={`gear${sd}`} transform={`translate(${F(tp[0])},${F(tp[1])}) rotate(${F(ang)})`}>
      <path d={`M-0.17,0 L0.17,0 L0.26,${F(len * 0.62)} Q0.3,${F(len + 0.2)} 0,${F(len + 0.25)} Q-0.3,${F(len + 0.2)} -0.26,${F(len * 0.62)} Z`} fill={mixc(S.up, "#000000", 0.15 + 0.15 * (sd < 0 ? 1 : 0))} stroke={S.line} strokeWidth={0.02} />
      <ellipse cx={0} cy={F(len + 0.05)} rx={0.12} ry={0.22} fill="#1d1d1b" /></g>);
  }

  // ── stabilisator horizontal (dua sisi) ──
  for (const sd of [1, -1]) { const zs = R * 0.55, q: V3[] = [[L * 0.83, 0, zs], [L * 0.86, sd * 2.55, zs + 0.05], [L * 0.95, sd * 2.5, zs + 0.05], [L * 0.97, 0, zs]];
    const n: V3 = [0, 0, 1], f = face(n), upper = f.cam > 0, pp = q.map(P);
    put(pp.reduce((m, p) => m + p[2], 0) / 4, <polygon key={`st${sd}`} points={poly(pp)} fill={mixc(upper ? S.up : S.low, "#000000", 0.25 - 0.2 * face(upper ? n : [0, 0, -1]).sun)} stroke={S.line} strokeWidth={0.015} />); }

  // ── badan: silhuet profil (sirip dipisah), warna kamuflase per meridian yang terlihat ──
  const finZ = zAx + R * 0.9, isFin = (p: number[]) => p[0] > 0.76 * L && p[1] > finZ;
  const fus = M.body.map((p) => [XS(p[0]), isFin(p) ? finZ : p[1]] as [number, number]);
  const fin = M.body.filter(isFin), finD = fin.length > 2 ? [[fin[0][0], finZ] as [number, number], ...fin, [fin[fin.length - 1][0], finZ] as [number, number]] : [];
  // meridian: titik layar setinggi u (−1 bawah .. 1 atas) -> sudut dari punggung β = |acos(u)·sgn − roll|; kamuflase atas jika β < 105°
  const stops: React.ReactNode[] = []; const NS = 28;
  for (let i = 0; i <= NS; i++) { const u = 1 - (2 * i) / NS, a = Math.acos(Math.max(-1, Math.min(1, u))) / D2R;   // 0 = puncak layar
    let b = Math.abs(((a - v.roll) % 360 + 540) % 360 - 180); const camo = b < 105, light = 0.55 + 0.45 * Math.max(0, u * 0.9 + 0.1);
    const c = mixc(camo ? S.up : S.low, "#000000", 0.38 * (1 - light)); stops.push(<stop key={i} offset={F(i / NS)} stopColor={c} />); }
  const vR = R * 1.0;   // tinggi silhuet ~ tetap (penampang hampir bulat)
  o.push(<defs key="defs"><linearGradient id={id("fg")} gradientUnits="userSpaceOnUse" x1="0" y1={F(-(zAx + vR))} x2="0" y2={F(-(zAx - vR))}>{stops}</linearGradient>
    <clipPath id={id("fc")}><path d={smooth(fus)} /></clipPath>{TEX_ON && <SurfaceTexDefs id={id("tx")} />}</defs>);
  for (const b of back.sort((p, q) => p.d - q.d)) o.push(<g key={"b" + o.length}>{b.n}</g>);
  // sirip tegak: titik di atas sumbu -> z·cos(roll) (+ elevasi), sehingga miring/memendek & pindah ke bawah saat terbalik
  if (finD.length) { const pts = hull([...finD.map((p) => P([p[0], 0.12, p[1] - zAx])), ...finD.map((p) => P([p[0], -0.12, p[1] - zAx]))]);
    const f = face([0, 1, 0]); o.push(<polygon key="fin" points={poly(pts)} fill={mixc(Math.abs(cr) > 0.25 ? S.up : S.low, "#000000", 0.15 + 0.2 * (1 - Math.abs(f.cam)))} stroke={S.line} strokeWidth={0.02} />); }
  o.push(<path key="fus" d={smooth(fus)} fill={`url(#${id("fg")})`} stroke={S.line} strokeWidth={0.02} />);
  // bercak kamuflase splinter di sisi atas yang terlihat (pindah bersama roll)
  o.push(<g key="spl" clipPath={`url(#${id("fc")})`} opacity={0.55}>{Array.from({ length: 7 }, (_, i) => { const x = XS(1.6 + i * 1.25), ph = (i * 47) % 90 - 45, b = ph + 0;
      const u = Math.cos((b + v.roll) * D2R); if (Math.sin((b + v.roll) * D2R) < 0.15) return null;   // hanya meridian yang menghadap kamera
      const yv = -(zAx + u * R * 0.85); return <polygon key={i} points={`${F(x)},${F(yv - 0.18)} ${F(x + 0.9)},${F(yv - 0.05)} ${F(x + 0.7)},${F(yv + 0.2)} ${F(x - 0.15)},${F(yv + 0.1)}`} fill={S.up2 ?? S.up} />; })}</g>);
  // tekstur cuaca + cat terkelupas (sama dengan rig samping lama) + bayangan silinder
  o.push(<g key="tx" clipPath={`url(#${id("fc")})`}>
    {TEX_ON && <><rect x={-1} y={F(-(zAx + R * 2))} width={L + 2} height={F(R * 4)} filter={`url(#${id("tx")}-weather)`} opacity={0.38} />
      <rect x={-1} y={F(-(zAx + R * 2))} width={L + 2} height={F(R * 4)} filter={`url(#${id("tx")}-chip)`} opacity={0.25} /></>}
    <rect x={-1} y={F(-(zAx + R))} width={L + 2} height={F(R * 0.35)} fill="#ffffff" opacity={0.1} />
    <rect x={-1} y={F(-(zAx - R * 0.55))} width={L + 2} height={F(R * 0.6)} fill="#000000" opacity={0.14} /></g>);
  // garis panel
  o.push(<g key="pl" clipPath={`url(#${id("fc")})`}>{Array.from({ length: 7 }, (_, i) => <line key={i} x1={F(XS(L * (0.14 + i * 0.12)))} y1={F(-(zAx + R * 2))} x2={F(XS(L * (0.14 + i * 0.12)) + 0.05)} y2={F(-(zAx - R * 2))} stroke={S.line} strokeWidth={0.015} opacity={0.15} />)}</g>);
  // Balkenkreuz badan: di sisi yang menghadap kamera, memendek vertikal |cos roll|
  { const vis = Math.abs(cr), hy = -Math.sign(cr || 1) * sr * R * 0.7, mk = M.mark.fus;
    if (vis > 0.08) o.push(<g key="mk" transform={`translate(${F(XS(mk[0]))},${F(-(zAx + hy))}) scale(${F(cyw)},${F(vis)})`}><Insignia side="de" cx={0} cy={0} r={M.mark.r} /></g>); }
  // kanopi & bagian atas/bawah garis tengah: z relatif sumbu × cos(roll) (dengan elevasi)
  const cen = (p: [number, number]) => P([p[0], 0, p[1] - zAx]);
  M.canopy?.forEach((c, i) => { const pts = hull([...c.map((p) => P([p[0], 0.4, p[1] - zAx])), ...c.map((p) => P([p[0], -0.4, p[1] - zAx]))]), up = cr * Math.cos(v.el * D2R);
    o.push(<g key={"cn" + i}><polygon points={poly(pts)} fill={mixc("#9fb3b8", "#3c4a50", up < 0 ? 0.4 : 0)} stroke="#2b2f2c" strokeWidth={0.035} />
      <polygon points={poly(pts)} fill="#ffffff" opacity={F(0.12 + 0.2 * Math.max(0, up))} /></g>); });
  M.extra?.forEach((e, i) => { const pts = e.pts.map(cen), col = e.tone === "dark" ? "#1e1f1c" : e.tone === "metal" ? "#8d8f88" : e.tone === "glass" ? "#9fb3b8" : e.tone === "under" ? S.low : S.up;
    o.push(<polygon key={"ex" + i} points={poly(pts)} fill={col} opacity={e.tone === "dark" ? 0.85 : 1} />); });
  // baling-baling: cakram kabur + spinner (cakram di bidang y-z: tampak samping = elips tipis)
  { const e = M.engines[0], px = XS(e.prop.x), pr = e.prop.r, ell = Math.min(pr, Math.hypot(Math.sin(v.el * D2R), Math.sin(yw * D2R)) * pr + 0.12);
    o.push(<g key="prop"><ellipse cx={F(px)} cy={F(-(e.prop.y))} rx={F(ell)} ry={F(pr)} fill="#2a2a26" opacity={0.18} />
      {/* motion blur bilah: rana 180° @30 fps (1/60 dtk) = sapuan ±97° pada 1.500 rpm mesin (reduksi 0,645) -> 3 bilah x 8 sampel sudut */}
      {[0, 1, 2].flatMap((j) => { const w = v.rpm / 60 * 2 * Math.PI * 0.645, sweep = Math.min(2.2, w / 60), NS = 8;
        return Array.from({ length: NS }, (_, q) => { const a = v.t * w - sweep * q / (NS - 1) + j * 2.094, zz = Math.cos(a) * pr;
          return <line key={j + "_" + q} x1={F(px)} y1={F(-e.prop.y)} x2={F(px + Math.sin(a) * ell)} y2={F(-(e.prop.y + zz))} stroke="#1f1f1c" strokeWidth={0.1} opacity={F(0.5 * (1 - q / NS) / NS * 2.2)} strokeLinecap="round" />; }); })}
      {e.spinner && <path d={smooth(e.spinner.map((q) => [XS(q[0]), q[1]] as [number, number]))} fill="#2d3029" />}</g>); }
  for (const f of front.sort((p, q) => p.d - q.d)) o.push(<g key={"f" + o.length}>{f.n}</g>);
  return <g>{o}</g>;
}

/** transform SVG untuk benda di garis tengah bawah/atas (bom, garpu): z relatif sumbu × cos(roll) */
export const centerlineTransform = (sp: PlaneSpec, roll: number, yaw = 0) => {
  const M = toM(sp), L = sp.len, mid = M.body.filter((p) => p[0] > 0.22 * L && p[0] < 0.55 * L), zAx = (Math.max(...mid.map((p) => p[1])) + Math.min(...mid.map((p) => p[1]))) / 2, c = Math.cos(roll * D2R), cy = Math.cos(yaw * D2R);
  return `translate(${F(L / 2 * (1 - cy))},${F(-zAx * (1 - c))}) scale(${F(cy)},${F(c)})`;
};
