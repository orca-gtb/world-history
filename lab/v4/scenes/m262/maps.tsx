// Me 262 · adegan MODE M (peta staf di kertas arsip) + grafik + garis waktu + terowongan Kahla.
// Peta: Natural Earth 50m (domain publik), HANYA garis pantai (batas negara modern sengaja tidak digambar).
// Panah = SKEMATIS (bukan jalur unit). Angka = angka naskah (FACTCHECK.md).
import React from "react";
import { COUNTRIES } from "../../../../src/longform/mapdata";
import { W, H, F, P, c01, seg, eio, eout, sm, lerp, smooth, poly, Draw, Typed, Paper, Note, INK, DIM, RED, AMBER, PAPER, MONO, rng, Plane } from "./kit";
import { Me262Side, IconBomb } from "./blueprint";
type At = (w: string, n?: number, d?: number) => number;
export type Scene = (t: number, at: At, L: number) => JSX.Element;
const LX = 70;

export type View = { lon0: number; lat0: number; k: number; cx?: number; cy?: number };
export const proj = (v: View) => ([lat, lon]: [number, number]): P => [(v.cx ?? 640) + (lon - v.lon0) * Math.cos(v.lat0 * Math.PI / 180) * v.k, (v.cy ?? 380) - (lat - v.lat0) * v.k];
export const vmix = (a: View, b: View, k: number): View => ({ lon0: lerp(a.lon0, b.lon0, k), lat0: lerp(a.lat0, b.lat0, k), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), k)), cx: lerp(a.cx ?? 640, b.cx ?? 640, k), cy: lerp(a.cy ?? 380, b.cy ?? 380, k) });

// cincin daratan Eropa (bbox longgar) sekali saja
const EU = COUNTRIES.flatMap((c) => c.r).filter((r) => { for (let i = 0; i < r.length; i += 2) if (r[i] > -15 && r[i] < 40 && r[i + 1] > 34 && r[i + 1] < 66) return true; return false; })
  .map((r) => { const o: [number, number][] = []; for (let i = 0; i < r.length; i += 2) o.push([r[i + 1], r[i]]); return o; });

export function Land({ v, o = 1, draw = 1 }: { v: View; o?: number; draw?: number }) {
  const p = proj(v);
  const ds = EU.map((r) => poly(r.map(p)));
  return <g opacity={F(o)}>
    <g>{ds.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={2.2} opacity={0.75 * draw} strokeLinejoin="round" />)}</g>
    <g>{ds.map((d, i) => <path key={i} d={d} fill="#4b473d" stroke="#4b473d" strokeWidth={1.6} strokeLinejoin="round" />)}</g>
    {/* graticule tipis */}
    <g stroke={INK} strokeWidth={0.5} opacity={0.12}>
      {Array.from({ length: 13 }, (_, i) => -10 + i * 5).map((lon) => { const a = p([30, lon]), b = p([70, lon]); return <line key={"o" + lon} x1={F(a[0])} y1={F(a[1])} x2={F(b[0])} y2={F(b[1])} />; })}
      {Array.from({ length: 9 }, (_, i) => 30 + i * 5).map((lat) => { const a = p([lat, -20]), b = p([lat, 45]); return <line key={"a" + lat} x1={F(a[0])} y1={F(a[1])} x2={F(b[0])} y2={F(b[1])} />; })}
    </g>
  </g>;
}
export const LL: Record<string, [number, number]> = {
  Berlin: [52.52, 13.40], London: [51.51, -0.13], Paris: [48.86, 2.35], Munich: [48.14, 11.58], Kahla: [50.81, 11.59], Jena: [50.93, 11.59], Leipheim: [48.45, 10.22],
  Osnabrueck: [52.28, 8.05], Achmer: [52.38, 7.93], Hesepe: [52.43, 7.97], Hopsten: [52.34, 7.54], Nijmegen: [51.84, 5.86], Normandy: [49.3, -0.6], Leuna: [51.32, 12.02],
  Poelitz: [53.5, 14.6], Gelsenkirchen: [51.5, 7.1], Foggia: [41.46, 15.55], Warsaw: [52.23, 21.01], Rhine: [51.2, 6.6], Augsburg: [48.37, 10.9],
};
export function Pin({ v, at, label, t, t0, dx = 12, dy = -10, c = INK, size = 16 }: { v: View; at: [number, number]; label: string; t: number; t0: number; dx?: number; dy?: number; c?: string; size?: number }) {
  const [x, y] = proj(v)(at), p = eout(seg(t, t0, t0 + 0.5));
  if (p <= 0) return null;
  return <g><circle cx={F(x)} cy={F(y)} r={F(5 * p)} fill={c} /><circle cx={F(x)} cy={F(y)} r={F(5 + 14 * p)} fill="none" stroke={c} strokeWidth={1} opacity={F(1 - p)} />
    <Typed x={x + dx} y={y + dy} s={label} t={t} t0={t0 + 0.2} size={size} c={c} anchor={dx < 0 ? "end" : "start"} /></g>;
}
/** panah skematis meruncing, tumbuh g 0..1 */
export function Arrow({ pts, g, w = 18, col = AMBER, hollow = false }: { pts: P[]; g: number; w?: number; col?: string; hollow?: boolean }) {
  if (g <= 0) return null;
  const n = 30, q: P[] = Array.from({ length: n }, (_, i) => { const k = (i / (n - 1)) * g; return bez(pts, k); });
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i < n - 3; i++) { const a = q[Math.max(0, i - 1)], b = q[i + 1], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, hw = w * 0.5 * (0.5 + 0.5 * i / n); L.push([q[i][0] - ty / l * hw, q[i][1] + tx / l * hw]); R.push([q[i][0] + ty / l * hw, q[i][1] - tx / l * hw]); }
  const e = q[n - 1], a = q[n - 4], tx = e[0] - a[0], ty = e[1] - a[1], l = Math.hypot(tx, ty) || 1;
  const head: P[] = [[a[0] - ty / l * w, a[1] + tx / l * w], e, [a[0] + ty / l * w, a[1] - tx / l * w]];
  return <path d={poly([...L, ...head, ...R.reverse()])} fill={hollow ? "none" : col} fillOpacity={0.85} stroke={hollow ? col : "#1a1814"} strokeWidth={hollow ? 2.4 : 1.2} strokeDasharray={hollow ? "8 5" : undefined} />;
}
function bez(p: P[], k: number): P { if (p.length === 1) return p[0]; const q: P[] = []; for (let i = 0; i < p.length - 1; i++) q.push([lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]); return bez(q, k); }
/** aliran titik (pembom/pesawat Sekutu) sepanjang jalur */
export function DotStream({ pts, t, n, g, speed = 0.08, seed = 1, r = 2.2, col = INK, spread = 10 }: { pts: P[]; t: number; n: number; g: number; speed?: number; seed?: number; r?: number; col?: string; spread?: number }) {
  const rr = rng(seed); const D = Array.from({ length: n }, () => ({ ph: rr(), o: (rr() - 0.5) * spread, o2: (rr() - 0.5) * spread }));
  return <g opacity={F(g)}>{D.map((d, i) => { const k = (t * speed + d.ph) % 1; const [x, y] = bez(pts, k); return <circle key={i} cx={F(x + d.o)} cy={F(y + d.o2)} r={r} fill={col} opacity={F(Math.sin(Math.PI * k))} />; })}</g>;
}
const Flame = ({ x, y, t, p }: { x: number; y: number; t: number; p: number }) => p > 0 ? <g opacity={F(p)}><ellipse cx={x} cy={y - 8} rx={F(8 + 2 * Math.sin(t * 30))} ry={F(14 + 3 * Math.sin(t * 23))} fill="url(#glow)" /><path d={`M${x - 3},${y} q-3,-14 3,-24 q6,10 3,24 Z`} fill={RED} opacity={0.8} /></g> : null;

// ---------- B03 · Eropa 1944–45
const V_EU: View = { lon0: 10, lat0: 51, k: 34, cx: 700, cy: 400 };
export const B03: Scene = (t, at) => {
  const v = V_EU, p = proj(v), bo = at("bombed"), oi = at("oil"), cl = at("closing");
  return <g>
    <Paper t={t} grid={0.4} />
    <Land v={v} draw={eout(seg(t, 0.2, 1.4))} />
    <Typed x={F(p([51.2, 10.4])[0])} y={F(p([51.2, 10.4])[1])} s="GERMANY" t={t} t0={0.8} size={16} c={DIM} anchor="middle" ls={4} />
    <DotStream pts={[p([52.3, 0.5]), p([51.8, 5]), p([52.0, 9]), p([52.4, 13.2])]} t={t} n={60} g={seg(t, bo, bo + 1)} speed={0.09} seed={3} col="#e8e2d2" />
    <DotStream pts={[p([42.0, 15.0]), p([45.5, 13.5]), p([48.3, 13.0]), p([50.2, 12.5])]} t={t} n={34} g={seg(t, bo + 0.5, bo + 1.5)} speed={0.08} seed={5} col="#e8e2d2" />
    <Typed x={LX} y={H - 120} s="BOMBED BY DAY AND BY NIGHT" t={t} t0={bo} size={17} />
    {([LL.Leuna, LL.Poelitz, LL.Gelsenkirchen] as [number, number][]).map((q, i) => { const [x, y] = p(q); return <Flame key={i} x={x} y={y} t={t + i} p={eout(seg(t, oi + i * 0.25, oi + i * 0.25 + 0.6))} />; })}
    <Typed x={LX} y={H - 88} s="OIL PLANTS BURNING" t={t} t0={oi} size={17} c={AMBER} />
    <Arrow pts={[p(LL.Normandy), p([50.0, 3.5]), p([50.9, 6.0])]} g={eio(seg(t, cl, cl + 1.6))} col={BLUEA} />
    <Arrow pts={[p([48.5, 5.0]), p([48.9, 7.0])]} g={eio(seg(t, cl + 0.3, cl + 1.6))} col={BLUEA} w={14} />
    <Arrow pts={[p([52.2, 22.5]), p([52.3, 19.0]), p([52.4, 15.6])]} g={eio(seg(t, cl + 0.2, cl + 1.8))} col={REDA} />
    <Arrow pts={[p([49.8, 21.5]), p([50.6, 18.0])]} g={eio(seg(t, cl + 0.5, cl + 1.8))} col={REDA} w={14} />
    <Typed x={LX} y={H - 56} s="ALLIED ARMIES CLOSING IN FROM BOTH SIDES" t={t} t0={cl} size={17} />
    <rect x={820} y={64} width={420} height={118} fill={PAPER} opacity={F(0.85 * seg(t, at("roughly") - 0.2, at("roughly")))} />
    <Typed x={850} y={104} s="≈ 1,430 Me 262s BUILT" t={t} t0={at("roughly")} size={22} bold />
    <Typed x={850} y={140} s="ONLY A FRACTION EVER FOUGHT" t={t} t0={at("fraction")} size={17} c={AMBER} />
    <rect x={40} y={196} width={560} height={110} fill={PAPER} opacity={F(0.85 * seg(t, at("usual") - 0.2, at("usual")))} />
    <Typed x={LX} y={236} s="THE USUAL STORY:" t={t} t0={at("usual")} size={15} c={DIM} />
    <Typed x={LX} y={272} s={"\"A MIRACLE WEAPON, RUINED BY HITLER\""} t={t} t0={at("miracle")} size={19} bold />
    <Note s="FRONTS & ARROWS SCHEMATIC · COASTLINES: NATURAL EARTH" t={t} t0={1.5} />
  </g>;
};
const BLUEA = "#8fb3c9", REDA = "#c46a52";

// ---------- B13 · garis waktu Mei–Nov 1944
export const B13: Scene = (t, at) => {
  const x0 = 140, x1 = 1140, mx = (m: number) => x0 + (m - 5) / 6.0 * (x1 - x0);   // 5 = Mei, 11 = Nov
  const ya = 300, yb = 420, ps = at("pushed"), pr = at("Price"), nr = at("ready");
  const months = ["MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV"];
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={92} s="1944" t={t} t0={0.4} size={22} bold />
    <Draw d={`M${x0},200 L${x1},200`} p={eout(seg(t, 0.4, 1.6))} w={1.4} />
    {months.map((m, i) => <g key={m} opacity={F(seg(t, 0.6 + i * 0.1, 0.9 + i * 0.1))}><line x1={mx(5 + i)} y1={192} x2={mx(5 + i)} y2={208} stroke={INK} /><text x={mx(5 + i)} y={232} textAnchor="middle" fill={DIM} fontFamily={MONO} fontSize={13}>{m}</text></g>)}
    <Typed x={mx(5)} y={170} s="HITLER: MAKE IT A 'BLITZBOMBER'" t={t} t0={at("Hitler")} size={15} c={AMBER} />
    <Typed x={mx(6.2)} y={148} s="6 JUNE · ALLIED LANDINGS" t={t} t0={at("landings")} size={14} c={DIM} />
    <line x1={mx(6.2)} y1={154} x2={mx(6.2)} y2={196} stroke={DIM} opacity={F(seg(t, at("landings"), at("landings") + 0.4))} />
    {/* dua jalur peran */}
    <Typed x={x0} y={ya - 14} s="BOMBER ROLE" t={t} t0={at("lightning")} size={14} />
    <rect x={mx(5)} y={ya} width={F((mx(11) - mx(5)) * eio(seg(t, at("lightning"), at("lightning") + 2)))} height={20} fill={AMBER} opacity={0.75} />
    <Typed x={x0} y={yb - 14} s="FIGHTER ROLE" t={t} t0={ps - 0.4} size={14} />
    <rect x={F(mx(5) + (mx(5.75) - mx(5)) * eio(seg(t, ps, ps + 1.2)))} y={yb} width={F((mx(11) - mx(5.75)) * eio(seg(t, ps - 0.4, ps + 1.6)))} height={20} fill={INK} opacity={0.7} />
    <Draw d={`M${mx(5)},${yb + 10} L${mx(5.75)},${yb + 10}`} p={seg(t, pr + 0.6, pr + 1.4)} w={2} c={RED} />
    <Typed x={mx(5)} y={yb + 50} s="LATER RESEARCH (ALFRED PRICE): DELAY ≈ A FEW WEEKS" t={t} t0={pr} size={15} c="#e6b8a6" />
    <Typed x={LX} y={H - 86} s="SPRING 1944: THE JET WAS NOT READY FOR ANY ROLE" t={t} t0={nr - 0.8} size={18} bold />
    <Typed x={LX} y={H - 52} s="→ THE DEEPER PROBLEMS WERE INSIDE THE AIRCRAFT" t={t} t0={at("deeper")} size={18} c={AMBER} />
  </g>;
};

// ---------- B18 · Jerman → Thuringia → Kahla (zoom kunci), lalu masuk bukit
const V_DE: View = { lon0: 10.5, lat0: 51.2, k: 70, cx: 640, cy: 380 }, V_KA: View = { lon0: 11.59, lat0: 50.81, k: 900, cx: 640, cy: 400 };
export const B18: Scene = (t, at) => {
  const ug = at("underground"), rh = at("REIMAHG"), wb = at("Walpersberg");
  const z = eio(seg(t, ug, rh + 0.6)), v = vmix(V_DE, V_KA, z), p = proj(v);
  const tunnel = eio(seg(t, wb + 0.6, wb + 2.2));
  return <g>
    <g opacity={F(1 - tunnel)}>
      <Paper t={t} grid={0.4} />
      <Land v={v} draw={1} />
      {([[51.45, 7.0], [50.95, 6.95], [49.45, 11.08], [48.37, 10.9], [52.27, 10.52], [51.34, 12.37]] as [number, number][]).map((q, i) => { const [x, y] = p(q); const b = eout(seg(t, at("wrecked") + i * 0.15, at("wrecked") + i * 0.15 + 0.6)); return b > 0 && <g key={i} opacity={F(b * (1 - z))}><circle cx={x} cy={y} r={F(10 + 16 * b)} fill="url(#glow)" /><circle cx={x} cy={y} r={3} fill={RED} /></g>; })}
      <Typed x={LX} y={92} s="FACTORIES BOMBED → PRODUCTION PUSHED UNDERGROUND & INTO FORESTS" t={t} t0={at("wrecked")} size={16} />
      {z > 0.3 && <g opacity={F(seg(z, 0.3, 0.9))}>{Array.from({ length: 7 }, (_, i) => { const [cx, cy] = p([50.805, 11.625]); const rr = rng(40 + i); const pts: P[] = Array.from({ length: 14 }, (_, j) => { const a = j / 14 * Math.PI * 2, R = (14 + i * 15) * (0.85 + rr() * 0.3); return [cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R]; }); return <path key={i} d={smooth(pts)} fill="none" stroke={INK} strokeWidth={0.9} opacity={0.5 - i * 0.05} />; })}
        <Typed x={F(p([50.805, 11.625])[0] + 120)} y={F(p([50.805, 11.625])[1] - 60)} s="WALPERSBERG HILL" t={t} t0={wb} size={14} c={DIM} /></g>}
      <Pin v={v} at={LL.Kahla} label="KAHLA · THURINGIA" t={t} t0={rh - 0.4} c="#e6b8a6" size={18} />
      <Pin v={v} at={LL.Jena} label="JENA" t={t} t0={rh} c={DIM} size={13} dy={-8} />
      <Typed x={LX} y={H - 60} s="REIMAHG · TUNNELS DUG INTO THE WALPERSBERG HILL" t={t} t0={rh} size={18} bold />
    </g>
    {tunnel > 0 && <g opacity={F(tunnel)}><Tunnel t={t} lamp={1} workers={0.6} ghost={0.5} /></g>}
  </g>;
};

/** terowongan gelap: lengkung beton menyusut ke titik hilang, satu lampu berayun, kabut, siluet pekerja tanpa wajah, rangka Me 262 samar */
export function Tunnel({ t, lamp, workers, ghost }: { t: number; lamp: number; workers: number; ghost: number }) {
  const sw = Math.sin(t * 0.9) * 0.06, lx = 640 + 220 * Math.sin(sw), ly = 150;
  const r = rng(77);
  const W8 = Array.from({ length: 7 }, (_, i) => ({ x: 170 + i * 160 + r() * 40, h: 0.9 + r() * 0.2, pose: Math.floor(r() * 3), ph: r() * 6 }));
  return <g>
    <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#0c0b09" />
    {Array.from({ length: 9 }, (_, i) => { const k = Math.pow(0.78, i), w = 1180 * k, h = 640 * k, cy = 640 - (640 - 300) * (1 - k); return <path key={i} d={`M${640 - w / 2},${cy} L${640 - w / 2},${cy - h * 0.55} Q${640 - w / 2},${cy - h} 640,${cy - h} Q${640 + w / 2},${cy - h} ${640 + w / 2},${cy - h * 0.55} L${640 + w / 2},${cy}`} fill="none" stroke="#3a372f" strokeWidth={F(6 * k + 1)} opacity={F(0.9 - i * 0.07)} />; })}
    <line x1={0} y1={640} x2={W} y2={640} stroke="#2a2822" strokeWidth={3} />
    <path d={`M${lx},${ly} L${lx - 520},720 L${lx + 520},720 Z`} fill="url(#lamp)" opacity={F(0.8 * lamp)} />
    <line x1={640} y1={0} x2={lx} y2={ly - 12} stroke="#1a1915" strokeWidth={2} />
    <path d={`M${lx - 18},${ly - 10} L${lx + 18},${ly - 10} L${lx + 10},${ly + 2} L${lx - 10},${ly + 2} Z`} fill="#2a2620" />
    <circle cx={lx} cy={ly + 4} r={6} fill="#ffe2a8" opacity={F(lamp)} />
    {ghost > 0 && <g opacity={F(ghost)}><Me262Side t={t} cx={640} cy={470} S={56} st={{ draw: 1, lineO: 0.55, id: "tun" }} /></g>}
    {workers > 0 && <g opacity={F(workers)}>{W8.map((w, i) => {
      const bx = w.x + Math.sin(t * 0.4 + w.ph) * 4, by = 640, s = 1.25 * w.h, bend = w.pose === 1 ? 14 : 0;
      return <g key={i} fill="#050504">
        <ellipse cx={F(bx + bend * 0.6)} cy={F(by - 150 * s + bend * 0.5)} rx={F(11 * s)} ry={F(13 * s)} />
        <path d={`M${F(bx - 18 * s)},${F(by - 132 * s + bend)} Q${F(bx)},${F(by - 142 * s + bend)} ${F(bx + 18 * s + bend)},${F(by - 130 * s + bend)} L${F(bx + 15 * s)},${F(by - 62 * s)} L${F(bx - 15 * s)},${F(by - 62 * s)} Z`} />
        <path d={`M${F(bx - 13 * s)},${F(by - 64 * s)} L${F(bx - 9 * s)},${by} L${F(bx - 2 * s)},${by} L${F(bx)},${F(by - 50 * s)} L${F(bx + 2 * s)},${by} L${F(bx + 9 * s)},${by} L${F(bx + 13 * s)},${F(by - 64 * s)} Z`} />
        {w.pose === 2 && <path d={`M${F(bx + 15 * s)},${F(by - 118 * s)} L${F(bx + 42 * s)},${F(by - 96 * s)} L${F(bx + 38 * s)},${F(by - 88 * s)} L${F(bx + 12 * s)},${F(by - 104 * s)} Z`} />}
      </g>;
    })}</g>}
    <rect x={-20} y={-20} width={W + 40} height={H + 40} filter="url(#fog)" opacity={0.55} />
  </g>;
}

export const B19: Scene = (t, at) => {
  const R: [string, number, string?][] = [
    ["SPRING 1944 – SPRING 1945", at("Between")], ["≈ 12,000–14,000 PEOPLE BROUGHT HERE", at("twelve")], ["MOST: FORCED LABOURERS FROM ITALY & EASTERN EUROPE", at("Most")],
    ["≈ 1,000 DEAD CAN BE NAMED", at("memorial"), "#e6b8a6"], ["THE TRUE NUMBER IS HIGHER", at("true number"), "#e6b8a6"], ["AIRCRAFT ASSEMBLED HERE: ≈ 20–26", at("twenty"), AMBER]];
  return <g>
    <Tunnel t={t} lamp={1} workers={0.75} ghost={0.35} />
    <rect x={0} y={0} width={W} height={300} fill="#0c0b09" opacity={0.55} />
    {R.map(([s, t0, c], i) => <Typed key={i} x={LX} y={70 + i * 36} s={s} t={t} t0={t0} size={20} c={c ?? INK} cps={26} />)}
    <Note s="FIGURES: WALPERSBERG MEMORIAL ASSOCIATION · FIGURES SILHOUETTED, NO FACES" t={t} t0={2} />
  </g>;
};

// ---------- B21 · bensin pesawat sintetis
export const B21: Scene = (t, at) => {
  const co = at("collapsed"), gy = 560, sc = 330 / 175000;
  const b = (x: number, v: number, lab: string, val: string, t0: number) => { const h = v * sc * eio(seg(t, t0, t0 + 1.6)); return <g>
    <rect x={x} y={F(gy - h)} width={150} height={F(h)} fill={AMBER} opacity={0.85} />
    <Typed x={x + 75} y={gy + 30} s={lab} t={t} t0={t0} size={16} anchor="middle" />
    <Typed x={x + 75} y={F(gy - h - 14)} s={val} t={t} t0={t0 + 1.2} size={18} bold anchor="middle" />
  </g>; };
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={92} s="J2 JET FUEL: EASIER TO MAKE THAN HIGH-OCTANE PETROL" t={t} t0={at("J2")} size={17} />
    <Typed x={LX} y={126} s="THE PROBLEM WAS EVERYTHING AROUND THE JETS" t={t} t0={at("everything")} size={17} c={AMBER} />
    <Typed x={LX} y={160} s="FROM SPRING 1944: ALLIES BOMB THE SYNTHETIC OIL PLANTS" t={t} t0={at("went after")} size={17} />
    <line x1={360} y1={gy} x2={960} y2={gy} stroke={INK} strokeWidth={1.4} opacity={F(seg(t, co - 1, co - 0.4))} />
    <Typed x={660} y={gy + 62} s="GERMAN AVIATION PETROL OUTPUT, 1944 (TONNES)" t={t} t0={co - 0.6} size={14} c={DIM} anchor="middle" />
    {b(420, 175000, "APRIL", "≈ 175,000", co)}
    {b(740, 5000, "SEPTEMBER", "≈ 5,000", co + 1.6)}
    <Typed x={LX} y={H - 60} s="TRAINS BOMBED · ROADS STRAFED · FUEL COULD NOT REACH THE AIRFIELDS" t={t} t0={at("Trains")} size={16} />
    <Note s="SOURCE: US STRATEGIC BOMBING SURVEY FIGURES (VIA AIR UNIVERSITY)" t={t} t0={co + 2} />
  </g>;
};

// ---------- B22 · Achmer & Hesepe
const V_NW: View = { lon0: 8.0, lat0: 52.3, k: 230, cx: 640, cy: 400 };
export const B22: Scene = (t, at) => {
  const v = V_NW, p = proj(v), pv = at("prove");
  return <g>
    <Paper t={t} grid={0.4} />
    <Land v={v} />
    <Pin v={v} at={LL.Osnabrueck} label="OSNABRÜCK" t={t} t0={at("Osnabr", 1, 1.5)} c={DIM} size={14} dx={14} dy={18} />
    <Pin v={v} at={LL.Achmer} label="ACHMER" t={t} t0={at("Achmer")} dx={-14} dy={-6} />
    <Pin v={v} at={LL.Hesepe} label="HESEPE" t={t} t0={at("Hesepe")} dx={14} dy={-12} />
    <Typed x={LX} y={92} s="LATE SEPTEMBER 1944 · KOMMANDO NOWOTNY" t={t} t0={at("late")} size={20} bold />
    <Typed x={LX} y={126} s="COMMANDER: WALTER NOWOTNY, FIGHTER ACE" t={t} t0={at("named")} size={16} />
    <DotStream pts={[[-40, 250], [300, 230], [700, 260], [1320, 220]]} t={t} n={46} g={seg(t, pv, pv + 1)} speed={0.06} seed={9} col="#e8e2d2" />
    <Typed x={LX} y={H - 90} s="MISSION: TAKE ON THE BOMBER STREAMS" t={t} t0={pv} size={18} />
    <Typed x={LX} y={H - 56} s="RESULT: PROOF OF HOW FRAGILE THE JET STILL WAS" t={t} t0={at("instead")} size={18} c={AMBER} />
  </g>;
};

// Tempest V tampak atas (2,9 px/m): panjang 10,26 m, bentang 12,5 m, sayap semi-elips (luas 28,06 m² → chord akar ≈2,86 m), dibangun dari dimensi publikasi.
const TEMPEST_PLAN = "M14.9,0.0 L14.2,-1.1 L11.0,-1.8 L4.3,-1.8 L-4.3,-1.4 L-12.8,-0.8 L-14.9,-0.3 L-14.9,0.3 L-12.8,0.8 L-4.3,1.4 L4.3,1.8 L11.0,1.8 L14.2,1.1 L14.9,0.0 Z M7.9,-0.0 L7.8,-3.1 L7.7,-6.2 L7.6,-9.1 L7.4,-11.7 L7.1,-13.9 L6.8,-15.7 L6.5,-17.0 L6.2,-17.8 L5.8,-18.1 L5.8,-18.1 L4.7,-17.8 L3.7,-17.0 L2.7,-15.7 L1.8,-13.9 L1.0,-11.7 L0.4,-9.1 L-0.0,-6.2 L-0.3,-3.1 L-0.4,-0.0 Z M7.9,0.0 L7.8,3.1 L7.7,6.2 L7.6,9.1 L7.4,11.7 L7.1,13.9 L6.8,15.7 L6.5,17.0 L6.2,17.8 L5.8,18.1 L5.8,18.1 L4.7,17.8 L3.7,17.0 L2.7,15.7 L1.8,13.9 L1.0,11.7 L0.4,9.1 L-0.0,6.2 L-0.3,3.1 L-0.4,0.0 Z M-10.8,-0.0 L-10.9,-1.8 L-11.0,-3.5 L-11.1,-4.9 L-11.4,-6.0 L-11.6,-6.7 L-11.9,-7.0 L-11.9,-7.0 L-12.7,-6.7 L-13.5,-6.0 L-14.1,-4.9 L-14.6,-3.5 L-14.9,-1.8 L-15.0,-0.0 Z M-10.8,0.0 L-10.9,1.8 L-11.0,3.5 L-11.1,4.9 L-11.4,6.0 L-11.6,6.7 L-11.9,7.0 L-11.9,7.0 L-12.7,6.7 L-13.5,6.0 L-14.1,4.9 L-14.6,3.5 L-14.9,1.8 L-15.0,0.0 Z";
// ---------- B28 · Rheine-Hopsten: Rat Scramble & lorong flak (denah skematis)
export const B28: Scene = (t, at) => {
  const rc = at("race"), fl = at("flak lane"), sv = at("seven"), co = at("called off");
  const ang = -12 * Math.PI / 180, rx = 860, ry = 380, ux = Math.cos(ang), uy = Math.sin(ang);
  const along = (s: number, o: number): P => [rx + ux * s - uy * o, ry + uy * s + ux * o];
  const rr = rng(5);
  const guns = Array.from({ length: 160 }, (_, i) => { const s = -820 + (i % 80) * 9.5 + rr() * 5, side = i < 80 ? -1 : 1; return along(s, side * (38 + rr() * 26)); });
  const tp = eio(seg(t, rc, rc + 4.5));
  const Tmp = ({ x, y, a, o = 1 }: { x: number; y: number; a: number; o?: number }) => <g transform={`translate(${F(x)} ${F(y)}) rotate(${F(a)})`} opacity={F(o)}>
    <path d={TEMPEST_PLAN} fill="#cfe0ea" stroke="#cfe0ea" strokeWidth={0.6} strokeLinejoin="round" /></g>;
  const flak = (i: number) => { const g = guns[(i * 17) % guns.length], ph = (t * 1.7 + i * 0.37) % 1; return <circle key={i} cx={F(g[0] + 20 * Math.sin(i))} cy={F(g[1] - 30 - 40 * ph)} r={F(4 + 16 * ph)} fill="#bdb6a6" opacity={F(0.5 * (1 - ph))} />; };
  return <g>
    <Paper t={t} grid={0.5} />
    <Typed x={LX} y={92} s="RAF TEMPEST V PAIRS · ON ALERT IN HOLLAND" t={t} t0={at("Tempest")} size={17} />
    <Typed x={LX} y={124} s={"'RAT SCRAMBLE': ARRIVE AS THE JET COMES BACK TO LAND"} t={t} t0={at("called the Rat", 1, rc + 2)} size={17} c={AMBER} />
    {/* landasan */}
    <path d={poly([along(-30, -20), along(400, -20), along(400, 20), along(-30, 20)])} fill="#57534a" stroke={INK} strokeWidth={1.2} opacity={F(seg(t, 0.4, 1))} />
    <Typed x={F(along(420, 0)[0] + 14)} y={F(along(420, 0)[1] + 6)} s="RHEINE-HOPSTEN" t={t} t0={0.6} size={15} />
    <path d={poly([along(-860, 0), along(-30, 0)], false)} stroke={DIM} strokeDasharray="10 8" strokeWidth={1.2} opacity={F(seg(t, at("approach", 1, fl) - 0.5, at("approach", 1, fl)))} />
    {guns.map((g, i) => <circle key={i} cx={F(g[0])} cy={F(g[1])} r={2.6} fill={RED} opacity={F(eout(seg(t, fl + (i % 80) * 0.012, fl + 0.3 + (i % 80) * 0.012)))} />)}
    {t > fl && Array.from({ length: 14 }, (_, i) => flak(i))}
    <rect x={40} y={H - 146} width={680} height={110} fill={PAPER} opacity={F(0.88 * seg(t, fl - 0.3, fl))} />
    <Typed x={LX} y={H - 120} s="FLAK LANE: 150+ QUADRUPLE 20 mm GUNS ALONG THE APPROACH" t={t} t0={fl} size={16} c="#e6b8a6" />
    <Tmp x={lerp(-40, along(-700, -60)[0], tp)} y={lerp(560, along(-700, -60)[1], tp)} a={-12} />
    <Tmp x={lerp(-80, along(-760, -20)[0], tp)} y={lerp(600, along(-760, -20)[1], tp)} a={-12} />
    <Typed x={LX} y={H - 86} s="7 TEMPESTS LOST TO THAT FLAK IN A SINGLE WEEK" t={t} t0={sv} size={18} bold />
    <Typed x={LX} y={H - 52} s="RAT SCRAMBLE CALLED OFF" t={t} t0={co} size={18} c={AMBER} />
    <Note s="AIRFIELD PLAN SCHEMATIC · GUN POSITIONS ILLUSTRATIVE" t={t} t0={1.2} />
  </g>;
};

// ---------- B29b · Blitzbomber KG 51 dari Rheine-Hopsten
const V_W: View = { lon0: 6.5, lat0: 51.6, k: 120, cx: 700, cy: 380 };
export const B29b: Scene = (t, at) => {
  const v = V_W, p = proj(v), op = at("operated"), mo = at("months");
  const [hx, hy] = p(LL.Hopsten);
  return <g>
    <Paper t={t} grid={0.4} />
    <Land v={v} />
    <Pin v={v} at={LL.Hopsten} label="RHEINE-HOPSTEN" t={t} t0={at("Rheine")} />
    <Typed x={LX} y={92} s="KAMPFGESCHWADER 51 · FROM AUTUMN 1944" t={t} t0={at("Kampf")} size={19} bold />
    <Typed x={LX} y={124} s="TARGETS: ALLIED TROOPS AND BRIDGES" t={t} t0={at("troops")} size={16} />
    <Arrow pts={[[hx - 10, hy + 6], p([52.0, 6.4]), p(LL.Nijmegen)]} g={eio(seg(t, op, op + 1.6))} col={DIM} w={12} hollow />
    <Arrow pts={[[hx - 10, hy + 16], p([51.5, 6.6]), p([51.2, 5.6])]} g={eio(seg(t, op + 0.4, op + 2))} col={DIM} w={12} hollow />
    {[0, 1].map((i) => <IconBomb key={i} x={hx + 40 + i * 16} y={hy + 40} s={0.9} c={AMBER} />).filter(() => t > at("couple") - 0.2)}
    <Typed x={LX} y={H - 90} s="A COUPLE OF BOMBS · SHALLOW DIVE · HIGH SPEED" t={t} t0={at("couple")} size={16} />
    <Typed x={LX} y={H - 56} s="6 JUNE 1944 LANDINGS → JETS ARRIVE MONTHS LATER" t={t} t0={mo} size={18} c={AMBER} />
  </g>;
};

// ---------- B30 · hitungan
export const B30: Scene = (t, at) => {
  const k = 0.52, by = 200;
  const bar = (i: number, v: number, lab: string, val: string, t0: number, col: string, open = false) => { const w = v * k * eio(seg(t, t0, t0 + 1.4)), y = by + i * 74; return <g key={i}>
    <rect x={380} y={y} width={F(w)} height={34} fill={col} opacity={0.85} />
    {open && w > 10 && <path d={`M${380 + w},${y - 4} l20,21 l-20,21 Z`} fill={col} />}
    <Typed x={366} y={y + 23} s={lab} t={t} t0={t0} size={16} anchor="end" />
    <Typed x={F(380 + v * k + (open ? 30 : 12))} y={y + 23} s={val} t={t} t0={t0 + 1.2} size={18} bold />
  </g>; };
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={110} s="ADD IT UP" t={t} t0={0.4} size={22} bold ls={3} />
    {bar(0, 1430, "Me 262 BUILT", "≈ 1,430", at("fourteen"), INK)}
    {bar(1, 300, "SAW COMBAT", "< ≈ 300", at("fewer"), AMBER)}
    {bar(2, 200, "READY AT ONCE", "≈ 200 (MAX)", at("ready"), AMBER)}
    <Draw d={`M60,${by + 3 * 74 - 10} L1220,${by + 3 * 74 - 10}`} p={eout(seg(t, at("other side") - 0.4, at("other side") + 0.6))} w={1} c={DIM} />
    {bar(3, 1000, "ALLIED BOMBERS, ONE DAY", "1,000+", at("thousand"), BLUEA, true)}
    <Typed x={380} y={by + 4 * 74 + 22} s="+ HUNDREDS OF ESCORT FIGHTERS" t={t} t0={at("escort")} size={16} c={BLUEA} />
    <Typed x={640} y={H - 40} s="NO FIGHTER, HOWEVER FAST, COULD CLOSE THAT GAP" t={t} t0={at("No fighter")} size={20} bold anchor="middle" />
    <Note s="ESTIMATES VARY BY SOURCE" t={t} t0={at("Estimates")} />
  </g>;
};

// ---------- B32 · langit Eropa 1944
export const B32: Scene = (t, at) => {
  const v = V_EU, p = proj(v), ow = at("owned");
  const streams: P[][] = [[p([52.6, 1.0]), p([52.2, 6]), p([52.4, 10]), p([52.5, 13.4])], [p([51.6, 0.5]), p([50.8, 5]), p([50.4, 9]), p([51.3, 12.2])], [p([41.5, 15.5]), p([45, 14]), p([48.2, 12.8]), p([50.5, 12.8])],
    [p([52.9, 1.5]), p([53.4, 6.5]), p([53.5, 10]), p([53.3, 13])], [p([50.9, 1.0]), p([49.6, 5.0]), p([49.0, 8.5]), p([48.4, 11.5])]];
  return <g>
    <Paper t={t} grid={0.4} />
    <Land v={v} />
    {streams.map((s, i) => <DotStream key={i} pts={s} t={t} n={70} g={seg(t, ow - 1 + i * 0.4, ow + i * 0.4)} speed={0.05 + i * 0.005} seed={20 + i} r={2} col="#e8e2d2" spread={22} />)}
    <rect x={40} y={60} width={640} height={86} fill={PAPER} opacity={0.82} />
    <Typed x={LX} y={92} s="SPRING 1944: LUFTWAFFE DAY FIGHTER FORCE SHATTERED" t={t} t0={at("shattered") - 0.8} size={17} />
    <Typed x={LX} y={126} s="ALLIES OWN THE SKIES" t={t} t0={ow} size={17} c={BLUEA} />
    <rect x={40} y={H - 150} width={760} height={120} fill={PAPER} opacity={F(0.85 * seg(t, at("wonder") - 0.3, at("wonder")))} />
    <Typed x={LX} y={H - 116} s="A WONDER WEAPON NEEDS: TIME · FACTORIES · FUEL · CREWS" t={t} t0={at("wonder")} size={17} />
    <Typed x={LX} y={H - 84} s="GERMANY, 1944: NONE OF THEM" t={t} t0={at("none")} size={17} c="#e6b8a6" />
    <Typed x={LX} y={H - 50} s="NOT TOO EARLY. TOO LATE, AND TOO FEW." t={t} t0={at("too late")} size={20} bold c={AMBER} />
    <Note s="DOTS ILLUSTRATIVE, NOT TO SCALE" t={t} t0={ow + 1} />
  </g>;
};
export { BLUEA };
