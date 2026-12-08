// Villers-Bocage v2 · unit lab (8 Des 2026): Tiger I, Cromwell, Sherman Firefly, Universal Carrier dirender oleh FleetVehicle lab v3
// dari lab/v3/fleet/specs_vb/*.json (status lab-spec: ukuran bersumber + tata letak H; cek 3-view sebelum QG5).
// Props sama dengan units.tsx (meter, k = px/m, (x,y) = titik tanah di tengah hull) supaya koreografi shot tidak berubah.
import React from "react";
import { FleetVehicle } from "../../../v3/fleet/fleet_vehicle";
import T1 from "../../../v3/fleet/specs_vb/tiger1.json";
import CR from "../../../v3/fleet/specs_vb/cromwell.json";
import FF from "../../../v3/fleet/specs_vb/firefly.json";
import UC from "../../../v3/fleet/specs_vb/carrier.json";
import { F } from "./kit";

type U = { x: number; y: number; k: number; dir?: number; dist?: number; pitch?: number; lift?: number; rec?: number; elev?: number; broken?: number; burnt?: number; op?: number; dark?: number; id?: string };
const pivot = (S: any) => { const W = S.gear.g.wheels; return { cx: W.reduce((a: number, w: any) => a + w.x, 0) / W.length, ch: W[0].h }; };

/** posisi moncong di layar (untuk kilat/asap), mengikuti elevasi, recoil, pitch, lift seperti FleetVehicle */
export function labMuzzle(S: any, p: U): [number, number] {
  const g = S.gun, e = ((p.elev ?? 0) * Math.PI) / 180, len = g.x1 - (p.rec ?? 0) * g.recoil_cm - g.x0;
  let lx = g.x0 + len * Math.cos(e), lh = g.h + len * Math.sin(e);
  const { cx, ch } = pivot(S), a = (((p.pitch ?? 0) - (p.broken ?? 0) * 3.2) * Math.PI) / 180, dx = lx - cx, dh = lh - ch;
  lx = cx + dx * Math.cos(a) - dh * Math.sin(a); lh = ch + dx * Math.sin(a) + dh * Math.cos(a) + (p.lift ?? 0) * 100;
  const s = p.k / 100, dir = p.dir ?? 1;
  return [p.x + dir * s * lx, p.y - s * lh];
}

const Unit: React.FC<U & { S: any }> = ({ S, x, y, k, dir = 1, dist = 0, pitch = 0, lift = 0, rec = 0, elev = 0, broken = 0, burnt = 0, op = 1, dark = 0, id = "u" }) => {
  const px = k / 100, b = Math.min(1, Math.max(0, burnt)), fid = `vbb_${id}`;
  // terbakar: gelap + jenuh turun (matriks warna), tanpa mengubah bentuk
  const m = 1 - 0.62 * b, sat = 1 - 0.8 * b, l = (1 - sat) * m;
  const row = (i: number) => [0.299, 0.587, 0.114].map((w, j) => F((i === j ? sat * m : 0) + w * l)).join(" ");
  const D = S.gear.g.drive;
  return (
    <g transform={`translate(${F(x)} ${F(y)}) scale(${F(dir * px)} ${F(px)})`} opacity={op}>
      {b > 0 && <defs><filter id={fid} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${row(0)} 0 0 ${row(1)} 0 0 ${row(2)} 0 0 0 0 0 1 0`} /></filter></defs>}
      <g filter={dark > 0.5 ? "url(#silh)" : b > 0 ? `url(#${fid})` : undefined}>
        <FleetVehicle S={S} px={px} rig={{ roll: dist * 100, pitch: pitch - broken * 3.2, lift: lift * 100, recoil: rec * S.gun.recoil_cm, elev }} />
        {/* track putus di depan (Tiger dihentikan meriam AT): sabuk terlepas dari sproket, tergeletak di tanah */}
        {broken > 0.5 && <path d={`M${F(D.x - 10)},${F(-D.h + D.r)} Q${F(D.x + 40)},-6 ${F(D.x + 130)},-3`} stroke="#25221c" strokeWidth={S.gear.g.T * 1.1} fill="none" strokeDasharray={`${S.gear.g.pitch * 0.7} ${S.gear.g.pitch * 0.3}`} />}
      </g>
    </g>
  );
};

export const TIGER_L = T1.L_body_cm / 100, CROM_L = CR.L_body_cm / 100, FF_L = FF.L_body_cm / 100, CAR_L = UC.L_body_cm / 100;
export type TigerP = U;
export const tigerMuzzle = (p: U) => labMuzzle(T1, p);
export const ffMuzzle = (p: U) => labMuzzle(FF, p);
export const Tiger: React.FC<U> = (p) => <Unit S={T1} {...p} />;
export const Cromwell: React.FC<U> = (p) => <Unit S={CR} {...p} />;
export const Firefly: React.FC<U> = (p) => <Unit S={FF} {...p} />;
export const Carrier: React.FC<U> = (p) => <Unit S={UC} {...p} />;
