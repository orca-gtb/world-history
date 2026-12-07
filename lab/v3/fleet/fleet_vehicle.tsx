// lab/v3 fleet — komponen siluet kendaraan terukur (dipakai render_fleet.tsx dan adegan lab v4). Tanpa efek samping saat di-import.
import React from "react";
import { VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { RunningGearView, type GearTone } from "../tracks/render-track";

export const SIDE: Record<string, "de" | "su" | "uk"> = { stuh42: "de", stug3g: "de", stug4: "de", jagdpz4: "de", nashorn: "de", grille: "de", panther: "de", tiger2: "de", rso: "de", sdkfz250: "de", sdkfz251: "de", puma: "de",
  kv1s: "su", kv85: "su", t34_85: "su", su152: "su", isu152: "su", is2: "su", valentine: "uk" };
const BASE = { de: VEH_TINT.panzer4, su: VEH_TINT.t34, uk: VEH_TINT.sherman };
const F = (n: number) => Math.round(n * 100) / 100;
const tone = (side: "de" | "su" | "uk") => { const fill = mixHex(BASE[side], "#b99a70", 0); const C: VTone = { fill, hi: "#8d7a5a", gear: mixHex(fill, "#6c5f48", 0.16) };
  const GT: GearTone = { track: mixHex(C.fill, "#000000", 0.35), link: C.gear, tyre: mixHex(C.fill, "#000000", 0.2), face: mixHex(C.fill, C.hi, 0.3), dark: "#060708", hub: mixHex(C.fill, C.hi, 0.6) }; return { C, GT }; };

const Tyre: React.FC<{ w: { x: number; h: number; r: number }; t: GearTone; sw: number }> = ({ w, t, sw }) => (
  <g transform={`translate(${F(w.x)},${F(-w.h)})`}><circle r={w.r} fill={t.tyre} stroke={t.dark} strokeWidth={F(sw)} /><circle r={F(w.r * 0.62)} fill={t.face} /><circle r={F(w.r * 0.24)} fill={t.hub} /></g>);

// rig (opsional, 7 Des 2026, aturan fisika Dio): roll = cm tempuh (roda + track), pitch = derajat hull (+ = hidung naik) di atas
// suspensi (running gear TIDAK ikut miring), recoil = cm laras mundur ke mantlet, flash = kilat moncong 1–2 frame. Tanpa rig = render lama.
export type FleetRig = { roll?: number; pitch?: number; recoil?: number; flash?: boolean; lift?: number };
export const FleetVehicle: React.FC<{ S: any; px: number; rig?: FleetRig }> = ({ S, px, rig }) => {
  const { C, GT } = tone(SIDE[S.veh]); const sw = Math.max(1, 0.7 / px), G = S.gear;
  const body = "M" + S.body.map((p: number[]) => `${p[0]},${-p[1]}`).join(" L") + " Z";
  // LOD laras: tebal minimal 1,1 px di layar supaya laras panjang tidak hilang di 32/48 px (dicatat di review)
  const gun = S.gun && { ...S.gun, d: Math.max(S.gun.d, 1.1 / px), d_end: Math.max(S.gun.d_end, 1.1 / px) };
  const W0 = G.g?.wheels ?? G.wheels ?? [], cx = W0.length ? W0.reduce((a: number, w: any) => a + w.x, 0) / W0.length : 0, ch = W0.length ? W0[0].h : 40;
  const hullT = rig ? `rotate(${F(-(rig.pitch ?? 0))},${F(cx)},${F(-ch)}) translate(0,${F(-(rig.lift ?? 0))})` : undefined, rc = rig?.recoil ?? 0;
  return (
    <g>
      <g transform={hullT}>
      {gun && <g transform={rc ? `translate(${F(-rc)},0)` : undefined}>
        <rect x={gun.x0} y={F(-gun.h - gun.d / 2)} width={F(gun.x1 - gun.x0)} height={F(gun.d)} fill={C.fill} />
        {gun.brake_len > 5 && <rect x={F(gun.x1 - gun.brake_len)} y={F(-gun.h - Math.max(gun.d, gun.d_end) / 2)} width={F(gun.brake_len)} height={F(Math.max(gun.d, gun.d_end))} fill={C.fill} />}
      </g>}
      <path d={body} fill={C.fill} />
      {rig?.flash && gun && <g transform={`translate(${F(gun.x1)},${F(-gun.h)})`}><circle r={F(gun.d * 2.6)} fill="#ffcf73" opacity={0.45} /><path d={`M0,${F(-gun.d * 1.6)} L${F(gun.d * 6)},0 L0,${F(gun.d * 1.6)} Z`} fill="#fff0c0" /></g>}
      </g>
      {G.kind !== "wheels" && <RunningGearView g={G.g} st={G.st} tone={GT} px={px} lod="B" roll={rig?.roll} />}
      {G.front_wheel && <Tyre w={G.front_wheel} t={GT} sw={sw} />}
      {G.kind === "wheels" && G.wheels.map((w: any, i: number) => <Tyre key={i} w={w} t={GT} sw={sw} />)}
    </g>
  );
};

