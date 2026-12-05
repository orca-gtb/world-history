// lab/v4/artillery — mesin artileri parametrik (LAB SAJA, belum di produksi).
// Satu spec angka per meriam (cm, tampak samping, x ke arah moncong, y ke atas, asal = tanah di bawah as roda) -> siluet SVG datar
// berwarna faksi, dengan bagian bergerak: elevasi laras, recoil laras, lompatan kecil meriam ringan, kilatan + asap moncong.
// Lambang: hanya di posisi spec.mark (kendaraan); meriam tarik umumnya tanpa lambang. Jerman = Balkenkreuz (pilihan Nanda 5 Des 2026), tanpa swastika/rune/elang.
import React from "react";
import { BM13View } from "./bm13";

export type Side = "de" | "su" | "al" | "uk";   // al = Sekutu/US
export type WheelType = "spoke" | "holes" | "tyre" | "cast" | "disc";
export type Cyl = { off: number; x0: number; len: number; d: number };            // silinder (recuperator/rem recoil) di bingkai laras, TIDAK ikut recoil
export type Spec = {
  id: string; name: string; side: Side; cal: string; role: string;
  wheel?: { r: number; type: WheelType; n?: number; x?: number };            // as roda di x (default 0)
  carriage: "split" | "box" | "cruciform" | "platform" | "tracked";
  trail?: { x0: number; h0: number; x1: number; th: number; spade?: number };  // dari dekat as ke ujung (sekop), tampak samping (sudah terproyeksi)
  lower?: number[][];                                                         // poligon badan bawah / kereta (cm)
  base?: { x0: number; x1: number; h: number; feet?: number[] };             // cruciform/platform: balok dasar + kaki
  trunnion: [number, number];                                                 // poros elevasi (x, tinggi)
  cradle: { x0: number; x1: number; h: number; y?: number };                 // blok buaian di bingkai laras (tidak recoil)
  barrel: { bk: number; L: number; d0: number; d1: number; breech: number; bh: number; brake?: { l: number; d: number }; my?: number };
  cyls?: Cyl[];
  shield?: number[][];                                                        // poligon perisai (bingkai kereta, tidak berputar)
  tubes?: { n: number; d: number; len: number };                              // peluncur roket (Nebelwerfer)
  track?: { x0: number; x1: number; h: number; n: number };                   // B-4
  extras?: number[][][];                                                      // poligon tambahan statis (dudukan, alat bidik, dll.)
  custom?: "bm13";                                                           // gambar khusus (truk BM-13N, lihat bm13.tsx)
  elev: number; elevMax: number; recoil: number; hop?: number; recoilTau?: number;
  dims: Record<string, number | string>; src: string[]; prov: string;
  mark?: false | [number, number, number];   // posisi lambang (cm, y ke atas) + radius; false = tanpa lambang
};

// Warna cat ASLI (perkiraan layar; cat era perang pudar & beda tiap pabrik, jadi ini nilai tengah, bukan kode resmi):
// Jerman Dunkelgrau RAL 7021 (standar s/d Feb 1943; sesudahnya Dunkelgelb), Soviet "4BO" hijau pelindung,
// US Olive Drab No. 9 (lusterless OD), Inggris SCC No. 2 cokelat (1941–44; sejak 1944 SCC No. 15 olive drab).
export const TINT: Record<Side, { fill: string; dark: string; hi: string; tyre: string }> = {
  de: { fill: "#454b50", dark: "#2a2e32", hi: "#858d94", tyre: "#16181b" },   // Dunkelgrau
  su: { fill: "#4f5b36", dark: "#323a22", hi: "#8f9b6b", tyre: "#191a14" },   // 4BO
  al: { fill: "#4e4b31", dark: "#312f1f", hi: "#8d8860", tyre: "#17160f" },   // US OD No. 9
  uk: { fill: "#544a37", dark: "#362f22", hi: "#918368", tyre: "#18150f" },   // SCC No. 2
};

/** Lambang pengenal faksi. Soviet: bintang merah (tepi putih tipis); US: bintang putih dalam lingkaran (pola 1944);
 *  Inggris: roundel merah-putih-biru (pola tentara 1940–42; sejak 1943–44 kendaraan Inggris juga memakai bintang putih Sekutu).
 *  Jerman: Balkenkreuz inti hitam + sayap putih (pilihan Nanda 5 Des 2026; standar Apr 1940–1945). Tetap TANPA swastika/rune SS/elang.
 *  cx,cy dalam koordinat SVG (y ke bawah). */
export const Insignia: React.FC<{ side: Side; cx: number; cy: number; r: number; era?: "early" | "late" }> = ({ side, cx, cy, r, era = "late" }) => {
  const star = (R: number) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.382 : R; return `${F(cx + Math.cos(a) * rr)},${F(cy + Math.sin(a) * rr)}`; }).join(" ");
  if (side === "su") return <polygon points={star(r)} fill="#b3221c" stroke="#f1ece0" strokeWidth={F(r * 0.09)} strokeLinejoin="miter" />;
  if (side === "al" || (side === "uk" && era === "late")) return <g>
    <circle cx={F(cx)} cy={F(cy)} r={F(r * 1.18)} fill="none" stroke="#ecebe4" strokeWidth={F(r * 0.13)} />
    <polygon points={star(r * 0.98)} fill="#ecebe4" /></g>;
  if (side === "de") return <DeInsignia kind="balken" cx={cx} cy={cy} r={r} />;
  if (side === "uk") return <g><circle cx={F(cx)} cy={F(cy)} r={F(r)} fill="#22356e" /><circle cx={F(cx)} cy={F(cy)} r={F(r * 0.66)} fill="#ecebe4" /><circle cx={F(cx)} cy={F(cy)} r={F(r * 0.33)} fill="#b3221c" /></g>;
  return null;
};

/** Opsi penanda Jerman (lab, untuk dipilih Nanda 5 Des 2026; TANPA swastika/rune/elang):
 *  balken39 = salib putih polos (Polandia 1939) · balken = inti hitam + sayap putih (standar Apr 1940–1945) · balkenLate = garis putih saja tanpa inti (akhir perang)
 *  eisernes = Eisernes Kreuz lengan melebar (pola PD I/medali, BUKAN penanda kendaraan PD II) · div1pz = daun ek putih 1. Panzer-Division · divGD = helm putih Großdeutschland */
export type DeMark = "balken39" | "balken" | "balkenLate" | "eisernes" | "div1pz" | "divGD";
export const DeInsignia: React.FC<{ kind: DeMark; cx: number; cy: number; r: number }> = ({ kind, cx, cy, r }) => {
  const W = "#ecebe4", K = "#1b1b1b";
  const plus = (a: number, w: number) => `M${F(cx - w)},${F(cy - a)} H${F(cx + w)} V${F(cy - w)} H${F(cx + a)} V${F(cy + w)} H${F(cx + w)} V${F(cy + a)} H${F(cx - w)} V${F(cy + w)} H${F(cx - a)} V${F(cy - w)} H${F(cx - w)} Z`;
  if (kind === "balken39") return <path d={plus(r, r * 0.2)} fill={W} />;
  if (kind === "balken") return <g><path d={plus(r, r * 0.42)} fill={W} /><path d={plus(r * 0.86, r * 0.2)} fill={K} /></g>;
  if (kind === "balkenLate") return <g><path d={plus(r, r * 0.42)} fill="none" stroke={W} strokeWidth={F(r * 0.09)} /></g>;
  if (kind === "eisernes") {   // cross pattée: lengan melebar ke ujung
    const arm = (rot: number) => { const a = r, n = r * 0.18, f = r * 0.5; return <path key={rot} d={`M${F(cx - n)},${F(cy)} L${F(cx - f)},${F(cy - a)} H${F(cx + f)} L${F(cx + n)},${F(cy)} Z`} transform={`rotate(${rot},${F(cx)},${F(cy)})`} />; };
    return <g><g fill={W} transform={`translate(${F(cx)},${F(cy)}) scale(1.16) translate(${F(-cx)},${F(-cy)})`}>{[0, 90, 180, 270].map(arm)}</g><g fill={K}>{[0, 90, 180, 270].map(arm)}</g></g>;
  }
  if (kind === "div1pz") {     // daun ek: helai bergelombang + tangkai
    const L = r * 1.0, lobes = 4; let d = `M${F(cx)},${F(cy + L)}`;
    for (let i = 0; i <= lobes; i++) { const y = cy + L - (2 * L) * (i / lobes); d += ` Q${F(cx + r * (0.62 + 0.1 * (i % 2)))},${F(y - L / lobes * 0.5)} ${F(cx + r * 0.18)},${F(y - L / lobes)}`; }
    for (let i = lobes; i >= 0; i--) { const y = cy + L - (2 * L) * (i / lobes); d += ` Q${F(cx - r * (0.62 + 0.1 * (i % 2)))},${F(y - L / lobes * 0.5)} ${F(cx - r * 0.18)},${F(y)}`; }
    return <g transform={`rotate(-20,${F(cx)},${F(cy)})`}><path d={d + " Z"} fill={W} /><line x1={F(cx)} y1={F(cy + L)} x2={F(cx)} y2={F(cy + L * 1.35)} stroke={W} strokeWidth={F(r * 0.1)} strokeLinecap="round" /><line x1={F(cx)} y1={F(cy + L)} x2={F(cx)} y2={F(cy - L * 0.85)} stroke="#555" strokeWidth={F(r * 0.04)} opacity={0.5} /></g>;
  }
  // divGD: garis luar helm baja M35 tampak samping (putih)
  const s = r / 50;
  const P = (x: number, y: number) => `${F(cx + x * s)},${F(cy + y * s)}`;
  return <path d={`M${P(-52, 22)} L${P(-44, 18)} Q${P(-46, -38)} ${P(0, -42)} Q${P(44, -40)} ${P(46, 8)} L${P(56, 14)} L${P(56, 22)} L${P(40, 20)} Q${P(0, 26)} ${P(-44, 28)} Z`} fill="none" stroke={W} strokeWidth={F(r * 0.11)} strokeLinejoin="round" />;
};

const F = (n: number) => Math.round(n * 10) / 10;
const pts = (p: number[][]) => p.map((q) => `${F(q[0])},${F(-q[1])}`).join(" ");
const D = Math.PI / 180;

/** Keadaan animasi meriam pada waktu t (detik) diberikan daftar waktu tembak. */
export function gunState(S: Spec, t: number, fires: number[] = [], elev?: number) {
  let rec = 0, hop = 0, flash = 0, since = 1e9;
  for (const f of fires) { const dt = t - f; if (dt >= 0 && dt < since) since = dt; }
  if (since < 1e8) {
    const tau = S.recoilTau ?? 0.45;
    rec = since < 0.05 ? S.recoil * Math.sqrt(since / 0.05) : since < 0.18 ? S.recoil : S.recoil * Math.exp(-(since - 0.18) / tau) * (1 - Math.min(1, (since - 0.18) / (tau * 6)));
    if (S.hop && since < 0.35) hop = S.hop * Math.sin(Math.PI * since / 0.35);
    flash = since < 0.09 ? 1 - since / 0.09 : 0;
  }
  return { rec, hop, flash, since, elev: elev ?? S.elev };
}

/** titik di bingkai laras -> koordinat dunia (cm, y ke atas) */
export const barrelPt = (S: Spec, elev: number, x: number, y: number): [number, number] => {
  const [tx, th] = S.trunnion, c = Math.cos(elev * D), s = Math.sin(elev * D);
  return [tx + x * c - y * s, th + x * s + y * c];
};
export const muzzle = (S: Spec, elev: number, rec = 0) => barrelPt(S, elev, S.barrel.L - S.barrel.bk - rec, S.barrel.my ?? 0);

const Wheel: React.FC<{ x: number; r: number; type: WheelType; n: number; c: typeof TINT.de; far?: boolean }> = ({ x, r, type, n, c, far }) => {
  const body = far ? c.dark : c.fill, tyreW = type === "tyre" ? r * 0.24 : type === "spoke" ? r * 0.08 : r * 0.12;
  const sp = Array.from({ length: n }, (_, i) => i * 360 / n);
  return (
    <g transform={`translate(${F(x)},${F(-r)})`}>
      <circle r={r} fill={c.tyre} />
      <circle r={r - tyreW} fill={body} />
      {type === "spoke" && <><circle r={r - tyreW * 1.9} fill={c.tyre} opacity={0.85} />{sp.map((a) => <rect key={a} x={-r * 0.035} y={0} width={r * 0.07} height={r - tyreW * 1.6} fill={body} transform={`rotate(${a})`} />)}</>}
      {(type === "holes" || type === "cast") && sp.map((a) => <ellipse key={a} cx={0} cy={-(r - tyreW) * 0.58} rx={r * (type === "cast" ? 0.1 : 0.12)} ry={r * (type === "cast" ? 0.16 : 0.19)} fill={c.tyre} opacity={0.8} transform={`rotate(${a})`} />)}
      {type === "tyre" && <><circle r={(r - tyreW) * 0.62} fill="none" stroke={c.hi} strokeWidth={r * 0.03} opacity={0.5} />{sp.map((a) => <circle key={a} cx={0} cy={-(r - tyreW) * 0.42} r={r * 0.07} fill={c.tyre} opacity={0.75} transform={`rotate(${a})`} />)}</>}
      {type === "disc" && <circle r={(r - tyreW) * 0.7} fill="none" stroke={c.hi} strokeWidth={r * 0.03} opacity={0.45} />}
      <circle r={r * 0.17} fill={c.hi} opacity={0.55} /><circle r={r * 0.08} fill={c.dark} />
    </g>);
};

/** Tampilan meriam. Koordinat SVG: 1 unit = 1 cm, y SVG = -tinggi. Pakai transform luar untuk posisi/skala. */
/** Lambang hanya kalau spec menyebut posisi (S.mark). Meriam tarik Soviet/Jerman umumnya TIDAK berlambang di foto era perang,
 *  jadi default kosong; lambang dipakai di kendaraan (truk, traktor, tank). Dipaksa tampil di lembar referensi lewat prop forceMark. */
function markPos(S: Spec): [number, number, number] | null {
  if (!S.mark) return null;
  return S.mark;
}

export const GunView: React.FC<{ S: Spec; t?: number; fires?: number[]; elev?: number; flip?: boolean; showFlash?: boolean; loaded?: number; side?: Side; era?: "early" | "late" }> = ({ S: S0, t = 0, fires = [], elev, showFlash = true, loaded, side, era }) => {
  const S = side ? { ...S0, side } : S0;
  const c = TINT[S.side], st = gunState(S, t, fires, elev), e = st.elev, B = S.barrel;
  if (S.custom === "bm13") return <BM13View S={S} c={c} elev={e} loaded={loaded} />;
  const mk = markPos(S);
  const bp = (x: number, y: number) => barrelPt(S, e, x, y);
  const rectB = (x0: number, x1: number, y0: number, y1: number) => [bp(x0, y0), bp(x1, y0), bp(x1, y1), bp(x0, y1)];
  const r0 = -B.bk - st.rec;                                       // ujung belakang laras (ikut recoil)
  const tube: number[][] = [bp(r0 + B.breech, B.d0 / 2), bp(r0 + B.L, B.d1 / 2), bp(r0 + B.L, -B.d1 / 2), bp(r0 + B.breech, -B.d0 / 2)];
  const W = S.wheel, wx = W?.x ?? 0;
  const tr = S.trail;
  const trailPoly = tr && [[tr.x0, tr.h0 + tr.th / 2], [tr.x1 + 12, tr.th * 0.9], [tr.x1, tr.th * 0.6], [tr.x1, 0], [tr.x0 + 10, tr.h0 - tr.th / 2]];
  const spade = tr && [[tr.x1 + 4, tr.th * 0.8], [tr.x1 - 6, tr.th * 1.3], [tr.x1 - 12, -(tr.spade ?? 18) * 0.2], [tr.x1 - 2, -(tr.spade ?? 18)], [tr.x1 + 6, 0]];
  const mz = muzzle(S, e, st.rec);
  return (
    <g transform={`translate(0,${F(-st.hop)})`}>
      {/* roda jauh (sedikit di belakang, lebih gelap) */}
      {W && <Wheel x={wx - W.r * 0.06} r={W.r} type={W.type} n={W.n ?? 8} c={c} far />}
      {S.track && <g>
        <rect x={S.track.x0} y={-S.track.h} width={S.track.x1 - S.track.x0} height={S.track.h} rx={S.track.h / 2} fill={c.tyre} />
        <rect x={S.track.x0 + 6} y={-S.track.h + 6} width={S.track.x1 - S.track.x0 - 12} height={S.track.h - 12} rx={(S.track.h - 12) / 2} fill={c.dark} />
        {Array.from({ length: S.track.n }, (_, i) => { const x = S.track!.x0 + S.track!.h / 2 + i * ((S.track!.x1 - S.track!.x0 - S.track!.h) / (S.track!.n - 1)); return <circle key={i} cx={x} cy={-S.track!.h * 0.42} r={S.track!.h * 0.3} fill={c.fill} />; })}
      </g>}
      {trailPoly && <polygon points={pts(trailPoly)} fill={c.fill} />}
      {spade && <polygon points={pts(spade)} fill={c.dark} />}
      {S.base && <g><rect x={S.base.x0} y={-S.base.h - 9} width={S.base.x1 - S.base.x0} height={9} fill={c.fill} />
        {(S.base.feet ?? []).map((x, i) => <rect key={i} x={x - 9} y={-S.base!.h - 2} width={18} height={S.base!.h + 2} fill={c.dark} />)}</g>}
      {S.lower && <polygon points={pts(S.lower)} fill={c.fill} />}
      {(S.extras ?? []).map((p, i) => <polygon key={i} points={pts(p)} fill={c.fill} />)}
      {/* silinder di bawah laras */}
      {(S.cyls ?? []).filter((q) => q.off < 0).map((q, i) => <polygon key={"cb" + i} points={pts(rectB(q.x0, q.x0 + q.len, q.off - q.d / 2, q.off + q.d / 2))} fill={c.fill} />)}
      {/* buaian */}
      <polygon points={pts(rectB(S.cradle.x0, S.cradle.x1, (S.cradle.y ?? 0) - S.cradle.h / 2, (S.cradle.y ?? 0) + S.cradle.h / 2))} fill={c.fill} />
      {/* laras + sungsang (ikut recoil) */}
      {S.tubes ? Array.from({ length: S.tubes.n }, (_, i) => { const off = (i - (S.tubes!.n - 1) / 2) * S.tubes!.d * 0.98, x0 = -B.bk + (i % 2) * 6;
        return <g key={i}><polygon points={pts(rectB(x0, x0 + S.tubes!.len, off - S.tubes!.d / 2, off + S.tubes!.d / 2))} fill={c.fill} stroke={c.dark} strokeWidth={1.6} />
          <polygon points={pts(rectB(x0 + S.tubes!.len - 4, x0 + S.tubes!.len, off - S.tubes!.d / 2 + 2, off + S.tubes!.d / 2 - 2))} fill={c.dark} /></g>; })
        : <g>
          <polygon points={pts(tube)} fill={c.fill} />
          <polygon points={pts(rectB(r0, r0 + B.breech, -B.bh / 2, B.bh / 2))} fill={c.fill} />
          {B.brake && <polygon points={pts(rectB(r0 + B.L - B.brake.l, r0 + B.L, -B.brake.d / 2, B.brake.d / 2))} fill={c.fill} />}
          {B.brake && <polygon points={pts(rectB(r0 + B.L - B.brake.l * 0.62, r0 + B.L - B.brake.l * 0.38, -B.brake.d / 2, B.brake.d / 2))} fill={c.dark} />}
          <polyline points={pts([bp(r0 + B.breech + 4, B.d0 / 2 - 1.5), bp(r0 + B.L - (B.brake?.l ?? 0) - 4, B.d1 / 2 - 1.5)])} stroke={c.hi} strokeWidth={1.2} fill="none" opacity={0.5} />
        </g>}
      {/* silinder di atas laras */}
      {(S.cyls ?? []).filter((q) => q.off >= 0).map((q, i) => <g key={"ca" + i}><polygon points={pts(rectB(q.x0, q.x0 + q.len, q.off - q.d / 2, q.off + q.d / 2))} fill={c.fill} />
        <polyline points={pts([bp(q.x0 + 3, q.off + q.d / 2 - 1.2), bp(q.x0 + q.len - 3, q.off + q.d / 2 - 1.2)])} stroke={c.hi} strokeWidth={1} opacity={0.45} fill="none" /></g>)}
      {S.shield && <g><polygon points={pts(S.shield)} fill={c.fill} /><polyline points={pts(S.shield.slice(0, 2))} stroke={c.hi} strokeWidth={1.4} opacity={0.5} fill="none" /></g>}
      {mk && <Insignia side={S.side} cx={mk[0]} cy={-mk[1]} r={mk[2]} era={era} />}
      {W && <Wheel x={wx} r={W.r} type={W.type} n={W.n ?? 8} c={c} />}
      {showFlash && st.flash > 0 && <g transform={`translate(${F(mz[0])},${F(-mz[1])}) rotate(${F(-e)})`} opacity={st.flash}>
        <circle r={B.d1 * 2.6} fill="#ffcf73" opacity={0.35} /><path d={`M0,0 L${B.d1 * 3},${-B.d1 * 1.4} L${B.d1 * 2},${-B.d1 * 0.3} L${B.d1 * 6},0 L${B.d1 * 2},${B.d1 * 0.3} L${B.d1 * 3},${B.d1 * 1.4} Z`} fill="#fff0c0" /></g>}
    </g>);
};

/** Asap moncong / backblast sederhana (lingkaran mengembang memudar). Deterministik dari seed. */
export const Smoke: React.FC<{ x: number; y: number; since: number; size: number; drift?: number; seed?: number; color?: string }> = ({ x, y, since, size, drift = 30, seed = 1, color = "#cfc6b4" }) => {
  if (since < 0 || since > 3.2) return null;
  const n = 7, out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const h = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453, rnd = h - Math.floor(h), a = i / n * Math.PI * 2;
    const k = 1 - Math.exp(-since * 2.4), rr = size * (0.4 + 0.9 * k) * (0.7 + 0.5 * rnd);
    out.push(<circle key={i} cx={F(x + Math.cos(a) * size * 0.8 * k + drift * since)} cy={F(-(y + Math.sin(a) * size * 0.5 * k + 14 * since))} r={F(rr)} fill={color} opacity={F(Math.max(0, 0.55 * (1 - since / 3.2)))} />);
  }
  return <g>{out}</g>;
};
