// lab/v3 kuis v2 — RENDER TILE. Membaca kunci tersegel, menulis tile HANYA ke folder tersegel. Tidak mencetak apa pun selain "ok".
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { Vehicle } from "../../../src/ww2/v2/Vehicles2";
import { type Spec } from "../vehicles/core/spec";
import { solveSide } from "../vehicles/core/solve-side";
import { GlyphSide, GlyphTop, type GlyphStyle } from "../vehicles/core/glyph";
import { t34Input, t34Top } from "../vehicles/packs/ww2/t34_obr42";
const SEALED = "/root/.wh_quiz_v2_sealed", T = SEALED + "/tiles"; mkdirSync(T, { recursive: true });
const P = "lab/v3/vehicles/packs/ww2/";
const spec: Spec = JSON.parse(readFileSync(P + "t34_obr42.spec.json", "utf8"));
const gs = JSON.parse(readFileSync(P + "t34_obr42.glyph-style.json", "utf8")); const GS: GlyphStyle = gs.style;
const g = solveSide(t34Input(spec, "2hatch")), TOP = t34Top(spec, g, gs);   // konfigurasi yang disetujui: atap 2 palka
const key = JSON.parse(readFileSync(SEALED + "/key.json", "utf8"));
const svg = (w: number, h: number, b: React.ReactNode) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` + renderToStaticMarkup(<g>{b}</g>) + "</svg>";
for (const q of key.A) {
  const c = q.size * 2;
  const node = q.view === "side" ? <GlyphSide g={g} sizePx={q.size} flip={q.flip} style={GS} cx={c / 2} cy={c / 2} />
    : <GlyphTop p={TOP} sizePx={q.size} headingDeg={q.heading} turretYawDeg={q.yaw} style={GS} cx={c / 2} cy={c / 2} />;
  writeFileSync(`${T}/A_${q.n}.svg`, svg(c, c, node));
}
// sumber identitas (besar, satu per jenis); monokrom + skala + flip dikerjakan quiz_v2_sheets.py
writeFileSync(`${T}/src_t34.svg`, svg(1400, 700, <GlyphSide g={g} sizePx={1200} style={GS} cx={700} cy={350} />));
writeFileSync(`${T}/src_sherman.svg`, svg(1400, 700, <Vehicle kind="sherman" t={0} x={700} y={600} px={1.6} rim={false} shadow={false} />));
writeFileSync(`${T}/src_panzer4.svg`, svg(1400, 700, <Vehicle kind="panzer4" t={0} x={700} y={600} px={1.6} rim={false} shadow={false} />));
console.log("ok");
