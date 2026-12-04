// lab/v3 tracks — solver track generik (tanpa pengetahuan kendaraan). Frame: cm, x maju, h ke atas, tanah h = 0.
// Sabuk melilit sproket/idler, run bawah di bawah roda jalan, run atas di atas penyangga (roller balik ATAU puncak roda jalan),
// lalu kendur (sag) parabola di bentang bebas run atas. Laporan mekanis: panjang, jumlah link dari pitch, celah run atas vs roda.
import { belt, type Belt, type Circle, type Pt } from "../vehicles/core/geom";

export type Wheel = { x: number; h: number; r: number };
export type RunningGear = {
  wheels: Wheel[];                       // roda jalan (posisi hub)
  drive: Wheel & { end: "front" | "rear"; teeth?: number };
  idler: Wheel;
  rollers: Wheel[];                      // roller balik (kosong = run atas bertumpu di roda jalan)
  T: number;                             // tebal track (cm)
  pitch: number;                         // panjang satu link (cm)
  sagPerSpan: number;                    // kendur maksimum per cm bentang bebas run atas (rasio)
  sagMax: number;                        // batas kendur absolut (cm)
};
export type TrackGeo = {
  outer: Pt[]; inner: Pt[]; mid: Pt[]; midLen: number;
  links: { p: Pt; ang: number }[]; nLinks: number;
  report: { length_cm: number; links_from_pitch: number; upper_min_clear_cm: number | null; lower_run_h: number; spans: number[]; wheel_contacts_upper: number };  // jumlah penyangga (roller/roda) yang disentuh run atas
};
const C = (w: Wheel, id: string): Circle => ({ x: w.x, h: w.h, r: w.r, id });

function loopOf(g: RunningGear): Circle[] {
  const rear = g.drive.end === "rear" ? C(g.drive, "drive") : C(g.idler, "idler");
  const front = g.drive.end === "rear" ? C(g.idler, "idler") : C(g.drive, "drive");
  const lower = g.wheels.map((w, i) => C(w, "R" + (i + 1))).sort((a, b) => b.x - a.x);          // run bawah: depan -> belakang
  const upper = (g.rollers.length ? g.rollers.map((w, i) => C(w, "U" + (i + 1))) : g.wheels.map((w, i) => C(w, "R" + (i + 1)))).sort((a, b) => a.x - b.x);
  return [rear, ...upper, front, ...lower];
}
/** Profil run atas antara titik a dan b: rantai berat kendur parabola yang "menggantung" di atas penyangga (roller balik, atau
 *  puncak roda jalan bila tanpa roller). Penyangga yang menyembul di atas lengkung kendur menjadi titik tumpu baru (diulang). */
function upperProfile(a: Pt, b: Pt, g: RunningGear, dr: number): (x: number) => number {
  const sagOf = (len: number) => Math.min(g.sagMax, g.sagPerSpan * len);
  const sup = (g.rollers.length ? g.rollers : g.wheels).filter((w) => w.x > a[0] + 1 && w.x < b[0] - 1).map((w) => [w.x, w.h + w.r + dr] as Pt).sort((p, q) => p[0] - q[0]);
  let pts: Pt[] = [a, b];
  const f = (x: number) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const p = pts[i], q = pts[i + 1], L = q[0] - p[0], t = L ? (x - p[0]) / L : 0;
    return p[1] + (q[1] - p[1]) * t - sagOf(Math.hypot(L, q[1] - p[1])) * 4 * t * (1 - t); };
  for (let it = 0; it < 12; it++) {
    let worst: Pt | null = null, wd = 0.01;
    for (const s of sup) { const d = s[1] - f(s[0]); if (d > wd) { wd = d; worst = s; } }
    if (!worst) break; pts = [...pts, worst].sort((p, q) => p[0] - q[0]);
  }
  return f;
}
/** Sampel belt; bentang lurus yang bergerak ke depan (run atas) diberi kendur / digantung di atas roda. */
function sample(b: Belt, g: RunningGear, dr: number, step = 1.5): { pts: Pt[]; spans: number[]; contacts: number } {
  const pts: Pt[] = [], spans: number[] = []; let contacts = 0;
  for (const s of b.segs) {
    if (s.kind === "line") {
      const dx = s.b[0] - s.a[0], up = dx > 1;                                // run atas = arah +x
      const k = Math.max(1, Math.ceil(s.len / step));
      if (up) { spans.push(Math.round(s.len)); const f = upperProfile(s.a, s.b, g, dr);
        for (let j = 0; j < k; j++) { const x = s.a[0] + dx * (j / k); pts.push([x, f(x)]); }
        contacts += (g.rollers.length ? g.rollers : g.wheels).filter((w) => w.x > s.a[0] + 1 && w.x < s.b[0] - 1 && Math.abs(f(w.x) - (w.h + w.r + dr)) < 0.05).length;
        continue; }
      for (let j = 0; j < k; j++) { const t = j / k; pts.push([s.a[0] + dx * t, s.a[1] + (s.b[1] - s.a[1]) * t]); }
      continue;
    }
    const k = Math.max(1, Math.ceil(s.len / step));
    for (let j = 0; j < k; j++) { const a = s.a0 - ((s.a0 - s.a1) * j) / k; pts.push([s.c.x + s.r * Math.cos(a), s.c.h + s.r * Math.sin(a)]); }
  }
  return { pts, spans, contacts };
}
const plen = (p: Pt[]) => p.reduce((s, q, i) => s + Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1]), 0);
function at(p: Pt[], s: number): { p: Pt; ang: number } {
  const L = plen(p); let u = ((s % L) + L) % L;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (u <= d) { const t = d ? u / d : 0; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
    u -= d;
  }
  return { p: p[0], ang: 0 };
}
export function solveTrack(g: RunningGear, phase = 0): TrackGeo {
  const loop = loopOf(g);
  const so = sample(belt(loop, g.T), g, g.T), si = sample(belt(loop, 0), g, 0), sm = sample(belt(loop, g.T / 2), g, g.T / 2);
  const midLen = plen(sm.pts), n = Math.max(1, Math.round(midLen / g.pitch)), pitch = midLen / n;
  const links = Array.from({ length: n }, (_, k) => at(sm.pts, phase + k * pitch));
  // celah run atas (permukaan dalam) terhadap puncak roda jalan (hanya relevan bila ada roller balik)
  let clear: number | null = null;
  if (g.rollers.length) for (const w of g.wheels) {
    const top = w.h + w.r, hs = si.pts.filter((q) => Math.abs(q[0] - w.x) < 2 && q[1] > w.h).map((q) => q[1]);
    if (hs.length) { const c = Math.min(...hs) - top; clear = clear === null ? c : Math.min(clear, c); }
  }
  return { outer: so.pts, inner: si.pts, mid: sm.pts, midLen, links, nLinks: n,
    report: { length_cm: Math.round(midLen), links_from_pitch: Math.round(midLen / g.pitch * 10) / 10, upper_min_clear_cm: clear === null ? null : Math.round(clear * 10) / 10,
      lower_run_h: Math.min(...g.wheels.map((w) => w.h - w.r)), spans: sm.spans, wheel_contacts_upper: si.contacts } };
}
