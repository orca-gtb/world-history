// lab/v4/fx/render_fx.tsx — latar medan Bagration (hutan · ladang · rawa · sungai) + ledakan lapangan. LAB SAJA.
// Latar = keputusan gaya dari BAGRATION-TERRAIN.md (bukan rekonstruksi lokasi tertentu). Kamera meluncur tanpa zoom.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FieldBlast, type Terrain } from "./blast";
import DEMO from "./fx_demo.json";

const W = 1280, H = 720, G = DEMO.ground;
const F = (n: number) => Math.round(n * 10) / 10;
const rnd = (i: number, k: number) => { const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return h - Math.floor(h); };
const cam = (t: number) => { const u = Math.min(1, Math.max(0, t / DEMO.dur)); return (DEMO.world - W) * u * u * (3 - 2 * u); };
const zoneAt = (x: number) => (DEMO.zones.find((z) => x >= z.x0 && x < z.x1) ?? DEMO.zones[0]).t as Terrain;

// pohon: pinus (batang cokelat tua, tajuk bertingkat gelap) dan birch (batang putih bertanda hitam, tajuk hijau muda)
const Pine: React.FC<{ x: number; h: number; i: number; far?: boolean }> = ({ x, h, i, far }) => {
  const c = far ? "#55604a" : "#2f3a2a", tr = far ? "#5b5446" : "#4a3727";
  const tiers = Array.from({ length: 4 }, (_, k) => { const y = G - h * (0.45 + k * 0.17), w = h * (0.2 - k * 0.035) * (0.9 + rnd(i, k) * 0.25);
    return <ellipse key={k} cx={F(x + (rnd(i, k + 9) - 0.5) * 8)} cy={F(y)} rx={F(w)} ry={F(h * 0.08)} fill={c} />; });
  return <g><rect x={F(x - h * 0.018)} y={F(G - h)} width={F(h * 0.036)} height={F(h)} fill={tr} />{tiers}</g>;
};
const Birch: React.FC<{ x: number; h: number; i: number }> = ({ x, h, i }) => (
  <g><rect x={F(x - 3)} y={F(G - h)} width={6} height={F(h)} fill="#e6e2d6" />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={F(x - 3)} y={F(G - h * (0.15 + k * 0.13 + rnd(i, k) * 0.05))} width={F(3 + rnd(i, k + 3) * 3)} height={2} fill="#2a2a26" />)}
    {Array.from({ length: 5 }, (_, k) => <circle key={"l" + k} cx={F(x + (rnd(i, k + 20) - 0.5) * h * 0.35)} cy={F(G - h * (0.72 + rnd(i, k + 30) * 0.3))} r={F(h * (0.1 + rnd(i, k + 40) * 0.06))} fill={k % 2 ? "#6f8a4a" : "#5d7a3e"} />)}</g>);

function Landscape({ cx }: { cx: number }) {
  const els: React.ReactNode[] = [];
  const vis = (x0: number, x1: number) => x1 > cx - 50 && x0 < cx + W + 50;
  // garis hutan jauh (parallax 0,5)
  const fx = cx * 0.5, far: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) { const x = i * 26 - (fx % 26) - 20 + cx, h = 70 + rnd(i + Math.floor(fx / 26), 1) * 45; far.push(<ellipse key={i} cx={F(x)} cy={F(G - 70 - h * 0.25)} rx={18} ry={F(h * 0.5)} fill="#8f9680" opacity={0.75} />); }
  els.push(<g key="far">{far}</g>, <rect key="farb" x={cx - 20} y={G - 80} width={W + 40} height={80} fill="#8f9680" opacity={0.75} />);
  // tanah kontinu dengan gradasi antar zona (tidak ada potongan tajam)
  const GC: Record<string, string> = { forest: "#4d4a33", field: "#7d8a4c", marsh: "#5d6040", river: "#5f5a42" };
  els.push(<defs key="gd"><linearGradient id="gnd" gradientUnits="userSpaceOnUse" x1={0} x2={DEMO.world} y1={0} y2={0}>
    {DEMO.zones.flatMap((z, i) => [<stop key={i + "a"} offset={(z.x0 + (i ? 70 : 0)) / DEMO.world} stopColor={GC[z.t]} />, <stop key={i + "b"} offset={(z.x1 - 70) / DEMO.world} stopColor={GC[z.t]} />])}
  </linearGradient></defs>, <rect key="gr" x={0} y={G - 6} width={DEMO.world} height={H - G + 6} fill="url(#gnd)" />);
  for (const z of DEMO.zones) {
    if (!vis(z.x0, z.x1)) continue;
    const w = z.x1 - z.x0;
    if (z.t === "forest") {
      for (let i = 0; i < 26; i++) { const x = z.x0 + 10 + i * (w / 26) + rnd(i, 2) * 14; els.push(rnd(i, 5) < 0.35 ? <Birch key={"b" + i} x={x} h={180 + rnd(i, 3) * 70} i={i} /> : <Pine key={"p" + i} x={x} h={230 + rnd(i, 4) * 120} i={i} />); }
    }
    if (z.t === "field") {
      els.push(<rect key="fd" x={z.x0 + 60} y={G - 26} width={w - 120} height={20} fill="#7d8a4c" />);
      const st: React.ReactNode[] = []; for (let i = 0; i < w / 5; i++) { const x = z.x0 + i * 5 + rnd(i, 1) * 3; st.push(<line key={i} x1={F(x)} x2={F(x + 2)} y1={G - 24 - rnd(i, 2) * 8} y2={G} stroke={i % 3 ? "#93a25a" : "#6a7740"} strokeWidth={1.4} />); }
      els.push(<g key="fs">{st}</g>);
      els.push(<Pine key="fp1" x={z.x0 + 120} h={200} i={77} />, <Birch key="fb1" x={z.x0 + 690} h={170} i={78} />);
    }
    if (z.t === "marsh") {
      for (let i = 0; i < 9; i++) els.push(<ellipse key={"mp" + i} cx={z.x0 + 50 + i * 85 + rnd(i, 7) * 30} cy={G + 22 + rnd(i, 8) * 70} rx={40 + rnd(i, 9) * 40} ry={8 + rnd(i, 10) * 6} fill="#a6ad9e" opacity={0.8} />);
      const reeds: React.ReactNode[] = []; for (let i = 0; i < w / 7; i++) { const x = z.x0 + i * 7 + rnd(i, 3) * 4, h = 14 + rnd(i, 4) * 22; reeds.push(<path key={i} d={`M${F(x)},${G} q${F(2 + rnd(i, 5) * 4)},${F(-h * 0.6)} ${F(4 + rnd(i, 6) * 5)},${F(-h)}`} stroke={i % 4 ? "#7d8452" : "#a29a5e"} strokeWidth={1.3} fill="none" />); }
      els.push(<g key="mr">{reeds}</g>);
      for (let i = 0; i < 5; i++) els.push(<Birch key={"mb" + i} x={z.x0 + 60 + i * 170 + rnd(i, 11) * 40} h={90 + rnd(i, 12) * 60} i={i + 50} />);
    }
    if (z.t === "river") {
      els.push(<path key="rb" d={`M${z.x0},${G - 6} L${z.x0 + 120},${G + 8} L${z.x1},${G + 8} L${z.x1},${H} L${z.x0},${H} Z`} fill="#5f5a42" />);
      els.push(<rect key="rw" x={z.x0 + 110} y={G + 2} width={w - 110} height={H - G} fill="#8e9c9a" />);
      for (let i = 0; i < 14; i++) els.push(<line key={"rl" + i} x1={z.x0 + 140 + rnd(i, 1) * (w - 160)} x2={z.x0 + 190 + rnd(i, 1) * (w - 160)} y1={G + 20 + i * 11} y2={G + 20 + i * 11} stroke="#c4ccc6" strokeWidth={1.5} opacity={0.6} />);
      for (let i = 0; i < 12; i++) els.push(<Pine key={"rp" + i} x={z.x0 + 150 + i * 36} h={70 + rnd(i, 3) * 30} i={i + 90} far />);
    }
  }
  for (const r of DEMO.roads) {
    if (!vis(r.x0, r.x1)) continue;
    if (r.t === "dirt") els.push(<path key="rd" d={`M${r.x0},${G + 40} Q${(r.x0 + r.x1) / 2},${G + 20} ${r.x1},${G + 40} L${r.x1},${G + 70} Q${(r.x0 + r.x1) / 2},${G + 52} ${r.x0},${G + 70} Z`} fill="#b29c72" />);
    if (r.t === "logs") { const n = Math.floor((r.x1 - r.x0) / 13);
      els.push(<rect key="lg" x={r.x0} y={G + 30} width={r.x1 - r.x0} height={16} fill="#5b4630" />);
      for (let i = 0; i < n; i++) els.push(<ellipse key={"lo" + i} cx={r.x0 + 6 + i * 13} cy={G + 38} rx={6} ry={7.5} fill={i % 2 ? "#a38559" : "#8f744c"} stroke="#4a3826" strokeWidth={1} />); }
  }
  return <g>{els}</g>;
}

export function fxSVG(t: number) {
  const cx = cam(t);
  let shake = 0; for (const im of DEMO.impacts) { const s = t - im.t; if (s >= 0 && s < 0.5) shake += Math.exp(-s * 8) * im.R * 0.12; }
  const sx = shake * Math.sin(t * 97), sy = shake * Math.cos(t * 83);
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3c7bd" /><stop offset="1" stopColor="#e4e0cf" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <g transform={`translate(${F(-cx + sx)},${F(sy)})`}>
        <Landscape cx={cx} />
        {DEMO.impacts.map((im, i) => { const yy = G + (im.terrain === "road" && im.x > 1800 ? 36 : im.terrain === "road" ? 50 : im.terrain === "river" ? 30 : 18);
          return <FieldBlast key={i} x={im.x} y={yy} s={t - im.t} R={im.R * 1.6} terrain={im.terrain as Terrain} seed={i * 7 + 3} />; })}
      </g>
      <g fontFamily="DejaVu Sans, Arial, sans-serif">
        <rect x={18} y={18} width={430} height={44} rx={4} fill="#1f1c17" opacity={0.55} />
        <text x={30} y={38} fontSize={15} fontWeight={700} fill="#f3efe6">Medan: {({ forest: "hutan pinus + birch", field: "ladang barley + jalan tanah", marsh: "rawa sedge + jalan log", river: "tepi sungai" } as any)[zoneAt(cx + W / 2)]}</text>
        <text x={30} y={55} fontSize={11} fill="#e6dfcf">Lab efek ledakan lapangan · suara EL lisensi pending · bukan produksi</text>
      </g>
    </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).FX = { fxSVG, demo: DEMO };
