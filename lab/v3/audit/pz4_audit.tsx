// lab/v3 STAGING REVIEW — audit read-only Panzer IV v2. Merender ulang sumber siluet kuis v2 (kode identik dgn quiz_v2_render.tsx)
// + render warna, ke lab/v3/out/pz4_audit. Vehicles2 hanya DI-IMPOR; tidak ada aset yang diubah.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { Vehicle } from "../../../src/ww2/v2/Vehicles2";
import { type Spec } from "../vehicles/core/spec";
import { solveSide } from "../vehicles/core/solve-side";
import { GlyphSide, type GlyphStyle } from "../vehicles/core/glyph";
import { t34Input } from "../vehicles/packs/ww2/t34_obr42";
const O = "lab/v3/out/pz4_audit"; mkdirSync(O, { recursive: true });
const P = "lab/v3/vehicles/packs/ww2/";
const spec: Spec = JSON.parse(readFileSync(P + "t34_obr42.spec.json", "utf8"));
const GS: GlyphStyle = JSON.parse(readFileSync(P + "t34_obr42.glyph-style.json", "utf8")).style;
const g = solveSide(t34Input(spec, "2hatch"));
const svg = (w: number, h: number, b: React.ReactNode) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` + renderToStaticMarkup(<g>{b}</g>) + "</svg>";
writeFileSync(`${O}/src_t34.svg`, svg(1400, 700, <GlyphSide g={g} sizePx={1200} style={GS} cx={700} cy={350} />));
writeFileSync(`${O}/src_sherman.svg`, svg(1400, 700, <Vehicle kind="sherman" t={0} x={700} y={600} px={1.6} rim={false} shadow={false} />));
writeFileSync(`${O}/src_panzer4.svg`, svg(1400, 700, <Vehicle kind="panzer4" t={0} x={700} y={600} px={1.6} rim={false} shadow={false} />));
writeFileSync(`${O}/color_panzer4.svg`, svg(1400, 700, <g><rect width={1400} height={700} fill="#efe6d2" /><Vehicle kind="panzer4" t={0} x={700} y={600} px={1.6} rim={false} shadow={false} /></g>));
console.log("ok");
