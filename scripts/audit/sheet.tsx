// Lembar audit siluet v2 (read-only terhadap aset): tank dengan grid cm + kotak dimensi referensi, rig infanteri per pose dengan skeleton.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Vehicle, type VKind } from "../../src/ww2/v2/Vehicles2";
import { Soldier, SKINS } from "../../src/ww2/v2/Soldier";
import { solveRigScene } from "../../src/ww2/v2/rig2";
import { writeFileSync } from "fs";
const K = 1.25; // px per cm
type Ref = { hull: number; overall: number | null; h: number; hNote: string; src: string };
const REF: Record<VKind, Ref> = {
  t34: { hull: 610, overall: 675, h: 245, hNote: "2,45 m (sumber lain 2,40–2,60)", src: "dimensi sekunder; belum dicek ke manual 1942" },
  panzer4: { hull: 592, overall: 702, h: 268, hNote: "2,68 m", src: "Wikipedia/historyofwar (sekunder)" },
  sherman: { hull: 584, overall: null, h: 274, hNote: "2,74 m (M4A1, atas palka)", src: "afvdatabase/Wikipedia (sekunder)" },
};
const CODE: Record<VKind, { x0: number; x1: number; muzzle: number; top: number; glacis: string; wheels: string }> = {
  t34: { x0: -304, x1: 312, muzzle: 412, top: 222, glacis: "20° dari horizontal (≈70° dari vertikal). Ref ≈60° dari vertikal", wheels: "5 roda jarak sama 94 cm. Ref: ada celah lebih lebar antara roda 2 dan 3" },
  panzer4: { x0: -296, x1: 294, muzzle: 424, top: 250, glacis: "pelat depan hampir vertikal (sesuai)", wheels: "8 roda (4 bogie) r=24, 4 roller atas" },
  sherman: { x0: -300, x1: 294, muzzle: 352, top: 244, glacis: "25° dari horizontal (≈65° dari vertikal). Ref awal 56° dari vertikal", wheels: "6 roda VVSS r=28 (3 bogie), sproket depan" },
};
const NAME: Record<VKind, string> = { t34: "T-34 mod. 1943", panzer4: "Panzer IV Ausf. H", sherman: "M4 Sherman" };
const T = (x: number, y: number, s: string, o: any = {}) => <text x={x} y={y} fontFamily="DejaVu Sans, sans-serif" fontSize={o.size ?? 15} fill={o.fill ?? "#2a2418"} fontWeight={o.w ?? 400} textAnchor={o.anchor ?? "start"}>{s}</text>;
const Tank: React.FC<{ k: VKind; ox: number; oy: number }> = ({ k, ox, oy }) => {
  const r = REF[k], c = CODE[k], gx = (x: number) => ox + x * K, gy = (y: number) => oy + y * K;
  const grid: React.ReactNode[] = [];
  for (let x = -350; x <= 450; x += 50) grid.push(<line key={"x" + x} x1={gx(x)} x2={gx(x)} y1={gy(-300)} y2={gy(0)} stroke="#b9a988" strokeWidth={x % 100 === 0 ? 0.9 : 0.4} />);
  for (let y = 0; y >= -300; y -= 50) grid.push(<line key={"y" + y} x1={gx(-350)} x2={gx(450)} y1={gy(y)} y2={gy(y)} stroke="#b9a988" strokeWidth={y % 100 === 0 ? 0.9 : 0.4} />);
  const rx0 = c.x0 + (c.x1 - c.x0 - r.hull) / 2;
  return <g>
    {grid}
    <Vehicle kind={k} t={0} x={ox} y={oy} px={K} rim={false} shadow={false} />
    <rect x={gx(rx0)} y={gy(-r.h)} width={r.hull * K} height={r.h * K} fill="none" stroke="#1f6fb2" strokeWidth={2} strokeDasharray="8 5" />
    {r.overall && <line x1={gx(rx0)} x2={gx(rx0 + r.overall)} y1={gy(18)} y2={gy(18)} stroke="#1f6fb2" strokeWidth={3} />}
    <line x1={gx(c.x0)} x2={gx(c.muzzle)} y1={gy(30)} y2={gy(30)} stroke="#b22d1f" strokeWidth={3} />
    <line x1={gx(-350)} x2={gx(450)} y1={gy(-c.top)} y2={gy(-c.top)} stroke="#b22d1f" strokeWidth={1.5} strokeDasharray="3 3" />
    {T(gx(-350), gy(-312), NAME[k], { size: 24, w: 700 })}
    {T(gx(-350), gy(55), `KODE (merah): badan ${((c.x1 - c.x0) / 100).toFixed(2)} m · total+laras ${((c.muzzle - c.x0) / 100).toFixed(2)} m · tinggi ${(c.top / 100).toFixed(2)} m`, { fill: "#b22d1f" })}
    {T(gx(-350), gy(73), `REFERENSI (biru putus): badan ${(r.hull / 100).toFixed(2)} m${r.overall ? ` · total ${(r.overall / 100).toFixed(2)} m` : " · total n/a"} · tinggi ${r.hNote}`, { fill: "#1f6fb2" })}
    {T(gx(-350), gy(91), `Glacis: ${c.glacis}`)}
    {T(gx(-350), gy(109), `Roda: ${c.wheels}`)}
    {T(gx(-350), gy(127), `Status referensi: ${r.src}`, { fill: "#6d604b", size: 13 })}
  </g>;
};
const W1 = 1100, tanks = <svg xmlns="http://www.w3.org/2000/svg" width={W1} height={3 * 600 + 90} viewBox={`0 0 ${W1} ${3 * 600 + 90}`}>
  <rect width="100%" height="100%" fill="#efe6d2" />
  {T(30, 44, "AUDIT SILUET TANK v2 · grid 50 cm · kode vs dimensi referensi", { size: 26, w: 700 })}
  {T(30, 70, "Kotak biru = panjang badan × tinggi menurut referensi sekunder (dipusatkan). Garis merah = ukuran yang dihasilkan kode. Belum dicek ke blueprint.", { size: 14, fill: "#6d604b" })}
  {(["t34", "panzer4", "sherman"] as VKind[]).map((k, i) => <Tank key={k} k={k} ox={470} oy={110 + 400 + i * 600} />)}
</svg>;
writeFileSync(process.argv[2] + "/tanks.svg", renderToStaticMarkup(tanks));
// ---- infanteri: pose x skin, dengan skeleton dari rig
const POSES: { lab: string; anim: any; t: number; extra?: any }[] = [
  { lab: "idle", anim: "idle", t: 1 }, { lab: "walk u=0", anim: "walk", t: 0 }, { lab: "walk u=.25", anim: "walk", t: 0.27 }, { lab: "walk u=.5", anim: "walk", t: 0.54 },
  { lab: "run u=0", anim: "run", t: 0 }, { lab: "run u=.3", anim: "run", t: 0.19 }, { lab: "aim", anim: "aim", t: 1, extra: { aimK: 1 } }, { lab: "fire +0.03s", anim: "fire", t: 1.03, extra: { aimK: 1, shots: [1] } },
  { lab: "duck (hit dekat)", anim: "walk", t: 0.4, extra: { react: { kind: "duck", t0: 0.1 } } }, { lab: "fall t+0.4", anim: "walk", t: 0.5, extra: { react: { kind: "fall", t0: 0.1 } } }, { lab: "fall t+1.2", anim: "walk", t: 1.3, extra: { react: { kind: "fall", t0: 0.1 } } }, { lab: "kneel aim", anim: "aim", t: 1, extra: { aimK: 1, kneel: true } },
];
const SK = ["su_rifleman", "su_smg", "de_rifleman", "de_mg"] as const, WEAP: Record<string, string> = { su_rifleman: "mosin", su_smg: "ppsh", de_rifleman: "kar98k", de_mg: "mg42" };
const CW = 175, CH = 270, KI = 1.15;
const cells: React.ReactNode[] = [];
SK.forEach((sk, r) => POSES.forEach((p, c) => {
  const ox = 30 + c * CW + 70, oy = 120 + r * CH + 220, rig = solveRigScene({ weapon: WEAP[sk], anim: p.anim, t: p.t, ...(p.extra ?? {}) }), q = rig.pose;
  const hs = SKINS[sk].hs, P = (v: number[]) => [ox + v[0] * KI * hs, oy + v[1] * KI * hs];
  const bones = [[q.hip, q.nearKnee], [q.nearKnee, q.nearFoot.ankle], [q.hip, q.farKnee], [q.farKnee, q.farFoot.ankle], [rig.S, rig.nearElbow], [rig.nearElbow, rig.nearHand], [rig.Sf, rig.farElbow], [rig.farElbow, rig.farHand], [q.hip, rig.neck]];
  cells.push(<g key={sk + c}>
    <line x1={ox - 70} x2={ox + 100} y1={oy} y2={oy} stroke="#8d7a5a" />
    {[50, 100, 150].map((h) => <line key={h} x1={ox - 70} x2={ox + 100} y1={oy - h * KI} y2={oy - h * KI} stroke="#cdbb95" strokeWidth={0.5} />)}
    <Soldier skin={sk} anim={p.anim} t={p.t} x={ox} y={oy} px={KI} rim={false} shadow={false} {...(p.extra ?? {})} />
    {bones.map((b, i) => { const a = P(b[0] as number[]), z = P(b[1] as number[]); return <line key={i} x1={a[0]} y1={a[1]} x2={z[0]} y2={z[1]} stroke="#e8483a" strokeWidth={1.4} opacity={0.85} />; })}
    {[q.hip, q.nearKnee, q.farKnee, q.nearFoot.ankle, q.farFoot.ankle, rig.S, rig.nearElbow, rig.farElbow].map((j, i) => { const a = P(j as number[]); return <circle key={"j" + i} cx={a[0]} cy={a[1]} r={2.4} fill="#e8483a" />; })}
    {r === 0 && T(ox - 65, 140, p.lab, { size: 13, w: 700 })}
    {c === 0 && T(ox - 65, oy + 22, sk, { size: 12, fill: "#6d604b" })}
  </g>);
}));
const W2 = 30 + POSES.length * CW + 20, inf = <svg xmlns="http://www.w3.org/2000/svg" width={W2} height={120 + SK.length * CH + 40} viewBox={`0 0 ${W2} ${120 + SK.length * CH + 40}`}>
  <rect width="100%" height="100%" fill="#efe6d2" />
  {T(30, 44, "AUDIT RIG INFANTERI v2 · skeleton IK (merah) di atas siluet · garis bantu 50/100/150 cm", { size: 24, w: 700 })}
  {T(30, 70, "Paha 44 · betis 43 · pergelangan 8 · torso 52 · lengan atas 30 · lengan bawah 27 (cm, sebelum skala faksi hs: SU 0,965 · DE 1,045 · US 1,0). Lutut/siku dari ik2() dua tulang.", { size: 14, fill: "#6d604b" })}
  {T(30, 92, "Pose dari solvePose()/solveRig(): gait berbasis kontak telapak (tumit→datar→ujung), duty walk 0,62 · run 0,37. Reload, crouch-walk, prone: TIDAK ADA di kode.", { size: 14, fill: "#6d604b" })}
  {cells}
</svg>;
writeFileSync(process.argv[2] + "/infantry.svg", renderToStaticMarkup(inf));
