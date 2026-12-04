// lab/v3 core — solver profil samping kendaraan berantai (generik). Input angka sudah diresolusi oleh adapter pack.
import { belt, beltAt, beltPoly, clipAbove, rad, type Belt, type Circle, type Pt } from "./geom";

export type RoofPart = { kind: "hatch" | "cupola"; x: number; d: number; h: number; topInset?: number; rounded?: boolean };
export type TrackedSideInput = {
  hullLength: number; groundClearance: number;
  roofH: number; fenderH: number; noseH: number; tailH: number;
  glacisUpperDeg: number; glacisLowerDeg: number; rearUpperDeg: number; rearLowerDeg: number; // dari horizontal
  roadWheels: { x: number; r: number }[];
  drive: { x: number; r: number; hubH: number; end: "rear" | "front" };
  idler: { x: number; r: number; hubH: number; end: "rear" | "front" };
  trackT: number; trackLinks: number;
  turret: { baseH: number; roofH: number; topH: number; baseX0: number; baseX1: number; topX0: number; topX1: number; ringD: number };
  roof: RoofPart[];
  mantlet: { x0: number; x1: number; axisH: number; halfH: number; dome?: { x: number; h: number; rx: number; rh: number }; cradle?: Pt[] };
  barrel: { muzzleX: number; length: number; d: number; axisH: number; elevDeg: number };
};

export type SideGeo = {
  input: TrackedSideInput;
  hull: Pt[]; hullUpper: Pt[]; turret: Pt[]; collar: Pt[]; roofParts: Pt[][]; mantlet: Pt[]; mantletDome: Pt[]; barrel: Pt[]; trunnion: Pt; muzzle: Pt;
  wheels: Circle[]; drive: Circle; idler: Circle;
  beltOuter: Belt; beltInner: Belt; beltMid: Belt; outerPoly: Pt[]; innerPoly: Pt[]; linkPitch: number;
  marks: Record<string, number>;
};

export function solveSide(I: TrackedSideInput): SideGeo {
  const L2 = I.hullLength / 2, t = (d: number) => Math.tan(rad(d));
  const xRoofRear = -L2 + (I.roofH - I.tailH) / t(I.rearUpperDeg);
  const xGlacis = L2 - (I.roofH - I.noseH) / t(I.glacisUpperDeg);
  const xBellyFront = L2 - (I.noseH - I.groundClearance) / t(I.glacisLowerDeg);
  const xBellyRear = -L2 + (I.tailH - I.groundClearance) / t(I.rearLowerDeg);
  const hull: Pt[] = [[-L2, I.tailH], [xRoofRear, I.roofH], [xGlacis, I.roofH], [L2, I.noseH], [xBellyFront, I.groundClearance], [xBellyRear, I.groundClearance]];
  const hullUpper = clipAbove(hull, I.fenderH);

  const T = I.turret;
  const turret: Pt[] = [[T.baseX0, T.baseH], [T.topX0, T.topH], [T.topX1, T.topH], [T.baseX1, T.baseH]];
  // zona antara atap hull dan tepi bawah turret (bila ada): ditutup agar siluet tidak berlubang; bentuk asli ditandai gap oleh pack
  const collar: Pt[] = T.baseH > T.roofH ? [[T.baseX0 + 4, T.roofH], [T.baseX0 + 4, T.baseH], [T.baseX1 - 4, T.baseH], [T.baseX1 - 4, T.roofH]] : [];
  // muka turret pada tinggi sumbu laras (mantel menempel ke sini)
  const faceX = (h: number) => T.baseX1 + (T.topX1 - T.baseX1) * ((h - T.baseH) / (T.topH - T.baseH));
  const roofParts = I.roof.map((p) => {
    const x0 = p.x - p.d / 2, x1 = p.x + p.d / 2, ins = p.topInset ?? p.d * (p.kind === "cupola" ? 0.024 : 0.075);
    if (p.rounded) { // bahu membulat (tutup palka bundar, terbaca di foto P1/Q3); jari-jari = min(tinggi, d/4), sisi luar miring = ins
      const r = Math.min(p.h, p.d * 0.25), b = T.topH + p.h - r, cl = x0 + ins + r, cr = x1 - ins - r;
      const sh = (cx: number, a0: number, a1: number): Pt[] => Array.from({ length: 7 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 6; return [cx + r * Math.cos(a), b + r * Math.sin(a)] as Pt; });
      return [[x0, T.topH] as Pt, ...sh(cl, Math.PI, Math.PI / 2), ...sh(cr, Math.PI / 2, 0), [x1, T.topH] as Pt];
    }
    return [[x0, T.topH], [x0 + ins, T.topH + p.h], [x1 - ins, T.topH + p.h], [x1, T.topH]] as Pt[];
  });
  const M = I.mantlet, mx0 = Math.min(M.x0, faceX(M.axisH) - 3);
  // mantel: kotak dudukan dari spec (bila ada) atau baji generik (rev1); kubah cor sebagai elips (rx, rh beda karena kalibrasi tinggi)
  const mantlet: Pt[] = M.cradle && M.cradle.length > 2 ? M.cradle
    : [[mx0, M.axisH - M.halfH], [mx0, M.axisH + M.halfH], [M.x1, M.axisH + M.halfH * 0.8], [M.x1, M.axisH - M.halfH * 0.8]];
  const D = M.dome, mantletDome: Pt[] = D ? Array.from({ length: 48 }, (_, i) => [D.x + D.rx * Math.cos((i / 48) * 2 * Math.PI), D.h + D.rh * Math.sin((i / 48) * 2 * Math.PI)] as Pt) : [];
  // laras: ujung (muzzle) tetap di muzzleX; pangkal = muzzle − panjang (bisa di dalam turret); elevasi di trunnion = muka mantel
  const B = I.barrel, e = rad(B.elevDeg), trunnion: Pt = [D ? D.x : M.x1, B.axisH]; // rev2: laras keluar dari kubah (trunnion = pusat kubah), digambar di bawah kotak dudukan
  const vis = B.muzzleX - trunnion[0], muzzle: Pt = [trunnion[0] + vis * Math.cos(e), trunnion[1] + vis * Math.sin(e)];
  const nx = -Math.sin(e) * B.d / 2, nh = Math.cos(e) * B.d / 2;
  const barrel: Pt[] = [[trunnion[0] + nx, trunnion[1] + nh], [muzzle[0] + nx, muzzle[1] + nh], [muzzle[0] - nx, muzzle[1] - nh], [trunnion[0] - nx, trunnion[1] - nh]];

  // running gear: roda jalan duduk di atas run bawah track (hub = tebal track + r)
  const wheels: Circle[] = I.roadWheels.map((w, i) => ({ x: w.x, h: I.trackT + w.r, r: w.r, id: "R" + (i + 1) }));
  const drive: Circle = { x: I.drive.x, h: I.drive.hubH, r: I.drive.r, id: "drive" }, idler: Circle = { x: I.idler.x, h: I.idler.hubH, r: I.idler.r, id: "idler" };
  const rearC = I.drive.end === "rear" ? drive : idler, frontC = I.drive.end === "rear" ? idler : drive;
  const ordered = [...wheels].sort((a, b) => a.x - b.x);
  // urutan lilitan searah jarum jam: run atas ke depan, run bawah ke belakang
  const loop: Circle[] = [rearC, ...ordered, frontC, ...[...ordered].reverse()];
  const beltOuter = belt(loop, I.trackT), beltInner = belt(loop, 0), beltMid = belt(loop, I.trackT / 2);
  return {
    input: I, hull, hullUpper, turret, collar, roofParts, mantlet, mantletDome, barrel, trunnion, muzzle, wheels, drive, idler,
    beltOuter, beltInner, beltMid, outerPoly: beltPoly(beltOuter), innerPoly: beltPoly(beltInner), linkPitch: beltMid.length / I.trackLinks,
    marks: { xRoofRear, xGlacis, xBellyFront, xBellyRear },
  };
}

/** Pose per jarak tempuh s (cm). Tanah datar di A: tidak ada bump/pitch (ditunda ke varian B). */
export type SidePose = { s: number; wheelDeg: number[]; driveDeg: number; idlerDeg: number; links: { p: Pt; ang: number }[] };
export function poseSide(g: SideGeo, s: number): SidePose {
  const d = (r: number) => ((s / r) * 180) / Math.PI; // tanpa slip: permukaan dalam track bergerak = s relatif hull
  const links: { p: Pt; ang: number }[] = [];
  for (let k = 0; k < g.input.trackLinks; k++) links.push(beltAt(g.beltMid, k * g.linkPitch + s));
  return { s, wheelDeg: g.wheels.map((w) => d(w.r)), driveDeg: d(g.drive.r), idlerDeg: d(g.idler.r), links };
}
