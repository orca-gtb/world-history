// lab/v4/fx/blast.tsx — ledakan peluru artileri di lapangan, per jenis medan. LAB SAJA.
// Deterministik (hash dari seed), satuan px layar. s = waktu sejak tumbukan (detik), R = skala (px, ±radius kawah).
// Fase: kilatan (0–0,08 dtk) · cincin kejut + rok debu (0–0,4) · semburan ejecta balistik (0–1,6) · awan debu/asap melayang (0,2–7) · kawah.
import React from "react";

export type Terrain = "field" | "road" | "marsh" | "forest" | "river";
const F = (n: number) => Math.round(n * 10) / 10;
const rnd = (i: number, k: number) => { const h = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return h - Math.floor(h); };

// palet per medan (keputusan gaya; lihat BAGRATION-TERRAIN.md)
const PAL: Record<Terrain, { dirt: string[]; dust: string; cloud: string; water?: string; splinter?: string; crater: string }> = {
  field:  { dirt: ["#5b4630", "#6f5a3c", "#3e3022"], dust: "#b49c74", cloud: "#8d8270", crater: "#3a2e22" },
  road:   { dirt: ["#7a6446", "#8c7552", "#4a3a28"], dust: "#c4ad84", cloud: "#9a8e78", crater: "#463826" },
  marsh:  { dirt: ["#2c2a1e", "#3b3624", "#1f1d15"], dust: "#6f6a55", cloud: "#a3a597", water: "#d9dccf", crater: "#262a22" },
  forest: { dirt: ["#4a3a28", "#5d4a32", "#2f251a"], dust: "#9c8c6e", cloud: "#7e786a", splinter: "#c9b48a", crater: "#30261b" },
  river:  { dirt: ["#4b4a40", "#5d5c50", "#35342c"], dust: "#c8ccc2", cloud: "#c9cdc3", water: "#eef1ea", crater: "#5b6a6a" },
};

export const FieldBlast: React.FC<{ x: number; y: number; s: number; R: number; terrain: Terrain; seed?: number }> = ({ x, y, s, R, terrain, seed = 1 }) => {
  if (s < 0 || s > 8) return null;
  const P = PAL[terrain], g = 9.8 * 90 * (R / 40);       // gravitasi layar, skala ikut ukuran
  const wet = terrain === "marsh" || terrain === "river";
  const out: React.ReactNode[] = [];

  // kawah / bekas (tetap setelah 0,25 dtk; rawa/sungai = riak)
  if (s > 0.2 && !wet) out.push(<ellipse key="cr" cx={F(x)} cy={F(y + 1)} rx={F(R * 1.15)} ry={F(R * 0.2)} fill={P.crater} opacity={Math.min(1, (s - 0.2) * 4) * 0.85} />);
  if (wet) for (let k = 0; k < 3; k++) { const ss = s - 0.15 - k * 0.35; if (ss > 0 && ss < 3) out.push(
    <ellipse key={"rp" + k} cx={F(x)} cy={F(y + 2)} rx={F(R * (1 + ss * 2.2))} ry={F(R * (0.16 + ss * 0.3))} fill="none" stroke={P.water} strokeWidth={2} opacity={F(0.6 * (1 - ss / 3))} />); }

  // awan debu/asap: gumpalan tumbuh & melayang ke kanan (angin), memudar
  const nC = wet ? 7 : 11;
  for (let i = 0; i < nC; i++) {
    const s0 = 0.12 + rnd(i, seed) * 0.35, ss = s - s0; if (ss <= 0) continue;
    const life = wet ? 3.5 : 6.5, k = 1 - Math.exp(-ss * 1.6), fade = Math.max(0, 1 - ss / life);
    const hTop = R * (wet ? 3.2 : 4.2) * (0.25 + 0.75 * rnd(i, seed + 3));
    const cx = x + (rnd(i, seed + 5) - 0.5) * R * 2.4 * k + ss * R * 0.45, cy = y - hTop * k - ss * R * 0.12;
    const r = R * (0.55 + 0.9 * k) * (0.7 + 0.6 * rnd(i, seed + 7));
    out.push(<circle key={"c" + i} cx={F(cx)} cy={F(cy)} r={F(r)} fill={i % 3 ? P.cloud : P.dust} opacity={F(0.62 * fade)} />);
  }

  // rok debu dasar (menyebar horizontal cepat)
  if (s < 2.5) { const k = 1 - Math.exp(-s * 6); out.push(<ellipse key="sk" cx={F(x)} cy={F(y - R * 0.25)} rx={F(R * (0.6 + 2.8 * k))} ry={F(R * (0.3 + 0.55 * k))} fill={wet ? P.water : P.dust} opacity={F(0.75 * (1 - s / 2.5))} />); }

  // semburan "jari" (khas ledakan artileri di tanah): 7 lidah tanah/air meruncing yang memancar ke atas lalu pecah
  if (s < 0.9) { const k = 1 - Math.exp(-s * 10), f2 = s < 0.4 ? 1 : Math.max(0, 1 - (s - 0.4) / 0.5);
    out.push(<path key="core" d={`M${F(x - R * 1.1 * (1 + s))},${F(y)} Q${F(x - R * 0.6)},${F(y - R * 2.6 * k)} ${F(x)},${F(y - R * 3.1 * k)} Q${F(x + R * 0.6)},${F(y - R * 2.6 * k)} ${F(x + R * 1.1 * (1 + s))},${F(y)} Z`}
      fill={wet ? P.water! : P.dirt[2]} opacity={F(0.9 * f2)} />); }
  if (s < 1.0) { const nF = 9, Hm = R * (wet ? 6.5 : 5.2), grow = 1 - Math.exp(-s * 9), fade = s < 0.45 ? 1 : Math.max(0, 1 - (s - 0.45) / 0.55);
    for (let i = 0; i < nF; i++) {
      const a = (90 + (i - (nF - 1) / 2) * (wet ? 6 : 10) + (rnd(i, seed + 41) - 0.5) * 8) * Math.PI / 180;
      const L = Hm * grow * (0.6 + 0.5 * rnd(i, seed + 43)) - 0.5 * g * s * s * 0.25; const w0 = R * (0.38 + 0.25 * rnd(i, seed + 47)) * (1 + s * 1.5);
      if (L <= 0) continue;
      const tx = x + Math.cos(a) * L, ty = y - Math.sin(a) * L, nx = -Math.sin(a), ny = -Math.cos(a);
      const col = wet ? (i % 2 ? P.water! : P.dirt[0]) : P.dirt[i % 3];
      out.push(<path key={"pf" + i} d={`M${F(x + nx * w0)},${F(y + ny * w0)} Q${F(x + Math.cos(a) * L * 0.55 + nx * w0 * 0.9)},${F(y - Math.sin(a) * L * 0.55 + ny * w0 * 0.9)} ${F(tx)},${F(ty)} Q${F(x + Math.cos(a) * L * 0.55 - nx * w0 * 0.9)},${F(y - Math.sin(a) * L * 0.55 - ny * w0 * 0.9)} ${F(x - nx * w0)},${F(y - ny * w0)} Z`} fill={col} opacity={F(0.92 * fade)} />);
      for (let k = 0; k < 4; k++) { const d = L * (0.85 + 0.25 * rnd(i * 5 + k, seed + 53)), off = (rnd(i * 5 + k, seed + 59) - 0.5) * w0 * 2.2;
        out.push(<rect key={"pc" + i + k} x={F(x + Math.cos(a) * d + nx * off - w0 * 0.25)} y={F(y - Math.sin(a) * d + ny * off - w0 * 0.2)} width={F(w0 * (0.3 + 0.3 * rnd(i, k + 61)))} height={F(w0 * (0.25 + 0.25 * rnd(i, k + 67)))}
          fill={col} opacity={F(0.9 * fade)} transform={`rotate(${F(rnd(i, k + 71) * 90)},${F(tx)},${F(ty)})`} />); }
    } }
  // semburan ejecta: partikel balistik (bongkah tanah / lumpur / air)
  const nE = 80;
  for (let i = 0; i < nE; i++) {
    const a = (90 + (rnd(i, seed + 11) - 0.5) * (wet ? 50 : 95)) * Math.PI / 180;
    const v = R * (wet ? 15 : 11) * (0.45 + 0.75 * rnd(i, seed + 13));
    const t0 = rnd(i, seed + 17) * 0.06, ss = s - t0; if (ss <= 0) continue;
    const px = x + Math.cos(a) * v * ss, py = y - (Math.sin(a) * v * ss - 0.5 * g * ss * ss);
    if (py > y + 2) continue;
    const water = wet && i % 3 !== 0; const sz = (water ? 1.4 : 2.2) + rnd(i, seed + 19) * (water ? 2.2 : 3.6) * (R / 30);
    const col = water ? P.water! : P.dirt[i % 3];
    // ekor gerak (streak) saat cepat
    const vy = Math.sin(a) * v - g * ss, sp = Math.hypot(Math.cos(a) * v, vy), tl = Math.min(0.03, 6 / Math.max(1, sp)) * sp;
    out.push(<line key={"e" + i} x1={F(px)} y1={F(py)} x2={F(px - Math.cos(a) * tl * 0.6)} y2={F(py + vy / Math.max(1, sp) * tl)} stroke={col} strokeWidth={F(sz)} strokeLinecap="round" opacity={0.95} />);
  }
  // kolom air (sungai/rawa): tiang semprotan yang naik lalu runtuh
  if (wet && s < 2.2) { const hk = Math.sin(Math.min(1, s / 1.1) * Math.PI / 2) * (s < 1.1 ? 1 : Math.max(0, 1 - (s - 1.1) / 1.1));
    const H = R * (terrain === "river" ? 7 : 4.5) * hk, w = R * (0.5 + s * 0.5);
    out.push(<path key="col" d={`M${F(x - w)},${F(y)} Q${F(x - w * 0.4)},${F(y - H * 0.7)} ${F(x)},${F(y - H)} Q${F(x + w * 0.4)},${F(y - H * 0.7)} ${F(x + w)},${F(y)} Z`} fill={P.water} opacity={F(0.85 * (1 - s / 2.2))} />);
  }
  // serpihan kayu (hutan / jalan log): batang kecil berputar
  if ((terrain === "forest" || terrain === "road") && s < 1.8) for (let i = 0; i < 12; i++) {
    const a = (90 + (rnd(i, seed + 23) - 0.5) * 120) * Math.PI / 180, v = R * 10 * (0.5 + rnd(i, seed + 29));
    const px = x + Math.cos(a) * v * s, py = y - (Math.sin(a) * v * s - 0.5 * g * s * s); if (py > y) continue;
    const L = R * (0.25 + rnd(i, seed + 31) * 0.45), rot = s * 900 * (rnd(i, seed + 37) - 0.5) + i * 40;
    out.push(<rect key={"sp" + i} x={F(px - L / 2)} y={F(py - 1.5)} width={F(L)} height={3} fill={PAL.forest.splinter} transform={`rotate(${F(rot)},${F(px)},${F(py)})`} />);
  }
  // kilatan + bola api singkat
  if (s < 0.14) { const k = 1 - s / 0.14;
    out.push(<g key="fl" opacity={F(k)}><ellipse cx={F(x)} cy={F(y - R * 0.4)} rx={F(R * 2.6)} ry={F(R * 1.3)} fill="#ffd27a" opacity={0.45} />
      <ellipse cx={F(x)} cy={F(y - R * 0.5)} rx={F(R * 1.2)} ry={F(R * 1.0)} fill="#fff1c9" />
      <path d={`M${F(x - R * 0.3)},${F(y)} L${F(x)},${F(y - R * 3.2)} L${F(x + R * 0.3)},${F(y)} Z`} fill="#ffe7a8" /></g>); }
  // cincin kejut di tanah
  if (s < 0.4) out.push(<ellipse key="sh" cx={F(x)} cy={F(y)} rx={F(R * (1 + s * 26))} ry={F(R * (0.2 + s * 3))} fill="none" stroke="#f4efe2" strokeWidth={2.5} opacity={F(0.55 * (1 - s / 0.4))} />);
  return <g>{out}</g>;
};
