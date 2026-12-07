// lab/v4/scenes/phys2d.ts — aturan fisika keras untuk animasi unit 2D (arahan Dio + Nanda, 7 Des 2026). LAB SAJA.
// Prinsip: unit = rig logam kaku. Yang boleh bergerak HANYA roda + track, turret (sumbu horizontal), laras (elevasi + recoil),
// baling-baling/flap pesawat, dan partikel lingkungan. Tanpa squash & stretch, tanpa akselerasi instan, tanpa belok patah.
// Satuan: cm, detik, derajat. Angka bertanda (K) = perkiraan desain, bukan data uji.

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - cl(x), 3);

// ---------------- 1. Gerak maju tank dengan inersia ----------------
// Fase: diam → akselerasi a (cm/s²) sampai vmax → (opsional) rem d (cm/s²) mulai tBrake sampai berhenti.
// T-34-85 (32 t, 500 hp): 0→20 km/j butuh ±10–15 dtk di medan → a ≈ 40–55 cm/s² (K). Rem di lumpur ≈ 150 cm/s² (K).
export type Drive = { t0: number; a: number; vmax: number; tBrake?: number; d?: number };
export function drive(t: number, D: Drive): { s: number; v: number; acc: number } {
  const u = t - D.t0; if (u <= 0) return { s: 0, v: 0, acc: 0 };
  const ta = D.vmax / D.a, tb = D.tBrake !== undefined ? Math.max(0, D.tBrake - D.t0) : Infinity;
  const tEndA = Math.min(ta, tb);
  const sAt = (x: number) => x <= tEndA ? 0.5 * D.a * x * x : 0.5 * D.a * tEndA * tEndA + D.a * tEndA * (Math.min(x, tb) - tEndA);
  if (u < tEndA) return { s: 0.5 * D.a * u * u, v: D.a * u, acc: D.a };
  if (u < tb) return { s: sAt(u), v: D.a * tEndA, acc: 0 };
  const v0 = D.a * tEndA, d = D.d ?? 150, tStop = v0 / d, w = Math.min(u - tb, tStop), s0 = sAt(tb);
  return { s: s0 + v0 * w - 0.5 * d * w * w, v: v0 - d * w, acc: u - tb < tStop ? -d : 0 };
}

// ---------------- 2. Pitch hull di atas suspensi (pegas-peredam) ----------------
// θ'' = -ω²(θ - θ*) - 2ζωθ' ; θ* = K·acc (akselerasi → hidung naik / belakang jongkok; rem → hidung menukik).
// Tembakan = impuls kecepatan sudut (hidung naik, suspensi belakang tertekan). ω = 2π·1,1 Hz, ζ = 0,45 (K: Christie/torsion berat).
export type PitchCfg = { K?: number; f?: number; zeta?: number; kicks?: { t: number; w: number }[] };
export function hullPitch(t: number, accAt: (u: number) => number, C: PitchCfg = {}) {
  const K = C.K ?? 0.012, w0 = 2 * Math.PI * (C.f ?? 1.1), z = C.zeta ?? 0.45, dt = 1 / 240;
  let th = 0, om = 0; const kicks = [...(C.kicks ?? [])].sort((a, b) => a.t - b.t); let ki = 0;
  for (let u = 0; u < t; u += dt) {
    while (ki < kicks.length && kicks[ki].t <= u) { om += kicks[ki].w; ki++; }
    const target = K * accAt(u), al = -w0 * w0 * (th - target) - 2 * z * w0 * om;
    om += al * dt; th += om * dt;
  }
  return th;                                                     // derajat, + = hidung naik
}

// ---------------- 3. Urutan tembakan meriam (24 fps acuan) ----------------
// f1: kilat 1–2 frame · f2–3: laras mundur ke mantlet (maks REC cm) · f4–8: suspensi belakang tertekan + debu tersapu
// gelombang tekanan · f9–15: recuperator mendorong laras maju perlahan, asap tipis keluar dari moncong.
export const FPS = 24;
export function fireSeq(t: number, tf: number, REC = 35) {
  const f = (t - tf) * FPS;
  if (f < 0) return { flash: false, recoil: 0, dust: -1, smoke: -1, f };
  const recoil = f < 1 ? 0 : f < 3 ? REC * (f - 1) / 2 : f < 8 ? REC : f < 15 ? REC * (1 - easeOut((f - 8) / 7)) : 0;
  return { flash: f < 2, recoil, dust: f >= 3 && f < 14 ? (f - 3) / 11 : -1, smoke: f >= 8 && f < 48 ? (f - 8) / 40 : -1, f };
}
export const FIRE_KICK = 14;                                     // deg/s impuls pitch saat tembak (K, ±0,8° puncak)

// ---------------- 4. Putaran turret (batas mekanis) ----------------
// T-34-85: 360° dalam 12–15 dtk → 24–30 °/s; pakai 25 °/s dengan percepatan 40 °/s² (motor listrik, K). Tak pernah instan.
export function traverse(t: number, t0: number, from: number, to: number, vmax = 25, acc = 40) {
  const D = to - from, sgn = Math.sign(D), L = Math.abs(D), u = Math.max(0, t - t0);
  const ta = vmax / acc, la = 0.5 * acc * ta * ta;
  let s: number;
  if (L <= 2 * la) { const tp = Math.sqrt(L / acc); s = u < tp ? 0.5 * acc * u * u : u < 2 * tp ? L - 0.5 * acc * (2 * tp - u) ** 2 : L; }
  else { const tc = (L - 2 * la) / vmax; s = u < ta ? 0.5 * acc * u * u : u < ta + tc ? la + vmax * (u - ta) : u < 2 * ta + tc ? L - 0.5 * acc * (2 * ta + tc - u) ** 2 : L; }
  return from + sgn * s;
}

// ---------------- 5. Terbang ----------------
// Il-2 ("tank terbang"): lurus, rendah, stabil. Posisi = kecepatan konstan; ketinggian mengikuti kontur dengan low-pass (τ 1,5 dtk),
// pitch = atan(vy/vx) saja (tanpa goyang). Belok hanya dengan radius r = v²/(g·tan φ), φ ≤ 45° → di 400 km/j r ≥ 1,26 km.
export function levelFlight(t: number, t0: number, x0: number, y0: number, vx: number, terrainY?: (x: number) => number, tau = 1.5) {
  const u = Math.max(0, t - t0), x = x0 + vx * u;
  if (!terrainY) return { x, y: y0, pitch: 0 };
  const dt = 1 / 60; let y = y0, yPrev = y0;
  for (let k = 0; k < u; k += dt) { yPrev = y; y += (terrainY(x0 + vx * k) - y) * (dt / tau); }
  return { x, y, pitch: Math.atan2(-(y - yPrev) / dt, vx) * 180 / Math.PI };
}
export const minTurnRadius = (v_kmh: number, bankDeg = 45) => { const v = v_kmh / 3.6; return v * v / (9.81 * Math.tan(bankDeg * Math.PI / 180)); };   // meter

// ---------------- 6. Lumpur ----------------
// Track tenggelam (sink cm) — digambar sebagai pita lumpur menutup bawah track. Gumpal lumpur dilempar dari fender belakang,
// laju sebanding kecepatan: n gumpal/dtk = v/40 (K). Lintasan balistik g = 981 cm/s².
export function mudClods(t: number, v: number, seed: number, hash: (n: number) => number) {
  const out: { dx: number; dy: number; r: number; a: number }[] = []; if (v < 5) return out;
  const rate = v / 40, life = 0.7;
  for (let k = Math.floor((t - life) * rate); k <= Math.floor(t * rate); k++) {
    const tb = k / rate, a = t - tb; if (a < 0 || a > life) continue;
    const vx = -(60 + 80 * hash(seed + k * 3)), vy = 120 + 140 * hash(seed + k * 5);
    out.push({ dx: vx * a, dy: vy * a - 0.5 * 981 * a * a, r: 3 + 4 * hash(seed + k * 7), a: a / life });
  }
  return out.filter((c) => c.dy > -40);
}
