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

// ---------------- 3. Urutan tembakan meriam (24 fps acuan) — PROTOKOL DIO 8 Des ----------------
// Laras hanya 2 sumbu: elevasi (lambat, roda gigi manual — lihat elevate()) dan recoil SEJAJAR sumbu mantlet:
// f0–1 kilat (1–2 frame) · f1→f2 laras mundur penuh dalam 1 frame (cepat, energi propelan) · f2–3 tahan di ujung langkah ·
// f3→f9 recuperator hidrolik mengembalikan laras dalam 6 frame, teredam (cepat di awal, melambat di akhir, tanpa pantul) ·
// f2–13 debu tersapu gelombang tekanan · hull bereaksi lewat FIRE_KICK pada hullPitch (t = tf + 1 frame).
export const FPS = 24;
export function fireSeq(t: number, tf: number, REC = 35) {
  const f = (t - tf) * FPS;
  if (f < 0) return { flash: false, recoil: 0, dust: -1, smoke: -1, f };
  const recoil = f < 1 ? 0 : f < 2 ? REC * (f - 1) : f < 3 ? REC : f < 9 ? REC * (1 - easeOut((f - 3) / 6)) : 0;
  return { flash: f < 2, recoil, dust: f >= 2 && f < 13 ? (f - 2) / 11 : -1, smoke: f >= 3 && f < 43 ? (f - 3) / 40 : -1, f };
}
// Elevasi laras: manual, roda gigi → laju tetap lambat (±2 °/s, K) dengan awal/akhir halus. Tak pernah melompat.
export const elevate = (t: number, t0: number, from: number, to: number, rate = 2) => traverse(t, t0, from, to, rate, 4);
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

// ---------------- 7. Jangkar tanah (PROTOKOL DIO 8 Des) ----------------
// Getaran mikro vertikal 1–2 px yang TERIKAT JARAK TEMPUH (bukan waktu): diam = tidak bergetar, makin cepat = makin rapat.
// Panjang gelombang ±35 cm (jarak antar roda/kontur lumpur kecil) + ±90 cm (gundukan). amp = px puncak di layar.
export function groundJitter(sCm: number, seed: number, amp = 1.5) {
  const a = sCm / 35 + seed * 1.7, b = sCm / 90 + seed * 3.1;
  return amp * (0.6 * Math.sin(a * 2 * Math.PI) * Math.sin(a * 0.37 * 2 * Math.PI) + 0.4 * Math.sin(b * 2 * Math.PI));
}
// Siklus track tersinkron: roll (cm) = jarak tempuh. Kecepatan putar roda = v/r, OTOMATIS benar kalau roll = s.

// ---------------- 8. Lintas rintangan (PROTOKOL DIO 8 Des) ----------------
// Track = balok kaku dari xR (belakang) ke xF (depan) [cm dari pusat hull = titik berat]. Hull bertumpu pada titik tertinggi di bawah
// track (puncak gundukan) + ujung track di sisi titik berat: puncak DI DEPAN titik berat → hidung terangkat (bertumpu puncak + ujung belakang);
// titik berat MELEWATI puncak → hull terguling ke depan, bertumpu puncak + ujung depan → hidung MENGHANTAM tanah.
// Pitch aktual mengikuti target lewat pegas-peredam kaku (2,4 Hz, ζ 0,3) → hantaman punya sedikit lewat lalu reda.
// Laju turun sebanding tinggi tanjakan di bawah titik berat (menanjak = tenaga habis untuk naik): v × (1 − 0,5·sudut/12°).
export type Bump = { x: number; h: number; w: number };   // pusat (cm dunia), tinggi (cm), lebar alas (cm)
export const bumpH = (x: number, B: Bump[]) => B.reduce((m, b) => { const u = (x - b.x) / (b.w / 2); return Math.abs(u) < 1 ? Math.max(m, b.h * 0.5 * (1 + Math.cos(Math.PI * u))) : m; }, 0);
function support(c: number, B: Bump[], xF: number, xR: number) {   // c = posisi dunia titik berat (cm) → {pitch°, hC cm}
  let xc = xR, hc = -1; for (let x = xR; x <= xF; x += 4) { const h = bumpH(c + x, B); if (h > hc + 0.01) { hc = h; xc = x; } }
  const hF = bumpH(c + xF, B), hR = bumpH(c + xR, B);
  let x1: number, h1: number, x2: number, h2: number;
  if (hc <= Math.max(hF, hR) + 0.5 || xc === xR || xc >= xF - 4) { x1 = xR; h1 = hR; x2 = xF; h2 = hF; }
  else if (xc > 0) { x1 = xR; h1 = hR; x2 = xc; h2 = hc; } else { x1 = xc; h1 = hc; x2 = xF; h2 = hF; }
  const m = (h2 - h1) / (x2 - x1); return { pitch: Math.atan(m) * 180 / Math.PI, hC: h1 + m * (0 - x1) };
}
export function rideOver(t: number, vAt: (u: number) => number, B: Bump[], xF: number, xR: number, x0 = 0) {
  const dt = 1 / 240, w0 = 2 * Math.PI * 2.4, z = 0.3; let s = 0, th = 0, om = 0, hC = 0, slamAt = -1, last = 0;
  for (let u = 0; u < t; u += dt) {
    const S = support(x0 + s, B, xF, xR);
    if (last - S.pitch > 2 && slamAt < 0) slamAt = u; last = S.pitch;
    s += vAt(u) * Math.max(0.4, 1 - 0.5 * Math.max(0, S.pitch) / 12) * dt;
    const al = -w0 * w0 * (th - S.pitch) - 2 * z * w0 * om; om += al * dt; th += om * dt; hC = S.hC;
  }
  return { s, pitch: th, hC, slamAt };   // pitch derajat (+ hidung naik), hC = tinggi titik berat di atas tanah datar (cm)
}

// ---------------- 9. Pesawat (PROTOKOL DIO 8 Des) ----------------
// Getaran sayap frekuensi tinggi (mesin + turbulensi): rotasi ±0,12° 17 Hz + 0,05° 29 Hz, bukan goyang lambat.
export const wingVib = (t: number, seed = 0) => 0.12 * Math.sin(2 * Math.PI * 17 * t + seed) + 0.05 * Math.sin(2 * Math.PI * 29 * t + seed * 2.3);
// Jejak knalpot tipis di belakang sepanjang garis terbang: titik posisi knalpot pada waktu lampau, makin tua makin pudar & melebar.
export function exhaustTrail(posAt: (u: number) => { x: number; y: number }, t: number, t0: number, n = 10, step = 0.05) {
  const out: { x: number; y: number; a: number; w: number }[] = [];
  for (let i = 0; i < n; i++) { const u = t - i * step; if (u < t0) break; const p = posAt(u); out.push({ ...p, a: 0.35 * (1 - i / n), w: 1 + i * 0.5 }); }
  return out;
}

// ---------------- 10. Bom (PROTOKOL DIO 8 Des) ----------------
// Bom mewarisi kecepatan pembawa saat lepas (inersia): x = x0 + vx·u, y = y0 + vy·u − ½g u² (m, m/s; y ke atas).
// Hidung mengikuti vektor kecepatan → menunduk perlahan seiring jatuh (stabil sirip). Parabola ke depan, bukan jatuh lurus.
export function bombPath(u: number, x0: number, y0: number, vx: number, vy: number, g = 9.81) {
  const x = x0 + vx * u, y = y0 + vy * u - 0.5 * g * u * u, ang = Math.atan2(vy - g * u, vx) * 180 / Math.PI;
  return { x, y, ang };   // ang derajat (0 = datar searah vx, negatif = hidung turun)
}
