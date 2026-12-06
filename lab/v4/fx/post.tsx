// lab/v4/fx/post.tsx — properti pos pertahanan Soviet (arahan Nanda 6 Des 2026): karung pasir, parit, bunker kayu-tanah,
// jaring kamuflase di atas truk parkir, tenda, drum BBM, peti amunisi, rumah izba, pohon cemara & birch dekat. LAB SAJA.
// Satuan meter, origin = titik tanah tengah, y ke atas negatif (sama dengan Vehicle di real.tsx). Gaya: realistic animation
// (bayang atas-terang/bawah-gelap rl-vsh, tekstur cuaca rl-weather, tepi lukisan rl-paint). Prosedural, tanpa aset luar.
import React from "react";
import { hash, mixHex } from "../../../src/ww2/v2/math";

const F = (n: number) => Math.round(n * 100) / 100;
export type PropKind = "sandbag" | "trench" | "bunker" | "net" | "tent" | "drums" | "crates" | "izba" | "pine" | "birch" | "ring"
  | "wpz4" | "wht" | "wtruck" | "crater" | "stump" | "wire" | "snow" | "bare";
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
    // ── no man's land bersalju-berlumpur (arahan Nanda 6 Des 2026): bangkai kendaraan Jerman yang ditinggal mundur ──
    // bangkai terbakar: karat-hitam, tanpa marka (cat & lambang hangus), salju tipis di bidang atas. h = sudut miring (°)
    case "wpz4": {   // Panzer IV (lambung 5,9 m, tinggi 2,7 m), kubah bergeser, laras 7,5 cm L/48 menunduk
      const rust = (j: number) => col(mixHex("#2e2a26", "#4e3626", j)), dk = col("#1c1814");
      const hull = "M-2.95,-0.55 L-2.95,-1.55 L-2.7,-1.75 L2.3,-1.75 L2.95,-1.35 L2.95,-0.55 Z";
      o.push(<path key="tr" d="M-3.0,-0.1 Q-3.1,-0.55 -2.7,-0.75 L2.75,-0.75 Q3.1,-0.55 2.95,-0.1 Q2.8,0 2.5,0 L-2.6,0 Q-2.9,0 -3.0,-0.1 Z" fill={dk} />);
      for (let i = 0; i < 8; i++) o.push(<circle key={"rw" + i} cx={F(-2.35 + i * 0.66)} cy={-0.33} r={0.27} fill={col("#2a241e")} stroke={dk} strokeWidth={0.04} />);
      o.push(<path key="h" d={hull} fill={rust(hash(sd))} stroke={dk} strokeWidth={0.03} />, sh(hull, "hs"), <path key="hw" d={hull} filter="url(#ps-weather)" opacity={0.8} />);
      o.push(<g key="tu" transform={`translate(${F(-0.2 + 0.6 * hash(sd + 2))},-1.75) rotate(${F(-8 - 10 * hash(sd + 3))})`}>
        <path d="M-1.3,0 L-1.15,-0.85 L1.0,-0.85 L1.35,-0.35 L1.4,0 Z" fill={rust(hash(sd + 1))} stroke={dk} strokeWidth={0.03} /><path d="M-1.3,0 L-1.15,-0.85 L1.0,-0.85 L1.35,-0.35 L1.4,0 Z" fill="url(#rl-vsh)" />
        <rect x={-1.55} y={-1.05} width={0.6} height={0.2} fill={dk} /><path d={`M1.35,-0.45 L4.2,${F(-0.1 + 0.5 * hash(sd + 4))} L4.2,${F(0.0 + 0.5 * hash(sd + 4))} L1.35,-0.3 Z`} fill={dk} /></g>);
      o.push(<path key="sn" d="M-2.7,-1.75 L2.3,-1.75 L2.3,-1.69 L-2.7,-1.66 Z" fill={col("#dfe2df")} opacity={0.85} />);
      o.push(<path key="mud" d="M-3.1,0 L-3.1,-0.4 Q0,-0.65 3.1,-0.4 L3.1,0 Z" fill={col("#3b3024")} opacity={0.85} />);
      return <g transform={`rotate(${F(p.h ?? 0)})`}>{o}</g>; }
    case "wht": {   // Sd.Kfz. 251 (5,8 m, tinggi 1,75 m), terbuka di atas, roda depan + rantai
      const rust = col(mixHex("#302b26", "#4b3525", hash(sd))), dk = col("#1c1814");
      const body = "M-2.9,-0.55 L-2.9,-1.75 L0.9,-1.75 L1.5,-1.3 L2.75,-1.05 L2.9,-0.7 L2.9,-0.55 Z";
      o.push(<path key="tr" d="M-2.9,-0.08 L-2.9,-0.6 L0.6,-0.6 L0.6,-0.08 Z" fill={dk} />);
      for (let i = 0; i < 6; i++) o.push(<circle key={"rw" + i} cx={F(-2.55 + i * 0.6)} cy={-0.32} r={0.3} fill={col("#2a241e")} />);
      o.push(<circle key="fw" cx={2.1} cy={-0.42} r={0.42} fill={dk} />, <path key="b" d={body} fill={rust} stroke={dk} strokeWidth={0.03} />, sh(body, "bs"), <path key="bw" d={body} filter="url(#ps-weather)" opacity={0.8} />);
      o.push(<rect key="open" x={-2.7} y={-1.8} width={3.4} height={0.12} fill={dk} />, <path key="sn" d="M1.5,-1.3 L2.75,-1.05 L2.7,-1.0 L1.5,-1.24 Z" fill={col("#dfe2df")} opacity={0.85} />);
      o.push(<path key="mud" d="M-3.0,0 L-3.0,-0.35 Q0,-0.55 3.0,-0.35 L3.0,0 Z" fill={col("#3b3024")} opacity={0.85} />);
      return <g transform={`rotate(${F(p.h ?? 0)})`}>{o}</g>; }
    case "wtruck": {   // Opel Blitz terbakar: rangka + kabin hangus, terpal habis (hanya busur), satu roda lepas
      const dk = col("#1c1814"), rust = col(mixHex("#2f2a25", "#4d3626", hash(sd)));
      o.push(<rect key="ch" x={-3.0} y={-1.05} width={6.0} height={0.28} fill={dk} />);
      [-2.3, -1.4, -0.5].forEach((q, j) => o.push(<path key={"bow" + j} d={`M${q},-1.6 Q${F(q + 0.1)},-2.6 ${F(q + 0.25)},-2.55`} stroke={dk} strokeWidth={0.05} fill="none" />));
      const cab = "M0.5,-1.0 L0.5,-2.2 L1.55,-2.24 L1.82,-1.58 L2.75,-1.5 Q2.98,-1.45 3.0,-1.15 L3.0,-1.0 Z";
      o.push(<path key="bed" d="M-3.0,-1.05 L-3.0,-1.6 L0.35,-1.6 L0.35,-1.05 Z" fill={rust} />, <path key="cab" d={cab} fill={rust} stroke={dk} strokeWidth={0.03} />, sh(cab, "cs"), <path key="cw" d={cab} filter="url(#ps-weather)" opacity={0.8} />);
      o.push(<rect key="win" x={0.68} y={-2.06} width={0.8} height={0.42} fill="#0e0d0b" />);
      for (const [x, j] of [[-2.15, 0], [2.3, 1]] as const) o.push(<circle key={"w" + j} cx={x} cy={-0.46} r={0.46} fill={dk} />);
      o.push(<ellipse key="lw" cx={-0.9} cy={-0.1} rx={0.48} ry={0.14} fill={dk} />, <path key="sn" d="M-3.0,-1.6 L0.35,-1.6 L0.35,-1.55 L-3.0,-1.55 Z" fill={col("#dfe2df")} opacity={0.8} />);
      return <g transform={`rotate(${F(p.h ?? 6)})`}>{o}</g>; }
    case "crater": {   // kawah peluru: bibir tanah terlempar + salju kotor, lubang berair memantulkan langit kelabu
      const d = `M${F(-w / 2 - 0.8)},0 Q${F(-w / 2)},-0.45 ${F(-w / 4)},-0.38 L${F(w / 4)},-0.4 Q${F(w / 2)},-0.48 ${F(w / 2 + 0.8)},0 Z`;
      o.push(<path key="lip" d={d} fill={col("#4a3d2c")} />, <path key="lipw" d={d} filter="url(#ps-dirt)" opacity={0.9} />,
        <path key="ls" d={`M${F(-w / 2)},-0.3 Q${F(-w / 4)},-0.5 ${F(-w / 8)},-0.38`} stroke={col("#cfd3cf")} strokeWidth={0.1} fill="none" opacity={0.7} />,
        <ellipse key="wt" cx={0} cy={-0.06} rx={F(w * 0.32)} ry={0.07} fill={col("#8c949a")} opacity={0.8} />); break; }
    case "stump": {   // pohon patah kena tembakan: batang gundul, ujung terbelah
      const H2 = h * 5; o.push(<path key="s" d={`M-0.22,0 L-0.15,${F(-H2)} L-0.02,${F(-H2 - 0.6)} L0.05,${F(-H2 + 0.1)} L0.12,${F(-H2 - 0.35)} L0.2,0 Z`} fill={col("#2f2820")} />);
      if (hash(sd) > 0.5) o.push(<path key="br" d={`M0,${F(-H2 * 0.6)} L${F(1.1 * h)},${F(-H2 * 0.75)}`} stroke={col("#2f2820")} strokeWidth={0.08} />); break; }
    case "wire": {   // kawat berduri pada tiang kayu, kendur dan putus di sana-sini
      const n = Math.max(2, Math.round(w / 3)); for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n, lean = (hash(sd + i) - 0.5) * 0.5;
        o.push(<line key={"p" + i} x1={F(x)} y1={0} x2={F(x + lean)} y2={-1.2} stroke={col("#3a3026")} strokeWidth={0.07} />);
        if (i < n && hash(sd + i * 3) > 0.2) for (const yy of [-0.45, -0.9]) o.push(<path key={`w${i}${yy}`} d={`M${F(x + lean * -yy / 1.2)},${yy} Q${F(x + w / n / 2)},${F(yy + 0.25)} ${F(x + w / n)},${yy}`} stroke={col("#2a2724")} strokeWidth={0.025} fill="none" strokeDasharray="0.06 0.05" />); }
      break; }
    case "bare": {   // pohon gundul musim dingin (birch/poplar), dahan bercabang, sebagian patah oleh tembakan
      const H2 = h * 11, tc = col(hash(sd) < 0.5 ? "#cfcabb" : "#3b342b"), bc = col("#3a332a");
      o.push(<path key="tr" d={`M-0.14,0 L-0.06,${F(-H2)} L0.06,${F(-H2)} L0.14,0 Z`} fill={tc} />);
      const br = (x: number, y: number, a: number, L: number, d: number, key: string): void => { if (d > 3 || L < 0.4) return; const x2 = x + Math.sin(a) * L, y2 = y - Math.cos(a) * L;
        o.push(<line key={key} x1={F(x)} y1={F(y)} x2={F(x2)} y2={F(y2)} stroke={bc} strokeWidth={F(Math.max(0.02, 0.09 - d * 0.025))} />);
        br(x2, y2, a - 0.45 - 0.2 * hash(sd + key.length), L * 0.68, d + 1, key + "l"); if (hash(sd + d + x) > 0.25) br(x2, y2, a + 0.4 + 0.2 * hash(sd + y), L * 0.66, d + 1, key + "r"); };
      for (let i = 0; i < 5; i++) { const y = -H2 * (0.45 + i * 0.12); br(0, y, (i % 2 ? 1 : -1) * (0.6 + 0.3 * hash(sd + i)), H2 * 0.22, 0, "b" + i); }
      br(0, -H2, 0.1, H2 * 0.15, 1, "top"); break; }
    case "snow": {   // gundukan salju kotor
      const d = `M${F(-w / 2)},0 Q${F(-w / 4)},${F(-h * 0.5)} 0,${F(-h * 0.45)} Q${F(w / 4)},${F(-h * 0.55)} ${F(w / 2)},0 Z`;
      o.push(<path key="s" d={d} fill={col("#d9dcd8")} />, <path key="ss" d={d} fill="url(#rl-vsh)" />, <path key="sd" d={d} filter="url(#ps-dirt)" opacity={0.35} />); break; }
  }
  return <g filter={p.k === "pine" || p.k === "birch" || p.k === "izba" || p.k === "stump" || p.k === "bare" ? "url(#rl-paint)" : undefined}>{o}</g>;
}
