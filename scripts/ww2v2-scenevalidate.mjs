// VALIDASI R3 pada TIMELINE SCENE SEBENARNYA (bukan tes terpisah): memakai scene-cast.ts + solveRigScene, modul yang sama dengan video.
// Mengukur: (1) foot sliding per fase (walk, transisi walk->aim, berdiri, reaksi); (2) kontinuitas senjata/sendi (lonjakan kecepatan);
// (3) kausalitas tembakan -> reaksi -> jatuh dan waktu recoil/kilatan; (4) pegangan tangan. Pakai: node scripts/ww2v2-scenevalidate.mjs [tag]
import { build } from "esbuild"; import { pathToFileURL } from "url"; import fs from "fs";
await build({ stdin: { contents: 'export * from "./src/ww2/v2/scene-cast"; export * from "./src/ww2/v2/rig2"; import EV from "./src/ww2/v2/showcase-events.json"; export { EV };', resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", outfile: "/tmp/scene-val.mjs", logLevel: "error", loader: { ".json": "json" } });
const M = await import(pathToFileURL("/tmp/scene-val.mjs").href), { US_CAST, DE_CAST, usState, deState, TRACERS, HIT_TIME, solveRigScene, EV } = M;
const tag = process.argv[2] || "run", FPS = 60, dt = 1 / FPS, N = Math.round(EV.dur * FPS);
const members = [
  ...US_CAST.map((u) => ({ id: u.key, weapon: "garand", tempo: u.tp, phase: u.ph, traits: u.tr, flip: false, kneel: false, st: (t) => usState(u, t), px: (s) => s.X * 100 })),
  ...DE_CAST.map((d, i) => ({ id: d.key, weapon: d.skin === "de_mg" ? "mg42" : "kar98k", tempo: 1, phase: i * 0.31, traits: d.tr, flip: true, kneel: true, st: (t) => deState(d, t, d.key), px: () => d.X * 100, shots: d.shots })),
];
const sole = (ank, psi) => { const c = Math.cos(psi * Math.PI / 180), sn = Math.sin(psi * Math.PI / 180), q = (l) => [ank[0] + l[0] * c + l[1] * sn, ank[1] - l[0] * sn + l[1] * c]; return { heel: q([-6, 8]), ball: q([14, 8]) }; };
const report = {}; const spikes = []; const slipEvents = [];
const rigAt = (m, t, o = {}) => { const s = m.st(t); return { s, r: solveRigScene({ weapon: m.weapon, anim: s.anim, t, tempo: m.tempo, phase: m.phase, aimK: s.aimK, shots: s.shots ?? m.shots, kneel: m.kneel, traits: m.traits, react: s.react, from: s.from, k: s.k, stop: s.stop, ...o }) }; };
for (const m of members) {
  const sg = m.flip ? -1 : 1, W = (s, p) => [m.px(s) + sg * p[0], -p[1]], prev = {}; const slip = { jalan: 0, transisi: 0, transisi_total: 0, berdiri: 0, reaksi: 0 }; let armOver = 0, legOver = 0; const wspd = { butt: 0, muzzle: 0 }, jspd = {};
  const reactWin = (t) => { const rc = m.st(t).react; return rc && t >= rc.t0 && t < rc.t0 + 1.6; };
  for (let i = 0; i <= N; i++) {
    const t = i * dt, { s, r } = rigAt(m, t), P = r.pose; armOver = Math.max(armOver, r.armOver); legOver = Math.max(legOver, P.legOver);
    const pts = { hip: W(s, P.hip), nKnee: W(s, P.nearKnee), fKnee: W(s, P.farKnee), nAnk: W(s, P.nearFoot.ankle), fAnk: W(s, P.farFoot.ankle), nHand: W(s, r.nearHand), fHand: W(s, r.farHand), head: W(s, r.head), butt: W(s, r.butt), muzzle: W(s, r.muzzleW) };
    if (i > 0) {
      for (const k of Object.keys(pts)) { const sp = Math.hypot(pts[k][0] - prev[k][0], pts[k][1] - prev[k][1]) / dt; jspd[k] = Math.max(jspd[k] ?? 0, sp); if (sp > 1500) spikes.push({ id: m.id, t: +t.toFixed(3), joint: k, cm_s: Math.round(sp) }); }
      wspd.butt = Math.max(wspd.butt, Math.hypot(pts.butt[0] - prev.butt[0], pts.butt[1] - prev.butt[1]) / dt); wspd.muzzle = Math.max(wspd.muzzle, Math.hypot(pts.muzzle[0] - prev.muzzle[0], pts.muzzle[1] - prev.muzzle[1]) / dt);
      for (const [f, key] of [["nAnk", "n"], ["fAnk", "f"]]) { const cur = P[key === "n" ? "nearFoot" : "farFoot"], pv = prev["_" + key]; const so = sole(cur.ankle, cur.psi), lo = so.heel[1] > so.ball[1] ? "heel" : "ball", hgt = -so[lo][1];
        const cp = [m.px(s) + sg * so[lo][0], -so[lo][1]]; if (pv && pv.lo === lo && hgt <= 0.7 && pv.h <= 0.7) { const d = Math.abs(cp[0] - pv.cp[0]) / dt; const phase = reactWin(t) ? "reaksi" : (s.k < 1 && s.from) ? "transisi" : (s.anim === "walk" ? "jalan" : "berdiri"); slip[phase] = Math.max(slip[phase], d); if (d > 5 || (phase === "berdiri" && d > 1)) slipEvents.push({ id: m.id, t: +t.toFixed(3), phase, kaki: key, cm_s: Math.round(d) }); if (phase === "transisi") slip.transisi_total += Math.abs(cp[0] - pv.cp[0]); } prev["_" + key] = { lo, h: hgt, cp }; void f; }
    }
    for (const k of Object.keys(pts)) prev[k] = pts[k];
  }
  report[m.id] = { slip_maks_cm_s: Object.fromEntries(Object.entries(slip).map(([k, v]) => [k, +v.toFixed(2)])), arm_over_cm: +armOver.toFixed(2), leg_over_cm: +legOver.toFixed(2), kecepatan_maks_senjata_cm_s: { popor: Math.round(wspd.butt), moncong: Math.round(wspd.muzzle) } };
}
console.log("== FOOT SLIDING per fase (cm/s; 0 = tertanam sempurna). 'transisi' = blend walk->aim 0,55 dtk"); for (const [id, v] of Object.entries(report)) console.log(id.padEnd(4), JSON.stringify(v.slip_maks_cm_s), "tangan_lepas", v.arm_over_cm, "kaki_lewat", v.leg_over_cm);
console.log("== slip > 5 cm/s: total", slipEvents.length, "| fase berdiri/transisi/reaksi:", JSON.stringify(slipEvents.filter((e) => e.phase !== "jalan").slice(0, 12))); console.log("== LONJAKAN sendi/senjata > 1500 cm/s:", spikes.length ? JSON.stringify(spikes.slice(0, 12)) : "tidak ada"); console.log("kecepatan maks senjata (cm/s):", JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.kecepatan_maks_senjata_cm_s]))));
// ---- kausalitas ----
const caus = {}; const bursts = EV.mg; caus.tracer_di_luar_burst = TRACERS.filter((x) => !bursts.some(([a, b]) => x.t0 >= a && x.t0 <= b)).length; const hit = TRACERS.find((x) => x.hit);
caus.tracer_kena = { burst: hit.burst, t_lepas: +hit.t0.toFixed(3), t_tiba: +hit.tArrive.toFixed(3) }; const fall = US_CAST.map((u) => usState(u, 0).react).find((r) => r && r.kind === "fall");
caus.jatuh_t0 = +fall.t0.toFixed(3); caus.selisih_tiba_vs_jatuh_ms = Math.round((fall.t0 - hit.tArrive) * 1000);
const u1 = members.find((m) => m.id === "u1"); let flashAfter = 0; for (let t = HIT_TIME; t < EV.dur; t += dt) if (rigAt(u1, t).r.pose.flash) flashAfter++; caus.u1_kilatan_setelah_kena_frame = flashAfter;
// waktu kilatan/recoil terhadap jadwal tembakan (tempo != 1): sesudah perbaikan vs gaya lama (waktu tembakan tidak dikonversi)
const devOf = (old) => { let w = 0; const per = {}; for (const m of members) { const shots = m.id === "u1" ? usState(US_CAST[1], 0).shots : (m.shots ?? usState(US_CAST.find((u) => u.key === m.id), 0).shots); if (!shots || m.id === "mg") continue;
  for (const s0 of shots) { let first = null; for (let t = Math.max(0, s0 - 0.5); t < s0 + 0.6; t += dt) { const { s, r } = rigAt(m, t, old ? { shots: shots } : {}); void s; const rr = old ? M.solveRig({ anim: m.st(t).anim, t: t * m.tempo, phase: m.phase, weapon: m.weapon, wclass: "rifle", aimK: m.st(t).aimK, shots, kneel: m.kneel, traits: m.traits, react: m.st(t).react }) : r; if (rr.pose.flash) { first = t; break; } } if (first !== null) { const d = Math.abs(first - s0); w = Math.max(w, d); per[m.id] = Math.max(per[m.id] ?? 0, d); } } } return { maks_ms: Math.round(w * 1000), per_prajurit_ms: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, Math.round(v * 1000)])) }; };
caus.kilatan_vs_jadwal_tembak_SESUDAH = devOf(false); caus.kilatan_vs_jadwal_tembak_GAYA_LAMA = devOf(true);
console.log("== KAUSALITAS", JSON.stringify(caus, null, 1)); fs.mkdirSync("out", { recursive: true }); fs.writeFileSync(`out/scene-validation-${tag}.json`, JSON.stringify({ report, spikes, caus }, null, 1));
