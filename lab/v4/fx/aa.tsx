// lab/v4/fx/aa.tsx — unit pertahanan udara (AA) gaya "realistic animation", tampak samping. LAB SAJA. Prosedural, tanpa aset luar.
// Dibuat 5 Des 2026 dari referensi yang dikirim Nanda (blueprint/model kit/ilustrasi). Referensi hanya dipakai untuk PROPORSI dan
// susunan bagian; gambar referensinya tidak disalin dan tidak masuk repo. Ukuran = perkiraan dari dimensi umum (Wikipedia/spec kit),
// belum dicocokkan garis per garis dengan 3-view. Satuan meter, menghadap kanan (+x), origin = titik tanah tengah.
// Bidik: `aim` = sudut ke sasaran (°, 0 = kanan, 90 = tegak, 180 = kiri). Di atas 90° kereta atas berputar (traverse) menghadap kiri,
// lalu elevasi dijepit ke batas tiap senjata. `fire` 0..1 = kilatan moncong + hentak mundur. Senjata kendaraan: hanya kubah/meriam yang berputar.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

export type AAKind = "flak38" | "flakvierling" | "flak37" | "flak88" | "sdkfz10_4" | "sdkfz7_1" | "moebelwagen" | "wirbelwind" | "k72" | "k61" | "k52" | "dshk" | "m17";
export const AA_INFO: Record<AAKind, { name: string; side: "ger" | "sov"; len: number; el: [number, number]; cal: string }> = {
  flak38: { name: "2 cm FlaK 38", side: "ger", len: 2.6, el: [-5, 88], cal: "20" },
  flakvierling: { name: "2 cm Flakvierling 38", side: "ger", len: 3.2, el: [-5, 88], cal: "20" },
  flak37: { name: "3.7 cm FlaK 36/37", side: "ger", len: 3.6, el: [-5, 85], cal: "37" },
  flak88: { name: "8.8 cm FlaK 36", side: "ger", len: 6.0, el: [-3, 85], cal: "88" },
  sdkfz10_4: { name: "Sd.Kfz. 10/4 (FlaK 38)", side: "ger", len: 4.8, el: [-5, 88], cal: "20" },
  sdkfz7_1: { name: "Sd.Kfz. 7/1 (Flakvierling)", side: "ger", len: 6.9, el: [-5, 88], cal: "20" },
  moebelwagen: { name: "Flakpanzer IV Möbelwagen", side: "ger", len: 6.0, el: [5, 88], cal: "37" },
  wirbelwind: { name: "Flakpanzer IV Wirbelwind", side: "ger", len: 6.0, el: [5, 88], cal: "20" },
  k72: { name: "72-K 25 mm", side: "sov", len: 5.4, el: [-8, 85], cal: "25" },
  k61: { name: "61-K 37 mm", side: "sov", len: 5.9, el: [-5, 85], cal: "37" },
  k52: { name: "52-K 85 mm", side: "sov", len: 6.2, el: [-3, 82], cal: "85" },
  dshk: { name: "DShK 12.7 mm (tripod AA)", side: "sov", len: 1.7, el: [-5, 85], cal: "12" },
  m17: { name: "M17 MGMC (lend-lease)", side: "sov", len: 6.2, el: [-5, 88], cal: "12" },
};
export const AA_KINDS = Object.keys(AA_INFO) as AAKind[];

const F = (n: number) => Math.round(n * 1000) / 1000;
const pp = (a: number[][]) => "M" + a.map(([x, y]) => `${F(x)},${F(-y)}`).join(" L") + " Z";
const STK = "#17170f", METAL = "#2b2c27", RUB = "#1b1b17";
const GER = "#555849", SOV = "#4d5833", OD = "#57563a", DGELB = "#b39c66";
const dk = (c: string, k = 0.3) => mixHex(c, "#000000", k), lt = (c: string, k = 0.2) => mixHex(c, "#fff4d8", k);
type G = { el: number; flip: boolean; fire: number; rot: number };
type Opt = { flat?: boolean; clean?: boolean; sw?: number; camo?: number; rim?: boolean };

class Pen {
  o: React.ReactNode[] = []; n = 0;
  constructor(public burnt: (c: string) => string, public uid: string) {}
  k() { return this.uid + "_" + (this.n++); }
  part(pts: number[][], fill: string, opt: Opt = {}) {
    const d = pp(pts), key = this.k(); const kids: React.ReactNode[] = [<path key="b" d={d} fill={this.burnt(fill)} />];
    if (opt.camo != null) {   // kamuflase tiga warna (Dunkelgelb + Olivgrün + Rotbraun), dipotong mengikuti bentuk panel
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), id = `${key}c`;
      kids.push(<clipPath key="cp" id={id}><path d={d} /></clipPath>, <g key="cg" clipPath={`url(#${id})`}>{Array.from({ length: 10 }, (_, i) => { const s = opt.camo! * 31 + i * 7.3;
        return <ellipse key={i} cx={F(x0 + hash(s) * (x1 - x0))} cy={F(-(y0 + hash(s + 1) * (y1 - y0)))} rx={F(0.25 + hash(s + 2) * 0.45)} ry={F(0.12 + hash(s + 3) * 0.22)} transform={`rotate(${F(hash(s + 4) * 70 - 35)} ${F(x0 + hash(s) * (x1 - x0))} ${F(-(y0 + hash(s + 1) * (y1 - y0)))})`} fill={this.burnt(i % 2 ? "#5b6338" : "#6f4d34")} opacity={0.92} />; })}</g>);
    }
    if (!opt.flat) kids.push(<path key="s" d={d} fill="url(#rl-vsh)" />);
    // tekstur cuaca hanya untuk panel "gemuk": filter mengisi kotak pembatas, jadi pada bentuk miring/tipis ia meluber keluar
    const xs2 = pts.map((q) => q[0]), ys2 = pts.map((q) => q[1]), box = (Math.max(...xs2) - Math.min(...xs2)) * (Math.max(...ys2) - Math.min(...ys2));
    const area = Math.abs(pts.reduce((s, q, i) => { const r = pts[(i + 1) % pts.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
    if (!opt.clean && area > 0.7 * box) kids.push(<path key="w" d={d} filter="url(#rl-weather)" opacity={0.4} />);
    kids.push(<path key="l" d={d} fill="none" stroke={STK} strokeWidth={opt.sw ?? 0.018} strokeLinejoin="round" />);
    if (opt.rim) kids.push(<path key="r" d={d} fill="none" stroke="url(#rl-rim)" strokeWidth={0.05} />);
    this.o.push(<g key={key}>{kids}</g>); return d;
  }
  /** silinder mendatar (laras, tabung rekoil) dengan kilau logam */
  cyl(x0: number, x1: number, y: number, r0: number, r1: number, fill = METAL) {
    const d = pp([[x0, y + r0], [x1, y + r1], [x1, y - r1], [x0, y - r0]]);
    this.o.push(<g key={this.k()}><path d={d} fill={this.burnt(fill)} stroke={STK} strokeWidth={0.012} /><path d={d} fill="url(#aa-cyl)" /></g>);
  }
  line(pts: number[][], stroke: string, w: number, extra: Record<string, any> = {}) { this.o.push(<path key={this.k()} d={"M" + pts.map(([x, y]) => `${F(x)},${F(-y)}`).join(" L")} fill="none" stroke={this.burnt(stroke)} strokeWidth={w} strokeLinecap="round" {...extra} />); }
  circ(x: number, y: number, r: number, fill: string, extra: Record<string, any> = {}) { this.o.push(<circle key={this.k()} cx={F(x)} cy={F(-y)} r={F(r)} fill={fill === "none" ? fill : this.burnt(fill)} {...extra} />); }
  ring(x: number, y: number, r: number, w = 0.02, c = "#26261f") { this.circ(x, y, r, "none", { stroke: this.burnt(c), strokeWidth: w }); this.line([[x - r, y], [x + r, y]], c, w * 0.6); this.line([[x, y - r], [x, y + r]], c, w * 0.6); }
  rivets(x0: number, x1: number, y: number, n: number) { for (let i = 0; i < n; i++) this.circ(x0 + (x1 - x0) * (i + 0.5) / n, y, 0.014, "#1e1e18", { opacity: 0.8 }); }
  /** roda: "disc" (ban karet + pelek cakram), "spoke" (jari-jari), "road" (roda jalan rantai) */
  wheel(x: number, y: number, r: number, rot: number, kind: "disc" | "spoke" | "road" = "disc", hub = "#4c4a40") {
    const a = F((rot / r) * 57.3 % 360), tire = kind === "road" ? 0.84 : 0.66, n = kind === "spoke" ? 8 : 6;
    this.o.push(<g key={this.k()} transform={`translate(${F(x)},${F(-y)}) rotate(${a})`}>
      <circle r={F(r)} fill={RUB} /><circle r={F(r * 0.95)} fill="none" stroke="#2d2d27" strokeWidth={F(r * 0.06)} strokeDasharray={`${F(r * 0.09)} ${F(r * 0.07)}`} />
      <circle r={F(r * tire)} fill={this.burnt(hub)} /><circle r={F(r * tire)} fill="url(#rl-vsh)" />
      {kind === "spoke" ? Array.from({ length: n }, (_, q) => <path key={q} d={`M0,0 L${F(Math.cos(q * 6.283 / n) * r * tire)},${F(Math.sin(q * 6.283 / n) * r * tire)}`} stroke={dk(hub, 0.45)} strokeWidth={F(r * 0.07)} />)
        : Array.from({ length: n }, (_, q) => <circle key={q} cx={F(Math.cos(q * 6.283 / n) * r * tire * 0.62)} cy={F(Math.sin(q * 6.283 / n) * r * tire * 0.62)} r={F(r * (kind === "road" ? 0.05 : 0.08))} fill={dk(hub, 0.5)} />)}
      <circle r={F(r * tire)} fill="none" stroke={dk(hub, 0.4)} strokeWidth={F(r * 0.04)} /><circle r={F(r * 0.2)} fill={this.burnt(dk(hub, 0.25))} /><circle r={F(r * 0.08)} fill="#1c1c17" /></g>);
  }
  group(transform: string, fn: (q: Pen) => void) { const q = new Pen(this.burnt, this.k()); fn(q); this.o.push(<g key={q.uid} transform={transform}>{q.o}</g>); }
}

const gunXf = (px: number, py: number, el: number, rec = 0) => `translate(${F(px)},${F(-py)}) rotate(${F(-el)}) translate(${F(-rec)},0)`;
/** traverse: kereta atas berputar 180° -> tampak cermin terhadap sumbu putar x = ax */
const trav = (p: Pen, ax: number, g: G, fn: (q: Pen) => void) => g.flip ? p.group(`translate(${F(2 * ax)},0) scale(-1,1)`, fn) : fn(p);
function flash(p: Pen, mx: number, my: number, s: number, size = 1) {
  if (s <= 0.02) return; const k = 0.3 * size * s, star = (m: number) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r = (i % 2 ? 0.35 : 1) * k * m * (Math.cos(a) > 0.5 ? 2.4 : 1); return [mx + Math.cos(a) * r, my + Math.sin(a) * r]; });
  p.o.push(<g key={p.k()} opacity={F(Math.min(1, s * 1.4))}><path d={pp(star(1.3))} fill="#ffb347" opacity={0.75} /><path d={pp(star(0.8))} fill="#fff1c2" /></g>);
}
/** pita rantai (track) dari titik-titik keliling + tanda mata rantai yang ikut bergerak */
function track(p: Pen, pts: number[][], rot: number) {
  const d = pp(pts); p.o.push(<g key={p.k()}><path d={d} fill="#26251f" stroke="#14140f" strokeWidth={0.05} strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#3d3b33" strokeWidth={0.035} strokeDasharray="0.05 0.09" strokeDashoffset={F(-rot)} /><path d={d} fill="url(#rl-mud)" opacity={0.6} /></g>);
}
const crosses = (p: Pen, x: number, y: number, s: number) => { p.part([[x - s, y - s * 0.22], [x + s, y - s * 0.22], [x + s, y + s * 0.22], [x - s, y + s * 0.22]], "#1a1a1a", { flat: true, clean: true, sw: 0 }); p.part([[x - s * 0.22, y - s], [x + s * 0.22, y - s], [x + s * 0.22, y + s], [x - s * 0.22, y + s]], "#1a1a1a", { flat: true, clean: true, sw: 0 });
  p.line([[x - s, y], [x + s, y]], "#e9e6da", s * 0.1); p.line([[x, y - s], [x, y + s]], "#e9e6da", s * 0.1); };

// ───────────────────────────── senjata Jerman ─────────────────────────────
/** alas segitiga FlaK 38/Flakvierling/3.7 cm dalam posisi tembak (trailer dilepas), 3 kaki + dongkrak */
function triBase(p: Pen, span: number, h: number, col: string) {
  p.part([[0, h + 0.03], [-span * 0.62, 0.17], [-span * 0.62, 0.11], [0, h - 0.06]], dk(col, 0.45), { clean: true });   // kaki jauh
  p.part([[-0.05, h], [-span, 0.12], [-span, 0.05], [-0.05, h - 0.13]], col); p.part([[0.05, h], [span, 0.12], [span, 0.05], [0.05, h - 0.13]], col);
  for (const x of [-span, span]) { p.line([[x, 0.05], [x, 0.3]], "#23231d", 0.035); p.part([[x - 0.12, 0], [x + 0.12, 0], [x + 0.1, 0.05], [x - 0.1, 0.05]], "#2a2a22", { clean: true }); }
  p.part([[-0.2, h - 0.12], [0.2, h - 0.12], [0.24, h + 0.05], [-0.24, h + 0.05]], dk(col, 0.15));
}
function flak38Up(p: Pen, ax: number, by: number, g: G, col: string, quad = false) {
  const D = dk(col, 0.32); p.part([[ax - 0.36, by], [ax + 0.36, by], [ax + 0.33, by + 0.1], [ax - 0.33, by + 0.1]], D);
  trav(p, ax, g, (q) => {
    const ph = quad ? 0.78 : 0.55;
    q.part([[ax - 0.12, by + 0.2], [ax - 0.82, by + 0.3], [ax - 0.82, by + 0.35], [ax - 0.12, by + 0.28]], D);                         // lengan kursi
    q.part([[ax - 1.0, by + 0.34], [ax - 0.62, by + 0.34], [ax - 0.64, by + 0.4], [ax - 0.98, by + 0.4]], "#2a2a22", { clean: true });
    q.part([[ax - 1.02, by + 0.38], [ax - 0.95, by + 0.38], [ax - 1.0, by + 0.72], [ax - 1.07, by + 0.7]], D);
    q.line([[ax - 0.55, by + 0.1], [ax - 0.45, by + 0.32]], D, 0.03);                                                                     // pijakan kaki
    q.part(quad ? [[ax - 0.38, by + 0.1], [ax + 0.32, by + 0.1], [ax + 0.26, by + 0.6], [ax + 0.1, by + 0.85], [ax - 0.12, by + 0.88], [ax - 0.36, by + 0.6]]
      : [[ax - 0.34, by + 0.1], [ax + 0.3, by + 0.1], [ax + 0.24, by + 0.45], [ax + 0.12, by + 0.6], [ax - 0.08, by + 0.62], [ax - 0.3, by + 0.42]], col);
    q.ring(ax - 0.2, by + 0.32, 0.1, 0.022); q.ring(ax + 0.12, by + 0.25, 0.08, 0.02);                                                    // roda tangan elevasi/putar
    q.group(gunXf(ax + 0.03, by + ph, g.el, g.fire * 0.07), (r) => {
      const gun = (yo: number, far: boolean) => { const M = far ? dk(METAL, 0.25) : METAL, s = far ? 0.06 : 0;
        r.part([[-0.6 + s, yo - 0.08], [0.28 + s, yo - 0.08], [0.28 + s, yo + 0.1], [-0.5 + s, yo + 0.12], [-0.6 + s, yo + 0.05]], M, { clean: far });
        r.part(yo >= 0 ? [[-0.32 + s, yo + 0.09], [-0.06 + s, yo + 0.09], [-0.02 + s, yo + 0.36], [-0.28 + s, yo + 0.38]] : [[-0.32 + s, yo - 0.07], [-0.06 + s, yo - 0.07], [-0.02 + s, yo - 0.34], [-0.28 + s, yo - 0.36]], dk(col, far ? 0.5 : 0.25));
        r.cyl(0.28 + s, 0.72 + s, yo, 0.052, 0.046, M); r.cyl(0.72 + s, 1.78 + s, yo, 0.03, 0.026, M); r.cyl(1.78 + s, 1.93 + s, yo, 0.04, 0.052, M);
        if (!far) flash(r, 1.97, yo, g.fire, quad ? 0.8 : 1); };
      r.part([[-0.42, -0.16], [0.3, -0.16], [0.3, -0.06], [-0.42, -0.06]], D);
      if (quad) { r.part([[-0.18, -0.34], [0.12, -0.34], [0.12, 0.34], [-0.18, 0.34]], D); gun(0.2, true); gun(-0.2, true); gun(0.2, false); gun(-0.2, false); }
      else { gun(0, false); r.part([[-0.27, 0.12], [-0.17, 0.12], [-0.17, 0.3], [-0.27, 0.3]], "#22221c", { clean: true }); r.ring(-0.22, 0.36, 0.07, 0.014); }
    });
    if (quad) { q.part([[ax + 0.14, by + 0.1], [ax + 0.76, by + 0.1], [ax + 0.8, by + 1.0], [ax + 0.64, by + 1.52], [ax + 0.12, by + 1.52], [ax + 0.1, by + 0.82]], col, { rim: true });
      q.rivets(ax + 0.16, ax + 0.74, by + 1.45, 7); q.rivets(ax + 0.16, ax + 0.76, by + 0.18, 7); q.line([[ax + 0.45, by + 0.15], [ax + 0.47, by + 1.48]], D, 0.012);
      q.part([[ax - 0.95, by + 0.75], [ax - 0.6, by + 0.8], [ax - 0.6, by + 0.95], [ax - 0.95, by + 0.9]], "#25251f", { clean: true }); }  // bidikan Flakvisier
    else q.part([[ax + 0.2, by + 0.12], [ax + 0.5, by + 0.12], [ax + 0.53, by + 0.92], [ax + 0.42, by + 1.08], [ax + 0.22, by + 1.08], [ax + 0.17, by + 0.6]], col, { rim: true });
  });
}
function flak37Up(p: Pen, ax: number, by: number, g: G, col: string) {
  const D = dk(col, 0.32); p.part([[ax - 0.45, by], [ax + 0.45, by], [ax + 0.4, by + 0.12], [ax - 0.4, by + 0.12]], D);
  trav(p, ax, g, (q) => {
    for (const [sx, h] of [[-1.05, 0.42], [-0.75, 0.36]]) { q.part([[ax + sx, h + by], [ax + sx + 0.36, h + by], [ax + sx + 0.34, h + by + 0.06], [ax + sx + 0.02, h + by + 0.06]], "#2a2a22", { clean: true }); q.line([[ax + sx + 0.18, by + h], [ax - 0.2, by + 0.2]], D, 0.035); }
    q.part([[ax - 0.45, by + 0.12], [ax + 0.38, by + 0.12], [ax + 0.3, by + 0.6], [ax + 0.12, by + 0.8], [ax - 0.15, by + 0.82], [ax - 0.42, by + 0.55]], col);
    q.ring(ax - 0.25, by + 0.38, 0.12, 0.024);
    q.group(gunXf(ax, by + 0.72, g.el, g.fire * 0.12), (r) => {
      r.part([[-0.72, -0.2], [0.5, -0.2], [0.5, -0.08], [-0.72, -0.08]], D);
      r.part([[-1.02, -0.12], [0.36, -0.12], [0.36, 0.15], [-0.9, 0.19], [-1.02, 0.08]], METAL);
      r.part([[-0.78, 0.16], [-0.42, 0.16], [-0.38, 0.52], [-0.74, 0.55]], dk(col, 0.2));                                                  // pemandu klip 8 peluru
      for (let i = 0; i < 5; i++) r.part([[-0.74 + i * 0.07, 0.5], [-0.7 + i * 0.07, 0.5], [-0.7 + i * 0.07, 0.68], [-0.74 + i * 0.07, 0.66]], "#b58f45", { clean: true, sw: 0.008 });
      r.cyl(0.36, 1.0, 0, 0.075, 0.07); r.cyl(1.0, 3.0, 0, 0.042, 0.037); r.cyl(3.0, 3.2, 0, 0.05, 0.062);
      r.part([[-0.45, 0.19], [-0.25, 0.19], [-0.25, 0.32], [-0.45, 0.32]], "#22221c", { clean: true });
      flash(r, 3.25, 0, g.fire, 1.4);
    });
    q.part([[ax + 0.26, by + 0.15], [ax + 0.68, by + 0.15], [ax + 0.7, by + 1.02], [ax + 0.55, by + 1.22], [ax + 0.28, by + 1.22], [ax + 0.24, by + 0.7]], col, { rim: true });
    q.rivets(ax + 0.28, ax + 0.66, by + 1.15, 5);
  });
}
function flak88(p: Pen, g: G, col: string) {
  const D = dk(col, 0.32);
  p.part([[-0.1, 0.5], [0.1, 0.5], [0.42, 0.05], [-0.42, 0.05]], dk(col, 0.42), { clean: true });                                         // kaki samping (dilipat turun, memendek)
  p.part([[-2.65, 0.3], [-0.5, 0.55], [0.5, 0.55], [2.65, 0.3], [2.65, 0.18], [0.5, 0.33], [-0.5, 0.33], [-2.65, 0.18]], col);              // balok silang
  for (const x of [-2.55, 2.55, 0]) { p.line([[x, 0.05], [x, 0.36]], "#23231d", 0.05); p.part([[x - 0.17, 0], [x + 0.17, 0], [x + 0.14, 0.06], [x - 0.14, 0.06]], "#2a2a22", { clean: true }); }
  p.rivets(-2.4, -0.6, 0.38, 8); p.rivets(0.6, 2.4, 0.38, 8);
  p.part([[-0.48, 0.55], [0.48, 0.55], [0.34, 1.05], [-0.34, 1.05]], col);                                                                // pedestal (Sockel)
  trav(p, 0, g, (q) => {
    q.part([[-0.78, 1.05], [0.62, 1.05], [0.56, 1.5], [0.18, 1.9], [-0.38, 1.92], [-0.78, 1.45]], col);                                 // kereta atas
    q.part([[-1.18, 1.1], [-0.82, 1.1], [-0.82, 1.5], [-1.18, 1.5]], D); q.ring(-1.0, 1.3, 0.09, 0.015);                                   // Zünderstellmaschine
    q.ring(-0.6, 1.25, 0.14, 0.026); q.ring(0.38, 1.25, 0.13, 0.026);
    q.part([[0.45, 1.08], [0.62, 1.08], [0.98, 1.68], [0.84, 1.75]], D);                                                                   // penyeimbang pegas
    q.group(gunXf(0, 1.72, g.el, g.fire * 0.35), (r) => {
      r.part([[-1.15, -0.2], [1.35, -0.2], [1.35, -0.06], [-1.15, -0.06]], D);
      r.cyl(-0.85, 1.6, 0.16, 0.065, 0.06, dk(col, 0.1));
      r.cyl(-0.95, 1.7, 0, 0.078, 0.072); r.cyl(1.7, 2.9, 0, 0.068, 0.064); r.cyl(2.9, 3.92, 0, 0.058, 0.055); r.cyl(3.84, 3.95, 0, 0.066, 0.066);
      r.part([[-1.45, -0.14], [-0.95, -0.14], [-0.95, 0.14], [-1.45, 0.14]], METAL); r.line([[-1.42, 0.0], [-0.98, 0.0]], "#45463d", 0.012);   // sungsang
      r.part([[-2.05, -0.06], [-1.45, -0.06], [-1.45, 0.0], [-2.05, 0.0]], dk(col, 0.15));                                                    // baki isi peluru
      flash(r, 4.0, 0, g.fire, 2.3);
    });
  });
}
function halftrackGear(p: Pen, rot: number, xs: number[], rw: number, cy: number, idl: [number, number, number], spr: [number, number, number], band: number[][]) {
  track(p, band, rot); xs.forEach((x, i) => p.wheel(x, cy + (i % 2 ? 0.02 : 0), rw, rot, "road", i % 2 ? "#3e3f35" : "#4a4b40"));
  p.wheel(idl[0], idl[1], idl[2], rot, "road", "#3c3d34"); p.wheel(spr[0], spr[1], spr[2], rot, "spoke", "#3a3b33");
}
function sdkfz10(p: Pen, g: G, col: string) {
  const D = dk(col, 0.3);
  halftrackGear(p, g.rot, [-1.7, -1.3, -0.9, -0.5, -0.1], 0.3, 0.33, [-2.08, 0.45, 0.26], [0.28, 0.45, 0.27], [[-2.35, 0.52], [-2.05, 0.05], [0.3, 0.05], [0.58, 0.5], [0.3, 0.74], [-2.1, 0.72]]);
  p.part([[-2.45, 0.78], [0.45, 0.78], [0.45, 0.92], [-2.45, 0.92]], D);                                                                   // sasis
  p.part([[0.35, 0.8], [2.28, 0.86], [2.34, 1.12], [2.1, 1.22], [0.4, 1.28]], col, { rim: true });                                       // kap mesin
  for (let i = 0; i < 6; i++) p.line([[1.2 + i * 0.13, 0.95], [1.2 + i * 0.13, 1.15]], dk(col, 0.45), 0.02);
  p.part([[2.27, 0.85], [2.36, 0.85], [2.38, 1.15], [2.3, 1.18]], "#2a2a22"); p.circ(2.22, 1.27, 0.07, "#c8c2a6");
  p.part([[1.05, 0.72], [1.15, 0.86], [1.95, 0.86], [2.05, 0.72], [1.85, 0.78], [1.25, 0.78]], D);                                       // spatbor
  p.wheel(1.55, 0.4, 0.4, g.rot, "disc", "#4b4c41");
  p.part([[-0.5, 0.92], [0.4, 0.92], [0.4, 1.3], [0.2, 1.34], [-0.5, 1.3]], col); p.line([[0.35, 1.32], [0.62, 1.38]], "#3a3a33", 0.03);   // kabin terbuka + kaca lipat
  p.circ(0.05, 1.42, 0.1, "none", { stroke: "#222", strokeWidth: 0.025 }); p.part([[-0.42, 1.3], [-0.3, 1.3], [-0.33, 1.55], [-0.45, 1.53]], "#3c3a30");
  p.part([[-2.45, 0.92], [-0.5, 0.92], [-0.5, 1.02], [-2.45, 1.02]], col);                                                                 // lantai senjata
  p.part([[-2.45, 0.55], [-0.5, 0.55], [-0.5, 0.92], [-2.45, 0.92]], dk(col, 0.15), { flat: true });                                       // dinding jaring dilipat turun
  for (let i = 0; i <= 13; i++) p.line([[-2.45 + i * 0.15, 0.56], [-2.45 + i * 0.15, 0.91]], dk(col, 0.5), 0.012); for (const y of [0.64, 0.74, 0.84]) p.line([[-2.45, y], [-0.5, y]], dk(col, 0.5), 0.012);
  p.o.push(<path key={p.k()} d={pp([[-2.45, 0.55], [0.45, 0.55], [0.45, 1.0], [-2.45, 1.0]])} fill="url(#rl-mud)" opacity={0.6} />);
  flak38Up(p, -1.35, 1.02, g, col);
}
function sdkfz7(p: Pen, g: G, col: string) {
  const D = dk(col, 0.3);
  halftrackGear(p, g.rot, [-2.55, -1.95, -1.35, -0.75, -0.15, 0.45], 0.38, 0.42, [-2.98, 0.55, 0.33], [0.86, 0.52, 0.34], [[-3.33, 0.6], [-2.95, 0.05], [0.9, 0.05], [1.22, 0.55], [0.9, 0.9], [-3.0, 0.9]]);
  p.part([[-3.4, 0.92], [1.0, 0.92], [1.0, 1.1], [-3.4, 1.1]], D);
  p.part([[0.95, 0.98], [3.02, 1.08], [3.08, 1.42], [2.85, 1.62], [1.0, 1.68]], col, { rim: true });
  for (let i = 0; i < 8; i++) p.line([[1.6 + i * 0.13, 1.15], [1.6 + i * 0.13, 1.45]], dk(col, 0.45), 0.02);
  p.part([[3.0, 1.06], [3.12, 1.06], [3.14, 1.42], [3.06, 1.46]], "#2a2a22"); p.circ(2.95, 1.66, 0.09, "#c8c2a6");
  p.part([[1.85, 0.92], [1.95, 1.1], [3.0, 1.1], [3.12, 0.92], [2.85, 1.0], [2.05, 1.0]], D);
  p.wheel(2.45, 0.48, 0.48, g.rot, "disc", "#4b4c41");
  p.part([[-0.35, 1.1], [1.0, 1.1], [1.0, 1.62], [0.95, 2.05], [0.85, 2.05], [0.86, 1.68], [-0.35, 1.68]], col);                           // kabin + rangka kaca
  p.part([[-0.38, 1.68], [0.2, 1.68], [0.12, 1.9], [-0.32, 1.88]], "#6f6a52");                                                             // atap kanvas dilipat
  p.circ(0.45, 1.8, 0.13, "none", { stroke: "#222", strokeWidth: 0.03 });
  p.part([[-3.45, 1.1], [-0.35, 1.1], [-0.35, 1.22], [-3.45, 1.22]], col);
  p.part([[-3.45, 0.78], [-0.35, 0.78], [-0.35, 1.1], [-3.45, 1.1]], dk(col, 0.15), { flat: true });
  for (let i = 0; i <= 20; i++) p.line([[-3.45 + i * 0.155, 0.79], [-3.45 + i * 0.155, 1.09]], dk(col, 0.5), 0.012); for (const y of [0.88, 0.98]) p.line([[-3.45, y], [-0.35, y]], dk(col, 0.5), 0.012);
  p.o.push(<path key={p.k()} d={pp([[-3.45, 0.7], [1.2, 0.7], [1.2, 1.15], [-3.45, 1.15]])} fill="url(#rl-mud)" opacity={0.6} />);
  flak38Up(p, -1.85, 1.22, g, col, true);
}
/** sasis Panzer IV (panjang lambung ±5,9 m): 8 roda jalan berpasangan, 4 roller atas, sproket depan */
function pz4(p: Pen, rot: number, col: string, camo: number) {
  const D = dk(col, 0.3);
  track(p, [[-2.98, 0.6], [-2.55, 0.04], [2.2, 0.04], [2.9, 0.62], [2.62, 0.96], [-2.78, 0.92]], rot);
  [-2.22, -1.68, -1.12, -0.58, -0.02, 0.52, 1.08, 1.62].forEach((x) => p.wheel(x, 0.27, 0.235, rot, "road", "#4a4a3e"));
  for (const x of [-1.95, -0.85, 0.25, 1.35]) p.part([[x - 0.32, 0.36], [x + 0.32, 0.36], [x + 0.2, 0.5], [x - 0.2, 0.5]], D, { clean: true });
  for (const x of [-1.9, -0.7, 0.5, 1.6]) p.wheel(x, 0.86, 0.09, rot, "road", "#3c3c33");
  p.wheel(-2.72, 0.58, 0.29, rot, "spoke", "#3a3a32"); p.wheel(2.56, 0.62, 0.32, rot, "spoke", "#3a3a32");
  p.part([[-2.9, 0.95], [2.62, 0.95], [2.95, 1.12], [2.95, 1.28], [1.88, 1.7], [-2.45, 1.7], [-2.45, 1.25], [-2.9, 1.2]], col, { camo, rim: true });  // lambung + superstruktur
  p.part([[-2.95, 1.0], [2.7, 1.0], [3.0, 1.15], [2.98, 1.2], [2.65, 1.06], [-2.95, 1.06]], D);                                           // spatbor rantai
  p.part([[1.35, 1.62], [1.75, 1.62], [1.75, 1.75], [1.35, 1.75]], D); p.part([[-2.85, 1.08], [-2.55, 1.08], [-2.55, 1.35], [-2.85, 1.35]], "#2b2a24");  // visor / knalpot
  p.o.push(<path key={p.k()} d={pp([[-3.0, 0.45], [3.0, 0.45], [3.0, 1.15], [-3.0, 1.15]])} fill="url(#rl-mud)" opacity={0.55} />);
}
function moebelwagen(p: Pen, g: G, col: string) {
  pz4(p, g.rot, col, 3);
  p.line([[-2.4, 1.7], [-2.55, 3.4]], "#2a2a24", 0.018);                                                                                 // antena
  trav(p, 0.05, g, (q) => q.group(gunXf(0.05, 2.35, g.el, g.fire * 0.12), (r) => {
    r.part([[-0.8, -0.12], [0.35, -0.12], [0.35, 0.15], [-0.8, 0.15]], METAL); r.cyl(0.35, 0.9, 0, 0.07, 0.065); r.cyl(0.9, 2.95, 0, 0.04, 0.036); r.cyl(2.95, 3.12, 0, 0.05, 0.06);
    flash(r, 3.18, 0, g.fire, 1.4); }));
  p.part([[-1.55, 1.7], [1.7, 1.7], [1.7, 2.72], [-1.55, 2.72]], col, { camo: 7, rim: true });                                             // dinding lapis baja (berdiri)
  for (const x of [-0.75, 0.05, 0.9]) p.line([[x, 1.72], [x, 2.7]], dk(col, 0.4), 0.014);
  for (const x of [-1.3, -0.4, 0.5, 1.4]) p.part([[x - 0.06, 1.68], [x + 0.06, 1.68], [x + 0.06, 1.8], [x - 0.06, 1.8]], dk(col, 0.45), { clean: true });
  for (const x of [-1.5, 1.65]) p.part([[x - 0.04, 2.0], [x + 0.04, 2.0], [x + 0.04, 2.45], [x - 0.04, 2.45]], dk(col, 0.45), { clean: true });
  crosses(p, 0.08, 2.2, 0.17);
}
function wirbelwind(p: Pen, g: G, col: string) {
  pz4(p, g.rot, col, 11);
  for (const x of [-2.05, -1.55]) p.wheel(x, 1.38, 0.2, 0, "road", "#4a4a3e");                                                          // roda cadangan
  trav(p, -0.1, g, (q) => {
    q.group(gunXf(-0.1, 2.38, g.el, g.fire * 0.07), (r) => { const gun = (yo: number, far: boolean) => { const s = far ? 0.07 : 0, M = far ? dk(METAL, 0.25) : METAL;
      r.part([[-0.55 + s, yo - 0.07], [0.25 + s, yo - 0.07], [0.25 + s, yo + 0.09], [-0.55 + s, yo + 0.09]], M, { clean: far });
      r.cyl(0.25 + s, 0.65 + s, yo, 0.048, 0.044, M); r.cyl(0.65 + s, 1.72 + s, yo, 0.028, 0.025, M); r.cyl(1.72 + s, 1.86 + s, yo, 0.038, 0.05, M); if (!far) flash(r, 1.9, yo, g.fire, 0.8); };
      r.part([[-0.15, -0.3], [0.12, -0.3], [0.12, 0.3], [-0.15, 0.3]], dk(col, 0.35)); gun(0.17, true); gun(-0.17, true); gun(0.17, false); gun(-0.17, false); });
    q.part([[-1.2, 1.7], [-0.62, 1.7], [-0.68, 2.76], [-1.36, 2.76]], dk(col, 0.12), { camo: 13 });                                     // kubah 9 sisi: faset kiri
    q.part([[-0.62, 1.7], [0.42, 1.7], [0.46, 2.76], [-0.68, 2.76]], col, { camo: 17, rim: true });                                       // faset tengah
    q.part([[0.42, 1.7], [0.98, 1.7], [1.16, 2.76], [0.46, 2.76]], lt(col, 0.1), { camo: 19 });                                          // faset kanan (kena matahari)
    q.part([[-1.36, 2.72], [1.16, 2.72], [1.16, 2.78], [-1.36, 2.78]], dk(col, 0.35), { clean: true });
  });
}

// ───────────────────────────── senjata Soviet ─────────────────────────────
/** kereta ZU-7 empat roda (72-K / 61-K) dalam posisi tembak, dongkrak diturunkan */
function zu7(p: Pen, g: G, col: string, L: number, wr: number) {
  const D = dk(col, 0.3);
  p.part([[-L, 0.58], [L, 0.58], [L, 0.76], [-L, 0.76]], col); p.part([[L - 0.1, 0.62], [L + 0.85, 0.42], [L + 0.88, 0.48], [L - 0.1, 0.72]], D);  // rangka + batang tarik
  p.part([[-1.35, 0.76], [1.35, 0.76], [1.35, 0.81], [-1.35, 0.81]], "#5a4e38", { clean: true });                                         // lantai papan kru
  for (const x of [-L + 0.15, L - 0.15]) { p.line([[x, 0.06], [x, 0.6]], "#23231d", 0.045); p.part([[x - 0.14, 0], [x + 0.14, 0], [x + 0.11, 0.06], [x - 0.11, 0.06]], "#2a2a22", { clean: true }); }
  for (const x of [-(L - 0.65), L - 0.65]) { p.part([[x - wr - 0.08, wr + 0.02], [x + wr + 0.08, wr + 0.02], [x + wr * 0.7, wr + 0.2], [x - wr * 0.7, wr + 0.2]], D); p.wheel(x, wr + 0.04, wr, 0, "disc", "#454c32"); }
  p.o.push(<path key={p.k()} d={pp([[-L, 0.0], [L, 0.0], [L, 0.8], [-L, 0.8]])} fill="url(#rl-mud)" opacity={0.45} />);
}
function k72(p: Pen, g: G, col: string, big = false) {
  const D = dk(col, 0.3), L = big ? 2.65 : 2.4, ph = big ? 1.55 : 1.4, s = big ? 1.12 : 1;
  zu7(p, g, col, L, big ? 0.45 : 0.42);
  p.part([[-0.38, 0.81], [0.38, 0.81], [0.28, 1.15], [-0.28, 1.15]], col);
  trav(p, 0, g, (q) => {
    for (const sx of [-1, 1]) { q.part([[sx * 0.62 - 0.17, 1.0], [sx * 0.62 + 0.17, 1.0], [sx * 0.62 + 0.15, 1.06], [sx * 0.62 - 0.15, 1.06]], "#2a2a22", { clean: true }); q.line([[sx * 0.62, 1.0], [sx * 0.2, 1.2]], D, 0.035); }
    q.part([[-0.5, 1.15], [0.45, 1.15], [0.32, ph - 0.02], [-0.36, ph]], col); q.ring(-0.3, 1.3, 0.1, 0.022);
    q.group(gunXf(0.05, ph, g.el, g.fire * 0.08 * s), (r) => {
      r.part([[-0.5 * s, -0.17], [0.4 * s, -0.17], [0.4 * s, -0.07], [-0.5 * s, -0.07]], D);
      r.part([[-0.78 * s, -0.11], [0.36 * s, -0.11], [0.36 * s, 0.15], [-0.68 * s, 0.17], [-0.78 * s, 0.06]], METAL);
      r.part([[-0.36 * s, 0.15], [-0.08 * s, 0.15], [-0.08 * s, 0.46 * s], [-0.36 * s, 0.46 * s]], dk(col, 0.15));                       // pemandu klip (isi dari atas)
      for (let i = 0; i < 4; i++) r.part([[-0.33 * s + i * 0.065 * s, 0.4 * s], [-0.29 * s + i * 0.065 * s, 0.4 * s], [-0.29 * s + i * 0.065 * s, 0.6 * s], [-0.33 * s + i * 0.065 * s, 0.6 * s]], "#b58f45", { clean: true, sw: 0.008 });
      if (!big) { r.line([[-0.55, 0.17], [-0.55, 0.5]], "#23231d", 0.02); r.line([[-0.78, 0.48], [-0.38, 0.48], [-0.38, 0.84], [-0.78, 0.84], [-0.78, 0.48]], "#23231d", 0.018);
        for (let i = 1; i < 4; i++) { r.line([[-0.78 + i * 0.1, 0.48], [-0.78 + i * 0.1, 0.84]], "#23231d", 0.008); r.line([[-0.78, 0.48 + i * 0.09], [-0.38, 0.48 + i * 0.09]], "#23231d", 0.008); } }
      else { r.part([[-0.6, 0.17], [-0.42, 0.17], [-0.42, 0.34], [-0.6, 0.34]], "#22221c", { clean: true }); r.ring(-0.51, 0.42, 0.08, 0.015); }
      const bl = big ? 2.75 : 2.2; r.cyl(0.36 * s, 0.82 * s, 0, 0.055 * s, 0.05 * s); r.cyl(0.82 * s, bl, 0, 0.034 * s, 0.03 * s); r.cyl(bl, bl + 0.17, 0, 0.044 * s, 0.054 * s);
      flash(r, bl + 0.22, 0, g.fire, big ? 1.4 : 1.1);
    });
  });
}
function k52(p: Pen, g: G, col: string) {
  const D = dk(col, 0.32);
  p.part([[-0.1, 0.46], [0.1, 0.46], [0.45, 0.05], [-0.45, 0.05]], dk(col, 0.42), { clean: true });
  p.part([[-2.75, 0.28], [-0.55, 0.5], [0.55, 0.5], [2.75, 0.28], [2.75, 0.16], [0.55, 0.3], [-0.55, 0.3], [-2.75, 0.16]], col);
  for (const x of [-2.65, 2.65, 0]) { p.line([[x, 0.05], [x, 0.34]], "#23231d", 0.05); p.part([[x - 0.17, 0], [x + 0.17, 0], [x + 0.14, 0.06], [x - 0.14, 0.06]], "#2a2a22", { clean: true }); }
  for (const x of [-2.1, 2.1]) p.wheel(x, 0.52, 0.45, 0, "disc", "#454c32");                                                            // roda (diangkat dari tanah)
  p.part([[-0.55, 0.5], [0.55, 0.5], [0.4, 1.2], [-0.4, 1.2]], col);
  trav(p, 0, g, (q) => {
    q.part([[-0.9, 1.2], [0.7, 1.2], [0.6, 1.62], [0.22, 2.0], [-0.45, 2.02], [-0.9, 1.6]], col);
    q.part([[-1.3, 1.25], [-0.92, 1.25], [-0.92, 1.62], [-1.3, 1.62]], D); q.ring(-0.68, 1.38, 0.14, 0.026); q.ring(0.36, 1.4, 0.13, 0.026);
    for (const x of [0.5, 0.64]) q.part([[x - 0.045, 1.25], [x + 0.045, 1.25], [x + 0.045, 1.92], [x - 0.045, 1.92]], D);  // penyeimbang tegak
    q.group(gunXf(0, 1.85, g.el, g.fire * 0.32), (r) => {
      r.part([[-1.0, -0.19], [1.3, -0.19], [1.3, -0.06], [-1.0, -0.06]], D);
      r.cyl(-0.8, 1.55, 0.15, 0.062, 0.058, dk(col, 0.08));
      r.cyl(-0.9, 1.6, 0, 0.075, 0.068); r.cyl(1.6, 3.78, 0, 0.06, 0.055); r.cyl(3.74, 3.86, 0, 0.068, 0.068);
      r.part([[-1.35, -0.14], [-0.9, -0.14], [-0.9, 0.14], [-1.35, 0.14]], METAL); r.part([[-1.62, -0.06], [-1.35, -0.06], [-1.35, 0.0], [-1.62, 0.0]], dk(col, 0.15));
      flash(r, 3.92, 0, g.fire, 2.2);
    });
  });
}
function dshk(p: Pen, g: G, col: string) {
  const D = dk(col, 0.3);
  p.part([[-0.04, 1.0], [0.04, 1.0], [0.8, 0.04], [0.72, 0.0]], col); p.part([[-0.04, 1.0], [0.04, 1.0], [-0.55, 0.0], [-0.63, 0.04]], col);   // kaki tripod
  p.part([[-0.03, 0.98], [0.03, 0.98], [-0.12, 0.02], [-0.18, 0.04]], dk(col, 0.2));
  for (const x of [0.76, -0.59, -0.15]) p.part([[x - 0.09, 0], [x + 0.09, 0], [x + 0.07, 0.04], [x - 0.07, 0.04]], "#2a2a22", { clean: true });
  p.part([[-0.06, 0.95], [0.06, 0.95], [0.05, 1.36], [-0.05, 1.36]], D);                                                                   // tiang putar
  trav(p, 0, g, (q) => {
    q.part([[-0.42, 0.98], [-0.12, 0.98], [-0.12, 1.2], [-0.42, 1.2]], col);                                                              // kotak sabuk peluru 50 butir
    q.group(gunXf(0, 1.4, g.el, g.fire * 0.04), (r) => {
      r.part([[-0.58, -0.06], [0.06, -0.06], [0.06, 0.08], [-0.05, 0.12], [-0.5, 0.12], [-0.58, 0.07]], METAL);
      r.line([[-0.2, -0.06], [-0.35, -0.3], [-0.27, -0.42]], "#4a4436", 0.025);                                                             // sabuk ke kotak
      r.line([[-0.6, 0.06], [-0.68, 0.12]], METAL, 0.025); r.line([[-0.6, -0.03], [-0.68, -0.09]], METAL, 0.025);                            // pegangan sekop
      r.cyl(0.06, 1.12, 0, 0.022, 0.02); for (let i = 0; i < 13; i++) r.line([[0.1 + i * 0.04, -0.042], [0.1 + i * 0.04, 0.042]], "#3a3b34", 0.016);  // sirip pendingin
      r.cyl(1.12, 1.22, 0, 0.032, 0.032); r.line([[0.25, 0.04], [0.25, 0.22]], METAL, 0.012); r.ring(0.25, 0.3, 0.1, 0.012, "#2a2a24"); r.ring(0.25, 0.3, 0.05, 0.008, "#2a2a24");
      r.part([[-0.24, 0.12], [-0.18, 0.12], [-0.18, 0.18], [-0.24, 0.18]], METAL, { clean: true });
      flash(r, 1.26, 0, g.fire, 0.55);
    });
  });
}
function m17(p: Pen, g: G, col: string) {
  const D = dk(col, 0.3);
  halftrackGear(p, g.rot, [-2.15, -1.7, -1.3, -0.85], 0.27, 0.3, [-2.78, 0.45, 0.28], [-0.38, 0.48, 0.32], [[-3.08, 0.5], [-2.75, 0.04], [-0.42, 0.04], [-0.06, 0.48], [-0.38, 0.8], [-2.8, 0.76]]);
  p.wheel(2.15, 0.46, 0.46, g.rot, "disc", "#4b4c3a"); p.cyl(2.85, 3.05, 0.7, 0.17, 0.17, "#3a3a32");                                     // roda depan + rol bumper
  p.part([[1.55, 0.8], [1.68, 1.0], [2.68, 1.0], [2.8, 0.8], [2.6, 0.9], [1.75, 0.9]], D);
  p.part([[-3.08, 0.78], [0.38, 0.78], [0.38, 1.76], [-3.08, 1.76]], col, { rim: true }); p.rivets(-3.0, 0.3, 1.7, 18);                   // bak lapis baja
  p.part([[0.38, 0.95], [2.55, 0.98], [2.78, 1.15], [2.72, 1.48], [0.38, 1.52]], col);
  for (let i = 0; i < 6; i++) p.line([[2.45 - i * 0.07, 1.02], [2.6 - i * 0.07, 1.45]], dk(col, 0.45), 0.02);                             // kisi radiator
  p.part([[0.3, 1.76], [0.48, 1.76], [0.55, 2.02], [0.4, 2.02]], D); p.part([[-0.42, 1.12], [0.32, 1.12], [0.32, 1.7], [-0.42, 1.7]], dk(col, 0.1));  // pelat kaca lipat / pintu
  p.part([[-2.2, 1.0], [-1.96, 1.0], [-1.96, 1.24], [-2.2, 1.24]], col, { flat: true, clean: true, sw: 0 });
  const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.07 : 0.17; return [-2.35 + Math.cos(a) * r, 1.3 + Math.sin(a) * r]; });
  p.part(star, "#a8352a", { clean: true, sw: 0.01 });
  p.o.push(<text key={p.k()} x={-1.85} y={-1.12} fontSize={0.32} fill={p.burnt("#e8e4d6")} fontFamily="DejaVu Sans" opacity={0.9}>02</text>);
  p.o.push(<path key={p.k()} d={pp([[-3.1, 0.4], [3.0, 0.4], [3.0, 1.0], [-3.1, 1.0]])} fill="url(#rl-mud)" opacity={0.55} />);
  trav(p, -1.5, g, (q) => {
    q.part([[-2.05, 1.76], [-0.95, 1.76], [-0.98, 2.05], [-2.02, 2.05]], D);                                                              // dasar kubah Maxson M45
    q.group(gunXf(-1.5, 2.28, g.el, g.fire * 0.04), (r) => {
      for (const [yo, far] of [[0.11, true], [-0.11, true], [0.11, false], [-0.11, false]] as [number, boolean][]) { const s = far ? 0.06 : 0;
        r.cyl(0.18 + s, 1.3 + s, yo, 0.024, 0.021, far ? dk(METAL, 0.3) : METAL); r.cyl(0.18 + s, 0.42 + s, yo, 0.035, 0.035, far ? dk(METAL, 0.3) : METAL); if (!far) flash(r, 1.34, yo, g.fire, 0.6); }
      r.part([[-0.55, -0.24], [0.2, -0.24], [0.2, 0.26], [-0.55, 0.26]], col, { rim: true }); r.rivets(-0.5, 0.15, 0.2, 5);              // peti amunisi + dudukan
    });
    q.part([[-1.18, 2.05], [-0.98, 2.05], [-0.95, 2.6], [-1.15, 2.62]], col);                                                             // pelindung penembak
  });
}

/** render satu unit AA. `rot` = jarak tempuh roda (m) untuk kendaraan bergerak. */
export function AAUnit({ kind, aim = 45, fire = 0, dead = false, rot = 0, uid = "aa" }: { kind: AAKind; aim?: number; fire?: number; dead?: boolean; rot?: number; uid?: string }) {
  const info = AA_INFO[kind], up = ((aim % 360) + 540) % 360 - 180;   // (-180, 180]
  const flip = Math.abs(up) > 90, raw = !flip ? up : up > 0 ? 180 - up : -180 - up, el = Math.max(info.el[0], Math.min(info.el[1], raw));
  const p = new Pen((c) => dead ? mixHex(c, "#1d1a16", 0.82) : c, uid), g: G = { el, flip, fire: dead ? 0 : fire, rot };
  const col = info.side === "sov" ? (kind === "m17" ? OD : SOV) : (kind === "moebelwagen" || kind === "wirbelwind" ? DGELB : GER);
  ({ flak38: () => { triBase(p, 1.15, 0.45, col); flak38Up(p, 0, 0.47, g, col); }, flakvierling: () => { triBase(p, 1.45, 0.5, col); flak38Up(p, 0, 0.52, g, col, true); },
    flak37: () => { triBase(p, 1.6, 0.5, col); flak37Up(p, 0, 0.52, g, col); }, flak88: () => flak88(p, g, col), sdkfz10_4: () => sdkfz10(p, g, col), sdkfz7_1: () => sdkfz7(p, g, col),
    moebelwagen: () => moebelwagen(p, g, col), wirbelwind: () => wirbelwind(p, g, col), k72: () => k72(p, g, col), k61: () => k72(p, g, col, true), k52: () => k52(p, g, col),
    dshk: () => dshk(p, g, col), m17: () => m17(p, g, col) } as Record<AAKind, () => void>)[kind]();
  return <g transform={`rotate(${dead ? 3 : 0})`}><defs><linearGradient id="aa-cyl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.05} /><stop offset="0.28" stopColor="#fff6dc" stopOpacity={0.42} />
    <stop offset="0.5" stopColor="#fff6dc" stopOpacity={0.05} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient></defs>{p.o}</g>;
}
