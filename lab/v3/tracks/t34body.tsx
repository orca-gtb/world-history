// lab/v3 tracks — SideBody T-34 a.3 dengan slot running gear. Tanpa `gear` keluaran identik dengan vehicles/core/render-side.tsx
// (diverifikasi string SVG di audit). Hull, turret, mantel, laras tidak disentuh; hanya pita track + link + cakram roda diganti.
import React from "react";
import type { SideGeo, SidePose } from "../vehicles/core/solve-side";
import { SideBody, DEFAULT_TONE, type Tone } from "../vehicles/core/render-side";

/** Membelah markup SideBody asli di batas lapisan: hull bawah | running gear (pita track, link, sproket, idler, roda) | sisa bodi.
 *  hull + gear + rest == markup asli (dicek di audit), jadi bodi T-34 a.3 tidak mungkin berubah. */
export function splitSideBody(markup: string): { hull: string; gear: string; rest: string } {
  // SideBody: <g><path hull/><path track evenodd/>[links rect...]<g drive/><g idler/><g wheel/>x5 <path hullUpper/>...</g>
  const open = markup.indexOf(">") + 1, close = markup.lastIndexOf("</g>");
  const inner = markup.slice(open, close);
  const iTrack = inner.indexOf('fill-rule="evenodd"'), hullEnd = inner.lastIndexOf("<path", iTrack);
  const gearEnd = inner.indexOf("<path", inner.indexOf("<path", hullEnd) + 5); // path berikutnya setelah pita track = hullUpper
  return { hull: inner.slice(0, hullEnd), gear: inner.slice(hullEnd, gearEnd), rest: inner.slice(gearEnd) };
}

export const T34BodyLab: React.FC<{ g: SideGeo; pose: SidePose; tone?: Tone; gearSvg?: string; renderStatic: (n: React.ReactElement) => string }> = ({ g, pose, tone = DEFAULT_TONE, gearSvg, renderStatic }) => {
  const m = renderStatic(<SideBody g={g} pose={pose} tone={tone} />), sp = splitSideBody(m);
  return <g dangerouslySetInnerHTML={{ __html: sp.hull + (gearSvg ?? sp.gear) + sp.rest }} />;
};
