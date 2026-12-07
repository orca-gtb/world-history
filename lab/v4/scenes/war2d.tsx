// lab/v4/scenes/war2d.tsx — Dual-Mode 2D (spec Dio "Hybrid 2D Cinematic System" + STYLE-2D.md). LAB SAJA.
// MODE A "War-Room": peta staf top-down (kertas kalkir krem, grid koordinat slate, garis front tinta merayap, kotak divisi, mesin tik).
// MODE B "Graphic Novel Ink": siluet hitam pekat, pita langit flat, multiplane L1–L4 skala tetap, FX on twos.
// Transisi: trzoom (A→B, Blueprint-to-Reality Zoom) · trflash (B→A, Artillery Flash Wipe).
// Kejujuran: garis front 1941/42/43/44 = SKEMATIS (status K), posisi kotak divisi = ilustrasi jumlah, bukan posisi unit nyata.
// Geodata kota/sungai/front Jun 1944 dari map/isomap.tsx (V/K seperti di sana). Tanpa simbol Nazi; tanpa wajah; tanpa korban digambar.
import React from "react";
import { W, H, BAR } from "../fx/cine";
import { hash } from "../../../src/ww2/v2/math";
import { km, CITY, FORT, RIVERS, MARSH, F0, F8, resample, type LL, type XY } from "../map/isomap";
import { KIT, SKIN_TONES } from "../infantry/man_draw";
import { ManFigure, FleetVehicle, GunView, Plane, Vehicle, SideVehicle, libDraw, LIB_UPM } from "./utag";
import { LibPainted } from "./faction";   // versi bertanda audit skala
import { solve, staticPose } from "../infantry/man";
import { muzzle, gunState, barrelPt } from "../artillery/gun";
import { BY_ID } from "../artillery/specs";
import { P0, GAITS, gaitPose, gaitLift, wclass } from "../infantry/man";
import STUG3G from "../../v3/fleet/specs/stug3g.json";
import SDKFZ251 from "../../v3/fleet/specs/sdkfz251.json";
import T3485 from "../../v3/fleet/specs/t34_85.json";
import STUG4 from "../../v3/fleet/specs/stug4.json";
import { drive, hullPitch, fireSeq, FIRE_KICK, FPS, mudClods, rideOver, bumpH, groundJitter, wingVib, exhaustTrail, type Bump } from "./phys2d";
import { PLANES } from "../aircraft/specs";
import { VEHICLES, setWheelDist } from "../../../src/ww2/vehicles";
import T34SPEC from "../../v3/vehicles/packs/ww2/t34_obr42.spec.json";
import { solveSide, poseSide } from "../../v3/vehicles/core/solve-side";
import { t34Input } from "../../v3/vehicles/packs/ww2/t34_obr42";

const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
export const A = { paper: "#e8dfc8", paper2: "#d9cfb4", fold: "#c9bd9e", slate: "#3d5367", slate2: "#7488a0", charcoal: "#22272c", red: "#8e2a1f", ink: "#1b1f24", grey: "#6a6d6f" };
const MONO = "DejaVu Sans Mono, monospace";
const Y0 = BAR, Y1 = H - BAR;                                   // area gambar di dalam letterbox 2.39

// ---------------- geodata tambahan (V: posisi kota) ----------------
const XC: Record<string, LL> = { Moscow: [55.75, 37.62], Rzhev: [56.26, 34.33], Vyazma: [55.21, 34.30], Kursk: [51.73, 36.19], Kalinin: [56.86, 35.92], Tula: [54.19, 37.62],
  Orel: [52.97, 36.07], Bryansk: [53.24, 34.36], Gomel: [52.44, 30.98], Kiev: [50.45, 30.52], "Vel. Luki": [56.34, 30.53], Kovel: [51.21, 24.71], Rovno: [50.62, 26.25], Lvov: [49.84, 24.03] };
export const KHATYN: LL = [54.334, 27.943];
// garis depan SKEMATIS (K) — urutan utara→selatan
export const F41: LL[] = [[57.6, 33.6], [56.86, 35.75], [56.33, 36.6], [55.95, 37.05], [55.6, 36.85], [55.38, 36.62], [54.9, 36.9], [54.35, 37.35], [53.8, 37.25], [53.1, 36.7], [52.3, 36.35], [51.5, 36.1]];
export const F42: LL[] = [[57.6, 31.2], [56.9, 30.9], [56.35, 30.8], [56.0, 31.6], [55.85, 32.9], [56.15, 33.7], [56.3, 34.35], [56.05, 34.95], [55.6, 35.05], [55.2, 35.0], [54.75, 35.3], [54.2, 35.6], [53.5, 35.7], [52.7, 36.1], [51.9, 36.5]];
export const F43: LL[] = [[57.6, 29.7], [56.9, 30.1], [56.2, 30.2], [55.85, 29.6], ...F0, [51.6, 28.7], [50.9, 28.5], [50.2, 28.9]];
export const F44S: LL[] = [[52.05, 27.4], [51.85, 26.3], [51.45, 25.3], [51.15, 24.9], [50.6, 24.8], [50.0, 25.3], [49.4, 25.9], [48.8, 26.6], [48.2, 27.3], [47.6, 27.8]];

// ---------------- kamera peta ----------------
export type View = { lo: number; la: number; s: number };       // pusat (derajat) + skala px/km
export const vmix = (a: View, b: View, k: number): View => ({ lo: a.lo + (b.lo - a.lo) * k, la: a.la + (b.la - a.la) * k, s: a.s * Math.pow(b.s / a.s, k) });
export const projector = (v: View) => { const [cx, cy] = km([v.la, v.lo]); const xy = ([x, y]: XY): [number, number] => [W / 2 + (x - cx) * v.s, H / 2 - (y - cy) * v.s]; return { xy, ll: (p: LL) => xy(km(p)) }; };
export const V_WIDE: View = { lo: 32.4, la: 54.4, s: 0.74 }, V_BALC: View = { lo: 29.4, la: 54.0, s: 1.45 }, V_SOUTH: View = { lo: 28.0, la: 51.9, s: 0.9 };

export function War2dDefs() {
  return <>
    <filter id="a-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={2.6} /></filter>
    <filter id="a-paper"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={9} /><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0.22 0" /></filter>
    <filter id="a-blot"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={2} /><feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.34  0 0 0 -1.4 0.82" /></filter>
    <filter id="a-mud" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={4} seed={7} /><feColorMatrix type="matrix" values="0 0 0 0 0.17  0 0 0 0 0.13  0 0 0 0 0.09  0 0 0 -3.2 2.05" /><feComposite in2="SourceAlpha" operator="in" /></filter>
    <filter id="a-gn"><feComponentTransfer><feFuncR type="gamma" exponent={0.55} /><feFuncG type="gamma" exponent={0.55} /><feFuncB type="gamma" exponent={0.55} /></feComponentTransfer><feColorMatrix type="matrix" values="0.33 0.55 0.12 0 0  0.31 0.53 0.11 0 0  0.27 0.47 0.1 0 0  0 0 0 1 0" /><feComponentTransfer><feFuncR type="discrete" tableValues="0.04 0.16 0.42 0.8" /><feFuncG type="discrete" tableValues="0.035 0.14 0.37 0.74" /><feFuncB type="discrete" tableValues="0.03 0.12 0.3 0.62" /></feComponentTransfer></filter>
    <pattern id="a-marsh" width="18" height="10" patternUnits="userSpaceOnUse"><path d="M2,6 L9,6 M11,3 L16,3" stroke={A.slate2} strokeWidth={1} /></pattern>
    <pattern id="a-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke={A.slate} strokeWidth={1.3} opacity={0.5} /></pattern>
    <radialGradient id="a-lamp" cx="0.42" cy="0.28" r="0.85"><stop offset="0" stopColor="#ffe2a8" stopOpacity={0.2} /><stop offset="0.5" stopColor="#000" stopOpacity={0.08} /><stop offset="1" stopColor="#000" stopOpacity={0.62} /></radialGradient>
    <filter id="a-silF"><feFlood floodColor="#3b2b26" /><feComposite in2="SourceAlpha" operator="in" /></filter><filter id="a-silM"><feFlood floodColor="#1f1915" /><feComposite in2="SourceAlpha" operator="in" /></filter>
    <radialGradient id="a-glow"><stop offset="0" stopColor="#ffb25a" stopOpacity={0.95} /><stop offset="0.4" stopColor="#d2581c" stopOpacity={0.5} /><stop offset="1" stopColor="#7a2a10" stopOpacity={0} /></radialGradient>
  </>;
}

// ---------------- MODE A: peta staf ----------------
export type Front = { p: LL[]; d: number; col: string; w: number; op?: number; tag?: string; dash?: string };
type Div = { at: [number, number]; k: number; kind: "inf" | "pz"; app: number; blink: number; dead: number };
export const typeT = (t: number, txt: string, t0: number, cps = 24) => txt.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
export const caretT = (t: number, txt: string, t0: number, cps = 24) => { const n = Math.floor((t - t0) * cps); return n >= 0 && n < txt.length + 10 && Math.floor(t * 4) % 2 ? "_" : ""; };

export function DivBox({ at: [x, y], k, kind, app, blink, dead, t }: Div & { t: number }) {
  if (app <= 0) return null;
  const w = 1.7 * k, h = 1.1 * k, flick = blink > 0 && blink < 1 && Math.floor(t * 12) % 2 ? 0.2 : 1;
  const pop = app < 1 ? 1.35 - 0.35 * sm(app) : 1;                  // cap stempel: besar → mantap
  return <g transform={`translate(${F(x)},${F(y)}) scale(${F(pop)})`} opacity={F(cl(app * 3) * flick)}>
    <rect x={F(-w / 2)} y={F(-h / 2)} width={F(w)} height={F(h)} fill={A.paper} fillOpacity={0.9} stroke={A.slate} strokeWidth={F(Math.max(1.2, k * 0.09))} opacity={F(1 - 0.55 * dead)} />
    {kind === "inf" ? <path d={`M${F(-w / 2)},${F(-h / 2)} L${F(w / 2)},${F(h / 2)} M${F(-w / 2)},${F(h / 2)} L${F(w / 2)},${F(-h / 2)}`} stroke={A.slate} strokeWidth={F(Math.max(1, k * 0.07))} opacity={F(1 - 0.55 * dead)} />
      : <ellipse rx={F(w * 0.32)} ry={F(h * 0.25)} fill="none" stroke={A.slate} strokeWidth={F(Math.max(1, k * 0.08))} opacity={F(1 - 0.55 * dead)} />}
    {dead > 0 && <path d={`M${F(-w * 0.62)},${F(-h * 0.7)} L${F(w * 0.62)},${F(h * 0.7)} M${F(-w * 0.62)},${F(h * 0.7)} L${F(w * 0.62)},${F(-h * 0.7)}`} stroke="#0c0d0f" strokeWidth={F(k * 0.26)} strokeLinecap="square"
      pathLength={2} strokeDasharray="1 1" strokeDashoffset={F(1 - sm(dead))} filter="url(#a-ink)" />}
  </g>;
}

export function StaffMap({ t, v, fronts = [], divs = [], cities = true, extra, lampK = 1, label }: { t: number; v: View; fronts?: Front[]; divs?: Div[]; cities?: boolean; extra?: React.ReactNode; lampK?: number; label?: string }) {
  const P = projector(v), on = (x: number, y: number, m = 40) => x > -m && x < W + m && y > Y0 - m && y < Y1 + m;
  // grid derajat (garis lurus: proyeksi linier)
  const [lx0, ly0] = [Math.floor(v.lo - W / 2 / v.s / 65.43) - 1, Math.floor(v.la - H / 2 / v.s / 111) - 1];
  const grid: React.ReactNode[] = [];
  const step = v.s > 6 ? 0.25 : v.s > 2.5 ? 0.5 : v.s > 0.4 ? 1 : 5;
  for (let lo = Math.floor(lx0 / step) * step; lo < v.lo + W / 2 / v.s / 65.43 + 1; lo += step) { const [x] = P.ll([v.la, lo]); if (x < 0 || x > W) continue;
    grid.push(<line key={"gx" + lo} x1={F(x)} y1={0} x2={F(x)} y2={H} stroke={A.slate} strokeWidth={0.7} opacity={0.32} />);
    grid.push(<text key={"tx" + lo} x={F(x + 3)} y={Y1 - 7} fontFamily={MONO} fontSize={11} fill={A.slate} opacity={0.8}>{`${lo.toFixed(step < 1 ? 2 : 0)}°E`}</text>); }
  for (let la = Math.floor(ly0 / step) * step; la < v.la + H / 2 / v.s / 111 + 1; la += step) { const [, y] = P.ll([la, v.lo]); if (y < Y0 || y > Y1) continue;
    grid.push(<line key={"gy" + la} x1={0} y1={F(y)} x2={W} y2={F(y)} stroke={A.slate} strokeWidth={0.7} opacity={0.32} />);
    grid.push(<text key={"ty" + la} x={8} y={F(y - 4)} fontFamily={MONO} fontSize={11} fill={A.slate} opacity={0.8}>{`${la.toFixed(step < 1 ? 2 : 0)}°N`}</text>); }
  // lipatan kertas (melekat ke kertas → ikut zoom)
  const folds = [P.ll([54.3, 27.6])[0], P.ll([54.3, 33.4])[0]], foldY = P.ll([53.9, 30])[1];
  const rv = RIVERS.map((r) => ({ ...r, d: "M" + r.p.map((q) => P.ll(q).map(F).join(",")).join(" L") }));
  const marsh = "M" + MARSH.map((q) => P.ll(q).map(F).join(",")).join(" L") + " Z";
  const cityList: [string, LL, boolean][] = [...Object.entries(CITY).map(([n, q]) => [n, q, FORT.includes(n)] as [string, LL, boolean]), ...Object.entries(XC).map(([n, q]) => [n, q, false] as [string, LL, boolean])];
  const fs = Math.max(11, Math.min(16, 9 + v.s * 2.2));
  return <g>
    <rect width={W} height={H} fill={A.paper} />
    <rect width={W} height={H} filter="url(#a-blot)" opacity={0.55} />
    {folds.map((x, i) => <g key={"f" + i}><rect x={F(x)} y={0} width={F(60 * Math.min(2, v.s))} height={H} fill="#000" opacity={0.035} /><line x1={F(x)} y1={0} x2={F(x)} y2={H} stroke={A.fold} strokeWidth={2.2} /><line x1={F(x - 1.5)} y1={0} x2={F(x - 1.5)} y2={H} stroke="#f6efdc" strokeWidth={1} /></g>)}
    <line x1={0} y1={F(foldY)} x2={W} y2={F(foldY)} stroke={A.fold} strokeWidth={2} /><line x1={0} y1={F(foldY - 1.5)} x2={W} y2={F(foldY - 1.5)} stroke="#f6efdc" strokeWidth={1} />
    {grid}
    <path d={marsh} fill="url(#a-marsh)" stroke={A.slate2} strokeWidth={0.8} strokeDasharray="3 4" opacity={0.8} />
    {rv.map((r) => <path key={r.n} d={r.d} fill="none" stroke={A.slate2} strokeWidth={F(r.w * Math.min(2.2, 0.55 * Math.sqrt(v.s)) + 0.3)} strokeLinejoin="round" strokeLinecap="round" />)}
    {rv.filter((r) => ["Dnieper", "Berezina", "W. Dvina"].includes(r.n)).map((r) => { const q = P.ll(r.p[Math.floor(r.p.length * 0.55)]); return on(q[0], q[1]) && <text key={"rn" + r.n} x={F(q[0] + 6)} y={F(q[1])} fontFamily={MONO} fontStyle="italic" fontSize={F(fs * 0.8)} fill={A.slate2}>{r.n}</text>; })}
    {label && <text x={W - 24} y={Y0 + 26} textAnchor="end" fontFamily={MONO} fontSize={12} fill={A.slate} letterSpacing={2}>{label}</text>}
    {fronts.map((f, i) => <FrontLine key={"fr" + i} f={f} P={P} fs={fs} />)}
    {cities && cityList.map(([n, q, fort]) => { const [x, y] = P.ll(q); if (!on(x, y)) return null;
      return <g key={"c" + n}>{n === "Moscow" ? <><circle cx={F(x)} cy={F(y)} r={6} fill="none" stroke={A.charcoal} strokeWidth={1.6} /><circle cx={F(x)} cy={F(y)} r={2.6} fill={A.charcoal} /></> : fort ? <rect x={F(x - 3.5)} y={F(y - 3.5)} width={7} height={7} fill={A.charcoal} /> : <circle cx={F(x)} cy={F(y)} r={3} fill={A.charcoal} />}
        <text x={F(x + 7)} y={F(y - 6)} fontFamily={MONO} fontSize={F(fs)} fill={A.charcoal}>{n.toUpperCase()}</text></g>; })}
    {divs.map((d, i) => <DivBox key={"d" + i} {...d} t={t} />)}
    {extra}
    <rect width={W} height={H} fill="url(#a-lamp)" opacity={F(lampK)} />
    <Dust t={t} />
  </g>;
}
function FrontLine({ f, P, fs }: { f: Front; P: ReturnType<typeof projector>; fs: number }) {
  if (f.d <= 0) return null;
  const R = resample(f.p, 120).map(P.xy), d = "M" + R.map((q) => q.map(F).join(",")).join(" L");
  const tip = R[Math.min(R.length - 1, Math.floor(f.d * (R.length - 1)))];
  return <g opacity={F(f.op ?? 1)}>
    <path d={d} fill="none" stroke={f.col} strokeWidth={f.w} strokeLinecap="round" strokeLinejoin="round" filter="url(#a-ink)" pathLength={f.dash ? undefined : 1} strokeDasharray={f.dash ? undefined : "1 1"} strokeDashoffset={f.dash ? undefined : F(1 - f.d)} style={f.dash ? { strokeDasharray: f.dash } as any : undefined} />
    {f.d < 1 && <circle cx={F(tip[0])} cy={F(tip[1])} r={F(f.w * 1.25)} fill={f.col} filter="url(#a-ink)" />}
    {f.tag && f.d > 0.35 && <text x={F(R[Math.floor(R.length * 0.3)][0] + 12)} y={F(R[Math.floor(R.length * 0.3)][1])} fontFamily={MONO} fontWeight={700} fontSize={F(fs * 1.05)} fill={f.col}>{f.tag}</text>}
  </g>;
}
// debu di berkas lampu meja (L-A4)
function Dust({ t }: { t: number }) {
  return <g>{Array.from({ length: 34 }, (_, i) => { const x = (hash(i * 7) * W + t * (6 + 10 * hash(i * 3))) % W, y = Y0 + ((hash(i * 11) * (Y1 - Y0) - t * (3 + 5 * hash(i * 5))) % (Y1 - Y0) + (Y1 - Y0)) % (Y1 - Y0);
    return <circle key={i} cx={F(x)} cy={F(y)} r={F(0.7 + 1.4 * hash(i * 13))} fill="#fff4d8" opacity={F(0.12 + 0.25 * Math.abs(Math.sin(t * (0.8 + hash(i)) + i)))} />; })}</g>;
}
const divsAlong = (pts: LL[], n: number, P: ReturnType<typeof projector>, off: number) => {   // titik sepanjang front, digeser ke sisi Jerman (barat)
  const R = resample(pts, n + 2).slice(1, -1);
  return R.map((q, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    let nx = ty / L, ny = -tx / L; if (nx > 0) { nx = -nx; ny = -ny; } return P.xy([q[0] + nx * off, q[1] + ny * off]); });
};

// 1.2 — pola 1941/1942/1943 → 25 divisi hilang (12 dtk)
export function b12(t: number) {
  const v = vmix(V_WIDE, V_BALC, sm((t - 5.0) / 2.2)), P = projector(v);
  const yrs = [{ p: F41, t0: 1.0, tag: "1941" }, { p: F42, t0: 2.6, tag: "1942" }, { p: F43, t0: 4.2, tag: "1943" }];
  const fronts: Front[] = yrs.map((y, i) => ({ p: y.p, d: sm((t - y.t0) / 1.3), col: i < 2 ? A.charcoal : A.red, w: i < 2 ? 3.4 : 4.2, dash: i < 2 && t > yrs[i + 1].t0 ? "10 6" : undefined, op: i < 2 && t > yrs[i + 1].t0 ? 0.42 : 1, tag: y.tag }));
  const k = 9 * v.s / V_BALC.s + 3, at = divsAlong(F0, 25, P, 16);
  const divs: Div[] = at.map((q, i) => ({ at: q, k, kind: i % 6 === 3 ? "pz" : "inf", app: sm((t - 5.9 - i * 0.05) / 0.25), blink: cl((t - 7.4) / 0.8), dead: sm((t - 8.2 - i * 0.045) / 0.25) }));
  const txt = "25 DIVISIONS · ~300,000 MEN · 13 DAYS";
  return { body: <g>
    <StaffMap t={t} v={v} fronts={fronts} divs={divs} label="SCHEMATIC · ARMY GROUP CENTRE FRONTS" />
    {t > 9.9 && <g><rect x={0} y={Y1 - 92} width={W} height={60} fill={A.charcoal} opacity={F(0.9 * sm((t - 9.9) / 0.2))} />
      <text x={W / 2} y={Y1 - 52} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={A.paper} letterSpacing={1}>{typeT(t, txt, 10.1, 30)}{caretT(t, txt, 10.1, 30)}</text></g>}
  </g> };
}

// 1.3 — harapan Jerman ke selatan, balkon, Feste Plätze (12 dtk)
export function b13(t: number) {
  const v = t < 8 ? vmix(V_BALC, V_SOUTH, sm((t - 0.4) / 2.6)) : vmix(V_SOUTH, V_BALC, sm((t - 8.0) / 2.2)), P = projector(v);
  const fronts: Front[] = [{ p: F0, d: 1, col: A.red, w: 4.2, tag: "JUNE 1944" }, { p: F44S, d: sm((t - 2.6) / 1.2), col: A.red, w: 4.2 }];
  const k = 9 * v.s / V_BALC.s + 3;
  const north = divsAlong(F0, 14, P, 16).map((q, i): Div => ({ at: q, k, kind: i % 5 === 2 ? "pz" : "inf", app: 1, blink: 0, dead: 0 }));
  const south = divsAlong(F44S, 9, P, 26).map((q, i): Div => ({ at: q, k: k * 1.05, kind: i % 3 === 2 ? "inf" : "pz", app: sm((t - 3.6 - i * 0.12) / 0.3), blink: 0, dead: 0 }));
  // panah tebal "harapan Jerman" → Ukraina (kontur berongga, berkedip)
  const a0 = P.ll([53.6, 29.1]), a1 = P.ll([50.9, 27.0]), dx = a1[0] - a0[0], dy = a1[1] - a0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, wA = 22 * v.s / V_SOUTH.s;
  const grow = sm((t - 5.0) / 1.0), e = [a0[0] + dx * grow, a0[1] + dy * grow], hb = [e[0] - ux * wA * 2.2, e[1] - uy * wA * 2.2];
  const arrow = `M${F(a0[0] + nx * wA * 0.5)},${F(a0[1] + ny * wA * 0.5)} L${F(hb[0] + nx * wA * 0.5)},${F(hb[1] + ny * wA * 0.5)} L${F(hb[0] + nx * wA * 1.2)},${F(hb[1] + ny * wA * 1.2)} L${F(e[0])},${F(e[1])} L${F(hb[0] - nx * wA * 1.2)},${F(hb[1] - ny * wA * 1.2)} L${F(hb[0] - nx * wA * 0.5)},${F(hb[1] - ny * wA * 0.5)} L${F(a0[0] - nx * wA * 0.5)},${F(a0[1] - ny * wA * 0.5)} Z`;
  const blinkA = t > 6.1 && t < 8.4 && Math.floor(t * 3) % 2 ? 0.35 : 1;
  // balkon: area antara F0 dan tali busur Polotsk–Pinsk diarsir
  const bal = "M" + resample(F0, 60).map(P.xy).map((q) => q.map(F).join(",")).join(" L") + ` L${P.ll([52.0, 26.6]).map(F).join(",")} L${P.ll([55.6, 27.6]).map(F).join(",")} Z`;
  const extra = <g>
    {t > 5.0 && t < 9.2 && <g opacity={F(blinkA * (1 - sm((t - 8.6) / 0.6)))}><path d={arrow} fill={A.red} fillOpacity={0.22} stroke={A.charcoal} strokeWidth={3.4} strokeLinejoin="round" filter="url(#a-ink)" />
      <text x={F(a1[0] + 24)} y={F(a1[1] + 6)} fontFamily={MONO} fontWeight={700} fontSize={17} fill={A.charcoal}>{typeT(t, "OKH EXPECTS THE MAIN BLOW: UKRAINE", 5.6, 28)}</text></g>}
    {t > 3.9 && t < 8.8 && <text x={F(P.ll([50.2, 26.9])[0])} y={F(P.ll([50.2, 26.9])[1])} fontFamily={MONO} fontSize={14} fill={A.slate} opacity={F(sm((t - 3.9) / 0.4) * (1 - sm((t - 8.2) / 0.6)))}>PANZER RESERVES · ARMY GROUP NORTH UKRAINE</text>}
    {t > 9.0 && <path d={bal} fill="url(#a-hatch)" opacity={F(sm((t - 9.0) / 0.8))} />}
    {t > 9.4 && <text x={F(P.ll([55.95, 29.8])[0])} y={F(P.ll([55.95, 29.8])[1])} fontFamily={MONO} fontWeight={700} fontSize={18} fill={A.slate} letterSpacing={3}>{typeT(t, "THE BALCONY", 9.4, 20)}</text>}
    {FORT.map((n, i) => { const [x, y] = P.ll(CITY[n]), a = sm((t - 10.0 - i * 0.22) / 0.25); if (a <= 0) return null; const r = 13 * (1.6 - 0.6 * a);
      return <g key={n} opacity={F(a)}><circle cx={F(x)} cy={F(y)} r={F(r)} fill="none" stroke={A.red} strokeWidth={2.4} strokeDasharray="4 3" filter="url(#a-ink)" />
        <text x={F(x + 16)} y={F(y + 18)} fontFamily={MONO} fontSize={11} fill={A.red} fontWeight={700}>FESTER PLATZ</text></g>; })}
  </g>;
  return { body: <StaffMap t={t} v={v} fronts={fronts} divs={[...north, ...south]} extra={extra} label="SCHEMATIC · JUNE 1944" /> };
}

// ---------------- MODE B: tinta novel grafis ----------------
const jag = (y0: number, amp: number, seed: number, off: number, col: string, step = 14) => {   // pita hutan bergerigi (pinus)
  let d = `M${-60},${H}`; for (let x = -60 - (off % step); x <= W + 60; x += step) { const i = Math.floor((x + off) / step), h = amp * (0.5 + 0.5 * hash(i * 7 + seed));
    d += ` L${F(x)},${F(y0 - h * 0.3)} L${F(x + step * 0.5)},${F(y0 - h)} L${F(x + step)},${F(y0 - h * 0.3)}`; } return <path d={d + ` L${W + 60},${H} Z`} fill={col} />;
};
const blob = (cx: number, cy: number, r: number, seed: number, col: string, op = 1, key?: string) => {   // gumpal asap tangan (tepi bergelombang)
  let d = ""; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (0.82 + 0.3 * hash(seed * 13 + i)); d += (i ? " L" : "M") + F(cx + Math.cos(a) * rr) + "," + F(cy + Math.sin(a) * rr * 0.86); }
  return <path key={key} d={d + " Z"} fill={col} opacity={op} />;
};

// 1.1 — rel kereta di hutan malam, ledakan jauh (Rail War) (10 dtk)
export function b11(t: number) {
  const tw = Math.floor(t * 12) / 12, camX = 22 * t, L = (k: number) => camX * k, HZ = 372;
  const booms = [{ t: 1.2, x: 300, s: 1 }, { t: 4.3, x: 980, s: 0.8 }, { t: 7.0, x: 610, s: 1.1 }];
  const glow = booms.map((b) => { const a = tw - b.t; return a < 0 ? 0 : Math.exp(-a * 1.6) * (a < 0.12 ? a / 0.12 : 1); });
  const gsum = Math.min(1, glow.reduce((s0, g) => s0 + g, 0));
  const near = 8.3, an = tw - near;                              // ledakan rel jarak menengah (L2)
  const sleepers: React.ReactNode[] = [], poles: React.ReactNode[] = [];
  for (let i = -2; i < 70; i++) { const x = i * 26 - (L(1) % 26); sleepers.push(<rect key={i} x={F(x)} y={489} width={15} height={7} fill="#0b0a09" />); }
  for (let i = -1; i < 7; i++) { const x = i * 300 - (L(1) % 300) + 120; poles.push(<g key={"p" + i}><rect x={F(x)} y={300} width={6} height={196} fill="#070606" /><rect x={F(x - 18)} y={310} width={42} height={5} fill="#070606" /></g>); }
  const wires = Array.from({ length: 6 }, (_, i) => { const x0 = i * 300 - (L(1) % 300) - 180, x1 = x0 + 300; return [0, 1].map((j) => <path key={i + "w" + j} d={`M${F(x0 + 3)},${312 + j * 1} Q${F(x0 + 153)},${330 + j * 2} ${F(x1 + 3)},${312 + j * 1}`} fill="none" stroke="#070606" strokeWidth={1.2} />); });
  const railFly = an > 0 ? { x: 1010 - L(1) + 22 * near, y: 486 - 260 * an + 330 * an * an, r: -140 * an } : null;
  return { body: <g>
    {/* L4 langit flat 3 pita + cahaya ledakan di balik hutan */}
    <rect width={W} height={H} fill="#07080c" /><rect y={200} width={W} height={120} fill="#0e0f15" /><rect y={300} width={W} height={80} fill="#1b1416" />
    {booms.map((b, i) => glow[i] > 0.01 && <ellipse key={i} cx={F(b.x - L(0.12))} cy={HZ} rx={F(260 * b.s)} ry={F(150 * b.s)} fill="url(#a-glow)" opacity={F(glow[i])} />)}
    {jag(HZ + 4, 70, 3, L(0.12), "#0a0909", 12)}
    {/* L3 hutan dekat + asap hitam dari ledakan sebelumnya */}
    {booms.map((b, i) => tw > b.t + 0.3 && [0, 1, 2].map((j) => blob(b.x - L(0.3) + j * 30 + 14 * (tw - b.t), HZ - 60 - j * 46 - 16 * (tw - b.t), 34 + j * 12 + 6 * (tw - b.t), i * 5 + j + Math.floor(tw * 4) % 2, "#141113", 0.85, "s" + i + j)))}
    {jag(HZ + 40, 120, 11, L(0.3), "#050505", 22)}
    {/* L2 tanggul rel, bantalan, rel, tiang telegraf */}
    <path d={`M-20,${H} L-20,500 L${W + 20},500 L${W + 20},${H} Z`} fill="#0d0c0b" /><rect y={480} width={W} height={20} fill="#151311" />
    {poles}{wires}{sleepers}
    <rect y={484} width={W} height={4} fill="#1a1c22" /><rect y={484} width={W} height={1.4} fill="#7d8796" opacity={0.75} />
    <rect y={484} width={W} height={2} fill="#ffb060" opacity={F(0.6 * gsum)} />
    {an > -0.2 && an < 2.2 && <g>
      {an > 0 && <ellipse cx={F(1010 - L(1) + 22 * near)} cy={470} rx={F(180 + 120 * an)} ry={F(110 + 60 * an)} fill="url(#a-glow)" opacity={F(Math.exp(-an * 2.2))} />}
      {an > 0 && an < 0.25 && <path d={`M${F(1010 - L(1) + 22 * near)},486 l-40,-70 l28,22 l12,-80 l18,74 l32,-40 l-14,64 Z`} fill="#ffe3a0" />}
      {an > 0.05 && [0, 1, 2, 3].map((j) => blob(1010 - L(1) + 22 * near + (j - 1.5) * 34, 470 - 60 * Math.min(1, an) - j * 30 * an, 30 + 40 * an + j * 6, 40 + j + Math.floor(tw * 6) % 2, "#0f0d0d", 0.95, "n" + j))}
      {railFly && <rect x={F(railFly.x - 60)} y={F(railFly.y - 3)} width={120} height={6} fill="#0b0a09" transform={`rotate(${F(railFly.r)},${F(railFly.x)},${F(railFly.y)})`} />}
      {an > 0 && [0, 1, 2, 3, 4, 5].map((j) => { const vx = (hash(j * 3) - 0.5) * 420, vy = -300 - 260 * hash(j * 5), x = 1010 - L(1) + 22 * near + vx * an, y = 486 + vy * an + 520 * an * an;
        return y < H && <rect key={"ch" + j} x={F(x)} y={F(y)} width={14} height={6} fill="#0a0908" transform={`rotate(${F(400 * an * (j % 2 ? 1 : -1))},${F(x + 7)},${F(y + 3)})`} />; })}
    </g>}
    {/* unit salinan lab: Sd.Kfz. 251 (fleet v3 terukur) parkir di tanggul + 2 penjaga rel Jerman (lab/v4/infantry, gait jalan → jongkok saat ledakan dekat) */}
    <g transform={`translate(${F(330 - L(1))},500) scale(0.36)`} filter="url(#g-dawn)"><FleetVehicle S={SDKFZ251} px={0.36} /></g>
    {[0, 1].map((j) => { const x0 = 700 + j * 130 - L(1) - 34 * Math.min(tw, near), duck = sm((tw - near - 0.05) / 0.25), g = GAITS.walk, wc = wclass("kar98k"), uu = Math.min(tw, near) / g.T + j * 0.4;
      const b = duck > 0 ? solve(staticPose("crouch", "rifle", tw, j), "kar98k") : solve(gaitPose(g, uu, wc), "kar98k", gaitLift(g, uu, wc, "kar98k"));
      return <g key={"gd" + j} transform={`translate(${F(x0)},${F(490 - (duck > 0 ? 0 : b.lift * 0.58))}) scale(-0.58,0.58)`} filter="url(#g-dawn)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[j + 1])} wounds={[]} t={t} /></g>; })}
    {/* L1 rumput depan (kabur) */}
    <g filter="url(#b-fgblur)">{Array.from({ length: 22 }, (_, i) => { const x = (i * 71 - L(1.9)) % (W + 120), xx = x < -60 ? x + W + 120 : x, h = 80 + 90 * hash(i * 9), sw = 6 * Math.sin(tw * 1.3 + i);
      return <path key={i} d={`M${F(xx)},${H} Q${F(xx + 4 + sw)},${F(H - h * 0.6)} ${F(xx + 10 + 2 * sw)},${F(H - h)} L${F(xx + 14)},${H} Z`} fill="#030303" />; })}</g>
    {/* teks layar detik 0 */}
    <text x={70} y={Y0 + 70} fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={40} letterSpacing={8} fill="#e9e2cf" opacity={F(1 - sm((t - 3.2) / 0.8))}>22 JUNE 1944</text>
  </g> };
}

// parit Wehrmacht saat fajar (target trzoom); siluet tanpa simbol, tanpa wajah
export function trench(t: number) {
  const tw = Math.floor(t * 12) / 12, L = (k: number) => 8 * t * k, GY = 486;
  const b = solve(staticPose("stand", "rifle", t, 0), "kar98k"), sc = 3.4;
  const bags = Array.from({ length: 30 }, (_, i) => { const x = i * 50 - (L(1) % 50) - 40, row = i % 2; return <g key={i}><rect x={F(x)} y={GY - 26} width={54} height={26} rx={11} fill="#0d0b09" /><rect x={F(x + 25)} y={GY - 48} width={52} height={24} rx={10} fill="#0d0b09" opacity={row ? 1 : 0} /></g>; });
  return { body: <g>
    <rect width={W} height={H} fill="#262a31" /><rect y={230} width={W} height={90} fill="#4a4848" /><rect y={318} width={W} height={60} fill="#8a6c4e" />
    {jag(384, 46, 5, L(0.15), "#1d1c1d", 12)}
    {[0, 1].map((i) => <g key={i}>{[0, 1, 2, 3].map((j) => blob(330 + 560 * i - L(0.5) + j * 18 + 6 * tw, 350 - j * 42 - 4 * tw, 26 + j * 10, i * 9 + j + Math.floor(tw * 6) % 2, "#141315", 0.9, "k" + i + j))}</g>)}
    {jag(432, 34, 13, L(0.35), "#0f0f10", 16)}
    <rect y={430} width={W} height={60} fill="#16130f" />
    <g transform={`translate(${F(600 - L(1) * 0.2)},${GY + 34}) scale(${sc})`} filter="url(#g-dawn)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[1])} wounds={[]} t={t} /></g>
    {bags}
    {[150, 980].map((x, i) => <rect key={"st" + i} x={F(x - L(1))} y={GY - 110} width={9} height={110} fill="#0a0908" />)}
    <rect y={GY} width={W} height={H - GY} fill="#0a0807" />
    {/* L1 kawat berduri depan (kabur) */}
    <g filter="url(#b-fgblur)" stroke="#050404" strokeWidth={4} fill="none">{[-80, 420, 900].map((x0, i) => <g key={i}><path d={`M${F(x0 - L(1.9))},${H} L${F(x0 + 90 - L(1.9))},${H - 190} M${F(x0 + 90 - L(1.9))},${H} L${F(x0 - L(1.9))},${H - 190}`} strokeWidth={9} />
      {[0, 1, 2].map((j) => <path key={j} d={`M${F(x0 - 260 - L(1.9))},${H - 70 - j * 40} Q${F(x0 + 45 - L(1.9))},${H - 30 - j * 40} ${F(x0 + 350 - L(1.9))},${H - 70 - j * 40}`} />)}</g>)}</g>
  </g> };
}

// 1.3b — desa Belarus yang sudah terbakar, DIAM (tanpa animasi api), lalu potong ke cerobong yang tersisa (8 dtk)
export function b13b(t: number) {
  const cut = t >= 4.0, push = 1 + 0.025 * (cut ? (t - 4) / 4 : t / 4);
  const chim = [{ x: 170, s: 0.55, far: 1 }, { x: 420, s: 0.62, far: 1 }, { x: 760, s: 0.5, far: 1 }, { x: 1080, s: 0.58, far: 1 }, { x: 300, s: 1, far: 0 }, { x: 640, s: 1.18, far: 0 }, { x: 980, s: 0.92, far: 0 }];
  const C1 = (x: number, s: number, col: string, k: number) => { const h = 240 * s, w = 34 * s, base = 520; return <g key={"ch" + k}>
    <path d={`M${F(x - w / 2)},${base} L${F(x - w * 0.42)},${F(base - h)} L${F(x + w * 0.42)},${F(base - h)} L${F(x + w / 2)},${base} Z`} fill={col} />
    <rect x={F(x - w * 0.55)} y={F(base - h - 12 * s)} width={F(w * 1.1)} height={F(12 * s)} fill={col} />
    <path d={`M${F(x - w * 1.7)},${base} L${F(x - w * 0.5)},${F(base - h * 0.32)} L${F(x - w * 0.5)},${base} Z`} fill={col} /></g>; };
  const scene = <g>
    <rect width={W} height={H} fill="#3d3b38" /><rect y={250} width={W} height={120} fill="#6e655a" /><rect y={360} width={W} height={60} fill="#9a8a72" />
    {jag(420, 40, 21, 0, "#4a4741", 10)}
    {[0, 1, 2].map((i) => <g key={"sm" + i} opacity={0.75}>{[0, 1, 2, 3, 4].map((j) => blob(260 + i * 380 + j * 22, 400 - j * 52, 30 + j * 12, i * 11 + j, "#5c5852", 0.8, "q" + i + j))}</g>)}
    <rect y={510} width={W} height={H - 510} fill="#1c1916" />
    {chim.filter((c) => c.far).map((c, k) => C1(c.x, c.s, "#3a3530", k))}
    {[[200, 70], [520, 90], [860, 60], [1150, 80]].map(([x, w], i) => <path key={"bm" + i} d={`M${x},522 L${x + w},${470 + 10 * hash(i)} L${x + w + 8},${476 + 10 * hash(i)} L${x + 10},526 Z`} fill="#120f0d" />)}
    {chim.filter((c) => !c.far).map((c, k) => C1(c.x, c.s, "#110f0d", 10 + k))}
    {[90, 1210].map((x, i) => <path key={"tr" + i} d={`M${x},530 L${x + 6},300 L${x + 14},300 L${x + 18},530 Z M${x + 8},380 L${x - 30},330 L${x - 26},326 L${x + 10},370 Z`} fill="#0c0a09" />)}
    <g filter="url(#b-fgblur)">{Array.from({ length: 18 }, (_, i) => { const x = i * 77, h = 60 + 70 * hash(i * 3); return <path key={i} d={`M${x},${H} Q${x + 5},${H - h * 0.6} ${x + 11},${H - h} L${x + 15},${H} Z`} fill="#0a0908" />; })}</g>
  </g>;
  const tr = cut ? `translate(640,${H / 2}) scale(${F(1.9 * push)}) translate(-640,${-H / 2 + 60})` : `translate(${W / 2},${H / 2}) scale(${F(push)}) translate(${-W / 2},${-H / 2})`;
  return { body: <g transform={tr}>{scene}</g> };
}

// ---------------- TRANSISI ----------------
// A→B Blueprint-to-Reality Zoom: zoom ke simbol divisi/kota → garis skema terisi hitam pekat + lumpur → silang-larut ke siluet MODE B
export function trzoom(t: number, target: "trench" | "village") {
  const tgt: LL = target === "trench" ? [55.12, 30.55] : KHATYN, Bfn = target === "trench" ? trench : b13b;
  const z = sm((t - 0.3) / 2.4), v: View = { lo: V_BALC.lo + (tgt[1] - V_BALC.lo) * sm(z * 1.6), la: V_BALC.la + (tgt[0] - V_BALC.la) * sm(z * 1.6), s: V_BALC.s * Math.pow(140, Math.pow(z, 1.5)) };
  const P = projector(v), [bx, by] = P.ll(tgt), k = 11 * v.s / V_BALC.s;
  const fill = sm((t - 1.3) / 0.9), mud = sm((t - 1.6) / 0.9), xB = sm((t - 2.6) / 0.9);
  const sym = target === "trench" ? <g><DivBox at={[bx, by]} k={k} kind="inf" app={1} blink={0} dead={0} t={t} />
      <rect x={F(bx - 0.85 * k)} y={F(by - 0.55 * k)} width={F(1.7 * k)} height={F(1.1 * k)} fill="#0d0c0b" opacity={F(fill)} /></g>
    : <g><circle cx={F(bx)} cy={F(by)} r={F(k * 0.5)} fill="none" stroke={A.charcoal} strokeWidth={F(Math.max(1.5, k * 0.06))} /><circle cx={F(bx)} cy={F(by)} r={F(k * 0.5)} fill="#0d0c0b" opacity={F(fill)} />
      <text x={F(bx + k * 0.6)} y={F(by - k * 0.4)} fontFamily={MONO} fontSize={F(Math.min(60, 12 * k / 11))} fill={A.charcoal} opacity={F(1 - fill)}>KHATYN</text></g>;
  const B = Bfn(Math.max(0, t - 2.6));
  return { body: <g>
    {xB < 1 && <g><StaffMap t={t} v={v} fronts={[{ p: F0, d: 1, col: A.red, w: 4.2 * Math.min(3, v.s / V_BALC.s) }]} extra={sym} />
      <rect width={W} height={H} fill="#24190f" filter="url(#a-mud)" opacity={F(0.55 * mud)} />
      <rect width={W} height={H} fill="#0d0c0b" opacity={F(sm((t - 2.0) / 0.6))} /></g>}
    {xB > 0 && <g opacity={F(xB)} transform={`translate(${W / 2},${H / 2}) scale(${F(1.08 - 0.08 * xB)}) translate(${-W / 2},${-H / 2})`}>{B.body}</g>}
  </g> };
}
// B→A Artillery Flash Wipe: kilatan putih menelan adegan, pudar ke peta dengan front sudah runtuh puluhan–ratusan km ke barat
export function trflash(t: number, Bscene: (u: number) => { body: React.ReactNode }) {
  const fT = 1.8, wht = t < fT ? 0 : t < fT + 0.15 ? (t - fT) / 0.15 : t < 2.6 ? 1 : 1 - sm((t - 2.6) / 1.0);
  const v: View = { lo: 28.6, la: 54.0, s: 1.12 }, P = projector(v);
  const after = t > 2.6;
  const ghost = divsAlong(F0, 14, P, 16).map((q): Div => ({ at: q, k: 9, kind: "inf", app: 1, blink: 0, dead: 1 }));
  const A0 = resample(F0, 9).slice(1, -1), A8 = resample(F8, 9).slice(1, -1);
  const arrows = A0.map((a, i) => { const p = P.xy(a), q = P.xy(A8[i]), d = sm((t - 3.7 - i * 0.08) / 0.9), e = [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d];
    return d > 0 && <g key={i}><line x1={F(p[0])} y1={F(p[1])} x2={F(e[0])} y2={F(e[1])} stroke={A.red} strokeWidth={2.4} strokeDasharray="7 5" /><path d={`M${F(e[0])},${F(e[1])} l11,-6 l0,12 Z`} fill={A.red} /></g>; });
  return { body: <g>
    {!after && Bscene(t + 2.7).body}
    {after && <StaffMap t={t} v={v} divs={ghost} label="SCHEMATIC · FRONT, EARLY JULY 1944"
      fronts={[{ p: F0, d: 1, col: A.grey, w: 2.6, op: 0.7, tag: "22 JUNE", dash: "8 6" }, { p: F8, d: sm((t - 3.1) / 1.1), col: A.red, w: 4.6, tag: "EARLY JULY" }]} extra={<g>{arrows}</g>} />}
    <rect width={W} height={H} fill="#fffaf0" opacity={F(wht)} />
  </g> };
}

// 1.4 — flash-forward ANIMASI NYAMBUNG (koreksi Nanda 7 Des: tanpa kartu/papan). Semua unit = salinan lab:
// ML-20 (lab/v4/artillery specs) · T-34 terukur (pack v3 t34_obr42, roda & track berputar via poseSide) · Il-2 (lab/v4/aircraft PLANES)
// · StuG III G + Sd.Kfz. 251 (fleet v3 terukur) · Pz IV H (pustaka src/ww2) · infanteri/tawanan (lab/v4/infantry, gait jalan/lari).
// Shot A 0–5,2: satu pan panjang (baterai → kolom T-34 + infanteri → Il-2 menembak RS-82 → kolom Jerman terbakar).
// Shot B 5,2–8,0: Moskow 17 Jul 1944, kolom tawanan (tanpa helm, tanpa senjata, tanpa wajah) + pengawal + truk penyiram.
// 8,0–9,2 radio pecah/statis (R-01) → 9,2 peta bersih + judul I. THE LIE.
const B14_SU = { body: "#4c5236", side: "#56603e", gear: "#24261a", tyre: "#17180f", hi: "#7d8656", link: "#2d2f20" };
const lib = (id: string, col: string, dist: number) => { const v = VEHICLES.find((q) => q.id === id)!; setWheelDist(dist); const n = <g data-u={"lib:" + id} data-upm={LIB_UPM[id]}>{col === "faction" ? <LibPainted id={id} draw={v.draw} /> : v.draw(col)}</g>; setWheelDist(0); return n; };
const boom = (x: number, y: number, a: number, k: number, key: string, tw: number) => {   // ledakan 2D: kilat bintang (2 frame) + gumpal api → asap hitam on twos
  if (a < 0 || a > 2.6) return null; const ph = Math.floor(tw * 12) % 2;
  return <g key={key}>
    {a < 0.5 && <ellipse cx={F(x)} cy={F(y - 20 * k)} rx={F(220 * k)} ry={F(150 * k)} fill="url(#a-glow)" opacity={F(1 - a / 0.5)} />}
    {a < 0.17 && <path d={`M${F(x)},${F(y - 150 * k)} l${F(26 * k)},${F(90 * k)} l${F(80 * k)},${F(-40 * k)} l${F(-50 * k)},${F(70 * k)} l${F(90 * k)},${F(40 * k)} l${F(-110 * k)},${F(10 * k)} l${F(-30 * k)},${F(30 * k)} l${F(-40 * k)},${F(-30 * k)} l${F(-110 * k)},${F(-10 * k)} l${F(90 * k)},${F(-40 * k)} l${F(-60 * k)},${F(-70 * k)} l${F(90 * k)},${F(40 * k)} Z`} fill="#ffe7a8" stroke="#f08a2a" strokeWidth={F(6 * k)} />}
    {a > 0.08 && a < 1.0 && [0, 1, 2].map((j) => blob(x + (j - 1) * 30 * k, y - (40 + 70 * a + j * 20) * k, (40 + 50 * a) * k, 70 + j * 3 + ph, j === 1 ? "#f2a33a" : "#c8571f", F(1 - a), key + "f" + j))}
    {a > 0.3 && [0, 1, 2, 3].map((j) => blob(x + (j - 1.5) * 34 * k + 30 * a * k, y - (90 + 120 * a + j * 34) * k, (50 + 46 * a + j * 8) * k, 90 + j * 5 + ph, "#15120f", F(0.92 * Math.min(1, (2.6 - a) / 0.8)), key + "s" + j))}
  </g>;
};
const fire = (x: number, y: number, k: number, key: string, tw: number, t: number) => { const ph = Math.floor(tw * 12);   // api kendaraan terbakar + kolom asap hitam
  return <g key={key}>{[0, 1, 2, 3, 4].map((j) => blob(x + (hash(j * 7 + ph) - 0.5) * 30 * k + 22 * j * k, y - (60 + j * 60 + 26 * ((t * 0.8 + j * 0.2) % 1)) * k, (34 + j * 14) * k, j * 11 + ph % 3, "#151210", 0.9, key + "c" + j))}
    {[0, 1, 2].map((j) => blob(x + (j - 1) * 18 * k, y - (24 + 10 * hash(ph * 3 + j)) * k, (20 + 8 * hash(ph + j)) * k, 200 + j + ph % 2, j === 1 ? "#ffd27a" : "#e2742a", 0.95, key + "f" + j))}</g>; };
export function b14(t: number) {
  const tw = Math.floor(t * 12) / 12;
  if (t < 5.2) {   // ---------------- SHOT A: pan panjang dari baterai ke kolom Jerman ----------------
    const camX = 1000 * sm(t / 5.2), L = (p: number) => -camX * p, HZ = 404, bg: React.ReactNode[] = [], mid: React.ReactNode[] = [], near: React.ReactNode[] = [], fx: React.ReactNode[] = [], top: React.ReactNode[] = [];
    // baterai ML-20 (bidang dekat), tembak tak serempak
    const ml = BY_ID.ml20, GK = 0.34;   // = skala tank bidang dekat (audit skala: 0,28 dulu → meriam 21 % terlalu kecil vs T-34 const ml = BY_ID.ml20, GK = 0.28; kru)
    [[150, [0.25, 2.6]], [520, [0.75, 3.15]]].forEach(([gx, fires]: any, i) => { const x = gx + L(1), y = 628, elev = ml.elev + (i ? -4 : 3), st = gunState(ml, t, fires, elev), mz = muzzle(ml, elev, st.rec), mx = x + mz[0] * GK, my = y - mz[1] * GK;
      near.push(<g key={"g" + i} transform={`translate(${F(x)},${F(y)}) scale(${GK})`} filter="url(#ink2d)"><GunView S={ml} t={t} fires={fires} elev={elev} showFlash={false} /></g>);
      fires.forEach((f: number, j: number) => { const a = tw - f; if (a < 0 || a > 2.4) return;
        if (a < 0.12) fx.push(<g key={`mf${i}${j}`}><ellipse cx={F(mx)} cy={F(my)} rx={F(260)} ry={F(170)} fill="url(#a-glow)" opacity={F(1 - a / 0.12)} /><path d={`M${F(mx)},${F(my - 18)} l90,14 l-60,4 l80,22 l-110,6 Z`} fill="#ffd77a" stroke="#f2a03a" strokeWidth={4} transform={`rotate(${F(-elev)},${F(mx)},${F(my)})`} /></g>);
        [0, 1, 2].forEach((q) => fx.push(blob(mx + (30 + 60 * a) * (1 + q * 0.6), my - (14 * a + q * 10) * 2, (20 + 40 * a + q * 7) * 1.4, i * 9 + j * 3 + q + (Math.floor(tw * 6) % 2), "#3a332c", F(0.85 * (1 - a / 2.4)), `ms${i}${j}${q}`))); });
      // kru ML-20 BERDIRI (sungsang 152 mm pada elevasi tembak ±1,6 m dari tanah → pengisi tegak, lengan setinggi dada), skala SAMA dengan meriam (GK):
      // pengisi di belakang sungsang, pembawa peluru 46 kg di belakangnya, penembak di sisi kiri cradle. Tersentak 1,5 cm saat tembak.
      const elevNow = elev, brX = -160 * Math.cos(elevNow * Math.PI / 180);
      [[brX - 55, 0, { tor: 8, hN: 6, kN: 6, hF: -10, kF: 8, armN: { m: "fk", s: 85, e: 25 }, armF: { m: "fk", s: 75, e: 30 } }],
       [brX - 150, 1, { tor: 14, hN: 22, kN: 18, hF: -14, kF: 12, armN: { m: "fk", s: 60, e: 70 }, armF: { m: "fk", s: 50, e: 80 } }],
       [-20, 2, { tor: 4, hN: 4, kN: 4, hF: -6, kF: 6, armN: { m: "fk", s: 40, e: 60 }, armF: { m: "fk", s: 30, e: 50 } }]].forEach(([dx, c, ps]: any) => {
        const flin = fires.some((f: number) => t - f > 0 && t - f < 0.3) ? 1.5 : 0, b = solve({ ...P0, ...ps, tor: ps.tor + 2 * Math.sin(t * 2 + c + i) } as any, "mosin");
        near.push(<g key={`cr${i}${c}`} transform={`translate(${F(x + dx * GK)},${F(y - b.lift * GK + flin)}) scale(${GK})`} filter="url(#ink2d)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[c])} wounds={[]} t={t} /></g>); }); });
    // kolom T-34-85 (pack fleet terukur dari referensi Nanda 7 Des) dengan FISIKA KERAS (phys2d): mulai dari diam, akselerasi lambat
    // (a 50–55 cm/s²), hull jongkok saat akselerasi & menukik saat rem (pegas-peredam), track tenggelam 5 cm di lumpur + gumpal lumpur.
    // Tank tengah #1 = doktrin "short halt": rem 1,3 dtk → berhenti → tembak 2,0 (urutan frame Dio: kilat 2 f, recoil 35 cm, suspensi, debu, asap).
    const tanks = [{ x0: 600, y: 548, px: 0.2, par: 0.6, D: { t0: 0.5, a: 50, vmax: 260 } }, { x0: 900, y: 552, px: 0.2, par: 0.6, D: { t0: 0.2, a: 55, vmax: 260, tBrake: 1.3, d: 160 }, fire: 2.0 },
      { x0: 740, y: 612, px: 0.34, par: 1, D: { t0: 0.0, a: 55, vmax: 280 } }, { x0: 1130, y: 616, px: 0.34, par: 1, D: { t0: 0.7, a: 50, vmax: 280 } }];
    // 8 Des (Dio): tank #2 bidang dekat melindas bibir kawah 30 cm (hidung naik, melambat, menghantam turun); semua tank bergetar
    // 1–2 px terikat jarak tempuh; recoil 1 frame mundur / 6 frame balik; hull bereaksi 1 frame setelah tembak.
    const CRATER: Bump[] = [{ x: 520, h: 30, w: 90 }];   // depan menyentuh s≈145 (t≈2,3), titik berat lewat puncak s≈520 (t≈4,3) → hantaman
    tanks.forEach((k: any, i) => { const rideK = i === 2 ? rideOver(t, (u) => drive(u, k.D).v, CRATER, 330, -340) : null;
      const m0 = drive(t, k.D), m = rideK ? { ...m0, s: rideK.s } : m0, fs = k.fire !== undefined ? fireSeq(t, k.fire) : null;
      const pitch = hullPitch(t, (u) => drive(u, k.D).acc, { kicks: k.fire !== undefined ? [{ t: k.fire + 1 / FPS, w: FIRE_KICK }] : [] }) + (rideK?.pitch ?? 0);
      const x = k.x0 + m.s * k.px + L(k.par), y = k.y + 5 * k.px - (rideK?.hC ?? 0) * k.px + groundJitter(m.s, i, k.par < 1 ? 1 : 1.5), ink = k.par < 1 ? mid : near;
      if (rideK) { const bx = k.x0 + L(k.par);   // bibir kawah di dunia (tank mulai di pusat 0)
        ink.push(<path key="crater" d={`M${F(bx + 460 * k.px)},${F(k.y + 8)} ` + Array.from({ length: 16 }, (_, q) => { const xw = 475 + q * 6; return `L${F(bx + xw * k.px)},${F(k.y + 5 * k.px - bumpH(xw, CRATER) * k.px)}`; }).join(" ") + ` L${F(bx + 580 * k.px)},${F(k.y + 8)} Z`} fill="#2c241b" />);
        const sa = rideK.slamAt > 0 ? t - rideK.slamAt : -1;
        if (sa > 0 && sa < 0.9) for (let q = 0; q < 9; q++) { const u = sa / 0.9, dir = hash(q * 7) < 0.5 ? -1 : 1; fx.push(<circle key={`sl${q}`} cx={F(x + (150 + 120 * hash(q)) * k.px + dir * 90 * u * k.px * 3)} cy={F(k.y - 170 * u * (1 - u) * (0.5 + hash(q * 5)))} r={F(3 + 3 * hash(q * 3))} fill="#3a2e20" />); }
        if (sa > 0 && sa < 1.3) fx.push(<ellipse key="slamdust" cx={F(x + 220 * k.px)} cy={F(k.y)} rx={F(40 + 80 * sa)} ry={F(8 + 12 * sa)} fill="#8a7656" opacity={F(0.55 * (1 - sa / 1.3))} />); }
      ink.push(<g key={"t" + i} filter="url(#ink2d)"><g transform={`translate(${F(x)},${F(y)}) scale(${k.px})`}><FleetVehicle S={T3485} px={k.px} rig={{ roll: m.s, pitch, recoil: fs?.recoil ?? 0, flash: fs?.flash }} /></g></g>);
      // lumpur menutup 5 cm bawah track (bukan mengambang), gumpal dilempar dari fender belakang sebanding kecepatan
      ink.push(<path key={"mud" + i} d={`M${F(x - 320 * k.px)},${F(y + 2)} ` + Array.from({ length: 12 }, (_, q) => `L${F(x - 320 * k.px + q * 58 * k.px)},${F(y - 5 * k.px - 3 * hash(i * 31 + q))}`).join(" ") + ` L${F(x + 320 * k.px)},${F(y + 6)} Z`} fill="#2c241b" />);
      mudClods(t, m.v, i * 97, hash).forEach((c, q) => fx.push(<circle key={`cl${i}_${q}`} cx={F(x - 300 * k.px + c.dx * k.px)} cy={F(y - 60 * k.px - c.dy * k.px)} r={F(c.r * k.px * 2)} fill="#3a2e20" opacity={F(1 - c.a * 0.5)} />));
      if (m.v > 20) for (let d = 0; d < 3; d++) fx.push(blob(x - 330 * k.px - d * 40 * k.px * 3, k.y - 10 - d * 8, (16 + d * 10) * k.px * 3 * Math.min(1, m.v / 200), i * 7 + d + (Math.floor(tw * 6) % 2), "#8a7656", (0.5 - d * 0.12) * Math.min(1, m.v / 200), `dt${i}${d}`));
      if (fs && fs.dust >= 0) [-1, 1].forEach((sd) => fx.push(<ellipse key={`sw${i}${sd}`} cx={F(x + sd * (200 + 420 * fs.dust) * k.px)} cy={F(y - 6)} rx={F((60 + 160 * fs.dust) * k.px)} ry={F((14 + 26 * fs.dust) * k.px)} fill="#8a7656" opacity={F(0.55 * (1 - fs.dust))} />));
      if (fs && fs.smoke >= 0) { const g = T3485.gun; [0, 1, 2].forEach((q) => fx.push(blob(x + (g.x1 + 30 + 120 * fs.smoke + q * 40) * k.px, y - (g.h + 20 * fs.smoke + q * 14) * k.px, (14 + 40 * fs.smoke + q * 6) * k.px * 1.6, 300 + q + i, "#bdb5a3", F(0.5 * (1 - fs.smoke)), `ms_t${i}${q}`))); }
    });
    // infanteri Soviet lari di belakang tank (gait run, Mosin)
    for (let i = 0; i < 6; i++) { const g = GAITS.run, wc = wclass("mosin"), u = t / g.T + i * 0.31, b = solve(gaitPose(g, u, wc), "mosin", gaitLift(g, u, wc, "mosin")), r = i % 2, x = 560 + i * 120 + 150 * t + L(r ? 0.6 : 1) - (r ? 0 : 60), y = r ? 556 : 640, k = r ? 0.2 : 0.34;
      (r ? mid : near).push(<g key={"inf" + i} transform={`translate(${F(x)},${F(y - b.lift * k)}) scale(${k})`} filter="url(#ink2d)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[i % 4])} wounds={[]} t={t} /></g>); }
    // kolom Jerman di jalan (bidang tengah): StuG III G + Sd.Kfz. 251 + StuG IV (semua fleet terukur, cat lab asli), menghadap kiri. Pz IV pustaka dibuang (skala pustaka 58,5 sat/m ≠ fleet → 20 % kebesaran)
    const DE = [{ wx: 1330, kind: "stug", hit: 3.05 }, { wx: 1560, kind: "251", hit: 3.15 }, { wx: 1790, kind: "stug4", hit: 2.2 }];
    DE.forEach((d, i) => { const x = d.wx + L(0.6), y = 546, burnt = tw > d.hit + 0.1, filt = burnt ? "url(#b-burnt)" : undefined;
      const veh = <g transform={`translate(${F(x)},${y}) scale(${-0.2},0.2)`}><FleetVehicle S={d.kind === "stug" ? STUG3G : d.kind === "stug4" ? STUG4 : SDKFZ251} px={0.2} /></g>;
      mid.push(<g key={"de" + i} filter="url(#ink2d)"><g filter={filt}>{veh}</g></g>);
      if (burnt) fx.push(fire(x + 40, y - 40, 0.6, "fi" + i, tw, t));
      const bm = boom(x + 30, y - 10, tw - d.hit, 0.8, "bm" + i, tw); if (bm) fx.push(bm); });
    // Il-2 menyapu rendah dari kiri, RS-82 lepas 2,95/3,05 → jatuh 3,4/3,5 di kolom
    // Il-2 "tank terbang": lurus, rendah, stabil (phys2d.levelFlight) — tanpa goyang, sudut tetap = arah lintasan. RS-82 lepas 2,6/2,7 → kena 3,05/3,15.
    const sp = PLANES.find((p) => p.id === "il2")!, ilT0 = 1.5, ilVX = 880, ilY0 = 232, ilVY = 22, ilP = (u: number) => ({ x: -220 + ilVX * (u - ilT0), y: ilY0 + ilVY * (u - ilT0) }), ilDeg = Math.atan2(ilVY, ilVX) * 180 / Math.PI;
    if (t > ilT0 && t < ilT0 + 2.2) { const P = ilP(t), k = 11.5;
      // jejak knalpot tipis di belakang (garis terbang), getaran sayap frekuensi tinggi, piringan baling-baling transparan (plane.tsx)
      const tr = exhaustTrail((u) => { const Q = ilP(u); return { x: Q.x - 0.32 * sp.len * k * Math.cos(ilDeg * Math.PI / 180), y: Q.y - 0.32 * sp.len * k * Math.sin(ilDeg * Math.PI / 180) - 4 }; }, t, ilT0, 12, 0.045);
      tr.forEach((q, j) => j && top.push(<line key={"ex" + j} x1={F(tr[j - 1].x)} y1={F(tr[j - 1].y)} x2={F(q.x)} y2={F(q.y)} stroke="#5d564c" strokeWidth={F(q.w)} strokeLinecap="round" opacity={F(q.a)} />));
      top.push(<g key="il2" transform={`translate(${F(P.x)},${F(P.y + 0.4 * Math.sin(t * 2 * Math.PI * 13))}) rotate(${F(ilDeg + wingVib(t, 1))}) scale(${-k},${k}) translate(${F(-sp.len * 0.5)},0.6)`}><Plane sp={sp} t={t} rpm={2200} uid="il2b" /></g>); }
    [[2.6, 0], [2.7, 1]].forEach(([r0, j]) => { const a = t - r0; if (a < 0 || a > 0.45) return; const S0 = ilP(r0), tg = DE[j].wx + L(0.6) + 30, tgy = 536, e = a / 0.45, rx = S0.x + (tg - S0.x) * e, ry = S0.y + 20 + (tgy - S0.y - 20) * e;
      top.push(<g key={"rs" + j}><line x1={F(S0.x + (tg - S0.x) * Math.max(0, e - 0.3))} y1={F(S0.y + 20 + (tgy - S0.y - 20) * Math.max(0, e - 0.3))} x2={F(rx)} y2={F(ry)} stroke="#d8d0bc" strokeWidth={5} strokeLinecap="round" opacity={0.75} /><circle cx={F(rx)} cy={F(ry)} r={6} fill="#ffd27a" /></g>); });
    if (t > 2.35 && t < 2.9) for (let q = 0; q < 6; q++) { const sx = 1180 + L(0.6) + q * 46; if (Math.floor(tw * 12 + q) % 3 === 0) fx.push(<ellipse key={"vy" + q} cx={F(sx)} cy={546 + 8 * hash(q)} rx={12} ry={5} fill="#a78a5c" />); }
    const sh = Math.max(0, ...[2.2, 3.05, 3.15].map((h) => { const a = t - h; return a > 0 && a < 0.35 ? 1 - a / 0.35 : 0; }), ...[0.25, 0.75, 2.0, 2.6, 3.15].map((h) => { const a = t - h; return a > 0 && a < 0.3 ? 0.8 * (1 - a / 0.3) : 0; }));
    const shx = sh * sh * 6 * Math.sin(t * 83), shy = sh * sh * 4 * Math.sin(t * 71 + 1);
    bg.push(<g key="bg"><rect width={W} height={H} fill="#1f2533" /><rect y={220} width={W} height={110} fill="#5a4448" /><rect y={322} width={W} height={52} fill="#c47a4a" /><rect y={370} width={W} height={40} fill="#e6a468" />
      {jag(HZ + 4, 30, 17, -L(0.15), "#2a221b", 11)}<rect y={HZ} width={W} height={H - HZ} fill="#3a3024" /><rect y={500} width={W} height={H - 500} fill="#332a1f" /><rect y={530} width={W} height={26} fill="#4a3d2c" /><rect y={580} width={W} height={H - 580} fill="#261f17" />
      {jag(470, 20, 29, -L(0.4), "#2c241c", 9)}</g>);
    const wipe = t > 4.7 ? sm((t - 4.7) / 0.5) : 0;
    return { body: <g transform={`translate(${F(shx + W / 2)},${F(shy + H / 2)}) scale(1.02) translate(${-W / 2},${-H / 2})`}>
      <g transform="translate(0,-48)">{bg}<g data-band="b14-mid">{mid}</g><g data-band="b14-near">{near}</g>{fx}{top}</g>
      <g filter="url(#b-fgblur)">{Array.from({ length: 20 }, (_, i) => { const xx = ((i * 83 + L(1.8)) % (W + 160) + W + 160) % (W + 160) - 80, hh = 60 + 70 * hash(i * 9), sw = 5 * Math.sin(tw * 1.4 + i);
        return <path key={i} d={`M${F(xx)},${H} Q${F(xx + 4 + sw)},${F(H - hh * 0.6)} ${F(xx + 10 + 2 * sw)},${F(H - hh)} L${F(xx + 14)},${H} Z`} fill="#0a0806" />; })}</g>
      {wipe > 0 && [0, 1, 2, 3, 4, 5].map((j) => blob(1000 - j * 200 * wipe, 380 + (j % 2) * 120, 160 + 500 * wipe, 300 + j, "#121010", F(Math.min(1, wipe * 1.6)), "wp" + j))}
    </g> };
  }
  if (t < 8.0) {   // ---------------- SHOT B: Moskow, kolom tawanan + pengawal + truk penyiram ----------------
    const u = t - 5.2, camX = 30 * u, L = (p: number) => -camX * p, nodes: React.ReactNode[] = [];
    const blocks = (y0: number, par: number, col: string, win: string, seed: number, hh: number) => Array.from({ length: 9 }, (_, i) => { const w = 180 + 90 * hash(i * 3 + seed), x = ((i * 230 + L(par)) % 2070 + 2070) % 2070 - 300, h = hh * (0.75 + 0.4 * hash(i * 7 + seed));
      return <g key={seed + "b" + i}><rect x={F(x)} y={F(y0 - h)} width={F(w)} height={F(h + 4)} fill={col} />{Array.from({ length: Math.floor(h / 34) }, (_, r) => Array.from({ length: Math.floor(w / 30) }, (_, c) => <rect key={r * 40 + c} x={F(x + 10 + c * 30)} y={F(y0 - h + 14 + r * 34)} width={12} height={18} fill={win} />))}</g>; });
    const ranks = [{ y: 478, k: 0.36, filt: "url(#a-silM)" }, { y: 516, k: 0.44, filt: "url(#ink2d)" }, { y: 560, k: 0.52, filt: "url(#ink2d)" }];
    ranks.forEach((R, ri) => { for (let c = 0; c < 22; c++) { const x = 1500 - c * 52 * R.k / 0.27 - 46 * u * R.k / 0.27 + (hash(ri * 40 + c) - 0.5) * 14 - ri * 18; if (x < -60 || x > W + 60) continue;
      const g = GAITS.walk, wc = wclass("kar98k"), uu = u * 0.9 + c * 0.17 + ri * 0.29, pose = { ...gaitPose(g, uu, wc), hold: null, tor: 14, head: 12, armN: { m: "fk", s: 8 * Math.sin(uu * 6.28), e: 12 }, armF: { m: "fk", s: -8 * Math.sin(uu * 6.28), e: 12 } } as any, b = solve(pose, "kar98k", gaitLift(g, uu, wc, "kar98k"));
      nodes.push(<g key={`p${ri}_${c}`} transform={`translate(${F(x)},${F(R.y - b.lift * R.k)}) scale(${-R.k},${R.k})`} filter={R.filt}><ManFigure b={b} kit={KIT.de(SKIN_TONES[(ri + c) % 4])} wounds={[]} t={t} noHelmet /></g>); }
      if (ri === 2) [0, 1].forEach((e) => { const x = 1180 - e * 560 - 46 * u * 1.9, g = GAITS.walk, wc = wclass("mosin"), uu = u * 0.9 + e * 0.5, b = solve(gaitPose(g, uu, wc), "mosin", gaitLift(g, uu, wc, "mosin"));
        nodes.push(<g key={"esc" + e} transform={`translate(${F(x)},${F(584 - b.lift * 0.56)}) scale(-0.56,0.56)`} filter="url(#ink2d)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[e + 1])} wounds={[]} t={t} /></g>); }); });
    const tx = W + 260 - 70 * Math.max(0, u - 0.6), wetX = tx + 120;
    const truck = <g key="trk" transform={`translate(${F(tx)},572) scale(-0.9,0.9)`} filter="url(#ink2d)">{lib("zis5_truck", "faction", 70 * Math.max(0, u - 0.6) / 0.9)}<rect x={-128} y={-82} width={140} height={48} rx={24} fill="#4c5040" /></g>;
    return { body: <g>
      <rect width={W} height={H} fill="#b8b6ae" /><rect y={260} width={W} height={150} fill="#c9c6bb" />
      {blocks(400, 0.15, "#8f8c84", "#7c7972", 1, 200)}{blocks(456, 0.35, "#6c6a63", "#55534d", 5, 260)}
      <rect y={456} width={W} height={H - 456} fill="#5f5d57" /><rect y={466} width={W} height={120} fill="#77756e" />
      {wetX < W && <rect x={F(wetX)} y={466} width={F(W - wetX + 40)} height={120} fill="#4a4945" opacity={0.85} />}
      {nodes}{truck}
      {wetX < W && Array.from({ length: 14 }, (_, j) => <line key={"sp" + j} x1={F(tx + 80)} y1={566} x2={F(tx + 80 + 30 + 40 * hash(j + Math.floor(tw * 12)))} y2={F(566 + 6 + 10 * hash(j * 3))} stroke="#d8dde0" strokeWidth={1.4} opacity={0.7} />)}
      <g filter="url(#b-fgblur)">{Array.from({ length: 26 }, (_, i) => { const x = i * 52 + 10 * hash(i), y = Y1 - 40 - 30 * hash(i * 5) + 2 * Math.sin(t * 2 + i); return <g key={"cw" + i} fill="#1d1c1a"><circle cx={F(x)} cy={F(y)} r={F(20 + 4 * hash(i))} /><rect x={F(x - 34)} y={F(y + 14)} width={68} height={120} rx={26} /></g>; })}</g>
      <text x={70} y={Y1 - 30} fontFamily={MONO} fontWeight={700} fontSize={22} letterSpacing={4} fill="#efe9da" opacity={F(sm(u / 0.4) * (1 - sm((u - 2.4) / 0.4)))}>MOSCOW · 17 JULY 1944</text>
    </g> };
  }
  const s = t - 8;                                                // R-01: radio pecah → statis → peta bersih + judul
  if (s < 1.2) return { body: <g><rect width={W} height={H} fill="#111" />{Array.from({ length: 90 }, (_, k) => <rect key={k} x={0} y={F(Y0 + hash(k * 7 + Math.floor(s * 24) * 131) * (Y1 - Y0))} width={W} height={F(1 + 4 * hash(k * 3 + Math.floor(s * 24)))} fill="#d8d4c8" opacity={F(0.15 + 0.5 * hash(k + Math.floor(s * 24) * 17))} />)}</g> };
  const tt = "I. THE LIE";
  return { body: <StaffMap t={t} v={V_BALC} fronts={[{ p: F0, d: 1, col: A.red, w: 4.2 }]} cities={false}
    extra={<text x={W / 2} y={H / 2 + 16} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={56} letterSpacing={10} fill={A.charcoal}>{typeT(t, tt, 9.5, 12)}</text>} /> };
}

// ======================= SC-04 2D: baterai artileri fajar, FORMASI SELANG-SELING (checkerboard / staggered) =======================
// Koreksi Nanda 7 Des: bukan satu baris memanjang. 3 baris kedalaman (= 3 bidang multiplane, skala tetap per bidang), tiap baris
// digeser setengah jarak dari baris di depannya (pola •  •  • / • • / •  •  •), jarak & sudut elevasi tidak seragam.
// Unit: ML-20 152 mm (baris dekat & tengah) + M-30 122 mm (baris jauh), dari specs riset lab/v4/artillery. Urutan mekanis jujur:
// tembak → recoil → kunci sungsang dibuka → selongsong kuningan KOSONG keluar & jatuh ke lumpur (ML-20 = isian terpisah).

const ROWS = [
  { id: "m30", k: 0.12, y: 446, n: 5, sp: 270, x0: 90, par: 0.36, col: "url(#g-haze3)", base: 1.6 },
  { id: "ml20", k: 0.19, y: 500, n: 4, sp: 380, x0: 90 + 190, par: 0.6, col: "url(#g-haze2)", base: 1.25 },
  { id: "ml20", k: 0.31, y: 604, n: 3, sp: 600, x0: 120, par: 1.0, col: "url(#g-dawn)", base: 0.9 } ];   // 8 Des: cat lab asli + grade cahaya (bukan siluet)
export function art2d(t: number) {
  const tw = Math.floor(t * 12) / 12, camX = 46 * sm(t / 10), L = (p: number) => -camX * p, HZ = 418;
  const nodes: React.ReactNode[] = [], fx: React.ReactNode[] = []; let shake = 0;
  ROWS.forEach((R, ri) => {
    const S = BY_ID[R.id];
    for (let i = 0; i < R.n; i++) {
      const h = (s: number) => hash(ri * 97 + i * 13 + s);
      const x = R.x0 + i * R.sp + (h(1) - 0.5) * 0.3 * R.sp + L(R.par), y = R.y + (h(2) - 0.5) * 10 * R.k / 0.115;
      const elev = S.elev + (h(3) - 0.5) * 7, flip = false;
      const fires = [0, 3.2, 6.4].map((o) => R.base + o + (x + camX * R.par) / W * 1.1 + 0.35 * h(4 + o));
      const st = gunState(S, t, fires, elev), mz = muzzle(S, elev, st.rec), mx = x + mz[0] * R.k, my = y - mz[1] * R.k;
      nodes.push(<g key={`g${ri}_${i}`} transform={`translate(${F(x)},${F(y)}) scale(${F(R.k)})`}><g filter={R.col}><GunView S={S} t={t} fires={fires} elev={elev} showFlash={false} /></g></g>);
      fires.forEach((fr, j) => { const a = tw - fr; if (a < 0 || a > 3.2) return;
        if (ri === 2 && a < 0.35) shake = Math.max(shake, (1 - a / 0.35));
        if (a < 0.12) fx.push(<g key={`fl${ri}${i}${j}`}><ellipse cx={F(mx)} cy={F(my)} rx={F(900 * R.k)} ry={F(600 * R.k)} fill="url(#a-glow)" opacity={F(1 - a / 0.12)} />
          <path d={`M${F(mx)},${F(my - 60 * R.k)} L${F(mx + 260 * R.k)},${F(my - 10 * R.k)} L${F(mx + 90 * R.k)},${F(my)} L${F(mx + 300 * R.k)},${F(my + 40 * R.k)} L${F(mx)},${F(my + 50 * R.k)} Z`} fill="#ffd77a" stroke="#f2a03a" strokeWidth={F(14 * R.k)} transform={`rotate(${F(-elev)},${F(mx)},${F(my)})`} /></g>);
        [0, 1, 2].forEach((q) => fx.push(blob(mx + (70 + 160 * a) * R.k * (1 + q * 0.6), my - (40 * a + q * 30) * R.k * 2, (60 + 120 * a + q * 20) * R.k * 1.6, ri * 50 + i * 7 + j * 3 + q + (Math.floor(tw * 6) % 2), ri === 2 ? "#3a332c" : ri === 1 ? "#5a4c42" : "#7a6556", F(0.85 * (1 - a / 3.2)), `sm${ri}${i}${j}${q}`)));
        if (a < 1.2) fx.push(<ellipse key={`du${ri}${i}${j}`} cx={F(x + 80 * R.k)} cy={F(y)} rx={F((200 + 600 * a) * R.k)} ry={F((30 + 60 * a) * R.k)} fill={ri === 2 ? "#4f3f2c" : "#6e5a44"} opacity={F(0.7 * (1 - a / 1.2))} />);
        // selongsong kosong: sungsang dibuka 1,3 dtk setelah tembak, selongsong jatuh + cipratan lumpur (hanya baris dekat)
        if (ri === 2) { const [bx, by] = barrelPt(S, elev, -S.barrel.bk + 15, 0), d = a - 1.3, X0 = x + bx * R.k, Y0b = y - by * R.k;
          if (d > 0 && d < 1.6) { const yy = Math.min(y - 4, Y0b + 380 * d * d), land = Y0b + 380 * d * d >= y - 4, xx = X0 - 60 * Math.min(d, 0.5);
            fx.push(<rect key={`cs${i}${j}`} x={F(xx - 4)} y={F(yy - 14)} width={8} height={22} rx={2} fill="#b08a3a" stroke="#14110d" strokeWidth={1.2} transform={`rotate(${F(land ? 82 : -40 * d)},${F(xx)},${F(yy)})`} />);
            if (land) { const e = d - Math.sqrt((y - 4 - Y0b) / 380); [0, 1, 2, 3].forEach((m) => { const vx = (m - 1.5) * 40, ee = Math.min(e, 0.4); fx.push(<circle key={`mc${i}${j}${m}`} cx={F(xx + vx * ee)} cy={F(y - 6 - 90 * ee + 300 * ee * ee)} r={2.6} fill="#2b2118" opacity={F(1 - e / 0.4)} />); }); } } }
      });
      if (ri === 2) {   // kru: pengisi jongkok di sungsang + pembawa peluru + juru bidik di roda elevasi
        // 8 Des: kru BERDIRI. Sungsang ML-20 pada elevasi tembak ±1,6 m dari tanah → pengisi tegak (lengan ke depan setinggi dada),
        // pembawa peluru 46 kg (badan condong, lengan memeluk), juru bidik berdiri di roda elevasi kiri. Kaki di tanah: y − lift·k.
        const POSE = [{ ...P0, tor: 8, hN: 6, kN: 6, hF: -10, kF: 8, armN: { m: "fk", s: 85, e: 25 }, armF: { m: "fk", s: 75, e: 30 } },
          { ...P0, tor: 14, hN: 22, kN: 18, hF: -14, kF: 12, armN: { m: "fk", s: 60, e: 70 }, armF: { m: "fk", s: 50, e: 80 } },
          { ...P0, tor: 6, hN: 4, kN: 4, hF: -6, kF: 6, armN: { m: "fk", s: 40, e: 55 + 20 * Math.sin(t * 5 + i) }, armF: { m: "fk", s: 30, e: 50 } }] as any[];
        const flinch = fires.some((f) => t - f > 0 && t - f < 0.3) ? 1.5 : 0, brX = -160 * Math.cos(elev * Math.PI / 180);
        [[brX - 55, 0], [brX - 150, 1], [-20, 2]].forEach(([dx, p], c) => { const b = solve({ ...POSE[p], tor: POSE[p].tor + 2 * Math.sin(t * 1.3 + c + i) }, "mosin");
          nodes.push(<g key={`cr${i}${c}`} transform={`translate(${F(x + dx * R.k)},${F(y - b.lift * R.k + flinch)}) scale(${F(R.k)})`} filter="url(#g-dawn)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[c])} wounds={[]} t={t} /></g>); });
      }
    }
    if (ri === 0) nodes.push(jag(470, 16, 31, -L(0.45), "#3b2b25", 9));
  });
  const shx = shake * shake * 7 * Math.sin(t * 83), shy = shake * shake * 5 * Math.sin(t * 71 + 1);
  return { body: <g transform={`translate(${F(shx + W / 2)},${F(shy + H / 2)}) scale(1.02) translate(${-W / 2},${-H / 2})`}>
    <rect width={W} height={H} fill="#1b2231" /><rect y={230} width={W} height={110} fill="#4d3c44" /><rect y={330} width={W} height={60} fill="#c4744a" /><rect y={385} width={W} height={40} fill="#e6a066" />
    {Array.from({ length: 18 }, (_, i) => { const per = 1.5 + 1.3 * hash(i * 19), ph = ((tw - 0.8 - 2 * hash(i * 23)) % per + per) % per; return tw > 0.8 && ph < 0.1 && <ellipse key={"hz" + i} cx={F(40 + 1200 * hash(i * 29) + L(0.1))} cy={HZ - 2} rx={18} ry={7} fill="#ffd9a0" opacity={F(1 - ph / 0.1)} />; })}
    {jag(HZ + 6, 34, 7, -L(0.15), "#231d17", 11)}
    <rect y={HZ + 4} width={W} height={H - HZ} fill="#2f281f" /><rect y={470} width={W} height={H - 470} fill="#29231b" /><rect y={540} width={W} height={H - 540} fill="#1d1812" />
    {nodes}{fx}
    <g filter="url(#b-fgblur)">{Array.from({ length: 20 }, (_, i) => { const xx = ((i * 83 + L(1.8)) % (W + 160) + W + 160) % (W + 160) - 80, hh = 70 + 80 * hash(i * 9), sw = 5 * Math.sin(tw * 1.4 + i);
      return <path key={i} d={`M${F(xx)},${H} Q${F(xx + 4 + sw)},${F(H - hh * 0.6)} ${F(xx + 10 + 2 * sw)},${F(H - hh)} L${F(xx + 14)},${H} Z`} fill="#0a0806" />; })}
      <g transform={`translate(${F(60 + L(1.8))},${H - 70})`}>{[0, 1, 2].map((j) => <rect key={j} x={j * 44} y={-28 - (j === 1 ? 26 : 0)} width={42} height={26} fill="#0d0b08" />)}</g></g>
  </g> };
}

// ======================= SC-02 2D: tank tiruan (papan) di padang Ukraina, formasi tidak rapi + REVERSE SHOT =======================
// 2D murni tidak bisa "memutar kamera" → reveal lewat potong ke sudut balik (reverse angle): sisi belakang = triplek, reng, tiang penyangga.
// Papan bergambar T-34 = T-34 TERUKUR pack riset v3 (t34_obr42 + refs, "hatch+cupola"), bukan siluet pustaka umum. Jaring kamuflase ditarik regu (KIT.su).
const T34G2 = solveSide(t34Input(T34SPEC as any, "hatch+cupola"));
const TB_NEAR = { body: "#4a4b34", side: "#55573c", gear: "#25251a", tyre: "#1a1a14", hi: "#77784f", link: "#2f2f22" }, TB_FAR = { body: "#6b6a4c", side: "#727152", gear: "#4a4a38", tyre: "#3c3c30", hi: "#8a8a66", link: "#545440" };
const LibVeh2 = ({ id, col = "#3e4030" }: { id: string; col?: string }) => { const v = VEHICLES.find((x) => x.id === id)!; setWheelDist(0); return <g transform="scale(0.02)">{v.draw(col)}</g>; };
const BROWS = [{ k: 8.5, y: 404, n: 7, sp: 165, x0: 40, par: 0.35 }, { k: 14, y: 436, n: 5, sp: 250, x0: 40 + 125, par: 0.6 }, { k: 24, y: 512, n: 3, sp: 430, x0: 60, par: 1 }];
export function tb2d(t: number) {
  const rev = t >= 5.4, u = rev ? t - 5.4 : t, camX = (rev ? -1 : 1) * 40 * sm(u / 5), L = (p: number) => -camX * p, tw = Math.floor(t * 12) / 12;
  const items: React.ReactNode[] = [];
  BROWS.forEach((R, ri) => { for (let i = 0; i < R.n; i++) {
    const h = (s: number) => hash(ri * 71 + i * 17 + s), lean = (h(2) - 0.5) * 5 + (ri === 2 && i === 1 ? 7 : 0);
    let x = R.x0 + i * R.sp + (h(1) - 0.5) * 0.35 * R.sp; if (rev) x = W - x; x += L(R.par);
    const y = R.y + (h(3) - 0.5) * 8 * R.k / 14;
    const pose = poseSide(T34G2, 0);
    const face = <g transform={`rotate(${F(lean)},${F(x)},${F(y)})`}>
      {!rev ? <SideVehicle g={T34G2} pose={pose} x={x} y={y} px={R.k / 100} />
        : <g><g filter="url(#b-ply)"><SideVehicle g={T34G2} pose={pose} x={x} y={y} px={R.k / 100} flip /></g>
            <g transform={`translate(${F(x)},${F(y)}) scale(${F(R.k)})`}>
            {[-1.6, -0.9].map((yy, q) => <rect key={q} x={-2.9} y={yy} width={5.8} height={0.12} fill="#6e5434" />)}
            {[-2.2, 0, 2.2].map((xx, q) => <rect key={"v" + q} x={xx} y={-2.3} width={0.12} height={2.3} fill="#6e5434" />)}
            <rect x={-0.06} y={-2.1} width={0.14} height={3.0} fill="#4c3a24" transform="rotate(38)" /></g></g>}
    </g>;
    items.push(<g key={`b${ri}${i}`} filter="url(#ink2d)">{!rev && ri === 2 && i === 1 && <rect x={F(x - 30)} y={F(y - 2.2 * R.k)} width={5} height={F(2.4 * R.k)} fill="#2c2a1e" transform={`rotate(-30,${F(x)},${F(y)})`} />}{face}</g>);
  } });
  // regu menarik jaring (shot A) / satu prajurit memukul pasak (shot B)
  const crew = !rev ? [0, 1, 2].map((c) => { const xx = 380 + c * 70 + 22 * sm(u / 5) * 4 + L(1), b = solve({ ...P0, tor: 30, hN: 35, kN: 40, hF: -20, kF: 20, armN: { m: "fk", s: 75, e: 10 }, armF: { m: "fk", s: 70, e: 15 } } as any, "mosin");
      return <g key={"n" + c} transform={`translate(${F(xx)},${F(522 + c * 4)}) scale(${F(-0.33)},0.33)`} filter="url(#ink2d)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[c])} wounds={[]} t={t} noHelmet={c === 1} /></g>; })
    : [<g key="hm" transform={`translate(${F(540 + L(1))},526) scale(0.33)`} filter="url(#ink2d)"><ManFigure b={solve({ ...P0, tor: 35, hN: 40, kN: 50, armN: { m: "fk", s: 120 - 110 * Math.abs(Math.sin(tw * 4)), e: 20 }, armF: { m: "fk", s: 60, e: 30 } } as any, "mosin")} kit={KIT.su(SKIN_TONES[2])} wounds={[]} t={t} noHelmet /></g>];
  const netX = 470 + 70 * sm(u / 5) + L(1);
  return { body: <g>
    <rect width={W} height={H} fill="#a9b3b8" /><rect y={260} width={W} height={130} fill="#cfcbb8" /><rect y={360} width={W} height={36} fill="#dcd8c8" />
    {jag(396, 16, rev ? 41 : 3, -L(0.15), "#7d7f6a", 9)}
    <rect y={394} width={W} height={H - 394} fill="#9a8a64" /><rect y={450} width={W} height={H - 450} fill="#8a7a54" /><rect y={540} width={W} height={H - 540} fill="#6c5e3e" />
    {items}
    {!rev && <g><path d={`M${F(netX - 220)},${F(512 - 48)} Q${F(netX - 110)},${F(500)} ${F(netX)},${F(520)} L${F(netX - 30)},530 Q${F(netX - 140)},525 ${F(netX - 250)},${F(512 - 10)} Z`} fill="url(#b-net)" stroke="#3f3e24" strokeWidth={2} />
      {[0, 1, 2].map((c) => <line key={c} x1={F(netX)} y1={520} x2={F(380 + c * 70 + 88 * sm(u / 5) + L(1))} y2={F(480 + c * 4)} stroke="#3f3e24" strokeWidth={1.6} />)}</g>}
    {crew}
    <g filter="url(#b-fgblur)">{Array.from({ length: 22 }, (_, i) => { const xx = ((i * 67 + L(1.8)) % (W + 140) + W + 140) % (W + 140) - 70, hh = 50 + 60 * hash(i * 5 + (rev ? 3 : 0)), sw = 6 * Math.sin(tw * 1.6 + i);
      return <path key={i} d={`M${F(xx)},${H} Q${F(xx + 4 + sw)},${F(H - hh * 0.6)} ${F(xx + 9 + 2 * sw)},${F(H - hh)} L${F(xx + 13)},${H} Z`} fill="#4a4128" />; })}</g>
  </g> };
}
