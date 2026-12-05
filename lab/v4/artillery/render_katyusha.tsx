// lab/v4/artillery/render_katyusha.tsx — demo baterai 3x BM-13N: rel naik, salvo 48 roket, jejak asap, debu semburan balik. LAB SAJA.
// Waktu roket = katyusha_times.json (sama dengan suara). Kamera diam (tanpa zoom), guncang kecil tiap peluncuran.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GunView, Smoke, barrelPt, muzzle } from "./gun";
import { BY_ID } from "./specs";
import SC from "./katyusha_scene.json";
import TJ from "./katyusha_times.json";

const F = (n: number) => Math.round(n * 10) / 10, D = Math.PI / 180;
const W = 1280, H = 720;
const rnd = (i: number, k: number) => { const h = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return h - Math.floor(h); };
const smooth = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const S = BY_ID["bm13"];
const T: number[][] = (TJ as any).times.map((a: number[]) => a.map((x) => x + SC.launch));
const elevAt = (t: number) => SC.elev.from + (SC.elev.to - SC.elev.from) * smooth((t - SC.elev.t0) / (SC.elev.t1 - SC.elev.t0));
// lintasan roket sepanjang rel (cm dari titik awal di rel): diam di rel lalu melesat
const dist = (s: number) => 900 * s + 6500 * s * s;

function Truck({ tr, k, t }: { tr: any; k: number; t: number }) {
  const times = T[k], el = elevAt(t), fired = times.filter((f) => f <= t).length;
  const mz = muzzle(S, el, 0), rear = barrelPt(S, el, -30, S.barrel.my ?? 0);
  const ux = Math.cos(el * D), uy = Math.sin(el * D);
  const back: React.ReactNode[] = [], front: React.ReactNode[] = [];
  times.forEach((f, j) => {
    const s = t - f; if (s < 0) return;
    // debu + asap semburan balik ke tanah di belakang truk (awan besar khas peluncuran Katyusha)
    back.push(<Smoke key={"bd" + j} x={rear[0] - 120 - 60 * rnd(j, k)} y={10} since={s} size={150 + 60 * rnd(j, k + 3)} drift={-70} seed={j * 3 + k * 50} color={j % 2 ? "#cbbf9f" : "#ddd6c6"} />);
    if (s < 0.12) back.push(<circle key={"fl" + j} cx={F(rear[0])} cy={F(-rear[1])} r={F(90 * (1 - s / 0.12))} fill="#ffd79a" opacity={0.8} />);
    // jejak asap: titik-titik sepanjang lintasan, umur masing-masing = s - u
    const umax = Math.min(s, 0.62);
    for (let u = 0; u <= umax; u += 0.022) {
      const age = s - u; if (age > 6) continue;
      const d = 260 + dist(u), px = mz[0] - 260 * ux + ux * d, py = mz[1] - 260 * uy + uy * d + 18 * ((j % 4) - 1.5);
      const r = 10 + age * 26 + 6 * rnd(j, u * 100), op = 0.62 * Math.exp(-age / 2.4) * Math.min(1, u * 30 + 0.3);
      front.push(<circle key={"tr" + j + "_" + Math.round(u * 1000)} cx={F(px - age * 40)} cy={F(-(py + age * 22))} r={F(r)} fill="#ece7dc" opacity={F(op)} />);
    }
    // badan roket M-13 + nyala (selama masih di layar)
    if (s < 0.62) {
      const d = 260 + dist(s), px = mz[0] - 260 * ux + ux * d, py = mz[1] - 260 * uy + uy * d + 18 * ((j % 4) - 1.5);
      front.push(<g key={"rk" + j} transform={`translate(${F(px)},${F(-py)}) rotate(${F(-el)})`}>
        <ellipse cx={-95} cy={0} rx={F(60 + 30 * rnd(j, s * 50))} ry={11} fill="#ffcf6e" opacity={0.9} />
        <ellipse cx={-80} cy={0} rx={28} ry={6} fill="#fff4d0" />
        <rect x={-70} y={-6.5} width={141} height={13} rx={4} fill="#3d4034" />
        <path d="M71,-6.5 L82,0 L71,6.5 Z" fill="#3d4034" />
      </g>);
    }
  });
  return { back: <g transform={`translate(${tr.x},${tr.gy}) scale(${tr.k})`}>{back}</g>,
    body: <g transform={`translate(${tr.x},${tr.gy}) scale(${tr.k})`}><GunView S={S} t={t} fires={[]} elev={el} loaded={16 - fired} /></g>,
    front: <g transform={`translate(${tr.x},${tr.gy}) scale(${tr.k})`}>{front}</g> };
}

export function katyushaSVG(t: number) {
  let shake = 0; for (const ts of T) for (const f of ts) { const d = t - f; if (d >= 0 && d < 0.2) shake = Math.max(shake, (1 - d / 0.2) * 2.2); }
  const sx = shake * Math.sin(t * 91), sy = shake * Math.cos(t * 73);
  const parts = SC.trucks.map((tr, k) => Truck({ tr, k, t }));
  const sub = SC.subs.find((s) => t >= s.t0 && t < s.t1);
  const vis = Math.min(1, t / 0.8, (SC.dur - t) / 1.0);
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9b2b5" /><stop offset="1" stopColor="#ddd5c2" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <g transform={`translate(${F(sx)},${F(sy)})`}>
        {Array.from({ length: 70 }, (_, i) => <ellipse key={i} cx={i * 20 - 10} cy={F(462 - rnd(i, 1) * 26)} rx={16} ry={F(26 + rnd(i, 2) * 22)} fill="#8c927e" opacity={0.8} />)}
        <rect x={-20} y={470} width={W + 40} height={40} fill="#8c927e" opacity={0.8} />
        <path d={`M-20,500 C300,490 700,515 1300,498 L1300,${H} L-20,${H} Z`} fill="#857a5c" />
        <path d={`M-20,560 C400,548 800,575 1300,555 L1300,${H} L-20,${H} Z`} fill="#766b50" />
        {parts.map((p, k) => <g key={"b" + k}>{p.back}</g>)}
        {parts.map((p, k) => <g key={"t" + k}>{p.body}</g>)}
        {parts.map((p, k) => <g key={"f" + k}>{p.front}</g>)}
      </g>
      <g fontFamily="DejaVu Sans, Arial, sans-serif" opacity={F(Math.max(0, vis))}>
        <rect x={24} y={22} width={520} height={34} rx={4} fill="#1f1c17" opacity={0.55} />
        <text x={36} y={45} fontSize={18} fontWeight={700} fill="#f3efe6">Baterai BM-13N · 3 peluncur · 48 roket M-13</text>
        {sub && <g>
          <rect x={240} y={608} width={800} height={70} rx={6} fill="#14120e" opacity={0.6} />
          <text x={640} y={636} textAnchor="middle" fontSize={21} fontWeight={700} fill={sub.radio ? "#d9e6c4" : "#ffe1b8"}>{sub.radio ? "📻 " : ""}{sub.ru}</text>
          <text x={640} y={663} textAnchor="middle" fontSize={17} fill="#efe9dc">{sub.id}</text>
        </g>}
      </g>
      <text x={W - 24} y={H - 12} textAnchor="end" fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={12} fill="#efe9dc" opacity={0.8}>LAB · bukan produksi · komando EL lisensi pending · roket = suara prosedural</text>
      <rect width={W} height={H} fill="#000" opacity={F(1 - Math.max(0, vis))} />
    </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).KAT = { katyushaSVG, scene: SC };
