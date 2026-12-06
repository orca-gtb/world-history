// lab/v4/fx/terrain.tsx — medan stepa musim dingin "anti-flat" untuk adegan Ju 87 G vs T-34 (arahan Nanda 6 Des 2026). LAB SAJA.
// Mesin visual proyek = SVG prosedural (React -> markup -> Chromium/Playwright -> ffmpeg). Jadi "PBR" di sini adalah
// pendekatan 2.5D lewat filter SVG, bukan shader 3D:
//   * relief: fractal noise multi-skala (feTurbulence, 5 oktaf) dipakai sebagai peta tinggi -> feDiffuseLighting
//     (bump mapping sungguhan per piksel, cahaya matahari rendah dari kanan-jauh),
//   * material: masker noise frekuensi rendah memisah salju kotor (matte, hanya difus) vs lumpur basah
//     (+ feSpecularLighting = kilap; roughness rendah) vs tanah kering/debu (matte gelap),
//   * perspektif: tanah dipotong jadi pita kedalaman tipis; tiap pita digambar dalam koordinat dunia (meter)
//     dengan transform skala (px/m horizontal = S/z, vertikal = foreshortening nyata), jadi tekstur menempel di
//     dunia (bergeser benar saat kamera pan) dan mengecil ke cakrawala, tanpa petak-petak,
//   * detail mikro dunia: kawah peluru (lumpur + air), jejak rantai tank (pasangan garis), semak, rumput kering stepa,
//   * kabut tipis berlapis yang hanyut (paralaks), kolom asap hitam bervolume (puff ter-displace turbulensi),
//   * color grade dokumenter: desaturasi, dingin, kontras sedikit naik.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";
import { W, H } from "./cine";

const F = (n: number) => Math.round(n * 100) / 100;
// tekstur dibake sekali (python3 lab/v4/fx/terrain_tex.py); dibaca saat modul dimuat (bundle node), disisipkan sebagai data URI
const rd = (f: string) => { try { return "data:image/jpeg;base64," + (require("fs") as typeof import("fs")).readFileSync(`lab/v4/fx/tex/${f}`).toString("base64"); } catch { return ""; } };
const TEX = { macro: rd("steppe_macro.jpg"), far: rd("steppe_far.jpg"), detail: rd("steppe_detail.jpg") };
type Cam = { cx: number; cy: number; S: number; hz: number; f?: number };
const HAZE = "#c3c8c6";

/** arah cahaya bersama (dipakai bump map + bayangan panjang): matahari rendah di balik mendung, dari kanan-jauh */
export const SUN = { az: 325, el: 16 };

export function TerrainDefs() {
  return <>
    {/* tanah: tekstur PBR yang dibake (terrain_tex.py), ditempel sebagai pattern dunia (meter); LOD jauh + detail dekat */}
    <pattern id="tp-macro" patternUnits="userSpaceOnUse" width={512} height={512}><image href={TEX.macro} width={512} height={512} preserveAspectRatio="none" /></pattern>
    <pattern id="tp-far" patternUnits="userSpaceOnUse" width={512} height={512}><image href={TEX.far} width={512} height={512} preserveAspectRatio="none" /></pattern>
    <pattern id="tp-detail" patternUnits="userSpaceOnUse" width={16} height={16}><image href={TEX.detail} width={16} height={16} preserveAspectRatio="none" /></pattern>
    {/* kabut tipis: gradasi haze dipotong noise memanjang horizontal */}
    <filter id="tr-fog" x="0" y="0" width="1" height="1">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves={3} seed={41} result="n" />
      <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -0.75" result="a" />
      <feComposite in="SourceGraphic" in2="a" operator="in" /></filter>
    {/* asap bervolume: puff dipecah turbulensi + sedikit blur */}
    <filter id="tr-smoke" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d" /><feGaussianBlur in="d" stdDeviation="2.6" /></filter>
    {["#16130f", "#2b2722", "#45403a", "#5f5a53"].map((cl, i) => <radialGradient key={i} id={"tr-pf" + i}><stop offset="0" stopColor={cl} stopOpacity={1} /><stop offset="0.55" stopColor={cl} stopOpacity={0.7} /><stop offset="1" stopColor={cl} stopOpacity={0} /></radialGradient>)}
    <radialGradient id="tr-puff"><stop offset="0" stopColor="#fff" stopOpacity={1} /><stop offset="0.65" stopColor="#fff" stopOpacity={0.75} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
    {/* grade dokumenter PD II: desaturasi ±45 %, dingin, kontras naik sedikit */}
    <filter id="tr-grade" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0.55" />
      <feColorMatrix values="1.06 0 0 0 -0.035  0 1.06 0 0 -0.03  0 0 1.1 0 -0.01  0 0 0 1 0" />
    </filter>
    <radialGradient id="tr-sunglow" cx="0.82" cy="0.62" r="0.55"><stop offset="0" stopColor="#f3d9a8" stopOpacity={0.55} /><stop offset="0.4" stopColor="#e9cfa3" stopOpacity={0.18} /><stop offset="1" stopColor="#e9cfa3" stopOpacity={0} /></radialGradient>
  </>;
}

/** fitur mikro dunia (deterministik per sel 40 m x 40 m): kawah, semak, rumput kering; koordinat lokal (x m, -d m) */
function microCells(x0: number, x1: number, d0: number, d1: number, k: number, key: string) {
  const o: React.ReactNode[] = [], CELL = 40;
  for (let gx = Math.floor(x0 / CELL); gx <= Math.ceil(x1 / CELL); gx++) for (let gd = Math.floor(d1 / CELL); gd <= Math.ceil(d0 / CELL); gd++) {
    const s = gx * 73.1 + gd * 19.7, n = 1 + Math.floor(hash(s) * 3);
    for (let q = 0; q < n; q++) { const x = (gx + hash(s + q * 3.3)) * CELL, d = (gd + hash(s + q * 5.9)) * CELL, kind = hash(s + q * 9.1);
      if (d < d1 - 8 || d > d0 + 8) continue;
      if (kind > 0.93 && q === 0) { const m = 26 + Math.floor(hash(s * 1.3) * 24);   // rumpun hutan gundul (dilihat dari udara): mahkota gelap + bayang ke kiri-dekat
        for (let i = 0; i < m; i++) { const ox = (hash(s + i * 1.37) - 0.5) * 34, od = (hash(s + i * 2.71) - 0.5) * 26, rr = 1.6 + 1.6 * hash(s + i * 3.1);
          o.push(<g key={`${key}f${gx}_${gd}_${i}`}><ellipse cx={F(x + ox - rr * 1.6)} cy={F(-d + od + rr * 0.9)} rx={F(rr * 1.8)} ry={F(rr * 0.8)} fill="#2a2620" opacity={0.25} />
            <circle cx={F(x + ox)} cy={F(-d + od)} r={F(rr)} fill={hash(s + i * 5.3) < 0.6 ? "#3a3a35" : "#4c4a42"} opacity={0.85} /></g>); } continue; }
      if (kind < 0.42) { const r = 1.6 + 4.2 * hash(s + q * 2.2); if (r * k < 0.35 || r * k > 70) continue;   // kawah: bibir terlempar, lubang lumpur, genangan
        o.push(<g key={`${key}c${gx}_${gd}_${q}`}><circle cx={F(x)} cy={F(-d)} r={F(r * 1.45)} fill="#5a4e40" opacity={0.42} />
          <circle cx={F(x)} cy={F(-d)} r={F(r)} fill="#2e261e" opacity={0.85} /><circle cx={F(x + r * 0.15)} cy={F(-d + r * 0.2)} r={F(r * 0.55)} fill="#7e8a92" opacity={0.55} /></g>); }
      else if (kind < 0.8) { if (k < 0.5) continue; const m = 3 + Math.floor(hash(s + q) * 5);   // semak rendah / rumput kering menyembul dari salju
        for (let i = 0; i < m; i++) o.push(<circle key={`${key}b${gx}_${gd}_${q}_${i}`} cx={F(x + (hash(s + i * 1.7) - 0.5) * 6)} cy={F(-d + (hash(s + i * 2.9) - 0.5) * 4)} r={F(0.35 + 0.7 * hash(s + i))} fill={hash(s + i * 4.4) < 0.5 ? "#4a4632" : "#6e6343"} opacity={0.8} />); } } }
  return o;
}

/** jejak rantai tank: pasangan garis (jarak rantai T-34 ±2,4 m) melintasi medan; polyline dunia (x, d) */
const TRACKS: [number, number][][] = Array.from({ length: 7 }, (_, i) => { const pts: [number, number][] = []; let x = -700 + 260 * i + 120 * hash(i * 3.1), d = 1800 * (0.3 + hash(i * 7.7)), hd = (hash(i * 1.9) - 0.5) * 0.9;
  // jejak menjauh/mendekat kamera dengan belokan lembut (bukan melintang: dari udara rendah garis melintang terlihat seperti garis horizon palsu)
  for (let s = 0; s < 34; s++) { pts.push([x, d]); hd += 0.12 * Math.sin(s * 0.5 + i * 2.3); x += 18 * Math.sin(hd); d -= 18 * Math.cos(hd); if (d < 20) break; } return pts; });

/** tanah stepa bersalju-lumpur menggantikan petak ladang. zs = batas pita kedalaman (z, menurun), D = jarak bidang subjek (m). */
export function SteppeGround({ c, D, VIS }: { c: Cam; D: number; VIS: number }) {
  const o: React.ReactNode[] = [], yOf = (d: number) => c.hz + c.cy * c.S * D / d;
  const dBot = c.cy * c.S * D / Math.max(8, H + 20 - c.hz), dTop = Math.min(9000, Math.max(dBot * 60, 6000));
  // pita tipis (rasio 1,09) supaya beda skala di sambungan tak terlihat; jauh dulu, dekat menimpa
  const ds: number[] = []; for (let d = dTop; d > dBot; d /= 1.09) ds.push(d); ds.push(dBot * 0.97);
  for (let j = 0; j < ds.length - 1; j++) { const d0 = ds[j], d1 = ds[j + 1], y0 = yOf(d0), y1 = Math.min(H + 2, yOf(d1)); if (y1 - y0 < 0.4) continue; if (y0 > H) break;
    const dm = Math.sqrt(d0 * d1), k = c.S * D / dm, ky = (y1 - y0) / (d0 - d1), tx = W / 2 - c.cx * k, ty = y0 + (-d0) * -ky;   // lokal (x, -d) -> layar
    const x0 = c.cx - (W / 2 + 40) / k, x1 = c.cx + (W / 2 + 40) / k, id = `trc${j}`;
    const tr: React.ReactNode[] = [];
    if (k > 0.25) for (const [ti, P] of TRACKS.entries()) { const pp = P.filter(([, d]) => d < d0 + 60 && d > d1 - 60); if (pp.length < 2) continue;
      for (const off of [-1.2, 1.2]) tr.push(<polyline key={`t${ti}${off}`} points={pp.map(([x, d]) => `${F(x)},${F(-d + off)}`).join(" ")} fill="none" stroke="#3a3027" strokeWidth={0.55} opacity={0.55} />); }
    o.push(<g key={"b" + j} transform={`translate(${F(tx)},${F(ty + d0 * 0)}) scale(${F(k)},${F(ky)})`}>
      <clipPath id={id}><rect x={F(x0)} y={F(-d0)} width={F(x1 - x0)} height={F(d0 - d1 + 0.02 * (d0 - d1))} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={F(x0)} y={F(-d0)} width={F(x1 - x0)} height={F((d0 - d1) * 1.02)} fill={Math.min(k, ky) * 0.5 < 0.3 ? "url(#tp-far)" : "url(#tp-macro)"} />
        {k > 2 && <rect x={F(x0)} y={F(-d0)} width={F(x1 - x0)} height={F((d0 - d1) * 1.02)} fill="url(#tp-detail)" opacity={F(Math.min(0.9, (k - 2) / 8))} style={{ mixBlendMode: "soft-light" }} />}
        {tr}{microCells(x0, x1, d0, d1, k, id)}
      </g></g>); }
  // perspektif udara: satu gradien kontinu (tanpa tangga per pita) dari cakrawala ke tepi bawah
  const yT = yOf(dTop), yB = H + 2, stops: React.ReactNode[] = [];
  for (let q = 0; q <= 24; q++) { const y = yT + (yB - yT) * (q / 24) ** 2, d = c.cy * c.S * D / Math.max(0.5, y - c.hz); stops.push(<stop key={q} offset={F((y - yT) / (yB - yT))} stopColor={HAZE} stopOpacity={F(Math.min(0.9, 1 - Math.exp(-d / VIS)))} />); }
  o.push(<defs key="hd"><linearGradient id="tr-haze" gradientUnits="userSpaceOnUse" x1="0" y1={F(yT)} x2="0" y2={F(yB)}>{stops}</linearGradient></defs>);
  o.push(<rect key="hz" x={0} y={F(yT)} width={W} height={F(yB - yT)} fill="url(#tr-haze)" />);
  return <g>{o}</g>;
}

/** kabut tipis berlapis di dekat cakrawala, hanyut pelan (paralaks per lapis) */
export function FogLayers({ c, t, D }: { c: Cam; t: number; D: number }) {
  const o: React.ReactNode[] = [];
  for (const [i, dist, op, h] of [[0, 2400, 0.5, 70], [1, 1100, 0.38, 90], [2, 520, 0.24, 110]] as const) {
    const k = c.S * D / dist, y = c.hz + c.cy * c.S * D / dist, wx = c.cx - t * (1.6 + i), x0 = wx - (W / 2 + 80) / k;
    if (y - h > H || y + h < 0) continue;
    o.push(<g key={"fg" + i} transform={`translate(${F(W / 2 - wx * k)},0) scale(${F(k)},1)`}>
      <defs><linearGradient id={"fgg" + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HAZE} stopOpacity={0} /><stop offset="0.5" stopColor={HAZE} stopOpacity={op} /><stop offset="1" stopColor={HAZE} stopOpacity={0} /></linearGradient></defs>
      <rect x={F(x0)} y={F(y - h)} width={F((W + 160) / k)} height={F(2 * h)} fill={`url(#fgg${i})`} filter="url(#tr-fog)" /></g>);
  }
  return <g>{o}</g>;
}

/** kolom asap hitam bervolume (BBM diesel / amunisi terbakar). proj(x, y, lat) -> [sx, sy, z] dunia->layar.
 *  age = detik sejak mulai terbakar; heavy: 1 = T-34 baru meledak, 0,6 = bangkai lama membara. Angin ke kanan, menggeser kolom. */
export function SmokeColumn({ proj, S, x, lat, t, age, seed, heavy = 1, key0 }: { proj: (x: number, y: number, lat: number) => [number, number, number]; S: number; x: number; lat: number; t: number; age: number; seed: number; heavy?: number; key0: string }) {
  if (age < 0) return null; const o: React.ReactNode[] = [], N = 30, LIFE = 9, grow = Math.min(1, age / 2.5);
  const [bx, by, bz] = proj(x, 1.5, lat); if (bx < -900 || bx > W + 900) return null;
  for (let q = 0; q < N; q++) { const a = ((age + q * LIFE / N) % LIFE); if (a > age) continue;   // puff yang belum sempat terbit belum ada
    const h = (2 + 3.4 * a + 0.35 * a * a) * (0.6 + 0.4 * grow), wind = 0.9 * a + 0.12 * a * a, r = (0.9 + 0.5 * a) * (0.7 + 0.6 * hash(seed + q));
    const [px, py, pz] = proj(x + wind + (hash(seed + q * 3) - 0.5) * 1.5, h, lat), k = S / pz, ci = Math.min(3, Math.floor(a / LIFE * 5.2));
    o.push(<circle key={q} cx={F(px)} cy={F(py)} r={F(r * k * 1.35)} fill={`url(#tr-pf${ci})`} opacity={F(heavy * 0.8 * (1 - a / LIFE) ** 0.8)} />); }
  const k0 = S / bz;
  return <g key={key0}>
    <g filter="url(#tr-smoke)" style={{ mixBlendMode: "multiply" }}>{o}</g>
    {heavy > 0.8 && <ellipse cx={F(bx)} cy={F(by + 0.4 * k0)} rx={F(1.1 * k0 * (0.85 + 0.15 * Math.sin(t * 31 + seed)))} ry={F(0.8 * k0)} fill="#ff8a2e" opacity={0.8} filter="url(#bsoft)" />}
  </g>;
}

/** bayangan panjang matahari rendah (ke kiri-dekat), untuk tank/bangkai: w = panjang benda (m) */
export const LongShadow = ({ x, y, w, k }: { x: number; y: number; w: number; k: number }) =>
  <path d={`M${F(x - w * 0.5 * k)},${F(y)} L${F(x + w * 0.5 * k)},${F(y)} L${F(x - w * 0.9 * k)},${F(y + 0.9 * k)} L${F(x - w * 2.1 * k)},${F(y + 0.9 * k)} Z`} fill="#1d1a16" opacity={0.32} filter="url(#rl-shadow)" />;

/** overlay grade: cahaya rendah hangat menembus mendung (kanan) + vignette dingin */
export function SnowGrade() {
  return <g pointerEvents="none">
    <rect width={W} height={H} fill="url(#tr-sunglow)" style={{ mixBlendMode: "soft-light" }} />
    <rect width={W} height={H} fill="#5f7183" opacity={0.16} style={{ mixBlendMode: "soft-light" }} />
  </g>;
}
