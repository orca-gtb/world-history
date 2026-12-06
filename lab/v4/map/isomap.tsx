// lab/v4/map/isomap.tsx — peta strategis isometrik 45° untuk long-form Bagration (order Nanda 6 Des 2026). LAB SAJA.
// Spesifikasi: longform/bagration/visual-blueprint.md §1. Proyeksi ground-plane = affine (SVG matrix) sehingga tekstur ikut miring.
//   kerangka lokal km berpusat 54°N 29°E; kamera yaw ψ=45°, pitch θ=45°; menara Fester Platz & panah 2.5D digambar di ruang layar.
// KEJUJURAN: garis depan & posisi panah = SKEMATIS (status K), dari tanggal/kota bersumber (V) tapi geometri garis dari pemahaman umum,
//   belum dicocokkan dengan peta operasional (lihat PROGRESS Q1). Label "Schematic" selalu tampil di layar.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TextureDefs, TextureOverlay } from "../fx/texture";
import { hash } from "../../../src/ww2/v2/math";

export const W = 1280, H = 720, FPS = 30;
const D2R = Math.PI / 180, PSI = 45 * D2R, TH = 45 * D2R;
const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);              // ease-out (entrance)
const prog = (t: number, a: number, b: number) => cl((t - a) / (b - a));
type LL = [number, number];   // [lat, lon]
type XY = [number, number];   // km
const km = ([la, lo]: LL): XY => [(lo - 29) * 65.43, (la - 54) * 111.0];

// ---------------- geografi (V: posisi kota/sungai, digambar sederhana) ----------------
const CITY: Record<string, LL> = {
  Vitebsk: [55.19, 30.20], Polotsk: [55.49, 28.78], Orsha: [54.51, 30.42], Mogilev: [53.90, 30.33], Bobruisk: [53.14, 29.22],
  Rogachev: [53.09, 30.05], Zhlobin: [52.89, 30.03], Borisov: [54.23, 28.50], Minsk: [53.90, 27.56], Vilnius: [54.69, 25.28],
  Smolensk: [54.78, 32.05], Baranovichi: [53.13, 26.01], Pinsk: [52.11, 26.10],
};
const FORT = ["Vitebsk", "Orsha", "Mogilev", "Bobruisk", "Minsk"];
const RIVERS: { n: string; w: number; p: LL[] }[] = [
  { n: "Dnieper", w: 2.4, p: [[55.75, 33.6], [55.1, 33.2], [54.78, 32.05], [54.62, 31.1], [54.51, 30.42], [54.21, 30.29], [53.90, 30.33], [53.52, 30.24], [53.09, 30.05], [52.89, 30.03], [52.36, 30.39], [51.94, 30.80], [51.5, 30.6], [50.9, 30.55], [50.45, 30.52], [49.6, 31.6]] },
  { n: "Berezina", w: 2.0, p: [[54.85, 28.2], [54.55, 28.35], [54.23, 28.50], [53.84, 28.99], [53.50, 29.05], [53.14, 29.22], [52.80, 29.42], [52.63, 29.73], [52.22, 30.30]] },
  { n: "W. Dvina", w: 2.4, p: [[56.3, 32.6], [55.85, 31.6], [55.50, 30.75], [55.19, 30.20], [55.05, 29.45], [55.30, 29.05], [55.49, 28.78], [55.65, 27.9], [55.88, 26.53], [56.1, 25.6], [56.6, 24.9], [57.0, 24.1]] },
  { n: "Pripyat", w: 2.0, p: [[51.6, 23.6], [51.9, 24.3], [52.0, 25.2], [52.11, 26.10], [52.1, 27.3], [52.05, 28.4], [52.05, 29.25], [51.75, 29.9], [51.4, 30.5], [51.15, 30.55]] },
  { n: "Svislach", w: 1.2, p: [[54.1, 27.3], [53.90, 27.56], [53.7, 28.1], [53.55, 28.7], [53.45, 29.05]] },
  { n: "Drut", w: 1.1, p: [[54.4, 29.8], [54.0, 29.75], [53.6, 29.95], [53.12, 30.03]] },
  { n: "Ptich", w: 1.1, p: [[53.7, 27.3], [53.2, 27.9], [52.75, 28.6], [52.3, 29.0], [52.1, 29.3]] },
];
const HIGHWAY: LL[] = [[54.78, 32.05], [54.51, 30.42], [54.41, 29.70], [54.23, 28.50], [53.90, 27.56], [53.6, 26.4]];
const MARSH: LL[] = [[52.75, 25.2], [52.85, 26.8], [52.95, 28.0], [52.85, 29.2], [52.55, 29.9], [52.0, 30.2], [51.65, 29.4], [51.6, 27.4], [51.7, 25.6], [52.2, 24.9]];
const EXT = { la0: 46.5, la1: 61.5, lo0: 16, lo1: 42 };   // daratan meluas sampai keluar frame (tidak ada "papan mengambang")

// ---------------- garis depan (SKEMATIS, status K) ----------------
const F0: LL[] = [[55.65, 29.0], [55.55, 29.6], [55.45, 30.15], [55.35, 30.6], [55.1, 30.85], [54.8, 30.95], [54.55, 31.05], [54.25, 31.0], [53.95, 30.95], [53.65, 30.75],
  [53.35, 30.35], [53.2, 29.95], [53.05, 29.93], [52.95, 30.2], [52.8, 29.95], [52.65, 29.6], [52.45, 29.2], [52.25, 28.6], [52.1, 27.9]];
const F4: LL[] = [[55.65, 28.7], [55.35, 29.05], [55.0, 29.3], [54.7, 29.45], [54.45, 29.55], [54.2, 29.7], [53.95, 29.8], [53.7, 29.65], [53.45, 29.25], [53.25, 28.85], [53.0, 28.55], [52.7, 28.35], [52.35, 28.1], [52.1, 27.75]];
const F8: LL[] = [[55.65, 27.9], [55.25, 27.6], [54.85, 27.3], [54.5, 27.0], [54.15, 26.9], [53.8, 26.85], [53.45, 26.6], [53.1, 26.3], [52.7, 26.0], [52.3, 25.8], [52.05, 25.6]];
function resample(P: LL[], n = 64): XY[] {
  const q = P.map(km), d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const o: XY[] = []; for (let j = 0; j < n; j++) {
    const s = d[d.length - 1] * j / (n - 1); let i = 1; while (i < d.length - 1 && d[i] < s) i++;
    const k = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); o.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k]);
  } return o;
}
const R0 = resample(F0), R4 = resample(F4), R8 = resample(F8);
const mix = (A: XY[], B: XY[], k: number): XY[] => A.map((a, i) => [a[0] + (B[i][0] - a[0]) * k, a[1] + (B[i][1] - a[1]) * k]);

// ---------------- timeline (detik video) ----------------
export const SCENE = { dur: 44, fps: FPS };
const DATES: [number, string, string][] = [
  [0, "22 JUNE 1944", "The Belarusian balcony"], [4, "23 JUNE 1944", "Main assaults: north and centre"], [8.5, "24 JUNE 1944", "Assault towards Bobruisk"],
  [11.5, "25 JUNE 1944", "Vitebsk encircled"], [16, "27 JUNE 1944", "Orsha falls · Bobruisk encircled"], [19, "28 JUNE 1944", "Mogilev falls"],
  [21, "29 JUNE 1944", "Bobruisk falls"], [25.5, "1 JULY 1944", "Borisov, on the Berezina"], [28, "3 JULY 1944", "Minsk retaken · pocket east of the city"],
  [34.5, "4 JULY 1944", "A gap hundreds of kilometres wide"], [39.5, "8 JULY 1944", "Resistance in the Minsk pocket ends"],
];
const CAM: { t: number; c: LL; k: number }[] = [
  { t: 0, c: [53.9, 28.9], k: 1.05 }, { t: 3.5, c: [54.0, 29.7], k: 1.3 }, { t: 10.5, c: [54.1, 29.8], k: 1.3 },
  { t: 12.2, c: [55.15, 30.05], k: 3.0 }, { t: 14.2, c: [55.15, 30.05], k: 3.0 }, { t: 16.2, c: [53.9, 29.6], k: 1.45 },
  { t: 20.2, c: [53.8, 29.5], k: 1.45 }, { t: 22.0, c: [53.15, 29.15], k: 2.8 }, { t: 24.8, c: [53.15, 29.15], k: 2.8 },
  { t: 26.8, c: [53.9, 28.4], k: 1.5 }, { t: 29.5, c: [53.9, 28.1], k: 1.6 }, { t: 31.2, c: [53.88, 28.0], k: 2.6 },
  { t: 34.0, c: [53.88, 28.0], k: 2.6 }, { t: 37.0, c: [53.9, 27.9], k: 0.95 }, { t: 44, c: [53.9, 27.9], k: 0.95 },
];
function camAt(t: number) {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[i + 1], k = sm((t - a.t) / (b.t - a.t || 1));
  // zoom interpolasi log supaya laju skala terasa rata
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * k, a.c[1] + (b.c[1] - a.c[1]) * k] as LL, k: Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * k) };
}
const FRONT_AT = (t: number) => t < 16 ? R0 : t < 21 ? mix(R0, R4, sm(prog(t, 16, 21))) : t < 25.5 ? R4 : mix(R4, R8, sm(prog(t, 25.5, 30.5)));

// panah Soviet: kubik Bézier (lat/lon), t0..t1 tumbuh (ease-out)
const ARROWS: { p: LL[]; t0: number; t1: number; w: number; op?: number }[] = [
  { p: [[55.55, 30.45], [55.45, 29.95], [55.25, 29.7], [55.11, 29.76]], t0: 5.5, t1: 11.6, w: 1 },    // 43rd Army, utara Vitebsk
  { p: [[55.0, 30.85], [54.92, 30.25], [55.0, 29.85], [55.09, 29.8]], t0: 5.5, t1: 11.6, w: 1 },       // 39th Army, selatan Vitebsk
  { p: [[54.56, 31.0], [54.48, 30.0], [54.33, 29.2], [54.25, 28.56]], t0: 6.0, t1: 26.0, w: 1.25 },     // sumbu jalan raya → Borisov
  { p: [[53.95, 31.0], [53.88, 30.55], [53.95, 30.05], [53.95, 29.62]], t0: 7.0, t1: 19.2, w: 0.9 },    // 2nd Belorussian → Mogilev
  { p: [[53.15, 29.98], [53.27, 29.62], [53.3, 29.3], [53.2, 29.06]], t0: 9.5, t1: 17.2, w: 1 },        // dari Rogachev
  { p: [[52.72, 29.6], [52.83, 29.1], [52.98, 28.92], [53.13, 28.98]], t0: 9.5, t1: 17.2, w: 1 },       // 65th Army dari rawa
  { p: [[54.25, 28.56], [54.2, 28.1], [54.05, 27.8], [53.94, 27.64]], t0: 27.0, t1: 31.2, w: 1.1 },     // ke Minsk dari timur laut
  { p: [[53.15, 29.0], [53.4, 28.3], [53.7, 27.85], [53.86, 27.62]], t0: 27.0, t1: 31.2, w: 1.1 },      // ke Minsk dari tenggara
  { p: [[53.92, 27.45], [54.2, 26.6], [54.5, 25.9], [54.66, 25.45]], t0: 35.5, t1: 40, w: 0.8, op: 0.55 },   // → Vilnius
  { p: [[53.82, 27.4], [53.6, 26.9], [53.3, 26.4], [53.16, 26.1]], t0: 35.5, t1: 40, w: 0.8, op: 0.55 },     // → Baranovichi
];
const RINGS: { c: LL; r: number; t0: number; t1: number; fade?: [number, number] }[] = [
  { c: CITY.Vitebsk, r: 22, t0: 11.6, t1: 12.6, fade: [17, 19] },
  { c: CITY.Bobruisk, r: 24, t0: 17.2, t1: 18.2, fade: [22, 24] },
];
const POCKET = { c: [53.86, 28.35] as LL, rx: 46, ry: 27, t0: 31.2, t1: 32.8, fade: [39.5, 41.5] as [number, number] };
const FALL: Record<string, number> = { Vitebsk: 16.8, Orsha: 16.4, Mogilev: 19.3, Bobruisk: 21.4, Minsk: 31.3 };
const SALVO = [4.6, 5.1, 5.5, 6.0, 6.4, 6.9, 7.3, 8.9, 9.3, 9.8];

function bez(p: LL[], u: number): XY {
  const q = p.map(km), v = 1 - u;
  return [0, 1].map((i) => v * v * v * q[0][i] + 3 * v * v * u * q[1][i] + 3 * v * u * u * q[2][i] + u * u * u * q[3][i]) as XY;
}
const n1 = (x: number, s: number) => Math.sin(x * 1.0 + s) * 0.5 + Math.sin(x * 2.3 + s * 1.7) * 0.3 + Math.sin(x * 4.1 + s * 2.9) * 0.2;

export function frameSVG(t: number) {
  const cam = camAt(t), k = cam.k;
  const a = k * Math.cos(PSI), b = -k * Math.sin(TH) * Math.sin(PSI), c = -k * Math.sin(PSI), d = -k * Math.sin(TH) * Math.cos(PSI);
  const cc = km(cam.c), cu = a * cc[0] + c * cc[1], cv = b * cc[0] + d * cc[1];
  // guncangan gempuran: trauma meluruh, offset = T² · 6 px · noise
  let T = 0; for (const s of SALVO) if (t >= s) T = Math.max(T, Math.exp(-3.2 * (t - s)) * (s > 8.5 ? 0.75 : 1));
  const shx = T * T * 6 * n1(t * 18, 3.1), shy = T * T * 6 * n1(t * 18, 7.7), shr = T * T * 0.4 * n1(t * 15, 5.3);
  const e = W / 2 - cu, f = H / 2 - cv + 30;
  const S = (p: XY): XY => [a * p[0] + c * p[1] + e, b * p[0] + d * p[1] + f];
  const SL = (ll: LL) => S(km(ll));
  const M = `matrix(${F(a)} ${F(b)} ${F(c)} ${F(d)} ${F(e)} ${F(f)})`;
  const pts = (P: XY[]) => P.map((p) => `${F(p[0])},${F(p[1])}`).join(" ");
  const sp = 1.3 / Math.sqrt(k);   // stroke di ruang km agar tebal tampil ±konstan
  const ext = [km([EXT.la0, EXT.lo0]), km([EXT.la1, EXT.lo1])];
  const front = FRONT_AT(t);

  // ---- ground plane (dalam koordinat km, ditransformasi matrix) ----
  const ground = <g transform={M}>
    <rect x={ext[0][0]} y={ext[0][1]} width={ext[1][0] - ext[0][0]} height={ext[1][1] - ext[0][1]} fill="#d8ccad" />
    <rect x={ext[0][0]} y={ext[0][1]} width={ext[1][0] - ext[0][0]} height={ext[1][1] - ext[0][1]} filter="url(#im-forest)" opacity={0.55} />
    <polygon points={pts(MARSH.map(km))} fill="url(#im-marsh)" opacity={0.75} />
    {/* wilayah Soviet (timur garis depan) diberi tint merah tipis */}
    <polygon points={pts([...front, [front[front.length - 1][0], ext[0][1]], [ext[1][0], ext[0][1]], [ext[1][0], ext[1][1]], [front[0][0], ext[1][1]]])} fill="#8e1b16" opacity={0.09} />
    {RIVERS.map((r) => <polyline key={r.n} points={pts(r.p.map(km))} fill="none" stroke="#5f8297" strokeWidth={r.w * sp} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />)}
    <polyline points={pts(HIGHWAY.map(km))} fill="none" stroke="#c9a24a" strokeWidth={(1.4 + 2.2 * sm(prog(t, 16.4, 17.6))) * sp} strokeDasharray={`${6 * sp} ${3 * sp}`} opacity={0.55 + 0.4 * sm(prog(t, 16.4, 17.6))} />
    {RINGS.map((r, i) => { const p = eo(prog(t, r.t0, r.t1)), fo = r.fade ? 1 - 0.6 * sm(prog(t, r.fade[0], r.fade[1])) : 1; if (p <= 0) return null;
      const C = km(r.c); return <g key={i} opacity={fo}><circle cx={C[0]} cy={C[1]} r={r.r} fill="#8e1b16" opacity={0.16 * p} />
        <circle cx={C[0]} cy={C[1]} r={r.r} fill="none" stroke="#8e1b16" strokeWidth={3.2 * sp} pathLength={100} strokeDasharray={`${F(100 * p)} 100`} transform={`rotate(-90 ${C[0]} ${C[1]})`} /></g>; })}
    {(() => { const p = eo(prog(t, POCKET.t0, POCKET.t1)), fo = 1 - 0.85 * sm(prog(t, POCKET.fade[0], POCKET.fade[1])); if (p <= 0) return null; const C = km(POCKET.c);
      return <g opacity={fo}><ellipse cx={C[0]} cy={C[1]} rx={POCKET.rx * p} ry={POCKET.ry * p} fill="url(#im-hatch)" /><ellipse cx={C[0]} cy={C[1]} rx={POCKET.rx * p} ry={POCKET.ry * p} fill="none" stroke="#8e1b16" strokeWidth={2.4 * sp} /></g>; })()}
  </g>;

  // ---- garis depan Jerman + gigi (menghadap timur/Soviet), ruang layar ----
  const FS = front.map(S); const teeth: React.ReactNode[] = [];
  for (let i = 1; i < FS.length - 1; i += 2) {
    const [x0, y0] = FS[i - 1], [x1, y1] = FS[i + 1], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L; const E = S([front[i][0] + 10, front[i][1]]); if ((E[0] - FS[i][0]) * nx + (E[1] - FS[i][1]) * ny < 0) { nx = -nx; ny = -ny; }
    teeth.push(<line key={i} x1={F(FS[i][0])} y1={F(FS[i][1])} x2={F(FS[i][0] + nx * 6)} y2={F(FS[i][1] + ny * 6)} stroke="#3e4650" strokeWidth={2} />);
  }
  const gap = t > 34.5 ? sm(prog(t, 34.5, 36)) : 0;
  const frontG = <g>
    <polyline points={pts(FS.map(([x, y]) => [x, y + 3] as XY))} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={6} filter="url(#im-blur2)" />
    <polyline points={pts(FS)} fill="none" stroke="#4a535d" strokeWidth={3.6} strokeLinejoin="round" strokeDasharray={gap > 0 ? `${F(14 - 6 * gap)} ${F(8 * gap)}` : undefined} />
    {teeth}
  </g>;

  // ---- panah Soviet 2.5D (bayangan jatuh + badan + kepala) ----
  const arrows = ARROWS.map((A, i) => {
    const p = eo(prog(t, A.t0, A.t1)); if (p <= 0.01) return null; const N = 36, P: XY[] = [];
    for (let j = 0; j <= N; j++) P.push(S(bez(A.p, p * j / N)));
    const sc = Math.sqrt(k / 1.3), wid = (u: number) => (3 + 6 * u) * A.w * sc, L: XY[] = [], R: XY[] = [];
    for (let j = 0; j < P.length; j++) {
      const q0 = P[Math.max(0, j - 1)], q1 = P[Math.min(P.length - 1, j + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1, w = wid(j / N);
      L.push([P[j][0] - dy / l * w, P[j][1] + dx / l * w]); R.push([P[j][0] + dy / l * w, P[j][1] - dx / l * w]);
    }
    const h = P[P.length - 1], hp = P[P.length - 3] || P[0], dx = h[0] - hp[0], dy = h[1] - hp[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, hw = wid(1) * 1.7, hl = hw * 1.45;
    const head: XY[] = [[h[0] - uy * hw, h[1] + ux * hw], [h[0] + ux * hl, h[1] + uy * hl], [h[0] + uy * hw, h[1] - ux * hw]];
    const body = [...L, ...R.reverse()];
    return <g key={i} opacity={F((A.op ?? 1) * (1 - 0.72 * sm(prog(t, A.t1 + 3, A.t1 + 5))))}>
      <g transform="translate(4,7)" opacity={0.28} filter="url(#im-blur3)"><polygon points={pts(body)} fill="#000" /><polygon points={pts(head)} fill="#000" /></g>
      <polygon points={pts(body)} fill="url(#im-red)" stroke="#4d0d0a" strokeWidth={0.8} /><polygon points={pts(head)} fill="#9d211b" stroke="#4d0d0a" strokeWidth={0.8} />
    </g>;
  });

  // ---- menara Fester Platz (prisma isometrik) + asap runtuh ----
  const towers = FORT.map((n, i) => {
    const rise = eo(prog(t, 0.6 + i * 0.45, 1.6 + i * 0.45)), fall = FALL[n], fk = sm(prog(t, fall, fall + 0.9)); if (rise <= 0) return null;
    const [x, y] = SL(CITY[n]), sc = Math.min(1.9, Math.sqrt(k / 1.2)), hgt = 24 * sc * rise * (1 - fk), r = 6.5 * sc;
    const top = y - hgt, smoke: React.ReactNode[] = [];
    if (t > fall) for (let j = 0; j < 9; j++) { const age = t - fall - j * 0.12; if (age < 0 || age > 3.2) continue;
      const rr = (4 + 10 * age) * sc * (0.7 + 0.6 * hash(i * 9 + j)); smoke.push(<circle key={j} cx={F(x + (hash(j * 3 + i) - 0.5) * 16 * sc + age * 5)} cy={F(y - 6 - age * 14 * sc - j * 2)} r={F(rr)} fill="#5c5650" opacity={F(0.55 * (1 - age / 3.2))} filter="url(#im-blur3)" />); }
    return <g key={n}>
      <ellipse cx={x + 3} cy={y + 2} rx={r * 1.6} ry={r * 0.7} fill="#000" opacity={0.2} filter="url(#im-blur2)" />
      {hgt > 0.5 && <><polygon points={pts([[x - r, y], [x, y + r * 0.5], [x, top + r * 0.5], [x - r, top]])} fill="#6b737c" />
        <polygon points={pts([[x + r, y], [x, y + r * 0.5], [x, top + r * 0.5], [x + r, top]])} fill="#4a525b" />
        <polygon points={pts([[x - r, top], [x, top - r * 0.5], [x + r, top], [x, top + r * 0.5]])} fill="#8b939b" /></>}
      {fk > 0 && <polygon points={pts([[x - r * 1.2, y], [x, y + r * 0.6], [x + r * 1.2, y], [x, y - r * 0.6]])} fill="#3b3631" opacity={fk} />}
      {smoke}
    </g>;
  });

  // ---- titik breakout Bobruisk (pecah) + debu gempuran ----
  const dots: React.ReactNode[] = [];
  if (t > 21.8 && t < 25.5) for (let j = 0; j < 14; j++) { const u = prog(t, 21.8 + j * 0.06, 24.6), q = S(bez([[53.14, 29.22], [53.3, 28.95], [53.45, 28.7], [53.55, 28.45]], u * (0.6 + 0.4 * hash(j))));
    dots.push(<circle key={j} cx={F(q[0] + (hash(j * 7) - 0.5) * 14 * u)} cy={F(q[1] + (hash(j * 5) - 0.5) * 10 * u)} r={2.2} fill="#4a535d" opacity={F(1 - 0.8 * prog(t, 24, 25.4))} />); }
  const dust: React.ReactNode[] = [];
  for (const s0 of SALVO) for (let j = 0; j < 22; j++) { const age = t - s0 - j * 0.015; if (age < 0 || age > 1.6) continue;
    const south = s0 > 8.5, u = south ? 0.62 + 0.16 * hash(j * 3 + s0) : 0.05 + 0.42 * hash(j * 3 + s0), idx = Math.floor(u * (R0.length - 1)), q = S(R0[idx]);
    dust.push(<circle key={`${s0}-${j}`} cx={F(q[0] + (hash(j + s0 * 7) - 0.3) * 18)} cy={F(q[1] + (hash(j * 2 + s0) - 0.5) * 10 - age * 6)} r={F(2 + 7 * age)} fill="#e6d7b5" opacity={F(0.55 * (1 - age / 1.6))} />); }

  // ---- label kota (ruang layar, selalu tegak) ----
  const labels = Object.entries(CITY).map(([n, ll]) => { const [x, y] = SL(ll); if (x < -60 || x > W + 60 || y < -40 || y > H + 40) return null;
    const big = FORT.includes(n) || n === "Borisov"; return <g key={n}><circle cx={x} cy={y} r={big ? 3 : 2.2} fill="#2b2419" />
      <text x={x + 7} y={y - 6} fontFamily="Georgia, serif" fontSize={big ? 13 : 11} letterSpacing={1.2} fill="#2b2419" stroke="#efe6cf" strokeWidth={3} paintOrder="stroke" opacity={big ? 1 : 0.75}>{n.toUpperCase()}</text></g>; });

  // ---- teks tanggal & label skematis ----
  let di = 0; for (let i = 0; i < DATES.length; i++) if (t >= DATES[i][0]) di = i;
  const dIn = sm(prog(t, DATES[di][0], DATES[di][0] + 0.5));
  const scene = <g transform={`translate(${F(shx)},${F(shy)}) rotate(${F(shr)},${W / 2},${H / 2})`}>
    {ground}{dust}{frontG}{arrows}{dots}{towers}{labels}
  </g>;
  const svg = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <TextureDefs t={t} />
      <filter id="im-forest" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves={4} seed={5} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.48  0 0 0 0 0.33  0 0 0 4.5 -2.3" /></filter>
      <pattern id="im-marsh" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="#a9b6a2" /><path d="M0 2h3" stroke="#6c8a86" strokeWidth={0.6} /></pattern>
      <pattern id="im-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#8e1b16" opacity={0.12} /><path d="M0 0v5" stroke="#8e1b16" strokeWidth={1.4} opacity={0.55} /></pattern>
      <linearGradient id="im-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b02a22" /><stop offset="1" stopColor="#7d1813" /></linearGradient>
      <linearGradient id="im-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d0d4" stopOpacity={0.55} /><stop offset="0.32" stopColor="#c9d0d4" stopOpacity={0} /></linearGradient>
      <linearGradient id="im-dofm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.24" stopColor="#000" /><stop offset="0.82" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <radialGradient id="im-vig" cx="50%" cy="52%" r="72%"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#14110d" stopOpacity={0.42} /></radialGradient>
      <mask id="im-dof"><rect width={W} height={H} fill="url(#im-dofm)" /></mask>
      <filter id="im-blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2} /></filter>
      <filter id="im-blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={3} /></filter>
      <filter id="im-dofb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={2.6} /></filter>
    </defs>
    <rect width={W} height={H} fill="#b9b3a2" />
    <g id="im-scene">{scene}</g>
    {/* tilt-shift DoF: salinan kabur di tepi atas & bawah */}
    <g mask="url(#im-dof)" filter="url(#im-dofb)">{scene}</g>
    <rect width={W} height={H} fill="url(#im-haze)" />
    <rect width={W} height={H} fill="url(#im-vig)" />
    <TextureOverlay W={W} H={H} strength={0.9} />
    <g opacity={F(dIn)}>
      <rect x={40} y={36} width={360} height={64} fill="#1d1a16" opacity={0.78} />
      <text x={58} y={66} fontFamily="Georgia, serif" fontSize={24} letterSpacing={3} fill="#efe6cf">{DATES[di][1]}</text>
      <text x={58} y={88} fontFamily="Georgia, serif" fontSize={13} fontStyle="italic" fill="#cbbf9f">{DATES[di][2]}</text>
    </g>
    <text x={W - 24} y={H - 18} textAnchor="end" fontFamily="Georgia, serif" fontSize={11} fill="#3a342b" opacity={0.75}>Schematic map · front lines approximate</text>
  </svg>;
  return renderToStaticMarkup(svg);
}
(globalThis as any).ISOMAP = { SCENE, frameSVG };
export { km, CITY, FORT, RIVERS, MARSH, HIGHWAY, F0, F4, F8, resample, mix }; export type { LL, XY };
