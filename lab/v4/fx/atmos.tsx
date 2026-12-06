// lab/v4/fx/atmos.tsx — lapisan atmosfer & efek tempur 2.5D untuk order Bagration (Nanda 6 Des 2026, F3). LAB SAJA.
// Semua di ruang layar (px) kecuali disebut lain; dipanggil dari frameSVG adegan (airscene3) yang tahu proyeksi kamera.
//   * GVignette   : vignette gelap + sedikit desaturasi saat beban G tinggi (greyout 4–6 G), dipicu pull-out
//   * Dust        : partikel debu/serbuk melayang, 3 lapis kedalaman (paralaks), menyala hangat di dekat ledakan
//   * Sparks      : bunga api balistik (garis pendek = motion blur 1/60 dtk) dari tiap ledakan
//   * RimSpill    : cahaya hangat ledakan/api (blend "screen") = rim light pada pesawat/kendaraan yang melintas di depannya
//   * SootFG      : jelaga & abu di latar paling depan (2.5D: paralaks paling cepat, blur terkuat), muncul setelah ada api
//   * Casing      : selongsong kuningan yang berputar jatuh (dipakai untuk recoil + ejeksi kanon sayap)
// Kejujuran: ini pendekatan sinematik 2D (bukan simulasi partikel/volumetrik 3D). Rim light = tumpahan cahaya radial,
// bukan normal per-piksel. Angka G dihitung dari lintasan (v·dθ/dt / g + cos θ), bukan model aerodinamis penuh.
import React from "react";
import { hash } from "../../../src/ww2/v2/math";
import { W, H } from "./cine";

const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** sumber cahaya hangat di layar: x,y px; r = jari-jari pengaruh px; i = intensitas 0..1 */
export type Light = { x: number; y: number; r: number; i: number };

export function AtmosDefs() {
  return <>
    {/* elips mengikuti frame sinema 2.39:1 (letterbox), terowongan pandang greyout */}
    <radialGradient id="at-vig" gradientUnits="userSpaceOnUse" cx={W / 2} cy={H / 2} r={W * 0.56} gradientTransform={`translate(0,${H / 2}) scale(1,0.5) translate(0,${-H / 2})`}><stop offset="0.38" stopColor="#000" stopOpacity={0} /><stop offset="0.72" stopColor="#070605" stopOpacity={0.6} /><stop offset="0.95" stopColor="#000" stopOpacity={0.96} /></radialGradient>
    <radialGradient id="at-warm"><stop offset="0" stopColor="#ffb257" stopOpacity={0.85} /><stop offset="0.35" stopColor="#ff8a33" stopOpacity={0.35} /><stop offset="1" stopColor="#ff6a1a" stopOpacity={0} /></radialGradient>
    <radialGradient id="at-mote"><stop offset="0" stopColor="#efe3c8" stopOpacity={1} /><stop offset="1" stopColor="#efe3c8" stopOpacity={0} /></radialGradient>
    <filter id="at-soot" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter>
    <filter id="at-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={1.2} /></filter>
  </>;
}

/** faktor beban (n, G) dari lintasan: n = v·dθ/dt / 9,81 + cos θ  (θ = sudut lintasan, rad) */
export function gLoad(v: number, dHdt_deg: number, h_deg: number) { return (v * dHdt_deg * Math.PI / 180) / 9.81 + Math.cos(h_deg * Math.PI / 180); }

/** vignette G: mulai terasa >3 G, penuh (greyout) di ±6 G. Negatif G (dorong hidung) = sedikit kemerahan (redout ringan) */
export function GVignette({ g, w = 1 }: { g: number; w?: number }) {
  const k = cl((g - 3) / 3) * w, kr = cl((-g - 0.5) / 2) * w; if (k < 0.02 && kr < 0.02) return null;
  return <g pointerEvents="none">
    {k > 0.02 && <rect width={W} height={H} fill="url(#at-vig)" opacity={F(0.25 + 0.75 * k)} />}
    {k > 0.02 && <rect width={W} height={H} fill="#5d5f5c" opacity={F(0.22 * k * k)} style={{ mixBlendMode: "saturation" } as any} />}
    {kr > 0.02 && <rect width={W} height={H} fill="url(#at-vig)" opacity={F(0.5 * kr)} style={{ mixBlendMode: "multiply" } as any} />}
    {kr > 0.02 && <rect width={W} height={H} fill="#7a1d12" opacity={F(0.12 * kr)} style={{ mixBlendMode: "multiply" } as any} />}
  </g>;
}

/** guncangan kamera pull-up: getaran frekuensi rendah sebanding (G-3), px */
export function gShake(g: number, t: number, noise: (x: number, s: number) => number) {
  const k = cl((g - 3) / 3) * 3.2; return [k * noise(t * 7, 301), k * noise(t * 8.5, 307)];
}

/** debu melayang: 3 lapis (jauh kecil lambat, dekat besar cepat & kabur), panX = pergeseran kamera (px pada tanah z=1) */
export function Dust({ t, panX, strength = 1, lights = [], n = 70 }: { t: number; panX: number; strength?: number; lights?: Light[]; n?: number }) {
  if (strength < 0.02) return null; const o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const L = i % 3, par = [0.35, 1, 2.4][L], sz = [0.9, 1.6, 3.2][L] * (0.7 + 0.6 * hash(i * 2.3)), span = W + 240;
    const x = ((hash(i * 7.1) * span - panX * par * 0.08 + Math.sin(t * 0.3 + i) * 14 + t * (4 + 6 * hash(i * 3.9)) * par) % span + span) % span - 120;
    const y = ((hash(i * 4.7) * (H + 80) - t * (2 + 5 * hash(i)) * par + Math.sin(t * 0.5 + i * 1.7) * 9) % (H + 80) + (H + 80)) % (H + 80) - 40;
    let lit = 0; for (const l of lights) lit += l.i * cl(1 - Math.hypot(x - l.x, y - l.y) / (l.r * 1.4));
    const op = (0.1 + 0.14 * hash(i * 9.3)) * strength + 0.5 * cl(lit);
    o.push(<circle key={i} cx={F(x)} cy={F(y)} r={F(sz * (1 + 0.6 * cl(lit)))} fill={lit > 0.08 ? "#ffd59a" : "url(#at-mote)"} opacity={F(cl(op))} filter={L === 2 ? "url(#at-soft)" : undefined} />);
  }
  return <g pointerEvents="none">{o}</g>;
}

/** bunga api balistik: a = umur ledakan (dtk), m = px per meter di titik ledakan; streak = arah kecepatan × 1/60 dtk */
export function Sparks({ x, y, a, m, seed, n = 22, big = 1 }: { x: number; y: number; a: number; m: number; seed: number; n?: number; big?: number }) {
  if (a < 0 || a > 1.4) return null; const o: React.ReactNode[] = [];
  for (let j = 0; j < n; j++) {
    const life = 0.5 + 0.9 * hash(seed + j * 3.1); if (a > life) continue;
    const ang = -Math.PI / 2 + (hash(seed + j * 7.7) - 0.5) * 2.6, v = (8 + 22 * hash(seed + j * 5.3)) * big;
    const vx = Math.cos(ang) * v, vy = Math.sin(ang) * v, px = x + vx * a * m, py = y + (vy * a + 4.9 * a * a) * m;
    const sx = vx / 60 * m, sy = (vy + 9.8 * a) / 60 * m, k = 1 - a / life;
    o.push(<line key={j} x1={F(px - sx)} y1={F(py - sy)} x2={F(px)} y2={F(py)} stroke={k > 0.5 ? "#fff1c2" : "#ffb04a"} strokeWidth={F(Math.max(0.8, 0.07 * m))} strokeLinecap="round" opacity={F(k)} />);
  }
  return <g pointerEvents="none">{o}</g>;
}

/** tumpahan cahaya hangat ledakan/api (screen blend) -> sisi pesawat/kendaraan yang menghadap api ikut menyala */
export function RimSpill({ lights }: { lights: Light[] }) {
  const L = lights.filter((l) => l.i > 0.02 && l.x > -l.r && l.x < W + l.r && l.y > -l.r && l.y < H + l.r); if (!L.length) return null;
  return <g pointerEvents="none" style={{ mixBlendMode: "screen" } as any}>
    {L.map((l, i) => <circle key={i} cx={F(l.x)} cy={F(l.y)} r={F(l.r)} fill="url(#at-warm)" opacity={F(cl(l.i))} />)}
  </g>;
}

/** jelaga foreground: gumpalan gelap kabur di tepi bawah + serpih abu jatuh; k = 0..1 (naik setelah api pertama) */
export function SootFG({ t, panX, k }: { t: number; panX: number; k: number }) {
  if (k < 0.02) return null; const o: React.ReactNode[] = [], span = W + 900;
  for (let i = 0; i < 5; i++) {
    const x = ((hash(i * 3.3) * span - panX * 1.6 + t * 22) % span + span) % span - 450, y = H - 70 - 40 * hash(i * 5.9) + 10 * Math.sin(t * 0.4 + i);
    o.push(<ellipse key={"b" + i} cx={F(x)} cy={F(y)} rx={F(200 + 140 * hash(i))} ry={F(55 + 35 * hash(i * 2))} fill="#16130f" opacity={F(0.32 * k)} filter="url(#at-soot)" />);
  }
  for (let i = 0; i < 26; i++) {
    const x = ((hash(i * 8.1) * (W + 200) - panX * 1.2 + Math.sin(t * 1.3 + i) * 20) % (W + 200) + (W + 200)) % (W + 200) - 100;
    const y = ((hash(i * 6.2) * (H + 60) + t * (28 + 30 * hash(i))) % (H + 60)) - 30, r = 1.2 + 2.6 * hash(i * 1.9);
    o.push(<rect key={"a" + i} x={F(x)} y={F(y)} width={F(r * 1.6)} height={F(r)} transform={`rotate(${F(t * 90 * (hash(i) - 0.5) + i * 40)},${F(x)},${F(y)})`} fill="#24201b" opacity={F(0.75 * k)} />);
  }
  return <g pointerEvents="none">{o}</g>;
}

/** selongsong kuningan (panjang len px), berputar */
export function Casing({ x, y, len, rot, op = 1 }: { x: number; y: number; len: number; rot: number; op?: number }) {
  const l = Math.max(1.6, len), w = Math.max(0.8, l * 0.28);
  return <g transform={`translate(${F(x)},${F(y)}) rotate(${F(rot)})`} opacity={F(op)}><rect x={F(-l / 2)} y={F(-w / 2)} width={F(l)} height={F(w)} rx={F(w * 0.3)} fill="#b88a3a" />
    <rect x={F(-l / 2)} y={F(-w / 2)} width={F(l)} height={F(w * 0.35)} fill="#f0cf86" opacity={0.7} /></g>;
}
