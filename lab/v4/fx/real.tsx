// lab/v4/fx/real.tsx — gaya "Realistic 2D / 2.5D" (arahan Nanda 5 Des 2026). LAB SAJA. Prosedural, tanpa aset luar.
// Bedanya dengan cine.tsx (semi-realistis): kamera rendah ber-cakrawala bebas (hz), lapisan kedalaman multiplane
// (hutan jauh berkabut, desa, deret pohon, ladang bertekstur rumput, tiang telegraf, jalan tanah berjejak roda, rumput depan buram = DOF),
// kendaraan berbayang (cahaya matahari dari kanan atas), bayangan jatuh, kotoran/lumpur, tekstur cat (grain lukisan).
// Koordinat: dunia m. Kamera {cx, cy = tinggi mata (m), S = px/m pada z=1, hz = y cakrawala (px)}. Titik (x,y,z): sx = W/2+(x-cx)S/z, sy = hz-(y-cy)S/z.
import React from "react";
import { PAINT, Mark } from "../scenes/faction";
import { hash, mixHex } from "../../../src/ww2/v2/math";
import { W, H } from "./cine";
import { AAUnit, AAKind } from "./aa";
import { SteppeGround, FogLayers } from "./terrain";

const F = (n: number) => Math.round(n * 10) / 10;
export type RCam = { cx: number; cy: number; S: number; hz: number; f?: number };
/** jarak kamera ke bidang subjek (m) */
export const Dist = (c: RCam) => (c.f ?? 1256) / c.S;
export const rx = (c: RCam, x: number, z = 1) => W / 2 + (x - c.cx) * c.S / z;
export const ry = (c: RCam, y: number, z = 1) => c.hz - (y - c.cy) * c.S / z;
const HAZE = "#c9cfc6";
let VIS = 2600;   // jarak pandang efektif (m); dinaikkan untuk kamera tinggi (melihat ke bawah, lapisan kabut lebih tipis)
const hz2 = (col: string, dist: number) => mixHex(col, HAZE, Math.min(0.9, 1 - Math.exp(-dist / VIS)));   // perspektif udara (dist = m)

export function RealDefs() {
  return <>
    {/* asap/ledakan "realistic animation": tepi bulatan dipecah turbulensi + sedikit blur, supaya tidak terlihat seperti lingkaran kartun */}
    <filter id="rl-smoke" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="4" seed="9" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d" /><feGaussianBlur in="d" stdDeviation="1.6" /></filter>
    <filter id="rl-paint" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="5" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" /></filter>
    <filter id="rl-grass" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.08" numOctaves="3" seed="21" />
      <feColorMatrix values="0 0 0 0 0.20  0 0 0 0 0.22  0 0 0 0 0.10  0 0 0 1.1 -0.45" /></filter>
    <filter id="rl-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="9" />
      <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0.9 -0.35" /></filter>
    <filter id="rl-dirt" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.08 0.5" numOctaves="3" seed="13" />
      <feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.19  0 0 0 0 0.12  0 0 0 1.2 -0.5" /></filter>
    <filter id="rl-dof" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="rl-dof2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
    <filter id="rl-shadow" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
    <filter id="rl-weather" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.35 0.9" numOctaves="3" seed="17" />
      <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 1.4 -0.62" /></filter>
    {/* bayang benda: terang di atas (matahari), gelap di bawah */}
    <linearGradient id="rl-vsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6dc" stopOpacity={0.28} /><stop offset="0.35" stopColor="#fff6dc" stopOpacity={0} /><stop offset="0.75" stopColor="#000" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0.38} /></linearGradient>
    <linearGradient id="rl-mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b4a33" stopOpacity={0} /><stop offset="1" stopColor="#4a3b28" stopOpacity={0.75} /></linearGradient>
    <linearGradient id="rl-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a8a6a" /><stop offset="0.5" stopColor="#857455" /><stop offset="1" stopColor="#6e5f45" /></linearGradient>
    <linearGradient id="rl-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3cf" stopOpacity={0.9} /><stop offset="0.25" stopColor="#fff3cf" stopOpacity={0} /></linearGradient>
  </>;
}

/** siluet garis hutan/pohon pada kedalaman z (tinggi h m), dari kumpulan mahkota pohon (cemara runcing + birch bulat) */
function treeline(c: RCam, z: number, h: number, col: string, seed: number, gap = 0.25, key = "") {
  const k = c.S / z, step = 4.5, x0 = Math.floor((c.cx - (W / 2 + 60) / k) / step) * step, x1 = c.cx + (W / 2 + 60) / k, base = ry(c, 0, z);
  let d = `M${F(rx(c, x0, z))},${F(base + 2)}`;
  for (let x = x0; x <= x1; x += step) { const i = Math.round(x / step), hh = hash(i * 1.7 + seed), open = hash(i * 0.37 + seed * 3) < gap ? 0.15 : 1;
    const th = h * open * (0.55 + 0.6 * hh), sx = rx(c, x, z), w = step * k;
    if (hh > 0.55) d += ` L${F(sx)},${F(base - th * 0.55 * k)} L${F(sx + w * 0.5)},${F(base - th * k)} L${F(sx + w)},${F(base - th * 0.5 * k)}`;   // cemara
    else d += ` L${F(sx)},${F(base - th * 0.7 * k)} Q${F(sx + w * 0.5)},${F(base - th * 1.15 * k)} ${F(sx + w)},${F(base - th * 0.72 * k)}`; }   // pohon daun
  d += ` L${F(rx(c, x1, z))},${F(base + 2)} Z`;
  return <path key={key} d={d} fill={col} filter="url(#rl-paint)" />;
}

/** daratan realistis kamera rendah. t untuk asap desa. road: true = jalan tanah di bidang subjek. */
export function RealGround({ c, t, road = true, poles = true, village = true, snow = false }: { c: RCam; t: number; road?: boolean; poles?: boolean; village?: boolean; snow?: boolean }) {
  // snow = no man's land musim dingin: salju tipis kotor, tanah lumpur tercacah, hutan gundul kelabu (arahan Nanda 6 Des 2026)
  const o: React.ReactNode[] = [], G = ry(c, 0, 1), D = Dist(c), Z = (m: number) => m / D; VIS = 2600 * (1 + c.cy / 110);   // jarak nyata (m) -> faktor z
  // dasar tanah (gradasi dari cakrawala berkabut ke dekat yang hangat)
  o.push(<defs key="d"><linearGradient id="rl-land" gradientUnits="userSpaceOnUse" x1="0" y1={F(c.hz)} x2="0" y2={F(Math.max(G, c.hz + 40) + 60)}>
    {snow ? <><stop offset="0" stopColor="#c4c8c6" /><stop offset="0.25" stopColor="#b3b4ad" /><stop offset="0.7" stopColor="#9a968a" /><stop offset="1" stopColor="#7c7363" /></>
      : <><stop offset="0" stopColor="#b9bfae" /><stop offset="0.25" stopColor="#8f9468" /><stop offset="0.7" stopColor="#6e7442" /><stop offset="1" stopColor="#5d5f36" /></>}</linearGradient></defs>);
  o.push(<rect key="base" x={0} y={F(c.hz - 1)} width={W} height={F(H - c.hz + 1)} fill="url(#rl-land)" />);
  if (snow) o.push(<SteppeGround key="steppe" c={c} D={D} VIS={VIS} />);   // tekstur relief + material (terrain.tsx) menggantikan petak; digambar sebelum garis hutan
  // lapisan jauh
  o.push(treeline(c, Z(4500), 26, hz2(snow ? "#5d6260" : "#3e4a36", 4500), 3, 0.05, "t900"));
  if (!(snow && c.cy > 60)) o.push(treeline(c, Z(2000), 22, hz2(snow ? "#4f5350" : "#38452f", 2000), 7, snow ? 0.45 : 0.15, "t420"));
  if (village) { const z = Z(1100), k = c.S / z;   // desa: izba atap pelana + asap
    for (let i = -3; i <= 3; i++) { const sp = 40 * z, wx = Math.round(c.cx / sp) * sp + i * sp + 0.3 * sp * hash(i * 2.3), w = 9 + 4 * hash(i), hh = 3.2, sx = rx(c, wx, z), sy = ry(c, 0, z), dk = hz2("#4a3e33", 1100);
      if (hash(i * 5.1 + 1) < 0.35 || sx < -80 || sx > W + 80) continue;
      o.push(<g key={"vh" + i} filter="url(#rl-paint)"><rect x={F(sx)} y={F(sy - hh * k)} width={F(w * k)} height={F(hh * k)} fill={dk} />
        <path d={`M${F(sx - 0.6 * k)},${F(sy - hh * k)} L${F(sx + w * k / 2)},${F(sy - (hh + 3.6) * k)} L${F(sx + (w + 0.6) * k)},${F(sy - hh * k)} Z`} fill={hz2("#5b4f3c", 1100)} /></g>);
      if (hash(i * 9.7) < 0.5) for (let q = 0; q < 8; q++) { const a = ((t * 0.12 + q / 8) % 1), r = (2 + a * 14) * k;
        o.push(<circle key={`vs${i}_${q}`} cx={F(sx + w * k / 2 + a * 22 * k)} cy={F(sy - (hh + 4 + a * 40) * k)} r={F(r)} fill={hz2("#4c4842", 1100)} opacity={F(0.45 * (1 - a))} filter="url(#rl-dof)" />); } } }
  if (!(snow && c.cy > 60)) o.push(treeline(c, Z(650), snow ? 11 : 17, hz2(snow ? "#3e3f3b" : "#33402a", 650), 11, snow ? 0.7 : 0.4, "t110"));
  // ladang berperspektif: pita kedalaman, tekstur rumput, petak terang/gelap (bayang awan)
  // baris petak dari cakrawala ke bawah frame; dari udara (cy besar) baris bawah frame jauh lebih dalam
  const zBot = Math.max(1.35, c.cy * c.S / Math.max(40, H - c.hz)), zTop = Math.max(Z(4000), zBot * 40), zs: number[] = [];
  for (let z = zTop; z > zBot; z /= 1.33) zs.push(z); zs.push(zBot * 0.98);
  const cols = snow ? (c.cy > 60 ? ["#bfc1bc", "#b5b5ae", "#aaa79e", "#c4c6c1", "#a09a8e", "#b8b7b0", "#5c605a", "#c9cbc6", "#958e81"]
      : ["#b9bbb5", "#a9a79d", "#8f877a", "#c6c8c3", "#7a6e5e", "#b0aea4", "#6b5f4f", "#cfd1cc"])
    : c.cy > 60 ? ["#6f7744", "#7a7a4a", "#5d6a38", "#8a845a", "#3f4a2c", "#76724a", "#34402a", "#9a8f64"]   // dari udara: petak ladang + hutan gelap + tanah bajak
    : ["#6f7744", "#7a7a4a", "#66703e", "#7f7d52", "#6b7543", "#76724a"];
  if (!snow) for (let j = 0; j < zs.length - 1; j++) { const y0 = ry(c, 0, zs[j]), y1 = Math.min(H, ry(c, 0, zs[j + 1])); if (y0 > H) break; if (y1 - y0 < 0.5) continue;
    const zm = Math.sqrt(zs[j] * zs[j + 1]), k = c.S / zm, pw = (60 + 50 * hash(j * 1.3)) * Math.min(6, Math.max(1, zm * D / 300));
    const xa = Math.floor((c.cx - W / 2 / k) / pw) - 1, xb = Math.ceil((c.cx + W / 2 / k) / pw) + 1;
    const z0 = zs[j], z1 = Math.max(zs[j + 1], 1e-3), off = pw * hash(j * 4.7), sk = (hash(j * 2.9) - 0.5) * 0.6 * pw;   // petak sawah berbentuk trapesium perspektif, batas tiap baris digeser
    for (let i = xa; i <= xb; i++) { const xL = i * pw + off, xR = xL + pw, cl = hz2(mixHex(cols[Math.floor(hash(i * 7.1 + j * 3) * cols.length)], "#3d4426", 0.15 * hash(i + j * 9)), zm * D);
      const pts = [[rx(c, xL, z0), y0], [rx(c, xR, z0), y0], [rx(c, xR + sk, z1), y1 + 0.8], [rx(c, xL + sk, z1), y1 + 0.8]].map(([x, y]) => `${F(x)},${F(y)}`).join(" ");
      o.push(<polygon key={`f${j}_${i}`} points={pts} fill={cl} stroke={cl} strokeWidth={0.8} />);
      if (hash(i * 3.3 + j) > 0.55 && y1 - y0 > 3) o.push(<line key={`fl${j}_${i}`} x1={F(rx(c, xL, z0))} y1={F(y0)} x2={F(rx(c, xL + sk, z1))} y2={F(y1)} stroke={hz2("#4c5232", zm * D)} strokeWidth={F(Math.max(0.6, 2.2 * k))} opacity={0.6} />); } }
  if (snow && process.env.NOFOG !== "1") o.push(<FogLayers key="fog" c={c} t={t} D={D} />);
  if (false) o.push(<rect key="sdirt" x={0} y={F(c.hz)} width={W} height={F(H - c.hz)} filter="url(#rl-dirt)" opacity={0.3} style={{ mixBlendMode: "multiply" }} />);
  const gT = ry(c, 0, Z(400));
  if (gT < H) { o.push(<rect key="grass" x={0} y={F(gT)} width={W} height={F(H - gT)} filter={snow ? "url(#rl-dirt)" : "url(#rl-grass)"} opacity={snow ? 0.3 : 0.85} style={{ mixBlendMode: "multiply" }} />);
    o.push(<rect key="grain" x={0} y={F(gT)} width={W} height={F(H - gT)} filter="url(#rl-grain)" opacity={0.35} style={{ mixBlendMode: "overlay" }} />); }
  // kabut cakrawala
  o.push(<rect key="hz" x={0} y={F(c.hz - 26)} width={W} height={40} fill={HAZE} opacity={0.5} filter="url(#rl-dof)" />);
  // tiang telegraf di belakang jalan (z=2.4), kawat melendut
  if (poles) { const z = Z(D + 28), k = c.S / z, sp = 45, i0 = Math.floor((c.cx - W / 2 / k) / sp) - 1, i1 = Math.ceil((c.cx + W / 2 / k) / sp) + 1, base = ry(c, 0, z), top = ry(c, 7, z);
    const px: number[] = []; for (let i = i0; i <= i1; i++) px.push(rx(c, i * sp + 9, z));
    const col = hz2("#3b3128", D + 28);
    px.forEach((x, i) => o.push(<g key={"pl" + i}><line x1={F(x)} y1={F(base)} x2={F(x)} y2={F(top)} stroke={col} strokeWidth={F(Math.max(1, 0.22 * k))} /><line x1={F(x - 0.7 * k)} y1={F(top + 0.4 * k)} x2={F(x + 0.7 * k)} y2={F(top + 0.4 * k)} stroke={col} strokeWidth={F(Math.max(1, 0.1 * k))} /></g>));
    for (let i = 0; i < px.length - 1; i++) o.push(<path key={"wr" + i} d={`M${F(px[i])},${F(top + 0.45 * k)} Q${F((px[i] + px[i + 1]) / 2)},${F(top + 1.3 * k)} ${F(px[i + 1])},${F(top + 0.45 * k)}`} fill="none" stroke={col} strokeWidth={0.8} opacity={0.7} />); }
  // jalan tanah: pita z 1.35 .. 0.8 (subjek di z=1), jejak roda gelap, genangan memantulkan langit
  if (road) { const ya = ry(c, 0, Z(D + 5)), yb = Math.min(H, ry(c, 0, Z(Math.max(2, D - 3))));
    if (ya < H && yb - ya > 1) { o.push(<rect key="rd" x={0} y={F(ya)} width={W} height={F(yb - ya)} fill="url(#rl-road)" />);
      if (snow) o.push(<rect key="rdm" x={0} y={F(ya)} width={W} height={F(yb - ya)} fill="#4a3b2a" opacity={0.55} />);
      o.push(<rect key="rdt" x={0} y={F(ya)} width={W} height={F(yb - ya)} filter="url(#rl-dirt)" opacity={0.9} style={{ mixBlendMode: "multiply" }} />);
      for (const zz of [Z(D + 3.4), Z(D + 2), Z(D - 0.9), Z(D - 2.2)]) { const y = ry(c, 0, zz); o.push(<rect key={"rut" + zz} x={0} y={F(y - 0.06 * c.S)} width={W} height={F(Math.max(1, 0.12 * c.S / zz))} fill="#4f4130" opacity={F(0.45 * Math.min(1, 6 / c.cy))} />); }
      for (let i = -2; i < 4; i++) { const wx = Math.round(c.cx / 37) * 37 + i * 37 + 11 * hash(i * 4.1); if (hash(i * 2.9 + 0.3) < 0.5) continue; const sx = rx(c, wx, 0.95), y = ry(c, 0, 0.95);
        o.push(<ellipse key={"pd" + i} cx={F(sx)} cy={F(y)} rx={F(2.4 * c.S)} ry={F(0.12 * c.S)} fill="#a9b7bd" opacity={0.55} />); }
      o.push(<rect key="rde" x={0} y={F(ya - 0.1 * c.S)} width={W} height={F(Math.max(1.5, 0.2 * c.S))} fill={snow ? "#cdd0cb" : "#5a6034"} opacity={F(0.6 * Math.min(1, 6 / c.cy))} filter="url(#rl-paint)" />); } }
  return <g>{o}</g>;
}

/** rumput & gulma latar depan (z<1): buram (DOF), parallax kuat, gelap kontra-cahaya */
export function Foreground({ c, z = 0.5, dens = 1 }: { c: RCam; z?: number; dens?: number }) {
  const k = c.S / z, y = ry(c, 0, z), o: React.ReactNode[] = []; if (y > H + 40) return null;
  const step = 0.6, x0 = Math.floor((c.cx - (W / 2 + 80) / k) / step) * step;
  for (let x = x0; x < c.cx + (W / 2 + 80) / k; x += step) { const i = Math.round(x / step); if (hash(i * 1.3) > 0.55 * dens) continue;
    const sx = rx(c, x, z), h = (0.25 + 0.6 * hash(i * 2.1)) * k, lean = (hash(i * 3.7) - 0.5) * 0.4 * h;
    o.push(<path key={i} d={`M${F(sx - 0.04 * k)},${F(y + 4)} Q${F(sx + lean * 0.3)},${F(y - h * 0.6)} ${F(sx + lean)},${F(y - h)} Q${F(sx + lean * 0.2 + 0.02 * k)},${F(y - h * 0.5)} ${F(sx + 0.06 * k)},${F(y + 4)} Z`} fill={hash(i * 5.3) < 0.3 ? "#3d3a22" : "#2c331b"} />); }
  o.push(<rect key="soil" x={0} y={F(y)} width={W} height={F(Math.max(0, H - y))} fill="#2f2a1c" />);
  return <g filter="url(#rl-dof)" opacity={0.95}>{o}</g>;
}

/** bayangan jatuh lembut di tanah (matahari kanan atas -> bayang ke kiri) */
export const Shadow = ({ x, y, w, k }: { x: number; y: number; w: number; k: number }) =>
  <ellipse cx={F(x - w * 0.08 * k)} cy={F(y + 0.05 * k)} rx={F(w * 0.55 * k)} ry={F(0.32 * k)} fill="#14120c" opacity={0.45} filter="url(#rl-shadow)" />;

type V = { kind: "opel" | "zis5" | "t34" | AAKind; dead?: number; aim?: number; wheel?: number; fire?: number };
/** kendaraan/senjata tampak samping, satuan meter (bungkus scale px/m), menghadap kanan, origin = titik tanah tengah. */
export function Vehicle({ v, t, uid }: { v: V; t: number; uid: string }) {
  const dead = v.dead != null && t >= v.dead, burnt = (c: string) => dead ? mixHex(c, "#1d1a16", 0.82) : c, o: React.ReactNode[] = [];
  const sh = (d: string, key: string) => <path key={key} d={d} fill="url(#rl-vsh)" />, wr = (d: string, key: string) => <path key={key} d={d} filter="url(#rl-weather)" opacity={0.55} />;
  const wheel = (x: number, y: number, r: number, key: string, hub = "#4c4a40") => <g key={key} transform={`translate(${x},${-y}) rotate(${F(((v.wheel ?? 0) / r) * 57.3 % 360)})`}>
    <circle r={r} fill="#1b1b17" /><circle r={r * 0.62} fill={burnt(hub)} /><circle r={r * 0.62} fill="url(#rl-vsh)" />{[0, 1, 2, 3, 4].map((q) => <circle key={q} cx={F(Math.cos(q * 1.2566) * r * 0.4)} cy={F(Math.sin(q * 1.2566) * r * 0.4)} r={r * 0.06} fill="#22221c" />)}<circle r={r * 0.18} fill="#2a2a24" /></g>;
  if (v.kind === "opel" || v.kind === "zis5") {
    // 7 Des 2026: cat faksi (README 5 Des): Opel Blitz = Dunkelgelb 1944, ZiS-5 = 4BO; lambang di pintu kabin
    const ger = v.kind === "opel", body = burnt(ger ? PAINT.de.fill : PAINT.su.fill), tarp = burnt(ger ? "#8a8466" : "#6f7350"), dk = burnt(ger ? mixHex(PAINT.de.fill, PAINT.de.dark, 0.35) : PAINT.su.dark);
    const bed = "M-3.0,-1.05 L-3.0,-1.7 L0.35,-1.7 L0.35,-1.05 Z", tp = "M-3.05,-1.68 L-3.05,-2.55 Q-1.35,-2.9 0.4,-2.55 L0.4,-1.68 Z";
    const cab = ger ? "M0.5,-1.0 L0.5,-2.2 L1.55,-2.24 L1.82,-1.58 L2.75,-1.5 Q2.98,-1.45 3.0,-1.15 L3.0,-1.0 Z" : "M0.5,-1.0 L0.5,-2.15 L1.45,-2.2 L1.6,-1.6 L2.85,-1.42 Q3.05,-1.3 3.05,-1.0 Z";
    o.push(<rect key="ch" x={-3.0} y={-1.08} width={6.0} height={0.3} fill="#1f1f1a" />);
    o.push(<path key="bed" d={bed} fill={body} stroke="#1c1c17" strokeWidth={0.03} />, sh(bed, "bs"), <path key="tp" d={tp} fill={tarp} stroke="#2b2a20" strokeWidth={0.03} />, sh(tp, "ts"), wr(tp, "tw"));
    [-2.3, -1.4, -0.5].forEach((q, j) => o.push(<path key={"bow" + j} d={`M${q},-1.7 L${q},-2.68`} stroke={mixHex(tarp, "#000", 0.3)} strokeWidth={0.04} opacity={0.7} />));
    o.push(<path key="tie" d="M-3.0,-1.95 L0.35,-1.95" stroke={mixHex(tarp, "#000", 0.25)} strokeWidth={0.03} strokeDasharray="0.12 0.18" />);
    o.push(<path key="cab" d={cab} fill={dk} stroke="#1c1c17" strokeWidth={0.03} />, sh(cab, "cs"), wr(cab, "cw"));
    if (!dead) o.push(<g key="mk"><Mark side={ger ? "de" : "su"} cx={1.05} cy={-1.3} r={0.2} /></g>);
    if (!dead) o.push(<path key="win" d={ger ? "M0.68,-1.62 L0.68,-2.06 L1.42,-2.09 L1.6,-1.62 Z" : "M0.68,-1.66 L0.68,-2.02 L1.33,-2.05 L1.45,-1.66 Z"} fill="#5d6a6c" />, <path key="wg" d="M0.75,-1.7 L1.0,-2.02 L1.1,-2.02 L0.85,-1.7 Z" fill="#dfe8e6" opacity={0.5} />);
    o.push(<path key="fend" d="M1.65,-0.78 A0.66,0.66 0 0 1 2.95,-0.78 L3.0,-1.02 L1.6,-1.02 Z" fill={dk} />, <rect key="grill" x={2.88} y={-1.42} width={0.12} height={0.4} fill="#26261f" />, <circle key="lamp" cx={2.86} cy={-1.5} r={0.1} fill={dead ? "#222" : "#c9c4a8"} />);
    o.push(<rect key="mud" x={-3.05} y={-1.1} width={6.1} height={0.45} fill="url(#rl-mud)" />);
    o.push(wheel(-2.15, 0.46, 0.46, "w1"), wheel(-1.25, 0.46, 0.46, "w2"), wheel(2.3, 0.46, 0.46, "w3"));
    o.push(<path key="rim" d={tp} fill="none" stroke="url(#rl-rim)" strokeWidth={0.06} />);
    return <g transform={`rotate(${dead ? 4 : 0})`}>{o}</g>; }
  if (v.kind === "t34") {   // T-34/76 model 1943 (panjang lambung 5,92 m, tinggi 2,4 m)
    const col = burnt(PAINT.su.fill), dk = burnt(PAINT.su.dark);
    const hull = "M-2.96,-0.62 L-2.96,-1.2 L-2.6,-1.55 L1.75,-1.55 L2.96,-0.95 L2.9,-0.62 Z";
    const tur = "M-1.25,-1.55 L-1.15,-2.15 L-0.9,-2.42 L0.9,-2.42 L1.35,-2.1 L1.45,-1.55 Z";
    o.push(<path key="tr" d="M-3.05,-0.12 Q-3.15,-0.62 -2.75,-0.85 L2.7,-0.85 Q3.15,-0.62 3.0,-0.12 Q2.85,0 2.6,0 L-2.7,0 Q-2.95,0 -3.05,-0.12 Z" fill="#26251f" />);
    for (let i = 0; i < 26; i++) o.push(<rect key={"tl" + i} x={F(-2.8 + i * 0.215 - ((v.wheel ?? 0) % 0.215))} y={-0.05} width={0.1} height={0.06} fill="#3b3a32" />);
    [-2.25, -1.13, 0, 1.13, 2.25].forEach((q, j) => o.push(wheel(q, 0.42, 0.41, "rw" + j, "#3f4630")));
    o.push(wheel(-2.72, 0.55, 0.3, "spr", "#33352a"), wheel(2.72, 0.55, 0.28, "idl", "#33352a"));
    o.push(<path key="hull" d={hull} fill={col} stroke="#1d1f16" strokeWidth={0.03} />, sh(hull, "hs"), wr(hull, "hw"));
    o.push(<rect key="fender" x={-2.96} y={-0.9} width={5.7} height={0.08} fill={dk} />);
    o.push(<path key="tur" d={tur} fill={col} stroke="#1d1f16" strokeWidth={0.03} />, sh(tur, "us"), wr(tur, "uw"));
    o.push(<path key="gun" d="M1.4,-2.0 L4.35,-1.96 L4.35,-1.86 L1.4,-1.84 Z" fill={dk} />, <rect key="mant" x={1.3} y={-2.1} width={0.35} height={0.35} rx={0.08} fill={dk} />);
    o.push(<circle key="hatch" cx={-0.3} cy={-2.45} r={0.32} fill={dk} />, <rect key="tank1" x={-2.7} y={-1.42} width={0.6} height={0.28} rx={0.13} fill={dk} />);
    if (!dead) o.push(<g key="mk"><Mark side="su" cx={0.15} cy={-1.22} r={0.2} /></g>);
    if (!dead) o.push(<text key="no" x={-0.55} y={-1.85} fontSize={0.32} fill="#d9d6c6" fontFamily="DejaVu Sans" opacity={0.85}>{"214"}</text>);
    o.push(<path key="rim" d={tur} fill="none" stroke="url(#rl-rim)" strokeWidth={0.06} />, <rect key="mud" x={-3.1} y={-0.9} width={6.2} height={0.9} fill="url(#rl-mud)" opacity={0.7} />);
    return <g transform={`rotate(${dead ? -3 : 0})`}>{o}</g>; }
  // senjata/kendaraan AA (13 tipe Jerman + Soviet) -> lab/v4/fx/aa.tsx (digambar ulang dari referensi Nanda, 5 Des 2026)
  return <AAUnit kind={v.kind} aim={v.aim} fire={v.fire} dead={dead} rot={v.wheel ?? 0} uid={uid} />;
}
