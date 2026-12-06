// lab/v4/fx/post.tsx — properti pos pertahanan Soviet (arahan Nanda 6 Des 2026): karung pasir, parit, bunker kayu-tanah,
// jaring kamuflase di atas truk parkir, tenda, drum BBM, peti amunisi, rumah izba, pohon cemara & birch dekat. LAB SAJA.
// Satuan meter, origin = titik tanah tengah, y ke atas negatif (sama dengan Vehicle di real.tsx). Gaya: realistic animation
// (bayang atas-terang/bawah-gelap rl-vsh, tekstur cuaca rl-weather, tepi lukisan rl-paint). Prosedural, tanpa aset luar.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const F = (n: number) => Math.round(n * 100) / 100;
export type PropKind = "sandbag" | "trench" | "bunker" | "net" | "tent" | "drums" | "crates" | "izba" | "pine" | "birch" | "ring";
export type Prop = { k: PropKind; x: number; lat: number; w?: number; h?: number; dead?: number; seed?: number };

/** filter tekstur yang dipotong ke bentuk benda (feComposite in), beda dengan rl-* yang mengisi kotak batas */
export function PostDefs() {
  const tex = (id: string, bf: string, seed: number, m: string) => <filter id={id} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={bf} numOctaves="3" seed={seed} />
    <feColorMatrix values={m} result="tx" /><feComposite in="tx" in2="SourceGraphic" operator="in" /></filter>;
  return <>{tex("ps-weather", "0.35 0.9", 17, "0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 1.4 -0.62")}
    {tex("ps-grass", "0.9 0.3", 21, "0 0 0 0 0.20  0 0 0 0 0.24  0 0 0 0 0.10  0 0 0 1.1 -0.4")}
    {tex("ps-dirt", "0.08 0.5", 13, "0 0 0 0 0.25  0 0 0 0 0.19  0 0 0 0 0.12  0 0 0 1.2 -0.5")}</>;
}

/** fade = 0..1 kabut atmosfer (perspektif udara); burnt setelah kena bom */
export function PostProp({ p, t, fade = 0 }: { p: Prop; t: number; fade?: number }) {
  const dead = p.dead != null && t >= p.dead, sd = p.seed ?? p.x * 0.37 + p.lat;
  const col = (c: string) => mixHex(dead ? mixHex(c, "#1d1a16", 0.75) : c, "#c9cfc6", fade);
  const sh = (d: string, key: string) => <path key={key} d={d} fill="url(#rl-vsh)" />, o: React.ReactNode[] = [];
  const w = p.w ?? 4, h = p.h ?? 1;
  const bags = (x0: number, x1: number, rows: number, y0 = 0, key = "b") => {   // karung pasir bertumpuk, selang-seling
    for (let r = 0; r < rows; r++) { const bw = 0.62, n = Math.ceil((x1 - x0) / bw), off = r % 2 ? bw / 2 : 0;
      for (let i = 0; i < n; i++) { const x = x0 + i * bw + off; if (x + bw / 2 > x1 + 0.2) continue; const j = hash(sd + r * 13.1 + i * 2.7);
        o.push(<ellipse key={`${key}${r}_${i}`} cx={F(x + bw / 2)} cy={F(y0 - 0.17 - r * 0.3)} rx={F(bw * 0.53)} ry={0.18} fill={col(mixHex("#8d7c57", "#6f6243", j))} stroke={col("#4a4030")} strokeWidth={0.025} />); } }
    const d = `M${F(x0)},${F(y0)} L${F(x0)},${F(y0 - rows * 0.3 - 0.06)} L${F(x1)},${F(y0 - rows * 0.3 - 0.06)} L${F(x1)},${F(y0)} Z`; o.push(sh(d, key + "sh"), <path key={key + "w"} d={d} filter="url(#ps-weather)" opacity={0.35} />); };
  switch (p.k) {
    case "sandbag": bags(-w / 2, w / 2, Math.max(1, Math.round(h / 0.3)), 0); break;
    case "ring": {   // dinding karung pasir melingkari meriam AA (hanya busur depan terlihat, lebih rendah dari laras)
      bags(-w / 2, w / 2, 3, 0, "r"); break; }
    case "trench": {   // parit: tanggul tanah (parapet) + bibir karung pasir, lubang gelap
      const d = `M${F(-w / 2 - 1)},0 Q${F(-w / 2)},-0.7 ${F(-w / 2 + 1)},-0.75 L${F(w / 2 - 1)},-0.75 Q${F(w / 2)},-0.7 ${F(w / 2 + 1)},0 Z`;
      o.push(<path key="pp" d={d} fill={col("#5d5136")} />, sh(d, "pps"), <path key="ppw" d={d} filter="url(#ps-dirt)" opacity={0.8} />);
      bags(-w / 2 + 0.8, w / 2 - 0.8, 1, -0.7, "tb"); break; }
    case "bunker": {   // bunker/dugout: gundukan tanah berumput, muka kayu gelondong, celah tembak gelap
      const mound = `M${F(-w / 2 - 1.5)},0 Q${F(-w / 2)},${F(-h * 1.9)} 0,${F(-h * 2)} Q${F(w / 2)},${F(-h * 1.9)} ${F(w / 2 + 1.5)},0 Z`;
      o.push(<path key="m" d={mound} fill={col("#5b5a36")} />, sh(mound, "ms"), <path key="mw" d={mound} filter="url(#ps-grass)" opacity={0.7} />);
      for (let i = 0; i < 4; i++) o.push(<rect key={"lg" + i} x={F(-w * 0.32)} y={F(-0.32 - i * 0.3)} width={F(w * 0.64)} height={0.28} rx={0.13} fill={col(mixHex("#5a4630", "#4a3a28", hash(sd + i)))} stroke={col("#2e241a")} strokeWidth={0.03} />);
      o.push(<rect key="slit" x={F(-w * 0.22)} y={F(-0.95)} width={F(w * 0.44)} height={0.2} fill={dead ? "#0d0c0a" : "#15130f"} />);
      if (dead) o.push(<path key="crack" d={`M${F(-w * 0.3)},-1.3 L${F(-w * 0.05)},-0.6 L${F(w * 0.2)},-1.4`} stroke="#0d0c0a" strokeWidth={0.12} fill="none" />);
      break; }
    case "net": {   // jaring kamuflase melendut di atas tiang, berlubang, potongan daun
      const top = -h, d = `M${F(-w / 2 - 0.6)},0 L${F(-w / 2)},${F(top)} Q${F(-w / 4)},${F(top + 0.35)} 0,${F(top - 0.05)} Q${F(w / 4)},${F(top + 0.35)} ${F(w / 2)},${F(top)} L${F(w / 2 + 0.6)},0 L${F(w / 2 - 0.2)},${F(top + 0.4)} L${F(-w / 2 + 0.2)},${F(top + 0.4)} Z`;
      if (dead) { o.push(<path key="nb" d={`M${F(-w / 2)},${F(top + 0.3)} L${F(-w / 4)},${F(top + 1.2)} L${F(w / 5)},${F(top + 0.6)} L${F(w / 2)},${F(top + 1.4)}`} stroke="#1b1915" strokeWidth={0.06} fill="none" />); break; }
      o.push(<path key="n" d={d} fill={col("#4b5530")} opacity={0.72} />, <path key="nt" d={d} filter="url(#ps-grass)" opacity={0.9} />);
      for (let i = 0; i < 26; i++) { const x = -w / 2 + w * hash(sd + i * 3.1), y = top + 0.1 + 1.0 * hash(sd + i * 7.3); o.push(<circle key={"lf" + i} cx={F(x)} cy={F(y)} r={F(0.12 + 0.12 * hash(i + sd))} fill={col(i % 3 ? "#5f6a3a" : "#3b4426")} />); }
      o.push(<line key="p1" x1={F(-w / 2)} y1={0} x2={F(-w / 2)} y2={F(top)} stroke={col("#3a3022")} strokeWidth={0.08} />, <line key="p2" x1={F(w / 2)} y1={0} x2={F(w / 2)} y2={F(top)} stroke={col("#3a3022")} strokeWidth={0.08} />);
      break; }
    case "tent": {   // tenda kanvas berbubung
      const d = `M${F(-w / 2)},0 L${F(-w / 2 + 0.4)},-0.6 L${F(-w * 0.1)},${F(-h * 2.2)} L${F(w * 0.1)},${F(-h * 2.2)} L${F(w / 2 - 0.4)},-0.6 L${F(w / 2)},0 Z`;
      o.push(<path key="t" d={d} fill={col("#6d6a48")} stroke={col("#3e3c28")} strokeWidth={0.03} />, sh(d, "ts"), <path key="tw" d={d} filter="url(#ps-weather)" opacity={0.5} />,
        <path key="door" d={`M${F(-0.35)},0 L0,${F(-h * 1.4)} L0.35,0 Z`} fill={col("#2a281c")} />); break; }
    case "drums": for (let i = 0; i < (p.w ?? 4); i++) { const x = i * 0.65 - (p.w ?? 4) * 0.32, r = i === 1 ? -0.9 : 0;   // drum 200 L
      o.push(<g key={"dr" + i} transform={`translate(${F(x)},${r})`}><rect x={-0.29} y={-0.88} width={0.58} height={0.88} rx={0.05} fill={col(i % 2 ? "#3f4a2c" : "#4d4b3a")} />
        <rect x={-0.29} y={-0.88} width={0.58} height={0.88} fill="url(#rl-vsh)" /><rect x={-0.29} y={-0.6} width={0.58} height={0.04} fill={col("#2a2a20")} /><rect x={-0.29} y={-0.3} width={0.58} height={0.04} fill={col("#2a2a20")} /></g>); } break;
    case "crates": for (let i = 0; i < (p.w ?? 3); i++) { const x = (i % 3) * 0.95 - 1, y = i >= 3 ? -0.5 : 0;
      o.push(<g key={"cr" + i} transform={`translate(${F(x)},${F(y)})`}><rect x={-0.45} y={-0.5} width={0.9} height={0.5} fill={col(mixHex("#6a5a3a", "#55482f", hash(sd + i)))} stroke={col("#2e2619")} strokeWidth={0.03} />
        <line x1={-0.45} y1={-0.25} x2={0.45} y2={-0.25} stroke={col("#3b3122")} strokeWidth={0.03} /><rect x={-0.45} y={-0.5} width={0.9} height={0.5} fill="url(#rl-vsh)" /></g>); } break;
    case "izba": {   // rumah kayu gelondong, atap pelana, cerobong
      const hh = h * 3.2, wall = `M${F(-w / 2)},0 L${F(-w / 2)},${F(-hh)} L${F(w / 2)},${F(-hh)} L${F(w / 2)},0 Z`, roof = `M${F(-w / 2 - 0.6)},${F(-hh)} L0,${F(-hh - 3.4)} L${F(w / 2 + 0.6)},${F(-hh)} Z`;
      o.push(<path key="wl" d={wall} fill={col("#5a4632")} />);
      for (let i = 0; i < 9; i++) o.push(<line key={"lg" + i} x1={F(-w / 2)} y1={F(-0.18 - i * hh / 9)} x2={F(w / 2)} y2={F(-0.18 - i * hh / 9)} stroke={col("#3a2d20")} strokeWidth={0.05} />);
      o.push(<rect key="win" x={-0.9} y={F(-hh * 0.7)} width={0.8} height={0.8} fill={col("#26292a")} stroke={col("#8a7f66")} strokeWidth={0.08} />, <rect key="win2" x={0.9} y={F(-hh * 0.7)} width={0.8} height={0.8} fill={col("#26292a")} stroke={col("#8a7f66")} strokeWidth={0.08} />);
      o.push(<path key="rf" d={roof} fill={col("#6b6248")} />, sh(roof, "rs"), <path key="rw" d={roof} filter="url(#ps-weather)" opacity={0.5} />, <rect key="ch" x={F(w * 0.18)} y={F(-hh - 3.3)} width={0.5} height={1.4} fill={col("#4a3f33")} />, sh(wall, "ws"));
      break; }
    case "pine": { const H2 = h * 14, tr = <rect key="tr" x={-0.15} y={F(-H2 * 0.25)} width={0.3} height={F(H2 * 0.25)} fill={col("#3a2e22")} />; o.push(tr);
      for (let i = 0; i < 5; i++) { const y = -H2 * (0.18 + i * 0.17), ww = (2.6 - i * 0.42) * h; o.push(<path key={"lv" + i} d={`M${F(-ww)},${F(y)} L0,${F(y - H2 * 0.3)} L${F(ww)},${F(y)} Z`} fill={col(mixHex("#25331f", "#33432a", hash(sd + i)))} />); }
      break; }
    case "birch": { const H2 = h * 12; o.push(<path key="tr" d={`M-0.12,0 L-0.08,${F(-H2 * 0.8)} L0.08,${F(-H2 * 0.8)} L0.12,0 Z`} fill={col("#d8d4c4")} />);
      for (let i = 0; i < 6; i++) o.push(<rect key={"bk" + i} x={-0.11} y={F(-H2 * (0.1 + i * 0.12))} width={0.13} height={0.07} fill={col("#2a2620")} />);
      for (let i = 0; i < 6; i++) o.push(<ellipse key={"cr" + i} cx={F((hash(sd + i) - 0.5) * 3 * h)} cy={F(-H2 * (0.65 + 0.3 * hash(sd + i * 3)))} rx={F(1.6 * h)} ry={F(1.3 * h)} fill={col(mixHex("#56683a", "#3f522b", hash(sd + i * 5)))} />);
      break; }
  }
  return <g filter={p.k === "pine" || p.k === "birch" || p.k === "izba" ? "url(#rl-paint)" : undefined}>{o}</g>;
}
