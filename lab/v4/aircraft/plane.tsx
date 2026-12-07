// lab/v4/aircraft/plane.tsx — rig pesawat tampak samping (lab v4). LAB SAJA.
// Geometri diukur dari blueprint yang dikirim Nanda (5 Des 2026): titik dibaca dari grid zoom (piksel blueprint), lalu
// dikalibrasi ke panjang resmi (Wikipedia) dan digambar ulang dengan lengkung sendiri. Blueprint TIDAK disalin & TIDAK di-commit.
// Satuan internal: meter, x = dari ujung hidung ke belakang, z = naik (sumbu dorong = 0). Di layar hidung menghadap kanan.
import React from "react";
import { Insignia } from "../artillery/gun";
import { SurfaceTexDefs, TEX_ON } from "../fx/texture";

export type Pt = [number, number];
export type Scheme = "su_green" | "su_grey" | "su_bomber" | "de_fighter" | "de_bomber" | "de_ground" | "us_od" | "po2";
export type Engine = { nac: Pt[]; prop: { x: number; y: number; r: number; blades: number }; spinner?: Pt[] };
export type PlaneSpec = {
  id: string; name: string; side: "su" | "de"; role: string; len: number; span: number; src: string[];
  /** kalibrasi: titik hidung (px blueprint, sumbu dorong) dan x ekor (px) */
  cal: { nose: Pt; tailX: number; ref: string };
  body: Pt[]; canopy?: Pt[][]; wing?: Pt[]; stab?: Pt[]; extra?: { pts: Pt[]; tone: "dark" | "under" | "metal" | "glass" | "upper" }[];
  /** mesin: tunggal di hidung, atau nasel (pesawat bermesin dua, nasel sisi dekat) */
  engines: Engine[];
  gear: { main: { x: number; y: number; r: number; top: Pt }; tail: { x: number; y: number; r: number; top: Pt }; tri?: false; /** roda tetap bertutup (Ju 87) */ spat?: Pt[] };
  /** knalpot: x0,y = titik pertama (px crop), n buah, jarak dx meter ke arah ekor */
  exhaust?: ({ x0: number; y: number; n: number; dx: number } | null)[]; thinStab?: boolean;
  scheme: Scheme; mark: { fus: Pt; fin?: Pt; r: number };
  /** biplan: sayap atas + bawah sebagai poligon, strut sebagai garis */
  struts?: [Pt, Pt][];
  notes?: string;
};

// px blueprint -> meter
export function toM(sp: PlaneSpec) {
  const [nx, ny] = sp.cal.nose, k = sp.len / (sp.cal.tailX - nx);
  const f = (p: Pt): Pt => [(p[0] - nx) * k, (ny - p[1]) * k];
  const fp = (ps?: Pt[]) => ps?.map(f);
  return { k, f, fp,
    body: fp(sp.body)!, canopy: sp.canopy?.map((c) => c.map(f)), wing: fp(sp.wing), stab: fp(sp.stab),
    extra: sp.extra?.map((e) => ({ tone: e.tone, pts: e.pts.map(f) })),
    engines: sp.engines.map((e) => ({ nac: e.nac.map(f), spinner: e.spinner?.map(f), prop: { x: (e.prop.x - nx) * k, y: (ny - e.prop.y) * k, r: e.prop.r * k, blades: e.prop.blades } })),
    gear: { main: { x: (sp.gear.main.x - nx) * k, y: (ny - sp.gear.main.y) * k, r: sp.gear.main.r * k, top: f(sp.gear.main.top) },
            tail: { x: (sp.gear.tail.x - nx) * k, y: (ny - sp.gear.tail.y) * k, r: sp.gear.tail.r * k, top: f(sp.gear.tail.top) }, spat: fp(sp.gear.spat) },
    k, nx, ny,
    mark: { fus: f(sp.mark.fus), fin: sp.mark.fin ? f(sp.mark.fin) : undefined, r: sp.mark.r * k },
    struts: sp.struts?.map(([a, b]) => [f(a), f(b)] as [Pt, Pt]) };
}

const F = (n: number) => Math.round(n * 1000) / 1000;
/** Catmull-Rom tertutup -> Bezier (lengkung halus lewat semua titik ukur) */
export const smooth = (p: Pt[], closed = true) => {
  const n = p.length, g = (i: number) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${F(p[0][0])},${F(-p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += ` C${F(b[0] + (c[0] - a[0]) / 6)},${F(-(b[1] + (c[1] - a[1]) / 6))} ${F(c[0] - (e[0] - b[0]) / 6)},${F(-(c[1] - (e[1] - b[1]) / 6))} ${F(c[0])},${F(-c[1])}`;
  }
  return d + (closed ? " Z" : "");
};

export const SCHEMES: Record<Scheme, { up: string; up2?: string; low: string; line: string; note: string }> = {
  su_green: { up: "#4f5d33", up2: "#26281f", low: "#9bb7c6", line: "#2a2c20", note: "AMT-4 hijau + AMT-6 hitam / AMT-7 biru muda (VVS 1941–43)" },
  su_grey: { up: "#7b8a8f", up2: "#4c5659", low: "#a9c1cc", line: "#2c3133", note: "AMT-11 abu-biru + AMT-12 abu tua / AMT-7 (VVS 1943–45)" },
  su_bomber: { up: "#56603a", up2: "#2c2f24", low: "#93afbf", line: "#2a2c20", note: "hijau + hitam / biru muda (pembom VVS)" },
  de_fighter: { up: "#5d6466", up2: "#3e4648", low: "#a9b6bc", line: "#2c3133", note: "RLM 74/75 / 76 (pemburu Luftwaffe 1941–44)" },
  de_bomber: { up: "#3b4635", up2: "#2a3126", low: "#8fa9b8", line: "#22271f", note: "RLM 70/71 / 65 (pembom Luftwaffe)" },
  de_ground: { up: "#6d6a4a", up2: "#4a4a36", low: "#a5b4b8", line: "#2c2c22", note: "RLM 79/80-like / 76 (Front Timur, perkiraan)" },
  us_od: { up: "#5e5a3c", low: "#8e8f87", line: "#2a2a22", note: "Olive Drab 41 / Neutral Grey 43 (P-39 Lend-Lease, bintang merah)" },
  po2: { up: "#4c5a35", low: "#9cb5bf", line: "#2a2c20", note: "AMT-4 hijau / biru muda (Po-2, kain)" },
};

/** profil sayap NACA 4-digit (tebal t, camber m) dari bbox titik ukur: tampak samping = irisan tipis, bukan gumpalan.
 *  Tepi depan = x terkecil (hidung di x≈0). inc = sudut pasang (derajat, tepi depan naik). */
export const airfoil = (pts: Pt[], t = 0.13, m = 0.02, inc = 1.5) => {
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), x0 = Math.min(...xs), c = Math.max(...xs) - x0, zc = (Math.min(...zs) + Math.max(...zs)) / 2;
  const a = (inc * Math.PI) / 180, up: string[] = [], lo: string[] = [];
  for (let i = 0; i <= 28; i++) { const u = (1 - Math.cos((i / 28) * Math.PI)) / 2;
    const yt = 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
    const ycc = u < 0.4 ? (m / 0.16) * (0.8 * u - u * u) : (m / 0.36) * (0.2 + 0.8 * u - u * u);
    const P = (z: number) => { const x = u * c, zz = (z - (u - 0.25) * Math.tan(a)) * c; return `${F(x0 + x)},${F(-(zc + zz))}`; };
    up.push(P(ycc + yt)); lo.unshift(P(ycc - yt)); }
  return `M${up.join(" L")} L${lo.join(" L")} Z`;
};

const mix = (a: string, b: string, k: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

/** Pesawat tampak samping. Satuan: meter (bungkus dengan scale px/m). hidung ke kanan. t = detik (baling-baling), gear 0..1 (1 = turun) */
export function Plane({ sp, t = 0, gear = 0, rpm = 1400, uid = "p", wire = false }: { sp: PlaneSpec; t?: number; gear?: number; rpm?: number; uid?: string; wire?: boolean }) {
  const M = toM(sp), S = SCHEMES[sp.scheme], L = sp.len, o: React.ReactNode[] = [], id = (s: string) => `${uid}-${sp.id}-${s}`;
  const bodyD = smooth(M.body);
  if (wire) return <g fill="none" stroke="#ff2d55" strokeWidth={0.03}><path d={bodyD} />{M.canopy?.map((c, i) => <path key={i} d={smooth(c)} stroke="#0050ff" />)}
    {M.wing && <path d={smooth(M.wing)} stroke="#00a050" />}{M.stab && <path d={smooth(M.stab)} stroke="#00a050" />}
    {M.engines.map((e, i) => <g key={"e" + i}>{e.nac.length ? <path d={smooth(e.nac)} stroke="#ff8c00" /> : null}<line x1={e.prop.x} y1={-e.prop.y - e.prop.r} x2={e.prop.x} y2={-e.prop.y + e.prop.r} stroke="#7a00ff" /></g>)}
    {M.gear.spat && <path d={smooth(M.gear.spat)} stroke="#ff8c00" />}{[M.gear.main, M.gear.tail].map((w, i) => <circle key={"g" + i} cx={w.x} cy={-w.y} r={w.r} stroke="#7a00ff" />)}</g>;
  // batas atas/bawah kamuflase: garis bergelombang di ±40 % tinggi badan
  const zs = M.body.map((p) => p[1]), zTop = Math.max(...zs), zBot = Math.min(...zs), zSplit = zBot + (zTop - zBot) * 0.34;
  let wave = `M-1,${F(-zSplit)}`; for (let i = 0; i <= 40; i++) { const x = (i / 40) * (L + 2) - 1; wave += ` L${F(x)},${F(-(zSplit + 0.05 * Math.sin(x * 2.3) + 0.03 * Math.sin(x * 5.1)))}`; }
  wave += ` L${L + 2},${-zTop - 3} L-1,${-zTop - 3} Z`;
  const blot: React.ReactNode[] = [];
  if (S.up2) for (let i = 0; i < 9; i++) { const x = (i + 0.3) * L / 9, z = zSplit + (zTop - zSplit) * (0.55 + 0.35 * Math.sin(i * 2.7)), r = L * (0.035 + 0.02 * Math.sin(i * 1.9));
    blot.push(<ellipse key={i} cx={F(x)} cy={F(-z)} rx={F(r * 1.8)} ry={F(r)} fill={S.up2} transform={`rotate(${F(10 * Math.sin(i * 3.1))},${F(x)},${F(-z)})`} />); }
  o.push(<defs key="d"><clipPath id={id("b")}><path d={bodyD} /></clipPath>
    <linearGradient id={id("sh")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.16} /><stop offset="0.45" stopColor="#ffffff" stopOpacity={0} /><stop offset="1" stopColor="#000000" stopOpacity={0.22} /></linearGradient><linearGradient id={id("wg")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(S.up, "#ffffff", 0.12)} /><stop offset="0.5" stopColor={S.up} /><stop offset="0.62" stopColor={S.low} /><stop offset="1" stopColor={mix(S.low, "#000000", 0.25)} /></linearGradient>
    <linearGradient id={id("ng")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.2} /><stop offset="0.4" stopColor="#ffffff" stopOpacity={0} /><stop offset="0.7" stopColor="#000000" stopOpacity={0.1} /><stop offset="1" stopColor="#000000" stopOpacity={0.35} /></linearGradient>
    {TEX_ON && <SurfaceTexDefs id={id("tx")} />}</defs>);
  // sayap (sisi jauh tertutup badan; yang terlihat = pangkal sayap dekat) digambar DI DEPAN badan bawah
  // gear (di belakang badan)
  const g = M.gear, gd = Math.max(0, Math.min(1, gear));
  const gearN = (w: typeof g.main, key: string, big: boolean) => { if (gd <= 0.01) return null;
    const cx = w.top[0] + (w.x - w.top[0]) * gd, cy = w.top[1] + (w.y - w.top[1]) * gd;
    return <g key={key}><line x1={F(w.top[0])} y1={F(-w.top[1])} x2={F(cx)} y2={F(-cy)} stroke="#3a3a34" strokeWidth={F(big ? w.r * 0.32 : w.r * 0.5)} strokeLinecap="round" />
      <circle cx={F(cx)} cy={F(-cy)} r={F(w.r)} fill="#1d1d1b" /><circle cx={F(cx)} cy={F(-cy)} r={F(w.r * 0.55)} fill="#6a6a62" /><circle cx={F(cx)} cy={F(-cy)} r={F(w.r * 0.16)} fill="#2a2a26" /></g>; };
  o.push(gearN(g.tail, "gt", false));
  // stabilisator horizontal (sisi jauh agak gelap)
  const stabD = M.stab ? (sp.thinStab === false ? smooth(M.stab) : airfoil(M.stab, 0.1, 0, 0)) : "";
  if (M.stab) o.push(<path key="stab2" d={stabD} fill={mix(S.up, "#000000", 0.25)} transform={`translate(${F(-0.05)},${F(-0.02)})`} />);
  // badan
  o.push(<path key="body" d={bodyD} fill={S.low} />);
  o.push(<g key="cam" clipPath={`url(#${id("b")})`}><path d={wave} fill={S.up} />{blot}
    {M.extra?.filter((e) => e.tone !== "glass").map((e, i) => <path key={i} d={smooth(e.pts)} fill={e.tone === "dark" ? "#1e1f1c" : e.tone === "metal" ? "#8d8f88" : e.tone === "under" ? S.low : S.up} opacity={e.tone === "dark" ? 0.85 : 1} />)}
    <rect x={-1} y={-zTop - 3} width={L + 2} height={zTop - zBot + 6} fill={`url(#${id("sh")})`} />
    {/* garis panel: tiap 12 % panjang */}
    {Array.from({ length: 7 }, (_, i) => <line key={"pl" + i} x1={F(L * (0.14 + i * 0.12))} y1={F(-zTop - 1)} x2={F(L * (0.14 + i * 0.12) + 0.05)} y2={F(-zBot + 1)} stroke={S.line} strokeWidth={0.015} opacity={0.14} />)}
    <path d={wave} fill="none" stroke={S.line} strokeWidth={0.012} opacity={0.2} />
    {/* tekstur: noda cuaca/jelaga memanjang searah aliran udara + cat terkelupas halus (efek tekstur, 5 Des 2026) */}
    {TEX_ON && <><rect x={-1} y={-zTop - 1} width={L + 2} height={zTop - zBot + 2} filter={`url(#${id("tx")}-weather)`} opacity={0.35} />
      <rect x={-1} y={-zTop - 1} width={L + 2} height={zTop - zBot + 2} filter={`url(#${id("tx")}-chip)`} opacity={0.25} /></>}</g>);
  // lambang
  if (sp.side === "su") { o.push(<Insignia key="mk" side="su" cx={M.mark.fus[0]} cy={-M.mark.fus[1]} r={M.mark.r} era="late" />); if (M.mark.fin) o.push(<Insignia key="mk2" side="su" cx={M.mark.fin[0]} cy={-M.mark.fin[1]} r={M.mark.r * 0.85} era="late" />); }
  else o.push(<Insignia key="mk" side="de" cx={M.mark.fus[0]} cy={-M.mark.fus[1]} r={M.mark.r} />);   // tanpa swastika di sirip (aturan kanal)
  // stabilisator dekat
  if (M.stab) o.push(<path key="stab" d={stabD} fill={S.up} stroke={S.line} strokeWidth={0.015} />);
  // kanopi
  M.canopy?.forEach((c, i) => o.push(<g key={"cn" + i}><path d={smooth(c)} fill="#9fb3b8" stroke="#2b2f2c" strokeWidth={0.035} />
    <path d={smooth(c)} fill="#ffffff" opacity={0.18} transform={`translate(0,${F(0.04)}) scale(1,0.98)`} />
    {(() => { const xs = c.map((p) => p[0]), zs = c.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), n = Math.max(2, Math.round((b - a) / 0.45));
      return <g clipPath={`url(#${id("cc" + i)})`}><clipPath id={id("cc" + i)}><path d={smooth(c)} /></clipPath>
        {Array.from({ length: n - 1 }, (_, k) => { const x = a + ((k + 1) * (b - a)) / n; return <line key={k} x1={F(x)} y1={F(-Math.max(...zs) - 0.1)} x2={F(x + 0.06)} y2={F(-Math.min(...zs) + 0.1)} stroke="#2b2f2c" strokeWidth={0.035} />; })}
        <path d={smooth(c)} fill="none" stroke="#2b2f2c" strokeWidth={0.05} /></g>; })()}</g>));
  M.extra?.filter((e) => e.tone === "glass").forEach((e, i) => o.push(<path key={"gl" + i} d={smooth(e.pts)} fill="#9fb3b8" stroke="#2b2f2c" strokeWidth={0.03} />));
  // sayap pangkal + nasel + mesin
  if (M.wing) { const wd = airfoil(M.wing, 0.13, 0.02, 1.5);
    o.push(<g key="wing"><path d={wd} fill={`url(#${id("wg")})`} stroke={S.line} strokeWidth={0.015} /><path d={wd} fill="none" stroke="#ffffff" strokeWidth={0.02} opacity={0.12} transform={`translate(0,${F(-0.015)})`} /></g>); }
  if (M.struts) o.push(<g key="st" stroke="#3a3a30" strokeWidth={0.05} strokeLinecap="round">{M.struts.map(([a, b], i) => <line key={i} x1={F(a[0])} y1={F(-a[1])} x2={F(b[0])} y2={F(-b[1])} />)}</g>);
  o.push(gearN(g.main, "gm", true));
  if (g.spat && gd > 0.5) o.push(<path key="spat" d={smooth(g.spat)} fill={S.up} stroke={S.line} strokeWidth={0.015} />);
  M.engines.forEach((e, i) => {
    if (e.nac.length) { const nd = smooth(e.nac), xs = e.nac.map((p) => p[0]), zs = e.nac.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), cw = x0 + (x1 - x0) * 0.1;
      o.push(<g key={"nc" + i}><clipPath id={id("nc" + i)}><path d={nd} /></clipPath><path d={nd} fill={S.up} />
        <g clipPath={`url(#${id("nc" + i)})`}><rect x={F(x0 - 0.1)} y={F(-Math.max(...zs) - 0.05)} width={F(x1 - x0 + 0.2)} height={F(Math.max(...zs) - Math.min(...zs) + 0.1)} fill={`url(#${id("ng")})`} />
          <line x1={F(cw)} y1={F(-Math.max(...zs) - 0.1)} x2={F(cw)} y2={F(-Math.min(...zs) + 0.1)} stroke={S.line} strokeWidth={0.03} opacity={0.6} /></g>
        <path d={nd} fill="none" stroke={S.line} strokeWidth={0.015} /></g>); }
    if (sp.exhaust?.[i]) { const ex = sp.exhaust[i], k = M.k; for (let j = 0; j < ex.n; j++) { const x = (ex.x0 - M.nx) * k + j * ex.dx, z = (M.ny - ex.y) * k;
      o.push(<rect key={"ex" + i + j} x={F(x - 0.05)} y={F(-z - 0.035)} width={0.1} height={0.07} rx={0.02} fill="#2b221c" stroke="#6b4a2f" strokeWidth={0.01} />); } }
    if (e.spinner) o.push(<path key={"sp" + i} d={smooth(e.spinner)} fill={sp.side === "su" ? "#b23a2a" : "#2c3133"} />);
    // baling-baling tampak samping: piringan kabur + 1 bilah tajam berputar (proyeksi cos)
    const P = e.prop, ang = (t * rpm / 60) * 2 * Math.PI;
    // 8 Des (protokol Dio): di atas ±600 rpm bilah tidak terbaca mata/kamera → piringan transparan cepat (2 lapis, kerlip tipis per frame), tanpa bilah tajam
    if (rpm > 600) { const fl = 0.85 + 0.15 * Math.sin(t * 2 * Math.PI * 11.3 + i);
      o.push(<ellipse key={"pd" + i} cx={F(P.x)} cy={F(-P.y)} rx={F(P.r * 0.08)} ry={F(P.r)} fill="#3a3832" opacity={F(0.16 * fl)} />);
      o.push(<ellipse key={"pd2" + i} cx={F(P.x)} cy={F(-P.y)} rx={F(P.r * 0.05)} ry={F(P.r * 0.62)} fill="#3a3832" opacity={F(0.12 * fl)} />);
      o.push(<line key={"pdr" + i} x1={F(P.x)} y1={F(-P.y - P.r)} x2={F(P.x)} y2={F(-P.y + P.r)} stroke="#d9d4c6" strokeWidth={0.015} opacity={0.25} />); return; }
    o.push(<ellipse key={"pd" + i} cx={F(P.x)} cy={F(-P.y)} rx={F(P.r * 0.07)} ry={F(P.r)} fill="#2d2c28" opacity={0.18} />);
    for (let b = 0; b < P.blades; b++) { const a = ang + (b * 2 * Math.PI) / P.blades, c = Math.cos(a), w = 0.12 + 0.1 * Math.abs(Math.sin(a));
      o.push(<path key={"bl" + i + b} d={`M${F(P.x - 0.04)},${F(-P.y)} L${F(P.x - w * 0.5)},${F(-P.y - c * P.r * 0.85)} L${F(P.x)},${F(-P.y - c * P.r)} L${F(P.x + w * 0.4)},${F(-P.y - c * P.r * 0.9)} L${F(P.x + 0.04)},${F(-P.y)} Z`} fill="#26241f" opacity={rpm > 600 ? 0.35 : 1} />); }
  });
  return <g>{o}</g>;
}
