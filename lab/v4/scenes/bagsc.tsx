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
import { AtmosDefs, Dust, RimSpill, SootFG, Sparks, type Light } from "../fx/atmos";
import { TerrainDefs, SmokeColumn } from "../fx/terrain";
import { RealDefs } from "../fx/real";
import { BlastDefs } from "../infantry/fx_blast";
import { Smoke, muzzle, gunState } from "../artillery/gun";
import { BY_ID } from "../artillery/specs";
import { Pine, Birch } from "../infantry/biome";
import { KIT, SKIN_TONES } from "../infantry/man_draw";
import { ManFigure, FleetVehicle, GunView, Plane, Vehicle, SideVehicle, libDraw, LIB_UPM } from "./utag";
import { LibPainted } from "./faction";   // versi bertanda audit skala
import { solve, staticPose, P0, GAITS, gaitPose, gaitLift, wclass } from "../infantry/man";
import { PLANES } from "../aircraft/specs";
import { hash } from "../../../src/ww2/v2/math";
import STUG3G from "../../v3/fleet/specs/stug3g.json";
import SDKFZ251 from "../../v3/fleet/specs/sdkfz251.json";
import { VEHICLES, setWheelDist } from "../../../src/ww2/vehicles";
import T34SPEC from "../../v3/vehicles/packs/ww2/t34_obr42.spec.json";
import { solveSide, poseSide } from "../../v3/vehicles/core/solve-side";
import { hullPitch, fireSeq, FIRE_KICK, rideOver, bumpH, groundJitter, wingVib, exhaustTrail, type Bump } from "./phys2d";
import { svgPath } from "../../v3/vehicles/core/geom";
import { t34Input } from "../../v3/vehicles/packs/ww2/t34_obr42";
import { War2dDefs, b11, b12, b13, b13b, b14, trench, trzoom, trflash, art2d, tb2d } from "./war2d";
// T-34 terukur (pack riset v3): turret heksagonal + kubah komandan = konfigurasi sah untuk Jun 1944 (B2_02 §4/§5)
const T34G = solveSide(t34Input(T34SPEC as any, "hatch+cupola"));
// Unit hasil riset: StuG III G & Sd.Kfz. 251 = fleet lab v3 terukur (cm, depan ke kanan; StuG IoU 0,909, tinggi 217/216 cm);
// SU-76M = pustaka src/ww2/vehicles.tsx (±2 cm/satuan). T-34-85 BELUM ada di pustaka riset → siluet sc09 masih buatan sendiri.
const Fleet = ({ S }: { S: any }) => <g transform="scale(0.01)"><FleetVehicle S={S} px={0.05} /></g>;
const LibVeh = ({ id, dist = 0 }: { id: string; dist?: number }) => { setWheelDist(dist * LIB_UPM[id]); const n = <g transform="scale(0.01)">{libDraw(id, "faction")}</g>; setWheelDist(0); return n; };   // skala pustaka terukur (calib.json), dulu dianggap 50 sat/m → SU-76M 45 % kebesaran

export const MODE = ((globalThis as any).process?.env?.BSC || "sc04") as "sc01" | "sc02" | "sc03" | "sc03b" | "sc04" | "sc04b" | "sc06" | "sc07" | "sc08" | "sc08b" | "sc09" | "sc09b" | "sc10" | "p2d" | "wra" | "b11" | "b12" | "b13" | "b13b" | "b14" | "trzoom" | "trzoomv" | "trflash" | "trench" | "art2d" | "tb2d";
const DUR: Record<string, number> = { b12: 12, b13: 12, b13b: 8, b14: 12, trzoom: 6, trzoomv: 6, trflash: 6 };
export const SCENE = { dur: DUR[MODE] ?? 10, fps: 30 };
const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const n1 = (x: number, s: number) => Math.sin(x + s) * 0.5 + Math.sin(x * 2.3 + s * 1.7) * 0.3 + Math.sin(x * 4.1 + s * 2.9) * 0.2;
const silh = (id: string, col = "#0f0d0b") => <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feFlood floodColor={col} /><feComposite in2="SourceAlpha" operator="in" /></filter>;
const Letterbox = () => <g><rect width={W} height={BAR} fill="#000" /><rect y={H - BAR} width={W} height={BAR} fill="#000" /></g>;

/** kamera perspektif sederhana: x lateral (m), y tinggi (m), z kedalaman (m) */
function camera(f: number, cx: number, hz: number, camX: number, camH: number) {
  const P = (x: number, y: number, z: number): [number, number, number] => [cx + (x - camX) * f / z, hz + (camH - y) * f / z, z];
  (globalThis as any).__HZ = hz;   // untuk audit skala: toleransi "garis tanah sama" proporsional jarak ke cakrawala
  return { P, k: (z: number) => f / z, f };
}

// ───────────────────────── SC-01: rel hutan malam (beat 1.1 / 2.3 / 5.4) ─────────────────────────
// Partisan = siluet jongkok bertopi (bukan helm Tentara Merah), tanpa wajah. Ledakan jauh 3× di balik pinus (t 2,0 / 5,0 / 7,8).
const Partisan = () => <path fill="#08080a" d="M-0.28,0 L-0.05,0 L0.02,-0.32 L0.22,-0.30 L0.30,0 L0.48,0 L0.42,-0.42 L0.18,-0.55 L0.34,-0.78 L0.62,-0.70 L0.80,-0.62 L0.82,-0.55 L0.60,-0.60 L0.40,-0.66 L0.30,-0.84 L0.20,-0.98 L0.24,-1.02 L0.20,-1.10 L0.10,-1.16 L-0.04,-1.15 L-0.10,-1.10 L-0.16,-1.06 L-0.08,-1.03 L-0.10,-0.96 L-0.28,-0.86 L-0.36,-0.60 L-0.32,-0.38 Z" />;
function sc01(t: number) {
  const hz = 360, f = 950, cam = camera(f, W * 0.5, hz, -0.25 * sm(t / 10), 1.7);
  const lights: Light[] = [], railX = (z: number) => 2.6 - 0.02 * z;
  const booms = [2.0, 5.0, 7.8], bx = [980, 300, 760];
  let glow = 0; const bl: React.ReactNode[] = [];
  booms.forEach((b0, j) => { const a = t - b0; if (a < 0 || a > 3) return; const k = Math.exp(-a * 1.6) * (a < 0.08 ? a / 0.08 : 1); glow = Math.max(glow, k);
    lights.push({ x: bx[j], y: hz - 30, r: 520, i: 0.55 * k });
    bl.push(<g key={j}><ellipse cx={bx[j]} cy={hz - 10} rx={F(260 + 120 * a)} ry={F(150 + 60 * a)} fill="url(#b-boom)" opacity={F(k)} />
      <circle cx={bx[j]} cy={F(hz - 40 - 30 * a)} r={F(40 + 50 * a)} fill="#5a2c14" opacity={F(0.5 * k)} filter="url(#b-soft)" /></g>); });
  // bintang pudar
  const stars = Array.from({ length: 90 }, (_, i) => <circle key={i} cx={F(1280 * hash(i * 3.1))} cy={F(BAR + 260 * hash(i * 5.7))} r={F(0.6 + 0.9 * hash(i))} fill="#dfe6ff" opacity={F((0.25 + 0.5 * hash(i * 2)) * (0.7 + 0.3 * Math.sin(t * 2 + i)))} />);
  // pinus 3 lapis kedalaman
  const layer = (z0: number, n: number, col: string, seed: number) => Array.from({ length: n }, (_, i) => { const z = z0 * (0.85 + 0.3 * hash(i * 3 + seed)), x = -z * 0.9 + (i / n) * z * 1.8 + 2 * hash(i + seed);
    if (Math.abs(x - railX(z)) < 4 + z * 0.01) return null; const [px, py] = cam.P(x, 0, z), kk = cam.k(z) / 100;
    return <g key={seed + "-" + i} transform={`translate(${F(px)},${F(py)}) scale(${F(kk * (0.9 + 0.5 * hash(i * 7 + seed)))})`} filter={`url(#${col})`}><Pine h={1800} seed={i + seed} /></g>; });
  // rel 1520 mm + bantalan
  const ties: React.ReactNode[] = []; for (let z = 2.2; z < 400; z += 0.62) { const [a1, b1] = cam.P(railX(z) - 1.35, 0, z), [a2] = cam.P(railX(z) + 1.35, 0, z), th = Math.max(0.6, 0.16 * cam.k(z));
    ties.push(<rect key={z} x={F(a1)} y={F(b1 - th)} width={F(a2 - a1)} height={F(th)} fill="#0d0c0b" />); }
  const rail = (o: number) => { const pts: string[] = []; for (let z = 2.2; z < 400; z *= 1.08) { const [x, y] = cam.P(railX(z) + o, 0.15, z); pts.push(`${F(x)},${F(y)}`); } return <polyline points={pts.join(" ")} fill="none" stroke="#4a4038" strokeWidth={1.6} opacity={0.7} />; };
  // partisan jongkok di rel, sumbu menyala (percikan) sejak t 0,6
  const [px, py] = cam.P(railX(9) - 2.3, 0, 9), kp = cam.k(9), [fx, fy] = cam.P(railX(9) - 0.76, 0.15, 9);
  const spark = t > 0.6 ? <g>{Array.from({ length: 6 }, (_, j) => <Sparks key={j} x={fx} y={fy} a={((t - 0.6) * 1.0 + j * 0.23) % 1.2} m={kp * 0.03} seed={j * 31 + Math.floor((t - 0.6 + j * 0.23) / 1.2) * 7} n={9} big={0.7} />)}</g> : null;
  if (t > 0.6) lights.push({ x: fx, y: fy, r: 110, i: 0.4 + 0.15 * Math.sin(t * 31) });
  const T = glow * 0.5, shx = T * T * 4 * n1(t * 33, 2), shy = T * T * 4 * n1(t * 29, 5);
  return { lights, T, soot: 0, body: <g transform={`translate(${F(shx)},${F(shy)})`}>
    <rect width={W} height={H} fill="url(#b-night)" />
    {stars}{bl}
    {layer(260, 60, "b-pine3", 100)}
    <rect y={hz - 25} width={W} height={50} fill="#2b3442" opacity={0.45} filter="url(#b-soft)" />
    {layer(120, 46, "b-pine2", 200)}
    <rect y={hz} width={W} height={H - hz} fill="url(#b-nightgnd)" />
    {ties}{rail(-0.76)}{rail(0.76)}
    {layer(55, 14, "b-pine1", 300)}
    <rect y={hz - 5} width={W} height={70} fill="#56627a" opacity={0.18} filter="url(#b-soft)" />
    <g transform={`translate(${F(px)},${F(py)}) scale(${F(kp)})`}><Partisan /></g>
    {spark}
    <RimSpill lights={lights} />
    <g filter="url(#b-fgblur)">{Array.from({ length: 80 }, (_, i) => <path key={i} d={`M${F(i * 16 + 8 * hash(i))},${H - BAR + 8} q${F(-4 + 8 * hash(i * 3))},-30 ${F(-8 + 16 * hash(i * 9))},${F(-50 - 70 * hash(i * 5))}`} stroke="#07080a" strokeWidth={3} fill="none" />)}</g>
    <Dust t={t} panX={t * 6} strength={0.35} lights={lights} n={40} />
  </g> };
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
        <g filter="url(#g-night)"><GunView S={S} t={t} fires={fires} /></g>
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
    return <g key={j} transform={`translate(${F(gx + c.dx * kc)},${F(gy - b.lift * kc + flinch * 2)}) scale(${F(c.dir * kc * 1000) / 1000},${F(kc * 1000) / 1000})`} filter="url(#g-night)">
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

// ───────────────────────── SC-06: rawa Pripyat berkabut (beat 2.4 / 4.1) ─────────────────────────
// Zeni meletakkan balok (jalan gelondong/corduroy); dari kabut muncul regu infanteri lalu SU-76M (pustaka riset,
// sasis tank ringan; T-70 belum ada di pustaka). Kabut = atmosfer per-kedalaman (opasitas naik dgn z).
function sc06(t: number) {
  const hz = 350, f = 950, cam = camera(f, W * 0.5, hz, 2.6 + 0.4 * sm(t / 10), 0.75), FOG = "#c9d0bf";
  const roadX = (z: number) => -0.6 + 0.025 * z + 1.2 * Math.sin(z / 30);
  const fogA = (z: number) => cl(1 - Math.exp(-z / 38));
  const items: { z: number; n: React.ReactNode }[] = [];
  // gelondong melintang (jalan corduroy) dari z 9 ke 140; ujung dekat masih kosong (zeni bekerja)
  for (let z = 9.6; z < 140; z += 0.34) { const [a, b] = cam.P(roadX(z) - 1.7, 0.05, z), [c] = cam.P(roadX(z) + 1.7, 0.05, z), th = Math.max(0.5, 0.2 * cam.k(z));
    items.push({ z, n: <rect key={"l" + z} x={F(a)} y={F(b - th)} width={F(c - a)} height={F(th)} rx={F(th / 2)} fill="#3a3226" stroke="#1c1712" strokeWidth={F(Math.min(1, th * 0.15))} /> }); }
  // alang-alang & birch mati
  for (let i = 0; i < 160; i++) { const z = 4 + 150 * Math.pow(hash(i * 3), 1.6), x = roadX(z) + (hash(i * 7) < 0.5 ? -1 : 1) * (2.4 + 18 * hash(i * 11)), [sx, sy] = cam.P(x, 0, z), k = cam.k(z);
    if (z < 14 && sx > 250 && sx < 950) continue;
    if (hash(i * 13) < 0.12) items.push({ z, n: <g key={"b" + i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(k / 100 * (0.7 + 0.5 * hash(i)))})`} filter="url(#b-reed)"><Birch h={1100} seed={i} /></g> });
    else items.push({ z, n: <path key={"r" + i} d={Array.from({ length: 7 }, (_, j) => `M${F(sx + (j - 3) * 0.12 * k)},${F(sy)} q${F((hash(i + j) - 0.3) * 0.3 * k + 0.05 * k * Math.sin(t * 1.4 + i))},${F(-0.8 * k)} ${F((hash(i * j + 2) - 0.5) * 0.4 * k)},${F(-(1.4 + 0.8 * hash(i * j + 5)) * k)}`).join(" ")} stroke="#2a2e22" strokeWidth={F(Math.max(0.6, 0.03 * k))} fill="none" /> }); }
  // zeni: dua orang membungkuk memikul satu balok ke ujung jalan, siklus 3,2 dtk
  const cyc = (t % 3.2) / 3.2, carry = cyc < 0.7, zc = carry ? 7.5 + 2.0 * sm(cyc / 0.7) : 9.5 - 2.0 * sm((cyc - 0.7) / 0.3);
  const bend = { ...P0, tor: 32, head: -10, hN: 40, kN: 35, hF: 10, kF: 20, armN: { m: "fk", s: 85, e: 30 }, armF: { m: "fk", s: 75, e: 40 } } as any;
  // fisika: zeni berdiri DI DALAM air rawa (kaki tenggelam 0,45 m), bukan di atas permukaan; garis air memotong betis + riak melebar
  const SINK = 0.45;
  [-1.0, 1.0].forEach((dx, j) => { const z = zc + 0.2 * j, [sx, sy] = cam.P(roadX(z) + dx, -SINK, z), [, wy] = cam.P(roadX(z) + dx, 0, z), k0 = cam.k(z), kk = k0 / 100, b = solve({ ...bend, tor: bend.tor + 4 * Math.sin(t * 3 + j) }, "mosin");
    items.push({ z: z - 0.01, n: <g key={"zp" + j}>
      <clipPath id={"cw" + j}><rect x={-2000} y={-2000} width={6000} height={F(wy + 2000)} /></clipPath>
      <g clipPath={`url(#cw${j})`} data-band="sc06-zeni-dalam-air"><g transform={`translate(${F(sx)},${F(sy - b.lift * kk)}) scale(${F(kk * 1000) / 1000})`} filter="url(#g-fog)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[j])} wounds={[]} t={t} /></g></g>
      {[0, 1, 2].map((q) => { const a = ((t * 0.9 + q / 3 + j * 0.17) % 1); return <ellipse key={q} cx={F(sx)} cy={F(wy)} rx={F((0.25 + 0.9 * a) * k0)} ry={F((0.03 + 0.08 * a) * k0)} fill="none" stroke="#e9eee4" strokeWidth={F(Math.max(0.8, 0.02 * k0))} opacity={F(0.6 * (1 - a))} />; })}
    </g> }); });
  if (carry) { const [a, b] = cam.P(roadX(zc) - 1.6, 0.47, zc), [c, d] = cam.P(roadX(zc) + 1.6, 0.47, zc); items.push({ z: zc - 0.02, n: <line key="log" x1={F(a)} y1={F(b)} x2={F(c)} y2={F(d)} stroke="#1a1510" strokeWidth={F(0.2 * cam.k(zc))} strokeLinecap="round" /> }); }
  // regu infanteri muncul dari kabut (z 95 → 40), lalu tank (t > 5)
  for (let i = 0; i < 9; i++) { const z = 52 - 1.4 * t + i * 4.2, u = t * 1.1 + i * 0.37;   // jalan kaki 1,4 m/s ≈ 5 km/j (fisika: kaki tak boleh meluncur) if (z < 14 || z > 140) continue;
    const g = GAITS.walk, wc = wclass("mosin"), b = solve(gaitPose(g, u, wc), "mosin", gaitLift(g, u, wc, "mosin")), [sx, sy] = cam.P(roadX(z) + (i % 2 ? 0.7 : -0.7), 0.1, z), kk = cam.k(z) / 100;
    items.push({ z, n: <g key={"inf" + i} transform={`translate(${F(sx)},${F(sy - b.lift * kk)}) scale(${F(-kk * 1000) / 1000},${F(kk * 1000) / 1000})`} filter="url(#g-fog)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[i % 4])} wounds={[]} t={t} /></g> }); }
  // SU-76M merayap 3,5 m/s (≈13 km/j) di jalan gelondong, sudah bergerak sejak sebelum frame (tak ada start instan)
  { const zt = 102 - 3.5 * t; if (zt < 105) { const [sx, sy] = cam.P(roadX(zt), 0.1, zt), k = cam.k(zt);
    items.push({ z: zt, n: <g key="tk" transform={`translate(${F(sx)},${F(sy + groundJitter(350 * t, 5, Math.min(1.5, k / 30)))}) scale(${F(-k)},${F(k)})`} filter="url(#g-fog)"><LibVeh id="su76m" dist={3.5 * t} /></g> }); } }
  items.sort((a, b) => b.z - a.z);
  // gambar dengan lapisan kabut menurut kedalaman
  const out: React.ReactNode[] = []; let last = 999;
  for (const it of items) { for (const zf of [110, 70, 45, 28, 16]) if (last > zf && it.z <= zf) out.push(<rect key={"fog" + zf} width={W} height={H} fill={FOG} opacity={F(0.22 + 0.04 * Math.sin(t * 0.3 + zf))} />); last = it.z; out.push(it.n); }
  const water = <rect y={hz} width={W} height={H - hz} fill="url(#b-marsh)" />;
  return { lights: [] as Light[], T: 0, soot: 0, body: <g>
    <rect width={W} height={H} fill="url(#b-mist)" />
    {water}{out}
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={F(-300 + ((t * (6 + 3 * i) + 500 * hash(i)) % 700))} y={F(hz - 60 + i * 22)} width={900} height={60} rx={30} fill="#e4e9dc" opacity={0.18} filter="url(#b-soft)" />)}
    <g filter="url(#b-fgwater)"><rect y={H - BAR - 46} width={W} height={46} fill="#3c4436" opacity={0.85} />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={F(i * 45 + 20 * Math.sin(t + i))} x2={F(i * 45 + 30 + 20 * Math.sin(t + i))} y1={F(H - BAR - 40 + (i % 5) * 8)} y2={F(H - BAR - 40 + (i % 5) * 8)} stroke="#a9b49c" strokeWidth={2} opacity={0.4} />)}</g>
    {Array.from({ length: 14 }, (_, i) => <circle key={"bug" + i} cx={F(300 + 500 * hash(i) + 40 * Math.sin(t * (3 + hash(i * 3) * 4) + i))} cy={F(250 + 200 * hash(i * 5) + 25 * Math.cos(t * (4 + hash(i) * 3) + i))} r={1.3} fill="#1b1d17" opacity={0.7} />)}
  </g> };
}

// ───────────────────────── SC-07: kantong Bobruisk ─────────────────────────
function sc07(t: number) {
  const hz = 290, f = 1300, cam = camera(f, W * 0.5, hz, -0.5 * t * 0.15, 7);
  const lights: Light[] = [], items: { z: number; n: React.ReactNode }[] = [];
  // jalan hutan berkelok ke kedalaman; sebagian bangkai terlempar ke parit/tepi (sampai 11 m dari as jalan)
  const roadX = (z: number) => -6 + 0.06 * z + 7 * Math.sin(z / 85);
  const road: [number, number][] = []; for (let z = 6; z <= 600; z *= 1.15) road.push(cam.P(roadX(z) - 3.4, 0, z) as any);
  for (let z = 600; z >= 6; z /= 1.15) road.push(cam.P(roadX(z) + 3.4, 0, z) as any);
  // kendaraan hancur & meriam tertinggal sepanjang jalan
  for (let i = 0; i < 44; i++) {
    const z = 26 + i * 9 + 5 * hash(i), side = hash(i * 7) < 0.5 ? -1 : 1, x = roadX(z) + side * (0.8 + (hash(i * 3) < 0.35 ? 4 + 7 * hash(i * 19) : 2.6 * hash(i * 3))), [sx, sy] = cam.P(x, 0, z), k = cam.k(z);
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
    const tr = exhaustTrail((u) => { const ipu = (u - 4.6) / 2.8, [ex, ey] = cam.P(roadX(z) + 160 - 320 * ipu + 0.2 * sp.len, 22.3, z); return { x: ex, y: ey }; }, t, 4.6, 12, 0.05);
    il2 = <g>{tr.map((c, j) => j ? <line key={j} x1={F(tr[j - 1].x)} y1={F(tr[j - 1].y)} x2={F(c.x)} y2={F(c.y)} stroke="#5a544b" strokeWidth={F(c.w)} strokeLinecap="round" opacity={F(c.a)} /> : null)}
      <g transform={`translate(${F(px)},${F(py)}) rotate(${F(4 + wingVib(t, 3))}) scale(${F(k)},${F(k)}) translate(${F(-sp.len * 0.5)},0.6)`} filter="url(#g-smoke)"><Plane sp={sp} t={t} rpm={2200} uid="il2" /></g></g>; }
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

// ───────────────────────── SC-08b: tepi Berezina saat senja (beat 4.2b) ─────────────────────────
// Jembatan kayu darurat melintang frame, truk Opel + kereta kuda berdesakan merayap ke barat (kiri). Kabut sungai, pantulan air.
// Overlay sketsa 1812 TIDAK dibuat (butuh gambar berlisensi); gema 1812 dibawa narasi saja.
function sc08b(t: number) {
  const hz = 318, f = 1400, cam = camera(f, W * 0.5, hz, 2.0 - 0.6 * sm(t / 10), 3.0), ZB = 95, deck = 1.6;
  const lights: Light[] = [{ x: 1040, y: hz - 6, r: 420, i: 0.3 }];
  const [, wy0] = cam.P(0, 0, 45), [, wy1] = cam.P(0, 0, 150);
  // tiang & lantai jembatan
  const piles: React.ReactNode[] = []; for (let x = -70; x <= 70; x += 4) { const [a, b] = cam.P(x, deck, ZB), [, c] = cam.P(x, -1.2, ZB);
    piles.push(<line key={x} x1={F(a)} y1={F(b)} x2={F(a + 2 * Math.sin(x))} y2={F(c)} stroke="#120f0c" strokeWidth={F(0.28 * cam.k(ZB))} />); }
  const [dl, dy] = cam.P(-70, deck, ZB), [dr] = cam.P(70, deck, ZB), th = 0.45 * cam.k(ZB);
  // muatan di jembatan: rapat, berhenti-jalan (stop-go), arah kiri
  const load: React.ReactNode[] = []; for (let i = 0; i < 20; i++) { const go = 0.6 * (t + 0.4 * Math.sin(t * 0.9 + i)), x = 62 - i * 7.2 - go + 1.5 * hash(i), [sx, sy] = cam.P(x, deck, ZB), k = cam.k(ZB);
    if (hash(i * 5) < 0.62) load.push(<g key={i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(-k)},${F(k)})`} filter="url(#g-dusk)"><Vehicle v={{ kind: "opel", wheel: go * 3 }} t={t} uid={"b" + i} /></g>);
    else load.push(<g key={i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(-k)},${F(k)})`} fill="#1a1510">
      <path d="M-1.6,-0.55 L1.6,-0.55 L1.75,-1.25 L-1.75,-1.25 Z" /><circle cx={-1.05} cy={-0.42} r={0.42} fill="none" stroke="#1a1510" strokeWidth={0.09} /><circle cx={1.05} cy={-0.42} r={0.42} fill="none" stroke="#1a1510" strokeWidth={0.09} />
      <path d={`M1.7,-0.9 L3.4,-0.75 M3.3,-0.7 l0.2,-0.9 l1.4,-0.1 l0.25,0.35 l-0.2,0.15 l-0.3,-0.1 l-0.1,0.6 l0.1,0.75 M3.6,-0.8 l${F(0.1 * Math.sin(t * 6 + i))},0.8 M4.5,-0.85 l${F(-0.1 * Math.sin(t * 6 + i))},0.85`} stroke="#1a1510" strokeWidth={0.12} fill="none" /></g>); }
  // orang berjalan kaki di tepi lantai (titik siluet)
  const walkers = Array.from({ length: 34 }, (_, i) => { const x = 66 - i * 4.1 - 0.9 * t + hash(i), [sx, sy] = cam.P(x, deck, ZB - 1.4), k = cam.k(ZB);
    return <rect key={i} x={F(sx - 0.2 * k)} y={F(sy - (1.65 + 0.1 * Math.sin(t * 5 + i)) * k)} width={F(0.4 * k)} height={F(1.65 * k)} rx={F(0.15 * k)} fill="#0e0b09" />; });
  const bridge = <g>{piles}<rect x={F(dl)} y={F(dy)} width={F(dr - dl)} height={F(th)} fill="#16120e" />{load}{walkers}</g>;
  // tepi seberang: hutan + asap kota/api
  const far = Array.from({ length: 80 }, (_, i) => { const z = 260 + 60 * hash(i), x = -150 + i * 4 + 2 * hash(i * 3), [px, py] = cam.P(x, 0, z), kk = cam.k(z) / 100;
    return <g key={i} transform={`translate(${F(px)},${F(py)}) scale(${F(kk * (0.8 + 0.5 * hash(i * 7)))})`} filter="url(#b-farbank)">{hash(i * 2) < 0.3 ? <Birch h={1400} seed={i} /> : <Pine h={1700} seed={i} />}</g>; });
  const mist = Array.from({ length: 7 }, (_, i) => <rect key={i} x={F(-200 + ((t * (8 + 4 * i) + 300 * hash(i)) % 400) - 200)} y={F(wy0 - (wy0 - wy1) * (0.15 + 0.12 * i) - 18)} width={W + 600} height={36} rx={18} fill="#e7c2a0" opacity={0.13} filter="url(#b-soft)" />);
  return { lights, T: 0, soot: 0.3, body: <g>
    <rect width={W} height={H} fill="url(#b-dusk)" />
    <circle cx={1040} cy={hz - 14} r={26} fill="#ffd9a0" opacity={0.9} filter="url(#b-soft)" /><circle cx={1040} cy={hz - 14} r={300} fill="url(#b-sun)" />
    {far}
    <rect y={hz} width={W} height={H - hz} fill="url(#b-water)" />
    <g transform={`translate(0,${F(2 * cam.P(0, 0, ZB)[1])}) scale(1,-1)`} opacity={0.35} filter="url(#b-ripple)">{bridge}</g>
    {Array.from({ length: 40 }, (_, i) => <line key={i} x1={F(1040 - 90 + 180 * hash(i) + 6 * Math.sin(t * 2 + i))} x2={F(1040 - 60 + 120 * hash(i) + 20 + 6 * Math.sin(t * 2 + i))} y1={F(hz + 4 + i * 4.5)} y2={F(hz + 4 + i * 4.5)} stroke="#ffcf94" strokeWidth={1.2} opacity={F(0.5 * (1 - i / 40))} />)}
    {bridge}
    {mist}
    <rect y={H - BAR - 70} width={W} height={70} fill="#120e0b" opacity={0.85} filter="url(#b-fgblur)" />
    <Dust t={t} panX={t * 5} strength={0.4} lights={lights} n={40} />
  </g> };
}

// ───────────────────────── SC-08: jalan hutan ke Berezina, siang (beat 4.2) ─────────────────────────
// Kolom Jerman mundur ke barat (kanan→kiri) + StuG III G dan Sd.Kfz. 251 dari fleet lab v3 terukur (tanpa marking). Il-2 menukik dangkal t 3,2–6,0, ledakan RS di jalan t 5,0. Tanpa korban digambar.
function sc08(t: number) {
  const hz = 330, f = 1100, cam = camera(f, W * 0.5, hz, 0.8 * sm(t / 10), 3.2), Z = 48, lights: Light[] = [], items: { z: number; n: React.ReactNode }[] = [];
  const [, ry] = cam.P(0, 0, Z);
  // pohon: lapis belakang & depan jalan
  for (let i = 0; i < 60; i++) { const back = i < 60, z = back ? 70 + 120 * hash(i * 3) : 18 + 14 * hash(i * 3), x = -90 + (back ? i * 3 : (i - 60) * 6.5) + 3 * hash(i), [sx, sy] = cam.P(x, 0, z), kk = cam.k(z) / 100;
    items.push({ z, n: <g key={"t" + i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(kk * (0.9 + 0.4 * hash(i * 5)))})`} filter={back ? "url(#b-day3)" : "url(#b-treedk)"}>{hash(i * 9) < 0.25 ? <Birch h={1500} seed={i} /> : <Pine h={1800} seed={i} />}</g> }); }
  // kolom: truk, kuda, StuG di posisi ke-4, prajurit berjalan
  for (let i = 0; i < 9; i++) { const x = 40 - i * 9 - 1.6 * t, [sx, sy] = cam.P(x, 0, Z), k = cam.k(Z);
    const n = i === 3 ? <Fleet S={STUG3G} /> : i === 6 ? <Fleet S={SDKFZ251} /> : <g filter="url(#g-day)"><Vehicle v={{ kind: "opel", wheel: t * 2 }} t={t} uid={"c" + i} /></g>;
    items.push({ z: Z, n: <g key={"cv" + i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(-k)},${F(k)})`}>{n}</g> }); }
  for (let i = 0; i < 22; i++) { const x = 44 - i * 3.6 - 1.4 * t, u = t * 1.0 + i * 0.41, g = GAITS.walk, wc = wclass("kar98k"), b = solve(gaitPose(g, u, wc), "kar98k", gaitLift(g, u, wc, "kar98k")), [sx, sy] = cam.P(x, 0, Z - 3.2), kk = cam.k(Z - 3.2) / 100;
    items.push({ z: Z - 3.2, n: <g key={"w" + i} transform={`translate(${F(sx)},${F(sy - b.lift * kk)}) scale(${F(-kk * 1000) / 1000},${F(kk * 1000) / 1000})`} filter="url(#g-day)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[i % 4])} wounds={[]} t={t} /></g> }); }
  // ── Il-2: tukik dangkal 30° (≈98 m/s) di z 260 m, 4 × RS-82 dilepas t 3,55–3,70 (≈350 m/s), tarik keluar 3,7–4,5 di ±36 m, lalu menanjak ──
  // posisi diintegrasi dari kecepatan supaya lintasan, sudut badan, dan titik lepas roket konsisten.
  const ZP = 260, sp2 = PLANES.find((p) => p.id === "il2")!;
  const vyAt = (u: number) => u < 3.7 ? -25 : -25 + 45 * sm((u - 3.7) / 2.4);   // m/s vertikal; tukik dangkal −25 m/s, tarik keluar ≤ ±3G, titik terendah ±19 m
  const plane = (u: number) => { let x = 160, y = 55;   // 8 Des: masuk dari SISI KANAN di dalam bingkai (dulu y 80 m = muncul dari atas/letterbox)
    const n = 60, du = (u - 3.0) / n; for (let q = 0; q < n; q++) { const uu = 3.0 + (q + 0.5) * du; x += -85 * du; y += vyAt(uu) * du; } return { x, y }; };
  const ROK = [3.55, 3.6, 3.65, 3.7].map((r, q) => { const p0 = plane(r), tx = -7 + 4.5 * q + 2 * hash(q * 3), tz = Z + 1 + 2 * hash(q * 5); return { r, p0, tx, tz, imp: r + 0.6 }; });
  for (const R0 of ROK) { const fl = (t - R0.r) / 0.6;
    if (fl > 0 && fl < 1) { const e = (q: number) => cam.P(R0.p0.x + (R0.tx - R0.p0.x) * q, R0.p0.y * (1 - q), ZP + (R0.tz - ZP) * q), [hx, hy] = e(fl), [sx0, sy0] = e(Math.max(0, fl - 0.45));
      items.push({ z: Z - 6, n: <g key={"rk" + R0.r}><line x1={F(sx0)} y1={F(sy0)} x2={F(hx)} y2={F(hy)} stroke="#d8d2c4" strokeWidth={2.2} opacity={0.55} strokeLinecap="round" /><circle cx={F(hx)} cy={F(hy)} r={3} fill="#ffd27a" /></g> });
      lights.push({ x: hx, y: hy, r: 60, i: 0.5 }); }
    const ae = t - R0.imp; if (ae > 0) { const [bx, by] = cam.P(R0.tx, 0, R0.tz), k = cam.k(R0.tz);
      if (ae < 0.5) { lights.push({ x: bx, y: by - 2 * k, r: 16 * k, i: 0.9 * (1 - ae / 0.5) }); items.push({ z: R0.tz - 0.3, n: <g key={"fb" + R0.r}><circle cx={F(bx)} cy={F(by - 1.5 * k)} r={F((2.5 + 6 * ae) * k)} fill="url(#b-flash)" opacity={F(1 - ae / 0.5)} /></g> }); }
      if (ae < 1.3) items.push({ z: R0.tz - 3, n: <Sparks key={"sp" + R0.r} x={bx} y={by - k} a={ae} m={k * 0.8} seed={R0.r * 100} n={22} big={1.1} /> });
      items.push({ z: R0.tz + 0.5, n: <SmokeColumn key={"ex" + R0.r} key0={"ex" + R0.r} proj={cam.P as any} S={f} x={R0.tx} lat={R0.tz} t={t} age={ae} seed={77 + R0.r * 10} heavy={0.6} /> }); } }
  items.sort((p, q) => q.z - p.z);
  let il2: React.ReactNode = null;
  if (t > 3.0 && t < 7.6) { const p = plane(t), q = plane(t + 0.02), [px, py] = cam.P(p.x, p.y, ZP), [qx, qy] = cam.P(q.x, q.y, ZP), k = cam.k(ZP), ang = Math.atan2(qy - py, qx - px) * 57.3 - 180;
    // jejak knalpot tipis sepanjang garis terbang (titik knalpot ±30 % panjang di belakang hidung), getaran sayap 17/29 Hz
    const tr = exhaustTrail((u) => { const pp = plane(u), [ex, ey] = cam.P(pp.x + 0.2 * sp2.len, pp.y + 0.3, ZP); return { x: ex, y: ey }; }, t, 3.0, 12, 0.05);
    il2 = <g>{tr.map((c, j) => j ? <line key={j} x1={F(tr[j - 1].x)} y1={F(tr[j - 1].y)} x2={F(c.x)} y2={F(c.y)} stroke="#6a655c" strokeWidth={F(c.w * 0.8)} strokeLinecap="round" opacity={F(c.a)} /> : null)}
      <g transform={`translate(${F(px)},${F(py)}) rotate(${F(ang + wingVib(t, 2))}) scale(${F(k)},${F(k)}) translate(${F(-sp2.len * 0.5)},0)`} filter="url(#b-airhaze)"><Plane sp={sp2} t={t} rpm={2300} uid="il2b" /></g></g>; }
  const a = t - ROK[0].imp;
  const T = a > 0 && a < 0.8 ? 1 - a / 0.8 : 0, shx = T * T * 8 * n1(t * 41, 3), shy = T * T * 8 * n1(t * 37, 6);
  return { lights, T, soot: a > 0 ? 0.5 : 0, body: <g transform={`translate(${F(shx + W / 2)},${F(shy + H / 2)}) scale(${F(1 + 0.02 * T)}) translate(${F(-W / 2)},${F(-H / 2)})`}>
    <rect width={W} height={H} fill="url(#b-daysmoke)" />
    {Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={F(200 + i * 330 + 20 * t)} cy={F(170 + 30 * hash(i))} rx={260} ry={50} fill="#8d8478" opacity={0.25} filter="url(#b-soft)" />)}
    <rect y={hz} width={W} height={H - hz} fill="url(#b-forestgnd)" />
    <rect y={F(ry - 0.6 * cam.k(Z))} width={W} height={F(2.4 * cam.k(Z))} fill="#8a7658" opacity={0.6} />
    {items.map((it) => it.n)}
    {il2}
    <rect y={F(ry - 50)} width={W} height={60} fill="#c9b48e" opacity={0.18} filter="url(#b-soft)" />
    <Dust t={t} panX={t * 14} strength={0.6} lights={lights} n={60} />
    <RimSpill lights={lights} />
  </g> };
}

// ───────────────────────── SC-04b: parit Jerman di bawah gempuran (beat 3.2) ─────────────────────────
// Chiaroscuro: satu lampu minyak berayun (key:fill ≈ 8:1), kilat dari luar tiap gempuran, tanah jatuh dari atap balok.
// Prajurit merunduk = siluet tanpa wajah, tanpa lambang.
function sc04b(t: number) {
  const hits = [0.9, 2.6, 3.4, 5.2, 6.1, 7.7, 8.9], lights: Light[] = [];
  let T = 0, flash = 0; for (const h of hits) { const a = t - h; if (a >= 0 && a < 1) { T = Math.max(T, Math.exp(-a * 3.5)); flash = Math.max(flash, Math.exp(-a * 9)); } }
  const sw = 14 * Math.sin(t * 1.7) * (0.4 + 0.6 * T) + 6 * T * n1(t * 9, 1), Lx = 760 + 120 * Math.sin(sw * Math.PI / 180), Ly = 300 + 120 * (1 - Math.cos(sw * Math.PI / 180));
  const flick = 0.85 + 0.15 * n1(t * 23, 2);
  lights.push({ x: Lx, y: Ly + 20, r: 520, i: 0.75 * flick });
  const b = solve({ ...P0, tor: 38, head: -25, hN: 100, kN: 125, hF: 85, kF: 130, armN: { m: "fk", s: 165, e: 140 }, armF: { m: "fk", s: 155, e: 150 } } as any, "kar98k");
  const b2 = solve({ ...P0, tor: 20, head: -15, hN: 70, kN: 95, hF: 60, kF: 100, armN: { m: "fk", s: 60, e: 80 }, armF: { m: "fk", s: 40, e: 90 } } as any, "kar98k");
  const dirt = Array.from({ length: 40 }, (_, i) => { const h = hits[i % hits.length], a = t - h - 0.05 * hash(i); if (a < 0 || a > 1.6) return null; const x = 300 + 700 * hash(i * 3), y = 160 + 400 * a * a + 30 * a;
    return <rect key={i} x={F(x)} y={F(y)} width={F(2 + 4 * hash(i))} height={F(2 + 4 * hash(i * 5))} fill="#2a2018" opacity={F(1 - a / 1.6)} />; });
  const shx = T * T * 9 * n1(t * 43, 1), shy = T * T * 9 * n1(t * 39, 4);
  return { lights, T, soot: 0.6, body: <g transform={`translate(${F(shx)},${F(shy)})`}>
    <rect width={W} height={H} fill="#0b0907" />
    {/* bukaan parit ke langit (kilat gempuran masuk dari sini) */}
    <path d="M0,92 L1280,92 L1280,150 Q900,175 640,165 Q300,158 0,170 Z" fill={flash > 0.02 ? "#ffcf8a" : "#2a2420"} opacity={F(0.25 + 0.75 * flash)} />
    {/* dinding parit: papan revetment + tanah */}
    <rect x={0} y={150} width={W} height={430} fill="url(#b-trench)" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={0} y={170 + i * 19} width={W} height={16} fill="#2c2219" opacity={F(0.5 + 0.3 * hash(i))} transform={`rotate(${F((hash(i * 3) - 0.5) * 1.6)},640,${170 + i * 19})`} />)}
    {Array.from({ length: 7 }, (_, i) => <rect key={"p" + i} x={60 + i * 190 + 10 * hash(i)} y={150} width={16} height={430} fill="#1c140d" transform={`rotate(${F((hash(i * 7) - 0.5) * 4)},${68 + i * 190},580)`} />)}
    {/* balok atap + kabel putus */}
    <rect x={0} y={150} width={W} height={26} fill="#120d09" />
    <path d={`M180,176 q160,70 330,30 M900,176 q70,${F(60 + 20 * Math.sin(t * 2))} 120,${F(110 + 10 * Math.sin(t * 2.3))}`} stroke="#0e0b08" strokeWidth={3} fill="none" />
    {/* lampu minyak berayun */}
    <line x1={760} y1={176} x2={F(Lx)} y2={F(Ly)} stroke="#0b0805" strokeWidth={2} />
    <circle cx={F(Lx)} cy={F(Ly + 18)} r={F(260 * flick)} fill="url(#b-lamp)" style={{ mixBlendMode: "screen" } as any} />
    <rect x={F(Lx - 9)} y={F(Ly)} width={18} height={26} rx={4} fill="#ffd27a" opacity={F(0.9 * flick)} />
    {/* lantai papan */}
    <rect x={0} y={560} width={W} height={H - 560} fill="#0d0a07" />
    {/* prajurit merunduk */}
    <g transform={`translate(430,${F(588 - b.lift * 1.6)}) scale(1.6)`} filter="url(#g-dawn)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[1])} wounds={[]} t={t} /></g>
    <g transform={`translate(1010,${F(588 - b2.lift * 1.35)}) scale(-1.35,1.35)`} filter="url(#g-dawn)"><ManFigure b={b2} kit={KIT.de(SKIN_TONES[2])} wounds={[]} t={t} /></g>
    {dirt}
    {Array.from({ length: hits.length }, (_, i) => { const a = t - hits[i]; return a > 0 && a < 2 ? <ellipse key={"d" + i} cx={F(300 + 600 * hash(i * 13))} cy={F(250 + 120 * a)} rx={F(200 + 200 * a)} ry={F(60 + 60 * a)} fill="#5a4a3a" opacity={F(0.35 * (1 - a / 2))} filter="url(#b-soft)" /> : null; })}
    <rect width={W} height={H} fill="#ffb060" opacity={F(0.12 * flash)} />
    <RimSpill lights={lights.map((l) => ({ ...l, i: l.i * 0.4 }))} />
    <Dust t={t} panX={t * 4} strength={0.9} lights={lights} n={80} />
  </g> };
}

// ───────────────────────── SC-09: kontras skala ─────────────────────────
const T3485 = ({ col = "#1a1b15" }: { col?: string }) => <g fill={col}>
  <path d="M-3.05,-0.1 Q-3.15,-0.6 -2.8,-0.85 L2.75,-0.85 Q3.15,-0.6 3.05,-0.1 Q2.9,0 2.6,0 L-2.7,0 Q-3,0 -3.05,-0.1 Z" />
  <path d="M-3.05,-0.62 L-3.05,-1.22 L-2.65,-1.6 L1.8,-1.6 L3.05,-0.98 L3.0,-0.62 Z" />
  <path d="M-1.65,-1.6 L-1.75,-2.2 L-1.45,-2.62 L0.95,-2.72 L1.5,-2.35 L1.6,-1.6 Z" />
  <path d="M1.45,-2.18 L5.1,-2.12 L5.1,-2.0 L1.45,-1.98 Z" /><rect x={-1.0} y={-2.86} width={0.6} height={0.18} rx={0.06} />
</g>;
// WRA — pilot MODE A "Strategic War-Room" (arahan Dio 7 Des 2026): kertas kalkir staf, grid koordinat, angka mesin tik,
// skema garis putih T-34 dari geometri terukur pack v3. Angka = figur sumber (FACTCHECK baris 1.3, status K → diberi label "SOVIET FIGURES").
function wra(t: number) {
  const C = { paper: "#e8dfc8", paper2: "#d9cfb4", slate: "#3d5367", charcoal: "#22272c", red: "#8e2a1f", ink: "#1b1f24" };
  const type = (txt: string, t0: number, cps = 22) => txt.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  const caret = (txt: string, t0: number, cps = 22) => { const n = Math.floor((t - t0) * cps); return n >= 0 && n < txt.length + 8 && Math.floor(t * 4) % 2 ? "_" : ""; };
  const lines = [
    { x: 120, y: 200, s: 26, c: C.red, txt: "SOVIET FIGURES, 22 JUNE 1944", t0: 0.4 },
    { x: 110, y: 250, s: 34, c: C.ink, txt: "5,818 TANKS & SP GUNS", t0: 1.8 },
    { x: 690, y: 200, s: 26, c: C.slate, txt: "ARMY GROUP CENTRE, READY", t0: 3.4 },
    { x: 690, y: 250, s: 34, c: C.ink, txt: "495 TANKS & ASSAULT GUNS", t0: 4.4 } ];
  // skema T-34: garis putih di atas pelat biru (blueprint inset), digambar bertahap (stroke-dashoffset)
  const g = T34G, draw = sm((t - 5.6) / 2.6), sc = 0.62, ox = 640 - 0, oy = 560;
  const paths = [g.outerPoly, g.innerPoly, g.hull, g.turret, g.barrel, g.mantlet, ...g.roofParts].map((pp) => svgPath(pp as any));
  const dimY = oy + 26;
  return { lights: [] as Light[], T: 0, soot: 0, body: <g>
    <rect width={W} height={H} fill={C.charcoal} />
    <g transform={`translate(${W / 2},${H / 2}) scale(${F(1 + 0.025 * sm(t / 10))}) translate(${-W / 2},${-H / 2})`}>
      <rect x={60} y={110} width={W - 120} height={H - 220} fill={C.paper} />
      {Array.from({ length: 24 }, (_, i) => <line key={"v" + i} x1={60 + i * 50} y1={110} x2={60 + i * 50} y2={H - 110} stroke={C.slate} strokeWidth={0.6} opacity={0.35} />)}
      {Array.from({ length: 11 }, (_, i) => <line key={"h" + i} x1={60} y1={110 + i * 50} x2={W - 60} y2={110 + i * 50} stroke={C.slate} strokeWidth={0.6} opacity={0.35} />)}
      <line x1={W / 2} y1={110} x2={W / 2} y2={H - 110} stroke={C.paper2} strokeWidth={6} /><line x1={60} y1={360} x2={W - 60} y2={360} stroke={C.paper2} strokeWidth={5} />
      <line x1={W / 2 + 3} y1={110} x2={W / 2 + 3} y2={H - 110} stroke="#b9ae92" strokeWidth={1} /><line x1={60} y1={362} x2={W - 60} y2={362} stroke="#b9ae92" strokeWidth={1} />
      {lines.map((l, i) => <text key={i} x={l.x} y={l.y} fontFamily="DejaVu Sans Mono, monospace" fontSize={l.s} fill={l.c} fontWeight={i % 2 ? 700 : 400}>{type(l.txt, l.t0)}{caret(l.txt, l.t0)}</text>)}
      {t > 5.2 && <line x1={640} y1={150} x2={640} y2={300} stroke={C.ink} strokeWidth={2} opacity={F(sm((t - 5.2) / 0.4))} />}
      {/* pelat blueprint */}
      <rect x={300} y={380} width={680} height={230} fill={C.slate} opacity={F(sm((t - 5.2) / 0.5))} />
      <g transform={`translate(${ox},${oy}) scale(${sc})`} fill="none" stroke="#f2f4f2" strokeWidth={1.6 / sc} strokeLinejoin="round">
        {paths.map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={F(1 - draw)} />)}
        {[...g.wheels, g.drive, g.idler].map((c: any, i) => <circle key={"w" + i} cx={c.x} cy={-c.h} r={c.r} pathLength={1} strokeDasharray="1 1" strokeDashoffset={F(1 - draw)} />)}
      </g>
      <g opacity={F(sm((t - 8.0) / 0.6))} stroke="#f2f4f2" strokeWidth={1.2}>
        <line x1={F(ox - 296 * sc)} y1={dimY} x2={F(ox + 296 * sc)} y2={dimY} /><line x1={F(ox - 296 * sc)} y1={dimY - 8} x2={F(ox - 296 * sc)} y2={dimY + 8} /><line x1={F(ox + 296 * sc)} y1={dimY - 8} x2={F(ox + 296 * sc)} y2={dimY + 8} />
        <text x={ox} y={dimY + 22} fill="#f2f4f2" stroke="none" fontFamily="DejaVu Sans Mono, monospace" fontSize={16} textAnchor="middle">HULL 5.92 M · T-34 (1942/43 PATTERN)</text>
      </g>
      <rect x={60} y={110} width={W - 120} height={H - 220} fill="url(#b-lamp3)" opacity={0.55} />
    </g>
  </g> };
}

// P2D — pilot gaya 2D murni (spec Nanda 7 Des 2026): tanpa proyeksi perspektif. Multiplane 4 lapis (skala tetap, paralaks beda),
// garis tegas + bayangan blok, palet terbatas flat, efek digerakkan "on twos" (12 fps), unit terukur pack v3 (T-34) + fleet (StuG).
const PAL = { ink: "#14110d", sky1: "#3a2a24", sky2: "#7a3b22", sky3: "#c4642e", forest: "#231d17", mud: "#4f3f2c", mud2: "#3b2f21", olive: "#45492b", olive2: "#353921", feld: "#5b5f55", fire: "#f2a03a", fire2: "#ffd77a", smoke1: "#2a2622", smoke2: "#45403a" };
function p2d(t: number) {
  const tw = Math.floor(t * 12) / 12;                         // waktu "on twos" untuk FX & sekunder
  const GY = 540, lights: Light[] = [];
  // tank: maju, melambat (ease-out), berhenti t 3,6; tembak t 4,5 dan 7,6
  // 8 Des (protokol Dio): laju dari profil kecepatan (maju → melambat → berhenti 3,6), tank MELINDAS gundukan lumpur 25 cm:
  // hidung naik & tenaga turun saat menanjak, titik berat lewat puncak → hidung menghantam turun + cipratan. Roda/track = jarak tempuh nyata.
  const px = 0.62, stopT = 3.6, vAt = (u: number) => u < stopT ? 0.86 * (260 - 260 * u / stopT) / px : 0;   // cm/dtk, total ±590 cm sampai berhenti
  const BUMP: Bump[] = [{ x: 290, h: 22, w: 60 }];   // gundukan lumpur 22 cm: depan menyentuh s≈45, rantai belakang lepas s≈555 (berhenti ±590)
  const R = rideOver(t, vAt, BUMP, 215, -235), xT = (u: number) => rideOver(u, vAt, BUMP, 215, -235).s * px;
  const camX = xT(t) * 0.85;
  const shots = [4.5, 7.6], lastShot = shots.filter((s0) => t >= s0).pop();
  const a = lastShot === undefined ? 99 : t - lastShot;
  const fs = lastShot === undefined ? null : fireSeq(t, lastShot, 34), rec = fs?.recoil ?? 0;        // f1 kilat · f1→2 laras mundur · f2–3 tahan · f3→9 recuperator teredam
  const pitchSusp = hullPitch(t, (u) => u < stopT ? -0.75 * 260 / stopT / 0.62 : 0, { kicks: shots.map((s0) => ({ t: s0 + 1 / 24, w: FIRE_KICK })) });
  const pitch = -(pitchSusp + R.pitch);   // + hidung naik; rotate SVG berlawanan
  const geo = { ...T34G, barrel: T34G.barrel.map(([x, y]) => [x - rec, y] as [number, number]), mantlet: T34G.mantlet };
  const tankX = 380 + R.s * px - camX, s = R.s / 100;   // s (m) jarak tempuh nyata → roda & track tersinkron (dulu 83× terlalu cepat)
  const jit = groundJitter(R.s, 3, 1.5), tankY = GY + 5 - R.hC * px + jit;   // rantai tenggelam ±8 cm di lumpur (5 px), lalu ditutup pita lumpur
  const bumpX = 380 + 290 * px - camX;                          // gundukan di layar (dunia 290 cm)
  const L = (k: number) => -camX * k;                           // offset paralaks per lapis
  // L4 latar jauh: langit terbakar flat 3 pita + garis hutan bergerigi (0,1)
  const forest = (y0: number, amp: number, seed: number, k: number, col: string) => { let d = `M${F(-60 + (L(k) % 40))},${H}`; for (let x = -60; x <= W + 60; x += 14) { const h = amp * (0.55 + 0.45 * hash(Math.floor((x - L(k)) / 14) * 7 + seed)); d += ` L${F(x + (L(k) % 14))},${F(y0 - h)} L${F(x + 7 + (L(k) % 14))},${F(y0 - h * 0.35)}`; } return <path d={d + ` L${W + 60},${H} Z`} fill={col} />; };
  // L3 asap tangan: gumpalan berstrata 2 nada + garis tinta, "mendidih" tiap 2 frame
  const smoke = (x0: number, y0: number, n: number, seed: number) => Array.from({ length: n }, (_, i) => { const u = ((tw * 0.11 + i / n) % 1), x = x0 + 60 * Math.sin(i * 2.1 + seed) * u + 90 * u, y = y0 - 420 * u, r = 26 + 70 * u + 6 * hash(Math.floor(tw * 12) + i);
    return <g key={i}><circle cx={F(x)} cy={F(y)} r={F(r + 3)} fill={PAL.ink} /><circle cx={F(x)} cy={F(y)} r={F(r)} fill={i % 3 ? PAL.smoke1 : PAL.smoke2} /><circle cx={F(x - r * 0.3)} cy={F(y - r * 0.3)} r={F(r * 0.45)} fill={PAL.smoke2} /></g>; }).reverse();
  // efek tembakan: kilat flat 2 frame, cincin asap moncong, debu dari rantai
  const muz = geo.muzzle, mX = tankX + (muz[0] - rec) * px, mY = tankY - muz[1] * px;
  const fx: React.ReactNode[] = [];
  if (fs?.flash) { lights.push({ x: mX, y: mY, r: 520, i: 1 }); fx.push(<g key="mf" transform={`translate(${F(mX)},${F(mY)})`}><path d="M0,-34 L70,-12 L150,0 L70,12 L0,34 L22,0 Z" fill={PAL.ink} transform="scale(1.06)" /><path d="M0,-30 L66,-10 L140,0 L66,10 L0,30 L20,0 Z" fill={PAL.fire} /><path d="M0,-14 L40,-4 L86,0 L40,4 L0,14 Z" fill={PAL.fire2} /></g>); }
  if (a < 2.4) { const k = Math.floor(a * 12) / 12; for (let i = 0; i < 7; i++) { const u = k / 2.4, r = 18 + 90 * u * (0.6 + 0.4 * hash(i)), x = mX + 40 + 120 * u * (0.5 + hash(i * 3)) , y = mY - 20 * i * u - 10 * hash(i);
      fx.push(<g key={"ms" + i} opacity={F(1 - u)}><circle cx={F(x)} cy={F(y)} r={F(r + 3)} fill={PAL.ink} /><circle cx={F(x)} cy={F(y)} r={F(r)} fill="#6e665a" /></g>); }
    for (let i = 0; i < 16; i++) { const u = Math.min(1, Math.floor(a * 12) / 12 / 0.9), dir = hash(i * 5) < 0.5 ? -1 : 1, x = tankX + (-260 + 540 * hash(i)) * px + dir * 120 * u, y = GY - 140 * u * (1 - u) * (0.6 + hash(i * 7)) * 1.6;
      if (u < 1) fx.push(<rect key={"d" + i} x={F(x)} y={F(y)} width={F(6 + 6 * hash(i))} height={F(5 + 5 * hash(i * 2))} fill={i % 2 ? PAL.mud : PAL.ink} transform={`rotate(${F(400 * u * dir)} ${F(x)} ${F(y)})`} />); } }
  // StuG hancur di lapis tengah (aset fleet riset), terbakar
  const wreckX = 900 + L(0.55);
  const shake = a < 0.4 ? (1 - a / 0.4) * 5 * (Math.floor(a * 24) % 2 ? 1 : -1) : 0;
  return { lights, T: a < 0.3 ? 1 - a / 0.3 : 0, soot: 0, body: <g transform={`translate(${F(shake + W / 2)},${H / 2}) scale(1.02) translate(${-W / 2},${-H / 2})`}>
    <rect width={W} height={H} fill={PAL.sky1} /><rect y={150} width={W} height={200} fill={PAL.sky2} /><rect y={300} width={W} height={140} fill={PAL.sky3} />
    {forest(470, 70, 3, 0.1, "#1d1813")}
    {forest(500, 46, 9, 0.25, PAL.forest)}
    <rect y={490} width={W} height={H - 490} fill={PAL.mud2} />
    {/* L3: bangkai StuG + asap */}
    {smoke(wreckX + 10, 460, 14, 2)}
    <g transform={`translate(${F(wreckX)},${504}) scale(0.3)`} filter="url(#ink2d)"><g filter="url(#b-burnt)"><FleetVehicle S={STUG3G} px={0.3} /></g></g>
    {[0, 1, 2].map((i) => <path key={"fl" + i} d={`M${F(wreckX + 20 + i * 26)},500 q${8 + 4 * hash(Math.floor(tw * 12) + i)},-${30 + 20 * hash(Math.floor(tw * 12) * 3 + i)} 18,0 Z`} fill={i % 2 ? PAL.fire : PAL.fire2} stroke={PAL.ink} strokeWidth={2} />)}
    {/* L2: bidang aksi */}
    <rect y={GY} width={W} height={H - GY} fill={PAL.mud} />
    <path d={`M0,${GY} ${Array.from({ length: 40 }, (_, i) => `L${F(i * 34 + (L(1) % 34))},${F(GY + 4 * hash(i * 3))}`).join(" ")} L${W},${GY}`} stroke={PAL.ink} strokeWidth={3} fill="none" />
    <ellipse cx={F(tankX)} cy={GY + 6} rx={F(330 * px)} ry={10} fill={PAL.ink} opacity={0.55} />
    {/* gundukan lumpur yang dilindas */}
    <path d={`M${F(bumpX - 36 * px)},${GY + 2} ` + Array.from({ length: 13 }, (_, q) => { const xw = 290 - 36 + q * 6; return `L${F(380 + xw * px - camX)},${F(GY - bumpH(xw, BUMP) * px)}`; }).join(" ") + ` L${F(bumpX + 36 * px)},${GY + 2} Z`} fill={PAL.mud2} stroke={PAL.ink} strokeWidth={2.5} />
    <g transform={`rotate(${F(pitch)} ${F(tankX)} ${F(tankY)})`} filter="url(#ink2d)"><SideVehicle g={geo as any} pose={poseSide(T34G, s * 100)} x={tankX} y={tankY} px={px} /></g>
    {/* pita lumpur menutup bawah rantai (jangkar tanah: tidak ada celah tank–tanah) */}
    <path d={`M${F(tankX - 300 * px)},${GY + 10} ` + Array.from({ length: 14 }, (_, q) => { const xw = -300 + q * 46; return `L${F(tankX + xw * px)},${F(GY + 1 - 2 * hash(q * 13 + Math.floor(R.s / 40)) - (Math.abs(xw - (290 - R.s)) < 36 ? bumpH(xw + R.s, BUMP) * px : 0))}`; }).join(" ") + ` L${F(tankX + 300 * px)},${GY + 10} Z`} fill={PAL.mud} />
    {R.slamAt > 0 && t - R.slamAt > 0 && t - R.slamAt < 0.9 && Array.from({ length: 10 }, (_, i) => { const u = (t - R.slamAt) / 0.9, dir = hash(i * 7) < 0.5 ? -1 : 1, x = tankX + (120 + 90 * hash(i)) * px + dir * 70 * u * (0.5 + hash(i * 3)), y = GY - 160 * u * (1 - u) * (0.5 + hash(i * 5));
      return <rect key={"sl" + i} x={F(x)} y={F(y)} width={F(5 + 6 * hash(i * 2))} height={F(4 + 4 * hash(i * 9))} fill={i % 2 ? PAL.mud : PAL.ink} transform={`rotate(${F(300 * u * dir)} ${F(x)} ${F(y)})`} />; })}
    {R.slamAt > 0 && t - R.slamAt > 0 && t - R.slamAt < 1.4 && <ellipse cx={F(tankX + 150 * px)} cy={GY - 4} rx={F(60 + 90 * (t - R.slamAt))} ry={F(10 + 14 * (t - R.slamAt))} fill={PAL.mud} opacity={F(0.6 * (1 - (t - R.slamAt) / 1.4))} />}
    {fx}
    {/* L1: latar depan cepat (1,9) kabur: rumput basah + tiang kawat berduri */}
    <g filter="url(#b-fgblur)">
      {Array.from({ length: 16 }, (_, i) => { const x = ((i * 97 + 40 * hash(i) + L(1.9)) % (W + 200) + W + 200) % (W + 200) - 100; return <path key={i} d={`M${F(x)},${H - BAR + 4} q${F(-10 + 20 * hash(i))},-${F(30 + 30 * hash(i * 3))} ${F(-18 + 36 * hash(i * 5))},-${F(50 + 50 * hash(i * 7))}`} stroke="#0d0b08" strokeWidth={7} fill="none" />; })}
      {(() => { const x = ((900 + L(1.9)) % (W + 600) + W + 600) % (W + 600) - 300; return <g><rect x={F(x)} y={380} width={16} height={H} fill="#0d0b08" /><path d={`M${F(x - 400)},430 Q${F(x)},460 ${F(x + 400)},420 M${F(x - 400)},500 Q${F(x)},520 ${F(x + 400)},490`} stroke="#0d0b08" strokeWidth={4} fill="none" strokeDasharray="14 6" /></g>; })()}
    </g>
  </g> };
}

// SC-03 / SC-03b ruang intel (chiaroscuro, lampu tunggal, tanpa wajah, tanpa teks).
// sc03: Stavka/front Soviet, pin merah dipasang menumpuk di depan "balkon" Belarus.
// sc03b: markas Jerman, kertas & pin menumpuk di selatan (mengira pukulan utama di Ukraina) — sudut sama, isi berlawanan.
function sc03(t: number, german: boolean) {
  const lights: Light[] = [{ x: 560, y: 150, r: 700, i: 0.55 }];
  // peta skematik: garis depan Juni 1944 membentuk tonjolan (balkon) ke timur. Koordinat peta lokal 0..600 × 0..380.
  const MX = 300, MY = 170, MW = 640, MH = 380;
  const front = "M40,40 C120,50 170,40 230,70 C300,40 380,60 430,110 C470,170 450,230 400,260 C330,300 250,300 190,320 C140,340 90,345 40,350";
  const pinsSov = Array.from({ length: 18 }, (_, i) => ({ x: 380 + 90 * hash(i * 3), y: 90 + 190 * hash(i * 5), at: 0.6 + i * 0.45 }));
  const pinsDe = Array.from({ length: 18 }, (_, i) => ({ x: 120 + 330 * hash(i * 7), y: 340 + 30 * hash(i * 11), at: 0.6 + i * 0.45 }));
  const pins = german ? pinsDe : pinsSov, col = german ? "#2f3f5c" : "#9c2a22";
  const shown = pins.filter((p) => t > p.at);
  const cur = pins.find((p) => t <= p.at) ?? pins[pins.length - 1], prev = shown[shown.length - 1] ?? cur;
  const ph = shown.length ? Math.min(1, (t - prev.at) / 0.45) : 0, hx = prev.x + (cur.x - prev.x) * sm(ph), hy = prev.y + (cur.y - prev.y) * sm(ph);
  const smoke = Array.from({ length: 14 }, (_, i) => { const a = (t * 0.25 + i / 14) % 1; return <circle key={i} cx={F(1030 + 40 * Math.sin(a * 6 + i) + 60 * a)} cy={F(560 - 420 * a)} r={F(8 + 40 * a)} fill="#c9c2b4" opacity={F(0.22 * (1 - a))} filter="url(#b-soft)" />; });
  const cam = 1 + 0.03 * sm(t / 10);
  return { lights, T: 0, soot: 0, body: <g transform={`translate(${W / 2},${H / 2}) scale(${F(cam)}) translate(${-W / 2},${-H / 2})`}>
    <rect width={W} height={H} fill="#16130f" />
    <g transform={`translate(${MX},${MY})`}>
      <rect width={MW} height={MH} fill={german ? "#cfc4a6" : "#d4c8a8"} />
      {Array.from({ length: 9 }, (_, i) => <line key={"g" + i} x1={i * 80} y1={0} x2={i * 80} y2={MH} stroke="#9c9070" strokeWidth={0.8} opacity={0.5} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={"h" + i} x1={0} y1={i * 76} x2={MW} y2={i * 76} stroke="#9c9070" strokeWidth={0.8} opacity={0.5} />)}
      <path d="M0,120 C120,140 220,110 320,150 C420,190 520,170 640,200" stroke="#7d8ea0" strokeWidth={3} fill="none" opacity={0.6} />
      <path d="M60,260 C180,240 260,280 380,250" stroke="#7d8ea0" strokeWidth={2} fill="none" opacity={0.5} />
      <path d={front} stroke="#5a2a1e" strokeWidth={4} fill="none" strokeDasharray="10 5" />
      {german && <g opacity={F(sm((t - 2) / 3))}>{[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 110},380 l0,-46 m-10,12 l10,-14 l10,14`} stroke="#2f3f5c" strokeWidth={5} fill="none" />)}</g>}
      {shown.map((p, i) => <g key={i}><line x1={p.x} y1={p.y} x2={p.x - 4} y2={p.y - 14} stroke="#222" strokeWidth={1.4} /><circle cx={p.x - 4} cy={p.y - 14} r={5} fill={col} /></g>)}
    </g>
    {/* tangan (tanpa wajah) memasang pin */}
    <g transform={`translate(${F(MX + hx + 10)},${F(MY + hy - 6)})`}><path d="M2,2 C30,30 90,120 170,330 L240,330 C170,120 80,10 18,-10 Z" fill="#0d0b08" /><path d="M150,300 L250,300 L262,330 L140,330 Z" fill="#1a1712" /><path d="M-6,-4 C-4,-14 8,-18 16,-12 L24,-2 C26,6 18,14 8,12 C0,10 -6,4 -6,-4 Z" fill="#0d0b08" /><path d="M-6,-6 L-14,-16" stroke="#0d0b08" strokeWidth={5} strokeLinecap="round" /></g>
    {/* telepon medan di meja + asbak/rokok */}
    <rect y={590} width={W} height={130} fill="#0d0b08" />
    <g transform="translate(180,560)"><rect width={120} height={60} rx={6} fill="#1b1914" /><path d="M10,0 C10,-34 110,-34 110,0" stroke="#1b1914" strokeWidth={14} fill="none" /><circle cx={60} cy={34} r={14} fill="#2a2720" /></g>
    <ellipse cx={1030} cy={584} rx={34} ry={8} fill="#24211b" /><rect x={1018} y={572} width={36} height={5} fill="#d9d2c4" /><circle cx={1054} cy={574} r={3} fill="#ff8a3a" />
    {smoke}
    <rect width={W} height={H} fill="url(#b-lamp3)" />
    <Dust t={t} panX={t * 3} strength={0.5} lights={lights} n={40} />
  </g> };
}

// SC-09b hutan timur Minsk (awal Juli 1944): kabut pagi, sunyi; senapan ditumpuk berdiri, kain putih di dahan. Tanpa tubuh/korban.
function sc09b(t: number) {
  const hz = 330, f = 1100, cam = camera(f, W * 0.5, hz, 0.25 * t, 1.6), items: { z: number; n: React.ReactNode }[] = [], lights: Light[] = [];
  for (let i = 0; i < 70; i++) { const z = 10 + 120 * hash(i * 13), x = -40 + 80 * hash(i * 17), [sx, sy] = cam.P(x, 0, z), kk = cam.k(z) / 100; if (Math.abs(x - 0.25 * t) < 3 && z < 30) continue;
    items.push({ z, n: <g key={"t" + i} transform={`translate(${F(sx)},${F(sy)}) scale(${F(kk * (0.9 + 0.4 * hash(i * 5)))})`} filter="url(#b-day3)" opacity={F(Math.max(0.15, 1 - z / 120))}>{hash(i * 9) < 0.35 ? <Birch h={1500} seed={i} /> : <Pine h={1800} seed={i} />}</g> }); }
  // tumpukan senapan (3 senapan saling bersandar membentuk kerucut), beberapa kelompok
  const stack = (x: number, z: number, key: string) => { const [sx, sy] = cam.P(x, 0, z), k = cam.k(z); return { z, n: <g key={key} stroke="#2a251c" strokeWidth={F(Math.max(1, 0.05 * k))} strokeLinecap="round">{[-0.35, 0, 0.35].map((d, j) => <g key={j}><line x1={F(sx + d * k)} y1={F(sy)} x2={F(sx - d * 0.25 * k)} y2={F(sy - 1.3 * k)} /><line x1={F(sx + d * k)} y1={F(sy)} x2={F(sx + d * 0.72 * k)} y2={F(sy - 0.35 * k)} strokeWidth={F(Math.max(2, 0.12 * k))} /></g>)}</g> }; };
  [[-4, 14], [-2.2, 17], [1.5, 13], [3.5, 19], [-6, 22], [5.5, 25]].forEach(([x, z], i) => items.push(stack(x, z, "s" + i)));
  // kain putih di dahan, bergerak pelan kena angin
  [[-1.2, 2.2, 12], [2.8, 2.6, 16], [-5.5, 2.4, 20]].forEach(([x, y, z], i) => { const [sx, sy] = cam.P(x, y, z), k = cam.k(z), w = Math.sin(t * 1.3 + i) * 0.08;
    items.push({ z: z - 0.1, n: <g key={"c" + i}><line x1={F(sx - 0.6 * k)} y1={F(sy - 0.1 * k)} x2={F(sx + 0.7 * k)} y2={F(sy + 0.05 * k)} stroke="#3a3226" strokeWidth={F(0.05 * k)} /><path d={`M${F(sx)},${F(sy)} q${F((0.2 + w) * k)},${F(0.25 * k)} ${F((0.05 + w) * k)},${F(0.6 * k)} l${F(-0.4 * k)},${F(-0.05 * k)} q${F(0.05 * k)},${F(-0.3 * k)} ${F(-0.05 * k)},${F(-0.55 * k)} Z`} fill="#e9e6dc" opacity={0.92} /></g> }); });
  items.sort((p, q) => q.z - p.z);
  const fog = [90, 55, 32, 18].map((z, i) => { const [, y] = cam.P(0, 0, z); return <rect key={i} y={F(y - 120)} width={W} height={260} fill="#d9ddd6" opacity={0.18} filter="url(#b-soft)" />; });
  return { lights, T: 0, soot: 0, body: <g>
    <rect width={W} height={H} fill="url(#b-fogday)" />
    <rect y={hz} width={W} height={H - hz} fill="url(#b-forestfloor)" />
    {items.map((it, i) => <React.Fragment key={i}>{it.n}</React.Fragment>)}{fog}
    <Dust t={t} panX={t * 4} strength={0.3} lights={lights} n={30} />
  </g> };
}

// SC-10 / 10b parade tawanan Moskow 17 Juli 1944: kamera di tepi jalan menghadap seberang. Fasad skematik (tanpa landmark),
// kerumunan di trotoar seberang, kolom tawanan lewat kiri→kanan (tanpa wajah, tanpa senjata); di belakangnya truk penyiram
// (ZiS-5 dari pustaka riset + tangki air) mencuci aspal (10b). Flat, desaturasi.
function sc10(t: number) {
  const hz = 300, f = 1000, cam = camera(f, W * 0.5, hz, 0, 1.6), items: { z: number; n: React.ReactNode }[] = [], lights: Light[] = [];
  const [, fy0] = cam.P(0, 0, 44), [, fy1] = cam.P(0, 22, 44);
  const facade = <g><rect y={F(fy1)} width={W} height={F(fy0 - fy1)} fill="#9d9a92" />{Array.from({ length: 4 }, (_, r) => Array.from({ length: 22 }, (_, c) => { const [wx, wy] = cam.P(-46 + c * 4.4, 4 + r * 4.4, 44), k = cam.k(44); return <rect key={r * 22 + c} x={F(wx)} y={F(wy - 2.2 * k)} width={F(1.3 * k)} height={F(2.2 * k)} fill="#5d5b55" />; }))}<rect y={F(fy0 - 0.9 * cam.k(44))} width={W} height={F(0.9 * cam.k(44))} fill="#7a776f" /></g>;
  for (let i = 0; i < 120; i++) { const z = 34 + 6 * hash(i * 3), x = -40 + 80 * hash(i * 7), [sx, sy] = cam.P(x, 0, z), k = cam.k(z), hh = (1.6 + 0.15 * hash(i * 5)) * k;
    items.push({ z, n: <g key={"cr" + i} fill="#45433e"><rect x={F(sx - 0.22 * k)} y={F(sy - hh * 0.85)} width={F(0.44 * k)} height={F(hh * 0.85)} rx={F(0.1 * k)} /><circle cx={F(sx)} cy={F(sy - hh * 0.92)} r={F(0.13 * k)} /></g> }); }
  // kolom: 10 baris kedalaman (z 16..27) × 20 banjar, bergerak ke kanan 1,4 m/s; ekor lewat ±t 4–8
  for (let r = 0; r < 10; r++) for (let c = 0; c < 20; c++) { const x = 14 - c * 1.3 + 1.4 * t + 0.3 * hash(r * 70 + c), z = 16 + r * 1.2; if (x > 40 || x < -40) continue;
    const u = t * 0.9 + c * 0.17 + r * 0.29, g = GAITS.walk, wc = wclass("kar98k"), [sx, sy] = cam.P(x, 0, z), kk = cam.k(z) / 100;
    const pose = { ...gaitPose(g, u, wc), hold: null, armN: { m: "fk", s: 8 * Math.sin(u * 6.28), e: 12 }, armF: { m: "fk", s: -8 * Math.sin(u * 6.28), e: 12 } } as any, b = solve(pose, "kar98k", gaitLift(g, u, wc, "kar98k"));
    items.push({ z, n: <g key={"p" + r + "_" + c} transform={`translate(${F(sx)},${F(sy - b.lift * kk)}) scale(${F(kk * 1000) / 1000})`} filter="url(#g-day)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[(r + c) % 4])} wounds={[]} t={t} /></g> }); }
  // truk penyiram di belakang ekor kolom
  setWheelDist(2.2 * t * LIB_UPM.zis5_truck); const zisNode = <g data-u="lib:zis5_truck" data-upm={LIB_UPM.zis5_truck}>{VEHICLES.find((v) => v.id === "zis5_truck")!.draw("#4a4c44")}</g>; setWheelDist(0);
  const tx = -25 + 2.2 * t, tz = 20, [ttx, tty] = cam.P(tx, 0, tz), tk = cam.k(tz), wetEnd = tx - 3.5;
  const [wx0] = cam.P(-60, 0, tz), [wx1] = cam.P(wetEnd, 0, tz), [, wy0] = cam.P(0, 0, 14), [, wy1] = cam.P(0, 0, 30);
  const wet = <rect x={F(Math.max(0, wx0))} y={F(wy1)} width={F(Math.max(0, wx1 - Math.max(0, wx0)))} height={F(wy0 - wy1)} fill="url(#b-wetroad)" filter="url(#b-fgblur)" />;
  if (ttx > -300) items.push({ z: tz, n: <g key="trk"><g transform={`translate(${F(ttx)},${F(tty)}) scale(${F(tk / LIB_UPM.zis5_truck * 1000) / 1000})`} filter="url(#g-day)">{zisNode}<rect x={-128} y={-82} width={140} height={48} rx={24} fill="#4a4c44" /></g>
    {Array.from({ length: 22 }, (_, i) => { const a = (t * 2.5 + i / 22) % 1; return <circle key={i} cx={F(ttx + (-2.7 - 1.2 * a) * tk)} cy={F(tty - (0.4 - 0.4 * a) * tk + (i % 2 ? 0.6 : -0.6) * a * tk)} r={F((0.05 + 0.1 * a) * tk)} fill="#dfe6e8" opacity={F(0.55 * (1 - a))} />; })}</g> });
  items.sort((p, q) => q.z - p.z);
  return { lights, T: 0, soot: 0, body: <g filter="url(#b-desat)">
    <rect width={W} height={H} fill="#c4c6c4" />{facade}
    <rect y={F(fy0)} width={W} height={H - fy0} fill="#6e6c66" />{wet}
    {items.map((it, i) => <React.Fragment key={i}>{it.n}</React.Fragment>)}
    <Dust t={t} panX={0} strength={0.2} lights={lights} n={20} />
  </g> };
}

// SC-02 tank tiruan (maskirovka): papan kayu bergambar T-34 (siluet pustaka riset t34_76). Dari depan tampak tank asli;
// kamera memutar 150° mengitari barisan (t 2,5–8,5) sampai ke belakang: triplek polos, reng, tiang penyangga. Regu menarik jaring.
function sc02(t: number) {
  const hz = 300, f = 1150, Zc = 40, th = 2.6 * sm((t - 2.5) / 6), ct = Math.cos(th), st = Math.sin(th);
  const cam = camera(f, W * 0.5, hz, 0, 2.2), lights: Light[] = [];
  const rot = (x: number, z: number): [number, number] => [x * ct - (z - Zc) * st, x * st + (z - Zc) * ct + Zc];
  const Q = (x: number, y: number, z: number) => { const [rx, rz] = rot(x, z); return cam.P(rx, y, rz); };
  const items: { z: number; n: React.ReactNode }[] = [];
  const v = VEHICLES.find((x) => x.id === "t34_76")!, BW = 6.7;  // panjang badan T-34 ≈ 6,7 m
  const pull = 4.5 * sm((t - 0.5) / 7);
  for (let i = 0; i < 5; i++) {
    const x0 = -20 + i * 10, z0 = Zc + (i % 2) * 3, [, rz] = rot(x0, z0); if (rz < 7) continue;
    const [lx, ly] = Q(x0 - BW / 2, 0, z0), [rx2, ry] = Q(x0 + BW / 2, 0, z0), [, uy] = Q(x0, 1, z0), [cx0, cy0] = Q(x0, 0, z0);
    const LU = LIB_UPM.t34_76 * BW, back = rx2 < lx, ax = (rx2 - lx) / LU, ay = (ry - ly) / LU, up = cy0 - uy, kz = cam.k(rz);   // satuan pustaka TERUKUR (57,6/m), dulu 330/6,7 m → 17 % kepanjangan
    const struts: React.ReactNode[] = [];
    for (const u of [-2.6, 0, 2.6]) { const [p1x, p1y] = Q(x0 + u, 1.8, z0 + 0.05), [p2x, p2y] = Q(x0 + u, 0, z0 + 2); struts.push(<line key={u} x1={F(p1x)} y1={F(p1y)} x2={F(p2x)} y2={F(p2y)} stroke="#6e5a38" strokeWidth={F(Math.max(1, 0.1 * kz))} />); }
    const battens = back ? [0.5, 1.4].map((h) => { const [a1x, a1y] = Q(x0 - BW / 2 + 0.3, h, z0 + 0.06), [a2x, a2y] = Q(x0 + BW / 2 - 0.6, h, z0 + 0.06); return <line key={h} x1={F(a1x)} y1={F(a1y)} x2={F(a2x)} y2={F(a2y)} stroke="#6e5a38" strokeWidth={F(Math.max(1, 0.07 * kz))} />; }) : null;
    const board = <g transform={`matrix(${F(ax)},${F(ay)},0,${F(up / LIB_UPM.t34_76)},${F(cx0)},${F(cy0)})`} filter={back ? "url(#b-ply)" : undefined}>{back ? v.draw("#b39468") : <LibPainted id="t34_76" draw={v.draw} />}</g>;
    items.push({ z: rz, n: <g key={"d" + i}>
      <ellipse cx={F(cx0)} cy={F(cy0)} rx={F(Math.abs(rx2 - lx) / 2 + 4)} ry={F(2 + 0.2 * kz)} fill="#2a2416" opacity={0.2} filter="url(#b-soft)" />
      {back ? <>{board}{battens}{struts}</> : <>{struts}{board}</>}
    </g> });
  }
  // jaring kamuflase menutup papan ke-2, ditarik ke kiri oleh regu
  { const x = -10 - pull, z = Zc + 3, pts = [[x - 4.2, 0, z - 1.6], [x - 3, 2.7, z], [x + 3, 2.7, z], [x + 4.2, 0, z - 1.6]].map(([a, b, c]) => Q(a, b, c)), [, rz] = rot(x, z - 1.6);
    if (rz > 7) items.push({ z: rz - 0.6, n: <path key="net" d={`M${pts.map((p) => F(p[0]) + "," + F(p[1])).join(" L")} Z`} fill="url(#b-net)" stroke="#4c4a2c" strokeWidth={1.2} opacity={0.9} /> }); }
  for (let j = 0; j < 3; j++) { const x = -16 - pull - j * 1.5, u = t * 0.9 + j * 0.37, g = GAITS.walk, wc = wclass("mosin"), b = solve(gaitPose(g, u, wc), "mosin", gaitLift(g, u, wc, "mosin")), [, rz] = rot(x, Zc + 1); if (rz < 6) continue;
    const [sx, sy] = Q(x, 0, Zc + 1), kk = cam.k(rz) / 100, flip = st < 0 ? 1 : (ct > 0 ? -1 : 1);
    items.push({ z: rz, n: <g key={"c" + j} transform={`translate(${F(sx)},${F(sy - b.lift * kk)}) scale(${F(flip * kk * 1000) / 1000},${F(kk * 1000) / 1000})`} filter="url(#g-day)"><ManFigure b={b} kit={KIT.su(SKIN_TONES[j])} wounds={[]} t={t} /></g> }); }
  for (let i = 0; i < 160; i++) { const gx = -60 + 120 * hash(i * 7), gz = 8 + 70 * hash(i * 11), [, rz] = rot(gx, gz); if (rz < 5) continue; const [sx, sy] = Q(gx, 0, gz), k = cam.k(rz);
    items.push({ z: rz, n: <path key={"g" + i} d={`M${F(sx)},${F(sy)} l${F(-0.1 * k)},${F(-0.5 * k)} M${F(sx)},${F(sy)} l${F(0.12 * k)},${F(-0.42 * k)}`} stroke="#6f6440" strokeWidth={F(Math.max(0.6, 0.02 * k))} /> }); }
  items.sort((p, q) => q.z - p.z);
  return { lights, T: 0, soot: 0, body: <g>
    <rect width={W} height={H} fill="url(#b-paleday)" />
    <rect y={hz - 14} width={W} height={18} fill="#8f8a6e" opacity={0.6} />
    <rect y={hz} width={W} height={H - hz} fill="url(#b-meadow)" />
    {items.map((it) => it.n)}
    <rect y={hz - 40} width={W} height={70} fill="url(#b-haze2)" opacity={0.6} />
    <Dust t={t} panX={th * 300} strength={0.4} lights={lights} n={40} />
  </g> };
}
function sc09(t: number) {
  const hz = 455, f = 1200, cam = camera(f, W * 0.5, hz, 0.6 * t * 0.1, 1.6);
  const items: React.ReactNode[] = [], lights: Light[] = [{ x: 820, y: hz - 20, r: 520, i: 0.35 }];
  // kolom T-34 (rig terukur obr.42; pack T-34-85 baru hanya siluet): dua lajur dari kanan-depan ke kiri-tengah, bergerak ke barat (kiri) searah hadap siluet samping
  for (let i = 0; i < 90; i++) {
    const lane = i % 2, sAl = -40 + Math.floor(i / 2) * 32 + (lane ? 16 : 0) + 6 * hash(i) + 4.5 * t, lo = lane ? 4 : -4;   // lajur kedua digeser setengah jarak supaya siluet tak menumpuk   // s = jarak sepanjang jalan; arah gerak (-0,94, +0,34) = ke kiri sambil sedikit menjauh
    const x = 16 - 0.94 * sAl + 0.34 * lo, z = 34 + 0.34 * sAl + 0.94 * lo; if (z < 12) continue; const [sx, sy] = cam.P(x, 0, z), k = cam.k(z);
    if (sx < -200 || sx > W + 200) continue;
        items.push(<g key={i} opacity={F(Math.max(0.25, 1 - z / 2400))}>
      <ellipse cx={F(sx + 2.5 * k)} cy={F(sy)} rx={F(9 * k)} ry={F(1.2 * k)} fill="#d8b98a" opacity={0.35} filter="url(#b-soft)" />
      <SideVehicle g={T34G} pose={poseSide(T34G, (4.5 * t + 7 * i) * 100)} x={sx} y={sy + groundJitter((4.5 * t + 7 * i) * 100, i, Math.min(1.5, k / 30))} px={k / 100} flip />
    </g>);
  }
  // debu kolom (pita panjang menuju cakrawala)
  const dustBand: React.ReactNode[] = []; for (let i = 0; i < 40; i++) { const sAl = -40 + i * 45 + 4.5 * t, x = 16 - 0.94 * sAl + 6, z = 34 + 0.34 * sAl, [sx, sy] = cam.P(x, 1.8, z), k = cam.k(z); if (z < 12) continue;
    dustBand.push(<circle key={i} cx={F(sx + n1(t + i, i) * 2 * k)} cy={F(sy)} r={F(6 * k + 8)} fill="#e7c996" opacity={0.18} filter="url(#b-soft)" />); }
  // satu prajurit Jerman di FG (siluet, tanpa lambang, tangan kosong terkulai), menatap kolom: kecil vs skala ofensif
  const b = solve({ ...P0, tor: 3 + 0.6 * Math.sin(t * 0.8), head: -4, hF: 6, kF: 4, armN: { m: "fk", s: 4, e: 12 }, armF: { m: "fk", s: -4, e: 14 } } as any, "kar98k"), [mx, my] = cam.P(-3.2, 0, 9), km = cam.k(9) / 100;
  const man = <g transform={`translate(${F(mx)},${F(my - b.lift * km)}) scale(${F(km * 1000) / 1000},${F(km * 1000) / 1000})`} filter="url(#g-dusk)"><ManFigure b={b} kit={KIT.de(SKIN_TONES[2])} wounds={[]} t={t} /></g>;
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
  (globalThis as any).__HZ = null;
  const X = (o: { body: React.ReactNode }) => ({ lights: [] as Light[], T: 0, soot: 0, ...o });
  const r = MODE === "art2d" ? X(art2d(t)) : MODE === "tb2d" ? X(tb2d(t)) : MODE === "b11" ? X(b11(t)) : MODE === "b12" ? X(b12(t)) : MODE === "b13" ? X(b13(t)) : MODE === "b13b" ? X(b13b(t)) : MODE === "trench" ? X(trench(t)) : MODE === "trzoom" ? X(trzoom(t, "trench")) : MODE === "trzoomv" ? X(trzoom(t, "village")) : MODE === "trflash" ? X(trflash(t, p2d)) : MODE === "b14" ? X(b14(t)) : MODE === "wra" ? wra(t) : MODE === "p2d" ? p2d(t) : MODE === "sc03" ? sc03(t, false) : MODE === "sc03b" ? sc03(t, true) : MODE === "sc09b" ? sc09b(t) : MODE === "sc10" ? sc10(t) : MODE === "sc02" ? sc02(t) : MODE === "sc08" ? sc08(t) : MODE === "sc04b" ? sc04b(t) : MODE === "sc06" ? sc06(t) : MODE === "sc08b" ? sc08b(t) : MODE === "sc01" ? sc01(t) : MODE === "sc04" ? sc04(t) : MODE === "sc07" ? sc07(t) : sc09(t);
  const dutch = (r as any).dutch ?? 0;
  const svg = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} data-hz={(globalThis as any).__HZ ?? undefined}>
    <defs>
      <TextureDefs t={t} /><War2dDefs /><AtmosDefs /><TerrainDefs /><RealDefs /><BlastDefs />
      {silh("b-sil")}{silh("b-sil2", "#1b1814")}{silh("b-sil3", "#2a241e")}{silh("b-treedk", "#1d1a14")}
      <filter id="b-dark"><feColorMatrix type="matrix" values="0.2 0.02 0 0 0.03  0.01 0.18 0.01 0 0.024  0 0.02 0.15 0 0.02  0 0 0 1 0" /></filter>
      <filter id="b-hazesil"><feFlood floodColor="#b98866" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-smk" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={9} /></filter>
      <filter id="b-wreck"><feColorMatrix type="matrix" values="0.3 0.04 0 0 0.02  0.02 0.27 0.02 0 0.015  0 0.02 0.22 0 0.01  0 0 0 1 0" /></filter>
      <filter id="b-pine1"><feFlood floodColor="#06070a" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-pine2"><feFlood floodColor="#0e121a" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-pine3"><feFlood floodColor="#1a2230" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <linearGradient id="b-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#05070d" /><stop offset="0.45" stopColor="#111a2b" /><stop offset="0.53" stopColor="#24304a" /></linearGradient>
      <linearGradient id="b-nightgnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141820" /><stop offset="1" stopColor="#050608" /></linearGradient>
      <radialGradient id="b-boom"><stop offset="0" stopColor="#ffb25a" stopOpacity={0.95} /><stop offset="0.35" stopColor="#e0601e" stopOpacity={0.55} /><stop offset="1" stopColor="#a03010" stopOpacity={0} /></radialGradient>
      <filter id="b-dusksil"><feFlood floodColor="#17120e" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-farbank"><feFlood floodColor="#3a2a26" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-ripple" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={14} /><feGaussianBlur stdDeviation={1.5} /></filter>
      <linearGradient id="b-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0.12" stopColor="#2c2a3c" /><stop offset="0.35" stopColor="#7a4e52" /><stop offset="0.44" stopColor="#d88a5a" /></linearGradient>
      <linearGradient id="b-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8705a" /><stop offset="0.35" stopColor="#4a3434" /><stop offset="1" stopColor="#1a1416" /></linearGradient>
      <filter id="b-reed"><feFlood floodColor="#2a2e22" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-fgwater" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation={4} /></filter>
      <linearGradient id="b-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#aeb6aa" /><stop offset="0.5" stopColor="#d6dccd" /></linearGradient>
      <linearGradient id="b-marsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfc6b4" /><stop offset="0.3" stopColor="#6e7563" /><stop offset="1" stopColor="#2c3127" /></linearGradient>
      <radialGradient id="b-lamp3" cx="0.46" cy="0.2" r="0.75"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.18} /><stop offset="0.45" stopColor="#000" stopOpacity={0.15} /><stop offset="1" stopColor="#000" stopOpacity={0.85} /></radialGradient>
      <linearGradient id="b-fogday" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c0bc" /><stop offset="0.5" stopColor="#dfe2dc" /></linearGradient>
      <linearGradient id="b-forestfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8c8f80" /><stop offset="1" stopColor="#3a3b30" /></linearGradient>
      <linearGradient id="b-wetroad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9bfc0" stopOpacity={0.45} /><stop offset="0.4" stopColor="#4c4b46" stopOpacity={0.55} /><stop offset="1" stopColor="#3f3e3a" stopOpacity={0.5} /></linearGradient>
      <filter id="b-pow"><feFlood floodColor="#3e3d38" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      {/* GRADE CAHAYA (8 Des): unit lab TIDAK lagi dicat ulang jadi siluet; hanya diredupkan/diwarnai cahaya adegan, rona cat asli tetap */}
      <filter id="g-night"><feColorMatrix type="matrix" values="0.5 0 0 0 0.01  0 0.52 0 0 0.012  0 0 0.6 0 0.02  0 0 0 1 0" /></filter>
      <filter id="g-dawn"><feColorMatrix type="matrix" values="0.7 0 0 0 0.02  0 0.64 0 0 0.015  0 0 0.64 0 0.02  0 0 0 1 0" /></filter>
      <filter id="g-dusk"><feColorMatrix type="matrix" values="0.74 0 0 0 0.03  0 0.62 0 0 0.015  0 0 0.55 0 0.01  0 0 0 1 0" /></filter>
      <filter id="g-smoke"><feColorMatrix type="matrix" values="0.72 0 0 0 0.04  0 0.66 0 0 0.03  0 0 0.6 0 0.02  0 0 0 1 0" /></filter>
      <filter id="g-fog"><feColorMatrix type="matrix" values="0.72 0 0 0 0.22  0 0.72 0 0 0.23  0 0 0.72 0 0.22  0 0 0 1 0" /></filter>
      <filter id="g-day"><feColorMatrix type="matrix" values="0.92 0.03 0.02 0 0.01  0.02 0.92 0.03 0 0.01  0.02 0.03 0.9 0 0.01  0 0 0 1 0" /></filter>
      <filter id="g-haze3"><feColorMatrix type="matrix" values="0.42 0 0 0 0.16  0 0.38 0 0 0.12  0 0 0.38 0 0.11  0 0 0 1 0" /></filter>
      <filter id="g-haze2"><feColorMatrix type="matrix" values="0.55 0 0 0 0.12  0 0.5 0 0 0.09  0 0 0.5 0 0.08  0 0 0 1 0" /></filter>
      <filter id="b-desat"><feColorMatrix type="saturate" values="0.65" /></filter>
      <filter id="burnt2d"><feFlood floodColor="#2b2620" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="ink2d" x="-5%" y="-10%" width="110%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d" /><feFlood floodColor="#14110d" /><feComposite in2="d" operator="in" result="o" /><feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <filter id="b-ply"><feFlood floodColor="#b09268" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <filter id="b-day3"><feFlood floodColor="#5c5a52" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      <linearGradient id="b-daysmoke" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#8f949a" /><stop offset="0.45" stopColor="#c4bba9" /></linearGradient>
      <linearGradient id="b-forestgnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a5440" /><stop offset="1" stopColor="#24221a" /></linearGradient>
      <linearGradient id="b-trench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1711" /><stop offset="1" stopColor="#0e0a07" /></linearGradient>
      <radialGradient id="b-lamp"><stop offset="0" stopColor="#ffc46a" stopOpacity={0.75} /><stop offset="0.35" stopColor="#d47a2a" stopOpacity={0.3} /><stop offset="1" stopColor="#d47a2a" stopOpacity={0} /></radialGradient>
      <filter id="b-airhaze"><feColorMatrix type="matrix" values="0.72 0 0 0 0.16  0 0.72 0 0 0.16  0 0 0.72 0 0.16  0 0 0 1 0" /></filter>
      <filter id="b-burnt" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.174 0.106 0.02 0 0.04  0.054 0.226 0.02 0 0.025  0.054 0.106 0.14 0 0.015  0 0 0 1 0" /></filter>{/* bangkai terbakar: cat faksi tetap terbaca samar, jelaga 70 %, sRGB (linearRGB bikin terlalu terang, 7 Des 2026) */}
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
      <linearGradient id="b-paleday" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#a9b3b8" /><stop offset="0.5" stopColor="#dcd8c8" /></linearGradient>
      <linearGradient id="b-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a9468" /><stop offset="0.3" stopColor="#7c7650" /><stop offset="1" stopColor="#4a4630" /></linearGradient>
      <pattern id="b-net" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="14" height="14" fill="#5d5c38" opacity="0.35" /><path d="M0,0 L14,0 M0,0 L0,14" stroke="#3f3e24" strokeWidth="1.6" /><circle cx="7" cy="7" r="3" fill="#6b6a3c" /></pattern>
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
