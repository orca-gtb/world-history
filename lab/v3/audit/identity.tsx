// lab/v3 audit — uji identitas T-34 vs Sherman: tiap model dirender SENDIRI pada skala sama (2 px/cm), latar transparan,
// tanah di y=GROUND. Komposisi lembar + IoU dikerjakan identity.py. v2 hanya DI-IMPOR (tidak diubah).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { Vehicle } from "../../../src/ww2/v2/Vehicles2";
import { type Spec } from "../vehicles/core/spec";
import { solveSide, poseSide } from "../vehicles/core/solve-side";
import { SideVehicle } from "../vehicles/core/render-side";
import { GlyphSide, type GlyphStyle } from "../vehicles/core/glyph";
import { t34Input } from "../vehicles/packs/ww2/t34_obr42";

const out = (process.argv[2] || "lab/v3/out") + "/identity";
const scratch = process.argv[3]; // opsional: folder scratch untuk overlay foto (TIDAK di-commit)
mkdirSync(out + "/models", { recursive: true });
const PX = 2, W = 1600, H = 700, GROUND = 620, CX = 760;
const P = "lab/v3/vehicles/packs/ww2/";
const spec: Spec = JSON.parse(readFileSync(P + "t34_obr42.spec.json", "utf8"));
const rev1: Spec = JSON.parse(readFileSync(P + "t34_obr42.rev1.spec.json", "utf8"));
const GS: GlyphStyle = JSON.parse(readFileSync(P + "t34_obr42.glyph-style.json", "utf8")).style;
const q3 = JSON.parse(readFileSync(P + "refs/q3_outline_trace.json", "utf8"));
const svg = (w: number, h: number, body: React.ReactNode) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` + renderToStaticMarkup(<g>{body}</g>) + "</svg>";

// --- siluet referensi Q3T: garis luar atas (telusuran) + amplop track dari hub Q3 + jari-jari spec + laras ---
const HUB = spec.values.track_thickness.value as number + (spec.values.road_wheel_r.value as number); // tinggi hub di atas tanah (49,5)
const v = (k: string) => spec.values[k].value as number;
const hb = q3.hubs_cm, T = v("track_thickness");
const arc = (c: number[], r: number, a0: number, a1: number, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
const lower = [
  ...arc(hb.I, v("idler_r") + T, 0, -Math.PI / 2),
  [hb.R5[0], -HUB], [hb.R1[0], -HUB],
  ...arc(hb.S, v("sprocket_r") + T, -Math.PI / 2, -Math.PI),
];
const upper = (q3.outline_order as string[]).map((n) => q3.cm[n] as number[]);
const refPoly = [...upper, ...lower].map(([x, h]) => [x, h + HUB]);
const bc = q3.barrel_cm, bd = bc.d / 2;
const refBarrel = [[bc.root_axis[0], bc.root_axis[1] + bd], [bc.muzzle_axis[0], bc.muzzle_axis[1] + bd], [bc.muzzle_axis[0], bc.muzzle_axis[1] - bd], [bc.root_axis[0], bc.root_axis[1] - bd]].map(([x, h]) => [x, h + HUB]);
const path = (pts: number[][]) => "M" + pts.map(([x, h]) => `${(CX + x * PX).toFixed(1)},${(GROUND - h * PX).toFixed(1)}`).join("L") + "Z";
const Ref = ({ fill = "#3a3a3a" }) => <g><path d={path(refPoly)} fill={fill} /><path d={path(refBarrel)} fill={fill} /></g>;

const g3 = solveSide(t34Input(spec, "2hatch")), g1 = solveSide(t34Input(rev1, "2hatch"));
const models: Record<string, React.ReactNode> = {
  ref_q3: <Ref />,
  sherman_v2: <Vehicle kind="sherman" t={0} x={CX} y={GROUND} px={PX} rim={false} shadow={false} />,
  t34_v2: <Vehicle kind="t34" t={0} x={CX} y={GROUND} px={PX} rim={false} shadow={false} />,
  v3a_rev1: <SideVehicle g={g1} pose={poseSide(g1, 0)} x={CX} y={GROUND} px={PX} />,
  v3a_rev3: <SideVehicle g={g3} pose={poseSide(g3, 0)} x={CX} y={GROUND} px={PX} />,
};
for (const [n, node] of Object.entries(models)) writeFileSync(`${out}/models/${n}.svg`, svg(W, H, node));
// glif v3d dirender NATIF di tiap ukuran (gaya glif bergantung ukuran piksel), bukan diperkecil dari model penuh
for (const s of [900, 240, 48]) writeFileSync(`${out}/models/glyph_v3d_${s}.svg`, svg(s + 40, s + 40, <GlyphSide g={g3} sizePx={s} style={GS} cx={(s + 40) / 2} cy={(s + 40) / 2} />));

// overlay foto (scratch saja): foto Q3 dipetakan ke bingkai cm yang sama, garis telusuran + rev3 di atasnya
if (scratch && existsSync(scratch + "/q3.jpg")) {
  const m = q3.mapping.svg, s = PX * m.k;
  const tr = `translate(${CX + PX * (-265 - m.S_rot_x * m.k)},${GROUND - HUB * PX}) scale(${s}) rotate(${-m.theta_deg}) translate(${-m.mx},${-m.my})`;
  writeFileSync(scratch + "/q3_overlay.svg", svg(W, H, <g>
    <rect width={W} height={H} fill="#fff" />
    <image href={"file://" + scratch + "/q3.jpg"} width={1280} height={853} transform={tr} opacity={0.85} />
    <path d={path(refPoly)} fill="none" stroke="#e0218a" strokeWidth={2} /><path d={path(refBarrel)} fill="none" stroke="#e0218a" strokeWidth={2} />
    <g opacity={0.45}><SideVehicle g={g3} pose={poseSide(g3, 0)} x={CX} y={GROUND} px={PX} links={false} /></g>
    <line x1={0} x2={W} y1={GROUND} y2={GROUND} stroke="#1f6fb2" />
  </g>));
}
writeFileSync(`${out}/models/_frame.json`, JSON.stringify({ px_per_cm: PX, ground_y: GROUND, origin_x: CX, hub_h_cm: HUB }));
console.log("identity models ok");
