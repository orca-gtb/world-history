// Villers-Bocage · peta staf (mode A, vertikal). Koordinat km relatif Caen (x timur, y utara), dari lat/lon kota:
// Caen (0,0) · Bayeux (-24,11) · Tilly-sur-Seulles (-18,0) · Caumont (-31,-10) · Livry (-29,-9) · Villers-Bocage (-21,-11) · Point 213 (±2 km TL dari VB).
// Garis depan & celah: skematis (Panzer-Lehr di Tilly, celah di sektor Caumont). Kolom: 22nd Armd Bde (4 CLY + A Coy 1 RB).
import React from "react";
import { W, H, F, c01, seg, eio, eout, lerp, rng, smooth, INK, DIM, RED, AMBER, MONO, SANS, Paper, Typed, ospline } from "./kit";

export type Cam = { cx: number; cy: number; s: number };
export const OVER: Cam = { cx: -17, cy: -1.2, s: 24 };
export const STRIP: Cam = { cx: -20.15, cy: -10.55, s: 380 };
export const camMix = (a: Cam, b: Cam, k: number): Cam => { const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)); const w = (1 - a.s / s) / (1 - a.s / b.s || 1); return { cx: lerp(a.cx, b.cx, w), cy: lerp(a.cy, b.cy, w), s }; };
export const proj = (c: Cam, x: number, y: number, oy = 930): [number, number] => [540 + (x - c.cx) * c.s, oy - (y - c.cy) * c.s];
const path = (c: Cam, pts: [number, number][]) => "M" + pts.map(([x, y]) => proj(c, x, y).map(F).join(",")).join(" L");
const spath = (c: Cam, pts: [number, number][]) => ospline(pts.map(([x, y]) => proj(c, x, y)));

export const VB: [number, number] = [-21, -11], P213: [number, number] = [-19.3, -10.1], CAEN: [number, number] = [0, 0];
export const RN175: [number, number][] = [[-23.2, -11.9], [-22.0, -11.35], [-21, -11], [-20.4, -10.75], [-19.85, -10.42], [-19.3, -10.1], [-17.5, -9.0], [-12, -6.2], [-6, -3.2], [0, 0]];
export const ROUTE: [number, number][] = [[-27.5, 6.5], [-29.5, 0], [-30.2, -5.5], [-29, -9.2], [-25.5, -10.6], [-23.2, -11.9], [-22.0, -11.35], [-21, -11], [-20.4, -10.75], [-19.85, -10.42], [-19.3, -10.1]];
export function along(pts: [number, number][], s: number): [number, number, number] {
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay); if (acc + l >= s || i === pts.length - 2) { const k = c01((s - acc) / l); return [lerp(ax, bx, k), lerp(ay, by, k), Math.atan2(by - ay, bx - ax)]; } acc += l; }
  return [...pts[pts.length - 1], 0] as any;
}
export const plen = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const RLEN = plen(ROUTE);

/** garis tergambar progresif (p 0..1) */
const Draw: React.FC<{ d: string; p: number; w?: number; c?: string; o?: number; dash?: string; f?: string }> = ({ d, p, w = 3, c = INK, o = 1, dash, f }) =>
  p <= 0 ? null : dash ? <g opacity={F(o)}><mask id={"m" + Math.round(w * 97 + d.length)}><path d={d} fill="none" stroke="#fff" strokeWidth={w * 3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c01(p)} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} mask={`url(#m${Math.round(w * 97 + d.length)})`} filter={f} /></g>
    : <path d={d} fill="none" stroke={c} strokeWidth={w} opacity={F(o)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c01(p)} strokeLinejoin="round" strokeLinecap="round" filter={f} />;

// bidang bocage (sel acak) & blok kota, dibuat sekali
const FIELDS = (() => { const r = rng(17), out: [number, number][][] = []; for (let gx = -23.6; gx < -17.4; gx += 0.26) for (let gy = -12.4; gy < -8.8; gy += 0.22) { const j = () => (r() - 0.5) * 0.08; out.push([[gx + j(), gy + j()], [gx + 0.26 + j(), gy + j()], [gx + 0.26 + j(), gy + 0.22 + j()], [gx + j(), gy + 0.22 + j()]]); } return out; })();
const BLOCKS = (() => { const r = rng(5), out: [number, number, number, number][] = []; for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 0.5; out.push([VB[0] + Math.cos(a) * d * 1.3, VB[1] + Math.sin(a) * d * 0.8, 0.04 + r() * 0.05, 0.03 + r() * 0.04]); } return out; })();
export const MONTBROCQ: [number, number] = [-19.75, -10.72];

/** dasar peta: kertas, sungai, jalan, kota, garis depan. detail lokal muncul saat zoom */
export const MapBase: React.FC<{ t: number; c: Cam; line?: number; gap?: number; hedgePulse?: number; labels?: number }> = ({ t, c, line = 1, gap = 0, hedgePulse = 0, labels = 1 }) => {
  const zoom = c01((c.s - 60) / 200);
  const town = (p: [number, number], name: string, big = false, o = 1) => { const [x, y] = proj(c, p[0], p[1]); return <g opacity={F(o * labels)}><rect x={F(x - 7)} y={F(y - 7)} width={14} height={14} fill={INK} /><text x={F(x + 16)} y={F(y + 9)} fontFamily={MONO} fontSize={big ? 30 : 24} fill={INK} letterSpacing={1.5}>{name}</text></g>; };
  return (
    <g>
      <Paper grid={0.8} />
      {/* laut & pantai (atas) */}
      <path d={path(c, [[-45, 16.5], [-30, 15.5], [-20, 16.2], [-8, 15.4], [5, 16.0], [12, 15.6], [12, 30], [-45, 30]])} fill="#2b3a40" opacity={0.55} />
      <path d={spath(c, [[-45, 16.5], [-30, 15.5], [-20, 16.2], [-8, 15.4], [5, 16.0], [12, 15.6]])} fill="none" stroke={DIM} strokeWidth={2} opacity={0.6} />
      {/* sungai Orne & Odon */}
      <path d={spath(c, [[3, -18], [1.5, -10], [0.6, -4], [0, 0], [1.4, 6], [3.5, 15.6]])} fill="none" stroke="#7fa3b5" strokeWidth={3} opacity={0.55} />
      <path d={spath(c, [[-22, -14], [-17, -12.5], [-11, -9], [-6, -6.5], [-1, -2]])} fill="none" stroke="#7fa3b5" strokeWidth={2} opacity={0.4} />
      {/* bocage lokal saat zoom */}
      {zoom > 0 && <g opacity={F(zoom * 0.9)}>{FIELDS.map((f, i) => <path key={i} d={path(c, f) + " Z"} fill={i % 5 === 0 ? "#3e4a32" : "none"} fillOpacity={0.25} stroke="#5f7a4a" strokeWidth={2.2 + hedgePulse * 3 * (Math.hypot(f[0][0] - MONTBROCQ[0], f[0][1] - MONTBROCQ[1]) < 0.5 ? 1 : 0)} opacity={0.65 + hedgePulse * 0.35 * (Math.hypot(f[0][0] - MONTBROCQ[0], f[0][1] - MONTBROCQ[1]) < 0.5 ? 1 : 0)} />)}
        {BLOCKS.map(([x, y, w, h], i) => { const [a, b] = proj(c, x, y); return <rect key={i} x={F(a)} y={F(b)} width={F(w * c.s)} height={F(h * c.s)} fill="#9b9384" opacity={0.75} />; })}
      </g>}
      {/* jalan */}
      <path d={spath(c, RN175)} fill="none" stroke="#e8dcc0" strokeWidth={2 + 10 * zoom} opacity={0.75} />
      <path d={spath(c, [[-24, 11], [-23, 0], [-22, -8], [-21, -11]])} fill="none" stroke="#e8dcc0" strokeWidth={2 + 6 * zoom} opacity={0.45} />
      <path d={spath(c, [[-31, -10], [-29, -9.2], [-25.5, -10.6], [-23.2, -11.9]])} fill="none" stroke="#e8dcc0" strokeWidth={2 + 6 * zoom} opacity={0.45} />
      <path d={spath(c, [[-18, 0], [-19.5, -5], [-21, -11]])} fill="none" stroke="#e8dcc0" strokeWidth={1.5 + 5 * zoom} opacity={0.35} />
      {/* garis depan Jerman + celah */}
      {line > 0 && <g opacity={F(1 - zoom * 0.85)}>
        <Draw d={spath(c, [[4, 4], [-4, 3], [-10, 2.2], [-15, 0.8], [-18, 0.2], [-22, -1.0], [-25.5, -2.6]])} p={line} w={9} c={RED} o={0.8} />
        <Draw d={spath(c, [[-36.5, -4.5], [-40, -5.5], [-46, -6]])} p={line} w={9} c={RED} o={0.8} />
        {line > 0.9 && <text {...(() => { const [x, y] = proj(c, -9, 4.2); return { x: F(x), y: F(y) }; })()} fontFamily={MONO} fontSize={24} fill={RED} letterSpacing={2}>GERMAN LINE</text>}
        {gap > 0 && (() => { const [x, y] = proj(c, -31, -3.6); const p = 1 + 0.08 * Math.sin(t * 6); return <g opacity={F(gap)}><ellipse cx={F(x)} cy={F(y)} rx={F(115 * p)} ry={F(52 * p)} fill="none" stroke={AMBER} strokeWidth={4} strokeDasharray="14 10" /><text x={F(x)} y={F(y - 70)} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={AMBER} fontWeight={700} letterSpacing={4}>GAP</text></g>; })()}
      </g>}
      {town(CAEN, "CAEN", true, 1 - zoom)}
      {town([-24, 11], "BAYEUX", false, 1 - zoom)}
      {town([-18, 0], "TILLY", false, 1 - zoom)}
      {town([-31, -10], "CAUMONT", false, 1 - zoom)}
      {(() => { const [x, y] = proj(c, VB[0], VB[1]); return <g opacity={F(labels)}><rect x={F(x - 8)} y={F(y - 8)} width={16} height={16} fill={INK} opacity={F(1 - zoom)} /><text x={F(x - 20 - 30 * zoom)} y={F(y + 48 + 40 * zoom)} textAnchor={zoom > 0.5 ? "middle" : "end"} fontFamily={MONO} fontSize={F(26 + 8 * zoom)} fill={INK} fontWeight={700} letterSpacing={2}>VILLERS-BOCAGE</text></g>; })()}
    </g>
  );
};

/** panah rute Inggris 0..1 */
export const Route: React.FC<{ c: Cam; p: number; o?: number }> = ({ c, p, o = 1 }) => {
  if (p <= 0) return null;
  const d = spath(c, ROUTE), [hx, hy, ha] = along(ROUTE, RLEN * c01(p));
  const [x, y] = proj(c, hx, hy), a = -ha * 180 / Math.PI;
  return <g opacity={F(o)}><Draw d={d} p={p} w={14} c="#8fb3c9" o={0.85} /><path d="M0,-22 L34,0 L0,22 Z" fill="#8fb3c9" transform={`translate(${F(x)} ${F(y)}) rotate(${F(a)})`} /></g>;
};

/** kolom: posisi tiap blok sepanjang ROUTE (km dari ujung). kind: T = tank, H = half-track/carrier */
export const COLUMN: { off: number; kind: "T" | "H" }[] = [
  ...[0, 0.07, 0.14, 0.21, 0.28].map((o) => ({ off: o, kind: "T" as const })),
  ...[0.42, 0.52, 0.62, 0.72, 0.82, 0.92, 1.02, 1.12, 1.22].map((o) => ({ off: o, kind: "H" as const })),
  ...[1.42, 1.5, 1.58, 1.66].map((o) => ({ off: o, kind: "T" as const })),
];
/** gambar blok kolom. go(i) = jarak kurang dari posisi akhir (km). dots = kru turun 0..1, map = peta dibuka 0..1 */
export const Column: React.FC<{ c: Cam; t: number; back: (i: number) => number; dots?: number; mapOpen?: number; o?: number; dead?: (i: number) => number }> = ({ c, t, back, dots = 0, mapOpen = 0, o = 1, dead }) => (
  <g opacity={F(o)}>
    {COLUMN.map((u, i) => {
      const s = RLEN - u.off - back(i); if (s < 0) return null;
      const [x, y, a] = along(ROUTE, s), [X, Y] = proj(c, x, y), w = u.kind === "T" ? 30 : 24, h = u.kind === "T" ? 18 : 14, ang = -a * 180 / Math.PI;
      const dk = dead ? dead(i) : 0;
      return <g key={i} transform={`translate(${F(X)} ${F(Y)}) rotate(${F(ang)})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={dk > 0.5 ? "#4a4640" : "#8fb3c9"} stroke="#0f1418" strokeWidth={2} />
        {u.kind === "T" ? <ellipse rx={w * 0.3} ry={h * 0.26} fill="none" stroke="#0f1418" strokeWidth={2} /> : <line x1={-w / 2} y1={h / 2} x2={w / 2} y2={-h / 2} stroke="#0f1418" strokeWidth={2} />}
        {dots > 0 && [-1, 1].map((sd) => <circle key={sd} cx={F(sd * 6)} cy={F(sd * (h / 2 + 4 + 14 * eout(c01(dots * 1.3 - (i % 4) * 0.08))))} r={3.2} fill={INK} opacity={F(c01(dots * 3))} />)}
        {mapOpen > 0 && i === 2 && <g transform={`translate(0 ${-h / 2 - 34}) rotate(${F(ang * -1)})`}><rect x={F(-26 * mapOpen)} y={-15} width={F(52 * mapOpen)} height={30} fill="#e9dfc4" stroke="#0f1418" strokeWidth={1.5} /><line x1={0} y1={-15} x2={0} y2={15} stroke="#0f1418" strokeWidth={1} opacity={0.5} /><path d="M-18,6 L-6,-4 L4,2 L18,-8" stroke="#6a8a5a" strokeWidth={2} fill="none" opacity={F(mapOpen)} /></g>}
      </g>;
    })}
  </g>
);
/** penanda Jerman (berlian merah, teks polos) */
export const Ger: React.FC<{ c: Cam; x: number; y: number; o?: number; s?: number }> = ({ c, x, y, o = 1, s = 1 }) => { const [X, Y] = proj(c, x, y); return o > 0 ? <g opacity={F(o)} transform={`translate(${F(X)} ${F(Y)}) scale(${F(s)})`}><path d="M0,-17 L17,0 L0,17 L-17,0 Z" fill={RED} stroke="#1a0c08" strokeWidth={2.5} /><rect x={-7} y={-3} width={14} height={6} fill="#1a0c08" /></g> : null; };
export const Label: React.FC<{ c: Cam; x: number; y: number; s: string; t: number; t0: number; col?: string; size?: number; dx?: number; dy?: number; anchor?: "start" | "middle" | "end" }> = ({ c, x, y, s, t, t0, col = INK, size = 28, dx = 0, dy = 0, anchor = "start" }) => { const [X, Y] = proj(c, x, y); return <Typed x={X + dx} y={Y + dy} s={s} t={t} t0={t0} size={size} c={col} bold anchor={anchor} />; };
export { RLEN };
