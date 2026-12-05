// lab/v4/artillery/render_arty.tsx — SVG lembar artileri, strip keterbacaan 48/32 px, dan frame animasi tembak. LAB SAJA.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GunView, Smoke, gunState, muzzle, barrelPt, TINT, Insignia, DeInsignia, type DeMark, type Spec, type Side } from "./gun";
import { SPECS, SIDE_LABEL } from "./specs";

const F = (n: number) => Math.round(n * 10) / 10;
const D = Math.PI / 180;

/** kotak pembatas kasar (cm) pada elevasi tampilan, termasuk recoil penuh di sisi belakang */
export function bbox(S: Spec, elev = S.elev) {
  const xs: number[] = [], ys: number[] = [0];
  const add = (p: number[]) => { xs.push(p[0]); ys.push(p[1]); };
  const B = S.barrel;
  add(muzzle(S, elev, 0)); add(barrelPt(S, elev, -B.bk - S.recoil, B.bh / 2)); add(barrelPt(S, elev, B.L - B.bk, (S.tubes ? S.tubes.n * S.tubes.d / 2 : B.d1)));
  if (S.wheel) { add([(S.wheel.x ?? 0) - S.wheel.r, 0]); add([(S.wheel.x ?? 0) + S.wheel.r, S.wheel.r * 2]); }
  if (S.trail) add([S.trail.x1 - 14, S.trail.th]);
  if (S.base) { add([S.base.x0, S.base.h]); add([S.base.x1, 0]); }
  if (S.track) { add([S.track.x0, 0]); add([S.track.x1, S.track.h]); }
  for (const p of [...(S.lower ?? []), ...(S.shield ?? []), ...(S.extras ?? []).flat()]) add(p);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y1: Math.max(...ys) };
}

const GROUND = "#6d6250";

/** satu sel: meriam + tanah + skala manusia 175 cm + label */
const Cell: React.FC<{ S: Spec; w: number; h: number; k: number; t?: number; fires?: number[]; label?: boolean; smoke?: boolean }> = ({ S, w, h, k, t = 0, fires = [], label = true, smoke = false }) => {
  const b = bbox(S), gw = (b.x1 - b.x0) * k, gy = h - (label ? 46 : 14);
  const ox = (w - gw) / 2 - b.x0 * k, c = TINT[S.side];
  const st = gunState(S, t, fires);
  const mz = muzzle(S, S.elev, st.rec);
  const tubesFire = S.tubes ? fires : [];
  return (
    <g>
      <rect width={w} height={h} fill="#e9e3d6" />
      <rect y={gy} width={w} height={h - gy} fill="#d8cfbd" />
      <line x1={0} x2={w} y1={gy} y2={gy} stroke={GROUND} strokeWidth={1.2} />
      {/* skala: tinggi orang 175 cm */}
      <g transform={`translate(${F(w - 16)},${F(gy)})`}><line x1={0} x2={0} y1={0} y2={F(-175 * k)} stroke="#7a705f" strokeWidth={2} /><line x1={-4} x2={4} y1={F(-175 * k)} y2={F(-175 * k)} stroke="#7a705f" strokeWidth={2} /></g>
      <g transform={`translate(${F(ox)},${F(gy)}) scale(${k})`}>
        {smoke && fires.map((f, i) => {
          const since = t - f; if (since < 0) return null;
          // roket: asap di belakang tabung (backblast) + di moncong; meriam: asap moncong + debu tanah tipis
          const back = barrelPt(S, S.elev, -S.barrel.bk - 10, 0);
          return <g key={i}>
            {S.tubes && <Smoke x={back[0]} y={back[1]} since={since} size={60} drift={-40} seed={i + 7} color="#d9d2c4" />}
            <Smoke x={mz[0]} y={mz[1]} since={since} size={Math.max(28, S.barrel.d1 * 2.4)} drift={25} seed={i + 1} />
            {!S.tubes && <Smoke x={mz[0] * 0.6} y={8} since={since - 0.05} size={Math.max(30, S.barrel.d1 * 2)} drift={10} seed={i + 3} color="#c8b99c" />}
          </g>;
        })}
        <GunView S={S} t={t} fires={tubesFire.length ? [] : fires} loaded={S.custom ? 16 - fires.filter((f) => f <= t).length * 2 : undefined} />
        {S.tubes && fires.map((f, i) => { const since = t - f; if (since < 0 || since > 0.12) return null;
          return <g key={"rf" + i} transform={`translate(${F(mz[0])},${F(-mz[1])}) rotate(${F(-S.elev)})`} opacity={1 - since / 0.12}><circle r={30} fill="#ffcf73" opacity={0.5} /><circle r={14} fill="#fff0c0" /></g>; })}
      </g>
      {label && <g fontFamily="DejaVu Sans, Arial, sans-serif">
        <rect x={8} y={h - 38} width={10} height={10} fill={c.fill} />
        <text x={24} y={h - 28} fontSize={14} fontWeight={700} fill="#2a2620">{S.name}</text>
        <text x={24} y={h - 12} fontSize={11} fill="#4c463b">{SIDE_LABEL[S.side]} · {S.cal} · {S.role}</text>
      </g>}
    </g>);
};

export const COLS = 3, CW = 620, CH = 240, K = 0.4, HEAD = 64;

export function sheetSVG(t = 0, anim = false) {
  const rows = Math.ceil(SPECS.length / COLS), W = COLS * CW, H = HEAD + rows * CH;
  const firesOf = (i: number) => { const a = 0.4 + (i % 7) * 0.22; return [a, a + 2.6]; };
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <rect width={W} height={H} fill="#f3efe6" />
      <text x={16} y={30} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={20} fontWeight={700} fill="#2a2620">Artileri lab v4 · skala seragam {K} px/cm · garis kanan = orang 175 cm</text>
      <text x={16} y={52} fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={12} fill="#4c463b">Warna cat asli (perkiraan): Jerman Dunkelgrau RAL 7021 · Soviet hijau 4BO · bintang merah hanya di kendaraan · geometri perkiraan ±10% (lihat specs.ts) · LAB, belum produksi</text>
      {SPECS.map((S, i) => {
        const fires = anim ? firesOf(i) : [];
        const tubeFires = S.tubes ? fires.flatMap((f) => Array.from({ length: S.id === "bm13" ? 8 : S.tubes!.n * 2 }, (_, j) => f + j * (S.id === "bm13" ? 0.12 : 0.28))) : fires;
        return <g key={S.id} transform={`translate(${(i % COLS) * CW},${HEAD + Math.floor(i / COLS) * CH})`}>
          <Cell S={S} w={CW - 4} h={CH - 4} k={K} t={t} fires={tubeFires} smoke={anim} />
        </g>;
      })}
    </svg>);
  return renderToStaticMarkup(el);
}

/** strip keterbacaan: tiap meriam dipaskan ke tinggi px (48/32) — cek siluet masih terbaca */
export function stripSVG(px: number) {
  const pad = 6, cells = SPECS.map((S) => { const b = bbox(S); const k = px / Math.max(b.y1, 1); return { S, b, k, w: (b.x1 - b.x0) * k }; });
  const W = cells.reduce((a, c) => a + c.w + pad * 2, 0), H = px + pad * 2;
  let x = 0;
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={Math.ceil(W)} height={H} viewBox={`0 0 ${Math.ceil(W)} ${H}`}>
      <rect width={Math.ceil(W)} height={H} fill="#e9e3d6" />
      {cells.map(({ S, b, k, w }) => { const gx = x + pad - b.x0 * k; x += w + pad * 2;
        return <g key={S.id} transform={`translate(${F(gx)},${F(H - pad)}) scale(${k})`}><GunView S={S} /></g>; })}
    </svg>);
  return renderToStaticMarkup(el);
}

(globalThis as any).ARTY = { sheetSVG, stripSVG, n: SPECS.length };

// ───────── demo baterai (1280x720) — waktu dari demo_scene.json ─────────
import DEMO from "./demo_scene.json";
import { BY_ID } from "./specs";
export function demoSVG(t: number) {
  const W = 1280, H = 720, GY = 575;
  const seg = DEMO.segments.find((s: any) => t >= s.t0 && t < s.t1) ?? DEMO.segments[DEMO.segments.length - 1];
  const k = seg.k, fadeIn = Math.min(1, (t - seg.t0) / 0.5), fadeOut = Math.min(1, (seg.t1 - t) / 0.5), vis = Math.max(0, Math.min(fadeIn, fadeOut));
  // guncangan kamera kecil saat tembakan berat (±3 px, 0,25 dtk)
  let shake = 0;
  for (const g of seg.guns as any[]) for (const f of (g.fires ?? [])) { const d = t - f; if (d >= 0 && d < 0.25) shake = Math.max(shake, (1 - d / 0.25) * 3); }
  const sx = shake * Math.sin(t * 90), sy = shake * Math.cos(t * 77);
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c3c6" /><stop offset="1" stopColor="#e4dccb" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <g transform={`translate(${F(sx)},${F(sy)})`}>
        <path d={`M0,${GY - 40} C200,${GY - 70} 420,${GY - 30} 640,${GY - 55} S1080,${GY - 35} 1280,${GY - 60} L1280,${GY} L0,${GY} Z`} fill="#a9a48f" opacity={0.6} />
        <rect x={0} y={GY} width={W} height={H - GY} fill="#7d7258" />
        <rect x={0} y={GY} width={W} height={4} fill="#5d5442" />
        {(seg.guns as any[]).map((g, i) => {
          const S = BY_ID[g.id];
          const fires: number[] = g.ripple ? Array.from({ length: g.ripple.n }, (_, j) => g.ripple.t + j * g.ripple.dt) : g.fires;
          const mz = muzzle(S, S.elev, gunState(S, t, S.tubes ? [] : fires).rec);
          const back = barrelPt(S, S.elev, -S.barrel.bk - 10, 0);
          return <g key={g.id} transform={`translate(${g.x},${GY}) scale(${k})`}>
            {fires.map((f, j) => { const since = t - f; if (since < 0) return null; return <g key={j}>
              {S.tubes && <Smoke x={back[0]} y={back[1]} since={since} size={80} drift={-60} seed={j + 5} color="#ddd5c6" />}
              <Smoke x={mz[0]} y={mz[1]} since={since} size={Math.max(40, S.barrel.d1 * 3)} drift={35} seed={j + 1 + i * 9} />
              {!S.tubes && <Smoke x={mz[0] * 0.55} y={10} since={since - 0.04} size={Math.max(50, S.barrel.d1 * 2.6)} drift={15} seed={j + 3} color="#b8a888" />}
            </g>; })}
            <GunView S={S} t={t} fires={S.tubes ? [] : fires} loaded={S.custom ? 16 - fires.filter((f) => f <= t).length : undefined} />
            {S.tubes && fires.map((f, j) => { const since = t - f; if (since < 0 || since > 0.12) return null;
              return <g key={"rf" + j} transform={`translate(${F(mz[0])},${F(-mz[1])}) rotate(${F(-S.elev)})`} opacity={1 - since / 0.12}><circle r={40} fill="#ffcf73" opacity={0.5} /><circle r={18} fill="#fff0c0" /></g>; })}
            {/* roket BM-13: garis lintasan singkat setelah ripple */}
            {g.ripple && fires.map((f, j) => { const since = t - f; if (since < 0 || since > 0.9) return null; const d = 400 + since * 2600, a = S.elev * D;
              return <line key={"rk" + j} x1={F(mz[0] + Math.cos(a) * (d - 160))} y1={F(-(mz[1] + Math.sin(a) * (d - 160) - 6 * j % 30))} x2={F(mz[0] + Math.cos(a) * d)} y2={F(-(mz[1] + Math.sin(a) * d - 6 * j % 30))} stroke="#f1e6c8" strokeWidth={10} opacity={1 - since / 0.9} />; })}
          </g>;
        })}
      </g>
      <g fontFamily="DejaVu Sans, Arial, sans-serif" opacity={vis}>
        <rect x={24} y={22} width={560} height={34} rx={4} fill="#1f1c17" opacity={0.55} />
        <text x={36} y={45} fontSize={18} fontWeight={700} fill="#f3efe6">{seg.title}</text>
      </g>
      <text x={W - 24} y={H - 18} textAnchor="end" fontFamily="DejaVu Sans, Arial, sans-serif" fontSize={12} fill="#efe9dc" opacity={0.8}>LAB · bukan produksi · suara ElevenLabs lisensi pending</text>
      <rect width={W} height={H} fill="#000" opacity={1 - vis} />
    </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).ARTY.demoSVG = demoSVG; (globalThis as any).ARTY.demo = DEMO;

// ───────── lembar referensi warna + lambang per faksi (1280x560) ─────────
export function nationSVG() {
  const W = 1280, H = 600;
  const N: { side: Side; name: string; paint: string; mark: string; era?: "early" | "late" }[] = [
    { side: "de", name: "Jerman", paint: "Dunkelgrau RAL 7021 (s/d 1943)", mark: "tanpa lambang (aturan channel)" },
    { side: "su", name: "Soviet", paint: "Hijau pelindung 4BO", mark: "bintang merah, tepi putih tipis" },
    { side: "al", name: "Amerika Serikat", paint: "Olive Drab No. 9", mark: "bintang putih dalam lingkaran (1944)" },
    { side: "uk", name: "Inggris 1940–42", paint: "SCC No. 2 cokelat", mark: "roundel merah-putih-biru", era: "early" },
    { side: "uk", name: "Inggris 1944–45", paint: "SCC No. 15 / SCC No. 2", mark: "bintang putih Sekutu", era: "late" },
  ];
  const cw = W / N.length;
  const el = (<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily="DejaVu Sans, Arial, sans-serif">
    <rect width={W} height={H} fill="#f2efe8" />
    <text x={20} y={34} fontSize={22} fontWeight={700} fill="#2b2720">Warna cat asli + lambang pengenal per faksi (lab v4)</text>
    <text x={20} y={56} fontSize={12} fill="#4c463b">Warna = nilai tengah perkiraan layar (cat era perang pudar, beda tiap pabrik). Lambang di kendaraan; meriam tarik umumnya tanpa lambang.</text>
    {N.map((n, i) => { const c = TINT[n.side], x = i * cw + 12, w = cw - 24;
      return <g key={i}>
        <rect x={x} y={80} width={w} height={300} rx={6} fill={c.fill} />
        <rect x={x} y={80} width={w} height={300} rx={6} fill="none" stroke={c.dark} strokeWidth={4} />
        <line x1={x + 10} y1={92} x2={x + w - 10} y2={92} stroke={c.hi} strokeWidth={2} opacity={0.5} />
        <Insignia side={n.side} cx={x + w / 2} cy={230} r={70} era={n.era} />
        {n.side === "de" && <text x={x + w / 2} y={236} textAnchor="middle" fontSize={14} fill="#c9ccd0">(tanpa lambang)</text>}
        {[c.fill, c.dark, c.hi].map((col, k) => <g key={k}><rect x={x + k * (w / 3)} y={392} width={w / 3 - 4} height={34} fill={col} /><text x={x + k * (w / 3) + 4} y={442} fontSize={11} fill="#4c463b">{col}</text></g>)}
        <text x={x} y={472} fontSize={17} fontWeight={700} fill="#2b2720">{n.name}</text>
        <text x={x} y={494} fontSize={12} fill="#4c463b">{n.paint}</text>
        <text x={x} y={514} fontSize={12} fill="#4c463b">{n.mark}</text>
      </g>; })}
    <text x={20} y={H - 18} fontSize={11} fill="#6b6457">LAB · bukan produksi · sumber warna/lambang: lihat lab/v4/README.md (bagian warna faksi)</text>
  </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).ARTY.nationSVG = nationSVG;

// ───────── opsi penanda Jerman (1280x720): 6 opsi × 2 warna dasar ─────────
export function germanSVG() {
  const W = 1280, H = 720;
  const O: { k: DeMark; name: string; note: string; ok: string }[] = [
    { k: "balken39", name: "Salib putih polos", note: "Polandia, Sep 1939", ok: "akurat (1939)" },
    { k: "balken", name: "Balkenkreuz", note: "inti hitam + sayap putih, 1940–45", ok: "akurat (standar)" },
    { k: "balkenLate", name: "Balkenkreuz garis", note: "tanpa inti hitam, akhir perang", ok: "akurat (1944–45)" },
    { k: "eisernes", name: "Eisernes Kreuz", note: "lengan melebar, pola PD I", ok: "TIDAK akurat (PD II)" },
    { k: "div1pz", name: "Daun ek · 1. Pz-Div", note: "lambang divisi, putih", ok: "akurat (divisi tsb.)" },
    { k: "divGD", name: "Helm · GD-Div", note: "Großdeutschland, dari 1942", ok: "akurat (divisi tsb.)" },
  ];
  const base = [{ fill: "#454b50", dark: "#2a2e32", label: "Dunkelgrau RAL 7021 (s/d Feb 1943)" }, { fill: "#b59a62", dark: "#7d6a42", label: "Dunkelgelb RAL 7028 (1943–45 · Bagration 1944)" }];
  const cw = W / O.length;
  const el = (<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily="DejaVu Sans, Arial, sans-serif">
    <rect width={W} height={H} fill="#f2efe8" />
    <text x={20} y={34} fontSize={22} fontWeight={700} fill="#2b2720">Opsi penanda Jerman · pilih yang cocok (tanpa swastika / rune / elang)</text>
    <text x={20} y={56} fontSize={12} fill="#4c463b">Baris atas: cat Dunkelgrau (1939–43). Baris bawah: Dunkelgelb (1943–45, termasuk Bagration Jun 1944). Penanda dipakai di kendaraan; meriam tarik umumnya polos.</text>
    {base.map((b, row) => <g key={row}>
      <text x={20} y={86 + row * 250} fontSize={13} fontWeight={700} fill="#4c463b">{b.label}</text>
      {O.map((o, i) => { const x = i * cw + 10, y = 94 + row * 250, w = cw - 20;
        return <g key={i}><rect x={x} y={y} width={w} height={220} rx={6} fill={b.fill} stroke={b.dark} strokeWidth={4} />
          <DeInsignia kind={o.k} cx={x + w / 2} cy={y + 110} r={62} /></g>; })}
    </g>)}
    {O.map((o, i) => { const x = i * cw + 10; return <g key={"t" + i}>
      <text x={x} y={620} fontSize={15} fontWeight={700} fill="#2b2720">{i + 1}. {o.name}</text>
      <text x={x} y={640} fontSize={12} fill="#4c463b">{o.note}</text>
      <text x={x} y={660} fontSize={12} fontWeight={700} fill={o.ok.startsWith("TIDAK") ? "#9a2a1f" : "#3d5a2a"}>{o.ok}</text></g>; })}
    <text x={20} y={H - 16} fontSize={11} fill="#6b6457">LAB · bukan produksi · sumber: Wikipedia "Balkenkreuz", panzerworld.com (Balkenkreuz, unit insignia), handgrenadedivision.com (penempatan), mikesresearch.com (Großdeutschland)</text>
  </svg>);
  return renderToStaticMarkup(el);
}
(globalThis as any).ARTY.germanSVG = germanSVG;
