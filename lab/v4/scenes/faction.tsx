// lab/v4/scenes/faction.tsx — cat faksi + lambang untuk SEMUA kendaraan adegan (keputusan Nanda 5 Des 2026, lab/v4/README.md §Warna faksi + lambang).
// Pelajaran 7 Des 2026 (LESSONS L10): pack fleet v3 tadinya siluet hampir hitam tanpa lambang → tiap kendaraan WAJIB cat khas faksi + lambangnya.
// Era Bagration (Jun–Agu 1944):
//   Soviet  = hijau 4BO (sama dengan TINT.su artileri) + bintang merah tepi putih.
//   Jerman  = Dunkelgelb RAL 7028 (cat dasar pabrik sejak Feb 1943) + loreng Olivgrün/Rotbraun + Balkenkreuz (inti hitam, sayap putih).
//             TANPA swastika/rune SS/elang.
//   Inggris = SCC No. 15 olive drab (1944) — Valentine pinjam-sewa di tangan Soviet memakai lambang Soviet.
import React from "react";
import { Insignia, TINT } from "../artillery/gun";
import { mixHex } from "../../../src/ww2/v2/math";

export type FSide = "su" | "de" | "uk";
export type Paint = { fill: string; dark: string; hi: string; camo?: [string, string] };
export const PAINT: Record<FSide, Paint> = {
  su: { fill: TINT.su.fill, dark: TINT.su.dark, hi: TINT.su.hi },
  de: { fill: "#a7935e", dark: "#6c603e", hi: "#d3c48f", camo: ["#4d5836", "#68432f"] },   // Dunkelgelb pudar lapangan + Olivgrün / Rotbraun
  uk: { fill: "#4f4d33", dark: "#32311f", hi: "#8e8b62" },                                   // SCC No. 15
};
/** lambang yang dipakai kendaraan sisi ini (Valentine pinjam-sewa di front Soviet → bintang merah) */
export const MARK_OF: Record<FSide, "su" | "de"> = { su: "su", de: "de", uk: "su" };
const F = (n: number) => Math.round(n * 100) / 100;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const Mark: React.FC<{ side: FSide; cx: number; cy: number; r: number }> = ({ side, cx, cy, r }) =>
  <Insignia side={MARK_OF[side]} cx={cx} cy={cy} r={r} />;

/** loreng tiga warna Jerman, dipotong mengikuti bentuk badan (d = path badan, satuan bebas; bbox dalam satuan yang sama, y ke bawah) */
export const Camo: React.FC<{ id: string; d: string; x0: number; x1: number; y0: number; y1: number; seed?: number }> = ({ id, d, x0, x1, y0, y1, seed = 1 }) => {
  const c = PAINT.de.camo!, w = x1 - x0, h = y1 - y0;
  return <g><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}>
    {Array.from({ length: 9 }, (_, i) => { const s = seed * 31 + i * 7.3, cx = x0 + hash(s) * w, cy = y0 + hash(s + 1) * h;
      return <ellipse key={i} cx={F(cx)} cy={F(cy)} rx={F(w * (0.07 + hash(s + 2) * 0.08))} ry={F(h * (0.1 + hash(s + 3) * 0.14))} transform={`rotate(${F(hash(s + 4) * 60 - 30)} ${F(cx)} ${F(cy)})`} fill={i % 2 ? c[0] : c[1]} opacity={0.9} />; })}
  </g></g>;
};
/** bayangan bawah + kilau tepi atas sederhana untuk siluet datar (dipotong bentuk badan) */
export const Shade: React.FC<{ id: string; d: string; x0: number; x1: number; y0: number; y1: number; p: Paint }> = ({ id, d, x0, x1, y0, y1, p }) => {
  const h = y1 - y0;
  return <g><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}>
    <rect x={F(x0)} y={F(y1 - h * 0.34)} width={F(x1 - x0)} height={F(h * 0.34)} fill={p.dark} opacity={0.55} />
    <rect x={F(x0)} y={F(y0)} width={F(x1 - x0)} height={F(h * 0.06)} fill={p.hi} opacity={0.35} />
  </g></g>;
};
/** nada roda/rantai: roda ikut cat badan, rantai baja gelap, ban karet */
export const gearOf = (p: Paint) => ({ track: "#2b2823", link: mixHex(p.fill, "#2b2823", 0.6), tyre: "#1b1a17", face: p.fill, dark: "#0d0d0c", hub: p.hi });

// posisi lambang pada gambar pustaka src/ww2 (satuan pustaka, y ke bawah, menghadap kanan). Diukur dari bentuk tiap gambar.
export const LIB_MARK: Record<string, { side: FSide; cx: number; cy: number; r: number }> = {
  t34_76: { side: "su", cx: 4, cy: -92, r: 10 },        // sisi turret
  su76m: { side: "su", cx: -62, cy: -72, r: 12 },       // sisi ruang tempur
  zis5_truck: { side: "su", cx: 42, cy: -66, r: 9 },    // pintu kabin
  panzer_iv_h: { side: "de", cx: -74, cy: -50, r: 13 }, // Schürzen samping
};
export const LIB_SIDE: Record<string, FSide> = { t34_76: "su", su76m: "su", zis5_truck: "su", panzer_iv_h: "de" };
/** gambar pustaka dengan cat faksi + lambang (satuan pustaka) */
export const LibPainted: React.FC<{ id: string; draw: (c: string) => React.ReactNode; mark?: boolean }> = ({ id, draw, mark = true }) => {
  const m = LIB_MARK[id], side = LIB_SIDE[id] ?? "su";
  return <g>{draw(PAINT[side].fill)}{mark && m && <Mark side={m.side} cx={m.cx} cy={m.cy} r={m.r} />}</g>;
};
