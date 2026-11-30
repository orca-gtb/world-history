// Matematika kamera/proyeksi scene uji (MURNI, tanpa React) supaya bisa dites di node dan dipakai QC untuk menghitung posisi layar tiap event.
import { clamp, ease, type V } from "./math";
import EV from "./showcase-events.json";
export const W = 1920, H = 1080, FOC = 1250, CAMH = 1.55, RIDGE = 2.3;
// ---------- kamera & proyeksi perspektif (skala = FOC / jarak; posisi y tanah = horizon + tinggi kamera * skala) ----------
export const camAt = (t: number) => { const e = ease(t / EV.dur); return { x: -1.5 + 4.6 * e + 0.25 * Math.sin(t * 0.55), z: 2.1 * e, hor: 500 - 16 * e }; };
export const SHAKES: { t: number; a: number; s: number }[] = [...EV.panzer.map((t) => ({ t, a: 7, s: 1 })), ...EV.sherman.map((t) => ({ t, a: 6, s: 2 })), ...EV.impacts.map((i, n) => ({ t: i.t, a: 11 * i.s, s: 3 + n })), ...EV.t34.map((t) => ({ t, a: 2.5, s: 7 }))];
export const shake = (t: number): V => { let x = 0, y = 0; for (const e of SHAKES) { const d = t - e.t; if (d >= 0 && d < 0.8) { const k = e.a * Math.exp(-d / 0.17); x += k * Math.sin(d * 58 + e.s); y += k * 0.7 * Math.sin(d * 47 + e.s * 2); } } return [x, y]; };
export type Pj = { sx: number; sy: number; k: number; pc: number; haze: number };
export const mkProj = (t: number) => { const c = camAt(t), sh = shake(t); return (X: number, Z: number): Pj => { const zr = Math.max(0.6, Z - c.z), k = FOC / zr; return { sx: W / 2 + (X - c.x) * k + sh[0], sy: c.hor + CAMH * k + sh[1], k, pc: k / 100, haze: clamp((zr - 7) / 60, 0, 0.78) }; }; };
export const dist = (v: number, t: number, tStop: number, d: number) => (t <= tStop ? v * t : t < tStop + d ? v * (tStop + (t - tStop) - ((t - tStop) ** 2) / (2 * d)) : v * (tStop + d / 2)); // jarak tempuh: berjalan lalu melambat mulus

/** Posisi layar (px 1920x1080) tempat kilatan/ledakan tiap event TERLIHAT pada waktu event; dipakai QC agar deteksi kilatan dibatasi lokal. Mengikuti rumus yang sama dengan Showcase.tsx. */
export const eventScreenPos = (): { name: string; t: number; x: number; y: number }[] => {
  const out: { name: string; t: number; x: number; y: number }[] = [];
  for (const t of EV.panzer) { const p = mkProj(t)(12.8, 16.7); out.push({ name: "Panzer IV menembak", t, x: p.sx - 4.28 * p.k, y: p.sy - 1.92 * p.k }); }
  for (const t of EV.sherman) { const X = -15.2 + dist(190, t, 7.3, 1.4) / 100, p = mkProj(t)(X, 11.6); out.push({ name: "Sherman menembak", t, x: p.sx + 3.52 * p.k, y: p.sy - 1.9 * p.k }); }
  for (const t of EV.t34) { const p = mkProj(t)(-27 + 2.4 * t, 26.9); out.push({ name: "T-34 menembak", t, x: p.sx + 4.14 * p.k, y: p.sy - RIDGE * p.k - 1.76 * p.k }); }
  EV.impacts.forEach((im, i) => { const p = mkProj(im.t)(im.X, im.Z); out.push({ name: `Dampak #${i + 1}`, t: im.t, x: p.sx, y: p.sy - 0.6 * p.k * im.s }); });
  return out;
};
