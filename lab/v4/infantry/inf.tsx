// lab/v4/infantry/inf.tsx — infanteri lab di atas rig v2 (src/ww2/v2 TIDAK diubah, hanya diimpor).
// Tambahan lab: warna seragam asli + bintang merah di helm Soviet, mantel panjang (greatcoat/shinel), smock kamuflase
// (TANPA rune/lambang apa pun), dan pose kru artileri: bawa peluru, masukkan peluru (tangan di-override lewat IK).
import React from "react";
import { figure, SKINS, toneOf, type Skin, type Tone } from "../../../src/ww2/v2/Soldier";
import { solveRigScene, type Rig } from "../../../src/ww2/v2/rig2";
import type { AnimId, Traits } from "../../../src/ww2/v2/gait";
import { type V, add, ik2, rot, mixHex } from "../../../src/ww2/v2/math";
import { ARM, TORSO } from "../../../src/ww2/v2/gait";
import { Insignia } from "../artillery/gun";

export type Side = "de" | "su" | "al";
// Warna seragam ASLI (nilai tengah, kain wol pudar beda tiap batch): Jerman feldgrau, Soviet "khaki" gymnastyorka/shinel
// (hijau-cokelat), US seragam wol OD + jaket M1941 (cokelat-zaitun). Sebelumnya merah/biru = kode faksi (terlalu kaku, kritik Nanda 5 Des 2026).
export const SIDE_TINT: Record<Side, string> = { de: "#555a50", su: "#6a6845", al: "#6b5f43" };

// mantel: profil badan diperpanjang sampai lutut (t negatif = di bawah pinggul)
const COAT_DE: Skin["profile"] = [[-38, -14.5, 16.5], [-20, -13.4, 14.4], [-3, -11.6, 12], [14, -10.4, 11.4], [30, -12.4, 14.2], [44, -13.4, 14.6], [53, -10.2, 11.2]];
const COAT_SU: Skin["profile"] = [[-40, -15.5, 17.5], [-20, -14, 15], [-4, -12.8, 12.8], [14, -11.2, 12.2], [30, -13.2, 14.8], [44, -13.8, 15], [53, -10.2, 11.4]];
const SMOCK: Skin["profile"] = [[-14, -13, 13.6], [-3, -12, 12.4], [14, -11, 11.8], [30, -12.8, 14.6], [44, -13.6, 14.8], [53, -10.2, 11.2]];

export type LabSkin = { id: string; label: string; side: Side; base: keyof typeof SKINS; profile?: Skin["profile"]; camo?: boolean; crew?: boolean; note?: string };
export const LAB_SKINS: LabSkin[] = [
  { id: "de_schuetze", label: "Wehrmacht Schütze · Kar 98k", side: "de", base: "de_rifleman" },
  { id: "de_mg", label: "Wehrmacht MG-Schütze · MG 42", side: "de", base: "de_mg" },
  { id: "de_mantel", label: "Wehrmacht · mantel panjang · Kar 98k", side: "de", base: "de_rifleman", profile: COAT_DE },
  { id: "waffen_smock", label: "Waffen-SS · smock kamuflase (tanpa lambang) · Kar 98k", side: "de", base: "de_rifleman", profile: SMOCK, camo: true,
    note: "MP 40 belum ada di WEAPON_ART v2; pakai Kar 98k. Tanpa rune/lambang." },
  { id: "de_kanonier", label: "Kanonier (kru artileri Jerman) · bawa peluru", side: "de", base: "de_rifleman", crew: true },
  { id: "su_strelok", label: "Strelok Tentara Merah · Mosin", side: "su", base: "su_rifleman" },
  { id: "su_avtomatchik", label: "Avtomatchik · PPSh-41", side: "su", base: "su_smg" },
  { id: "su_shinel", label: "Tentara Merah · shinel (mantel) · Mosin", side: "su", base: "su_rifleman", profile: COAT_SU },
  { id: "su_artillerist", label: "Artillerist (kru artileri Soviet) · bawa peluru", side: "su", base: "su_rifleman", crew: true },
  { id: "al_rifleman", label: "Sekutu (US) rifleman · M1 Garand", side: "al", base: "us_rifleman" },
  { id: "al_radio", label: "Sekutu (US) radio · SCR-300", side: "al", base: "us_radio",
    note: "Inggris (helm Brodie) belum ada di rig v2; Sekutu = pola US dulu." },
];
export const LAB: Record<string, LabSkin> = Object.fromEntries(LAB_SKINS.map((s) => [s.id, s]));

export function skinOf(L: LabSkin): Skin { const b = SKINS[L.base]; return { ...b, tint: SIDE_TINT[L.side], profile: L.profile ?? b.profile }; }
export function toneFor(L: LabSkin, haze = 0): Tone { const sk = skinOf(L), c = toneOf(sk, haze); return { ...c, hi: mixHex(c.fill, "#e9e2d2", 0.38), gear: mixHex(c.fill, "#2a2620", 0.3), far: mixHex(c.fill, "#1a1814", 0.28) }; }

const F = (n: number) => Math.round(n * 10) / 10;
const pp = (p: V) => `${F(p[0])},${F(p[1])}`;
const smooth = (p: V[]) => { const n = p.length, m = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = "M" + pp(m(p[0], p[1])); for (let i = 1; i <= n; i++) d += ` Q${pp(p[i % n])} ${pp(m(p[i % n], p[(i + 1) % n]))}`; return d + " Z"; };

/** pose kru: kedua tangan memeluk peluru di depan dada (carry) atau mendorong ke depan setinggi sungsang (load, k 0..1) */
export type Crew = { mode: "carry" | "load"; k?: number; shellLen?: number; shellD?: number };
function crewRig(rig: Rig, cr: Crew): { rig: Rig; shell: { a: V; b: V; d: number } } {
  const { P } = rig, push = cr.mode === "load" ? (cr.k ?? 0) : 0;
  const L = cr.shellLen ?? 46, d = cr.shellD ?? 13;
  // titik tengah peluru di bingkai badan: (t sepanjang tulang punggung, o ke depan)
  const mid = P(TORSO * 0.52 + push * 6, 16 + push * 26);
  const ang = cr.mode === "load" ? -4 : 8;                          // sedikit menunduk ke depan saat membawa
  const a = add(mid, rot([-L / 2, 0], ang)), b = add(mid, rot([L / 2, 0], ang));
  const near = add(mid, rot([-L * 0.18, 4], ang)), far = add(mid, rot([L * 0.22, -3], ang));
  const r1 = ik2(rig.S, near, ARM.upper, ARM.fore, 1), r2 = ik2(rig.Sf, far, ARM.upper, ARM.fore, 1);
  return { rig: { ...rig, nearHand: r1.end, nearElbow: r1.mid, farHand: r2.end, farElbow: r2.mid }, shell: { a, b, d } };
}

/** Infanteri lab. x,y = titik tanah di layar; px = skala (unit rig -> px). */
export const Inf: React.FC<{ id: string; anim: AnimId; t: number; x: number; y: number; px: number; phase?: number; flip?: boolean; aimK?: number; shots?: number[]; kneel?: boolean; traits?: Traits; crew?: Crew; haze?: number; shadow?: boolean }> = (p) => {
  const L = LAB[p.id], sk = skinOf(L), c = toneFor(L, p.haze ?? 0);
  let rig = solveRigScene({ weapon: sk.weapon, anim: p.anim, t: p.t, phase: p.phase, aimK: p.aimK, shots: p.shots, kneel: p.kneel, traits: p.traits, handset: sk.handset && p.anim === "idle" });
  let shell: { a: V; b: V; d: number } | null = null;
  if (p.crew) { const r = crewRig(rig, p.crew); rig = r.rig; shell = r.shell; }
  const s = p.px * sk.hs, sg = p.flip ? -1 : 1;
  const body = figure(rig, sk, c, p.anim, { flash: true, noWeapon: !!p.crew });
  // overlay kamuflase smock: noda bulat dari hash, dipotong ke bentuk torso (tanpa simbol)
  let camo: React.ReactNode = null;
  if (L.camo) {
    const prof = sk.profile, P = rig.P, cid = `cm${L.id}${Math.round(p.t * 1000)}${Math.round(p.x)}`;
    const torso = smooth([...prof.map(([t, b]) => P(t, b * sk.gir)), ...prof.slice().reverse().map(([t, , f]) => P(t, f))]);
    const dots = Array.from({ length: 26 }, (_, i) => { const h = Math.sin(i * 91.7 + 3.1) * 43758.5; const u = h - Math.floor(h); const h2 = Math.sin(i * 47.3 + 9.2) * 24634.6; const v = h2 - Math.floor(h2);
      const q = P(-14 + u * 68, -14 + v * 29); return <ellipse key={i} cx={F(q[0])} cy={F(q[1])} rx={3 + u * 3.5} ry={2.2 + v * 2.6} fill={i % 3 ? mixHex(c.fill, "#8c8a5c", 0.55) : mixHex(c.fill, "#1c1d16", 0.4)} />; });
    camo = <g><clipPath id={cid}><path d={torso} /></clipPath><g clipPath={`url(#${cid})`} opacity={0.85}>{dots}</g></g>;
  }
  const shellEl = shell && <g>
    <path d={`M${pp(shell.a)} L${pp(shell.b)}`} stroke="#b08a3c" strokeWidth={shell.d} strokeLinecap="butt" />
    <path d={`M${pp(add(shell.b, [0, 0]))} L${pp(add(shell.b, rot([shell.d * 0.9, 0], Math.atan2(shell.b[1] - shell.a[1], shell.b[0] - shell.a[0]) * 180 / Math.PI)))}`} stroke="#6f6a5e" strokeWidth={shell.d * 0.82} strokeLinecap="round" />
    <path d={`M${pp(shell.a)} L${pp(add(shell.a, rot([4, 0], Math.atan2(shell.b[1] - shell.a[1], shell.b[0] - shell.a[0]) * 180 / Math.PI)))}`} stroke="#8a6a2c" strokeWidth={shell.d + 1.2} /></g>;
  return (
    <g>
      {p.shadow !== false && <ellipse cx={F(p.x)} cy={F(p.y + 1)} rx={F(28 * s)} ry={F(3.2 * s)} fill="#000" opacity={0.18} />}
      <g transform={`translate(${F(p.x)},${F(p.y)}) scale(${F(s * sg)},${F(s)})`}>
        {body}{camo}
        {shellEl}
        {p.crew && <g fill={c.fill}><circle cx={F(rig.nearHand[0])} cy={F(rig.nearHand[1])} r={3.6} /></g>}
        {L.side === "su" && (() => { const q = add(rig.head, rot([4.2, -4.6], rig.headAng)); return <Insignia side="su" cx={q[0]} cy={q[1]} r={3.2} />; })()}
      </g>
    </g>);
};
