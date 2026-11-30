// Tes numerik rig v2: foot sliding (deviasi x dunia kaki tumpu) dan jangkauan kaki, per animasi.
import { build } from "esbuild"; import { pathToFileURL } from "url";
await build({ entryPoints: ["src/ww2/v2/gait.ts"], bundle: true, format: "esm", outfile: "/tmp/gait-test.mjs", logLevel: "error" });
const G = await import(pathToFileURL("/tmp/gait-test.mjs").href);
const rep = {};
for (const a of ["walk", "run"]) {
  const g = G.GAITS[a], v = G.speedOf(a), dt = 1 / 120, N = Math.round(g.T * 3 / dt);
  let worst = 0, overMax = 0, runs = 0;
  // kaki tumpu: ambil titik kontak (tumit saat u kecil, telapak datar, ujung saat akhir) dan cek posisi dunia konstan per sub-fase
  const seg = { heel: [], flat: [], toe: [] };
  for (let i = 0; i < N; i++) {
    const t = i * dt, p = G.solvePose({ anim: a, t, phase: 0, wclass: "rifle" }), u = ((t / g.T) % 1), hx = v * t;
    overMax = Math.max(overMax, p.legOver);
    if (u < g.duty) {
      const ang = p.nearFoot.psi, ax = p.nearFoot.ankle[0] + hx;
      const heel = ang > 0.5, toe = ang < -0.5;
      const k = heel ? "heel" : toe ? "toe" : "flat";
      const cp = heel ? ax - 6 * Math.cos(ang * Math.PI / 180) - 8 * Math.sin(ang * Math.PI / 180) * -1 : ax;
      (seg[k] ||= []).push({ u, c: k === "flat" ? ax : (k === "heel" ? ax + (-6 * Math.cos(ang * Math.PI / 180) + 8 * Math.sin(ang * Math.PI / 180)) : ax + (14 * Math.cos(ang * Math.PI / 180) + 8 * Math.sin(ang * Math.PI / 180))) });
    }
  }
  const out = {};
  for (const k of ["heel", "flat", "toe"]) {
    // per langkah (kelompok berurutan u naik), hitung deviasi maksimum dari rata-rata
    let groups = [], cur = []; let last = -1;
    for (const s of seg[k]) { if (s.u < last - 0.002) { groups.push(cur); cur = []; } cur.push(s); last = s.u; } if (cur.length) groups.push(cur);
    let d = 0; for (const gr of groups) { const m = gr.reduce((x, y) => x + y.c, 0) / gr.length; for (const s of gr) d = Math.max(d, Math.abs(s.c - m)); }
    out[k] = +d.toFixed(2);
  }
  rep[a] = { speed_cm_s: +v.toFixed(1), slide_cm: out, leg_over_reach_max_cm: +overMax.toFixed(3) };
}
console.log(JSON.stringify(rep, null, 1));
// --- tes lengan & senjata: tangan harus selalu di titik pegang (tanpa lepas), semua animasi x semua senjata ---
await build({ entryPoints: ["src/ww2/v2/rig2.ts"], bundle: true, format: "esm", outfile: "/tmp/rig2-test.mjs", logLevel: "error" });
const R = await import(pathToFileURL("/tmp/rig2-test.mjs").href);
const arm = {};
for (const w of Object.keys(R.WD)) for (const a of ["idle", "walk", "run", "aim", "fire"]) {
  let worst = 0, n = 0;
  for (let t = 0; t < 6; t += 1 / 60) {
    const r = R.solveRig({ anim: a, t, phase: 0.13, weapon: w, aimK: Math.min(1, t / 0.6), shots: [1, 1.1, 1.2, 2, 3] });
    worst = Math.max(worst, r.armOver); n++;
  }
  arm[`${w}/${a}`] = +worst.toFixed(2);
}
const bad = Object.entries(arm).filter(([, v]) => v > 0.05);
console.log("arm_over_reach_max_cm:", Math.max(...Object.values(arm)).toFixed(2), "| kombinasi melampaui jangkauan:", bad.length, bad.slice(0, 8).map(([k, v]) => k + "=" + v).join(", "));
// --- R3: foot-planting SEMUA mode (idle/aim/fire/kneel), ciri individu, dan reaksi (duck/fall) ---
const stanceSlide = {};
for (const [name, a, kneel] of [["idle", "idle", false], ["aim", "aim", false], ["fire", "fire", false], ["kneel-idle", "idle", true], ["kneel-aim", "aim", true]]) {
  let mn = [1e9, 1e9], mx = [-1e9, -1e9];
  for (let t = 0; t < 30; t += 1 / 30) { const p = R.solveRig({ anim: a, t, phase: 0.3, weapon: "garand", aimK: 1, kneel, shots: [1, 2, 3] }).pose; [p.nearFoot.ankle[0], p.farFoot.ankle[0]].forEach((x, i) => { mn[i] = Math.min(mn[i], x); mx[i] = Math.max(mx[i], x); }); }
  stanceSlide[name] = +Math.max(mx[0] - mn[0], mx[1] - mn[1]).toFixed(2);
}
console.log("stance foot slide (cm, maks selisih x ankle selama 30 dtk):", JSON.stringify(stanceSlide));
const tr = {};
for (const sk of [0.9, 1.0, 1.1]) for (const a of ["walk", "run"]) {
  const g = G.GAITS[a], gs = { ...g, S: g.S * sk }, v = G.speedOf(a, { stride: sk }), dt = 1 / 120; let dev = 0, over = 0; const grp = {};
  for (let i = 0; i < Math.round(g.T * 3 / dt); i++) { const t = i * dt, p = G.solvePose({ anim: a, t, phase: 0, wclass: "rifle", traits: { stride: sk, crouch: 4, lean: 3, bob: 1.2 } }), u = (t / g.T) % 1; over = Math.max(over, p.legOver);
    if (u < g.duty && Math.abs(p.nearFoot.psi) < 0.5) { const k = Math.floor(t / g.T); (grp[k] ||= []).push(p.nearFoot.ankle[0] + v * t); } }
  for (const arr of Object.values(grp)) { const m = arr.reduce((x, y) => x + y, 0) / arr.length; for (const x of arr) dev = Math.max(dev, Math.abs(x - m)); }
  tr[`${a}@stride${sk}`] = { slide_cm: +dev.toFixed(2), over_reach_cm: +over.toFixed(2) };
}
console.log("traits (stride 0.9/1.0/1.1 + crouch/lean/bob):", JSON.stringify(tr));
const rx = {};
for (const w of Object.keys(R.WD)) for (const [kind, dir] of [["duck", -1], ["fall", -1], ["fall", 1]]) {
  let arm = 0, leg = 0, minH = 1e9, fdrift = 0; const f0 = R.solveRig({ anim: "fire", t: 0, phase: 0, weapon: w, aimK: 1 }).pose.nearFoot.ankle[0];
  for (let t = 0; t < 3; t += 1 / 60) { const r = R.solveRig({ anim: "fire", t, phase: 0, weapon: w, aimK: 1, react: { kind, t0: 0.5, dir } }); arm = Math.max(arm, r.armOver); leg = Math.max(leg, r.pose.legOver); minH = Math.min(minH, -r.S[1], -r.head[1]); fdrift = Math.max(fdrift, Math.abs(r.pose.nearFoot.ankle[0] - f0)); }
  rx[`${w}/${kind}${kind === "fall" ? (dir < 0 ? "-belakang" : "-depan") : ""}`] = { arm_over: +arm.toFixed(2), leg_over: +leg.toFixed(2), min_tinggi_bahu_kepala_cm: +minH.toFixed(1), kaki_bergeser_cm: +fdrift.toFixed(2) };
}
const rxv = Object.values(rx); console.log("reaksi: arm_over maks", Math.max(...rxv.map((x) => x.arm_over)), "| leg_over maks", Math.max(...rxv.map((x) => x.leg_over)), "| tinggi min bahu/kepala", Math.min(...rxv.map((x) => x.min_tinggi_bahu_kepala_cm)), "cm | kaki bergeser maks", Math.max(...rxv.map((x) => x.kaki_bergeser_cm)), "cm");
const bad2 = Object.entries(rx).filter(([, v]) => v.arm_over > 0.05 || v.leg_over > 0.05 || v.min_tinggi_bahu_kepala_cm < 3); if (bad2.length) console.log("MASALAH:", JSON.stringify(bad2.slice(0, 6)));
