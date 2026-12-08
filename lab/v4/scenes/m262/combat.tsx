// Me 262 · adegan MODE B (tinta tempur di langit) — 2D murni, realistic animation.
// Gerak spasial selalu ber-easing (eio/eout/ein/sm). Balkenkreuz tidak digambar pada skala ini (siluet).
import React from "react";
import { W, H, F, P, c01, seg, eio, ein, eout, sm, lerp, nz, rng, smooth, poly, Draw, Typed, Paper, Note, Plane, clouds, CloudLayer, Sky, Caption, INK, DIM, RED, AMBER, MONO, NIGHT } from "./kit";
import { planform } from "./blueprint";
type At = (w: string, n?: number, d?: number) => number;
export type Scene = (t: number, at: At, L: number) => JSX.Element;
const LX = 70;
const PRU = "#7f97ab";

/** asap tipis + getaran panas di belakang nacelle Jumo (x,y = hidung) */
export function JetWake({ x, y, k, t, o = 1, len = 260, flip = false }: { x: number; y: number; k: number; t: number; o?: number; len?: number; flip?: boolean }) {
  const fx = flip ? -1 : 1, ex = x - fx * 6.9 * k, ey = y + 0.45 * k;
  return <g opacity={F(o)}>
    <path d={`M${F(ex)},${F(ey - 0.15 * k)} L${F(ex - fx * len)},${F(ey - 0.5 * k + nz(t, 1) * 3)} L${F(ex - fx * len)},${F(ey + 0.6 * k + nz(t, 2) * 3)} L${F(ex)},${F(ey + 0.15 * k)} Z`} fill="#8b8f92" opacity={0.18} filter="url(#blur6)" />
    <ellipse cx={F(ex - fx * 0.6 * k)} cy={F(ey)} rx={F(0.9 * k)} ry={F(0.22 * k)} fill="#fff" opacity={0.08} filter="url(#haze)" />
  </g>;
}
/** peluru penjejak: garis pendek bergerak dari a ke b, ph 0..1 */
export function Tracers({ a, b, t, t0, t1, n = 6, col = "#ffd28a", w = 2, rate = 9, len = 0.06 }: { a: P; b: P; t: number; t0: number; t1: number; n?: number; col?: string; w?: number; rate?: number; len?: number }) {
  if (t < t0 || t > t1 + 0.4) return null;
  const out: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const born = t0 + i / rate; if (born > t1 || t < born) continue;
    const p = (t - born) / 0.35; if (p > 1) continue;
    const k0 = c01(p - len), k1 = c01(p);
    out.push(<line key={i} x1={F(lerp(a[0], b[0], k0))} y1={F(lerp(a[1], b[1], k0))} x2={F(lerp(a[0], b[0], k1))} y2={F(lerp(a[1], b[1], k1))} stroke={col} strokeWidth={w} opacity={F(1 - p * 0.6)} strokeLinecap="round" />);
  }
  return <g>{out}</g>;
}
/** gelap lembut atas & bawah agar teks terbaca di atas awan */
export const Scrim = ({ top = 0.55, bot = 0.7 }: { top?: number; bot?: number }) => <g>
  <defs><linearGradient id="scrB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={1} /></linearGradient></defs>
  <rect x={-20} y={H - 210} width={W + 40} height={230} fill="url(#scrB)" opacity={bot} />
  <rect x={-20} y={-20} width={W + 40} height={170} fill="url(#scrB)" opacity={top} transform={`rotate(180 ${W / 2} 65)`} />
</g>;
const Flash = ({ x, y, r, o }: { x: number; y: number; r: number; o: number }) => o > 0 ? <g opacity={F(o)}><circle cx={F(x)} cy={F(y)} r={F(r * 2.2)} fill="url(#glow)" /><circle cx={F(x)} cy={F(y)} r={F(r * 0.5)} fill="#fff3d6" /></g> : null;
/** desaturasi seluruh adegan (k 0..1) */
const Desat = ({ k, children }: { k: number; children: React.ReactNode }) => <g>
  <defs><filter id={"ds" + Math.round(k * 20)}><feColorMatrix type="saturate" values={String(F(1 - 0.85 * k))} /></filter></defs>
  <g filter={k > 0.02 ? `url(#ds${Math.round(k * 20)})` : undefined}>{children}</g></g>;
/** formasi B-17 (kotak bertingkat), drift pelan */
const BOX: [number, number, number][] = [[0, 0, 1], [-70, 26, 0.95], [-70, -24, 0.95], [-150, 50, 0.9], [-150, 4, 0.9], [-150, -46, 0.88], [-235, 30, 0.85], [-235, -18, 0.85], [-320, 56, 0.8], [-320, 8, 0.8], [-405, 36, 0.76], [-480, 62, 0.72]];
export function Formation({ x, y, s, t, op = 1, col = "#1a1d21", rim = 0.14 }: { x: number; y: number; s: number; t: number; op?: number; col?: string; rim?: number }) {
  return <g opacity={F(op)}>{BOX.map(([dx, dy, z], i) => <Plane key={i} g="b17" x={x + dx * s} y={y + dy * s + nz(t * 0.05, i) * 2} k={2.2 * s * z} col={col} rim={rim} t={t} op={F(0.6 + 0.4 * z)} />)}</g>;
}

// ---------- B02 · langit kosong, siluet jet, angka, lalu desaturasi
export const B02: Scene = (t, at) => {
  const cl1 = clouds(2, 14, 520, 140, 60, 140), cl2 = clouds(5, 10, 600, 120, 90, 180);
  const ds = eio(seg(t, at("did not change"), at("did not change") + 1.6));
  const jx = lerp(300, 760, eio(seg(t, 0.4, at("Messerschmitt") + 1))), jy = 330 + Math.sin(t * 0.7) * 6;
  const k = lerp(14, 20, eio(seg(t, at("Messerschmitt") - 0.5, at("Messerschmitt") + 1.5)));  // momen kunci: dekat
  return <Desat k={ds}>
    <Sky id="skyHi" />
    <CloudLayer cs={cl2} off={t * 40} op={0.35} />
    <Formation x={1180 - t * 4} y={170} s={0.42} t={t} op={F(0.85 * seg(t, at("formation") - 0.5, at("formation") + 0.5))} col="#2a2f35" rim={0.08} />
    <JetWake x={jx} y={jy} k={k} t={t} />
    <Plane g="me262" x={jx} y={jy} k={k} t={t} col={NIGHT} rim={0.22} />
    <CloudLayer cs={cl1} off={t * 110} op={0.5} />
    <Scrim />
    <Typed x={LX} y={92} s="NO PROPELLERS" t={t} t0={at("no propellers")} size={18} />
    <Typed x={LX} y={124} s="A RISING HOWL, NOT A DRONE" t={t} t0={at("rising")} size={16} c={DIM} />
    <Typed x={LX} y={H - 120} s="≈ 870 km/h" t={t} t0={at("eight hundred")} size={30} bold c={AMBER} />
    <Typed x={LX} y={H - 84} s="BEST ALLIED PISTON FIGHTERS ≈ 700 km/h" t={t} t0={at("best")} size={16} />
    <Typed x={W - 60} y={92} s="MESSERSCHMITT Me 262" t={t} t0={at("Messerschmitt")} size={20} bold anchor="end" />
    <Typed x={W - 60} y={124} s="FIRST JET FIGHTER IN COMBAT" t={t} t0={at("first jet")} size={15} anchor="end" />
    <Typed x={640} y={H - 40} s="IT DID NOT CHANGE THE OUTCOME OF THE WAR" t={t} t0={at("did not change")} size={20} bold anchor="middle" c="#e6b8a6" />
  </Desat>;
};

// ---------- B12 · Galland, Mei 1943, di atas awan
export const B12: Scene = (t, at, L) => {
  const cl1 = clouds(11, 16, 470, 160, 70, 160), cl2 = clouds(13, 12, 560, 140, 100, 200);
  const p = eio(seg(t, 0.3, L - 0.3)), jx = lerp(-80, 1420, p), jy = 300 - 60 * Math.sin(p * Math.PI) + Math.sin(t) * 4;
  return <g>
    <Sky id="sky" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${900 + i * 90},-20 L${700 + i * 160},720 L${760 + i * 160},720 L${960 + i * 90},-20 Z`} fill="#fff4dc" opacity={0.05} />)}
    <CloudLayer cs={cl2} off={t * 60} op={0.4} />
    <JetWake x={jx} y={jy} k={16} t={t} />
    <Plane g="me262" x={jx} y={jy} k={16} t={t} rot={-4 * Math.cos(p * Math.PI)} col="#20252a" rim={0.3} />
    <CloudLayer cs={cl1} off={t * 160} op={0.55} />
    <Scrim />
    <Caption s="MAY 1943 · PROTOTYPE TEST FLIGHT" t={t} t0={0.3} />
    <Typed x={LX} y={H - 150} s="ADOLF GALLAND · GENERAL OF FIGHTERS" t={t} t0={at("Galland")} size={17} />
    <Typed x={LX} y={H - 112} s={"\"AS IF ANGELS WERE PUSHING\""} t={t} t0={at("angels") - 0.3} size={24} bold c={AMBER} cps={22} />
    <Typed x={LX} y={H - 74} s="RECOMMENDATION: BUILD IT. AS A FIGHTER." t={t} t0={at("blunt")} size={17} />
    <Typed x={W - 60} y={92} s="WHAT CAME NEXT IS STILL ARGUED ABOUT" t={t} t0={at("argued")} size={15} c={DIM} anchor="end" />
  </g>;
};

// ---------- B13b · Mosquito di atas Munich
export const B13b: Scene = (t, at, L) => {
  const cl = clouds(21, 18, 520, 160, 70, 170), clT = clouds(23, 10, 610, 100, 120, 220);
  const ca = at("chased"), es = at("escaped");
  const mx = 760 + Math.sin(t * 0.4) * 10, my = 300 + 170 * ein(seg(t, es - 0.6, es + 1.6)) + Math.sin(t * 0.8) * 4;
  const mrot = 22 * sm(seg(t, es - 0.6, es + 0.4)) * (1 - 0.4 * seg(t, es + 1, es + 2));
  const jx = lerp(-140, 470, eout(seg(t, ca - 2, ca + 2.2))) + 60 * eio(seg(t, es, es + 2)), jy = lerp(230, 290, eio(seg(t, ca - 2, ca + 2)));
  return <g>
    <Sky id="skyHi" />
    <CloudLayer cs={cl} off={t * 90} op={0.45} />
    <Plane g="mosquito" x={mx} y={my} k={13} t={t} rot={mrot} col={PRU} rim={0.25} />
    {t > ca - 2 && <><JetWake x={jx} y={jy} k={13} t={t} /><Plane g="me262" x={jx} y={jy} k={13} t={t} col="#1d2226" rim={0.22} /></>}
    <CloudLayer cs={clT} off={t * 140} op={0.7} light="#e3e6e8" />
    <Scrim />
    <Caption s="LATE JULY 1944 · HIGH OVER MUNICH" t={t} t0={0.3} />
    <Typed x={LX} y={H - 120} s="RAF MOSQUITO · UNARMED RECONNAISSANCE" t={t} t0={at("unarmed")} size={17} c="#cfe0ea" />
    <Typed x={LX} y={H - 86} s="ONE OF THE FASTEST ALLIED AIRCRAFT" t={t} t0={at("quickest")} size={16} />
    <Typed x={LX} y={H - 52} s="THE CREW ESCAPED · THEIR REPORT: THE JET IS REAL" t={t} t0={es + 0.4} size={17} c={AMBER} />
  </g>;
};

// ---------- B17 · tinggi = pemburu, rendah = sasaran
export const B17: Scene = (t, at) => {
  const tn = at("Ten"), sw = seg(t, tn - 0.35, tn + 0.35), hi = t < tn;
  const dip = 1 - Math.sin(Math.PI * sw);
  const sp = at("spooled");
  const rpm = c01(0.15 + 0.75 * sm(seg(t, sp, sp + 6)));
  if (hi) {
    const cl = clouds(31, 18, 560, 120, 60, 130);
    const jx = 640 + Math.sin(t * 0.5) * 12, jy = 260 + Math.sin(t * 0.9) * 5;
    return <g opacity={F(dip)}>
      <Sky id="skyHi" />
      <CloudLayer cs={cl} off={t * 260} op={0.55} />
      <JetWake x={jx} y={jy} k={18} t={t} len={420} />
      <Plane g="me262" x={jx} y={jy} k={18} t={t} col="#1b1f23" rim={0.22} />
      <g opacity={F(seg(t, sp, sp + 0.5))}>
        <rect x={LX} y={78} width={300} height={14} fill="none" stroke={INK} strokeWidth={1} />
        <rect x={LX} y={78} width={F(300 * rpm)} height={14} fill={AMBER} opacity={0.8} />
        <Typed x={LX} y={116} s="JUMO THRUST BUILDS SLOWLY" t={t} t0={sp} size={14} />
      </g>
      <Typed x={LX} y={H - 90} s="TAKE-OFF & LANDING: CANNOT ACCELERATE AWAY" t={t} t0={at("take-off")} size={16} />
      <Typed x={LX} y={H - 54} s="ABOVE 20,000 FT: A HUNTER" t={t} t0={at("Above")} size={20} bold c={AMBER} />
    </g>;
  }
  const p = seg(t, tn, tn + 9), jx = lerp(220, 860, eout(p)), jy = lerp(360, 470, eio(p));
  const trees = rng(7); const T = Array.from({ length: 40 }, (_, i) => ({ x: i * 36 + trees() * 20, h: 20 + trees() * 26 }));
  return <g opacity={F(dip)}>
    <Sky id="skyLow" sun={false} />
    <g transform={`translate(${F(-((t - tn) * 30) % 36)} 0)`}>{T.map((q, i) => <ellipse key={i} cx={q.x} cy={560 - q.h * 0.4} rx={22} ry={q.h} fill="#262a22" />)}</g>
    <rect x={-20} y={560} width={W + 40} height={180} fill="#3a3d36" />
    <path d="M-20,600 L1300,590 L1300,640 L-20,660 Z" fill="#55584f" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={F(((i * 150 - (t - tn) * 40) % 1500 + 1500) % 1500 - 100)} y={618} width={60} height={4} fill="#d8d4c6" opacity={0.6} />)}
    <JetWake x={jx} y={jy} k={20} t={t} len={180} />
    <Plane g="me262" x={jx} y={jy} k={20} t={t} rot={2} gear={1} col="#1b1f23" rim={0.18} />
    <Typed x={LX} y={92} s="10 m ABOVE THE RUNWAY · WHEELS DOWN" t={t} t0={tn + 0.4} size={18} />
    <Typed x={LX} y={126} s="HEAVY · SLOW · CANNOT RUN" t={t} t0={at("heavy")} size={18} c="#e6b8a6" />
    <Typed x={640} y={H - 40} s="SLOWEST WHEN MOST EXPOSED" t={t} t0={at("Allies")} size={22} bold c={AMBER} anchor="middle" />
  </g>;
};

// ---------- B17b · aturan: jangan adu belok (diagram jejak di langit)
export const B17b: Scene = (t, at) => {
  const ru = at("rule"), tu = at("turn"), fa = at("falcon"), mo = at("moment");
  // jejak P-51: lingkaran rapat; jet: garis lurus menukik
  const pc: P = [520, 360], R = 120;
  const pP = (k: number): P => [pc[0] + R * Math.cos(-Math.PI / 2 + k * Math.PI * 3.4), pc[1] + R * Math.sin(-Math.PI / 2 + k * Math.PI * 3.4) * 0.55];
  const kp = sm(seg(t, tu - 0.5, tu + 7));
  const pts = Array.from({ length: 60 }, (_, i) => pP(kp * i / 59));
  const jA: P = [120, 140], jB: P = [1180, 560], kj = eio(seg(t, fa, fa + 3.5));
  const jet: P = [lerp(jA[0], jB[0], kj), lerp(jA[1], jB[1], kj)];
  // salah: jet ikut belok (ghost merah) setelah "moment"
  const kg = sm(seg(t, mo, mo + 3));
  const g0: P = [lerp(jA[0], jB[0], 0.42), lerp(jA[1], jB[1], 0.42)];
  const gp = Array.from({ length: 30 }, (_, i) => { const a = (i / 29) * kg * Math.PI * 1.2; return [g0[0] + 150 * Math.sin(a), g0[1] - 150 * (1 - Math.cos(a)) * 0.6] as P; });
  return <g>
    <Sky id="skyHi" sun={false} />
    <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#gridS)" opacity={0.5} />
    {kp > 0 && <path d={poly(pts, false)} fill="none" stroke="#cfe0ea" strokeWidth={2.2} strokeDasharray="6 5" />}
    {kp > 0 && (() => { const a = pts[59], b = pts[57]; return <g transform={`translate(${F(a[0])} ${F(a[1])}) rotate(${F(Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI)})`}><path d="M10,0 L-8,-7 L-4,0 L-8,7 Z" fill="#cfe0ea" /></g>; })()}
    <Typed x={F(pc[0] - 60)} y={F(pc[1] + R * 0.55 + 40)} s="PISTON FIGHTER: TURNS TIGHTER" t={t} t0={tu} size={14} c="#cfe0ea" />
    {kj > 0 && <><Draw d={`M${jA[0]},${jA[1]} L${F(jet[0])},${F(jet[1])}`} p={1} w={3} c={AMBER} />
      <g transform={`translate(${F(jet[0])} ${F(jet[1])}) rotate(${F(Math.atan2(jB[1] - jA[1], jB[0] - jA[0]) * 180 / Math.PI)})`}><path d="M14,0 L-10,-9 L-5,0 L-10,9 Z" fill={AMBER} /></g></>}
    {kg > 0 && <path d={poly(gp, false)} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="4 6" opacity={0.85} />}
    {kg > 0.6 && <Typed x={F(g0[0] + 160)} y={F(g0[1] - 120)} s="SLOWS DOWN → ADVANTAGE GONE" t={t} t0={mo + 1.8} size={14} c="#e6b8a6" />}
    <Typed x={LX} y={84} s="JET PILOTS' RULE: NEVER GET DRAWN INTO A TURNING FIGHT" t={t} t0={ru} size={17} bold />
    <Typed x={LX} y={H - 60} s="FIGHT LIKE A FALCON: DIVE · STRIKE · KEEP GOING" t={t} t0={fa} size={19} c={AMBER} />
    <Note s="TACTICAL DIAGRAM · SCHEMATIC" t={t} t0={1} />
  </g>;
};

// ---------- B24 · serangan ke formasi pembom
export const B24: Scene = (t, at) => {
  const cl = clouds(41, 14, 560, 140, 70, 160);
  const be = at("behind"), cf = at("close"), fi = at("fire"), es = at("escape");
  const fx = 820, fy = 330;                                              // pusat formasi
  // jet: muncul kiri-atas, menukik, datar, menutup jarak, lewat dan pergi
  const p1 = eio(seg(t, be - 0.6, cf + 0.4)), p2 = eout(seg(t, cf + 0.4, fi + 0.8)), p3 = ein(seg(t, es - 0.2, es + 2.2));
  const jx = lerp(-160, 280, p1) + lerp(0, 330, p2) + lerp(0, 1100, p3);
  const jy = lerp(120, 360, p1) + lerp(0, 10, p2) - lerp(0, 120, p3);
  const rot = 20 * Math.sin(Math.PI * c01(p1 * 1.3)) * (1 - p2) - 6 * p3;
  const gunsT0 = fi + 0.2;
  const target: P = [fx - 80, fy + 20];
  return <g>
    <Sky id="sky" />
    <CloudLayer cs={cl} off={t * 50} op={0.45} />
    <Formation x={fx + 200} y={fy - 20} s={1.15} t={t} col="#1b1e22" />
    <Tracers a={[jx, jy - 4]} b={target} t={t} t0={gunsT0} t1={gunsT0 + 0.9} n={9} rate={10} w={2.6} />
    {[0, 1, 2].map((i) => <Flash key={i} x={target[0] + i * 18 - 10} y={target[1] - 6 + i * 8} r={9} o={F(Math.sin(Math.PI * seg(t, gunsT0 + 0.35 + i * 0.12, gunsT0 + 0.75 + i * 0.12)))} />)}
    {/* penembak pembom: tracer selalu tertinggal di belakang jet */}
    {[0, 1, 2, 3].map((i) => { const tt = t - 0.35 - i * 0.12; const lagX = lerp(-160, 280, eio(seg(tt, be - 0.6, cf + 0.4))) + lerp(0, 330, eout(seg(tt, cf + 0.4, fi + 0.8))) + lerp(0, 1100, ein(seg(tt, es - 0.2, es + 2.2)));
      return <Tracers key={i} a={[fx + 120 - i * 70, fy - 30 + i * 18]} b={[lagX - 60, jy + 20 + i * 10]} t={t} t0={cf + 0.2 + i * 0.3} t1={es + 1.5} n={14} rate={5} col="#fff0c0" w={1.4} />; })}
    <JetWake x={jx} y={jy} k={12} t={t} len={300} />
    <Plane g="me262" x={jx} y={jy} k={12} t={t} rot={rot} col="#15191c" rim={0.2} />
    <Scrim />
    <Typed x={LX} y={84} s="ATTACK FROM BEHIND · HIGH SPEED · DIVE, THEN LEVEL" t={t} t0={be} size={16} />
    <Typed x={LX} y={116} s="ONE SHORT BURST, THEN AWAY" t={t} t0={at("short")} size={16} c={AMBER} />
    <Typed x={LX} y={H - 50} s="GUNNERS: SECONDS TO TRACK A TARGET THIS FAST" t={t} t0={at("gunners")} size={17} />
  </g>;
};

// ---------- B25 · roket R4M: cetak biru rak, lalu salvo menyebar
export const B25: Scene = (t, at) => {
  const ra = at("racks"), fi = at("Fired into"), sw = seg(t, fi - 0.35, fi + 0.35), dip = 1 - Math.sin(Math.PI * sw);
  if (t < fi) {
    const wing = (sx: number): P[] => [[640, 300], [640 + sx * 520, 340], [640 + sx * 520, 372], [640, 400]];
    return <g opacity={F(dip)}>
      <Paper t={t} />
      <Typed x={LX} y={84} s="EARLY 1945 · NEW WEAPON" t={t} t0={0.4} size={18} />
      <Draw d={poly(wing(-1))} p={eout(seg(t, 0.6, 2))} />
      <Draw d={poly(wing(1))} p={eout(seg(t, 0.6, 2))} />
      <Draw d="M640,250 L640,460" p={eout(seg(t, 0.8, 1.8))} w={1} c={DIM} />
      {[-1, 1].map((sx) => Array.from({ length: 12 }, (_, i) => { const x = 640 + sx * (190 + (i % 6) * 26), y = 352 + Math.floor(i / 6) * 22, o = eout(seg(t, ra + i * 0.05, ra + 0.4 + i * 0.05));
        return <g key={sx + "_" + i} opacity={F(o)}><rect x={x - 3} y={y} width={6} height={44} fill={INK} /><path d={`M${x - 3},${y + 44} l3,8 l3,-8 Z`} fill={AMBER} /></g>; }))}
      <Typed x={LX} y={H - 120} s="R4M ROCKET · 55 mm" t={t} t0={at("fifty")} size={22} bold c={AMBER} />
      <Typed x={LX} y={H - 84} s="FIRED IN SALVOS FROM UNDER-WING RACKS" t={t} t0={at("salvos")} size={16} />
      <Typed x={LX} y={H - 50} s="24 PER AIRCRAFT" t={t} t0={at("twenty-four")} size={20} bold />
      <Note s="RACK LAYOUT SCHEMATIC" t={t} t0={1} />
    </g>;
  }
  const s = seg(t, fi + 1.2, fi + 4.2), jx = 240, jy = 380;
  const r = rng(9); const R = Array.from({ length: 24 }, () => ({ a: (r() - 0.5) * 0.26, d: r() * 0.15 }));
  return <g opacity={F(dip)}>
    <Sky id="sky" />
    <Formation x={1180} y={300} s={0.9} t={t} col="#1b1e22" />
    <Plane g="me262" x={jx} y={jy} k={11} t={t} col="#15191c" rim={0.2} />
    <line x1={jx + 10} y1={jy - 4} x2={860} y2={jy - 4} stroke={DIM} strokeDasharray="4 8" opacity={F(0.5 * seg(t, fi + 0.4, fi + 1))} />
    <Typed x={720} y={jy + 34} s="BOMBERS' GUN RANGE →" t={t} t0={fi + 0.5} size={13} c={DIM} />
    {s > 0 && R.map((q, i) => { const k = eout(c01((s - q.d) / 0.85)); if (k <= 0) return null; const x = jx + 20 + k * 900, y = jy - 6 + Math.tan(q.a) * k * 900 - 40 * k;
      return <g key={i}><line x1={F(x - 26)} y1={F(y + 1)} x2={F(x)} y2={F(y)} stroke="#ffe0a8" strokeWidth={2} opacity={F(1 - k * 0.3)} /><circle cx={F(x - 30)} cy={F(y + 1)} r={3} fill="#bbb" opacity={0.35} /></g>; })}
    <Scrim />
    <Typed x={LX} y={84} s="FIRED FROM OUTSIDE THE BOMBERS' GUN RANGE" t={t} t0={fi + 0.3} size={17} />
    <Typed x={LX} y={H - 50} s="A SPREADING SALVO: IT ONLY HAD TO ARRIVE" t={t} t0={at("only had")} size={19} c={AMBER} />
  </g>;
};

// ---------- B26 · 18 Maret 1945: angka kecil vs angka raksasa
export const B26: Scene = (t, at) => {
  const card = 1 - seg(t, at("R4M") - 0.2, at("R4M") + 0.5);
  const th = at("thousand"), dz = at("dozens");
  const nB = Math.floor(1000 * eio(seg(t, th - 0.3, th + 2.4))), nJ = Math.floor(36 * eio(seg(t, dz - 0.2, dz + 1)));
  return <g>
    <Paper t={t} grid={0.5} />
    <Typed x={LX} y={84} s="JAGDGESCHWADER 7 vs A RAID HEADING FOR BERLIN" t={t} t0={at("Jagd")} size={17} />
    <rect x={40} y={110} width={700} height={160} fill="#2c2a24" opacity={F(0.8 * seg(t, at("claimed") - 0.3, at("claimed")))} />
    <Typed x={LX} y={146} s="GERMAN CLAIM: 12 BOMBERS + 1 FIGHTER" t={t} t0={at("claimed")} size={18} bold />
    <Typed x={LX} y={180} s="JETS LOST: 3" t={t} t0={at("loss")} size={18} />
    <Typed x={LX} y={214} s="US RECORDS: FEWER BOMBERS LOST" t={t} t0={at("American records")} size={18} c="#cfe0ea" />
    <Typed x={LX} y={252} s="AND IT CHANGED NOTHING." t={t} t0={at("changed nothing")} size={18} c={AMBER} />
    {/* 1.000 titik pembom vs beberapa lusin jet */}
    <g>{Array.from({ length: nB }, (_, i) => <rect key={i} x={760 + (i % 40) * 11.5} y={110 + Math.floor(i / 40) * 11.5} width={7} height={7} fill="#cfe0ea" opacity={0.8} />)}</g>
    {nB > 0 && <Typed x={760} y={420} s="1,000+ BOMBERS (EACH SQUARE = 1)" t={t} t0={th} size={14} c="#cfe0ea" />}
    <g>{Array.from({ length: nJ }, (_, i) => <rect key={i} x={760 + (i % 40) * 11.5} y={450} width={7} height={7} fill={RED} />)}</g>
    {nJ > 0 && <Typed x={760} y={490} s="JETS ATTACKING: DOZENS" t={t} t0={dz} size={14} c="#e6b8a6" />}
    <Note s="SQUARES ILLUSTRATIVE OF SCALE" t={t} t0={th + 2} />
    {card > 0 && <g opacity={F(card)}><rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#0c0b09" />
      <text x={640} y={350} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize={44} letterSpacing={6}>18 MARCH 1945</text>
      <text x={640} y={396} textAnchor="middle" fill={DIM} fontFamily={MONO} fontSize={16} letterSpacing={3}>R4M · FIRST COMBAT USE</text></g>}
  </g>;
};

// ---------- B27 · menunggu di dekat pangkalan jet
export const B27: Scene = (t, at) => {
  const lo = at("loiter"), wh = at("wheels"), mo = at("moment");
  const pp = seg(t, lo - 0.5, lo + 0.5), ang = t * 0.55;
  const dive = eio(seg(t, mo - 0.3, mo + 2));
  const ox = 900 + 130 * Math.cos(ang), oy = 150 + 40 * Math.sin(ang);
  const px = lerp(ox, 560, dive), py = lerp(oy, 420, dive);
  const jp = seg(t, 0, mo + 3), jx = lerp(1350, 520, eout(jp)), jy = lerp(380, 470, eio(jp));
  const gear = eout(seg(t, wh, wh + 1.5));
  const trees = rng(17); const T = Array.from({ length: 40 }, (_, i) => ({ x: i * 36 + trees() * 20, h: 20 + trees() * 26 }));
  return <g>
    <Sky id="skyLow" sun={false} />
    {T.map((q, i) => <ellipse key={i} cx={q.x} cy={560 - q.h * 0.4} rx={22} ry={q.h} fill="#262a22" />)}
    <rect x={-20} y={560} width={W + 40} height={180} fill="#3a3d36" />
    <path d="M-20,600 L1300,590 L1300,640 L-20,660 Z" fill="#55584f" />
    <JetWake x={jx} y={jy} k={16} t={t} flip len={160} />
    <Plane g="me262" x={jx} y={jy} k={16} t={t} flip gear={gear} rot={-2} col="#1b1f23" rim={0.18} />
    <g opacity={F(pp)}><Plane g="p51" x={px} y={py} k={9} t={t} flip={Math.sin(ang) < 0 && dive < 0.2} rot={dive * 28} col="#2b3036" rim={0.25} /></g>
    {dive > 0.6 && <Tracers a={[px, py]} b={[jx - 60, jy - 10]} t={t} t0={mo + 1.4} t1={mo + 2.6} n={10} rate={9} />}
    <Scrim />
    <Typed x={LX} y={84} s="ALLIED FIGHTERS LOITER NEAR THE JET BASES" t={t} t0={lo} size={17} />
    <Typed x={LX} y={118} s="LOW ON FUEL · SLOWING · WHEELS DOWN" t={t} t0={at("low on fuel")} size={17} c="#e6b8a6" />
    <Typed x={LX} y={H - 50} s="THE MOMENT TO STRIKE" t={t} t0={mo} size={22} bold c={AMBER} />
  </g>;
};

// ---------- B29 · bom landasan, lalu landasan tersembunyi & autobahn (denah)
export const B29: Scene = (t, at) => {
  const hm = at("hammered"), hd = at("hidden"), mw = at("motorway"), fu = at("fugitive");
  const sw = seg(t, hd - 0.35, hd + 0.35), dip = 1 - Math.sin(Math.PI * sw);
  if (t < hd) {
    const r = rng(4); const C = Array.from({ length: 26 }, () => ({ x: 260 + r() * 760, y: 300 + r() * 140, d: r() * 2.4, s: 8 + r() * 14 }));
    return <g opacity={F(dip)}>
      <Paper t={t} grid={0.5} />
      <path d="M220,340 L1060,300 L1072,380 L232,420 Z" fill="#57534a" stroke={INK} strokeWidth={1.2} />
      <path d="M380,180 L920,520" stroke="#57534a" strokeWidth={34} />
      {C.map((c, i) => { const k = eout(seg(t, hm + c.d, hm + c.d + 0.3)); return k > 0 && <g key={i}><circle cx={c.x} cy={c.y} r={F(c.s * k)} fill="#1b1a16" stroke={DIM} strokeWidth={0.8} /><circle cx={c.x} cy={c.y} r={F(c.s * 2.2 * k)} fill="url(#glow)" opacity={F(1 - seg(t, hm + c.d + 0.2, hm + c.d + 0.9))} /></g>; })}
      <Typed x={LX} y={84} s="ANSWER #2: BOMB THE RUNWAYS" t={t} t0={at("bomb")} size={20} bold />
      <Typed x={LX} y={H - 50} s="JET AIRFIELDS HIT AGAIN AND AGAIN" t={t} t0={hm} size={17} />
      <Note s="AIRFIELD PLAN SCHEMATIC" t={t} t0={1} />
    </g>;
  }
  // denah atas: tepi hutan + jet di bawah jaring, ruas autobahn
  const pf = planform("me262"), S = 9, place = (pts: P[], cx: number, cy: number, a: number) => pts.map(([x, y]) => { const ca = Math.cos(a), sa = Math.sin(a); return [cx + (x * ca - y * sa) * S, cy + (x * sa + y * ca) * S] as P; });
  const r = rng(12); const Tr = Array.from({ length: 140 }, () => ({ x: r() * 1300, y: r() * 230, s: 12 + r() * 16 }));
  const net = eio(seg(t, hd + 0.6, hd + 2));
  const mwo = seg(t, mw - 0.3, mw + 0.6);
  return <g opacity={F(dip)}>
    <Paper t={t} grid={0.4} />
    {Tr.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.s} fill="#2e3329" stroke="#454a3c" strokeWidth={0.8} />)}
    <path d="M-20,300 L1300,300 L1300,360 L-20,360 Z" fill="#4c4941" opacity={0.9} />
    {[place(pf.body, 420, 250, Math.PI / 2), place(pf.wingL, 420, 250, Math.PI / 2), place(pf.wingR, 420, 250, Math.PI / 2), place(pf.tail, 420, 250, Math.PI / 2)].map((p, i) => <path key={i} d={poly(p)} fill="#1b1f23" />)}
    {net > 0 && <g opacity={F(net)}><path d={poly([[330, 190], [520, 186], [526, 316], [326, 320]])} fill="#3f4636" opacity={0.85} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={330 + i * 16} y1={190} x2={326 + i * 16} y2={320} stroke="#6a705a" strokeWidth={0.8} />)}</g>}
    <Typed x={330} y={350} s="HIDDEN STRIP BESIDE THE WOODS" t={t} t0={hd + 0.4} size={14} />
    <g opacity={F(mwo)}>
      <path d="M-20,520 L1300,470 L1300,560 L-20,610 Z" fill="#5a5850" />
      <path d="M-20,565 L1300,515" stroke="#d8d4c6" strokeDasharray="30 22" strokeWidth={2} />
      <Typed x={820} y={600} s="MOTORWAY STRETCH USED AS A RUNWAY" t={t} t0={mw} size={14} />
    </g>
    <Typed x={LX} y={H - 46} s="AN AIRCRAFT LIVING LIKE A FUGITIVE" t={t} t0={fu - 0.6} size={19} c={AMBER} />
    <Note s="LAYOUT SCHEMATIC" t={t} t0={hd + 1} />
  </g>;
};

// ---------- B36 · penutup: formasi tenang, satu bayangan jet lewat, lalu kartu akhir (L sudah +6 dtk)
export const B36: Scene = (t, at, L) => {
  const cl = clouds(51, 14, 560, 140, 70, 160), sh = at("shape"), end = L - 6;
  const p = ein(seg(t, sh - 0.2, sh + 1.4)), jx = lerp(-200, 1500, p), jy = 210 + 30 * p;
  const ec = seg(t, end - 0.2, end + 1.2);
  return <g>
    <g opacity={F(1 - ec)}>
      <Sky id="skyDusk" />
      <CloudLayer cs={cl} off={t * 30} op={0.4} light="#c9b9a2" dark="#9c8c7c" />
      <Formation x={900 - t * 6} y={320} s={1.1} t={t} col="#191a1d" rim={0.1} />
      {p > 0 && p < 1 && <><JetWake x={jx} y={jy} k={10} t={t} len={500} /><Plane g="me262" x={jx} y={jy} k={10} t={t} col="#111" filter="url(#mblur)" /></>}
    <Scrim />
      <Typed x={LX} y={H - 84} s="THE BEGINNING OF THE JET AGE" t={t} t0={at("beginning")} size={18} />
      <Typed x={LX} y={H - 50} s="THE END OF A WAR MACHINE THAT RAN OUT OF EVERYTHING" t={t} t0={at("end of")} size={18} c={AMBER} />
    </g>
    {ec > 0 && <g opacity={F(ec)}>
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#0c0b09" />
      <text x={640} y={340} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize={40} letterSpacing={10}>WORLD HISTORY</text>
      <Typed x={640} y={392} s="Sources in the description" t={t} t0={end + 1} size={16} c={DIM} anchor="middle" />
    </g>}
  </g>;
};
