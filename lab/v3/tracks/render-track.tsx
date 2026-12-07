// lab/v3 tracks — renderer running gear (track + roda) di frame cm v2: x maju, y = −h, tanah y = 0.
// Generik: bentuk tiap kendaraan datang dari RunningGear (posisi) + GearStyle (jenis roda/bogie). Tidak ada angka kendaraan di sini
// selain rasio gambar (proporsi cincin/hub) yang ditandai H-style di dokumen.
// LOD: "A" = detail mekanis penuh di semua ukuran; "B" = LOD, celah antar roda ditutup bayangan saat kecil; "C" = LOD, celah tetap terbuka.
import React from "react";
import { solveTrack, type RunningGear, type TrackGeo, type Wheel } from "./track";
import type { Pt } from "../vehicles/core/geom";

export type WheelKind = "pz4" | "sherman" | "t34";
export type Bogie = { kind: "pz4_leaf" | "vvss"; x0: number; x1: number; top: number; roller?: Wheel };
export type GearStyle = { wheel: WheelKind; drive: "teeth" | "rollers"; driveRollers?: number; idlerSpokes: number; idlerKind: "spoked" | "disc"; bogies: Bogie[]; grousers: "plain" | "cleat" | "waffle" };
export type GearTone = { track: string; link: string; tyre: string; face: string; dark: string; hub: string };
export type Lod = "A" | "B" | "C";
const F = (n: number) => Math.round(n * 100) / 100;
const y = (h: number) => F(-h);
const path = (p: Pt[], close = true) => "M" + p.map((q) => `${F(q[0])},${y(q[1])}`).join(" L") + (close ? " Z" : "");

/** Keputusan LOD dari skala (px per cm). Dicatat apa adanya di laporan. */
export function lodRules(g: RunningGear, px: number, mode: Lod) {
  const rMin = Math.min(...g.wheels.map((w) => w.r));
  const xs = g.wheels.map((w) => w.x).sort((a, b) => a - b), gaps = xs.slice(1).map((x, i) => x - xs[i] - 2 * rMin);
  const minGap = Math.min(...gaps);
  if (mode === "A") return { links: true, grousers: true, wheelDetail: true, bogies: true, rollers: true, closeGaps: false, sw: 1.0, minGap };
  return {
    links: g.pitch * px >= 3, grousers: g.pitch * px >= 6, wheelDetail: rMin * px >= 6, bogies: rMin * px >= 4,
    rollers: Math.min(...g.rollers.map((r) => r.r), 99) * px >= 1, closeGaps: mode === "B" && rMin * px < 4,
    sw: Math.max(1.0, 0.7 / px), minGap,                                   // garis pemisah roda min 0,7 px di layar
  };
}

const RoadWheel: React.FC<{ w: Wheel; kind: WheelKind; t: GearTone; detail: boolean; sw: number }> = ({ w, kind, t, detail, sw }) => {
  const r = w.r, face = kind === "t34" ? 0.83 : kind === "sherman" ? 0.84 : 0.86;
  return (
    <g transform={`translate(${F(w.x)},${y(w.h)})`}>
      <circle r={r} fill={t.tyre} stroke={t.dark} strokeWidth={F(sw)} />
      <circle r={F(r * face)} fill={t.face} />
      {detail && kind === "pz4" && <g><circle r={F(r * 0.6)} fill="none" stroke={t.dark} strokeWidth={F(r * 0.05)} opacity={0.7} /><circle r={F(r * 0.27)} fill={t.hub} /><circle r={F(r * 0.12)} fill={t.dark} /></g>}
      {detail && kind === "sherman" && <g><circle r={F(r * 0.56)} fill="none" stroke={t.dark} strokeWidth={F(r * 0.05)} opacity={0.7} /><circle r={F(r * 0.3)} fill={t.hub} /><circle r={F(r * 0.12)} fill={t.dark} /></g>}
      {detail && kind === "t34" && <g><circle r={F(r * 0.72)} fill="none" stroke={t.dark} strokeWidth={F(r * 0.04)} opacity={0.6} /><circle r={F(r * 0.42)} fill="none" stroke={t.dark} strokeWidth={F(r * 0.04)} opacity={0.6} /><circle r={F(r * 0.2)} fill={t.hub} /></g>}
      {!detail && <circle r={F(r * 0.3)} fill={t.hub} />}
    </g>
  );
};
/** Sproket bergigi: jumlah gigi diturunkan dari keliling lingkar pitch / pitch link (mekanis), ujung gigi menembus track 0,5 T. */
const Sprocket: React.FC<{ d: Wheel; g: RunningGear; st: GearStyle; t: GearTone; detail: boolean; sw: number }> = ({ d, g, st, t, detail, sw }) => {
  const r = d.r;
  if (st.drive === "rollers") return (
    <g transform={`translate(${F(d.x)},${y(d.h)})`}>
      <circle r={F(r + g.T * 0.15)} fill={t.track} stroke={t.dark} strokeWidth={F(sw)} /><circle r={F(r * 0.88)} fill={t.face} />
      {detail && Array.from({ length: st.driveRollers ?? 6 }).map((_, i) => <circle key={i} cx={0} cy={F(-r * 0.62)} r={F(r * 0.17)} fill={t.dark} transform={`rotate(${F(i * 360 / (st.driveRollers ?? 6))})`} />)}
      <circle r={F(r * 0.24)} fill={t.hub} />
    </g>
  );
  const n = Math.max(8, Math.round((2 * Math.PI * (r + g.T / 2)) / g.pitch)), tip = r + g.T * 0.5, root = r - g.T * 0.25, pts: Pt[] = [];
  for (let k = 0; k < n; k++) { const a0 = (k / n) * 2 * Math.PI, da = (2 * Math.PI) / n;
    pts.push([tip * Math.cos(a0 - da * 0.16), tip * Math.sin(a0 - da * 0.16)], [tip * Math.cos(a0 + da * 0.16), tip * Math.sin(a0 + da * 0.16)], [root * Math.cos(a0 + da * 0.5), root * Math.sin(a0 + da * 0.5)]); }
  return (
    <g transform={`translate(${F(d.x)},${y(d.h)})`}>
      <path d={detail ? path(pts) : `M${F(-tip)},0 A${F(tip)} ${F(tip)} 0 1 0 ${F(tip)},0 A${F(tip)} ${F(tip)} 0 1 0 ${F(-tip)},0 Z`} fill={t.track} stroke={t.dark} strokeWidth={F(sw * 0.8)} />
      <circle r={F(r * 0.8)} fill={t.face} />
      {detail && Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={0} cy={F(-r * 0.52)} r={F(r * 0.13)} fill={t.dark} transform={`rotate(${F(i * 45 + 22.5)})`} />)}
      <circle r={F(r * 0.24)} fill={t.hub} />
    </g>
  );
};
const Idler: React.FC<{ d: Wheel; st: GearStyle; t: GearTone; detail: boolean; sw: number }> = ({ d, st, t, detail, sw }) => {
  const r = d.r;
  return (
    <g transform={`translate(${F(d.x)},${y(d.h)})`}>
      <circle r={r} fill={t.tyre} stroke={t.dark} strokeWidth={F(sw)} />
      {st.idlerKind === "spoked" && detail ? <g><circle r={F(r * 0.84)} fill={t.dark} />
        <circle r={F(r * 0.84)} fill="none" stroke={t.face} strokeWidth={F(r * 0.1)} />
        {Array.from({ length: st.idlerSpokes }).map((_, i) => <rect key={i} x={F(-r * 0.055)} y={F(-r * 0.8)} width={F(r * 0.11)} height={F(r * 0.6)} fill={t.face} transform={`rotate(${F(i * 360 / st.idlerSpokes)})`} />)}
      </g> : <circle r={F(r * 0.84)} fill={t.face} />}
      <circle r={F(r * 0.24)} fill={t.hub} />
    </g>
  );
};

/** Running gear lengkap. Urutan: bayangan celah (B kecil) -> bogie (di belakang roda) -> track -> link/grouser -> roller -> sproket/idler -> roda jalan. */
// roll (cm tempuh, opsional, 7 Des 2026): link track bergeser fase + tanda baut roda/sproket/idler berputar (tanpa slip: sudut = roll / r).
// Tanpa roll → keluaran identik dengan sebelumnya (baseline hash tidak berubah).
export const RunningGearView: React.FC<{ g: RunningGear; st: GearStyle; tone: GearTone; px: number; lod: Lod; geo?: TrackGeo; shadowTop?: number; roll?: number }> = ({ g, st, tone: t, px, lod, geo, shadowTop, roll }) => {
  const T = geo ?? solveTrack(g, roll ?? 0), L = lodRules(g, px, lod), xs = g.wheels.map((w) => w.x), r0 = Math.min(...g.wheels.map((w) => w.r));
  const hub = Math.min(...g.wheels.map((w) => w.h)), top = shadowTop ?? hub + r0;
  return (
    <g>
      {L.closeGaps && <path d={path([[Math.min(...xs) - r0 * 0.6, g.T], [Math.min(...xs) - r0 * 0.6, top], [Math.max(...xs) + r0 * 0.6, top], [Math.max(...xs) + r0 * 0.6, g.T]])} fill={t.dark} />}
      {L.bogies && st.bogies.map((b, i) => b.kind === "vvss"
        ? <path key={i} d={path([[b.x0, hub], [b.x0 + 4, b.top], [b.x1 - 4, b.top], [b.x1, hub]])} fill={t.track} stroke={t.dark} strokeWidth={F(L.sw * 0.8)} />
        : <path key={i} d={path([[b.x0, hub], [b.x0 + (b.x1 - b.x0) * 0.18, b.top], [b.x1 - (b.x1 - b.x0) * 0.18, b.top], [b.x1, hub]])} fill={t.track} stroke={t.dark} strokeWidth={F(L.sw * 0.8)} />)}
      <path d={path(T.outer) + " " + path(T.inner)} fill={t.track} fillRule="evenodd" stroke={t.dark} strokeWidth={F(L.sw * 0.6)} />
      {L.links && T.links.map((l, i) => {
        const nx = -Math.sin(l.ang), nh = Math.cos(l.ang), o = g.T / 2;                        // normal keluar (kiri arah tempuh)
        const a: Pt = [l.p[0] - nx * o, l.p[1] - nh * o], b: Pt = [l.p[0] + nx * o, l.p[1] + nh * o];
        return <g key={i}>
          <path d={path([a, b], false)} stroke={t.dark} strokeWidth={F(Math.max(0.5, g.pitch * 0.08, L.sw * 0.5))} opacity={0.75} fill="none" />
          {L.grousers && st.grousers !== "plain" && (() => {
            const c: Pt = [l.p[0] + Math.cos(l.ang) * g.pitch * 0.5, l.p[1] + Math.sin(l.ang) * g.pitch * 0.5], ux = Math.cos(l.ang), uh = Math.sin(l.ang);
            const hw = g.pitch * (st.grousers === "waffle" ? 0.22 : 0.18), ht = g.T * (st.grousers === "waffle" ? 0.28 : 0.3);
            const base: Pt = [c[0] + nx * o, c[1] + nh * o];
            return <path d={path([[base[0] - ux * hw, base[1] - uh * hw], [base[0] - ux * hw * 0.7 + nx * ht, base[1] - uh * hw * 0.7 + nh * ht], [base[0] + ux * hw * 0.7 + nx * ht, base[1] + uh * hw * 0.7 + nh * ht], [base[0] + ux * hw, base[1] + uh * hw]])} fill={t.track} />;
          })()}
        </g>;
      })}
      {L.rollers && g.rollers.map((r, i) => <g key={i} transform={`translate(${F(r.x)},${y(r.h)})`}><circle r={r.r} fill={t.face} stroke={t.dark} strokeWidth={F(L.sw * 0.8)} /><circle r={F(r.r * 0.35)} fill={t.hub} /></g>)}
      <Sprocket d={g.drive} g={g} st={st} t={t} detail={L.wheelDetail} sw={L.sw} />
      <Idler d={g.idler} st={st} t={t} detail={L.wheelDetail} sw={L.sw} />
      {g.wheels.map((w, i) => <RoadWheel key={i} w={w} kind={st.wheel} t={t} detail={L.wheelDetail} sw={L.sw} />)}
      {roll !== undefined && [...g.wheels, g.drive, g.idler].map((w, i) => <g key={"sp" + i} transform={`translate(${F(w.x)},${y(w.h)}) rotate(${F((roll / w.r) * 180 / Math.PI)})`}>
        {[0, 90, 180, 270].map((a) => <circle key={a} cx={F(Math.cos(a * Math.PI / 180) * w.r * 0.5)} cy={F(Math.sin(a * Math.PI / 180) * w.r * 0.5)} r={F(Math.max(w.r * 0.09, 0.9 / px))} fill={t.dark} />)}</g>)}
    </g>
  );
};
