// lab/v3 pack ww2 — adapter: spec T-34 obr. 1942 (JSON ber-provenance) -> input solver generik.
// Pengetahuan WWII hanya di sini dan di JSON. Semua angka dibaca dari spec, tidak ada angka geometri di file ini
// kecuali aturan kalibrasi yang didokumentasikan.
import { num, type Spec } from "../../core/spec";
import type { RoofPart, TrackedSideInput } from "../../core/solve-side";

export type Roof = "2hatch" | "hatch+cupola";
/** heightMode: "calibrated" = proporsi tinggi dari foto P1 diskalakan ke target S (240); "photo-raw" = skala lokal foto apa adanya */
export function t34Input(spec: Spec, roof: Roof, heightMode: "calibrated" | "photo-raw" = "calibrated"): TrackedSideInput {
  const v = (k: string) => num(spec, k);
  const t = v("track_thickness"), rw = v("road_wheel_r"), hub = t + rw;
  const k = heightMode === "calibrated" ? (v("height_target_no_cupola") - hub) / v("photo_vertical_ratio") : 1;
  const H = (key: string) => hub + v(key) * k;
  // jarak antar hub (F) -> posisi x
  const gaps = ["gap_sprocket_r1", "gap_r1_r2", "gap_r2_r3", "gap_r3_r4", "gap_r4_r5"].map(v);
  const xs: number[] = []; let x = v("sprocket_x");
  for (const gp of gaps) { x += gp; xs.push(x); }
  const idlerX = x + v("gap_r5_idler");
  const tc = v("turret_centre_x"), bl = v("turret_base_len"), baseX0 = tc - bl / 2, baseX1 = tc + bl / 2;
  const topH = hub + v("photo_vertical_ratio") * k;
  const roofParts: RoofPart[] = roof === "2hatch"
    ? [{ kind: "hatch", x: v("hatch_centre_x"), d: v("hatch_d"), h: v("hatch_h") }]          // 2 palka kiri-kanan = 1 posisi x di samping
    : [{ kind: "cupola", x: v("hatch_centre_x"), d: v("cupola_d"), h: v("cupola_h") }];       // R8: kubah menggantikan palka komandan
  const muzzleX = v("hull_length") / 2 + v("gun_overhang");
  return {
    hullLength: v("hull_length"), groundClearance: v("ground_clearance"),
    roofH: H("roof_above_hub"), fenderH: H("fender_above_hub"), noseH: H("nose_above_hub"), tailH: H("tail_above_hub"),
    glacisUpperDeg: v("glacis_upper_from_h"), glacisLowerDeg: v("glacis_lower_from_h"), rearUpperDeg: v("rear_upper_from_h"), rearLowerDeg: v("rear_lower_from_h"),
    roadWheels: xs.map((xx) => ({ x: xx, r: rw })),
    drive: { x: v("sprocket_x"), r: v("sprocket_r"), hubH: hub + v("sprocket_raise"), end: "rear" },
    idler: { x: idlerX, r: v("idler_r"), hubH: hub + v("idler_raise"), end: "front" },
    trackT: t, trackLinks: v("track_links"),
    turret: { baseH: H("turret_base_above_hub"), roofH: H("roof_above_hub"), topH, baseX0, baseX1, topX0: baseX0 + v("turret_rear_inset"), topX1: baseX1 - v("turret_front_inset"), ringD: v("turret_ring_d") },
    roof: roofParts,
    mantlet: { x0: baseX1, x1: v("mantlet_front_x"), axisH: H("gun_axis_above_hub"), halfH: v("mantlet_half_h") },
    barrel: { muzzleX, length: v("barrel_length"), d: v("barrel_d"), axisH: H("gun_axis_above_hub"), elevDeg: 0 },
  };
}

/** Pilih konfigurasi atap dari konteks adegan (tanpa default universal). Mengembalikan pilihan + alasan + ketidakpastian. */
export function roofForContext(spec: Spec, contextId: string, choice?: Roof): { roof: Roof | null; allowed: string[]; note: string } {
  const ctx = (spec.contexts as any[]).find((c) => c.id === contextId);
  if (!ctx) throw new Error(`konteks '${contextId}' tidak ada di spec`);
  const pick: Roof | null = choice ?? ctx.roof_suggested ?? null;
  if (pick && ctx.roof_allowed.indexOf(pick) < 0) throw new Error(`atap '${pick}' tidak sah untuk ${contextId} (${ctx.basis})`);
  return { roof: pick, allowed: ctx.roof_allowed, note: [ctx.basis, ctx.factory_uncertainty].filter(Boolean).join(" | ") };
}

import type { SideGeo } from "../../core/solve-side";
import type { TopParams } from "../../core/glyph";
/** Parameter tampak atas: dims dari spec (S/F), lebar turret dari glyph-style (H-style). */
export function t34Top(spec: Spec, geo: SideGeo, glyphStyle: any): TopParams {
  const v = (k: string) => num(spec, k), L = v("hull_length");
  const xs = geo.outerPoly.map((p) => p[0]);
  return {
    length: L, width: v("width"), trackW: v("track_width"), trackX0: Math.min(...xs), trackX1: Math.max(...xs),
    frontX: geo.marks.xGlacis, rearDeckX: -L / 2 + glyphStyle.top.rear_deck_len.value,
    turretX: v("turret_centre_x"), turretLen: v("turret_base_len"), turretW: glyphStyle.top.turret_top_width.value,
    muzzleFromPivot: L / 2 + v("gun_overhang") - v("turret_centre_x"), barrelD: v("barrel_d"),
  };
}
