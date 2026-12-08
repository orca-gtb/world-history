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
/** jam global adegan (diisi vbfilm.frameSVG tiap frame) untuk getaran mesin, asap knalpot, ayunan antena */
export const VBCLOCK = { t: 0 };
const hsh = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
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
  const D = S.gear.g.drive, t = VBCLOCK.t, ph = hsh(id) * 6.28, alive = b < 0.3 && broken < 0.5 && dark < 0.5;
  // getaran mesin (hull saja, suspensi menahan): ±0,4 cm / ±0,06° — terlihat di close-up, hilang di shot jauh
  const vib = alive ? 0.4 * Math.sin(6.283 * 23 * t + ph) + 0.2 * Math.sin(6.283 * 37 * t + 2 * ph) : 0, vp = alive ? 0.06 * Math.sin(6.283 * 11 * t + ph) : 0;
  const pitchT = pitch - broken * 3.2 + vp, liftT = lift * 100 + vib;
  // titik pada hull setelah pitch/lift (sama dengan rotasi FleetVehicle)
  const { cx, ch } = pivot(S), pa = (pitchT * Math.PI) / 180;
  const hp = (x0: number, h0: number): [number, number] => { const dx = x0 - cx, dh = h0 - ch; return [cx + dx * Math.cos(pa) - dh * Math.sin(pa), ch + dx * Math.sin(pa) + dh * Math.cos(pa) + liftT]; };
  const fx = S.fx ?? {}, L = S.L_body_cm;
  // asap knalpot: 12 gumpal, tiap gumpal umur 2,4 dtk, keluar ke arah pipa lalu naik + tertiup ke belakang
  const ex = fx.exhaust && alive ? (() => { const [x0, h0] = hp(fx.exhaust.x, fx.exhaust.h), N = 12, life = 2.4;
    return <g filter="url(#b8)">{Array.from({ length: N }, (_, i) => { const a = (((t / life + i / N + hsh(id + i)) % 1) + 1) % 1, ag = a * life, e = 1 - Math.exp(-2.2 * ag);
      const px = x0 + fx.exhaust.dx * 38 * e - 34 * ag, ph2 = h0 + fx.exhaust.dh * 38 * e + 26 * ag + 6 * Math.sin(ag * 3 + i), r = 7 + 26 * e;
      return <circle key={i} cx={F(px)} cy={F(-ph2)} r={F(r)} fill={i % 3 ? "#4e4c47" : "#6a675f"} opacity={F(0.6 * (1 - a) * Math.min(1, ag * 6))} />; })}</g>; })() : null;
  // antena cambuk: pangkal ikut hull; lengkung = ayunan idle + reaksi pitch (hentakan tembak melempar ujung)
  const an = fx.antenna ? (() => { const [x0, h0] = hp(fx.antenna.x, fx.antenna.h), Ln = fx.antenna.len, bend = (alive ? 3 * Math.sin(6.283 * 1.3 * t + ph) : 0) - 7 * pitch + broken * 6;
    const br = (bend * Math.PI) / 180 + pa, tx = x0 - Math.sin(br) * Ln, th = h0 + Math.cos(br) * Ln * 0.98, mx = x0 - Math.sin(br * 0.35) * Ln * 0.55, mh = h0 + Ln * 0.55;
    return <path d={`M${F(x0)},${F(-h0)} Q${F(mx)},${F(-mh)} ${F(tx)},${F(-th)}`} stroke="#1f1d18" strokeWidth={F(Math.max(1.4, 0.8 / px))} fill="none" opacity={0.85} />; })() : null;
  return (
    <g transform={`translate(${F(x)} ${F(y)}) scale(${F(dir * px)} ${F(px)})`} opacity={op}>
      {b > 0 && <defs><filter id={fid} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${row(0)} 0 0 ${row(1)} 0 0 ${row(2)} 0 0 0 0 0 1 0`} /></filter></defs>}
      {/* bayangan kontak di tanah (bobot) */}
      <ellipse cx={F(cx * 0.2)} cy={-3} rx={F(L / 2 + 12)} ry={14} fill="#000" opacity={0.32} filter="url(#b8)" />
      <g filter={dark > 0.5 ? "url(#silh)" : b > 0 ? `url(#${fid})` : undefined}>
        {an}
        <FleetVehicle S={S} px={px} rig={{ roll: dist * 100, pitch: pitchT, lift: liftT, recoil: rec * S.gun.recoil_cm, elev, dirt: 0.7 }} />
        {ex}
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
