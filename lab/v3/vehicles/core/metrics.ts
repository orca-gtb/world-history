// lab/v3 core — metrik geometri & gerak (generik). Semua dalam cm.
import { beltAt, polyArea, type Pt } from "./geom";
import { poseSide, type SideGeo } from "./solve-side";

const r2 = (n: number) => Math.round(n * 100) / 100;
const angFromH = (a: Pt, b: Pt) => Math.abs((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);

export function sideMetrics(g: SideGeo) {
  const I = g.input, ys = (p: Pt[]) => p.map((q) => q[1]), xs = (p: Pt[]) => p.map((q) => q[0]);
  const all = [...g.outerPoly, ...g.hull, ...g.turret, ...g.roofParts.flat(), ...g.barrel];
  const rearX = Math.min(...xs(all)), frontX = Math.max(...xs(all));
  const roadSorted = [...g.wheels].sort((a, b) => a.x - b.x);
  const tyreGaps = roadSorted.slice(1).map((w, i) => r2(w.x - roadSorted[i].x - w.r - roadSorted[i].r));
  // kontak: dasar luar track vs tanah, roda vs permukaan dalam track di bawahnya
  const outerMinH = Math.min(...ys(g.outerPoly));
  const innerAt = (x: number) => { const near = g.innerPoly.filter((p) => Math.abs(p[0] - x) < 1.5 && p[1] < I.trackT + 5); return near.length ? Math.min(...ys(near)) : NaN; };
  const wheelToTrack = g.wheels.map((w) => r2(w.h - w.r - innerAt(w.x)));
  // run atas (tanpa roller balik): celah permukaan dalam track di atas tiap roda. Negatif = tembus roda.
  const innerTopAt = (x: number) => { // interpolasi di tepi poligon (segmen lurus hanya menyimpan titik ujung)
    let best = NaN; const P = g.innerPoly;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length];
      if (Math.min(a[1], b[1]) <= I.trackT + 20 || (x - a[0]) * (x - b[0]) > 0 || a[0] === b[0]) continue;
      const h = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); if (!(h >= best)) best = h; }
    return best; };
  const topGap = g.wheels.map((w) => r2(innerTopAt(w.x) - (w.h + w.r)));
  const arcs = g.beltMid.segs.filter((s) => s.kind === "arc").length;
  return {
    hull_length: r2(I.hullLength), overall_length: r2(frontX - rearX), gun_overhang_from_nose: r2(g.muzzle[0] - I.hullLength / 2),
    height_total: r2(Math.max(...ys(all))), height_turret_roof: r2(I.turret.topH), hull_roof: r2(I.roofH), nose: r2(I.noseH), tail: r2(I.tailH),
    glacis_upper_from_h: r2(angFromH(g.hull[2], g.hull[3])), glacis_lower_from_h: r2(angFromH(g.hull[3], g.hull[4])),
    rear_upper_from_h: r2(angFromH(g.hull[0], g.hull[1])), rear_lower_from_h: r2(angFromH(g.hull[5], g.hull[0])),
    glacis_plate_len: r2(Math.hypot(g.hull[3][0] - g.hull[2][0], g.hull[3][1] - g.hull[2][1])),
    hub_x: { drive: r2(g.drive.x), R: g.wheels.map((w) => r2(w.x)), idler: r2(g.idler.x) },
    drive_end: I.drive.end, idler_end: I.idler.end, road_wheels: g.wheels.length,
    tyre_clearance_cm: tyreGaps, min_tyre_clearance_cm: Math.min(...tyreGaps),
    track_outer_bottom_h: r2(outerMinH), wheel_to_track_inner_cm: wheelToTrack,
    top_run_gap_over_wheel_cm: topGap, belt_contact_circles: arcs,
    belt_mid_length_cm: r2(g.beltMid.length), link_pitch_cm_derived: r2(g.linkPitch), links: I.trackLinks,
    turret_base_vs_ring: r2(I.turret.baseX1 - I.turret.baseX0 - I.turret.ringD),
    breech_x: r2(g.muzzle[0] - I.barrel.length), turret_centre_x: r2((I.turret.baseX0 + I.turret.baseX1) / 2),
    silhouette_area_cm2: Math.round(polyArea(g.hull) + polyArea(g.turret)),
  };
}

/** Uji gerak di tanah datar: link run bawah harus diam di koordinat dunia; roda tanpa slip; kontak tetap. */
export function motionMetrics(g: SideGeo, dists: number[]) {
  let groundSlipMax = 0, bottomPenMax = -Infinity, floatMax = -Infinity; const checked: number[] = [];
  const p0 = poseSide(g, 0);
  // link yang sedang di run bawah pada s=0
  const bottomIdx = p0.links.map((l, i) => (l.p[1] < g.input.trackT * 0.75 ? i : -1)).filter((i) => i >= 0);
  for (const s of dists) {
    const P = poseSide(g, s);
    for (const i of bottomIdx) {
      const l0 = p0.links[i], l = P.links[i];
      // masih di run bawah? (tidak sedang naik ke sproket/idler)
      if (l.p[1] < g.input.trackT * 0.75 && l0.p[1] < g.input.trackT * 0.75) {
        const worldShift = (s + l.p[0]) - (0 + l0.p[0]);
        groundSlipMax = Math.max(groundSlipMax, Math.abs(worldShift)); checked.push(i);
      }
    }
    const minOuter = Math.min(...P.links.map((l) => l.p[1] - g.input.trackT / 2));
    bottomPenMax = Math.max(bottomPenMax, -minOuter); floatMax = Math.max(floatMax, minOuter);
  }
  // slip roda: kecepatan permukaan roda (omega*r) vs kecepatan track (ds) — diukur numerik dari pose
  const ds = 1, a = poseSide(g, 100), b = poseSide(g, 100 + ds);
  const surf = (d0: number, d1: number, r: number) => ((d1 - d0) * Math.PI / 180) * r;
  const slip = (v: number) => r2(Math.abs(1 - v / ds) * 100);
  const beltSpeed = (() => { const u0 = beltAt(g.beltMid, 0).p, u1 = beltAt(g.beltMid, ds).p; return Math.hypot(u1[0] - u0[0], u1[1] - u0[1]); })();
  return {
    distances_cm: [dists[0], dists[dists.length - 1]], samples: dists.length,
    bottom_run_link_world_drift_max_cm: r2(groundSlipMax), bottom_run_links_tracked: new Set(checked).size,
    link_bottom_below_ground_max_cm: r2(Math.max(0, bottomPenMax)), lowest_link_above_ground_max_cm: r2(Math.max(0, floatMax)),
    road_wheel_slip_pct: g.wheels.map((w, i) => slip(surf(a.wheelDeg[i], b.wheelDeg[i], w.r))),
    drive_slip_pct: slip(surf(a.driveDeg, b.driveDeg, g.drive.r)), idler_slip_pct: slip(surf(a.idlerDeg, b.idlerDeg, g.idler.r)),
    belt_speed_per_cm: r2(beltSpeed),
    bump: "mati (tanah datar). Bump/pitch dari tanah = varian B.",
  };
}
