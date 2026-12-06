// lab/v4/scenes/bagsc.tsx — adegan 2.5D kunci long-form Bagration (order Nanda 6 Des 2026). LAB SAJA.
// Spesifikasi layer: longform/bagration/visual-blueprint.md §3. Mode lewat env BSC:
//   sc04 : lini meriam Soviet saat fajar (telefoto, gelombang salvo kiri→kanan, siluet kru FG, guncangan, debu & jelaga)
//   sc07 : kantong Bobruisk (Dutch angle 17°, jalan penuh kendaraan hancur & meriam tertinggal, kolom asap, Il-2 melintas)
//   sc09 : kontras skala (satu prajurit FG siluet vs kolom T-34-85 sampai cakrawala, matahari rendah, debu, god rays)
// Kejujuran: 2.5D multiplane (proyeksi perspektif per lapis), bukan 3D. Kendaraan/meriam memakai aset lab (gun.tsx, real.tsx, plane.tsx);
// T-34-85 di sc09 = siluet sederhana proporsi nyata (lambung 6,1 m, panjang dgn meriam 8,15 m, tinggi 2,72 m). Tanpa simbol Nazi;
// tanpa wajah; tidak ada korban yang digambar.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, BAR } from "../fx/cine";
import { TextureDefs, TextureOverlay } from "../fx/texture";
import { AtmosDefs, Dust, RimSpill, SootFG, type Light } from "../fx/atmos";
import { TerrainDefs, SmokeColumn } from "../fx/terrain";
import { RealDefs, Vehicle } from "../fx/real";
import { BlastDefs } from "../infantry/fx_blast";
import { GunView, Smoke, muzzle, gunState } from "../artillery/gun";
import { BY_ID } from "../artillery/specs";
import { Pine, Birch } from "../infantry/biome";
import { ManFigure, KIT, SKIN_TONES } from "../infantry/man_draw";
import { solve, staticPose, P0 } from "../infantry/man";
import { Plane } from "../aircraft/plane";
import { PLANES } from "../aircraft/specs";
import { hash } from "../../../src/ww2/v2/math";

export const MODE = ((globalThis as any).process?.env?.BSC || "sc04") as "sc04" | "sc07" | "sc09";
export const SCENE = { dur: 10, fps: 30 };
const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const n1 = (x: number, s: number) => Math.sin(x + s) * 0.5 + Math.sin(x * 2.3 + s * 1.7) * 0.3 + Math.sin(x * 4.1 + s * 2.9) * 0.2;
const silh = (id: string, col = "#0f0d0b") => <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feFlood floodColor={col} /><feComposite in2="SourceAlpha" operator="in" /></filter>;
const Letterbox = () => <g><rect width={W} height={BAR} fill="#000" /><rect y={H - BAR} width={W} height={BAR} fill="#000" /></g>;

/** kamera perspektif sederhana: x lateral (m), y tinggi (m), z kedalaman (m) */
function camera(f: number, cx: number, hz: number, camX: number, camH: number) {
  const P = (x: number, y: number, z: number): [number, number, number] => [cx + (x - camX) * f / z, hz + (camH - y) * f / z, z];
  return { P, k: (z: number) => f / z, f };
}

// ───────────────────────── SC-04: lini meriam saat fajar ─────────────────────────
function sc04(t: number) {
  const hz = 402, f = 1800, cx = 384, camX = 1.4 * sm(t / 10), cam = camera(f, cx, hz, camX, 1.65);
  // meriam terdekat besar di kiri, baris menyusut ke kanan menuju cakrawala (sx target = 380 + 720·(i/14)^0,7)
  const N = 15, guns = Array.from({ length: N }, (_, i) => { const Z = 22 + i * 15 + 3 * hash(i), sxT = 380 + 720 * Math.pow(i / (N - 1), 0.7); return { i, Z, X: (sxT - cx) * Z / f }; });
  const fireT = (i: number) => [1.4 + i * 0.1, 4.7 + i * 0.1 + 0.25 * hash(i * 3), 7.9 + i * 0.1 + 0.25 * hash(i * 5)];
  const S = BY_ID["m30"], lights: Light[] = [], back: React.ReactNode[] = [], gunsN: React.ReactNode[] = [];
  let T = 0;
  for (const g of guns.slice().reverse()) {
    const [sx, sy] = cam.P(g.X, 0, g.Z), k = cam.k(g.Z) / 100, fires = fireT(g.i);
    const st = gunState(S, t, fires), mz = muzzle(S, S.elev, st.rec), mx = sx + mz[0] * k, my = sy - mz[1] * k;
    for (const fr of fires) { const a = t - fr; if (a >= 0 && a < 0.18) { lights.push({ x: mx, y: my, r: 900 * k, i: (1 - a / 0.18) * 0.9 }); T = Math.max(T, (1 - a / 0.18) * (g.i < 4 ? 1 : 0.5)); } }
    const haze = cl(g.Z / 260) * 0.55;
    gunsN.push(<g key={g.i}>
      <ellipse cx={F(sx + 40 * k)} cy={F(sy + 4 * k)} rx={F(330 * k)} ry={F(26 * k)} fill="#0c0b09" opacity={0.45} />
      <g transform={`translate(${F(sx)},${F(sy)}) scale(${F(k * 1000) / 1000})`}>
        <g opacity={0.55} filter="url(#b-smk)">
          {fires.map((fr, j) => <Smoke key={j} x={mz[0]} y={mz[1]} since={t - fr} size={110} drift={-50} seed={g.i * 7 + j} color="#a89580" />)}
          {fires.map((fr, j) => <Smoke key={"g" + j} x={mz[0] * 0.5} y={20} since={t - fr - 0.05} size={140} drift={-25} seed={g.i * 5 + j + 2} color="#7a6b5c" />)}
        </g>
        <g filter="url(#b-dark)"><GunView S={S} t={t} fires={fires} /></g>
      </g>
      {haze > 0.02 && <g opacity={F(haze)} transform={`translate(${F(sx)},${F(sy)}) scale(${F(k * 1000) / 1000})`} filter="url(#b-hazesil)"><GunView S={S} t={t} fires={fires} /></g>}
      {fires.map((fr, j) => { const a = t - fr; if (a < 0 || a > 0.1) return null; const r = 220 * k * (1 + a * 4);
        return <g key={"fl" + j} opacity={F(1 - a / 0.1)}><circle cx={F(mx)} cy={F(my)} r={F(r)} fill="url(#b-flash)" /><circle cx={F(mx)} cy={F(my)} r={F(r * 0.16)} fill="#ffd98a" /></g>; })}
    </g>);
  }
  // baterai jauh di cakrawala: kilatan kecil berulang (lini artileri sepanjang front)
  for (let i = 0; i < 26; i++) { const per = 1.6 + 1.4 * hash(i * 19), ph = (t - 1.2 - 2 * hash(i * 23)) % per, x = 520 + 760 * hash(i * 29);
    if (t > 1.2 && ph >= 0 && ph < 0.09) back.push(<circle key={"bf" + i} cx={F(x)} cy={F(hz - 1 + 3 * hash(i))} r={F(5 + 6 * hash(i * 31))} fill="url(#b-flash)" opacity={F(1 - ph / 0.09)} />); }
  // kru FG (siluet) di samping meriam terdekat
  const g0 = guns[0], [gx, gy] = cam.P(g0.X - 1.6, 0, g0.Z - 5), kc = cam.k(g0.Z - 5) / 100;
  const flinch = fireT(0).some((f) => t - f > 0 && t - f < 0.35) ? 1 : 0;
  // kru meriam tanpa senapan: pengisi jongkok (tangan ke depan, mendorong peluru) + pembawa peluru berdiri
  const POSE = [{ ...P0, tor: 25, hN: 75, kN: 105, hF: 15, kF: 70, armN: { m: "fk", s: 70, e: 35 }, armF: { m: "fk", s: 60, e: 45 } },
    { ...P0, tor: 12, hN: 18, kN: 12, hF: -12, kF: 10, armN: { m: "fk", s: 55, e: 50 }, armF: { m: "fk", s: 45, e: 60 } }] as any[];
  const crew = [{ dx: 0, dir: 1 }, { dx: -110, dir: 1 }].map((c, j) => {
    const b = solve({ ...POSE[j], tor: POSE[j].tor + 3 * Math.sin(t * 1.3 + j) }, "mosin");
    return <g key={j} transform={`translate(${F(gx + c.dx * kc)},${F(gy - b.lift * kc + flinch * 2)}) scale(${F(c.dir * kc * 1000) / 1000},${F(kc * 1000) / 1000})`} filter="url(#b-sil)">
      <ManFigure b={b} kit={KIT.su(SKIN_TONES[j])} wounds={[]} t={t} /></g>;
  });
  const shx = T * T * 5 * n1(t * 40, 1), shy = T * T * 5 * n1(t * 37, 4);
  const firstFire = sm((t - 1.4) / 2);
  const trees = Array.from({ length: 70 }, (_, i) => { const z = 900 + 400 * hash(i * 3), x = -260 + i * 9.5 + 6 * hash(i), [px, py] = cam.P(x, 0, z), kk = cam.k(z);
    return <g key={i} transform={`translate(${F(px)},${F(py)}) scale(${F(kk * 0.012 * (0.8 + 0.5 * hash(i)))})`} filter="url(#b-sil3)"><Pine h={1500} seed={i} /></g>; });
  return { lights, T, soot: firstFire, body: <g transform={`translate(${F(shx)},${F(shy)})`}>
    <rect width={W} height={H} fill="url(#b-dawn)" />
    <circle cx={1060} cy={hz - 8} r={260} fill="url(#b-sun)" />
    {trees}
    <rect y={hz} width={W} height={H - hz} fill="url(#b-field)" />
    <rect y={hz - 30} width={W} height={90} fill="url(#b-haze)" />
    {back}{gunsN}
    <Dust t={t} panX={t * 30} strength={0.6} lights={lights} n={60} />
    {crew}
    <RimSpill lights={lights} />
  </g> };
}

// ───────────────────────── SC-07: kantong Bobruisk ─────────────────────────
function sc07(t: number) {
  const hz = 290, f = 1300, cam = camera(f, W * 0.5, hz, -0.5 * t * 0.15, 7);
  const lights: Light[] = [], items: { z: number; n: React.ReactNode }[] = [];
  // jalan menyerong ke kedalaman (x(z) = 0,08·z)
  const roadX = (z: number) => -2 + 0.09 * z;
  const road: [number, number][] = []; for (let z = 6; z <= 600; z *= 1.15) road.push(cam.P(roadX(z) - 3.4, 0, z) as any);
  for (let z = 600; z >= 6; z /= 1.15) road.push(cam.P(roadX(z) + 3.4, 0, z) as any);
  // kendaraan hancur & meriam tertinggal sepanjang jalan
  for (let i = 0; i < 44; i++) {
    const z = 40 + i * 9 + 5 * hash(i), side = hash(i * 7) < 0.5 ? -1 : 1, x = roadX(z) + side * (0.8 + 2.6 * hash(i * 3)), [sx, sy] = cam.P(x, 0, z), k = cam.k(z);
    const kind = hash(i * 11), rot = (hash(i * 13) - 0.5) * 18, burn = hash(i * 17) < 0.3;
    let n: React.ReactNode;
    if (kind < 0.45) n = <g transform={`translate(${F(sx)},${F(sy)}) scale(${F(side * k)},${F(k)}) rotate(${F(rot * 0.4)})`}><g filter={burn ? "url(#b-burnt)" : "url(#b-wreck)"}><Vehicle v={{ kind: hash(i) < 0.8 ? "opel" : "zis5", dead: -1 }} t={t} uid={"v" + i} /></g></g>;
    else if (kind < 0.7) { const S = BY_ID[hash(i * 5) < 0.5 ? "lefh18_40" : "sfh18"]; n = <g transform={`translate(${F(sx)},${F(sy)}) scale(${F(side * k / 100)},${F(k / 100)}) rotate(${F(rot)})`} filter="url(#b-burnt)"><GunView S={S} elev={-2 + 8 * hash(i)} /></g>; }
    else n = <g transform={`translate(${F(sx)},${F(sy)}) scale(${F(side * k)},${F(k)}) rotate(${F(rot)})`}>
      {/* kereta kuda (panje wagon) terbalik/terbengkalai, siluet sederhana */}
      <path d="M-1.6,-0.55 L1.6,-0.55 L1.75,-1.05 L-1.75,-1.05 Z" fill="#3b3024" /><circle cx={-1.05} cy={-0.42} r={0.42} fill="none" stroke="#2a221a" strokeWidth={0.08} />
      <circle cx={1.05} cy={-0.42} r={0.42} fill="none" stroke="#2a221a" strokeWidth={0.08} /><path d="M1.7,-0.8 L3.2,-0.6" stroke="#2a221a" strokeWidth={0.07} /></g>;
    items.push({ z, n: <g key={"it" + i}><ellipse cx={F(sx)} cy={F(sy + 0.1 * k)} rx={F(3.3 * k)} ry={F(0.35 * k)} fill="#000" opacity={0.35} />{n}</g> });
    if (burn) { const [fx, fy] = cam.P(x, 1.2, z); lights.push({ x: fx, y: fy, r: 7 * k, i: 0.35 + 0.15 * Math.sin(t * 13 + i) });
      items.push({ z: z - 0.1, n: <SmokeColumn key={"sc" + i} key0={"sc" + i} proj={cam.P as any} S={f} x={x} lat={z} t={t} age={t + 20 + 7 * hash(i)} seed={i * 13} heavy={1} /> }); }
  }
  // pohon di tepi jalan (hutan Belarus), sebagian patah
  for (let i = 0; i < 60; i++) { const z = 90 + i * 9, side = i % 2 ? -1 : 1, x = roadX(z) + side * (14 + 30 * hash(i * 9)), [sx, sy] = cam.P(x, 0, z), k = cam.k(z) / 100;
    items.push({ z: z + 0.5, n: <g key={"tr" + i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(k * (1.2 + 0.6 * hash(i)))})`} filter="url(#b-treedk)">{hash(i * 3) < 0.25 ? <Birch h={1500} seed={i} /> : <Pine h={1700} seed={i} broken={hash(i * 5) < 0.3} />}</g> }); }
  items.sort((a, b) => b.z - a.z);
  // Il-2 melintas rendah dari kanan ke kiri (t 4,6–7,4), ±20 m di atas jalan (sangat rendah)
  const ip = cl((t - 4.6) / 2.8); let il2: React.ReactNode = null;
  if (ip > 0 && ip < 1) { const z = 140, x = roadX(z) + 160 - 320 * ip, [px, py] = cam.P(x, 22, z), k = cam.k(z), sp = PLANES.find((p) => p.id === "il2")!;
    il2 = <g transform={`translate(${F(px)},${F(py)}) rotate(4) scale(${F(k)},${F(k)}) translate(${F(-sp.len * 0.5)},0.6)`} filter="url(#b-sil3)"><Plane sp={sp} t={t} rpm={2200} uid="il2" /></g>; }
  // Dutch angle: masuk 0→17° (0,3–1,2 dtk)
  const dutch = 17 * sm((t - 0.3) / 0.9);
  return { lights, T: 0, soot: 0.8, dutch, body: <g>
    <rect width={W} height={H} fill="url(#b-burnsky)" />
    <rect y={hz - 40} width={W} height={60} fill="#e0742c" opacity={0.25} filter="url(#b-soft)" />
    <path d={`M0,${hz} ${Array.from({ length: 65 }, (_, i) => `L${i * 20},${F(hz - 14 - 16 * hash(i * 7) - (i % 3 === 0 ? 10 : 0))}`).join(" ")} L${W},${hz} Z`} fill="#1d1813" />
    <rect y={hz} width={W} height={H - hz} fill="url(#b-mud)" />
    <polygon points={road.map((p) => `${F(p[0])},${F(p[1])}`).join(" ")} fill="#2e271e" opacity={0.9} />
    {items.map((it) => it.n)}
    {il2}
    <Dust t={t} panX={t * 12} strength={0.5} lights={lights} n={50} />
    <RimSpill lights={lights.map((l) => ({ ...l, r: l.r * 0.5, i: l.i * 0.35 }))} />
  </g> };
}

// ───────────────────────── SC-09: kontras skala ─────────────────────────
const T3485 = ({ col = "#1a1b15" }: { col?: string }) => <g fill={col}>
  <path d="M-3.05,-0.1 Q-3.15,-0.6 -2.8,-0.85 L2.75,-0.85 Q3.15,-0.6 3.05,-0.1 Q2.9,0 2.6,0 L-2.7,0 Q-3,0 -3.05,-0.1 Z" />
  <path d="M-3.05,-0.62 L-3.05,-1.22 L-2.65,-1.6 L1.8,-1.6 L3.05,-0.98 L3.0,-0.62 Z" />
  <path d="M-1.65,-1.6 L-1.75,-2.2 L-1.45,-2.62 L0.95,-2.72 L1.5,-2.35 L1.6,-1.6 Z" />
  <path d="M1.45,-2.18 L5.1,-2.12 L5.1,-2.0 L1.45,-1.98 Z" /><rect x={-1.0} y={-2.86} width={0.6} height={0.18} rx={0.06} />
</g>;
function sc09(t: number) {
  const hz = 455, f = 1200, cam = camera(f, W * 0.5, hz, 0.6 * t * 0.1, 1.6);
  const items: React.ReactNode[] = [], lights: Light[] = [{ x: 820, y: hz - 20, r: 520, i: 0.35 }];
  // kolom T-34-85: dua lajur dari kanan-depan menyusut ke kiri-cakrawala, bergerak menjauh (ke barat)
  for (let i = 0; i < 90; i++) {
    const lane = i % 2, z = 26 + Math.floor(i / 2) * 30 + 8 * hash(i) + 4.5 * t, x = (lane ? 3.2 : -3.2) + 9 - 0.06 * z, [sx, sy] = cam.P(x, 0, z), k = cam.k(z);
    if (sx < -200 || sx > W + 200) continue;
    const bob = Math.sin(t * 9 + i) * 0.015;
    items.push(<g key={i} opacity={F(Math.max(0.25, 1 - z / 2400))}>
      <ellipse cx={F(sx + 2.5 * k)} cy={F(sy)} rx={F(9 * k)} ry={F(1.2 * k)} fill="#d8b98a" opacity={0.35} filter="url(#b-soft)" />
      <g transform={`translate(${F(sx)},${F(sy)}) scale(${F(-k)},${F(k)}) translate(0,${F(bob)})`}><T3485 col={z < 200 ? "#16170f" : "#2a2a20"} /></g>
    </g>);
  }
  // debu kolom (pita panjang menuju cakrawala)
  const dustBand: React.ReactNode[] = []; for (let i = 0; i < 40; i++) { const z = 40 + i * 45 + 4.5 * t, x = 9 - 0.06 * z + 5, [sx, sy] = cam.P(x, 1.8, z), k = cam.k(z);
    dustBand.push(<circle key={i} cx={F(sx + n1(t + i, i) * 2 * k)} cy={F(sy)} r={F(6 * k + 8)} fill="#e7c996" opacity={0.18} filter="url(#b-soft)" />); }
  // satu prajurit Jerman di FG (siluet, tanpa lambang, tangan kosong terkulai), menatap kolom: kecil vs skala ofensif
  const b = solve({ ...P0, tor: 3 + 0.6 * Math.sin(t * 0.8), head: -4, hF: 6, kF: 4, armN: { m: "fk", s: 4, e: 12 }, armF: { m: "fk", s: -4, e: 14 } } as any, "kar98k"), [mx, my] = cam.P(-3.2, 0, 9), km = cam.k(9) / 100;
  const man = <g transform={`translate(${F(mx)},${F(my - b.lift * km)}) scale(${F(km * 1000) / 1000},${F(km * 1000) / 1000})`} filter="url(#b-sil)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[2])} wounds={[]} t={t} /></g>;
  return { lights, T: 0, soot: 0, body: <g>
    <rect width={W} height={H} fill="url(#b-evening)" />
    <circle cx={820} cy={hz - 26} r={70} fill="#fff1c9" opacity={0.95} filter="url(#b-soft)" /><circle cx={820} cy={hz - 26} r={420} fill="url(#b-sun)" />
    <g opacity={0.35} style={{ mixBlendMode: "screen" } as any}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M820,${hz - 26} L${F(820 - 900 + i * 230)},${H} L${F(820 - 840 + i * 230)},${H} Z`} fill="#ffe2a8" opacity={0.18} />)}</g>
    <rect y={hz} width={W} height={H - hz} fill="url(#b-steppe)" />
    {dustBand}{items}
    <rect y={hz - 50} width={W} height={120} fill="url(#b-haze2)" />
    <g filter="url(#b-fgblur)">{Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${F(i * 19 + 8 * hash(i))},${H - BAR + 6} l${F(-6 + 12 * hash(i * 3))},${F(-40 - 60 * hash(i * 5))}`} stroke="#14120d" strokeWidth={3} />)}</g>
    {man}
    <Dust t={t} panX={t * 8} strength={0.8} lights={lights} n={70} />
  </g> };
}

export function frameSVG(t: number) {
  const r = MODE === "sc04" ? sc04(t) : MODE === "sc07" ? sc07(t) : sc09(t);
  const dutch = (r as any).dutch ?? 0;
  const svg = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <TextureDefs t={t} /><AtmosDefs /><TerrainDefs /><RealDefs /><BlastDefs />
      {silh("b-sil")}{silh("b-sil2", "#1b1814")}{silh("b-sil3", "#2a241e")}{silh("b-treedk", "#1d1a14")}
      <filter id="b-dark"><feColorMatrix type="matrix" values="0.2 0.02 0 0 0.03  0.01 0.18 0.01 0 0.024  0 0.02 0.15 0 0.02  0 0 0 1 0" /></filter>
      <filter id="b-hazesil"><feFlood floodColor="#b98866" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-smk" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={9} /></filter>
      <filter id="b-wreck"><feColorMatrix type="matrix" values="0.3 0.04 0 0 0.02  0.02 0.27 0.02 0 0.015  0 0.02 0.22 0 0.01  0 0 0 1 0" /></filter>
      <filter id="b-burnt"><feColorMatrix type="matrix" values="0.35 0 0 0 0.03  0 0.33 0 0 0.03  0 0 0.3 0 0.02  0 0 0 1 0" /></filter>
      <filter id="b-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter>
      <filter id="b-fgblur" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation={3.5} /></filter>
      <radialGradient id="b-flash"><stop offset="0" stopColor="#ffe9a8" stopOpacity={1} /><stop offset="0.3" stopColor="#ffa040" stopOpacity={0.7} /><stop offset="1" stopColor="#ff6a1a" stopOpacity={0} /></radialGradient>
      <radialGradient id="b-sun"><stop offset="0" stopColor="#ffd08a" stopOpacity={0.85} /><stop offset="0.5" stopColor="#f08a46" stopOpacity={0.25} /><stop offset="1" stopColor="#f08a46" stopOpacity={0} /></radialGradient>
      <linearGradient id="b-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0.12" stopColor="#1b2231" /><stop offset="0.38" stopColor="#4d3c44" /><stop offset="0.53" stopColor="#c4744a" /><stop offset="0.6" stopColor="#e6a066" /></linearGradient>
      <linearGradient id="b-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c4033" /><stop offset="0.3" stopColor="#2f281f" /><stop offset="1" stopColor="#15120e" /></linearGradient>
      <linearGradient id="b-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d89a6a" stopOpacity={0} /><stop offset="0.45" stopColor="#d89a6a" stopOpacity={0.35} /><stop offset="1" stopColor="#d89a6a" stopOpacity={0} /></linearGradient>
      <linearGradient id="b-burnsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#1a1512" /><stop offset="0.35" stopColor="#3a2a20" /><stop offset="0.46" stopColor="#8a4a26" /></linearGradient>
      <linearGradient id="b-mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3024" /><stop offset="1" stopColor="#17130e" /></linearGradient>
      <linearGradient id="b-evening" x1="0" y1="0" x2="0" y2="1"><stop offset="0.12" stopColor="#5a6470" /><stop offset="0.45" stopColor="#c99a6c" /><stop offset="0.62" stopColor="#f0c088" /></linearGradient>
      <linearGradient id="b-steppe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a1845d" /><stop offset="0.25" stopColor="#6a5638" /><stop offset="1" stopColor="#2a2216" /></linearGradient>
      <linearGradient id="b-haze2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2cf98" stopOpacity={0} /><stop offset="0.5" stopColor="#f2cf98" stopOpacity={0.45} /><stop offset="1" stopColor="#f2cf98" stopOpacity={0} /></linearGradient>
    </defs>
    <g transform={`translate(${W / 2},${H / 2}) rotate(${F(dutch)}) scale(${F(1 + 0.32 * dutch / 17)}) translate(${-W / 2},${-H / 2})`}>{r.body}</g>
    <SootFG t={t} panX={t * 20} k={r.soot} />
    {MODE === "sc07" && <rect width={W} height={H} fill="#ff7a2a" opacity={0.08} style={{ mixBlendMode: "soft-light" } as any} />}
    <TextureOverlay W={W} H={H} strength={0.9} />
    <Letterbox />
  </svg>;
  return renderToStaticMarkup(svg);
}
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE };
