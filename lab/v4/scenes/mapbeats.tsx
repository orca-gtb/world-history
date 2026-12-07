// lab/v4/scenes/mapbeats.tsx — beat peta MODE A "War-Room" untuk FILM UTUH Bagration (perakitan 8 Des 2026). LAB SAJA.
// Satu generator data di atas StaffMap (war2d.tsx): kamera keyframe, panah tumbuh sepanjang jalur LL, cincin kepungan, arsir kantong,
// label ketik, cap tanggal, titik ledakan rel. Waktu tiap elemen diikat ke naskah VO: K(kata) = posisi kata di teks beat × durasi VO
// (perkiraan linier, toleransi ±1 dtk). Mode: BSC=mb_<nama>; durasi = jumlah panjang beat (lead 0,6 + VO + ekor 1,2).
// Kejujuran: semua garis depan & panah = SKEMATIS (status K), bukan jalur unit nyata. Angka di layar = angka di naskah (FACTCHECK).
// Tanpa simbol Nazi; tanpa wajah; tanpa korban digambar.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { W, H, BAR } from "../fx/cine";
import { TextureDefs, TextureOverlay } from "../fx/texture";
import { hash } from "../../../src/ww2/v2/math";
import { km, CITY, RIVERS, MARSH, HIGHWAY, F0, F4, F8, resample, type LL, type XY } from "../map/isomap";
import { StaffMap, War2dDefs, A, vmix, projector, typeT, caretT, KHATYN, V_WIDE, V_BALC, type View, type Front } from "./war2d";
import TIMING from "./vo_timing.json";

const TM = TIMING as Record<string, { id: string; vo: number; L: number; text: string }>;
const F = (n: number) => Math.round(n * 100) / 100;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const MONO = "DejaVu Sans Mono, monospace";
const Y0 = BAR, Y1 = H - BAR;
const xy2ll = ([x, y]: XY): LL => [y / 111 + 54, x / 65.43 + 29];
const fx = (a: LL[], b: LL[], k: number): LL[] => { const A0 = resample(a, 64), B0 = resample(b, 64); return A0.map((p, i) => xy2ll([p[0] + (B0[i][0] - p[0]) * k, p[1] + (B0[i][1] - p[1]) * k])); };
type P_ = ReturnType<typeof projector>;

// ---------- geodata tambahan (V: kota; K: garis/jalur skematis) ----------
const XL: Record<string, LL> = { Warsaw: [52.23, 21.01], Kaunas: [54.90, 23.90], Brest: [52.10, 23.69], Lublin: [51.25, 22.57], Riga: [56.95, 24.11], Lvov: [49.84, 24.03], Kiev: [50.45, 30.52],
  Moscow: [55.75, 37.62], Berezino: [53.84, 28.99], Studyanka: [54.32, 28.37], Normandy: [49.25, -0.4], Berlin: [52.52, 13.40] };
const VISTULA: LL[] = [[54.35, 18.95], [53.6, 18.8], [53.0, 18.6], [52.6, 19.6], [52.4, 20.6], [52.23, 21.05], [51.75, 21.3], [51.3, 21.9], [50.85, 21.6], [50.4, 21.0], [50.05, 20.0]];
const FJUL: LL[] = [[56.8, 23.8], [55.6, 23.4], [54.6, 22.9], [53.6, 22.4], [52.6, 21.6], [52.25, 21.25], [51.7, 21.7], [51.0, 22.2], [50.3, 22.9]];   // K: front akhir Juli 1944
const RAIL: LL[][] = [[[54.78, 32.05], [54.51, 30.42], [54.23, 28.50], [53.90, 27.56], [53.13, 26.01], [52.10, 23.69]], [[55.49, 28.78], [55.19, 30.20], [54.51, 30.42], [53.90, 30.33], [52.89, 30.03], [52.44, 30.98]],
  [[53.90, 27.56], [53.14, 29.22], [52.89, 30.03]], [[54.69, 25.28], [54.3, 26.85], [53.90, 27.56]], [[55.49, 28.78], [54.69, 25.28]], [[53.14, 29.22], [52.11, 26.10]]];

// ---------- primitif ----------
const pl = (q: [number, number][]) => "M" + q.map((p) => F(p[0]) + "," + F(p[1])).join(" L");
function cut(q: [number, number][], g: number): [number, number][] {   // potong polyline layar ke fraksi panjang g
  if (g >= 1) return q; const d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const s = d[d.length - 1] * cl(g), o: [number, number][] = [q[0]]; for (let i = 1; i < q.length; i++) { if (d[i] <= s) { o.push(q[i]); continue; }
    const k = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); o.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k]); break; } return o;
}
/** panah tebal meruncing sepanjang jalur LL; g = tumbuh 0..1; hollow = kontur (Jerman / harapan) */
function Arrow({ P, path, g, w = 16, col = A.red, hollow = false, op = 1, label, lsz = 15 }: { P: P_; path: LL[]; g: number; w?: number; col?: string; hollow?: boolean; op?: number; label?: string; lsz?: number }) {
  if (g <= 0) return null;
  const q = cut(resample(path, 48).map(P.xy), g); if (q.length < 2) return null;
  const n = q.length, L: [number, number][] = [], R: [number, number][] = [];
  const hl = Math.min(w * 2.2, 0.45 * Math.hypot(q[n - 1][0] - q[0][0], q[n - 1][1] - q[0][1]));
  let acc = 0; const tot = q.reduce((s, p, i) => i ? s + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0);
  for (let i = 0; i < n; i++) { if (i) acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (tot - acc < hl * 0.9 && i < n - 1) continue;
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, hw = w * 0.5 * (0.55 + 0.45 * acc / (tot || 1));
    const base = i === n - 1 ? [q[i][0] - tx / l * hl, q[i][1] - ty / l * hl] : q[i];
    L.push([base[0] - ty / l * hw, base[1] + tx / l * hw]); R.push([base[0] + ty / l * hw, base[1] - tx / l * hw]); }
  const e = q[n - 1], a = q[Math.max(0, n - 4)], tx = e[0] - a[0], ty = e[1] - a[1], l = Math.hypot(tx, ty) || 1, bx = e[0] - tx / l * hl, by = e[1] - ty / l * hl;
  const head: [number, number][] = [[bx - ty / l * w * 1.15, by + tx / l * w * 1.15], e, [bx + ty / l * w * 1.15, by - tx / l * w * 1.15]];
  const d = pl([...L, head[0], head[1], head[2], ...R.reverse()]) + " Z";
  const mid = q[Math.floor(n * 0.45)];
  return <g opacity={F(op)}>
    <path d={d} fill={hollow ? "none" : col} fillOpacity={hollow ? 0 : 0.88} stroke={hollow ? col : A.ink} strokeWidth={hollow ? 3 : 1.4} strokeDasharray={hollow ? "9 5" : undefined} strokeLinejoin="round" filter="url(#a-ink)" />
    {label && g > 0.5 && <text x={F(mid[0] + w)} y={F(mid[1] - w * 0.6)} fontFamily={MONO} fontWeight={700} fontSize={lsz} fill={hollow ? col : A.ink} opacity={F(sm((g - 0.5) / 0.3))} paintOrder="stroke" stroke={A.paper} strokeWidth={4}>{label}</text>}
  </g>;
}
function Ring({ P, v, c, r, d, col = A.red, label, sub }: { P: P_; v: View; c: LL; r: number; d: number; col?: string; label?: string; sub?: string }) {
  if (d <= 0) return null; const [x, y] = P.ll(c), R = r * v.s;
  return <g><circle cx={F(x)} cy={F(y)} r={F(R)} fill="none" stroke={col} strokeWidth={5} strokeDasharray="14 6" pathLength={1000} style={{ strokeDasharray: `${F(1000 * d)} 1000` } as any} transform={`rotate(-90 ${F(x)} ${F(y)})`} filter="url(#a-ink)" />
    {d >= 1 && <circle cx={F(x)} cy={F(y)} r={F(R)} fill={col} opacity={0.08} />}
    {label && d > 0.6 && <text x={F(x + R + 10)} y={F(y - 4)} fontFamily={MONO} fontWeight={700} fontSize={17} fill={col} paintOrder="stroke" stroke={A.paper} strokeWidth={4}>{label}</text>}
    {sub && d > 0.9 && <text x={F(x + R + 10)} y={F(y + 16)} fontFamily={MONO} fontSize={13} fill={A.charcoal} paintOrder="stroke" stroke={A.paper} strokeWidth={4}>{sub}</text>}
  </g>;
}
const Hatch = ({ P, poly, a }: { P: P_; poly: LL[]; a: number }) => a <= 0 ? null : <path d={pl(poly.map(P.ll)) + " Z"} fill="url(#a-hatch)" stroke={A.slate} strokeWidth={1.6} strokeDasharray="5 4" opacity={F(a)} />;
function XMark({ P, at, a, label, col = A.ink }: { P: P_; at: LL; a: number; label?: string; col?: string }) {
  if (a <= 0) return null; const [x, y] = P.ll(at), k = 13 * (1.5 - 0.5 * sm(a));
  return <g opacity={F(sm(a * 3))}><path d={`M${F(x - k)},${F(y - k)} L${F(x + k)},${F(y + k)} M${F(x - k)},${F(y + k)} L${F(x + k)},${F(y - k)}`} stroke={col} strokeWidth={5} strokeLinecap="square" filter="url(#a-ink)" />
    {label && <text x={F(x + 18)} y={F(y + 22)} fontFamily={MONO} fontWeight={700} fontSize={14} fill={col} paintOrder="stroke" stroke={A.paper} strokeWidth={4}>{label}</text>}</g>;
}
function Boom({ P, at, a, s = 1 }: { P: P_; at: LL; a: number; s?: number }) {   // kilat kecil → titik jelaga (a = detik sejak ledak)
  if (a < 0) return null; const [x, y] = P.ll(at);
  return <g>{a < 0.6 && <circle cx={F(x)} cy={F(y)} r={F(s * (6 + 30 * a))} fill="url(#a-glow)" opacity={F(1 - a / 0.6)} />}
    {a < 0.12 && <path d={`M${F(x)},${F(y - 9 * s)} L${F(x + 3 * s)},${F(y - 3 * s)} L${F(x + 9 * s)},${F(y)} L${F(x + 3 * s)},${F(y + 3 * s)} L${F(x)},${F(y + 9 * s)} L${F(x - 3 * s)},${F(y + 3 * s)} L${F(x - 9 * s)},${F(y)} L${F(x - 3 * s)},${F(y - 3 * s)} Z`} fill="#ffe2a0" />}
    <circle cx={F(x)} cy={F(y)} r={F(2.6 * s)} fill="#2b1d16" opacity={F(Math.min(0.85, a * 2))} /></g>;
}
const Txt = ({ t, t0, x, y, txt, sz = 16, col = A.charcoal, b = true, anchor = "start", cps = 26, t1 = 1e9 }: { t: number; t0: number; x: number; y: number; txt: string; sz?: number; col?: string; b?: boolean; anchor?: string; cps?: number; t1?: number }) =>
  t < t0 || t > t1 + 0.6 ? null : <text x={F(x)} y={F(y)} textAnchor={anchor as any} fontFamily={MONO} fontWeight={b ? 700 : 400} fontSize={sz} fill={col} opacity={F(1 - sm((t - t1) / 0.6))} paintOrder="stroke" stroke={A.paper} strokeWidth={4} letterSpacing={1}>{typeT(t, txt, t0, cps)}{caretT(t, txt, t0, cps)}</text>;
const TxtLL = (p: { P: P_; at: LL; dx?: number; dy?: number } & Omit<Parameters<typeof Txt>[0], "x" | "y">) => { const [x, y] = p.P.ll(p.at); return <Txt {...p} x={x + (p.dx ?? 0)} y={y + (p.dy ?? 0)} />; };
/** tanggal kiri atas (teks ketik, BUKAN stempel — aturan repo "tidak ada stempel"), berganti mengikuti daftar [t, teks] */
function DateStamp({ t, list }: { t: number; list: [number, string][] }) {
  const cur = [...list].reverse().find((d) => t >= d[0]); if (!cur) return null;
  return <text x={40} y={Y0 + 48} fontFamily={MONO} fontWeight={700} fontSize={24} fill={A.red} letterSpacing={2} paintOrder="stroke" stroke={A.paper} strokeWidth={5}>{typeT(t, cur[1], cur[0], 30)}{caretT(t, cur[1], cur[0], 30)}</text>;
}
/** pita teks bawah (gaya b12) */
const Bar = ({ t, t0, t1 = 1e9, txt, sz = 26 }: { t: number; t0: number; t1?: number; txt: string; sz?: number }) => t < t0 || t > t1 + 0.4 ? null : <g opacity={F(1 - sm((t - t1) / 0.4))}>
  <rect x={0} y={Y1 - 86} width={W} height={54} fill={A.charcoal} opacity={F(0.9 * sm((t - t0) / 0.2))} />
  <text x={W / 2} y={Y1 - 50} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={sz} fill={A.paper} letterSpacing={1}>{typeT(t, txt, t0 + 0.15, 30)}{caretT(t, txt, t0 + 0.15, 30)}</text></g>;
// teks judul besar diketik (tanpa kotak/rotasi: aturan repo "tidak ada stempel")
const Stamp = ({ t, t0, x, y, txt, sz = 40, col = A.red, t1 = 1e9 }: { t: number; t0: number; x: number; y: number; txt: string; sz?: number; rot?: number; col?: string; t1?: number }) =>
  <Txt t={t} t0={t0} x={x} y={y} txt={txt} sz={sz} col={col} anchor="middle" t1={t1} cps={22} />;
const cam = (t: number, keys: [number, View][]) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return vmix(keys[i][1], keys[i + 1][1], sm((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))); return keys[keys.length - 1][1]; };
const drift = (v: View, t: number, k = 0.004): View => ({ ...v, lo: v.lo + 3 * k * t / Math.max(0.3, v.s) });   // geser pelan tanpa ubah skala (zoom hanya momen penting)
const fr = (p: LL[], d = 1, o: Partial<Front> = {}): Front => ({ p, d, col: A.red, w: 4.2, ...o });

// ---------- tabel mode ----------
type Ctx = { t: number; K: (kw: string, n?: number) => number; B: (n: number) => number };
type Out = { v: View; fronts?: Front[]; extra?: (P: P_, v: View) => React.ReactNode; over?: React.ReactNode; label?: string; cities?: boolean; dates?: [number, string][]; lamp?: number };
const V = (lo: number, la: number, s: number): View => ({ lo, la, s });
const SOV = A.red, GER = A.slate;
const Caps = ({ P, v, names }: { P: P_; v: View; names: string[] }) => v.s > 0.3 ? null : <g>{names.map((n) => { const c = (XL as any)[n] ?? (CITY as any)[n], [x, y] = P.ll(c);
  return <g key={n}><circle cx={F(x)} cy={F(y)} r={3.5} fill={A.charcoal} /><text x={F(x + 7)} y={F(y - 6)} fontFamily={MONO} fontSize={13} fill={A.charcoal}>{n.toUpperCase()}</text></g>; })}</g>;

const MODES: Record<string, { beats: number[]; f: (c: Ctx) => Out }> = {
  // 1.2 sisa: angka diperdebatkan → front sobek → jalan ke Polandia
  torn: { beats: [2], f: ({ t, K }) => ({ v: cam(t, [[K("Historians") - 1, V_BALC], [K("torn open"), V(27.8, 53.9, 1.05)], [K("road to Poland") + 2, V(25.5, 53.4, 0.62)]]), label: "SCHEMATIC · SUMMER 1944",
    fronts: [fr(t < K("torn open") ? F0 : fx(F0, F8, sm((t - K("torn open")) / 2.5)), 1, { dash: t > K("torn open") ? "16 10" : undefined })],
    extra: (P) => <g>
      <Txt t={t} t0={K("Historians")} x={W - 40} y={Y0 + 70} anchor="end" txt="EXACT LOSSES: FIGURES VARY BY SOURCE" sz={15} col={A.slate} />
      <Arrow P={P} path={[[53.9, 28.4], [53.6, 26.2], [52.9, 24.0], [52.4, 21.6]]} g={sm((t - K("road to Poland") + 0.3) / 1.6)} w={30} label="THE ROAD TO POLAND" lsz={18} />
      <TxtLL P={P} at={XL.Warsaw} dx={10} dy={-8} t={t} t0={K("road to Poland") + 1} txt="WARSAW" sz={15} /></g> }) },
  // 1.3b: pendudukan, desa dibakar, Khatyn (sebelum trzoomv)
  khatyn: { beats: [4], f: ({ t, K }) => ({ v: cam(t, [[0, V(28.4, 53.8, 1.5)], [K("Khatyn") - 1, V(28.1, 54.0, 2.3)], [K("Khatyn") + 3, V(27.95, 54.3, 6.5)]]), label: "SCHEMATIC · OCCUPIED BELARUS 1941–44",
    fronts: [fr(F0, 1, { op: 0.4 })], dates: [[0, "JUNE 1941 →"], [K("Khatyn"), "22 MARCH 1943"]],
    extra: (P) => <g>
      <Ring P={P} v={V(0, 0, 1)} c={CITY.Minsk} r={14} d={sm((t - K("Minsk had")) / 1.2)} col={GER} label="MINSK · OCCUPIED SINCE JUNE 1941" />
      {Array.from({ length: 90 }, (_, i) => { const at: LL = [52.3 + 3.1 * hash(i * 17 + 3), 24.4 + 6.2 * hash(i * 29 + 7)], a = t - K("burned") - i * 0.045; return a > 0 && <circle key={i} cx={F(P.ll(at)[0])} cy={F(P.ll(at)[1])} r={4} fill="#2b1d16" stroke={A.red} strokeWidth={1.6} opacity={F(sm(a / 0.3) * 0.85)} />; })}
      <Txt t={t} t0={K("burned") + 1} x={W - 40} y={Y0 + 70} anchor="end" txt="EACH DOT: ILLUSTRATIVE, NOT A MAPPED VILLAGE" sz={13} col={A.slate} b={false} />
      <Ring P={P} v={cam(t, [[0, V(28.4, 53.8, 1.5)], [K("Khatyn") - 1, V(28.1, 54.0, 2.3)], [K("Khatyn") + 3, V(27.95, 54.3, 6.5)]])} c={KHATYN} r={2.2} d={sm((t - K("Khatyn") - 1.5) / 1)} label="KHATYN" sub="149 PEOPLE KILLED IN ONE DAY" />
    </g> }) },
  // 1.4 awal: lima langkah (sebelum b14)
  steps: { beats: [5], f: ({ t, K }) => ({ v: drift(V_BALC, t), label: "THIS FILM · FIVE STEPS", fronts: [fr(F0)],
    extra: (P) => <g>
      <Arrow P={P} path={[[53.4, 28.6], [51.9, 27.6], [50.6, 26.8]]} g={sm((t - K("deception")) / 1)} w={24} col={GER} hollow label="1 · THE DECEPTION" />
      {Array.from({ length: 16 }, (_, i) => <Boom key={i} P={P} at={resample(F0, 16).map(xy2ll)[i]} a={t - K("barrage") - i * 0.07} s={1.3} />)}
      <Txt t={t} t0={K("barrage")} x={P.ll([55.3, 31.4])[0]} y={P.ll([55.3, 31.4])[1]} txt="2 · THE BARRAGE" sz={16} col={SOV} />
      {(["Vitebsk", "Orsha", "Mogilev", "Bobruisk"] as const).map((n, i) => { const a = sm((t - K("fortress") - i * 0.2) / 0.3), [x, y] = P.ll(CITY[n]); return a > 0 && <circle key={n} cx={F(x)} cy={F(y)} r={F(14 * (1.6 - 0.6 * a))} fill="none" stroke={A.charcoal} strokeWidth={3} strokeDasharray="4 3" opacity={F(a)} />; })}
      <Txt t={t} t0={K("fortress") + 0.6} x={P.ll([54.0, 31.0])[0] + 20} y={P.ll([54.0, 31.0])[1]} txt="3 · FORTRESS CITIES" sz={16} />
    </g> }) },
  // 2.1: maskirovka + nama operasi (setelah sc03b)
  plan: { beats: [6], f: ({ t, K }) => ({ v: cam(t, [[8, V(30.5, 53.2, 0.55)], [K("Red Army had"), V(29.6, 53.6, 0.8)], [K("named Bagration") + 2, V_BALC]]), label: "STAVKA · SPRING 1944", fronts: [fr(F0), fr([[52.05, 27.4], [51.85, 26.3], [51.45, 25.3], [51.15, 24.9], [50.6, 24.8], [50.0, 25.3], [49.4, 25.9], [48.8, 26.6]], 1)],
    extra: (P) => <g>
      <Arrow P={P} path={[[54.6, 33.0], [54.4, 31.6]]} g={sm((t - 12) / 1.2)} w={22} label="WHERE THE ENEMY IS WEAKEST" />
      <Arrow P={P} path={[[51.0, 30.0], [50.6, 27.5]]} g={sm((t - 15) / 1.2)} w={20} col={GER} hollow label="WHERE THEY EXPECT IT" />
      <Stamp t={t} t0={K("maskirovka")} x={W / 2} y={Y0 + 120} txt="МАСКИРОВКА · MASKIROVKA" sz={34} rot={-4} />
      <Txt t={t} t0={K("maskirovka") + 1.4} x={W / 2} y={Y0 + 165} anchor="middle" txt="CAMOUFLAGE · DECEPTION ON THE SCALE OF ARMIES" sz={16} t1={K("named Bagration") - 0.5} />
      <Stamp t={t} t0={K("named Bagration")} x={W / 2} y={Y1 - 120} txt="OPERATION BAGRATION" sz={44} rot={3} col={A.charcoal} />
      <Txt t={t} t0={K("Borodino")} x={W / 2} y={Y1 - 62} anchor="middle" txt="GEN. P. I. BAGRATION · MORTALLY WOUNDED AT BORODINO, 1812" sz={15} col={A.slate} />
    </g> }) },
  // 2.1b: logika Jerman — selatan
  south: { beats: [7], f: ({ t }) => ({ v: cam(t, [[0, V(27.5, 51.4, 0.55)], [14, V(25.5, 52.4, 0.42)], [24, V(28.0, 53.0, 0.6)]]), label: "SCHEMATIC · SPRING 1944",
    fronts: [fr(F0), fr([[52.05, 27.4], [51.85, 26.3], [51.45, 25.3], [51.15, 24.9], [50.6, 24.8], [50.0, 25.3], [49.4, 25.9], [48.8, 26.6], [48.2, 27.3], [47.6, 27.8]], sm((t - 3) / 2))],
    extra: (P) => <g>
      <Arrow P={P} path={[[50.4, 31.0], [49.6, 28.2], [48.5, 26.5]]} g={sm((t - 2) / 2.5)} w={30} label="SPRING 1944: ACROSS UKRAINE" />
      <TxtLL P={P} at={XL.Kiev} dx={8} dy={-8} t={t} t0={1} txt="KIEV" sz={14} b={false} /><TxtLL P={P} at={XL.Lvov} dx={8} dy={-8} t={t} t0={1} txt="LVOV" sz={14} b={false} />
      <Arrow P={P} path={[[50.0, 25.2], [51.8, 23.8], [53.8, 22.9], [56.0, 22.6]]} g={sm((t - 10) / 2.5)} w={34} col={GER} hollow label="FEARED: ONE PUSH TO THE BALTIC" />
      <Txt t={t} t0={13.5} x={P.ll([54.6, 23.6])[0] + 30} y={P.ll([54.6, 23.6])[1]} txt="CUTS OFF ARMY GROUPS CENTRE + NORTH" sz={14} col={GER} />
      {Array.from({ length: 8 }, (_, i) => { const at: LL = [50.6 - 0.35 * (i % 4), 24.0 + 1.0 * Math.floor(i / 4) + 0.3 * (i % 2)], a = sm((t - 16 - i * 0.15) / 0.3), [x, y] = P.ll(at); return a > 0 && <g key={i} opacity={F(a)}><rect x={F(x - 14)} y={F(y - 9)} width={28} height={18} fill={A.paper} stroke={GER} strokeWidth={2} /><ellipse cx={F(x)} cy={F(y)} rx={8} ry={4.5} fill="none" stroke={GER} strokeWidth={2} /></g>; })}
      <Txt t={t} t0={17.5} x={P.ll([49.4, 24.2])[0]} y={P.ll([49.4, 24.2])[1] + 20} txt="STRONGEST PANZER RESERVES" sz={15} col={GER} />
      <Arrow P={P} path={[[54.9, 32.2], [54.5, 30.6]]} g={sm((t - 25.5) / 1)} w={26} label="THE 'SAFE' PLACE" />
    </g> }) },
  // 2.2: yang dibiarkan terlihat (diselingi tb2d + sc02)
  decoy: { beats: [8], f: ({ t, K }) => ({ v: t < K("radio") ? drift(V(28.2, 51.2, 0.62), t) : cam(t, [[K("radio"), V(28.8, 52.6, 0.8)], [K("Behind the real"), V(29.8, 54.0, 1.4)]]), label: "SCHEMATIC · MAY–JUNE 1944", fronts: [fr(F0)],
    extra: (P) => <g>
      {Array.from({ length: 4 }, (_, i) => { const at: LL = [49.4 + 0.35 * i, 26.2 + 1.3 * i], a = sm((t - 1.5 - i * 0.4) / 0.3), [x, y] = P.ll(at); return a > 0 && <g key={i} opacity={F(a)}><rect x={F(x - 22)} y={F(y - 14)} width={44} height={28} fill={A.paper} stroke={SOV} strokeWidth={3} /><ellipse cx={F(x)} cy={F(y)} rx={13} ry={7} fill="none" stroke={SOV} strokeWidth={3} /></g>; })}
      <Txt t={t} t0={3.4} x={P.ll([49.0, 26.0])[0]} y={P.ll([49.0, 26.0])[1] + 40} txt="4 TANK ARMIES · LEFT IN PLAIN VIEW" sz={16} col={SOV} />
      {t > K("radio") && Array.from({ length: 6 }, (_, i) => { const at: LL = [53.0 + 0.5 * (i % 3), 31.4 + 0.6 * Math.floor(i / 3)], [x, y] = P.ll(at), on = Math.floor(t * 5 + i * 1.7) % 3 === 0; return <g key={i}><circle cx={F(x)} cy={F(y)} r={5} fill={A.slate} /><circle cx={F(x)} cy={F(y)} r={on ? 16 : 10} fill="none" stroke={A.slate} strokeWidth={1.5} opacity={on ? 0.8 : 0.3} /></g>; })}
      <Txt t={t} t0={K("radio") + 0.5} x={P.ll([53.5, 32.3])[0] + 20} y={P.ll([53.5, 32.3])[1]} txt="RADIO TRAFFIC: HQs THAT DID NOT EXIST" sz={14} col={A.slate} />
      <Arrow P={P} path={[[53.6, 34.0], [54.1, 32.4]]} g={sm((t - K("trains")) / 1.2)} w={14} col={A.slate} hollow label="BY DAY: DECOYS" lsz={13} />
      <Arrow P={P} path={[[54.0, 32.6], [53.5, 34.2]]} g={sm((t - K("trains") - 1.5) / 1.2)} w={14} col={A.slate} hollow label="SEEN FROM THE AIR: WRONG WAY" lsz={13} />
      {t > K("Behind the real") && Array.from({ length: 5 }, (_, i) => <Arrow key={i} P={P} path={[[54.9 - 0.45 * i, 32.0], [54.75 - 0.45 * i, 31.3]]} g={sm((t - K("Behind the real") - i * 0.3) / 1.5)} w={12} op={0.35 + 0.35 * (Math.floor(t * 2 + i) % 2)} />)}
      <Txt t={t} t0={K("Behind the real") + 1} x={P.ll([55.25, 31.6])[0]} y={P.ll([55.25, 31.6])[1]} txt="MOVE BY NIGHT · HIDE BY DAY" sz={15} col={SOV} />
    </g> }) },
  // 2.2b: empat front + koordinator + logistik
  fronts: { beats: [9], f: ({ t, K }) => ({ v: cam(t, [[0, V(29.6, 54.0, 1.25)], [K("Behind them"), V(30.3, 53.9, 1.05)]]), label: "SCHEMATIC · 22 JUNE 1944", fronts: [fr(F0)],
    extra: (P) => <g>
      {[["1ST BALTIC", [[55.9, 31.0], [55.65, 29.8]]], ["3RD BELORUSSIAN", [[55.0, 31.9], [54.6, 30.9]]], ["2ND BELORUSSIAN", [[54.0, 31.9], [53.95, 30.95]]], ["1ST BELORUSSIAN", [[52.6, 30.8], [52.85, 29.95]]]].map(([n, p], i) =>
        <Arrow key={i} P={P} path={p as LL[]} g={sm((t - 1.5 - i * 1.6) / 1.2)} w={26} label={n as string} lsz={16} />)}
      <Txt t={t} t0={K("Zhukov")} x={W - 40} y={Y0 + 70} anchor="end" txt="VASILEVSKY: 1ST BALTIC + 3RD BELORUSSIAN" sz={14} col={A.slate} />
      <Txt t={t} t0={K("Zhukov") + 1.5} x={W - 40} y={Y0 + 94} anchor="end" txt="ZHUKOV: 2ND + 1ST BELORUSSIAN" sz={14} col={A.slate} />
      {[[[54.78, 33.4], [54.78, 32.05], [54.51, 31.2]], [[53.9, 33.6], [53.9, 31.6]], [[52.6, 33.0], [52.6, 31.2]]].map((p, i) => { const q = resample(p as LL[], 30).map(P.xy), g = sm((t - K("Behind them") - i * 0.5) / 2);
        return g > 0 && <g key={"s" + i}><path d={pl(cut(q, g))} fill="none" stroke={A.charcoal} strokeWidth={2.4} strokeDasharray="2 7" strokeLinecap="round" />
          {Array.from({ length: 4 }, (_, j) => { const u = ((t * 0.18 + j / 4 + i * 0.13) % 1) * g, pt = cut(q, u).slice(-1)[0]; return <rect key={j} x={F(pt[0] - 5)} y={F(pt[1] - 3)} width={10} height={6} fill={A.charcoal} />; })}</g>; })}
      <Txt t={t} t0={K("fuel")} x={W - 40} y={Y1 - 84} anchor="end" txt="FUEL · SHELLS · BRIDGING" sz={15} />
      <Txt t={t} t0={K("Studebakers")} x={W - 40} y={Y1 - 60} anchor="end" txt="LEND-LEASE STUDEBAKERS" sz={15} col={SOV} />
    </g> }) },
  // 2.3: intel salah + perang rel (diselingi sc01 dan b11)
  rail: { beats: [10], f: ({ t, K }) => ({ v: cam(t, [[0, V(29.0, 53.2, 0.9)], [K("ten thousand") - 2, V(28.9, 53.9, 1.25)], [K("timing") + 3, V(28.6, 53.8, 1.45)]]), label: "SCHEMATIC · 19–22 JUNE 1944", fronts: [fr(F0)],
    dates: [[K("ten thousand") - 2, "NIGHT OF 19 JUNE"], [K("timing"), "20–22 JUNE"]],
    extra: (P) => <g>
      <Txt t={t} t0={1} x={P.ll([54.6, 31.6])[0]} y={P.ll([54.6, 31.6])[1]} txt="MOVEMENT SEEN?" sz={17} col={GER} t1={K("forests of Belarus") - 1} />
      <Arrow P={P} path={[[53.0, 28.8], [51.6, 28.0]]} g={sm((t - 5) / 1.2)} w={24} col={GER} hollow label="OVERALL PICTURE: SOUTH" op={1 - sm((t - K("forests of Belarus")) / 1)} />
      {RAIL.map((r, i) => <path key={i} d={pl(resample(r, 40).map(P.xy))} fill="none" stroke={A.ink} strokeWidth={2.2} strokeDasharray="10 3 2 3" opacity={F(sm((t - K("forests of Belarus") + 4) / 1.5))} />)}
      {t > K("ten thousand") - 1.5 && Array.from({ length: 150 }, (_, i) => { const r = RAIL[i % RAIL.length], q = resample(r, 60), u = hash(i * 31 + 5), p = q[Math.floor(u * 59)];
        return <Boom key={i} P={P} at={xy2ll(p)} a={t - (K("ten thousand") - 1.5) - 3.2 * hash(i * 13 + 1) - (i > 100 ? 7 : 0)} s={0.9} />; })}
      <Bar t={t} t0={K("ten thousand")} t1={K("timing") - 1} txt="~10,000 CHARGES IN ONE NIGHT · IMPERIAL WAR MUSEUM" sz={22} />
      <Txt t={t} t0={K("timing")} x={W - 40} y={Y0 + 70} anchor="end" txt="GERMAN AND SOVIET TOTALS DISAGREE" sz={14} col={A.slate} b={false} />
    </g> }) },
  // 2.4: rawa Bobruisk, Batov (sebelum sc06)
  marsh: { beats: [11], f: ({ t }) => ({ v: cam(t, [[0, V(29.3, 53.3, 1.6)], [6, V(29.5, 52.85, 4.0)]]), label: "SCHEMATIC · APPROACHES TO BOBRUISK", fronts: [fr(F0)],
    extra: (P) => <g>
      <path d={pl(MARSH.map(P.ll)) + " Z"} fill="url(#a-marsh)" stroke={A.slate2} strokeWidth={2.4} opacity={F(sm((t - 2) / 1))} />
      <Txt t={t} t0={3} x={P.ll([52.55, 29.2])[0]} y={P.ll([52.55, 29.2])[1]} txt="'USELESS FOR AN ATTACK'" sz={16} col={GER} />
      <Txt t={t} t0={6.5} x={P.ll([53.05, 28.5])[0] - 40} y={P.ll([53.05, 28.5])[1]} txt="EXPECTED: A QUIET FLANK" sz={15} col={GER} />
      <Arrow P={P} path={[[52.45, 30.15], [52.6, 29.8], [52.8, 29.45], [52.95, 29.15]]} g={sm((t - 9) / 2.5)} w={26} hollow col={SOV} label="65TH ARMY · BATOV" lsz={17} />
      {t > 11 && Array.from({ length: 14 }, (_, i) => { const q = resample([[52.45, 30.15], [52.6, 29.8], [52.8, 29.45], [52.95, 29.15]], 15).map(P.xy), a = sm((t - 11 - i * 0.12) / 0.2); return a > 0 && <rect key={i} x={F(q[i][0] - 9)} y={F(q[i][1] - 2)} width={18} height={4} fill="#5a4330" transform={`rotate(35 ${F(q[i][0])} ${F(q[i][1])})`} opacity={F(a)} />; })}
      <Txt t={t} t0={13} x={P.ll([52.4, 29.9])[0]} y={P.ll([52.4, 29.9])[1] + 30} txt="LOG ROADS ACROSS THE BOG" sz={14} col={A.ink} />
    </g> }) },
  // 2.5: semuanya siap
  date: { beats: [12], f: ({ t }) => ({ v: drift(V_BALC, t, 0.01), label: "SCHEMATIC", fronts: [fr(F0)], dates: [[0.3, "21 JUNE 1944 · EVENING"]], lamp: 1.15,
    extra: (P) => <g>{resample(F0, 22).map((p, i) => { const [x, y] = P.xy([p[0] + 20, p[1] + 4]), a = sm((t - 1 - i * 0.08) / 0.2); return a > 0 && <g key={i} opacity={F(a)}><rect x={F(x - 11)} y={F(y - 7)} width={22} height={14} fill={A.paper} stroke={SOV} strokeWidth={2} /><path d={`M${F(x - 11)},${F(y - 7)} L${F(x + 11)},${F(y + 7)} M${F(x - 11)},${F(y + 7)} L${F(x + 11)},${F(y - 7)}`} stroke={SOV} strokeWidth={1.6} /></g>; })}</g> }) },
  // 3.1: probing 22, serangan utama 23 (utara/tengah), 24 (selatan)
  assault: { beats: [13], f: ({ t, K }) => ({ v: cam(t, [[0, V_BALC], [K("twenty-third"), V(30.0, 54.6, 1.6)], [K("twenty-fourth"), V(29.6, 53.4, 1.7)], [K("Each of them"), V_BALC]]), label: "SCHEMATIC · 22–24 JUNE 1944", fronts: [fr(F0)],
    dates: [[0.5, "22 JUNE 1944"], [K("twenty-third"), "23 JUNE 1944"], [K("twenty-fourth"), "24 JUNE 1944"]],
    extra: (P) => <g>
      <Txt t={t} t0={2} x={W - 40} y={Y0 + 70} anchor="end" txt="A LINE DUG FOR NINE MONTHS" sz={15} col={GER} t1={K("twenty-second")} />
      {resample(F0, 14).slice(1, -1).map((p, i) => { const q = xy2ll([p[0] + 22, p[1] + 4]), e = xy2ll([p[0] - 6, p[1]]); return <Arrow key={i} P={P} path={[q, e]} g={sm((t - K("probed") - i * 0.15) / 0.6) * (1 - 0.6 * sm((t - K("main assaults")) / 1))} w={9} lsz={12} />; })}
      <Txt t={t} t0={K("probed") + 1} x={P.ll([55.5, 31.4])[0]} y={P.ll([55.5, 31.4])[1]} txt="BATTALIONS PROBE IN STRENGTH" sz={15} col={SOV} t1={K("twenty-third") - 0.3} />
      <Arrow P={P} path={[[55.55, 30.9], [55.45, 30.0]]} g={sm((t - K("twenty-third") - 0.3) / 1)} w={22} label="VITEBSK" />
      <Arrow P={P} path={[[54.95, 31.4], [54.8, 30.4]]} g={sm((t - K("twenty-third") - 0.8) / 1)} w={22} label="ORSHA" />
      <Arrow P={P} path={[[54.0, 31.4], [53.95, 30.55]]} g={sm((t - K("twenty-third") - 1.3) / 1)} w={22} label="MOGILEV" />
      <Arrow P={P} path={[[52.8, 30.5], [52.95, 29.6]]} g={sm((t - K("twenty-fourth") - 0.5) / 1)} w={22} label="TOWARDS BOBRUISK" />
      <Arrow P={P} path={[[53.2, 30.6], [53.15, 29.75]]} g={sm((t - K("twenty-fourth") - 1.0) / 1)} w={22} />
    </g> }) },
  // 3.3: Feste Plätze (perintah Maret 1944), arus lapis baja mengalir di sekitar
  fester: { beats: [16], f: ({ t, K }) => ({ v: cam(t, [[0, V(29.6, 54.0, 1.15)], [K("In practice"), V(29.8, 54.2, 1.55)]]), label: "SCHEMATIC · FESTE PLÄTZE", fronts: [fr(F0)], dates: [[K("In March"), "MARCH 1944 · ORDER"]],
    extra: (P) => <g>
      {(["Vitebsk", "Orsha", "Mogilev", "Bobruisk"] as const).map((n, i) => { const a = sm((t - K("Vitebsk") - i * 0.7) / 0.3), [x, y] = P.ll(CITY[n]); return a > 0 && <g key={n} opacity={F(a)}>
        <circle cx={F(x)} cy={F(y)} r={F(20 * (1.6 - 0.6 * a))} fill="none" stroke={A.charcoal} strokeWidth={3.5} strokeDasharray="5 3" filter="url(#a-ink)" />
        <text x={F(x + 24)} y={F(y + 24)} fontFamily={MONO} fontWeight={700} fontSize={13} fill={A.charcoal} paintOrder="stroke" stroke={A.paper} strokeWidth={4}>FESTER PLATZ · HOLD</text></g>; })}
      <Txt t={t} t0={K("Their garrisons") + 0.5} x={W - 40} y={Y0 + 70} anchor="end" txt="HOLD EVEN IF SURROUNDED" sz={17} col={A.charcoal} />
      <Txt t={t} t0={K("On a map")} x={W - 40} y={Y0 + 96} anchor="end" txt="ON PAPER: A CHAIN OF STRONGPOINTS" sz={15} col={A.slate} />
      <Arrow P={P} path={[[55.6, 31.0], [55.55, 30.2], [55.3, 29.6], [55.0, 29.2]]} g={sm((t - K("In practice") - 1) / 2.5)} w={20} />
      <Arrow P={P} path={[[54.9, 31.2], [54.75, 30.9], [54.45, 30.75], [54.25, 30.0], [54.1, 29.2]]} g={sm((t - K("In practice") - 1.8) / 2.5)} w={20} />
      <Arrow P={P} path={[[53.0, 30.6], [53.0, 29.8], [53.3, 29.4], [53.6, 28.9]]} g={sm((t - K("In practice") - 2.6) / 2.5)} w={20} label="ARMOUR FLOWS AROUND" />
    </g> }) },
  // 3.3b sisa: permintaan mundur, Busch dicopot (setelah sc03b)
  hold: { beats: [17], f: ({ t, K }) => ({ v: drift(V(29.7, 54.1, 1.3), t), label: "SCHEMATIC · LATE JUNE 1944", fronts: [fr(fx(F0, F4, 0.25))],
    extra: (P) => <g>
      {(["Vitebsk", "Orsha", "Mogilev", "Bobruisk"] as const).map((n, i) => { const [x, y] = P.ll(CITY[n]); return <g key={n}><circle cx={F(x)} cy={F(y)} r={20} fill="none" stroke={A.charcoal} strokeWidth={3} strokeDasharray="5 3" />
        <Txt t={t} t0={8 + i * 0.9} x={x + 24} y={y - 10} txt="REQUEST: WITHDRAW" sz={12} col={A.slate} b={false} cps={40} />
        <Txt t={t} t0={8.6 + i * 0.9} x={x + 24} y={y + 6} txt={i === 3 ? "ANSWER: TOO LATE" : "ANSWER: NO"} sz={13} col={A.red} cps={40} /></g>; })}
      <Stamp t={t} t0={K("Busch") + 3} x={W - 260} y={Y1 - 100} txt="BUSCH RELIEVED · 28 JUNE" sz={26} rot={-5} />
    </g> }) },
  // 3.4 + 3.4b: kepungan Vitebsk
  vitebsk: { beats: [18, 19], f: ({ t, K, B }) => { const v = cam(t, [[0, V(30.0, 55.1, 2.2)], [K("met behind"), V(30.05, 55.2, 3.6)], [B(19), V(29.9, 55.1, 3.0)]]);
    return { v, label: "SCHEMATIC · VITEBSK", fronts: [fr(F0, 1, { op: 0.5 })], dates: [[0.5, "23 JUNE 1944"], [K("met behind") + 1, "25 JUNE 1944"], [B(19) + 2, "LATE JUNE 1944"]],
      extra: (P) => <g>
        <Arrow P={P} path={[[55.62, 30.75], [55.55, 30.1], [55.35, 29.85], [55.22, 29.78]]} g={sm((t - K("north and south") + 0.5) / 3)} w={22} />
        <Arrow P={P} path={[[54.85, 30.85], [54.9, 30.2], [55.08, 29.85], [55.17, 29.8]]} g={sm((t - K("north and south") - 0.2) / 3)} w={22} />
        <Ring P={P} v={v} c={[55.18, 30.12]} r={17} d={sm((t - K("met behind") - 0.8) / 1.5)} label="LIII CORPS" sub="NEARLY 30,000 MEN" />
        <Txt t={t} t0={K("Permission")} x={W - 40} y={Y0 + 70} anchor="end" txt="PERMISSION TO BREAK OUT: TOO LATE" sz={16} col={A.charcoal} />
        {[0, 1, 2, 3, 4].map((i) => { const s: LL = [55.12 - 0.02 * i, 30.0 - 0.03 * i], e: LL = [54.95 - 0.06 * i, 29.65 - 0.04 * i]; return <g key={i}><Arrow P={P} path={[s, e]} g={sm((t - B(19) - 3 - i * 0.5) / 1.6)} w={8} col={GER} hollow />
          <XMark P={P} at={e} a={(t - B(19) - 6 - i * 0.6) / 0.4} /></g>; })}
        <Txt t={t} t0={B(19) + 4} x={P.ll([54.88, 29.4])[0] - 60} y={P.ll([54.88, 29.4])[1] + 40} txt="SMALL GROUPS · SOUTH-WEST · THROUGH THE FORESTS" sz={14} col={GER} />
        <Txt t={t} t0={B(19) + 11} x={W - 40} y={Y0 + 96} anchor="end" txt="VERY FEW REACHED GERMAN LINES" sz={16} col={A.red} />
      </g> }; } },
  // 3.5: Orsha, jalan raya Moskow–Minsk, Mogilev; rawa terbuka
  orsha: { beats: [20], f: ({ t, K }) => ({ v: cam(t, [[0, V(30.4, 54.5, 2.0)], [K("Mogilev"), V(30.0, 54.1, 1.5)], [K("And in the south"), V(29.6, 53.5, 1.3)]]), label: "SCHEMATIC · 27–28 JUNE 1944",
    fronts: [fr(fx(F0, F4, sm((t - 2) / 12)))], dates: [[0.5, "27 JUNE 1944"], [K("next day"), "28 JUNE 1944"]],
    extra: (P) => <g>
      <XMark P={P} at={CITY.Orsha} a={(t - 1) / 0.4} label="ORSHA" col={A.red} />
      <path d={pl(cut(resample(HIGHWAY, 40).map(P.xy), sm((t - K("opening the highway")) / 2.5)))} fill="none" stroke={A.red} strokeWidth={6} strokeDasharray="14 6" opacity={0.85} />
      <Txt t={t} t0={K("opening the highway") + 1} x={P.ll([54.55, 31.2])[0]} y={P.ll([54.55, 31.2])[1] - 18} txt="MOSCOW–MINSK HIGHWAY OPEN" sz={15} col={SOV} />
      <XMark P={P} at={CITY.Mogilev} a={(t - K("Mogilev") - 0.5) / 0.4} label="MOGILEV" col={A.red} />
      <Txt t={t} t0={K("In less than")} x={W - 40} y={Y0 + 70} anchor="end" txt="NORTHERN BALCONY: GONE IN A WEEK" sz={16} col={A.charcoal} />
      <path d={pl(MARSH.map(P.ll)) + " Z"} fill={A.red} opacity={F(0.15 * sm((t - K("And in the south")) / 0.8) * (0.6 + 0.4 * Math.sin(t * 5)))} />
    </g> }) },
  // 4.1 + 4.1b: Bobruisk (diselingi sc07)
  bob: { beats: [21, 22], f: ({ t, K, B }) => { const v = cam(t, [[0, V(29.6, 53.2, 1.5)], [K("came out of"), V(29.4, 53.05, 2.8)], [K("surrounded"), V(29.3, 53.15, 3.4)], [B(22), V(29.0, 53.35, 2.4)]]);
    return { v, label: "SCHEMATIC · BOBRUISK", fronts: [fr(F0, 1, { op: 0.45 })], dates: [[0.5, "24 JUNE 1944"], [K("By the twenty-seventh"), "27 JUNE 1944"], [K("Bobruisk fell"), "29 JUNE 1944"]],
      extra: (P) => <g>
        <Txt t={t} t0={1} x={W - 40} y={Y0 + 70} anchor="end" txt="CITIES LOST → ARMIES LOST" sz={16} col={A.charcoal} t1={K("came out of") - 0.5} />
        <path d={pl(MARSH.map(P.ll)) + " Z"} fill="url(#a-marsh)" stroke={A.slate2} strokeWidth={1.6} opacity={0.7} />
        <Arrow P={P} path={[[52.5, 30.1], [52.7, 29.7], [52.9, 29.3], [53.1, 28.95], [53.25, 28.9]]} g={sm((t - K("came out of")) / 3)} w={22} label="65TH ARMY" />
        <Arrow P={P} path={[[53.2, 30.4], [53.25, 29.9], [53.25, 29.4], [53.25, 29.1]]} g={sm((t - K("second thrust")) / 3)} w={22} label="FROM THE EAST" />
        <Txt t={t} t0={K("cut through")} x={P.ll([53.5, 29.6])[0]} y={P.ll([53.5, 29.6])[1]} txt="GERMAN NINTH ARMY" sz={15} col={GER} />
        <Ring P={P} v={v} c={[53.13, 29.35]} r={20} d={sm((t - K("surrounded")) / 1.5)} label="POCKET · BOBRUISK" sub="ON THE BEREZINA" />
        {t > K("Inside the pocket") && Array.from({ length: 26 }, (_, i) => { const p: LL = [53.13 + 0.12 * (hash(i * 3) - 0.5), 29.35 + 0.25 * (hash(i * 7) - 0.5)], [x, y] = P.ll(p); return <rect key={i} x={F(x - 4)} y={F(y - 2.5)} width={8} height={5} fill={GER} opacity={0.75} transform={`rotate(${F(-20 + 40 * hash(i))} ${F(x)} ${F(y)})`} />; })}
        {t > K("Soviet aircraft") && Array.from({ length: 12 }, (_, i) => <Boom key={i} P={P} at={[53.13 + 0.12 * (hash(i * 5 + 2) - 0.5), 29.35 + 0.25 * (hash(i * 11 + 1) - 0.5)]} a={(t - K("Soviet aircraft") - i * 0.35) % 4.2} s={1.4} />)}
        <Txt t={t} t0={K("Grossman")} x={W - 40} y={Y0 + 70} anchor="end" txt="V. GROSSMAN: 'A FIELD OF WRECKAGE'" sz={15} col={A.charcoal} t1={K("Bobruisk fell") - 0.5} />
        <XMark P={P} at={CITY.Bobruisk} a={(t - K("Bobruisk fell") - 0.6) / 0.4} label="BOBRUISK" col={A.red} />
        <Arrow P={P} path={[[53.15, 29.25], [53.35, 28.9], [53.55, 28.6], [53.7, 28.3]]} g={sm((t - B(22) - 0.5) / 4)} w={12} col={GER} hollow label="BREAKOUT · NORTH-WEST" lsz={14} />
        <Txt t={t} t0={B(22) + 6} x={P.ll([53.75, 28.2])[0] + 14} y={P.ll([53.75, 28.2])[1] - 16} txt="HEAVY WEAPONS LEFT BEHIND" sz={14} col={GER} />
        <Bar t={t} t0={K("The Ninth Army", 22)} txt="NINTH ARMY: DESTROYED AS A FIGHTING FORCE IN UNDER A WEEK" sz={20} />
      </g> }; } },
  // 4.2 sisa: kolom tank berpacu ke penyeberangan Berezina
  race: { beats: [23], f: ({ t, K }) => ({ v: cam(t, [[10, V(29.4, 54.1, 1.3)], [K("Soviet tank columns") + 11, V(28.9, 54.1, 1.55)]]), label: "SCHEMATIC · LATE JUNE 1944", fronts: [fr(F4, 1, { op: 0.6 })],
    extra: (P) => <g>
      {(["Vitebsk", "Orsha", "Mogilev"] as const).map((n) => { const [x, y] = P.ll(CITY[n]); return <circle key={n} cx={F(x)} cy={F(y)} r={18} fill="none" stroke={A.charcoal} strokeWidth={3} strokeDasharray="5 3" />; })}
      <Arrow P={P} path={[[54.5, 30.9], [54.4, 30.0], [54.3, 29.2], [54.25, 28.6]]} g={sm((t - K("drove past")) / 3)} w={24} label="T-34-85 COLUMNS" />
      <Arrow P={P} path={[[53.6, 30.7], [53.75, 29.9], [53.85, 29.1]]} g={sm((t - K("drove past") - 0.6) / 3)} w={20} />
      <Arrow P={P} path={[[54.0, 30.0], [53.95, 29.4], [53.9, 28.9]]} g={sm((t - 11) / 4)} w={11} col={GER} hollow label="4TH ARMY · BY NIGHT" lsz={13} />
      {[CITY.Borisov, XL.Berezino].map((c, i) => { const [x, y] = P.ll(c), a = sm((t - K("racing for") - i * 0.4) / 0.4); return a > 0 && <g key={i} opacity={F(a)}><circle cx={F(x)} cy={F(y)} r={F(10 + 4 * Math.sin(t * 6))} fill="none" stroke={A.red} strokeWidth={3} /></g>; })}
      <TxtLL P={P} at={XL.Berezino} dx={14} dy={18} t={t} t0={K("racing for") + 0.5} txt="BEREZINO" sz={13} />
      <Txt t={t} t0={K("racing for")} x={W - 40} y={Y0 + 70} anchor="end" txt="THE RACE FOR THE CROSSINGS" sz={17} col={SOV} />
    </g> }) },
  // 4.2b: Berezina 1812 ↔ 1944 (diselingi sc08b)
  b1812: { beats: [24], f: ({ t, K }) => ({ v: cam(t, [[0, V(28.6, 54.15, 3.2)], [K("Now another"), V(28.5, 54.25, 4.2)]]), label: "SCHEMATIC · BEREZINA", fronts: [],
    dates: [[0.5, "NOVEMBER 1812"], [K("Borisov fell"), "1 JULY 1944"]],
    extra: (P) => <g>
      <path d={pl(resample(RIVERS[1].p, 60).map(P.xy))} fill="none" stroke={A.slate} strokeWidth={9} opacity={F(0.35 + 0.25 * Math.sin(t * 2))} />
      <Arrow P={P} path={[[54.45, 29.3], [54.35, 28.8], [54.32, 28.3], [54.38, 27.7]]} g={sm((t - 2) / 3)} w={20} col={A.grey} hollow label="GRANDE ARMÉE" />
      <TxtLL P={P} at={XL.Studyanka} dx={-60} dy={34} t={t} t0={4} txt="STUDYANKA CROSSING" sz={13} col={A.grey} />
      <Txt t={t} t0={5} x={W - 40} y={Y0 + 70} anchor="end" txt="ONE OF HISTORY'S MOST DESPERATE RETREATS" sz={14} col={A.grey} b={false} />
      <XMark P={P} at={CITY.Borisov} a={(t - K("Borisov fell") - 0.6) / 0.4} label="BORISOV" col={A.red} />
      <Arrow P={P} path={[[54.25, 29.6], [54.24, 29.0], [54.23, 28.6]]} g={sm((t - K("Borisov fell") - 0.2) / 1.5)} w={20} />
    </g> }) },
  // 4.3 + 4.3b: Minsk dan kantong di timurnya (diselingi sc09b)
  minsk: { beats: [25, 26], f: ({ t, K, B }) => { const v = cam(t, [[0, V(28.6, 53.9, 1.4)], [K("entered the city"), V(28.2, 53.9, 2.0)], [B(26), V(28.4, 53.85, 2.3)]]);
    return { v, label: "SCHEMATIC · MINSK", fronts: [fr(fx(F4, F8, sm((t - K("entered the city")) / 6)), 1, { op: 0.55 })], dates: [[K("third of July") - 0.5, "3 JULY 1944"], [K("By the eighth", 26), "8 JULY 1944"]],
      extra: (P) => <g>
        <Ring P={P} v={v} c={CITY.Minsk} r={10} d={sm((t - 1) / 1)} col={GER} label="MINSK · HELD SINCE 1941" />
        <Arrow P={P} path={[[54.55, 29.5], [54.35, 28.6], [54.12, 27.95], [53.95, 27.65]]} g={sm((t - K("north-east")) / 3.5)} w={24} label="FROM THE NORTH-EAST" />
        <Arrow P={P} path={[[53.15, 29.1], [53.4, 28.4], [53.7, 27.85], [53.86, 27.62]]} g={sm((t - K("south-east")) / 3.5)} w={24} label="FROM THE SOUTH-EAST" />
        <XMark P={P} at={CITY.Minsk} a={(t - K("entered the city") - 0.5) / 0.4} col={A.red} />
        <Hatch P={P} poly={[[54.1, 27.95], [54.15, 28.6], [53.95, 29.15], [53.65, 28.85], [53.62, 28.1]]} a={sm((t - K("East of Minsk")) / 1.2)} />
        <TxtLL P={P} at={[53.9, 28.55]} dx={-90} dy={-4} t={t} t0={K("Estimates")} txt="~100,000 MEN" sz={19} col={A.charcoal} />
        <TxtLL P={P} at={[53.9, 28.55]} dx={-90} dy={18} t={t} t0={K("Estimates") + 0.8} txt="CUT OFF EAST OF MINSK" sz={13} col={A.slate} />
        {t > B(26) && [0, 1, 2, 3, 4, 5].map((i) => { const s: LL = [53.9 + 0.05 * (i - 2.5), 28.4], e: LL = [53.95 + 0.12 * (i - 2.5), 27.9 - 0.05 * i]; return <g key={i}><Arrow P={P} path={[s, e]} g={sm((t - B(26) - 1 - i * 0.6) / 1.4)} w={8} col={GER} hollow /><XMark P={P} at={e} a={(t - B(26) - 3 - i * 0.6) / 0.4} /></g>; })}
        <Txt t={t} t0={K("By the eighth", 26) + 1} x={W - 40} y={Y0 + 70} anchor="end" txt="ORGANISED RESISTANCE OVER" sz={17} col={A.charcoal} />
        <Txt t={t} t0={K("Some forty", 26)} x={W - 40} y={Y0 + 96} anchor="end" txt="~40,000 KILLED · MOST OF THE REST CAPTURED" sz={15} col={A.red} />
        <Bar t={t} t0={K("Of the three", 26)} txt="3 GERMAN ARMIES ON THE BALCONY: 2 ALMOST WIPED OUT" sz={21} />
      </g> }; } },
  // 5.1: parade 17 Juli (diselingi sc10)
  parade: { beats: [28], f: ({ t, K }) => { const v = cam(t, [[0, V(33.5, 55.0, 0.5)], [5, V(37.6, 55.75, 3.5)], [9, V(37.62, 55.75, 38)]]);
    return { v, label: "MOSCOW · 17 JULY 1944", fronts: [], dates: [[K("seventeenth"), "17 JULY 1944"]],
      extra: (P) => { const [cx, cy] = P.ll(XL.Moscow), R = 2.4 * v.s; return <g>
        <TxtLL P={P} at={XL.Moscow} dx={14} dy={-10} t={t} t0={1} txt="MOSCOW" sz={18} t1={8} />
        <TxtLL P={P} at={CITY.Minsk} dx={10} dy={-8} t={t} t0={1} txt="BELARUS" sz={15} col={A.slate} t1={6} />
        {v.s > 10 && <circle cx={F(cx)} cy={F(cy)} r={F(R)} fill="none" stroke={A.charcoal} strokeWidth={4} opacity={F(sm((v.s - 10) / 10))} />}
        {v.s > 10 && <text x={F(cx + R * 0.72)} y={F(cy - R * 0.75)} fontFamily={MONO} fontWeight={700} fontSize={16} fill={A.charcoal} opacity={F(sm((v.s - 10) / 10))}>GARDEN RING</text>}
        {t > K("The columns") && <path d={`M${F(cx - R * 1.6)},${F(cy - R * 0.9)} A${F(R)},${F(R)} 0 0 1 ${F(cx + R)},${F(cy)}`} fill="none" stroke={A.red} strokeWidth={9} strokeDasharray="3 5" pathLength={100} style={{ strokeDasharray: `${F(100 * sm((t - K("The columns")) / 3))} 100` } as any} />}
        <Txt t={t} t0={K("About fifty")} x={W / 2} y={Y1 - 130} anchor="middle" txt="~57,000 GERMAN PRISONERS" sz={26} col={A.charcoal} />
        <Txt t={t} t0={K("nineteen")} x={W / 2} y={Y1 - 100} anchor="middle" txt="AT THEIR HEAD: 19 GENERALS" sz={18} col={A.slate} />
        <Txt t={t} t0={K("almost silent")} x={W - 40} y={Y0 + 70} anchor="end" txt="THE CROWDS: ALMOST SILENT" sz={16} col={A.charcoal} />
        <Bar t={t} t0={K("street-cleaning")} txt="BEHIND THE LAST COLUMN: STREET-CLEANING TRUCKS" sz={22} />
      </g>; } }; } },
  // 5.2: harga Bagration (rentang angka per sumber)
  toll: { beats: [30], f: ({ t, K }) => ({ v: drift(V(28.2, 53.8, 0.95), t, 0.003), label: "WHAT THE NUMBERS SAY · RANGES BY SOURCE", fronts: [fr(F0, 1, { op: 0.35, dash: "8 6" }), fr(F8, 1, { op: 0.7 })], lamp: 1.1,
    over: <g>
      <rect x={140} y={Y0 + 60} width={1000} height={360} fill={A.paper} opacity={F(0.88 * sm((t - K("German losses") + 0.5) / 0.6))} stroke={A.slate} strokeWidth={1.5} />
      <Txt t={t} t0={K("German losses")} x={170} y={Y0 + 100} txt="GERMAN LOSSES · KILLED, WOUNDED, CAPTURED" sz={16} col={GER} />
      {t > K("from around") && (() => { const x0 = 170, s = 0.0013, a = 350000 * s, b = 620000 * s * sm((t - K("from around")) / 2.5); return <g>
        <rect x={x0} y={Y0 + 116} width={F(a)} height={26} fill={GER} /><rect x={F(x0 + a)} y={Y0 + 116} width={F(Math.max(0, b - a))} height={26} fill="url(#a-hatch)" stroke={GER} strokeWidth={1.5} />
        <text x={F(x0 + 4)} y={Y0 + 162} fontFamily={MONO} fontSize={14} fill={A.charcoal}>~350,000</text><text x={F(x0 + Math.max(a, b) + 10)} y={Y0 + 135} fontFamily={MONO} fontWeight={700} fontSize={16} fill={A.charcoal}>{b > 600000 * s ? "600,000+" : ""}</text></g>; })()}
      <Txt t={t} t0={K("depending on")} x={170} y={Y0 + 188} txt="DEPENDS ON THE SOURCE AND THE DATES COUNTED" sz={13} col={A.slate} b={false} />
      <Txt t={t} t0={K("Soviet losses")} x={170} y={Y0 + 236} txt="SOVIET LOSSES · OFFICIAL FIGURES" sz={16} col={SOV} />
      {t > K("one hundred and eighty") && <g><rect x={170} y={Y0 + 252} width={F(180000 * 0.0013 * sm((t - K("one hundred and eighty")) / 1))} height={22} fill={SOV} />
        <text x={F(170 + 234 + 12)} y={Y0 + 269} fontFamily={MONO} fontSize={14} fill={A.charcoal}>~180,000 KILLED & MISSING</text></g>}
      {t > K("six hundred thousand wounded") && <g><rect x={170} y={Y0 + 284} width={F(590000 * 0.0013 * sm((t - K("six hundred thousand wounded")) / 1.5))} height={22} fill="url(#a-hatch)" stroke={SOV} strokeWidth={1.5} />
        <text x={F(170 + 767 + 12)} y={Y0 + 301} fontFamily={MONO} fontSize={14} fill={A.charcoal}>~590,000 WOUNDED & SICK</text></g>}
      <Txt t={t} t0={K("Imperial War Museum")} x={W / 2} y={Y0 + 380} anchor="middle" txt="IWM: 'THE GREATEST MILITARY DEFEAT OF ALL TIME'" sz={17} col={A.charcoal} />
    </g> }) },
  // 5.2b: Vilnius → Vistula → Warsawa; Normandia di barat
  vistula: { beats: [31], f: ({ t, K }) => ({ v: cam(t, [[0, V(26.5, 54.0, 0.6)], [K("first of August"), V(23.0, 53.2, 0.55)], [K("For Germany"), V(13.0, 52.0, 0.28)]]), label: "SCHEMATIC · JULY–AUGUST 1944",
    fronts: [fr(t < K("Vilnius") ? F8 : fx(F8, FJUL, sm((t - K("By the end of the month")) / 3)))], dates: [[K("Vilnius") + 0.5, "13 JULY 1944"], [K("By the end of the month"), "END OF JULY"], [K("first of August"), "1 AUGUST 1944"]],
    extra: (P, v) => <g><Caps P={P} v={v} names={["Berlin", "Warsaw", "Minsk"]} />
      <path d={pl(resample(VISTULA, 50).map(P.xy))} fill="none" stroke={A.slate2} strokeWidth={3} />
      <TxtLL P={P} at={[51.6, 21.5]} dx={10} t={t} t0={K("Vistula") - 0.5} txt="VISTULA" sz={14} col={A.slate2} b={false} />
      <XMark P={P} at={CITY.Vilnius} a={(t - K("Vilnius") - 0.8) / 0.4} label="VILNIUS" col={A.red} />
      <Arrow P={P} path={[[53.6, 26.6], [53.0, 24.6], [52.5, 22.6], [52.3, 21.5]]} g={sm((t - K("By the end of the month")) / 3)} w={28} label="TO THE VISTULA" />
      <TxtLL P={P} at={XL.Warsaw} dx={-70} dy={-16} t={t} t0={K("Warsaw") - 0.3} txt="WARSAW" sz={15} />
      <Ring P={P} v={cam(t, [[0, V(26.5, 54.0, 0.6)], [K("first of August"), V(23.0, 53.2, 0.55)], [K("For Germany"), V(13.0, 52.0, 0.28)]])} c={XL.Warsaw} r={14} d={sm((t - K("first of August") - 0.5) / 0.8)} col={A.charcoal} label="UPRISING · HOME ARMY" />
      <TxtLL P={P} at={XL.Normandy} dx={-40} dy={-20} t={t} t0={K("Normandy") - 0.8} txt="NORMANDY" sz={15} />
      <Arrow P={P} path={[[49.25, -0.5], [48.9, 3.0], [48.8, 6.5]]} g={sm((t - K("Normandy") + 0.4) / 1.4)} w={30} col={A.charcoal} label="ALLIED BREAKOUT" />
      <Txt t={t} t0={K("For Germany") + 0.5} x={W / 2} y={Y0 + 80} anchor="middle" txt="REBUILD AN ARMY GROUP IN THE EAST · HOLD IN THE WEST" sz={16} col={A.charcoal} />
    </g> }) },
  // 5.3 sisa: Perang Dingin, arsip tertutup (setelah sc03b)
  cold: { beats: [32], f: ({ t, K }) => ({ v: drift(V(22.0, 53.0, 0.18), t, 0.006), label: "WHY SO LITTLE KNOWN?", fronts: [fr([[54.4, 10.9], [53.3, 11.3], [51.9, 10.5], [50.6, 10.1], [50.3, 12.1], [49.0, 13.8], [48.6, 14.8]], sm((t - 1) / 2), { col: A.charcoal, dash: "12 7" })],
    extra: (P, v) => <g><Caps P={P} v={v} names={["Moscow", "Berlin", "Minsk"]} />
      <TxtLL P={P} at={[53.6, 10.6]} dx={-200} t={t} t0={2} txt="WEST: GERMAN MEMOIRS" sz={15} col={A.slate} />
      <TxtLL P={P} at={XL.Moscow} dx={-40} dy={-24} t={t} t0={K("Soviet archives")} txt="SOVIET ARCHIVES" sz={15} />
      <Stamp t={t} t0={K("Soviet archives") + 1} x={P.ll(XL.Moscow)[0] - 20} y={P.ll(XL.Moscow)[1] + 30} txt="CLOSED" sz={28} />
      <Stamp t={t} t0={K("after 1991")} x={W / 2} y={Y1 - 110} txt="DETAILED ENGLISH STUDIES: MOSTLY AFTER 1991" sz={22} rot={2} col={A.charcoal} />
    </g> }) },
  // 5.4 awal: D-Day ↔ Bagration saling bergantung
  dday: { beats: [33], f: ({ t, K }) => ({ v: drift(V(14.0, 52.0, 0.2), t, 0.002), label: "SUMMER 1944 · TWO FRONTS", fronts: [fr(F0, 1, { op: 0.8 })],
    extra: (P, v) => <g><Caps P={P} v={v} names={["Berlin", "Minsk", "Moscow"]} />
      <TxtLL P={P} at={XL.Normandy} dx={-60} dy={34} t={t} t0={1} txt="6 JUNE · NORMANDY" sz={15} col={A.charcoal} />
      <Arrow P={P} path={[[49.0, -4.5], [49.3, 3.0]]} g={sm((t - 1) / 1.2)} w={30} col={A.charcoal} />
      <TxtLL P={P} at={[55.4, 30.8]} dx={-60} dy={-40} t={t} t0={2.5} txt="22 JUNE · BELARUS" sz={15} col={SOV} />
      <Arrow P={P} path={[[54.3, 37.5], [54.0, 30.0]]} g={sm((t - 2.5) / 1.2)} w={30} />
      {(() => { const c: LL = [51.8, 13.4], [x, y] = P.ll(c), a = sm((t - K("same reserves") + 0.3) / 0.5); return a > 0 && <g opacity={F(a)}>
        <rect x={F(x - 16)} y={F(y - 10)} width={32} height={20} fill={A.paper} stroke={GER} strokeWidth={2.4} /><ellipse cx={F(x)} cy={F(y)} rx={9} ry={5} fill="none" stroke={GER} strokeWidth={2} />
        <text x={F(x)} y={F(y + 34)} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={14} fill={GER}>GERMAN RESERVES</text></g>; })()}
      <Arrow P={P} path={[[51.8, 12.2], [50.6, 4.0]]} g={sm((t - K("same reserves") - 0.6) / 1.2)} w={12} col={GER} hollow label="?" />
      <Arrow P={P} path={[[51.8, 14.6], [53.6, 25.0]]} g={sm((t - K("same reserves") - 0.6) / 1.2)} w={12} col={GER} hollow label="?" />
      <Txt t={t} t0={K("Pressure in the east")} x={W / 2} y={Y1 - 64} anchor="middle" txt="EACH FRONT HELPED THE OTHER" sz={18} col={A.charcoal} />
    </g> }) },
  // end screen 20 dtk (elemen layar akhir YouTube dipasang di Studio)
  // 2.4b (tambahan 7 Des): rencana dua pukulan Rokossovsky (versi yang umum diceritakan; caveat di deskripsi)
  twoblows: { beats: [35], f: ({ t, K }) => ({ v: drift(V(29.7, 53.0, 4.6), t, 0.002), label: "SCHEMATIC · PLANNING, SPRING 1944", fronts: [fr(F0, 1, { op: 0.5 })],
    extra: (P) => { const one = sm((t - K("one main blow")) / 1.5) * (1 - sm((t - K("asked for two")) / 0.8)); return <g>
      <path d={pl(MARSH.map(P.ll)) + " Z"} fill="url(#a-marsh)" stroke={A.slate2} strokeWidth={1.6} opacity={F(sm((t - K("out of the marsh")) / 1))} />
      <Txt t={t} t0={1} x={W - 40} y={Y0 + 70} anchor="end" txt="1ST BELORUSSIAN FRONT · GEN. ROKOSSOVSKY" sz={16} col={SOV} />
      {one > 0 && <g opacity={F(one)}><Arrow P={P} path={[[53.18, 30.55], [53.16, 29.9], [53.15, 29.4]]} g={1} w={30} col={A.grey} hollow label="ONE MAIN BLOW?" lsz={17} /></g>}
      <Arrow P={P} path={[[53.18, 30.55], [53.17, 29.95], [53.17, 29.45]]} g={sm((t - K("from the east")) / 1.8)} w={24} label="FROM ROGACHEV" />
      <Arrow P={P} path={[[52.5, 30.1], [52.7, 29.7], [52.9, 29.35], [53.05, 29.25]]} g={sm((t - K("out of the marsh")) / 1.8)} w={24} label="OUT OF THE MARSH" />
      <TxtLL P={P} at={CITY.Bobruisk} dx={-210} dy={-34} t={t} t0={K("reserves")} txt="GERMAN RESERVES: WHICH WAY?" sz={15} col={GER} />
      {[[53.3, 29.6], [52.95, 29.05]].map((e, i) => <Arrow key={i} P={P} path={[[53.14, 29.22], e as LL]} g={sm((t - K("reserves") - 0.4 - i * 0.3) / 0.8) * (1 - 0.7 * sm((t - K("either one")) / 0.6))} w={9} col={GER} hollow />)}
      <Bar t={t} t0={K("kept his two blows")} txt="THE PLAN: TWO BLOWS AT ONCE" sz={22} />
    </g>; } }) },
  // 4.1a (tambahan): 20th Panzer ditarik ke dua arah dalam satu hari (dossier Bobruisk §2, V)
  reserve: { beats: [36], f: ({ t, K }) => { const v = drift(V(29.65, 53.08, 5.2), t, 0.0015);
    return { v, label: "SCHEMATIC · BOBRUISK, 24 JUNE 1944", fronts: [fr(F0, 1, { op: 0.45 })], dates: [[K("twenty-fourth") - 0.4, "24 JUNE 1944"]],
      extra: (P) => { const turn = K("turned the division"), n0 = 1 - 0.65 * sm((t - turn) / 0.8); return <g>
        <path d={pl(MARSH.map(P.ll)) + " Z"} fill="url(#a-marsh)" stroke={A.slate2} strokeWidth={1.6} opacity={0.6} />
        <Txt t={t} t0={K("20th Panzer")} x={W - 40} y={Y0 + 70} anchor="end" txt="NINTH ARMY RESERVE: 20TH PANZER DIVISION" sz={16} col={GER} />
        <Txt t={t} t0={K("fifty-six")} x={W - 40} y={Y0 + 96} anchor="end" txt="~56 TANKS" sz={18} col={A.charcoal} />
        <Arrow P={P} path={[[53.1, 30.25], [53.2, 29.85], [53.3, 29.55]]} g={sm((t - K("3rd Army")) / 1.8)} w={24} label="3RD ARMY" />
        <g opacity={F(n0)}><Arrow P={P} path={[[53.12, 29.25], [53.22, 29.42], [53.32, 29.58]]} g={sm((t - K("set off")) / 1.6)} w={18} col={GER} hollow /><TxtLL P={P} at={[53.34, 29.4]} dx={-210} dy={-6} t={t} t0={K("set off") + 0.6} txt="20TH PANZER → NORTH" sz={14} col={GER} t1={K("turned the division")} /></g>
        <Arrow P={P} path={[[52.5, 30.1], [52.7, 29.7], [52.9, 29.35], [53.0, 29.2]]} g={sm((t - K("65th Army")) / 1.8)} w={24} label="65TH ARMY" />
        <Arrow P={P} path={[[53.3, 29.6], [53.18, 29.55], [53.05, 29.45], [52.95, 29.38]]} g={sm((t - turn - 0.3) / 2.2)} w={18} col={GER} hollow /><TxtLL P={P} at={[53.08, 29.5]} dx={22} dy={4} t={t} t0={turn + 1} txt="…TURNED SOUTH" sz={14} col={GER} />
        <Txt t={t} t0={K("stopped neither")} x={W / 2} y={Y1 - 120} anchor="middle" txt="PULLED TWO WAYS · STOPPED NEITHER THRUST" sz={22} col={A.red} />
        <Txt t={t} t0={K("removed from command")} x={W - 40} y={Y0 + 122} anchor="end" txt="GEN. JORDAN: REMOVED FROM COMMAND" sz={15} col={GER} />
        <Ring P={P} v={v} c={[53.13, 29.35]} r={20} d={sm((t - K("inside the ring")) / 1.5)} />
      </g>; } }; } },
  // 4.1c (tambahan): Busch dicopot 28 Jun, Model pegang dua grup tentara; 12th Pz tiba; Rokossovsky Marsekal 29 Jun
  model: { beats: [37], f: ({ t, K }) => ({ v: drift(V(27.4, 52.8, 1.2), t, 0.002), label: "SCHEMATIC · 28–29 JUNE 1944", fronts: [fr(fx(F0, F4, 0.6), 1, { op: 0.7 })],
    dates: [[0.5, "28 JUNE 1944"], [K("twenty-ninth"), "29 JUNE 1944"]],
    extra: (P) => <g>
      <Txt t={t} t0={K("dismissed")} x={W - 40} y={Y0 + 70} anchor="end" txt="FIELD MARSHAL BUSCH: DISMISSED" sz={16} col={GER} />
      <Txt t={t} t0={K("Walter Model")} x={W - 40} y={Y0 + 96} anchor="end" txt="REPLACED BY FIELD MARSHAL MODEL" sz={16} col={GER} />
      <TxtLL P={P} at={[54.1, 25.2]} t={t} t0={K("Walter Model") + 0.8} txt="ARMY GROUP CENTRE" sz={17} col={GER} />
      <TxtLL P={P} at={[51.35, 23.2]} t={t} t0={K("North Ukraine")} txt="ARMY GROUP NORTH UKRAINE" sz={17} col={GER} />
      <path d={pl([[52.0, 22.5], [51.9, 25.0], [51.8, 27.0], [51.7, 30.5]].map((p) => P.ll(p as LL)))} fill="none" stroke={GER} strokeWidth={3} strokeDasharray="10 7" opacity={F(sm((t - K("two army groups")) / 1))} />
      <Txt t={t} t0={K("two army groups")} x={W / 2} y={Y1 - 120} anchor="middle" txt="ONE COMMANDER · TWO ARMY GROUPS" sz={22} col={A.charcoal} t1={K("Reinforcements") + 2} />
      <Arrow P={P} path={[[53.0, 27.7], [53.05, 28.3], [53.1, 28.8]]} g={sm((t - K("12th Panzer")) / 2)} w={12} col={GER} hollow /><TxtLL P={P} at={[53.0, 27.7]} dx={-20} dy={26} t={t} t0={K("12th Panzer") + 0.5} txt="12TH PANZER" sz={13} col={GER} />
      <TxtLL P={P} at={CITY.Bobruisk} dx={-150} dy={40} t={t} t0={K("too late")} txt="TOO LATE" sz={15} col={GER} />
      <XMark P={P} at={CITY.Bobruisk} a={(t - K("day Bobruisk fell") - 0.3) / 0.4} label="BOBRUISK" col={A.red} />
      <Txt t={t} t0={K("Rokossovsky was made")} x={W - 40} y={Y0 + 122} anchor="end" txt="ROKOSSOVSKY: MARSHAL OF THE SOVIET UNION" sz={19} col={SOV} />
      <Bar t={t} t0={K("damage control")} txt="MODEL'S TASK: STOP THE COLLAPSE SPREADING" sz={22} />
    </g> }) },
  // 4.5 (tambahan): parade partisan Minsk 16 Juli 1944 (arsip Belarus; angka perkiraan)
  partisans: { beats: [38], f: ({ t, K }) => ({ v: drift(V(27.62, 53.9, 3.2), t, 0.0015), label: "MINSK · 16 JULY 1944", fronts: [], dates: [[K("sixteenth"), "16 JULY 1944"]],
    extra: (P) => { const [cx, cy] = P.ll(CITY.Minsk); return <g>
      {(() => { const t0 = K("partisan brigades"), a = sm((t - t0) / 0.8), bx = 700, by = Y0 + 150, bw = 520, bh = 220; return a > 0 && <g opacity={F(a)}>
        <circle cx={F(cx)} cy={F(cy)} r={14} fill="none" stroke={A.red} strokeWidth={3} />
        <path d={`M${F(cx + 14)},${F(cy)} L${bx},${by + bh / 2}`} stroke={A.charcoal} strokeWidth={1.6} strokeDasharray="4 4" />
        <rect x={bx} y={by} width={bw} height={bh} fill={A.paper} stroke={A.charcoal} strokeWidth={2.4} />
        <text x={bx + 12} y={by + 22} fontFamily={MONO} fontWeight={700} fontSize={14} fill={A.charcoal}>INSET · OLD HIPPODROME FIELD, MINSK (SCHEMATIC)</text>
        {Array.from({ length: 7 }, (_, r) => Array.from({ length: 12 }, (_, i) => { const b = sm((t - t0 - 0.6 - r * 0.25 - i * 0.05) / 0.4), x = bx + 20 + ((i * 40 + (t - t0) * 14 + r * 9) % 470), y = by + 44 + r * 19; return b > 0 && <rect key={r * 20 + i} x={F(x)} y={F(y)} width={12} height={6} fill={A.red} opacity={F(0.85 * b)} />; }))}
        {Array.from({ length: 50 }, (_, i) => { const b = sm((t - K("tens of thousands") - i * 0.02) / 0.4), x = bx + 14 + (i % 25) * 20, y = by + 186 + Math.floor(i / 25) * 12; return b > 0 && <circle key={i} cx={F(x)} cy={F(y)} r={3} fill={A.slate} opacity={F(0.75 * b)} />; })}
      </g>; })()}
      <Txt t={t} t0={K("Much of the centre")} x={40} y={Y0 + 70} txt="MUCH OF THE CITY CENTRE IN RUINS" sz={15} col={A.slate} />
      <Txt t={t} t0={K("thirty thousand")} x={W - 40} y={Y0 + 70} anchor="end" txt="~30,000 PARTISANS" sz={22} col={SOV} />
      <Txt t={t} t0={K("thirty thousand") + 0.8} x={W - 40} y={Y0 + 94} anchor="end" txt="BELARUSIAN ARCHIVE ACCOUNTS" sz={13} col={A.slate} b={false} />
      <Txt t={t} t0={K("tens of thousands")} x={W - 40} y={Y0 + 118} anchor="end" txt="TENS OF THOUSANDS WATCHING" sz={16} col={A.charcoal} />
      <Txt t={t} t0={K("goat")} x={1220} y={Y0 + 392} anchor="end" txt="ONE DETACHMENT: A GOAT" sz={13} col={A.grey} />
      <Bar t={t} t0={K("occupation that began")} txt="MINSK OCCUPIED: JUNE 1941 – JULY 1944" sz={22} />
    </g>; } }) },
  end: { beats: [], f: ({ t }) => ({ v: drift(V_WIDE, t, 0.003), label: "WORLD HISTORY · BAGRATION", fronts: [fr(F0, 1, { op: 0.35 }), fr(F8, 1, { op: 0.6 })], lamp: 1.35,
    over: <g><Txt t={t} t0={0.5} x={W / 2} y={Y0 + 70} anchor="middle" txt="SOURCES AND FIGURES: IN THE DESCRIPTION" sz={18} col={A.charcoal} /></g> }) },
};

// ---------- mode aktif ----------
const env = (globalThis as any).process?.env ?? {};
export const MODE = String(env.BSC || "mb_torn");
const KEY = MODE.replace(/^mb_/, ""), SPEC = MODES[KEY];
if (!SPEC) throw new Error("mapbeats: mode tidak dikenal " + MODE);
const BASE: Record<number, number> = {}; { let acc = 0; for (const n of SPEC.beats) { BASE[n] = acc; acc += TM[String(n)].L; } }
const TOTAL = SPEC.beats.reduce((s, n) => s + TM[String(n)].L, 0) || 20;
export const SCENE = { dur: Number(env.BSC_DUR) || TOTAL, fps: 30 };
const K = (kw: string, n = SPEC.beats[0]) => { const s = TM[String(n)], i = s.text.toLowerCase().indexOf(kw.toLowerCase()); if (i < 0) throw new Error(`mapbeats ${MODE}: kata "${kw}" tidak ada di beat ${n}`); return BASE[n] + 0.6 + s.vo * i / s.text.length; };
const Bf = (n: number) => BASE[n];

export function frameSVG(t: number) {
  const o = SPEC.f({ t, K, B: Bf }), P = projector(o.v);
  const svg = <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><TextureDefs t={t} /><War2dDefs /></defs>
    <StaffMap t={t} v={o.v} fronts={o.fronts ?? []} cities={o.cities ?? o.v.s > 0.3} extra={o.extra?.(P, o.v)} label={o.label} lampK={o.lamp ?? 1} />
    {o.over}
    {o.dates && <DateStamp t={t} list={o.dates} />}
    <TextureOverlay W={W} H={H} strength={0.9} />
    <rect width={W} height={BAR} fill="#000" /><rect y={H - BAR} width={W} height={BAR} fill="#000" />
  </svg>;
  return renderToStaticMarkup(svg);
}
(globalThis as any).BAGSC = { SCENE, frameSVG, MODE };
