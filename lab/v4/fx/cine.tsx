// lab/v4/fx/cine.tsx — tampilan "sinema 2D semi-realistis" (permintaan Nanda 5 Des 2026). LAB SAJA. Prosedural, tanpa aset luar.
// Isi:
//   - langit bergradasi + matahari & pendar, kabut atmosfer di cakrawala
//   - awan kumulus berlapis: tiap gumpal diberi gradasi terang-atas / gelap-bawah, tepi dikasarkan feTurbulence+feDisplacementMap
//   - lautan awan (di atas awan, tanpa tanah) dan lanskap darat berperspektif: cakrawala di ketinggian mata kamera,
//     petak ladang/hutan makin tipis ke kejauhan (y = cakrawala + tinggiKamera × S × Z0/z), kabut kebiruan makin jauh
//   - grading sinema: hangat di sorotan / dingin di bayangan (soft-light), letterbox 2,39:1
// Koordinat: S = px/m pada bidang subjek (kedalaman Z0 = 1). Parallax lapisan jauh = 1/z.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

export const W = 1280, H = 720, BAR = Math.round((H - W / 2.39) / 2);   // 92 px
const F = (n: number) => Math.round(n * 10) / 10;

export function CineDefs({ sun = [980, 150] as [number, number] }) {
  return <>
    <linearGradient id="cg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f6688" /><stop offset="0.55" stopColor="#8fb0c6" /><stop offset="0.85" stopColor="#d8dfdc" /><stop offset="1" stopColor="#efe6d2" /></linearGradient>
    <radialGradient id="cg-sun" cx={sun[0] / W} cy={sun[1] / H} r="0.6" gradientTransform={`translate(${sun[0] / W},${sun[1] / H}) scale(1,${W / H}) translate(${-sun[0] / W},${-sun[1] / H})`}>
      <stop offset="0" stopColor="#fff8e2" stopOpacity={0.95} /><stop offset="0.05" stopColor="#fff1c8" stopOpacity={0.6} /><stop offset="0.3" stopColor="#ffe9b8" stopOpacity={0.18} /><stop offset="1" stopColor="#ffe9b8" stopOpacity={0} /></radialGradient>
    {/* gumpal awan: terang di atas (matahari), abu-biru di bawah */}
    <radialGradient id="cg-puff" cx="0.42" cy="0.3" r="0.75"><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#eef0ee" /><stop offset="0.85" stopColor="#c4ccd2" /><stop offset="1" stopColor="#9eabb7" /></radialGradient>
    <radialGradient id="cg-puffd" cx="0.42" cy="0.3" r="0.75"><stop offset="0" stopColor="#e8eaea" /><stop offset="0.6" stopColor="#b9c2c8" /><stop offset="1" stopColor="#7f8d99" /></radialGradient>
    <filter id="cg-fluff" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="7" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation="1.6" /></filter>
    <filter id="cg-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="cg-ridge" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.08" numOctaves="2" seed="3" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" /></filter>
    {/* tekstur ladang: noise lebar memanjang (alur bajak / rumput) */}
    <filter id="cg-field" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="3" seed="11" />
      <feColorMatrix values="0 0 0 0 0.24  0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0.9 -0.25" /></filter>
    <linearGradient id="cg-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe3df" stopOpacity={0} /><stop offset="0.5" stopColor="#dfe3df" stopOpacity={0.55} /><stop offset="1" stopColor="#dfe3df" stopOpacity={0} /></linearGradient>
    <linearGradient id="cg-warm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd9a0" /><stop offset="1" stopColor="#3b5a78" /></linearGradient>
    <radialGradient id="cg-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></radialGradient>
  </>;
}

/** satu awan kumulus (lebar w px, dasar datar di y) */
export function Cumulus({ x, y, w, seed, dark = false, op = 1 }: { x: number; y: number; w: number; seed: number; dark?: boolean; op?: number }) {
  const n = 7 + Math.floor(hash(seed) * 5), o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, bump = Math.sin(u * Math.PI), r = w * (0.12 + 0.13 * bump * (0.7 + 0.6 * hash(seed + i * 3.3)));
    o.push(<circle key={i} cx={F(x + (u - 0.5) * w * 0.9)} cy={F(y - r * 0.6 - bump * w * 0.1 * hash(seed + i))} r={F(r)} fill={`url(#${dark ? "cg-puffd" : "cg-puff"})`} />); }
  for (let i = 0; i < 3; i++) o.push(<circle key={"t" + i} cx={F(x + (hash(seed + i * 9) - 0.5) * w * 0.4)} cy={F(y - w * (0.22 + 0.1 * hash(seed * 2 + i)))} r={F(w * (0.13 + 0.06 * hash(seed + i * 5)))} fill={`url(#${dark ? "cg-puffd" : "cg-puff"})`} />);
  o.push(<ellipse key="b" cx={F(x)} cy={F(y)} rx={F(w * 0.48)} ry={F(w * 0.05)} fill={dark ? "#7d8a95" : "#a8b4be"} />);
  return <g filter="url(#cg-fluff)" opacity={op}>{o}</g>;
}

/** langit + matahari */
export const Sky = () => <g><rect width={W} height={H} fill="url(#cg-sky)" /><rect width={W} height={H} fill="url(#cg-sun)" /></g>;

/** awan di langit (lapis paralaks). cx,cy = kamera (m), S = px/m, hz = y cakrawala (px) */
export function SkyClouds({ cx, cy, S, layers }: { cx: number; cy: number; S: number; layers: { z: number; alt: number; n: number; w: number; op?: number }[] }) {
  const o: React.ReactNode[] = [];
  for (const L of layers) { const k = S / L.z, span = (W + 1200) / k;
    for (let i = 0; i < L.n; i++) { const wx = (i + hash(i * 5 + L.z) * 0.6) * span / L.n, rel = ((wx - cx) % span + span * 1.5) % span - span / 2;
      const sx = W / 2 + rel * k, sy = H / 2 - (L.alt + 120 * hash(i * 7 + L.z) - cy) * k, w = L.w * (0.7 + 0.6 * hash(i * 3 + L.z));
      if (sx < -w || sx > W + w || sy < -w || sy > H + w) continue;
      o.push(<Cumulus key={`${L.z}-${i}`} x={sx} y={sy} w={w} seed={i * 13 + L.z} op={L.op ?? 1} dark={L.z < 1.5} />); } }
  return <g>{o}</g>;
}

/** lautan awan di bawah (tanpa tanah): baris kumulus pada beberapa kedalaman z. Lebar awan ±400 m (skala ikut kedalaman). */
export function CloudSea({ cx, cy, S, top, hz }: { cx: number; cy: number; S: number; top: number; hz: number }) {
  const o: React.ReactNode[] = [], drop = Math.max(20, cy - top);
  o.push(<rect key="base" x={0} y={F(hz + 3)} width={W} height={H} fill="#d4dce1" />);
  for (const z of [90, 60, 42, 30, 22, 16, 12, 9, 7, 5.5, 4.2, 3.2, 2.4, 1.8, 1.3]) { const k = S / z, y = hz + drop * k; if (y - 220 * k > H) continue;
    const w = 420 * k, step = 300, x0 = Math.floor((cx - (W / 2 + w) / k) / step) * step;
    for (let wx = x0; wx < cx + (W / 2 + w) / k; wx += step) { const id = Math.round(wx / step) * 17 + z * 101, jx = (hash(id) - 0.5) * step * 0.6;
      o.push(<Cumulus key={`${z}-${wx}`} x={W / 2 + (wx + jx - cx) * k} y={y + 40 * k * hash(id * 3)} w={w * (0.8 + 0.5 * hash(id * 5))} seed={id} />); }
    o.push(<rect key={"hz" + z} x={0} y={F(y - 120 * k)} width={W} height={F(200 * k + 4)} fill="url(#cg-haze)" opacity={F(Math.min(0.75, 6 / z))} />); }
  o.push(<rect key="hzl" x={0} y={hz - 45} width={W} height={90} fill="url(#cg-haze)" />);
  return <g>{o}</g>;
}

/** lanskap darat berperspektif. alt = tinggi kamera (m); tanah subjek (z=1) di y = hz + alt*S. Warna memudar ke kabut makin jauh. */
export function Land({ cx, alt, S, hz }: { cx: number; alt: number; S: number; hz: number }) {
  const o: React.ReactNode[] = [], HZ = "#bfc6ba", cols = ["#6b7646", "#76744a", "#646f42", "#7c7a50", "#68723f", "#707045"];
  o.push(<defs key="d"><linearGradient id="cg-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HZ} /><stop offset="0.25" stopColor="#8f9670" /><stop offset="1" stopColor="#5c663c" /></linearGradient></defs>);
  o.push(<rect key="base" x={0} y={hz} width={W} height={H - hz} fill="url(#cg-land)" />);
  for (const [z, amp, col] of [[90, 18, "#a9b3b2"], [45, 22, "#97a39a"]] as const) { const k = S / z; let d = `M-10,${hz + 2}`;
    for (let sx = -10; sx <= W + 20; sx += 12) { const wx = (sx - W / 2) / k + cx; d += ` L${sx},${F(hz - amp * (0.45 + 0.3 * Math.sin(wx * 0.0006 + z) + 0.25 * Math.sin(wx * 0.0023 + z * 2)))}`; }
    o.push(<path key={"hill" + z} d={d + ` L${W + 20},${hz + 2} Z`} fill={col} filter="url(#cg-ridge)" />); }
  // pita kedalaman: petak ladang (warna berbeda halus) + pagar pohon (hedgerow) di tepi belakang sebagian petak
  const zs = [80, 50, 32, 21, 14, 9.5, 6.5, 4.5, 3.1, 2.2, 1.55, 1.1, 0.8, 0.6];
  for (let j = 0; j < zs.length - 1; j++) { const z0 = zs[j], z1 = zs[j + 1], y0 = hz + alt * S / z0, y1 = Math.min(H, hz + alt * S / z1); if (y0 > H) break; if (y1 - y0 < 0.6) continue;
    const k = S / Math.sqrt(z0 * z1), pw = 380 + 260 * hash(j * 1.3), haze = Math.min(0.85, 1.3 / Math.sqrt(1 / z0 * 6 + 0.05) / 6);
    const xa = Math.floor((cx - W / 2 / k) / pw) - 1, xb = Math.ceil((cx + W / 2 / k) / pw) + 1;
    for (let i = xa; i <= xb; i++) { const a = W / 2 + (i * pw - cx) * k, b = W / 2 + ((i + 1) * pw - cx) * k, c = mixHex(cols[Math.floor(hash(i * 7.1 + j * 3) * cols.length)], HZ, haze);
      o.push(<rect key={`f${j}_${i}`} x={F(a)} y={F(y0)} width={F(b - a + 0.8)} height={F(y1 - y0 + 0.8)} fill={c} filter="url(#cg-ridge)" />);
      if (hash(i * 3.7 + j) < 0.45) { const th = Math.max(1.2, 11 * k); o.push(<rect key={`h${j}_${i}`} x={F(a)} y={F(y0 - th)} width={F((b - a) * (0.5 + 0.5 * hash(i + j)))} height={F(th)} fill={mixHex("#3c4a2c", HZ, haze)} filter="url(#cg-ridge)" />); } } }
  const g0 = hz + alt * S / 40;
  if (g0 < H) o.push(<rect key="tex" x={0} y={F(g0)} width={W} height={F(H - g0)} filter="url(#cg-field)" opacity={0.6} style={{ mixBlendMode: "multiply" }} />);
  o.push(<rect key="hz" x={0} y={hz - 30} width={W} height={60} fill="url(#cg-haze)" />);
  return <g>{o}</g>;
}

/** grading akhir + letterbox. Taruh paling atas (sebelum teks). */
export function CineGrade({ flash = 0 }: { flash?: number }) {
  return <g pointerEvents="none">
    <rect width={W} height={H} fill="url(#cg-warm)" opacity={0.22} style={{ mixBlendMode: "soft-light" }} />
    <rect width={W} height={H} fill="url(#cg-vig)" />
    {flash > 0 && <rect width={W} height={H} fill="#fff4dc" opacity={F(flash * 100) / 100} />}
    <rect width={W} height={BAR} fill="#000" /><rect y={H - BAR} width={W} height={BAR} fill="#000" />
  </g>;
}
