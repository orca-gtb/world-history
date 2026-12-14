// Me 262 · sudut kamera 2D baru (overhaul ritme, brief Dio 8 Des 2026):
// kokpit POV + Revi 16B, tail-gunner B-17 (.50 kembar), moncong kanon close-up, instrumen, tuas throttle,
// turbin makro, sayap B-17 terkoyak, top-down combat box, split-screen kecepatan, bidikan P-51 ke bawah, cold open "jolt".
// Semua siluet tanpa wajah, tanpa simbol selain Balkenkreuz (tidak tampak pada skala ini). Gerak spasial ber-easing.
import React from "react";
import { W, H, F, P, c01, seg, eio, ein, eout, sm, lerp, nz, rng, smooth, poly, Typed, Plane, clouds, CloudLayer, Sky, INK, DIM, RED, AMBER, MONO, NIGHT } from "./kit";
import { planform } from "./blueprint";

const SIL = "#0c0e10";
const sh = (t: number, a: number) => `translate(${F(nz(t * 0.9, 1) * a)} ${F(nz(t * 0.9, 7) * a)})`;   // getaran kamera
export const Flash = ({ o }: { o: number }) => o > 0 ? <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#fffaf0" opacity={F(c01(o))} /> : null;
export const Label = ({ s, s2, t, t0 = 0.15, c = INK }: { s?: string; s2?: string; t: number; t0?: number; c?: string }) => <g>
  {s && <><rect x={40} y={H - 104} width={F(Math.min(1180, s.length * 11.6 + 40))} height={s2 ? 72 : 40} fill="#000" opacity={0.45} />
    <Typed x={58} y={H - 78} s={s} t={t} t0={t0} size={18} c={c} bold /></>}
  {s2 && <Typed x={58} y={H - 48} s={s2} t={t} t0={t0 + 0.4} size={15} c={DIM} />}
</g>;
export const Sub = ({ s, o }: { s: string; o: number }) => o > 0 ? <g opacity={F(o)}>
  {s.split("\n").map((l, i, a) => { const w = l.length * 16.4 + 36, y = H - 96 - (a.length - 1 - i) * 40; return <g key={i}><rect x={F(640 - w / 2)} y={y - 29} width={F(w)} height={40} fill="#000" opacity={0.6} />
    <text x={640} y={y} textAnchor="middle" fill="#fff" fontFamily={MONO} fontSize={27} fontWeight={700}>{l}</text></g>; })}
  <rect x={W - 330} y={78} width={292} height={30} fill="#000" opacity={0.45} />
  <text x={W - 46} y={99} textAnchor="end" fill="#eee" opacity={0.85} fontFamily={MONO} fontSize={16} letterSpacing={1.5}>DRAMATISATION · B-17 CREW</text>
</g> : null;

// ---------- siluet tampak depan/belakang (meter → px dengan s px/m; y negatif = ke atas)
/** B-17 tampak belakang (≈ depan): bentang 31,6 m, dihedral, 4 nasel, ekor tinggi. brokeR = sayap kanan luar patah */
export function B17Rear({ x, y, s, col = SIL, brokeR = false, rim = 0.18, t = 0, op = 1 }: { x: number; y: number; s: number; col?: string; brokeR?: boolean; rim?: number; t?: number; op?: number }) {
  const m = (pts: P[]): P[] => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const tipR = brokeR ? 9 : 15.8, dy = (u: number) => -Math.abs(u) * 0.078;
  const wing: P[] = [[-15.8, dy(15.8) - 0.16], [-1.2, -0.5], [1.2, -0.5], [tipR, dy(tipR) - (brokeR ? 0.42 : 0.16)], ...(brokeR ? [[tipR + 0.4, dy(tipR) - 0.1], [tipR - 0.2, dy(tipR) + 0.05], [tipR + 0.3, dy(tipR) + 0.25]] as P[] : []), [tipR, dy(tipR) + (brokeR ? 0.3 : 0.12)], [1.2, 0.35], [-1.2, 0.35], [-15.8, dy(15.8) + 0.12]];
  return <g opacity={F(op)}>
    {[-7.5, -3.6, 3.6, 7.5].map((u, i) => (brokeR && u > 9) ? null : <ellipse key={"p" + i} cx={F(x + u * s)} cy={F(y + (dy(u) + 0.05) * s)} rx={F(1.75 * s)} ry={F(1.75 * s)} fill={col} opacity={F(0.08 + 0.03 * Math.sin(t * 80 + i))} />)}
    <path d={poly(m([[-6.7, -2.0], [6.7, -2.0], [6.7, -1.72], [-6.7, -1.72]]))} fill={col} />
    <path d={poly(m([[-0.28, -1.4], [-0.14, -4.9], [0.14, -4.9], [0.28, -1.4]]))} fill={col} />
    <path d={poly(m(wing))} fill={col} />
    <ellipse cx={F(x)} cy={F(y - 0.25 * s)} rx={F(1.15 * s)} ry={F(1.35 * s)} fill={col} />
    {[-7.5, -3.6, 3.6, 7.5].map((u, i) => (brokeR && u > 9) ? null : <circle key={"n" + i} cx={F(x + u * s)} cy={F(y + (dy(u) + 0.05) * s)} r={F(0.66 * s)} fill={col} />)}
    {rim > 0 && <path d={poly(m(wing))} fill="none" stroke="#d6dde2" strokeWidth={0.8} opacity={rim} />}
    <circle cx={F(x)} cy={F(y - 0.2 * s)} r={F(0.42 * s)} fill="#56606a" opacity={0.5} />
  </g>;
}
export const B17Tip = ({ s }: { s: number }) => { const dy = (u: number) => -u * 0.078; return poly([[9, dy(9) - 0.42], [15.8, dy(15.8) - 0.16], [15.8, dy(15.8) + 0.12], [9, dy(9) + 0.3], [9.3, dy(9)]].map(([a, b]) => [a * s, b * s] as P)); };

/** Me 262 tampak depan: badan segitiga membulat, sayap 12,6 m, dua nasel Jumo menggantung (cincin intake), sirip */
export function Me262Front({ x, y, s, rot = 0, col = SIL, glow = 0 }: { x: number; y: number; s: number; rot?: number; col?: string; glow?: number }) {
  const m = (pts: P[]): P[] => pts.map(([a, b]) => [x + a * s, y + b * s]);
  return <g transform={`rotate(${F(rot)} ${F(x)} ${F(y)})`}>
    <path d={poly(m([[-2.5, -0.95], [2.5, -0.95], [2.5, -0.8], [-2.5, -0.8]]))} fill={col} />
    <path d={poly(m([[-0.1, -0.7], [0, -2.9], [0.1, -0.7]]))} fill={col} />
    <path d={poly(m([[-6.25, 0.02], [-0.6, 0.32], [0.6, 0.32], [6.25, 0.02], [6.25, 0.14], [0.6, 0.62], [-0.6, 0.62], [-6.25, 0.14]]))} fill={col} />
    <path d={smooth(m([[0, -0.9], [0.5, -0.4], [0.78, 0.25], [0.55, 0.78], [-0.55, 0.78], [-0.78, 0.25], [-0.5, -0.4]]))} fill={col} />
    <ellipse cx={F(x)} cy={F(y - 0.95 * s)} rx={F(0.33 * s)} ry={F(0.28 * s)} fill="#6f7d86" opacity={0.45} />
    {[-2.35, 2.35].map((u, i) => <g key={i}>
      <path d={poly(m([[u - 0.12, 0.45], [u + 0.12, 0.45], [u + 0.1, 0.62], [u - 0.1, 0.62]]))} fill={col} />
      <circle cx={F(x + u * s)} cy={F(y + 0.95 * s)} r={F(0.46 * s)} fill={col} />
      <circle cx={F(x + u * s)} cy={F(y + 0.95 * s)} r={F(0.34 * s)} fill="none" stroke="#9aa4aa" strokeWidth={F(Math.max(0.6, 0.05 * s))} opacity={0.6} />
      <circle cx={F(x + u * s)} cy={F(y + 0.95 * s)} r={F(0.16 * s)} fill="#ff8a3a" opacity={F(0.15 + 0.5 * glow)} />
    </g>)}
  </g>;
}

// ---------- 1. KOKPIT POV Me 262 + Revi 16B
const FORM: [number, number, number][] = [[0, 0, 0], [-38, -6, 30], [38, -6, 30], [-76, 7, 60], [76, 7, 60], [0, -15, 70], [-40, 12, 100], [40, 12, 100], [-110, -4, 130], [110, -4, 130]];
export function Cockpit({ t, u, d, target = "b17", grow = [900, 70], fire, bank = 0, wob = 1 }: { t: number; u: number; d: number; target?: "b17" | "mosquito" | "none"; grow?: [number, number]; fire?: number; bank?: number; wob?: number }) {
  const k = eio(seg(u, 0, d)), D = grow[0] * Math.pow(grow[1] / grow[0], k), f = 900, cx = 640, cy = 300;
  const cl = clouds(61, 16, 560, 120, 70, 160);
  const firing = fire !== undefined && u > fire && u < fire + 1.1;
  const amp = (1.6 + 5 * (firing ? 1 : 0)) * wob;
  const bk = bank * Math.sin(t * 0.7) + nz(t * 0.2, 3) * 2;
  return <g>
    <g transform={sh(t, amp)}>
      <g transform={`rotate(${F(bk)} 640 360)`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#skyHi)" />
        <g transform="translate(0 -40)"><CloudLayer cs={cl} off={t * 220} op={0.5} /></g>
        {target === "b17" && FORM.map(([dx, dy, dz], i) => { const s = f / (D + dz); return <B17Rear key={i} x={cx + dx * s} y={cy + dy * s} s={s} t={t} rim={0.12} op={F(c01(1.4 - dz / 160))} />; })}
        {target === "mosquito" && (() => { const s = f / D; return <g transform={`translate(${F(cx + Math.sin(t * 1.3) * 18)} ${F(cy + Math.sin(t * 0.9) * 10)})`}>
          <path d={poly([[-8.2, -0.3], [8.2, -0.3], [8.2, 0.1], [-8.2, 0.1]].map(([a, b]) => [a * s, b * s] as P))} fill={SIL} />
          <ellipse cx={0} cy={F(-0.1 * s)} rx={F(0.7 * s)} ry={F(0.8 * s)} fill={SIL} />{[-2.5, 2.5].map((a, i) => <circle key={i} cx={F(a * s)} cy={F(0.1 * s)} r={F(0.6 * s)} fill={SIL} />)}
          <path d={poly([[-3, -1.3], [3, -1.3], [3, -1.1], [-3, -1.1]].map(([a, b]) => [a * s, b * s] as P))} fill={SIL} /><path d={poly([[-0.1, -0.8], [0, -3.4], [0.1, -0.8]].map(([a, b]) => [a * s, b * s] as P))} fill={SIL} /></g>; })()}
        {firing && Array.from({ length: 8 }, (_, i) => { const p = ((u - fire! - i * 0.13) % 0.5 + 0.5) % 0.5 / 0.5; const a: P = [640 + (i % 2 ? 26 : -26), 610], b: P = [cx + (i % 3 - 1) * 8, cy + 10]; return <line key={i} x1={F(lerp(a[0], b[0], p))} y1={F(lerp(a[1], b[1], p))} x2={F(lerp(a[0], b[0], Math.min(1, p + 0.12)))} y2={F(lerp(a[1], b[1], Math.min(1, p + 0.12)))} stroke="#ffd28a" strokeWidth={F(4 - 3 * p)} strokeLinecap="round" />; })}
      </g>
      {/* rangka kanopi + kaca */}
      <path d="M-20,-20 L1300,-20 L1300,46 Q640,8 -20,46 Z" fill="#090a0b" />
      <path d="M262,560 L318,560 L214,-20 L150,-20 Z" fill="#0b0c0d" /><path d="M1018,560 L962,560 L1066,-20 L1130,-20 Z" fill="#0b0c0d" />
      <path d="M-20,-20 L150,-20 L262,560 L-20,560 Z" fill="#5a6570" opacity={0.12} /><path d="M1300,-20 L1130,-20 L1018,560 L1300,560 Z" fill="#5a6570" opacity={0.12} />
      <path d="M380,40 L520,40 L330,520 L250,520 Z" fill="#fff" opacity={0.035} />
      {/* Revi 16B: kaca reflektor + retikel */}
      <path d="M566,250 L714,250 L700,520 L580,520 Z" fill="#a9bccb" opacity={0.07} stroke="#c9d6e0" strokeWidth={1} strokeOpacity={0.25} />
      <g stroke="#ffb347" fill="none" opacity={0.9} filter="url(#blur2)"><circle cx={cx} cy={cy + 10} r={58} strokeWidth={3} /></g>
      <g stroke="#ffcf80" fill="none" strokeWidth={1.6} opacity={0.95}>
        <circle cx={cx} cy={cy + 10} r={58} /><circle cx={cx} cy={cy + 10} r={2.5} fill="#ffcf80" />
        <path d={`M${cx - 92},${cy + 10} L${cx - 66},${cy + 10} M${cx + 66},${cy + 10} L${cx + 92},${cy + 10} M${cx},${cy - 74} L${cx},${cy - 52} M${cx},${cy + 68} L${cx},${cy + 86}`} />
      </g>
      {/* panel instrumen + coaming */}
      <path d="M-20,740 L-20,590 Q640,520 1300,590 L1300,740 Z" fill="#0b0c0d" />
      <path d="M-20,590 Q640,520 1300,590" fill="none" stroke="#4a4e52" strokeWidth={2} opacity={0.6} />
      <rect x={596} y={520} width={88} height={40} rx={6} fill="#111315" />
      {[[380, 650], [480, 640], [800, 640], [900, 650], [290, 668], [990, 668]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={30} fill="#16181a" stroke="#3a3e42" strokeWidth={2} />
        <line x1={x} y1={y} x2={F(x + 22 * Math.cos(-2 + i + nz(t, i) * 0.06))} y2={F(y + 22 * Math.sin(-2 + i + nz(t, i) * 0.06))} stroke="#e8e4d8" strokeWidth={2} /></g>)}
      {/* tongkat kendali + sarung tangan pilot */}
      <path d="M632,760 L648,760 L646,676 L634,676 Z" fill="#191a1b" />
      <g transform={`translate(${F(640 + nz(t * 0.5, 2) * 3)} ${F(668 + nz(t * 0.5, 5) * 2)})`}>
        <path d="M-34,10 Q-40,-22 -16,-34 Q6,-44 26,-30 Q42,-14 34,14 Q20,30 -6,28 Q-28,26 -34,10 Z" fill="#2b2119" />
        {[-14, -2, 10, 22].map((x, i) => <path key={i} d={`M${x},-30 Q${x + 4},-10 ${x},12`} stroke="#3d3024" strokeWidth={2} fill="none" />)}
        <path d="M-30,-14 Q-46,-30 -30,-42 Q-18,-46 -12,-36" fill="#2b2119" stroke="#3d3024" strokeWidth={1.5} />
      </g>
    </g>
  </g>;
}

// ---------- 2. TAIL-GUNNER B-17 (kubah ekor, .50 kembar)
export function TailGunner({ t, u, d, fire = true, pass = [0.2, 0.92] }: { t: number; u: number; d: number; fire?: boolean; pass?: [number, number] }) {
  const k = seg(u / d, pass[0], pass[1]), D = 700 * Math.pow(16 / 700, eio(k)), f = 900;
  const jx = 640 + lerp(-140, 560, ein(k)), jy = 290 + lerp(-50, 40, eio(k)) + Math.sin(t * 2) * 6;
  const cl = clouds(71, 14, 560, 120, 70, 160);
  const firing = fire && u > d * 0.12 && u < d * 0.95;
  const aimLag = seg(u / d - 0.1, pass[0], pass[1]), ax = 640 + lerp(-140, 560, ein(aimLag)) * 0.85, ay = 290 + lerp(-50, 40, eio(aimLag));
  const tips: P[] = [[612, 430], [668, 430]];
  const rr = rng(9);
  return <g transform={sh(t, firing ? 4 : 1.5)}>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#sky)" />
    <CloudLayer cs={cl} off={-t * 160} op={0.5} />
    {[[-260, -40, 700], [300, -60, 900], [40, 30, 1300]].map(([dx, dy, dz], i) => { const s = f / dz; return <B17Rear key={i} x={640 + dx * s * 0.9} y={260 + dy * s} s={s} t={t} op={0.8} />; })}
    {k > 0 && k < 1 && <Me262Front x={jx} y={jy} s={f / D} rot={-8 * k} glow={0.6} />}
    {k > 0.85 && k < 1 && <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#fff" opacity={F(0.25 * Math.sin(Math.PI * seg(k, 0.85, 1)))} />}
    {firing && Array.from({ length: 10 }, (_, i) => { const p = ((u * 2.6 + i * 0.1) % 1); const a = tips[i % 2], b: P = [ax + (i % 3 - 1) * 12, ay + (i % 2) * 8]; return <line key={i} x1={F(lerp(a[0], b[0], p))} y1={F(lerp(a[1], b[1], p))} x2={F(lerp(a[0], b[0], Math.min(1, p + 0.07)))} y2={F(lerp(a[1], b[1], Math.min(1, p + 0.07)))} stroke="#fff0c0" strokeWidth={F(3.2 - 2.6 * p)} strokeLinecap="round" opacity={F(1 - p * 0.5)} />; })}
    {/* bingkai jendela kubah ekor */}
    <path d={`M-40,-40 L1320,-40 L1320,760 L-40,760 Z M150,70 Q640,30 1130,70 L1180,540 Q640,600 100,540 Z`} fill="#0a0b0c" fillRule="evenodd" />
    <path d="M636,40 L644,40 L650,560 L630,560 Z" fill="#0a0b0c" /><path d="M120,300 L1160,300" stroke="#0a0b0c" strokeWidth={8} opacity={0.8} />
    <path d="M150,70 Q640,30 1130,70" fill="none" stroke="#3d4248" strokeWidth={2} />
    {/* laras kembar + jaket pendingin */}
    {tips.map(([tx, ty], i) => { const bx = i ? 760 : 520, rec = firing ? Math.sin(u * 82 + i * 2) * 3 : 0; return <g key={i} transform={`translate(0 ${F(Math.max(0, rec))})`}>
      <path d={`M${bx - 20},760 L${bx + 20},760 L${tx + 4},${ty} L${tx - 4},${ty} Z`} fill="#121314" />
      <path d={`M${bx - 30},760 L${bx + 30},760 L${lerp(bx, tx, 0.45) + 12},${lerp(760, ty, 0.45)} L${lerp(bx, tx, 0.45) - 12},${lerp(760, ty, 0.45)} Z`} fill="#1a1b1d" />
      {Array.from({ length: 5 }, (_, j) => <circle key={j} cx={F(lerp(bx, tx, 0.08 + j * 0.07))} cy={F(lerp(760, ty, 0.08 + j * 0.07))} r={F(6 - j * 0.6)} fill="#070707" />)}
      {firing && Math.sin(u * 82 + i * 2) > 0.2 && <g><circle cx={tx} cy={ty - 6} r={26} fill="url(#glow)" /><path d={`M${tx},${ty - 2} l-10,-30 l10,8 l10,-8 Z`} fill="#fff3d0" /></g>}
    </g>; })}
    {/* pegangan sekop + sarung tangan penembak */}
    <rect x={560} y={660} width={160} height={70} rx={10} fill="#0e0f10" />
    {[586, 694].map((x, i) => <ellipse key={i} cx={x} cy={706} rx={30} ry={22} fill="#2b2119" />)}
    {/* selongsong terlempar */}
    {firing && Array.from({ length: 14 }, (_, i) => { const born = ((u * 6 + i / 14) % 1), x0 = 640 + (i % 2 ? 70 : -70), vx = (i % 2 ? 1 : -1) * (120 + rr() * 140); const tt = born * 0.9;
      return <rect key={i} x={F(x0 + vx * tt)} y={F(650 - 160 * tt + 700 * tt * tt)} width={10} height={4} fill="#c9a24a" transform={`rotate(${F(born * 900 + i * 40)} ${F(x0 + vx * tt)} ${F(650 - 160 * tt + 700 * tt * tt)})`} />; })}
  </g>;
}

// ---------- 3. MONCONG KANON 30 mm (close-up samping, 2 dari 4 laras tampak)
export function NoseCannons({ t, u, d }: { t: number; u: number; d: number }) {
  const cl = clouds(81, 12, 520, 200, 60, 150), nx = 1180, ny = 420, k = 230;
  const on = u > 0.25 && u < d - 0.2;
  const ports: P[] = [[0.62, 0.22], [0.98, -0.06]];
  return <g transform={sh(t, on ? 7 : 2)}>
    <Sky id="skyHi" />
    <CloudLayer cs={cl} off={t * 900} op={0.45} blur="url(#blur6)" />
    {Array.from({ length: 14 }, (_, i) => { const y = 60 + i * 47, x = ((-(t * 2400) - i * 330) % 1600 + 1600) % 1600 - 200; return <line key={i} x1={x} y1={y} x2={x + 160} y2={y} stroke="#fff" strokeWidth={1.2} opacity={0.12} />; })}
    {on && Array.from({ length: 10 }, (_, i) => { const a = ((u * 1.6 + i * 0.1) % 1); return <circle key={i} cx={F(nx - 0.8 * k - a * 900)} cy={F(ny - 0.1 * k + Math.sin(i) * 30 - a * 40)} r={F(20 + a * 70)} fill="#9aa0a4" opacity={F(0.35 * (1 - a))} filter="url(#blur6)" />; })}
    <Plane g="me262" x={nx} y={ny} k={k} t={t} col="#2c3132" rim={0.25} />
    <path d={`M${nx - 2.6 * k},${ny - 0.4 * k} Q${nx - 1.5 * k},${ny - 0.75 * k} ${nx - 0.3 * k},${ny - 0.35 * k}`} stroke="#8a9296" strokeWidth={2} opacity={0.3} fill="none" />
    {ports.map(([a, b], i) => { const px = nx - a * k, py = ny - b * k, fl = on && Math.sin(u * 63 + i * 1.7) > -0.1; return <g key={i}>
      <ellipse cx={F(px)} cy={F(py)} rx={9} ry={6} fill="#050505" />
      {fl && <g><circle cx={F(px + 60)} cy={F(py)} r={70} fill="url(#glow)" /><path d={`M${F(px)},${F(py - 7)} L${F(px + 150 + 40 * Math.sin(u * 50 + i))},${F(py)} L${F(px)},${F(py + 7)} Z`} fill="#fff1c2" /><path d={`M${F(px + 10)},${F(py)} l40,-34 l-8,34 l8,34 Z`} fill="#ffb347" opacity={0.85} /></g>}
    </g>; })}
    {on && Array.from({ length: 8 }, (_, i) => { const a = ((u * 3 + i / 8) % 1), x0 = nx - 1.4 * k; return <rect key={i} x={F(x0 - 300 * a)} y={F(ny + 0.4 * k + 500 * a * a)} width={16} height={6} fill="#c9a24a" transform={`rotate(${F(a * 700)} ${F(x0 - 300 * a)} ${F(ny + 0.4 * k + 500 * a * a)})`} />; })}
  </g>;
}

// ---------- 4. INSTRUMEN (airspeed / RPM) close-up dengan jarum bergetar
export function Gauge({ t, u, d, kind = "asi", from = 0, to = 870, shake = 1, label }: { t: number; u: number; d: number; kind?: "asi" | "rpm"; from?: number; to?: number; shake?: number; label?: string }) {
  const cx = 640, cy = 340, R = 230, max = kind === "asi" ? 1000 : 10, a0 = -225, a1 = 45;
  const v = lerp(from, to, eio(seg(u, 0.2, d * 0.65))) + nz(t * 1.3, 4) * shake * (kind === "asi" ? 6 : 0.12);
  const ang = (val: number) => (a0 + (a1 - a0) * c01(val / max)) * Math.PI / 180;
  const ticks = kind === "asi" ? Array.from({ length: 21 }, (_, i) => i * 50) : Array.from({ length: 21 }, (_, i) => i * 0.5);
  return <g transform={sh(t, 3 * shake)}>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#141516" />
    {[[180, 200, 120], [1100, 180, 130], [200, 600, 140], [1090, 620, 120]].map(([x, y, r], i) => <g key={i} filter="url(#blur10)" opacity={0.7}><circle cx={x} cy={y} r={r} fill="#0d0e0f" stroke="#3a3d40" strokeWidth={6} /><line x1={x} y1={y} x2={x + r * 0.7} y2={y - r * 0.3} stroke="#d8d4c8" strokeWidth={5} /></g>)}
    <circle cx={cx} cy={cy} r={R + 26} fill="#202224" stroke="#3b3f43" strokeWidth={4} />
    {[0, 90, 180, 270].map((a) => <circle key={a} cx={F(cx + (R + 13) * Math.cos((a + 45) * Math.PI / 180))} cy={F(cy + (R + 13) * Math.sin((a + 45) * Math.PI / 180))} r={6} fill="#4b4f53" />)}
    <circle cx={cx} cy={cy} r={R} fill="#0b0b0c" />
    {ticks.map((v0, i) => { const a = ang(v0), big = i % 2 === 0, r1 = R - (big ? 34 : 18); return <g key={i}>
      <line x1={F(cx + (R - 6) * Math.cos(a))} y1={F(cy + (R - 6) * Math.sin(a))} x2={F(cx + r1 * Math.cos(a))} y2={F(cy + r1 * Math.sin(a))} stroke="#ece6d6" strokeWidth={big ? 4 : 2} />
      {big && <text x={F(cx + (R - 62) * Math.cos(a))} y={F(cy + (R - 62) * Math.sin(a) + 9)} textAnchor="middle" fill="#ece6d6" fontFamily={MONO} fontSize={24}>{kind === "asi" ? v0 / 100 : v0}</text>}
    </g>; })}
    {kind === "rpm" && <path d={`M${F(cx + (R - 4) * Math.cos(ang(8.7)))},${F(cy + (R - 4) * Math.sin(ang(8.7)))} A${R - 4},${R - 4} 0 0 1 ${F(cx + (R - 4) * Math.cos(ang(10)))},${F(cy + (R - 4) * Math.sin(ang(10)))}`} stroke={RED} strokeWidth={8} fill="none" />}
    <text x={cx} y={cy + 92} textAnchor="middle" fill="#cfc7b3" fontFamily={MONO} fontSize={20} letterSpacing={2}>{kind === "asi" ? "km/h × 100" : "U/min × 1000"}</text>
    <path d={`M${F(cx - 18 * Math.cos(ang(v)))},${F(cy - 18 * Math.sin(ang(v)))} L${F(cx + (R - 30) * Math.cos(ang(v)))},${F(cy + (R - 30) * Math.sin(ang(v)))}`} stroke="#f4efe2" strokeWidth={7} strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={16} fill="#2b2d2f" stroke="#666" />
    <path d={`M${cx - R * 0.8},${cy - R * 0.6} Q${cx},${cy - R * 1.05} ${cx + R * 0.7},${cy - R * 0.55} Q${cx},${cy - R * 0.8} ${cx - R * 0.8},${cy - R * 0.6} Z`} fill="#fff" opacity={0.06} />
    {label && <Label s={label} t={t} t0={t - u + 0.3} c={AMBER} />}
  </g>;
}

// ---------- 5. TUAS THROTTLE + sarung tangan (konsol kiri)
export function Throttle({ t, u, d, mode = "slow" }: { t: number; u: number; d: number; mode?: "slow" | "slam" }) {
  const p = mode === "slam" ? eout(seg(u, 0.4, 0.7)) : sm(seg(u, 0.3, d - 0.3)) + nz(t * 0.6, 9) * 0.015;
  const ang = lerp(-38, 26, p), px = 470, py = 760, L = 420;
  const lx = (o: number) => px + o + L * Math.sin(ang * Math.PI / 180), ly = py - L * Math.cos(ang * Math.PI / 180);
  return <g transform={sh(t, 1.2)}>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#26292a" />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={60 + (i % 10) * 125} cy={80 + Math.floor(i / 10) * 260} r={3} fill="#151617" />)}
    <path d={`M${px - 360},${py} A${L + 20},${L + 20} 0 0 1 ${px + 360},${py} L${px + 300},${py} A${L - 30},${L - 30} 0 0 0 ${px - 300},${py} Z`} fill="#1a1c1d" />
    <path d={`M${F(px + (L - 4) * Math.sin(-40 * Math.PI / 180))},${F(py - (L - 4) * Math.cos(-40 * Math.PI / 180))} A${L - 4},${L - 4} 0 0 1 ${F(px + (L - 4) * Math.sin(28 * Math.PI / 180))},${F(py - (L - 4) * Math.cos(28 * Math.PI / 180))}`} stroke="#060606" strokeWidth={22} fill="none" />
    {[["IDLE", -36], ["FULL", 24]].map(([s, a]) => <text key={s as string} x={F(px + (L + 48) * Math.sin((a as number) * Math.PI / 180))} y={F(py - (L + 48) * Math.cos((a as number) * Math.PI / 180))} textAnchor="middle" fill="#e8e2d2" fontFamily={MONO} fontSize={22}>{s}</text>)}
    {[-14, 14].map((o, i) => <g key={i}><line x1={px + o} y1={py} x2={F(lx(o))} y2={F(ly)} stroke="#0d0e0f" strokeWidth={16} strokeLinecap="round" /><circle cx={F(lx(o))} cy={F(ly)} r={22} fill="#141516" /></g>)}
    <g transform={`translate(${F(lx(0))} ${F(ly)}) rotate(${F(ang)})`}>
      <path d="M-58,-20 Q-60,-62 -18,-70 Q30,-76 56,-48 Q72,-20 56,20 Q30,42 -10,40 Q-52,36 -58,-20 Z" fill="#2b2119" />
      {[-30, -8, 14, 34].map((x, i) => <path key={i} d={`M${x},-64 Q${x + 6},-30 ${x},18`} stroke="#3d3024" strokeWidth={3} fill="none" />)}
      <path d="M-56,0 Q-120,10 -150,60 L-110,80 Q-80,40 -40,30 Z" fill="#241b14" />
    </g>
  </g>;
}

// ---------- 6. TURBIN MAKRO (tampak depan, bilah berputar, panas)
export function Turbine({ t, u, d, heat = 1 }: { t: number; u: number; d: number; heat?: number }) {
  const cx = 640, cy = 360, R = 330, r0 = 120, n = 61, rot = t * 260;
  const h = heat * (0.6 + 0.4 * seg(u, 0, d));
  const r = rng(5); const SP = Array.from({ length: 26 }, () => ({ a: r() * Math.PI * 2, s: r(), l: 0.4 + r() * 0.6 }));
  return <g transform={sh(t, 2)}>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#0b0705" />
    <defs><radialGradient id="tbh" cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#fff2c0" stopOpacity={F(0.9 * h)} /><stop offset="0.6" stopColor="#ff7a20" stopOpacity={F(0.7 * h)} /><stop offset="1" stopColor="#5a1000" stopOpacity={F(0.4 * h)} /></radialGradient></defs>
    <circle cx={cx} cy={cy} r={R + 40} fill="url(#tbh)" filter="url(#blur20)" />
    {[0, 1.2, 2.4].map((off, j) => <g key={j} transform={`rotate(${F(rot - off)} ${cx} ${cy})`} opacity={F(1 - j * 0.33)}>
      {Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, b = a + 0.035, c = a + 0.06; return <path key={i} d={poly([[cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)], [cx + R * Math.cos(b), cy + R * Math.sin(b)], [cx + R * Math.cos(c), cy + R * Math.sin(c)], [cx + r0 * Math.cos(a + 0.05), cy + r0 * Math.sin(a + 0.05)]])} fill="#3a2418" stroke="#ff9a50" strokeWidth={0.6} strokeOpacity={F(0.5 * h)} />; })}
    </g>)}
    <circle cx={cx} cy={cy} r={r0} fill="#1a1210" stroke="#ffb070" strokeOpacity={0.4} strokeWidth={2} />
    <circle cx={cx} cy={cy} r={R + 6} fill="none" stroke="#ff8a3a" strokeWidth={10} opacity={F(0.5 * h)} filter="url(#blur6)" />
    {SP.map((s, i) => { const p = (u * (0.8 + s.s) + s.l) % 1, rr = R * 0.9 + p * 420; return <line key={i} x1={F(cx + rr * Math.cos(s.a))} y1={F(cy + rr * Math.sin(s.a))} x2={F(cx + (rr + 22) * Math.cos(s.a))} y2={F(cy + (rr + 22) * Math.sin(s.a))} stroke="#ffd08a" strokeWidth={2} opacity={F((1 - p) * h)} />; })}
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#ff7a20" opacity={0.04} filter="url(#haze)" />
    <text x={W - 40} y={H - 30} textAnchor="end" fill={DIM} opacity={0.7} fontFamily={MONO} fontSize={11}>TURBINE STAGE · ILLUSTRATIVE</text>
  </g>;
}

// ---------- 7. SAYAP B-17 TERKOYAK (dari belakang-atas penyerang)
export function WingHit({ t, u, d }: { t: number; u: number; d: number }) {
  const s = 40, x0 = 470, y0 = 400, br = seg(u, 0.75, 0.8) >= 1;
  const roll = 14 * ein(seg(u, 0.8, d)), drop = 60 * ein(seg(u, 0.8, d));
  const tp = seg(u, 0.8, d), tx = x0 + 9 * s + 200 * tp, ty = y0 - 0.7 * s + 520 * tp * tp, tr = 160 * tp;
  const hits = [[11.5, 0.15], [7.6, 0.3], [9.5, 0.45], [13, 0.55], [9, 0.72]];
  const r = rng(3); const DB = Array.from({ length: 22 }, () => ({ vx: (r() - 0.3) * 600, vy: -r() * 500, s: 4 + r() * 10, w: r() * 900 }));
  return <g transform={sh(t, 6 * (1 - seg(u, 0.9, d)) + 2)}>
    <Sky id="sky" />
    <CloudLayer cs={clouds(91, 14, 560, 120, 70, 160)} off={t * 120} op={0.45} />
    {br && Array.from({ length: 16 }, (_, i) => { const a = c01((u - 0.8 - i * 0.05) / 1.2); return a > 0 && <circle key={i} cx={F(x0 + 9 * s - 120 * a + Math.sin(i) * 20)} cy={F(y0 - 0.5 * s - 200 * a)} r={F(30 + 90 * a)} fill="#3a3632" opacity={F(0.5 * (1 - a))} filter="url(#blur6)" />; })}
    <g transform={`translate(0 ${F(drop)}) rotate(${F(roll)} ${x0} ${y0})`}><B17Rear x={x0} y={y0} s={s} brokeR={br} t={t} rim={0.2} /></g>
    {br && <g transform={`translate(${F(tx)} ${F(ty)}) rotate(${F(tr)})`}><path d={B17Tip({ s })} transform={`translate(${F(-9 * s)} 0)`} fill={SIL} /></g>}
    {hits.map(([m, at], i) => { const o = Math.sin(Math.PI * seg(u, at, at + 0.22)); return o > 0 && <g key={i}><circle cx={F(x0 + m * s)} cy={F(y0 - m * 0.078 * s)} r={F(90 * o)} fill="url(#glow)" /><circle cx={F(x0 + m * s)} cy={F(y0 - m * 0.078 * s)} r={F(22 * o)} fill="#fff4d6" /></g>; })}
    {br && <g><circle cx={F(x0 + 9 * s)} cy={F(y0 - 0.7 * s + drop)} r={F(140 * (1 - 0.5 * seg(u, 0.8, d)))} fill="url(#glow)" /><circle cx={F(x0 + 9 * s)} cy={F(y0 - 0.7 * s + drop)} r={F(46 * (1 - seg(u, 0.8, 1.6)))} fill="#fff1c8" /></g>}
    {br && DB.map((q, i) => { const a = u - 0.78; return a > 0 && <rect key={i} x={F(x0 + 9 * s + q.vx * a)} y={F(y0 - 0.7 * s + q.vy * a + 600 * a * a)} width={q.s} height={F(q.s * 0.4)} fill="#1a1c1e" transform={`rotate(${F(q.w * a)} ${F(x0 + 9 * s + q.vx * a)} ${F(y0 - 0.7 * s + q.vy * a + 600 * a * a)})`} />; })}
  </g>;
}

// ---------- 8. TOP-DOWN COMBAT BOX + profil ketinggian "roller-coaster"
const B17TOP = (x: number, y: number, s: number, c: string) => <g fill={c}><path d={poly([[x - 1.1 * s, y - 11 * s], [x + 1.1 * s, y - 11 * s], [x + 0.8 * s, y + 11.6 * s], [x - 0.8 * s, y + 11.6 * s]])} />
  <path d={poly([[x - 15.8 * s, y - 1.5 * s], [x + 15.8 * s, y - 1.5 * s], [x + 15.8 * s, y + 0.2 * s], [x + 1 * s, y + 3 * s], [x - 1 * s, y + 3 * s], [x - 15.8 * s, y + 0.2 * s]])} />
  <path d={poly([[x - 6.7 * s, y + 9 * s], [x + 6.7 * s, y + 9 * s], [x + 6.7 * s, y + 10.8 * s], [x - 6.7 * s, y + 10.8 * s]])} />
  {[-7.5, -3.6, 3.6, 7.5].map((u, i) => <rect key={i} x={x + u * s - 0.6 * s} y={y - 4 * s} width={1.2 * s} height={3.2 * s} />)}</g>;
export function TopDown({ t, u, d }: { t: number; u: number; d: number }) {
  const s = 2.6, drift = -u * 14;
  const box: [number, number, string][] = [];
  [[640, 360, "#e7e1d2"], [470, 300, "#f6f1e4"], [810, 430, "#b9b3a6"]].forEach(([x0, y0, c]) => [[0, 0], [-95, 70], [95, 70], [0, 140]].forEach(([dx, dy]) => box.push([(x0 as number) + dx, (y0 as number) + dy + drift, c as string])));
  const p = eio(seg(u, 0.4, d - 0.3)), jx = lerp(560, 720, p) + Math.sin(p * 6) * 10, jy = lerp(900, -120, p);
  const pf = planform("me262"), S = 4.2, pl = (pts: P[]) => poly(pts.map(([x, y]) => [jx + x * S, jy + y * S - 5.3 * S] as P));
  const gx = 900, gy = 60, gw = 330, gh = 150;
  const prof = (q: number): P => [gx + 20 + q * (gw - 40), gy + 30 + (q < 0.35 ? (1 - Math.cos(q / 0.35 * Math.PI / 2)) * 70 : q < 0.75 ? 70 : 70 - ein((q - 0.75) / 0.25) * 55)];
  return <g>
    <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="#3c4436" />
    {Array.from({ length: 30 }, (_, i) => { const r = rng(i + 3); const y = ((r() * 900 + u * 40) % 900) - 90; return <rect key={i} x={F(r() * 1300)} y={F(y)} width={F(80 + r() * 200)} height={F(50 + r() * 120)} fill={r() > 0.5 ? "#465040" : "#353c30"} opacity={0.7} transform={`rotate(${F(r() * 20 - 10)} 640 360)`} />; })}
    <CloudLayer cs={clouds(101, 18, 0, 720, 60, 150)} off={-u * 30} op={0.35} />
    {box.map(([x, y, c], i) => <g key={i}>{B17TOP(x + 6, y + 8, s, "#000")}<g opacity={0.95}>{B17TOP(x, y, s, c)}</g></g>)}
    {["HIGH", "LEAD", "LOW"].map((l, i) => <text key={l} x={[470, 640, 810][i] + 70} y={[300, 360, 430][i] + drift - 40} fill={DIM} fontFamily={MONO} fontSize={13}>{l}</text>)}
    <path d={poly(Array.from({ length: 30 }, (_, i) => { const q = p * i / 29; return [lerp(560, 720, q) + Math.sin(q * 6) * 10, lerp(900, -120, q)] as P; }), false)} fill="none" stroke={AMBER} strokeWidth={2} strokeDasharray="8 6" />
    <g>{[pf.wingL, pf.wingR, pf.tail, pf.body].map((q, i) => <path key={i} d={pl(q)} fill="#111" />)}</g>
    <rect x={gx} y={gy} width={gw} height={gh} fill="#1b1d1a" opacity={0.85} stroke={DIM} strokeWidth={0.8} />
    <line x1={gx + 20} y1={gy + 100} x2={gx + gw - 20} y2={gy + 100} stroke="#cfe0ea" strokeDasharray="4 4" />
    <text x={gx + gw - 24} y={gy + 116} textAnchor="end" fill="#cfe0ea" fontFamily={MONO} fontSize={11}>BOMBERS</text>
    <path d={poly(Array.from({ length: 40 }, (_, i) => prof(i / 39 * p)), false)} fill="none" stroke={AMBER} strokeWidth={2.2} />
    <circle cx={F(prof(p)[0])} cy={F(prof(p)[1])} r={5} fill={AMBER} />
    <text x={gx + 12} y={gy + 20} fill={INK} fontFamily={MONO} fontSize={12}>SIDE PROFILE: DIVE → LEVEL → THROUGH</text>
    <Label s="TOP VIEW · COMBAT BOX · JET ATTACKS FROM BEHIND" s2="SCHEMATIC, NOT TO SCALE" t={t} t0={t - u + 0.2} />
  </g>;
}

// ---------- 9. SPLIT-SCREEN KECEPATAN
export function Split({ t, u, d }: { t: number; u: number; d: number }) {
  const half = (left: boolean) => { const v = left ? 700 : 870, sp = left ? 700 : 870; const g = eio(seg(u, 0.3, d * 0.7)), cl = clouds(left ? 111 : 113, 12, 470, 200, 50, 120);
    const gx = left ? 320 : 960, gy = 560, R = 92, a = (-225 + 270 * c01(v * g / 1000) + nz(t, left ? 1 : 2) * 1.2) * Math.PI / 180;
    return <g clipPath={`url(#cl${left ? "L" : "R"})`}>
      <rect x={left ? -20 : 640} y={-20} width={660} height={H + 40} fill={left ? "url(#sky)" : "url(#skyHi)"} />
      <g transform={`translate(${left ? 0 : 640} 0)`}><CloudLayer cs={cl} off={t * sp * 0.9} op={0.45} blur="url(#blur6)" />
        {Array.from({ length: 8 }, (_, i) => { const x = ((-(t * sp * 2) - i * 190) % 900 + 900) % 900 - 100, y = 90 + i * 50; return <line key={i} x1={x} y1={y} x2={x + (left ? 60 : 110)} y2={y} stroke="#fff" opacity={0.12} />; })}</g>
      {left ? <Plane g="p51" x={470 + Math.sin(t) * 6} y={300} k={21} t={t} col="#1f2327" rim={0.25} /> : <Plane g="me262" x={1110 + Math.sin(t * 1.1) * 6} y={300} k={21} t={t} col="#1b1f23" rim={0.25} />}
      <circle cx={gx} cy={gy} r={R} fill="#0b0b0c" stroke="#3b3f43" strokeWidth={4} />
      {Array.from({ length: 11 }, (_, i) => { const b = (-225 + 27 * i) * Math.PI / 180; return <line key={i} x1={F(gx + (R - 4) * Math.cos(b))} y1={F(gy + (R - 4) * Math.sin(b))} x2={F(gx + (R - 16) * Math.cos(b))} y2={F(gy + (R - 16) * Math.sin(b))} stroke="#ece6d6" strokeWidth={2} />; })}
      <line x1={gx} y1={gy} x2={F(gx + (R - 18) * Math.cos(a))} y2={F(gy + (R - 18) * Math.sin(a))} stroke={left ? "#cfe0ea" : AMBER} strokeWidth={5} strokeLinecap="round" />
      <text x={gx} y={gy + R + 40} textAnchor="middle" fill={left ? "#cfe0ea" : AMBER} fontFamily={MONO} fontSize={30} fontWeight={700}>≈ {Math.round(v * g)} km/h</text>
      <text x={left ? 40 : 680} y={60} fill={INK} fontFamily={MONO} fontSize={18} fontWeight={700}>{left ? "BEST ALLIED PISTON FIGHTER" : "MESSERSCHMITT Me 262"}</text>
      <text x={left ? 40 : 680} y={86} fill={DIM} fontFamily={MONO} fontSize={14}>{left ? "P-51D MUSTANG · PROPELLER" : "TWO JUMO 004 JETS"}</text>
    </g>; };
  return <g>
    <defs><clipPath id="clL"><rect x={-20} y={-20} width={660} height={H + 40} /></clipPath><clipPath id="clR"><rect x={640} y={-20} width={660} height={H + 40} /></clipPath></defs>
    {half(true)}{half(false)}
    <line x1={640} y1={-20} x2={640} y2={H + 20} stroke="#fff" strokeWidth={3} opacity={0.8} />
    <text x={W - 40} y={H - 16} textAnchor="end" fill={DIM} opacity={0.7} fontFamily={MONO} fontSize={11}>TOP SPEEDS APPROXIMATE · SOURCES IN DESCRIPTION</text>
  </g>;
}

// ---------- 10. Me 262 dari depan mendekat (pembuka B02)
export function FrontJet({ t, u, d, label, label2 }: { t: number; u: number; d: number; label?: string; label2?: string }) {
  const k = eio(seg(u, 0, d)), s = lerp(16, 70, k);
  return <g transform={sh(t, 1 + 3 * k)}>
    <Sky id="skyHi" />
    <CloudLayer cs={clouds(121, 14, 540, 140, 70, 160)} off={t * 60} op={0.45} />
    <Me262Front x={640 + Math.sin(t * 0.8) * 8} y={330 + Math.sin(t * 1.1) * 5} s={s} glow={0.5 + 0.3 * Math.sin(t * 9)} rot={nz(t * 0.2, 1) * 3} />
    {label && <Label s={label} s2={label2} t={t} t0={t - u + 0.3} />}
  </g>;
}

// ---------- 11. Bidikan P-51 ke bawah: Me 262 roda turun di atas landasan
export function GunsightDown({ t, u, d }: { t: number; u: number; d: number }) {
  const k = eio(seg(u, 0, d)), S = lerp(3, 10, k), jx = lerp(820, 650, k), jy = lerp(250, 372, k);
  const pf = planform("me262"), pl = (pts: P[]) => poly(pts.map(([x, y]) => { const a = -20 * Math.PI / 180, X = x * Math.cos(a) - (y - 5.3) * Math.sin(a), Y = x * Math.sin(a) + (y - 5.3) * Math.cos(a); return [jx + X * S, jy + Y * S] as P; }));
  const r = rng(31);
  return <g transform={sh(t, 2.5)}>
    <g transform={`translate(${F(-k * 80)} ${F(-k * 60)}) scale(${F(1 + 0.25 * k)})`} >
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#3b4232" />
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={F(r() * 1500 - 100)} y={F(r() * 900 - 100)} width={F(90 + r() * 200)} height={F(60 + r() * 140)} fill={r() > 0.5 ? "#465039" : "#323927"} opacity={0.8} transform={`rotate(${F(-20 + r() * 8)} 640 360)`} />)}
      {Array.from({ length: 60 }, (_, i) => <circle key={"t" + i} cx={F(200 + r() * 900)} cy={F(100 + r() * 120)} r={F(8 + r() * 8)} fill="#232a1d" />)}
      <path d={poly([[300, 620], [1200, 220], [1230, 250], [330, 660]])} fill="#6a675d" />
      {Array.from({ length: 9 }, (_, i) => { const q = i / 9; return <line key={i} x1={F(lerp(320, 1210, q))} y1={F(lerp(638, 236, q))} x2={F(lerp(320, 1210, q + 0.04))} y2={F(lerp(638, 236, q + 0.04))} stroke="#ddd8c8" strokeWidth={3} />; })}
      <g transform={`translate(10 14)`} opacity={0.35}>{[pf.wingL, pf.wingR, pf.tail, pf.body].map((q, i) => <path key={i} d={pl(q)} fill="#000" />)}</g>
      {[pf.wingL, pf.wingR, pf.tail, pf.body].map((q, i) => <path key={i} d={pl(q)} fill="#8f9a8c" />)}
    </g>
    <path d="M-20,-20 L1300,-20 L1300,30 Q640,-10 -20,30 Z" fill="#0d0e0f" />
    <path d="M-20,740 L-20,620 Q640,580 1300,620 L1300,740 Z" fill="#0d0e0f" />
    <g stroke="#ffcf80" fill="none" strokeWidth={1.8} opacity={0.9}>
      <circle cx={640} cy={372} r={3} fill="#ffcf80" />
      {Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return <path key={i} d={`M${F(640 + 70 * Math.cos(a))},${F(372 + 70 * Math.sin(a) - 7)} l7,7 l-7,7 l-7,-7 Z`} />; })}
    </g>
    <Label s="FROM ABOVE: A JET WITH ITS WHEELS DOWN" s2="ILLUSTRATIVE VIEW" t={t} t0={t - u + 0.3} />
  </g>;
}

// ---------- jet super cepat membelah layar (smash cut)
export function SmashJet({ t, u, d, dir = 1 }: { t: number; u: number; d: number; dir?: number }) {
  const p = eio(seg(u, 0, d)), x = dir > 0 ? lerp(640, 2050, p) : lerp(620, -780, p);
  return <g transform={sh(t, 14 * (1 - p))}>
    <Sky id="skyHi" />
    <CloudLayer cs={clouds(131, 14, 520, 160, 70, 170)} off={t * 1400 * dir} op={0.5} blur="url(#blur10)" />
    <g filter="url(#mblur)"><Plane g="me262" x={x} y={420} k={115} t={t} flip={dir < 0} col="#101315" rim={0.2} /></g>
    <path d={`M${F(x - dir * 1400)},${380} L${F(x - dir * 500)},${400} L${F(x - dir * 1400)},${430} Z`} fill="#9aa0a4" opacity={0.25} filter="url(#blur10)" />
  </g>;
}

// ---------- COLD OPEN BARU (≈23 dtk): hitam + radio → JOLT → cut cepat → judul
export const COLD_LEN = 21.4;   // v6: kartu judul 4,9 → 3,3 dtk (jeda sepi dipangkas)
export function ColdOpen(t: number) {
  const shot = (a: number, b: number) => t >= a && t < b;
  let v: JSX.Element;
  if (t < 3.85) v = <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#000" />;
  else if (shot(3.85, 4.9)) v = <SmashJet t={t} u={t - 3.85} d={1.05} />;
  else if (shot(4.9, 7.6)) v = <Cockpit t={t} u={t - 4.9} d={2.7} grow={[260, 38]} fire={1.6} wob={1.3} />;
  else if (shot(7.6, 9.4)) v = <NoseCannons t={t} u={t - 7.6} d={1.8} />;
  else if (shot(9.4, 12.6)) v = <TailGunner t={t} u={t - 9.4} d={3.2} pass={[0.05, 0.95]} />;
  else if (shot(12.6, 15.0)) v = <WingHit t={t} u={t - 12.6} d={2.4} />;
  else if (shot(15.0, 17.4)) v = <Gauge t={t} u={t - 15} d={2.4} from={620} to={870} shake={1.6} label="≈ 870 km/h" />;
  else if (shot(17.4, 18.1)) v = <SmashJet t={t} u={t - 17.4} d={0.7} dir={-1} />;
  else { const u = t - 18.1; v = <g><rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#0c0b09" />
    <g opacity={F(eout(seg(u, 0.1, 0.6)) * (1 - seg(u, 2.75, 3.3)))} transform={`translate(640 330) scale(${F(1.04 - 0.04 * eout(seg(u, 0, 3.3)))}) translate(-640 -330)`}>
      <text x={640} y={320} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize={64} fontWeight={700} letterSpacing={8}>THE Me 262</text>
      <line x1={420} y1={348} x2={860} y2={348} stroke={AMBER} strokeWidth={2} />
      <text x={640} y={392} textAnchor="middle" fill={DIM} fontFamily={MONO} fontSize={22} letterSpacing={3}>WHY THE FASTEST FIGHTER OF THE WAR FAILED</text></g></g>; }
  const flash = t >= 3.85 && t < 3.95 ? 1 - (t - 3.85) / 0.1 : t >= 17.4 && t < 17.48 ? 0.8 : t >= 18.1 && t < 18.18 ? 0.6 : 0;
  const subA = Math.min(seg(t, 0.15, 0.3), 1 - seg(t, 3.8, 3.85)), subB = Math.min(seg(t, 9.55, 9.7), 1 - seg(t, 12.2, 12.5));
  return <g>{v}<Flash o={flash} />
    <Sub s={"Bandits, six o'clock high...\nwait. What is that?"} o={subA} />
    <Sub s={"No props!\nIt's got no propellers!"} o={subB} />
  </g>;
}
