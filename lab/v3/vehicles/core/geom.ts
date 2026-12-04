// lab/v3 core — geometri generik (tanpa pengetahuan kendaraan/periode). Koordinat (x, h): x maju, h ke atas, cm.
export type Pt = [number, number];
export type Circle = { x: number; h: number; r: number; id: string };

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
const TAU = Math.PI * 2;

/** Belt (sabuk) tertutup melilit lingkaran berurutan; tiap lingkaran di sisi KANAN arah tempuh (lilitan searah jarum jam bila h ke atas).
 *  Satu lingkaran boleh muncul dua kali (mis. roda jalan disentuh run atas dan run bawah). */
export type BeltSeg = { kind: "line"; a: Pt; b: Pt; len: number } | { kind: "arc"; c: Circle; r: number; a0: number; a1: number; len: number };
export type Belt = { segs: BeltSeg[]; length: number };

export function belt(circles: Circle[], dr: number): Belt {
  const n = circles.length, tp: { out: Pt; in: Pt; aOut: number; aIn: number }[] = circles.map(() => ({ out: [0, 0], in: [0, 0], aOut: 0, aIn: 0 }));
  for (let i = 0; i < n; i++) {
    const A = circles[i], B = circles[(i + 1) % n], rA = A.r + dr, rB = B.r + dr;
    const Dx = B.x - A.x, Dh = B.h - A.h, d = Math.hypot(Dx, Dh), ux = Dx / d, uh = Dh / d;
    const ca = (rA - rB) / d, sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    // nL = ca*D^ + sa*leftPerp(D^); leftPerp(ux,uh) = (-uh, ux)
    const nx = ca * ux - sa * uh, nh = ca * uh + sa * ux, an = Math.atan2(nh, nx);
    tp[i].out = [A.x + rA * nx, A.h + rA * nh]; tp[i].aOut = an;
    tp[(i + 1) % n].in = [B.x + rB * nx, B.h + rB * nh]; tp[(i + 1) % n].aIn = an;
  }
  // Lingkaran dengan belokan berlawanan arah (cekung) tidak tersentuh sabuk cembung: sweep-nya akan ~360° (bug v3a iter1:
  // link membungkus penuh R1, panjang sabuk +286 cm). Buang lingkaran itu dan hitung ulang (lambung cembung lingkaran).
  for (let i = 0; i < n; i++) {
    let sw = (tp[i].aIn - tp[i].aOut) % TAU; if (sw < 0) sw += TAU;
    if (sw > Math.PI + 1e-9 && n > 2) return belt(circles.filter((_, j) => j !== i), dr);
  }
  const segs: BeltSeg[] = [];
  for (let i = 0; i < n; i++) {
    const c = circles[i], r = c.r + dr;
    let sweep = (tp[i].aIn - tp[i].aOut) % TAU; if (sweep < 0) sweep += TAU; if (sweep > TAU - 1e-7) sweep = 0; // searah jarum jam: sudut turun
    segs.push({ kind: "arc", c, r, a0: tp[i].aIn, a1: tp[i].aIn - sweep, len: r * sweep });
    const a = tp[i].out, b = tp[(i + 1) % n].in;
    segs.push({ kind: "line", a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  }
  return { segs, length: segs.reduce((s, g) => s + g.len, 0) };
}

/** Titik + arah singgung pada jarak busur s (mod panjang). */
export function beltAt(b: Belt, s: number): { p: Pt; ang: number } {
  let u = ((s % b.length) + b.length) % b.length;
  for (const g of b.segs) {
    if (u <= g.len || g === b.segs[b.segs.length - 1]) {
      if (g.kind === "line") { const t = g.len ? u / g.len : 0; return { p: [g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t], ang: Math.atan2(g.b[1] - g.a[1], g.b[0] - g.a[0]) }; }
      const a = g.a0 - (g.len ? (u / g.len) * (g.a0 - g.a1) : 0);
      return { p: [g.c.x + g.r * Math.cos(a), g.c.h + g.r * Math.sin(a)], ang: a - Math.PI / 2 };
    }
    u -= g.len;
  }
  return { p: [0, 0], ang: 0 };
}

/** Sampel poligon dari belt (untuk path SVG & metrik). */
export function beltPoly(b: Belt, step = 2): Pt[] {
  const pts: Pt[] = [];
  for (const g of b.segs) {
    if (g.kind === "line") { pts.push(g.a); continue; }
    const k = Math.max(1, Math.ceil(g.len / step));
    for (let j = 0; j <= k; j++) { const a = g.a0 - ((g.a0 - g.a1) * j) / k; pts.push([g.c.x + g.r * Math.cos(a), g.c.h + g.r * Math.sin(a)]); }
  }
  return pts;
}

/** Potong poligon dengan setengah bidang h >= h0 (Sutherland–Hodgman satu bidang). */
export function clipAbove(poly: Pt[], h0: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const P = poly[i], Q = poly[(i + 1) % poly.length], pin = P[1] >= h0, qin = Q[1] >= h0;
    if (pin) out.push(P);
    if (pin !== qin) { const t = (h0 - P[1]) / (Q[1] - P[1]); out.push([P[0] + (Q[0] - P[0]) * t, h0]); }
  }
  return out;
}

export const polyArea = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
export const bbox = (p: Pt[]) => p.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [Infinity, Infinity, -Infinity, -Infinity]);
/** Ke string path SVG (y = −h). */
export const svgPath = (p: Pt[], close = true) => "M" + p.map((q) => `${q[0].toFixed(2)},${(-q[1]).toFixed(2)}`).join(" L") + (close ? " Z" : "");
