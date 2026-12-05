// lab/v4/infantry/man_draw.tsx — gambar prajurit rig MAN (lab v4). Kulit (wajah, telinga, leher, tangan) dipisah dari warna seragam.
import React from "react";
import { type V, add, mixHex } from "../../../src/ww2/v2/math";
import { WEAPON_ART } from "../../../src/ww2/v2/weapons2";
import { type Body, type Part, WOUND_AT, dv, segRot, rotS, upv, frv } from "./man";
import { Insignia } from "../artillery/gun";

export type Kit = {
  side: "de" | "su"; tunic: string; trousers: string; helmet: string; boots: string; gear: string; strap: string; skin: string;
  coat?: boolean; profile: [number, number, number][];
};
const PRO_DE: Kit["profile"] = [[-6, -11.4, 12], [3, -11, 11.6], [14, -10, 11], [30, -12, 13.8], [44, -13, 14.2], [53, -10, 11]];
const PRO_SU: Kit["profile"] = [[-15, -13.6, 14.4], [-4, -12.6, 12.6], [14, -11, 12], [30, -13, 14.6], [44, -13.6, 14.8], [53, -10, 11.2]];
const PRO_COAT: Kit["profile"] = [[-40, -15.5, 17.5], [-20, -14, 15], [-4, -12.8, 12.8], [14, -11.2, 12.2], [30, -13.2, 14.8], [44, -13.8, 15], [53, -10.2, 11.4]];
/** warna kulit: variasi per prajurit (bukan satu warna rata), dipilih dari palet ini */
export const SKIN_TONES = ["#c99a73", "#b8865e", "#d6ab86", "#a97b55", "#c48e67", "#d1a27a"];
export const KIT = {
  // Soviet: gymnastyorka/celana "khaki" hijau-cokelat, helm SSh-40 zaitun, sepatu bot kirza cokelat tua
  su: (skin: string, coat = false): Kit => ({ side: "su", tunic: "#6d6a46", trousers: "#625f3e", helmet: "#535a37", boots: "#2e251c", gear: "#59553a", strap: "#3a3123", skin, coat, profile: coat ? PRO_COAT : PRO_SU }),
  // Jerman: feldgrau, helm abu-abu, sepatu bot panjang hitam-cokelat
  de: (skin: string): Kit => ({ side: "de", tunic: "#5b6056", trousers: "#545950", helmet: "#4f544c", boots: "#221e1a", gear: "#4b4f47", strap: "#26231f", skin, profile: PRO_DE }),
};

const F = (n: number) => Math.round(n * 10) / 10, pp = (p: V) => `${F(p[0])},${F(p[1])}`;
const poly = (pts: V[]) => "M" + pts.map(pp).join(" L") + " Z";
const smooth = (p: V[]) => { const n = p.length, m = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = "M" + pp(m(p[0], p[1])); for (let i = 1; i <= n; i++) d += ` Q${pp(p[i % n])} ${pp(m(p[i % n], p[(i + 1) % n]))}`; return d + " Z"; };
const cap = (a: V, b: V, r0: number, r1: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n: V = [-dy / l, dx / l]; const A = (p: V, r: number, s: number): V => [p[0] + n[0] * r * s, p[1] + n[1] * r * s]; return `M${pp(A(a, r0, 1))} L${pp(A(b, r1, 1))} A${r1} ${r1} 0 0 0 ${pp(A(b, r1, -1))} L${pp(A(a, r0, -1))} A${r0} ${r0} 0 0 0 ${pp(A(a, r0, 1))} Z`; };
const lerpV = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const BOOT_DE: V[] = [[-6.4, 8], [-6.7, 2], [-5.2, -4], [5.2, -4], [5.4, -1], [11, 0.5], [18.4, 4], [21, 7], [19.8, 8]];
const BOOT_SU: V[] = [[-7.2, 8], [-7.8, 2], [-6.8, -4], [6.4, -4], [6.6, -2], [11, -0.5], [17, 3], [19.6, 6.6], [19, 8]];
const HEAD: V[] = [[-8, -4], [-7, -10], [0, -12.6], [7, -10.4], [9.2, -5], [9.8, -1.6], [11.6, 2.2], [9.6, 3.6], [9.2, 5.2], [7.6, 10], [0, 10.4], [-4.6, 7.6], [-8.4, 2.2]];
const HELM_DE = (f: string, hi: string) => <g fill={f}><path d={smooth([[-13, 2], [-13.4, -7], [-7, -14], [1, -16.6], [8.6, -13.6], [11.8, -7], [13, -1], [11.4, 2.6]])} /><path d={poly([[-14, 3.4], [-21.6, 14], [-13, 15], [-4.5, 8.6], [-3, 2]])} /><path d={poly([[9.6, -2.4], [17.6, 1], [14.6, 4.8], [8, 3]])} /><path d="M-9,-9 Q0,-14.4 10,-9.6" stroke={hi} strokeWidth={0.8} fill="none" opacity={0.55} /></g>;
const HELM_SU = (f: string, hi: string) => <g fill={f}><path d={smooth([[-11.6, 1.4], [-11.8, -4.6], [-6, -10.4], [1, -12], [7.6, -9.2], [10.8, -3.8], [12, 0.8]])} /><path d={poly([[9.4, -1.8], [13.6, -0.6], [12.8, 1.6], [8.6, 1.2]])} /><path d="M-7,-8.6 Q0,-13 8,-8.6" stroke={hi} strokeWidth={0.8} fill="none" opacity={0.55} /></g>;

/** Satu prajurit dalam koordinat lokal (pinggul di 0,0, menghadap +x, sebelum refleksi guling). Dibungkus matriks guling. */
/** helm lepas (digambar terpisah di dunia, koordinat kepala lokal: pusat kubah ±(0,-6)) */
export function LooseHelmet({ kit }: { kit: Kit }) {
  const hi = mixHex(kit.tunic, "#efe6d2", 0.32);
  return <g transform="translate(0,6)">{kit.side === "de" ? HELM_DE(kit.helmet, hi) : HELM_SU(kit.helmet, hi)}{kit.side === "su" && <Insignia side="su" cx={4.4} cy={-5.6} r={2.8} />}<path d="M-11,2 Q0,6 11,2" stroke={mixHex(kit.helmet, "#000000", 0.4)} strokeWidth={1.2} fill="none" /></g>;
}
export function ManFigure({ b, kit, wounds, t, dead, noHelmet }: { b: Body; kit: Kit; wounds: { part: Part; t: number }[]; t: number; dead?: boolean; noHelmet?: boolean }) {
  const { Pt, S, Sf } = b, swap = b.s < 0;
  const dk = (c: string, k = 0.22) => mixHex(c, "#14120e", k);
  const hi = mixHex(kit.tunic, "#efe6d2", 0.32), skinD = mixHex(kit.skin, "#4a3324", 0.28);
  // sisi dekat vs jauh (tertukar saat terguling)
  const near = { col: kit.trousers, tun: kit.tunic, boot: kit.boots }, far = { col: dk(kit.trousers), tun: dk(kit.tunic), boot: dk(kit.boots, 0.3) };
  const legOf = (k: V, A: V, fa: number, th: number, sh: number, c: typeof near, key: string) => {
    const bootTop = lerpV(k, A, kit.side === "de" ? 0.28 : 0.5);
    return <g key={key}>
      <path d={cap([0, 0], k, kit.side === "su" ? 10 : 9.4, 7)} fill={c.col} />
      {kit.side === "su" && <path d={cap(lerpV([0, 0], k, 0.35), lerpV([0, 0], k, 0.85), 9.6, 8.2)} fill={c.col} />}
      <path d={cap(k, bootTop, 6.4, 6)} fill={c.col} />
      <path d={cap(bootTop, A, kit.side === "de" ? 6.6 : 6.9, 5.4)} fill={c.boot} />
      <g transform={`translate(${pp(A)}) rotate(${F(segRot(fa))})`}><path d={poly(kit.side === "de" ? BOOT_DE : BOOT_SU)} fill={c.boot} /></g>
      {void th}{void sh}
    </g>;
  };
  const armOf = (Sh: V, E: V, H: V, c: string, key: string) => <g key={key} fill={c}><path d={cap(Sh, E, 5.6, 4.6)} /><path d={cap(E, H, 4.6, 3.6)} /></g>;
  const hand = (H: V, key: string, d = false) => <circle key={key} cx={F(H[0])} cy={F(H[1])} r={3.7} fill={d ? skinD : kit.skin} />;
  const prof = kit.profile;
  const torso = smooth([...prof.map(([tt, bk]) => Pt(tt, bk)), ...prof.slice().reverse().map(([tt, , fr]) => Pt(tt, fr))]);
  const out: React.ReactNode[] = [];
  const nearLeg = legOf(b.kN, b.fN.A, b.fN.fa, b.thN, b.shN, swap ? far : near, "ln"), farLeg = legOf(b.kF, b.fF.A, b.fF.fa, b.thF, b.shF, swap ? near : far, "lf");
  const nearArm = armOf(S, b.eN, b.hN, swap ? far.tun : near.tun, "an"), farArm = armOf(Sf, b.eF, b.hF, swap ? near.tun : far.tun, "af");
  const held = !!b.butt;
  out.push(swap ? nearLeg : farLeg);
  if (!held || swap) out.push(swap ? <g key="na">{nearArm}{hand(b.hN, "hn", true)}</g> : <g key="fa">{farArm}{hand(b.hF, "hf", true)}</g>);
  // perlengkapan punggung
  const G = (pts: V[]) => poly(pts.map(([tt, o]) => Pt(tt, o)));
  if (kit.side === "de") {
    out.push(<g key="bk" fill={kit.gear} stroke={kit.gear} strokeWidth={1.1} strokeLinejoin="round">
      <path d={smooth([Pt(4, -11), Pt(26, -11.5), Pt(27, -19), Pt(4, -18.5)])} />{/* tabung masker gas */}
      {[8, 13, 18, 23].map((q) => <path key={q} d={`M${pp(Pt(q, -11.6))} L${pp(Pt(q, -18.6))}`} stroke={dk(kit.gear, 0.3)} strokeWidth={0.7} fill="none" />)}
      <path d={G([[-4, -9.5], [8, -10], [8, -16], [-4, -15.5]])} fill={mixHex(kit.gear, "#8a7d55", 0.35)} />{/* tas roti */}
      <path d={G([[30, -12], [44, -13], [44, -17.5], [30, -16.5]])} />{/* rantang */}
    </g>);
  } else {
    out.push(<g key="bk" fill={kit.gear} stroke={kit.gear} strokeWidth={1.1} strokeLinejoin="round"><path d={smooth([Pt(22, -12), Pt(44, -12.6), Pt(46, -20), Pt(38, -24), Pt(24, -22)])} /></g>);
  }
  out.push(<path key="torso" d={torso} fill={swap ? far.tun : near.tun} />);
  out.push(<circle key="pel" cx={0} cy={0} r={9.8} fill={swap ? far.col : near.col} />);
  // depan: sabuk, tali, kantong peluru
  const belt = `M${pp(Pt(2, prof[1][1] * 0.98))} L${pp(Pt(2, prof[1][2] * 0.98))}`;
  out.push(<path key="belt" d={belt} stroke={kit.strap} strokeWidth={3.4} />);
  if (kit.side === "de") {
    out.push(<g key="fr" fill={kit.strap}><path d={G([[4, 10.5], [13, 11], [13, 15], [4, 14.6]])} /><path d={G([[15, 11], [22, 11.4], [22, 15.2], [15, 14.8]])} /></g>);
    out.push(<path key="ys" d={`M${pp(Pt(50, 3))} L${pp(Pt(4, 10))}`} stroke={kit.strap} strokeWidth={1.4} />);
  } else {
    const roll: V[] = [[56, -7], [54, 8], [45, 16.5], [31, 18.5], [19, 15], [9, 4], [7, -7]];
    out.push(<path key="roll" d={"M" + roll.map((q) => pp(Pt(q[0], q[1]))).join(" L")} fill="none" stroke={mixHex(kit.gear, "#7b7353", 0.4)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />);
    out.push(<path key="pouch" d={G([[3, 11], [11, 11.4], [11, 15.6], [3, 15.2]])} fill={kit.strap} />);
  }
  out.push(<path key="hiT" d={`M${pp(Pt(46, 10))} Q${pp(Pt(30, 14.5))} ${pp(Pt(16, 11))}`} stroke={hi} strokeWidth={0.7} fill="none" opacity={0.35} />);
  // leher + kepala (kulit)
  const ha = b.headAng;
  out.push(<path key="neck" d={cap(add(b.neck, [-1.5, -1]), add(b.head, rotS([-1, 6.6], ha)), 6.2, 5.6)} fill={kit.skin} />);
  out.push(<path key="collar" d={cap(Pt(50, -9), Pt(52, 9), 3.2, 3.2)} fill={swap ? far.tun : near.tun} />);
  out.push(<g key="head" transform={`translate(${pp(b.head)}) rotate(${F(ha)})`}>
    <path d={smooth(HEAD)} fill={kit.skin} />
    <path d="M7.6,9.6 Q2,11.6 -3.6,8.4 L-2,6 Q3,8.4 7.4,7 Z" fill={skinD} opacity={0.35} />
    <ellipse cx={-1.4} cy={1.6} rx={2.3} ry={3.2} fill={skinD} />
    {dead ? <path d="M4.8,-1.2 L8,-1" stroke="#2a2018" strokeWidth={0.8} /> : <circle cx={6.6} cy={-1.4} r={0.95} fill="#2a2018" />}
    <path d="M4.2,-3.6 L8.6,-3.4" stroke={skinD} strokeWidth={0.9} />
    {noHelmet ? <path d="M-8.4,1 Q-9.6,-8 -3,-11.6 Q4,-13.4 8.6,-8 Q6,-9.6 2,-9.2 Q-2,-6 -4.6,0.6 Z" fill="#3a2c20" />
      : <>{kit.side === "de" ? HELM_DE(kit.helmet, hi) : HELM_SU(kit.helmet, hi)}
    <path d={kit.side === "de" ? "M-5,2 L4,10.5" : "M-6,1.5 L4,10.5"} stroke={kit.strap} strokeWidth={0.8} opacity={0.8} />
    {kit.side === "su" && <Insignia side="su" cx={4.4} cy={-5.6} r={2.8} />}</>}
  </g>);
  // lengan jauh di depan dada saat memegang senjata
  if (held && !swap) out.push(<g key="fa">{farArm}</g>);
  out.push(swap ? farLeg : nearLeg);
  if (held && b.butt) {
    out.push(<g key="w" transform={`translate(${pp(b.butt)}) rotate(${F(b.wAng)})`}>{WEAPON_ART[b.weapon]("#3b3128", "#7d6649")}</g>);
    if (b.pose.kick > 0.75) out.push(<g key="fl" transform={`translate(${pp(add(b.butt, rotS([b.weapon === "mosin" ? 124 : b.weapon === "ppsh" ? 85 : b.weapon === "mg42" ? 124 : 112, 0], b.wAng)))}) rotate(${F(b.wAng)})`}><circle r={11} fill="#ffcf73" opacity={0.3} /><path d="M0,0 L16,-6 L9,-1 L26,0 L9,1.4 L16,6 Z" fill="#fff0c0" /></g>);
  }
  if (held && !swap) out.push(hand(b.hF, "hf", true));
  if (!swap) out.push(<g key="na">{nearArm}{hand(b.hN, "hn")}</g>); else out.push(<g key="fa2">{farArm}{hand(b.hF, "hf2")}</g>);
  // bekas luka: noda gelap kecil (tanpa darah berceceran)
  for (const w of wounds) {
    const at = WOUND_AT[w.part]; let q: V;
    if (at.seg === "torso") q = Pt(at.k, at.o);
    else if (at.seg === "head") q = add(b.head, rotS([at.k, at.o], ha));
    else if (at.seg === "upperN") q = lerpV(S, b.eN, at.k);
    else { const th = b.thN, sh = b.shN, K = b.kN, A = b.fN.A; const nr = (a: number): V => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
      q = at.seg.startsWith("thigh") ? add(lerpV([0, 0], K, at.k), [nr(th)[0] * (at.o - 2), nr(th)[1] * (at.o - 2)]) : add(lerpV(K, A, at.k), [nr(sh)[0] * (at.o - 1.5), nr(sh)[1] * (at.o - 1.5)]); }
    const age = t - w.t; if (age < 0) continue;
    const r = Math.min(1, 0.4 + age * 0.6);
    out.push(<ellipse key={"w" + w.t} cx={F(q[0])} cy={F(q[1])} rx={F(3.2 * r)} ry={F(2.6 * r)} fill="#3b1a15" opacity={0.85} />);
  }
  void dv; void upv; void frv;
  return <g transform={`matrix(${b.M.map(F).join(",")},0,0)`}>{out}</g>;
}
