// Me 262 · komponen cetak biru (profil samping, tampak atas, potongan Jumo 004). Turunan dari POC me262poc.tsx.
import React from "react";
import { P, W, H, F, c01, seg, eio, eout, smooth, poly, Draw, Typed, INK, DIM, PAPER, RLM76, RLM81, RLM82, G, rng, MONO, RED, AMBER } from "./kit";

const BODY = G.me262.body, CANOPY = G.me262.canopy!, WING = G.me262.parts[0], NAC = G.me262.parts[1], TAIL = G.me262.parts[2];
const r = rng(11);
const blob = (cx: number, cz: number, rx: number, rz: number, k: number): P[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, f = 0.65 + 0.55 * Math.abs(Math.sin(k * 7.3 + i * 2.1)); return [cx + Math.cos(a) * rx * f, cz + Math.sin(a) * rz * f] as P; });
const BLOTCH = Array.from({ length: 22 }, () => ({ x: 0.6 + r() * 9.6, z: 0.2 + r() * 0.8, rx: 0.35 + r() * 0.55, rz: 0.14 + r() * 0.16, c: r() < 0.55 ? RLM81 : RLM82 }));
const MOTTLE = Array.from({ length: 42 }, () => ({ x: 0.8 + r() * 9.2, z: -0.55 + r() * 0.85, r: 0.05 + r() * 0.09, c: r() < 0.5 ? RLM81 : RLM82, o: 0.35 + r() * 0.4 }));
const NACM = Array.from({ length: 16 }, () => ({ x: 2.5 + r() * 3.3, z: -0.62 - r() * 0.5, r: 0.05 + r() * 0.07, c: r() < 0.5 ? RLM81 : RLM82, o: 0.3 + r() * 0.3 }));
const RIVETS = Array.from({ length: 60 }, (_, i) => ({ x: 0.9 + (i % 30) * 0.3, z: i < 30 ? 0.28 : -0.22 }));

export type BPState = {
  draw?: number; fill?: number; camo?: number; det?: number; lineO?: number; run?: number; prop?: number; gear?: number;
  glowNac?: number; glowNose?: number; dims?: number; stations?: number; explode?: number; id?: string; col?: string;
};
/** profil samping Me 262. cx,cy = pusat (meter 5.3 di sumbu), S = px/m */
export function Me262Side({ t, cx, cy, S, st }: { t: number; cx: number; cy: number; S: number; st: BPState }) {
  const { draw = 1, fill = 0, camo = 0, det = 0, lineO = 1, run = 0, prop = 0, gear = 0, glowNac = 0, glowNose = 0, dims = 0, stations = 0, explode = 0, id = "bp", col = INK } = st;
  const NX = cx + 5.3 * S;
  const v = (dx = 0, dy = 0) => ([x, z]: P): P => [NX - x * S + dx, cy - z * S + dy];
  const ex = (k: number) => explode * k;
  const vb = v(), vw = v(-ex(10), ex(70)), vn = v(-ex(30), ex(150)), vt = v(-ex(110), -ex(40)), vc = v(ex(20), -ex(70));
  const body = smooth(BODY.map(vb));
  const nose = vb([0, 0]), tailX = vb([10.6, 0])[0];
  const wipe = nose[0] - (nose[0] - tailX + 20) * eio(fill), wipeC = nose[0] - (nose[0] - tailX + 20) * eio(camo);
  const exh = vn([6.1, -0.86]);
  const flick = 0.55 + 0.45 * (Math.sin(t * 113) * 0.5 + Math.sin(t * 71 + 1) * 0.5);
  const lw = Math.max(1.1, S / 50);
  return (
    <g>
      <defs>
        <clipPath id={id + "b"}><path d={body} /></clipPath>
        <clipPath id={id + "n"}><path d={smooth(NAC.map(vn))} /></clipPath>
        <clipPath id={id + "w"}><rect x={wipe} y={-H} width={W * 3} height={H * 3} /></clipPath>
        <clipPath id={id + "c"}><rect x={wipeC} y={-H} width={W * 3} height={H * 3} /></clipPath>
      </defs>
      {stations > 0 && <g opacity={stations}>
        <Draw d={`M${tailX - 40},${cy} L${nose[0] + 40},${cy}`} p={stations} w={0.8} c={DIM} o={0.5} />
        {[0, 2, 4, 6, 8, 10].map((x, i) => { const xx = vb([x, 0])[0]; return <g key={i}><Draw d={`M${xx},${cy - 14} L${xx},${cy + 14}`} p={stations} w={0.8} c={DIM} o={0.6} /><text x={xx + 4} y={cy + 26} fill={DIM} opacity={0.6 * stations} fontFamily={MONO} fontSize={11}>{`${x} m`}</text></g>; })}
      </g>}
      {run > 0 && <g>
        <path d={`M${exh[0]},${exh[1] - 6} q-180,6 -360,-2 l0,18 q200,2 360,-6 Z`} fill="#9a9488" opacity={0.18 * eout(run)} filter="url(#soft)" />
        <ellipse cx={exh[0] - 34} cy={exh[1] + 3} rx={44 + 10 * flick} ry={7 + 2 * flick} fill="url(#glow)" opacity={eout(run) * (0.35 + 0.35 * flick)} />
      </g>}
      {fill > 0 && <g clipPath={`url(#${id}w)`}>
        <g clipPath={`url(#${id}b)`}><rect x={-W} y={-H} width={W * 4} height={H * 3} fill={RLM76} /><path d={smooth([[-0.5, 0.18], [3, 0.12], [6, 0.18], [8.5, 0.2], [11, 0.25], [11, 3], [-0.5, 3]].map(vb))} fill={RLM82} /></g>
        <path d={smooth(WING.map(vw))} fill={RLM82} />
        <g clipPath={`url(#${id}n)`}><rect x={-W} y={-H} width={W * 4} height={H * 3} fill={RLM76} /></g>
        <path d={poly(TAIL.map(vt))} fill={RLM82} />
      </g>}
      {camo > 0 && <g clipPath={`url(#${id}c)`}>
        <g clipPath={`url(#${id}b)`}>
          <g filter="url(#spray)">{BLOTCH.map((b, i) => <path key={i} d={smooth(blob(b.x, b.z, b.rx, b.rz, i).map(vb))} fill={b.c} opacity={0.9} />)}</g>
          <g filter="url(#spray2)">{MOTTLE.map((m, i) => <path key={i} d={smooth(blob(m.x, m.z, m.r * 1.3, m.r, i + 40).map(vb))} fill={m.c} opacity={m.o * 0.8} />)}</g>
          <rect x={-W} y={-H} width={W * 4} height={H * 3} fill="url(#shade)" />
        </g>
        <g clipPath={`url(#${id}n)`}><g filter="url(#spray2)">{NACM.map((m, i) => <path key={i} d={smooth(blob(m.x, m.z, m.r * 1.3, m.r, i + 90).map(vn))} fill={m.c} opacity={m.o * 0.8} />)}</g><rect x={-W} y={-H} width={W * 4} height={H * 3} fill="url(#shade)" /></g>
      </g>}
      {det > 0 && <g opacity={eout(det)}>
        <g clipPath={`url(#${id}b)`} stroke="#1c1a14" strokeWidth={0.9} opacity={0.55} fill="none">
          {[1.6, 2.3, 4.5, 6.1, 7.6, 8.8].map((x, i) => { const a = vb([x, 1.2]), b = vb([x, -0.7]); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
        </g>
        <g clipPath={`url(#${id}b)`}>{RIVETS.map((rv, i) => { const [x, y] = vb([rv.x, rv.z]); return <circle key={i} cx={F(x)} cy={F(y)} r={0.9 * S / 80} fill="#1c1a14" opacity={0.4} />; })}</g>
        <path d={smooth(CANOPY.map(vc))} fill="#8fa3a8" opacity={0.85} />
        {[[0.42, 0.24], [0.62, 0.06]].map(([x, z], i) => { const [a, b] = vb([x, z]); return <rect key={i} x={a - 3 * S / 80} y={b - 3.2 * S / 80} width={14 * S / 80} height={6.4 * S / 80} rx={3 * S / 80} fill="#141310" />; })}
        {(() => { const [x, y] = vn([2.12, -0.83]); return <ellipse cx={x} cy={y} rx={4 * S / 80} ry={0.26 * S} fill="#1a1915" />; })()}
        {(() => { const [cx2, cy2] = vb([6.6, 0.08]); const a = 0.42 * S, w = 0.12 * S; return <path d={`M${cx2 - a},${cy2 - w} H${cx2 - w} V${cy2 - a} H${cx2 + w} V${cy2 - w} H${cx2 + a} V${cy2 + w} H${cx2 + w} V${cy2 + a} H${cx2 - w} V${cy2 + w} H${cx2 - a} Z`} fill="#121212" stroke="#f2f2ee" strokeWidth={2.4 * S / 80} />; })()}
      </g>}
      {gear > 0 && <g stroke={INK} strokeWidth={lw} fill="none" opacity={lineO}>
        {[[0.8, -0.42, 0.62, -1.5], [4.4, -0.62, 4.45, -1.72]].map(([a, b, c, d], i) => { const p = [vb([a, b]), vb([c, lerpZ(b, d, gear)])]; return <g key={i}><Draw d={`M${p[0][0]},${p[0][1]} L${p[1][0]},${p[1][1]}`} p={gear} w={lw} /><circle cx={p[1][0]} cy={p[1][1]} r={(i ? 0.42 : 0.3) * S * eout(gear)} /></g>; })}
      </g>}
      {prop > 0 && <g opacity={lineO}>
        <Draw d={`M${nose[0] + 6},${cy - 0.02 * S} L${nose[0] + 0.5 * S},${cy - 0.02 * S}`} p={prop} w={lw} c={AMBER} />
        <ellipse cx={nose[0] + 0.5 * S} cy={cy} rx={0.12 * S} ry={1.2 * S * eout(prop)} fill="none" stroke={AMBER} strokeWidth={lw} strokeDasharray="6 5" opacity={eout(prop)} />
      </g>}
      {glowNac > 0 && <ellipse cx={vn([4.1, -0.83])[0]} cy={vn([4.1, -0.83])[1]} rx={2.6 * S} ry={0.7 * S} fill="url(#glow)" opacity={0.55 * glowNac} />}
      {glowNose > 0 && <ellipse cx={nose[0] - 0.6 * S} cy={cy - 0.1 * S} rx={1.1 * S} ry={0.7 * S} fill="url(#glow)" opacity={0.55 * glowNose} />}
      <g opacity={lineO}>
        <Draw d={body} p={eio(draw)} w={lw * 1.15} c={col} />
        <Draw d={smooth(CANOPY.map(vc))} p={eio(c01(draw * 1.4 - 0.3))} w={lw * 0.8} c={col} />
        <Draw d={smooth(WING.map(vw))} p={eio(c01(draw * 1.3 - 0.2))} w={lw * 0.85} c={col} />
        <Draw d={smooth(NAC.map(vn))} p={eio(c01(draw * 1.3 - 0.25))} w={lw * 0.9} c={glowNac > 0 ? mixC(col, AMBER, glowNac) : col} />
        <Draw d={poly(TAIL.map(vt))} p={eio(c01(draw * 1.5 - 0.5))} w={lw * 0.8} c={col} />
      </g>
      {dims > 0 && <g opacity={dims}>
        <Draw d={`M${tailX},${cy + 1.85 * S} L${nose[0]},${cy + 1.85 * S}`} p={dims} w={1} />
        {dims > 0.95 && <g><rect x={(tailX + nose[0]) / 2 - 52} y={cy + 1.85 * S - 13} width={104} height={26} fill={PAPER} /><text x={(tailX + nose[0]) / 2} y={cy + 1.85 * S + 6} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize={17}>10.6 m</text></g>}
      </g>}
    </g>
  );
}
const lerpZ = (a: number, b: number, k: number) => a + (b - a) * eout(k);
function mixC(a: string, b: string, k: number) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * c01(k)).toString(16).padStart(2, "0")).join(""); }
export { mixC };

// ---------- tampak atas (planform) skematis. Hidung ke ATAS. sweep 0..1 (0 = sayap lurus prototipe awal, 1 = sapuan luar ≈18,5°)
// Bentang 12,5 m, panjang 10,6 m (umum). Bentuk digambar dari proporsi.
export function planform(kind: "me262" | "f86" | "mig15", sweep = 1): { body: P[]; wingL: P[]; wingR: P[]; tail: P[]; nacL?: P[]; nacR?: P[]; le: [P, P] } {
  if (kind === "me262") {
    const sw = Math.tan((18.5 * Math.PI / 180) * sweep);
    const rootLE = 3.5, rootTE = 6.3, semi = 6.24, tipC = 1.35, tipLE = rootLE + (semi - 0.6) * sw, tipTE = tipLE + tipC;
    const wingR: P[] = [[0.6, rootLE], [2.0, rootLE + 1.4 * sw * 0.55], [semi, tipLE], [semi, tipTE], [2.0, rootTE - 0.1], [0.6, rootTE]];
    const body: P[] = [[0, 0], [0.3, 0.4], [0.55, 1.4], [0.62, 3.0], [0.6, 6.0], [0.45, 8.5], [0.25, 10.0], [0, 10.6], [-0.25, 10.0], [-0.45, 8.5], [-0.6, 6.0], [-0.62, 3.0], [-0.55, 1.4], [-0.3, 0.4]];
    const tailR: P[] = [[0.3, 8.75], [2.55, 9.65], [2.55, 10.2], [0.3, 10.25]];
    const nac = (s: number): P[] => [[s * 1.55, 2.25], [s * 2.0, 2.1], [s * 2.45, 2.25], [s * 2.45, 5.5], [s * 2.0, 6.1], [s * 1.55, 5.5]];
    return { body, wingR, wingL: wingR.map(([x, y]) => [-x, y] as P), tail: [...tailR, ...tailR.slice().reverse().map(([x, y]) => [-x, y] as P)], nacR: nac(1), nacL: nac(-1), le: [[0.6, rootLE], [semi, tipLE]] };
  }
  // F-86 / MiG-15: sapuan 35° (perempat chord). Skematis.
  const L = kind === "f86" ? 11.4 : 10.1, semi = kind === "f86" ? 5.6 : 5.04, sw = Math.tan(35 * Math.PI / 180), rootLE = kind === "f86" ? 3.4 : 3.2, rootC = 3.1, tipC = 1.2;
  const tipLE = rootLE + (semi - 0.7) * sw;
  const wingR: P[] = [[0.7, rootLE], [semi, tipLE], [semi, tipLE + tipC], [0.7, rootLE + rootC]];
  const bw = kind === "f86" ? 0.7 : 0.78;
  const body: P[] = [[0, 0], [bw * 0.85, 0.3], [bw, 2.0], [bw, 6.5], [bw * 0.75, L - 0.6], [bw * 0.6, L], [-bw * 0.6, L], [-bw * 0.75, L - 0.6], [-bw, 6.5], [-bw, 2.0], [-bw * 0.85, 0.3]];
  const ty = kind === "f86" ? L - 2.0 : L - 1.6;
  const tailR: P[] = [[0.4, ty], [2.3, ty + 1.3], [2.3, ty + 1.9], [0.4, ty + 1.4]];
  return { body, wingR, wingL: wingR.map(([x, y]) => [-x, y] as P), tail: [...tailR, ...tailR.slice().reverse().map(([x, y]) => [-x, y] as P)], le: [[0.7, rootLE], [semi, tipLE]] };
}

// ---------- potongan Jumo 004 B (skematis): 8 tingkat kompresor aksial, 6 ruang bakar, turbin 1 tingkat, nozel dengan kerucut geser.
// x0..x0+len (px), sumbu cy, radius R. Aliran: dingin (biru) → panas (oranye). hot = turbin memerah 0..1, flow = partikel aliran 0..1
export function Jumo({ t, x0, cy, len, R, draw = 1, flow = 0, hot = 0, labels = 0, creep = 0, flame = 0, flameout = 0 }:
  { t: number; x0: number; cy: number; len: number; R: number; draw?: number; flow?: number; hot?: number; labels?: number; creep?: number; flame?: number; flameout?: number }) {
  const X = (f: number) => x0 + f * len;   // f = 0..1 sepanjang mesin (kiri = depan/intake)
  const cas = (s: number): P[] => [[X(0), cy + s * R * 0.92], [X(0.04), cy + s * R], [X(0.52), cy + s * R * 1.02], [X(0.66), cy + s * R * 1.06], [X(0.78), cy + s * R * 0.94], [X(1), cy + s * R * 0.72]];
  const hub: P[] = [[X(0.0), cy], [X(0.02), cy - R * 0.32], [X(0.1), cy - R * 0.42], [X(0.36), cy - R * 0.5], [X(0.52), cy - R * 0.52], [X(0.7), cy - R * 0.42], [X(0.78), cy - R * 0.3]];
  const hubB = hub.map(([x, y]) => [x, 2 * cy - y] as P).reverse();
  const bullet: P[] = [[X(0.86), cy - R * 0.32], [X(0.97), cy - R * 0.16], [X(1.02), cy], [X(0.97), cy + R * 0.16], [X(0.86), cy + R * 0.32]];
  const comp = Array.from({ length: 8 }, (_, i) => X(0.14 + i * 0.045));
  const turb = X(0.735);
  const lw = 1.6;
  const pr = rng(31);
  const parts = Array.from({ length: 70 }, () => ({ y: pr() * 2 - 1, ph: pr(), sp: 0.7 + pr() * 0.6 }));
  const glowT = hot > 0 ? `rgba(255,${Math.round(110 - 70 * hot)},40,${(0.25 + 0.6 * hot).toFixed(2)})` : "none";
  const lbl = (s: string, f: number, up: boolean, i: number) => {
    const x = X(f), y = up ? cy - R * 1.35 - 24 : cy + R * 1.35 + 34;
    return <g key={s} opacity={c01(labels * 4 - i)}><Draw d={`M${x},${up ? cy - R * 1.05 : cy + R * 1.05} L${x},${up ? y + 8 : y - 22}`} p={c01(labels * 4 - i)} w={0.8} c={DIM} />
      <text x={x} y={y} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize={15}>{s}</text></g>;
  };
  return (
    <g>
      {/* aliran: partikel dari intake → nozel, warna bergeser biru → oranye setelah ruang bakar */}
      {flow > 0 && parts.map((p, i) => {
        const f = ((t * 0.32 * p.sp + p.ph) % 1);
        const x = X(-0.08 + f * 1.25);
        const rr = f < 0.62 ? R * (0.5 + 0.42 * Math.abs(p.y)) : R * (0.25 + 0.5 * Math.abs(p.y)) * (f > 0.82 ? 0.9 : 1);
        const y = cy + Math.sign(p.y || 1) * rr;
        const hotK = c01((f - 0.55) / 0.15);
        const c = hotK > 0 ? `rgb(${Math.round(140 + 115 * hotK)},${Math.round(190 - 60 * hotK)},${Math.round(220 - 180 * hotK)})` : "#8fc3e0";
        const out = flameout > 0 && f > 0.6 ? 1 - flameout : 1;
        return <line key={i} x1={F(x)} y1={F(y)} x2={F(x - 10 - 18 * hotK)} y2={F(y)} stroke={c} strokeWidth={1.4} opacity={F(0.75 * flow * out)} strokeLinecap="round" />;
      })}
      {/* api/afterflow di nozel */}
      {flame > 0 && <ellipse cx={X(1.08)} cy={cy} rx={R * (0.9 + 0.5 * flame) * (0.85 + 0.15 * Math.sin(t * 50))} ry={R * 0.5} fill="url(#glow)" opacity={F(flame)} />}
      {/* turbin memerah */}
      {hot > 0 && <ellipse cx={turb} cy={cy} rx={R * 0.5} ry={R * 1.05} fill="url(#redglow)" opacity={F(0.4 + 0.6 * hot)} />}
      <Draw d={poly(cas(-1), false)} p={draw} w={lw} />
      <Draw d={poly(cas(1), false)} p={draw} w={lw} />
      <Draw d={poly([...hub, ...hubB], false)} p={c01(draw * 1.2 - 0.1)} w={lw * 0.8} c={DIM} />
      <Draw d={smooth(bullet.concat([[X(0.82), cy]]))} p={c01(draw * 1.3 - 0.3)} w={lw * 0.8} c={DIM} />
      {/* bilah kompresor (8 tingkat) */}
      {comp.map((x, i) => <g key={i}>
        <Draw d={`M${x},${cy - R * 0.48} L${x + 5},${cy - R * 0.95}`} p={c01(draw * 2 - 0.5 - i * 0.05)} w={2.2} c={BLUE} />
        <Draw d={`M${x},${cy + R * 0.48} L${x + 5},${cy + R * 0.95}`} p={c01(draw * 2 - 0.5 - i * 0.05)} w={2.2} c={BLUE} />
        <Draw d={`M${x + 10},${cy - R * 0.5} L${x + 13},${cy - R * 0.97}`} p={c01(draw * 2 - 0.6 - i * 0.05)} w={1} c={DIM} />
        <Draw d={`M${x + 10},${cy + R * 0.5} L${x + 13},${cy + R * 0.97}`} p={c01(draw * 2 - 0.6 - i * 0.05)} w={1} c={DIM} />
      </g>)}
      {/* ruang bakar (tampak 2 dari 6) */}
      {[-1, 1].map((s) => <Draw key={s} d={smooth([[X(0.53), cy + s * R * 0.6], [X(0.58), cy + s * R * 0.88], [X(0.68), cy + s * R * 0.92], [X(0.72), cy + s * R * 0.62], [X(0.68), cy + s * R * 0.52], [X(0.58), cy + s * R * 0.5]])} p={c01(draw * 2 - 0.8)} w={1.3} c={AMBER} />)}
      {/* turbin 1 tingkat (bilah bisa melengkung karena creep) */}
      {[-1, 1].map((s) => {
        const bend = creep * 9;
        return <g key={s}>{[0, 1, 2].map((j) => <path key={j} d={`M${turb + j * 4 - 4},${cy + s * R * 0.34} Q${turb + j * 4 - 4 + bend},${cy + s * R * 0.66} ${turb + j * 4 - 4 + bend * 1.6},${cy + s * R * (0.98 - creep * 0.04)}`} fill="none"
          stroke={hot > 0.05 ? mixC("#f1ece0", "#ff6a30", hot) : INK} strokeWidth={2.4} opacity={F(c01(draw * 2 - 1))} />)}</g>;
      })}
      {labels > 0 && <g>
        {lbl("COMPRESSOR · 8 STAGES", 0.3, true, 0)}
        {lbl("COMBUSTION · 6 CHAMBERS", 0.62, false, 1)}
        {lbl("TURBINE · 1 STAGE", 0.74, true, 2)}
        {lbl("NOZZLE", 0.95, false, 3)}
      </g>}
    </g>
  );
}
const BLUE = "#9ccbe6";

/** ikon bom kecil, ikon pembom/pemburu sederhana untuk peta & garis waktu */
export const IconBomb: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = INK }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={0} rx={4} ry={9} fill={c} /><path d="M-4,-7 L4,-7 L3,-12 L-3,-12 Z" fill={c} /></g>;
export { Typed };
