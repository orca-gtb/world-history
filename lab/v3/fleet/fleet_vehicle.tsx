// lab/v3 fleet — komponen siluet kendaraan terukur (dipakai render_fleet.tsx dan adegan lab v4). Tanpa efek samping saat di-import.
import React from "react";
import { VEH_TINT, type VTone } from "../../../src/ww2/v2/Vehicles2";
import { mixHex } from "../../../src/ww2/v2/math";
import { RunningGearView, type GearTone } from "../tracks/render-track";
import { PAINT, Mark, Camo, Shade, gearOf, type FSide } from "../../v4/scenes/faction";

export const SIDE: Record<string, "de" | "su" | "uk"> = { stuh42: "de", stug3g: "de", stug4: "de", jagdpz4: "de", nashorn: "de", grille: "de", panther: "de", tiger2: "de", rso: "de", sdkfz250: "de", sdkfz251: "de", puma: "de",
  kv1s: "su", kv85: "su", t34_85: "su", su152: "su", isu152: "su", is2: "su", valentine: "uk" };
const BASE = { de: VEH_TINT.panzer4, su: VEH_TINT.t34, uk: VEH_TINT.sherman };
const F = (n: number) => Math.round(n * 100) / 100;
// 7 Des 2026: cat faksi + lambang (keputusan Nanda 5 Des). Dulu VEH_TINT hampir hitam = siluet, bukan cat → salah (LESSONS L10).
const tone = (side: FSide) => { const P = PAINT[side]; const C: VTone = { fill: P.fill, hi: P.hi, gear: mixHex(P.fill, "#2b2823", 0.4) };
  const GT: GearTone = gearOf(P) as GearTone; return { C, GT, P }; };
/** posisi lambang dari bentuk badan (cm, y ke atas): Soviet di sisi turret/kasemat (pita atas), Jerman di sisi lambung tengah */
const markPos = (body: number[][], side: FSide) => {
  const xs = body.map((p) => p[0]), ys = body.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), top = Math.max(...ys);
  if (side === "de") return { cx: x0 + (x1 - x0) * 0.42, cy: top * 0.5, r: Math.min(24, top * 0.12) };
  const up = body.filter((p) => p[1] > top * 0.78), ux = up.length ? up.reduce((a, p) => a + p[0], 0) / up.length : (x0 + x1) / 2;
  return { cx: ux - 20, cy: top * 0.84, r: Math.min(26, top * 0.1) };
};
void VEH_TINT;

const Tyre: React.FC<{ w: { x: number; h: number; r: number }; t: GearTone; sw: number }> = ({ w, t, sw }) => (
  <g transform={`translate(${F(w.x)},${F(-w.h)})`}><circle r={w.r} fill={t.tyre} stroke={t.dark} strokeWidth={F(sw)} /><circle r={F(w.r * 0.62)} fill={t.face} /><circle r={F(w.r * 0.24)} fill={t.hub} /></g>);

// rig (opsional, 7 Des 2026, aturan fisika Dio): roll = cm tempuh (roda + track), pitch = derajat hull (+ = hidung naik) di atas
// suspensi (running gear TIDAK ikut miring), recoil = cm laras mundur ke mantlet, flash = kilat moncong 1–2 frame. Tanpa rig = render lama.
export type FleetRig = { roll?: number; pitch?: number; recoil?: number; flash?: boolean; lift?: number; elev?: number; dirt?: number };
// 8 Des 2026 (VB v2): spec boleh membawa side/mark/detail/zimmerit/gun.collar (specs_vb, status lab-spec). Spec lama tidak terpengaruh.
const Star: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => {
  const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.382 : r; return `${F(cx + q * Math.cos(a))},${F(cy + q * Math.sin(a))}`; });
  return <path d={"M" + p.join(" L") + " Z"} fill="#e9e6da" opacity={0.92} />;
};
export const FleetVehicle: React.FC<{ S: any; px: number; rig?: FleetRig }> = ({ S, px, rig }) => {
  const side = (SIDE[S.veh] ?? S.side) as FSide, { C, GT, P } = tone(side); const sw = Math.max(1, 0.7 / px), G = S.gear;
  const body = "M" + S.body.map((p: number[]) => `${p[0]},${-p[1]}`).join(" L") + " Z";
  // LOD laras: tebal minimal 1,1 px di layar supaya laras panjang tidak hilang di 32/48 px (dicatat di review)
  const gun = S.gun && { ...S.gun, d: Math.max(S.gun.d, 1.1 / px), d_end: Math.max(S.gun.d_end, 1.1 / px) };
  const W0 = G.g?.wheels ?? G.wheels ?? [], cx = W0.length ? W0.reduce((a: number, w: any) => a + w.x, 0) / W0.length : 0, ch = W0.length ? W0[0].h : 40;
  const hullT = rig ? `rotate(${F(-(rig.pitch ?? 0))},${F(cx)},${F(-ch)}) translate(0,${F(-(rig.lift ?? 0))})` : undefined, rc = rig?.recoil ?? 0;
  return (
    <g>
      <g transform={hullT}>
      {gun && <g transform={(rig?.elev ? `rotate(${F(-rig.elev)},${F(gun.x0)},${F(-gun.h)}) ` : "") + (rc ? `translate(${F(-rc)},0)` : "")}>
        <rect x={gun.x0} y={F(-gun.h - gun.d / 2)} width={F(gun.x1 - gun.x0)} height={F(gun.d)} fill={C.fill} />
        {gun.collar && <rect x={gun.collar.x0} y={F(-gun.h - gun.collar.d / 2)} width={F(gun.collar.x1 - gun.collar.x0)} height={F(gun.collar.d)} fill={C.fill} />}
        {gun.collar && <rect x={gun.x0} y={F(-gun.h + gun.d * 0.12)} width={F(gun.x1 - gun.x0)} height={F(gun.d * 0.38)} fill={P.dark} opacity={0.45} />}
        {gun.brake_len > 5 && <rect x={F(gun.x1 - gun.brake_len)} y={F(-gun.h - Math.max(gun.d, gun.d_end) / 2)} width={F(gun.brake_len)} height={F(Math.max(gun.d, gun.d_end))} fill={C.fill} />}
      </g>}
      <path d={body} fill={C.fill} />
      {(() => { const xs = S.body.map((p: number[]) => p[0]), ys = S.body.map((p: number[]) => -p[1]), b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, id = "fv_" + S.veh;
        const m = markPos(S.body, side);
        const dpath = (q: number[][]) => "M" + q.map((p) => `${F(p[0])},${F(-p[1])}`).join(" L");
        return <g>{side === "de" && <Camo id={id + "_c"} d={body} {...b} seed={S.veh.length} />}
          {S.zimmerit && <g><clipPath id={id + "_zc"}><path d={body} /></clipPath><pattern id={id + "_z"} width={23} height={31} patternUnits="userSpaceOnUse"><path d="M2,0 L2.6,19 M7,6 L6.4,27 M12,2 L12.8,23 M17.5,9 L17,31 M21,0 L21.5,14" stroke="#000" strokeWidth={1.6} opacity={0.16} /></pattern>
            <rect x={b.x0} y={b.y0} width={F(b.x1 - b.x0)} height={F(b.y1 - b.y0)} fill={`url(#${id}_z)`} clipPath={`url(#${id}_zc)`} /></g>}
          <Shade id={id + "_s"} d={body} {...b} p={P} />
          {(rig?.dirt ?? 0) > 0 && (() => { const dd = rig!.dirt!, hh = b.y1 - b.y0, sp = Array.from({ length: 26 }, (_, i) => { const u = Math.abs(Math.sin(i * 91.7 + S.veh.length)), v = Math.abs(Math.sin(i * 37.3 + 1.7)); return [b.x0 + u * (b.x1 - b.x0), b.y1 - v * v * hh * 0.5, 1.5 + 3 * Math.abs(Math.sin(i * 13.1))]; });
            return <g clipPath={`url(#${id}_dc)`}><clipPath id={id + "_dc"}><path d={body} /></clipPath>
              <linearGradient id={id + "_dg"} x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor="#5b4a35" stopOpacity={0} /><stop offset="1" stopColor="#5b4a35" stopOpacity={F(0.6 * dd)} /></linearGradient>
              <rect x={b.x0} y={b.y0} width={F(b.x1 - b.x0)} height={F(hh)} fill={`url(#${id}_dg)`} />
              {sp.map(([cx, cy, r], i) => <circle key={i} cx={F(cx)} cy={F(cy)} r={F(r)} fill="#4a3b2a" opacity={F(0.35 * dd)} />)}
              <path d={body} fill="none" stroke={P.hi} strokeWidth={F(Math.max(1.2, 0.5 / px))} opacity={0.18} /></g>; })()}
          {(S.detail ?? []).map((d: any, i: number) => d.k === "fill" ? <path key={i} d={dpath(d.pts) + " Z"} fill={d.c === "hi" ? P.hi : P.dark} opacity={d.o ?? 0.85} />
            : <path key={i} d={dpath(d.pts)} stroke={d.c === "hi" ? P.hi : P.dark} strokeWidth={F(Math.max(d.w ?? 1.5, 0.6 / px))} opacity={d.o ?? 0.8} fill="none" strokeLinecap="round" />)}
          {S.mark === "allied_star" ? (() => { const q = markPos(S.body, "de"); return <Star cx={q.cx} cy={-q.cy} r={q.r * 1.1} />; })() : S.mark === "none" ? null : <Mark side={side} cx={m.cx} cy={-m.cy} r={m.r} />}</g>; })()}
      {rig?.flash && gun && <g transform={`translate(${F(gun.x1)},${F(-gun.h)})`}><circle r={F(gun.d * 2.6)} fill="#ffcf73" opacity={0.45} /><path d={`M0,${F(-gun.d * 1.6)} L${F(gun.d * 6)},0 L0,${F(gun.d * 1.6)} Z`} fill="#fff0c0" /></g>}
      </g>
      {G.kind !== "wheels" && <RunningGearView g={G.g} st={G.st} tone={GT} px={px} lod="B" roll={rig?.roll} />}
      {G.front_wheel && <Tyre w={G.front_wheel} t={GT} sw={sw} />}
      {G.kind === "wheels" && G.wheels.map((w: any, i: number) => <Tyre key={i} w={w} t={GT} sw={sw} />)}
    </g>
  );
};

