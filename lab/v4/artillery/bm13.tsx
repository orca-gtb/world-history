// lab/v4/artillery/bm13.tsx — BM-13N "Katyusha" di truk Studebaker US6 (wheelbase pendek). LAB SAJA.
// Geometri DIUKUR dari gambar teknik tampak samping (referensi Nanda #224, tidak di-commit, tidak dijiplak garisnya):
// titik kunci dibaca di grid piksel, lalu diskalakan. Skala ditetapkan dari dua angka bersumber:
//   ban 7.50-20 (Ø ±91 cm) dan wheelbase US6 pendek 148 in (3,76 m)  ->  1 unit gambar = 1,16 cm.
// Cek silang: rel terukur 436 unit = 506 cm vs rel peluncur 5 m (manual BM-13NM); jarak tandem 96 unit = 111 cm.
// Sudut rel posisi jalan terukur 6,65°. Pivot rel di belakang (unit 118,122). Tanpa lambang/bintang.
import React from "react";
import { Insignia } from "./gun";
import type { Spec } from "./gun";

export const BM_K = 1.16;                       // cm per unit gambar
const OX = 188, GY = 254;                       // asal: tengah tandem belakang, tanah
const D = Math.PI / 180;
export const RAIL_TRAVEL = 6.65;                // derajat, terukur
const PIV: [number, number] = [118, 122];       // pivot rel (unit gambar)
const X = (x: number) => +((x - OX) * BM_K).toFixed(1);
const Y = (y: number) => +((GY - y) * BM_K).toFixed(1);   // tinggi (ke atas)
const p = (q: number[][]) => q.map(([x, y]) => `${X(x)},${-Y(y)}`).join(" ");

/** pivot (cm) + offset moncong di bingkai rel, untuk Spec.trunnion / barrel */
export const BM_PIVOT_CM: [number, number] = [X(PIV[0]), Y(PIV[1])];
export const BM_MUZZLE = (() => {           // titik tengah ujung depan rel (448,15) di bingkai rel
  const dx = X(448) - X(PIV[0]), dy = Y(15) - Y(PIV[1]), c = Math.cos(RAIL_TRAVEL * D), s = Math.sin(RAIL_TRAVEL * D);
  return { L: +(dx * c + dy * s).toFixed(1), my: +(-dx * s + dy * c).toFixed(1) };
})();

// busur (unit gambar) sekitar pusat roda, untuk lekuk spatbor
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });

// penopang elevasi terukur: [pangkal di dudukan, titik di rel (sudut jalan)]
const ELEV_STRUTS: [number[], number[]][] = [[[150, 128], [238, 47]], [[240, 126], [218, 50]], [[240, 126], [300, 40]], [[250, 122], [330, 33]]];
/** putar titik rel (unit gambar) di sekitar pivot; deg positif = depan naik */
const rotPt = (q: number[], deg: number) => { const a = deg * D, dx = q[0] - PIV[0], dy = PIV[1] - q[1];
  return [PIV[0] + dx * Math.cos(a) - dy * Math.sin(a), PIV[1] - (dx * Math.sin(a) + dy * Math.cos(a))]; };

const WR = 37;                                  // jari-jari ban (unit) = 43 cm
const WHEELS = [140, 236, 517];

const TruckWheel: React.FC<{ x: number; c: any; far?: boolean }> = ({ x, c, far }) => {
  const r = WR * BM_K, cx = X(x), cy = -Y(217);
  const lugs = Array.from({ length: 6 }, (_, i) => i * 60);
  const tread = Array.from({ length: 28 }, (_, i) => i * 360 / 28);
  return (
    <g transform={`translate(${cx},${cy})`} opacity={far ? 0.9 : 1}>
      <circle r={r} fill={c.tyre} />
      {tread.map((a) => <rect key={a} x={-1.6} y={-r} width={3.2} height={5} fill="#3a3330" transform={`rotate(${a})`} />)}
      <circle r={r * 0.66} fill={far ? c.dark : c.fill} />
      <circle r={r * 0.66} fill="none" stroke={c.dark} strokeWidth={2.2} />
      <circle r={r * 0.48} fill="none" stroke={c.hi} strokeWidth={1.2} opacity={0.5} />
      {[0, 90, 180, 270].map((a) => <ellipse key={a} cx={0} cy={-r * 0.5} rx={r * 0.09} ry={r * 0.05} fill={c.dark} transform={`rotate(${a + 45})`} />)}
      <circle r={r * 0.24} fill={c.dark} />
      {lugs.map((a) => <circle key={a} cx={0} cy={-r * 0.17} r={1.6} fill={c.hi} transform={`rotate(${a})`} />)}
      <circle r={r * 0.07} fill={c.hi} opacity={0.7} />
    </g>);
};

/** rakitan rel: 8 rel (sisi = girder berlubang), roket M-13 di atas & bawah rel, rangka penopang. Koordinat unit gambar pada sudut jalan. */
const Rails: React.FC<{ c: any; loaded: number }> = ({ c, loaded }) => {
  const top = (x: number) => 57 - 0.1166 * (x - 12), bot = (x: number) => top(x) + 18;
  const holes = Array.from({ length: 26 }, (_, i) => 74 + i * 14.4);
  // roket M-13: 132 mm x 1,41 m -> 11,4 x 122 unit; bagian depan roket rata dengan ujung rel
  const rk = (y0: (x: number) => number, off: number) => { const x0 = 448 - 122, x1 = 446;
    return [[x0, y0(x0) + off - 5.5], [x1 - 9, y0(x1 - 9) + off - 5.5], [x1, y0(x1) + off], [x1 - 9, y0(x1 - 9) + off + 5.5], [x0, y0(x0) + off + 5.5]]; };
  const strut = (a: number[], b: number[], w = 3.2) => <line x1={X(a[0])} y1={-Y(a[1])} x2={X(b[0])} y2={-Y(b[1])} stroke={c.dark} strokeWidth={w * BM_K} strokeLinecap="round" />;
  return (
    <g>
      {/* rangka belakang (ikut berputar bersama rel) */}
      {strut([55, 70], [116, 120])}{strut([128, 120], [205, 56])}
      {/* roket baris atas (kalau masih ada) */}
      {loaded > 8 && <polygon points={p(rk(top, -6))} fill={c.hi} stroke={c.dark} strokeWidth={1.2} />}
      {/* girder rel */}
      <polygon points={p([[12, top(12)], [448, top(448)], [448, bot(448)], [12, bot(12)]])} fill={c.fill} stroke={c.dark} strokeWidth={1.6} />
      <polyline points={p([[14, top(14) + 2], [446, top(446) + 2]])} fill="none" stroke={c.hi} strokeWidth={1.4} opacity={0.6} />
      {holes.map((x) => <circle key={x} cx={X(x)} cy={-Y((top(x) + bot(x)) / 2)} r={3.6 * BM_K} fill={c.dark} />)}
      {/* klem ekor roket di ujung belakang */}
      {[16, 26, 36, 46, 56].map((x) => <line key={x} x1={X(x)} y1={-Y(top(x) + 1)} x2={X(x)} y2={-Y(bot(x) - 1)} stroke={c.dark} strokeWidth={2.4} />)}
      {/* roket baris bawah */}
      {loaded > 0 && <polygon points={p(rk(bot, 6))} fill={c.hi} stroke={c.dark} strokeWidth={1.2} />}
      {loaded > 0 && <polygon points={p([[448 - 122, bot(326) + 1], [448 - 110, bot(338) + 1], [448 - 110, bot(338) + 11], [448 - 122, bot(326) + 11]])} fill={c.dark} />}
      <circle cx={X(PIV[0])} cy={-Y(PIV[1])} r={6 * BM_K} fill={c.fill} stroke={c.dark} strokeWidth={2} />
    </g>);
};

/** BM-13N tampak samping, moncong rel ke kanan (+x). elev = sudut rel (derajat). loaded = roket tersisa (0..16). */
export const BM13View: React.FC<{ S: Spec; c: any; elev: number; loaded?: number }> = ({ c, elev, loaded = 16 }) => {
  const rot = -(elev - RAIL_TRAVEL);   // SVG: negatif = berlawanan jarum jam = depan naik
  const fenderF = [...arc(517, 217, 45, 168, 12, 12)];
  const cab = [[348, 204], [348, 72], [356, 62], [366, 58], [414, 58], [420, 62], [447, 106], [500, 113], [546, 124], [556, 134], [561, 150], [562, 182], [553, 186],
    ...fenderF.slice(1, -1).reverse().map(([x, y]) => [x, Math.min(y, 186)]), [468, 200]];
  return (
    <g>
      {/* rangka sasis */}
      <polygon points={p([[66, 197], [562, 197], [562, 211], [66, 211]])} fill={c.dark} />
      <polygon points={p([[66, 176], [96, 176], [96, 200], [66, 200]])} fill={c.dark} />
      {/* dongkrak penstabil belakang (posisi tembak) */}
      <line x1={X(72)} y1={-Y(178)} x2={X(44)} y2={-Y(250)} stroke={c.dark} strokeWidth={7 * BM_K} strokeLinecap="round" />
      <polygon points={p([[28, 254], [60, 254], [50, 248], [38, 248]])} fill={c.dark} />
      {/* roda jauh (bayangan sisi kiri) */}
      {WHEELS.map((x) => <TruckWheel key={"f" + x} x={x - 3} c={c} far />)}
      {/* bak/sill belakang + dudukan peluncur */}
      <polygon points={p([[82, 163], [312, 163], [312, 176], [82, 176]])} fill={c.fill} stroke={c.dark} strokeWidth={1} />
      <polygon points={p([[100, 146], [356, 146], [356, 157], [100, 157]])} fill={c.fill} stroke={c.dark} strokeWidth={1} />
      <polygon points={p([[104, 150], [118, 118], [136, 150]])} fill={c.dark} />
      <polygon points={p([[232, 150], [240, 124], [248, 150]])} fill={c.dark} />
      {/* kotak perlengkapan + perisai ledakan di belakang kabin */}
      <polygon points={p([[284, 100], [322, 100], [322, 150], [284, 150]])} fill={c.dark} opacity={0.85} />
      <polygon points={p([[288, 104], [318, 104], [318, 112], [288, 112]])} fill={c.fill} />
      <polygon points={p([[322, 66], [346, 66], [346, 178], [322, 178]])} fill={c.fill} stroke={c.dark} strokeWidth={1.2} />
      {[76, 86, 96, 106, 116].map((y) => <line key={y} x1={X(324)} x2={X(344)} y1={-Y(y)} y2={-Y(y)} stroke={c.dark} strokeWidth={1.6} />)}
      {/* penopang elevasi: pangkal tetap di dudukan, ujung atas ikut rel (teleskopik) */}
      {ELEV_STRUTS.map(([a, b], i) => { const q = rotPt(b, elev - RAIL_TRAVEL);
        return <line key={i} x1={X(a[0])} y1={-Y(a[1])} x2={X(q[0])} y2={-Y(q[1])} stroke={c.dark} strokeWidth={3.2 * BM_K} strokeLinecap="round" />; })}
      <line x1={X(120)} y1={-Y(124)} x2={X(240)} y2={-Y(126)} stroke={c.dark} strokeWidth={4 * BM_K} />
      <circle cx={X(240)} cy={-Y(126)} r={4.5 * BM_K} fill={c.fill} stroke={c.dark} strokeWidth={2} />
      {/* rel (berputar di pivot belakang) */}
      <g transform={`rotate(${rot.toFixed(2)},${X(PIV[0])},${-Y(PIV[1])})`}><Rails c={c} loaded={loaded} /></g>
      {/* spatbor belakang (satu lengkung panjang di atas tandem) */}
      <polygon points={p([[78, 224], [80, 200], [88, 182], [102, 168], [120, 158], [140, 154], [240, 154], [262, 160], [276, 172], [284, 190], [286, 224],
        [277, 224], [274, 196], [266, 179], [252, 168], [236, 163], [144, 163], [123, 167], [107, 178], [97, 196], [92, 224]])} fill={c.fill} stroke={c.dark} strokeWidth={1.2} />
      {/* kabin + kap mesin + spatbor depan */}
      <polygon points={p(cab)} fill={c.fill} stroke={c.dark} strokeWidth={1.4} />
      {/* bintang merah di pintu kabin (penanda Tentara Merah) */}
      <Insignia side="su" cx={X(392)} cy={-Y(160)} r={17 * BM_K} />
      <polygon points={p([[368, 80], [418, 80], [428, 96], [430, 114], [368, 114]])} fill={c.dark} opacity={0.9} />
      <polyline points={p([[362, 72], [362, 196], [446, 196], [446, 110]])} fill="none" stroke={c.dark} strokeWidth={1.2} opacity={0.7} />
      <polyline points={p([[450, 108], [452, 150], [470, 152]])} fill="none" stroke={c.dark} strokeWidth={1.2} opacity={0.6} />
      {Array.from({ length: 10 }, (_, i) => 488 + i * 4.4).map((x) => <line key={x} x1={X(x)} x2={X(x)} y1={-Y(130)} y2={-Y(147)} stroke={c.dark} strokeWidth={1.3} />)}
      <polyline points={p([[460, 120], [546, 126]])} fill="none" stroke={c.hi} strokeWidth={1.4} opacity={0.55} />
      <polygon points={p([[555, 134], [562, 136], [563, 180], [556, 182]])} fill={c.dark} />
      <circle cx={X(548)} cy={-Y(146)} r={5.5 * BM_K} fill={c.dark} />
      <polygon points={p([[546, 186], [578, 186], [578, 199], [546, 199]])} fill={c.dark} />
      {/* pelat pelindung kaca depan (dilipat) */}
      <polygon points={p([[411, 42], [419, 38], [447, 102], [440, 106]])} fill={c.dark} />
      <polygon points={p([[350, 198], [458, 198], [458, 205], [350, 205]])} fill={c.dark} />
      {/* roda dekat */}
      {WHEELS.map((x) => <TruckWheel key={x} x={x} c={c} />)}
    </g>);
};

/** batas (cm) untuk tata letak sheet */
export const BM_BOX = { x0: X(24), x1: X(580), top: Y(36) };
