// lab/v3 audit — lembar bukti varian A (profil samping) dan D (glif). Tidak mengubah aset produksi:
// v2 hanya DI-IMPOR untuk pembanding before/after.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { Vehicle, type VKind } from "../../../src/ww2/v2/Vehicles2";
import { validateSpec, type Spec } from "../vehicles/core/spec";
import { solveSide, poseSide, type SideGeo } from "../vehicles/core/solve-side";
import { SideVehicle } from "../vehicles/core/render-side";
import { GlyphSide, GlyphTop, sideExtent, type GlyphStyle } from "../vehicles/core/glyph";
import { sideMetrics, motionMetrics } from "../vehicles/core/metrics";
import { svgPath } from "../vehicles/core/geom";
import { t34Input, t34Top, roofForContext, type Roof } from "../vehicles/packs/ww2/t34_obr42";

const out = process.argv[2] || "lab/v3/out";
mkdirSync(out + "/tiles", { recursive: true });
const spec: Spec = JSON.parse(readFileSync("lab/v3/vehicles/packs/ww2/t34_obr42.spec.json", "utf8"));
const gstyleJson = JSON.parse(readFileSync("lab/v3/vehicles/packs/ww2/t34_obr42.glyph-style.json", "utf8"));
const GS: GlyphStyle = gstyleJson.style;
const v1m = JSON.parse(readFileSync("production/docs/phase2/t34/t34_metrics.json", "utf8"));

const BG = "#f3ecdc", INK = "#2a2418", RED = "#b22d1f", BLUE = "#1f6fb2", GRN = "#2f7a3a", MUTE = "#6d604b";
const T = (x: number, y: number, s: string, o: any = {}) => <text x={x} y={y} fontFamily="DejaVu Sans, sans-serif" fontSize={o.size ?? 14} fill={o.fill ?? INK} fontWeight={o.w ?? 400} textAnchor={o.anchor ?? "start"}>{s}</text>;
const svg = (w: number, h: number, body: React.ReactNode, bg = BG) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` + renderToStaticMarkup(<g><rect width={w} height={h} fill={bg} />{body}</g>) + "</svg>";
const save = (n: string, s: string) => writeFileSync(`${out}/${n}.svg`, s);

const geo: Record<Roof, SideGeo> = { "2hatch": solveSide(t34Input(spec, "2hatch")), "hatch+cupola": solveSide(t34Input(spec, "hatch+cupola")) };
const geoRaw = solveSide(t34Input(spec, "2hatch", "photo-raw"));
const A = geo["2hatch"];
// v2: rentang x (cm) dari kode L76–97: track −293…300, laras s.d. 412; tinggi kubah 222. Dipakai untuk penskalaan setara.
const V2 = { x0: -304, x1: 412, h: 222 };
const ext = sideExtent(A);

// ---------- 1. before/after + referensi ----------
{
  const K = 1.0, W = 1500, H = 1170;
  const panel = (oy: number, title: string, node: React.ReactNode, note: string, col = INK) => <g>
    {T(40, oy - 300, title, { size: 18, w: 700, fill: col })}{T(40, oy - 282, note, { size: 12, fill: MUTE })}
    <line x1={60} x2={W - 60} y1={oy} y2={oy} stroke="#8a7a5a" strokeWidth={1.2} />{node}</g>;
  const ox = 620, ref = (oy: number) => <g>
    <line x1={ox - 296 * K} x2={ox + 296 * K} y1={oy + 16} y2={oy + 16} stroke={BLUE} strokeWidth={2} strokeDasharray="6 4" />{T(ox - 296 * K, oy + 30, "ref hull 5,92 m [S R3]", { size: 11, fill: BLUE })}
    <line x1={ox + 296 * K} x2={ox + 366 * K} y1={oy + 16} y2={oy + 16} stroke={GRN} strokeWidth={2} />{T(ox + 300 * K, oy + 30, "laras +0,70 m [D]", { size: 11, fill: GRN })}
    {[240, 252].map((h) => <g key={h}><line x1={ox - 330 * K} x2={ox + 420 * K} y1={oy - h * K} y2={oy - h * K} stroke={BLUE} strokeWidth={0.8} strokeDasharray="4 4" />{T(ox + 424 * K, oy - h * K + 4, `${h / 100} m`, { size: 10, fill: BLUE })}</g>)}
  </g>;
  const body = <g>
    {T(40, 36, "T-34 v3a (lab) vs v2 — before/after, skala sama 1,0 px/cm. Garis biru = rentang referensi, bukan ground truth final.", { size: 18, w: 700 })}
    {panel(370, "BEFORE · v2 (src/ww2/v2/Vehicles2.tsx T34M) — aset produksi, tidak diubah", <g>{ref(370)}<Vehicle kind="t34" t={0} x={ox} y={370} px={K} rim={false} shadow={false} /></g>,
      "roda besar r37 di depan / r31 di belakang · roda rata 94 cm · glacis 20,4° · tinggi 2,22 m (dgn kubah) · laras menjorok 1,00 m · track tembus tanah 2 cm saat diam", RED)}
    {panel(740, "AFTER · v3a atap \"2hatch\" (lab/v3, t34_obr42_v3a)", <g>{ref(740)}<SideVehicle g={A} pose={poseSide(A, 0)} x={ox} y={740} px={K} /></g>,
      "sproket belakang / idler depan [M R1] · jarak roda dari foto [F, provisional ±8%] · glacis 30°/37° [S] · tinggi 2,40 m [S-kalibrasi] · laras +0,70 m [D]", GRN)}
    {panel(1110, "AFTER · v3a atap \"hatch+cupola\" (kubah menggantikan palka komandan [M R8])", <g>{ref(1110)}<SideVehicle g={geo["hatch+cupola"]} pose={poseSide(geo["hatch+cupola"], 0)} x={ox} y={1110} px={K} /></g>,
      "dimensi kubah = asumsi [H] · konfigurasi dipilih per konteks adegan, tidak ada default universal", GRN)}
  </g>;
  save("v3a_before_after", svg(W, H, body));
}

// ---------- 2. overlay garis v2 vs v3a + label provenance ----------
{
  const K = 1.6, ox = 700, oy = 560, W = 1500, H = 760, gx = (x: number) => ox + x * K, gy = (h: number) => oy - h * K;
  const grid: React.ReactNode[] = [];
  for (let x = -350; x <= 450; x += 50) grid.push(<line key={"x" + x} x1={gx(x)} x2={gx(x)} y1={gy(280)} y2={gy(0)} stroke="#d8ccb0" strokeWidth={x % 100 === 0 ? 0.9 : 0.4} />);
  for (let h = 0; h <= 280; h += 20) grid.push(<line key={"h" + h} x1={gx(-350)} x2={gx(450)} y1={gy(h)} y2={gy(h)} stroke="#d8ccb0" strokeWidth={h % 100 === 0 ? 0.9 : 0.4} />);
  const lab = (x: number, h: number, s: string, c = INK, dx = 8, dy = -6) => <g><circle cx={gx(x)} cy={gy(h)} r={3} fill={c} />{T(gx(x) + dx, gy(h) + dy, s, { size: 11, fill: c })}</g>;
  const I = A.input;
  const body = <g>
    {grid}
    {T(30, 34, "Overlay: v2 (abu-abu, gambar asli v2 dengan opasitas 40%) vs v3a (garis hijau dari solver). Label = nilai + kind sumber.", { size: 17, w: 700 })}
    {T(30, 56, "M primer · S sekunder · F estimasi foto P1 (1 tank monumen, provisional) · D turunan · H asumsi tanpa sumber", { size: 12, fill: MUTE })}
    <g opacity={0.4}><Vehicle kind="t34" t={0} x={ox} y={oy} px={K} rim={false} shadow={false} /></g>
    <g transform={`translate(${ox},${oy}) scale(${K})`} fill="none" stroke={GRN} strokeWidth={1.6 / K}>
      <path d={svgPath(A.hull)} /><path d={svgPath(A.turret)} /><path d={svgPath(A.barrel)} /><path d={svgPath(A.mantlet)} />{A.roofParts.map((p, i) => <path key={i} d={svgPath(p)} />)}
      <path d={svgPath(A.outerPoly)} /><path d={svgPath(A.innerPoly)} strokeDasharray={`${3 / K} ${3 / K}`} />
      {[...A.wheels, A.drive, A.idler].map((c) => <circle key={c.id} cx={c.x} cy={-c.h} r={c.r} />)}
    </g>
    {lab(A.drive.x, A.drive.h, `sproket BELAKANG [M R1] r${A.drive.r} [F]`, GRN, -60, 50)}
    {lab(A.idler.x, A.idler.h, `idler DEPAN [M R1] r${A.idler.r} [F]`, GRN, -40, 52)}
    {lab(A.wheels[3].x - 49, 20, "celah R3–R4 99 cm (terlebar) [F]", GRN, -60, 40)}
    {lab(A.hull[2][0], A.hull[2][1], `awal glacis x=${A.hull[2][0].toFixed(0)} [D]`, GRN, 6, -10)}
    {lab(A.hull[3][0], A.hull[3][1], `hidung h=${I.noseH.toFixed(0)} [F→kalibrasi]; glacis 30°/37° [S R3]`, GRN, 8, 4)}
    {lab(A.hull[0][0], A.hull[0][1], `buritan 43°/45° dari horizontal [S R3]`, GRN, -10, 40)}
    {lab(I.turret.baseX0, I.turret.topH, `atap turret ${I.turret.topH.toFixed(0)} cm = target 240 [S] (foto mentah 220 [F])`, GRN, -10, -14)}
    {lab(A.muzzle[0], A.muzzle[1], "moncong = hidung + 70 [D]", GRN, -40, -12)}
    {lab(A.trunnion[0], A.trunnion[1], `muka mantel x=199 [F]; pangkal laras x=${(A.muzzle[0] - I.barrel.length).toFixed(0)} ≈ pusat turret`, GRN, -60, 30)}
    {lab(-296, 0, "", INK)}{lab(296, 0, "", INK)}
    {T(gx(-350), gy(-14) + 6, "tanah h=0 · grid 50 cm (x) / 20 cm (h)", { size: 11, fill: MUTE })}
    {T(30, H - 40, "Abu-abu = v2: kontur hull 6,16 m, roda besar di depan, glacis landai 20,4°, hidung bawah hampir vertikal, track statis tembus tanah.", { size: 12, fill: RED })}
    {T(30, H - 20, "Hijau = v3a: tiap titik dihitung dari spec JSON (lab/v3/vehicles/packs/ww2/t34_obr42.spec.json), bukan diketik sebagai poligon.", { size: 12, fill: GRN })}
  </g>;
  save("v3a_overlay", svg(W, H, body));
}

// ---------- 3. uji 3 ukuran: 900 / 240 / 48 px (panjang total) ----------
{
  const W = 1500, H = 960, rows: { name: string; draw: (L: number, x: number, y: number) => React.ReactNode }[] = [
    { name: "v2 (before)", draw: (L, x, y) => <Vehicle kind="t34" t={0} x={x - ((V2.x0 + V2.x1) / 2) * (L / (V2.x1 - V2.x0))} y={y} px={L / (V2.x1 - V2.x0)} rim={false} shadow={false} /> },
    { name: "v3a 2hatch", draw: (L, x, y) => { const k = L / (ext.x1 - ext.x0); return <SideVehicle g={A} pose={poseSide(A, 0)} x={x - ((ext.x0 + ext.x1) / 2) * k} y={y} px={k} />; } },
    { name: "v3a hatch+cupola", draw: (L, x, y) => { const g = geo["hatch+cupola"], e = sideExtent(g), k = L / (e.x1 - e.x0); return <SideVehicle g={g} pose={poseSide(g, 0)} x={x - ((e.x0 + e.x1) / 2) * k} y={y} px={k} />; } },
  ];
  const body = <g>
    {T(30, 34, "Uji 3 ukuran — panjang total (ujung belakang s.d. moncong) = 900 / 240 / 48 px. Model penuh, tanpa penyederhanaan glif.", { size: 17, w: 700 })}
    {T(30, 440, "900 px: v3a 2hatch", { size: 13, w: 700 })}{rows[1].draw(900, 520, 420)}
    {rows.map((r, i) => <g key={r.name}>{T(1000, 90 + i * 110, r.name + " @240", { size: 12, fill: MUTE })}{r.draw(240, 1240, 160 + i * 110)}</g>)}
    {rows.map((r, i) => <g key={"s" + r.name}>{T(60 + i * 330, 560, r.name + " @48", { size: 12, fill: MUTE })}{r.draw(48, 120 + i * 330, 610)}
      <g transform={`translate(${200 + i * 330},560) scale(4)`}>{r.draw(48, 0, 30)}</g>{T(200 + i * 330, 720, "(zoom ×4 dari render 48 px)", { size: 10, fill: MUTE })}</g>)}
    {T(30, 800, "Catatan: di 48 px model penuh v3a masih membawa detail track/roda yang tidak terbaca; untuk ≤64 px pakai glif v3d (lembar v3d_*).", { size: 12, fill: MUTE })}
  </g>;
  save("v3a_three_sizes", svg(W, H, body));
}

// ---------- 4. strip gerak + zoom kontak ----------
const motion = motionMetrics(A, Array.from({ length: 81 }, (_, i) => i * 5));
// link run bawah yang dekat x=0 pada s=0, untuk penanda visual
const P0 = poseSide(A, 0); let LI = 0; P0.links.forEach((l, i) => { if (l.p[1] < 6 && Math.abs(l.p[0]) < Math.abs(P0.links[LI].p[0]) + (P0.links[LI].p[1] < 6 ? 0 : 1e9)) LI = i; });
const P0L = P0.links[LI].p[0];
{
  const W = 1500, H = 640, dists = [0, 40, 80, 120, 160, 200];
  const body = <g>
    {T(30, 34, "Gerak di tanah datar (varian A): jarak 0–200 cm. Titik merah = satu link run bawah (harus diam di dunia). Bump/pitch dimatikan (varian B).", { size: 16, w: 700 })}
    {dists.map((d, i) => { const x0 = 40 + i * 240, y0 = 230, P = poseSide(A, d), kk = 0.3, base = x0 + 110;
      return <g key={d}>
        <line x1={x0} x2={x0 + 230} y1={y0} y2={y0} stroke="#8a7a5a" />
        <SideVehicle g={A} pose={P} x={base + d * kk} y={y0} px={kk} links={false} />
        <circle cx={base + (d + P.links[LI].p[0]) * kk} cy={y0 - P.links[LI].p[1] * kk} r={2.5} fill={RED} />
        <line x1={base + P0L * kk} x2={base + P0L * kk} y1={y0 - 40} y2={y0 + 6} stroke={RED} strokeWidth={0.8} strokeDasharray="2 2" />
        {T(x0, y0 + 22, `s = ${d} cm`, { size: 11, fill: MUTE })}</g>; })}
    {T(30, 300, "Zoom roda belakang + sproket (s = 0 dan 23 cm): roda/sproket berputar tanpa slip, link bergeser satu pitch.", { size: 13, w: 700 })}
    {[0, 23].map((d, i) => <g key={d} transform={`translate(${120 + i * 520},600)`}>
      <clipPath id={"cz" + i} key={"c" + i}><rect x={-20} y={-280} width={460} height={300} /></clipPath>
      <g clipPath={`url(#cz${i})`}><g transform={`scale(2.2) translate(${300},0)`}><SideVehicle g={A} pose={poseSide(A, d)} x={0} y={0} px={1} /></g></g>
      <line x1={-20} x2={440} y1={0} y2={0} stroke={RED} strokeWidth={1} />{T(0, 18, `s = ${d} cm · garis merah = tanah h=0`, { size: 11, fill: MUTE })}</g>)}
    <g transform="translate(1100,330)">{["Metrik (motion)", `drift link run bawah: ${motion.bottom_run_link_world_drift_max_cm} cm`, `link tembus tanah maks: ${motion.link_bottom_below_ground_max_cm} cm`,
      `link terendah melayang maks: ${motion.lowest_link_above_ground_max_cm} cm`, `slip roda jalan: ${motion.road_wheel_slip_pct.join(" / ")} %`, `slip sproket / idler: ${motion.drive_slip_pct} / ${motion.idler_slip_pct} %`,
      `pitch link (D): ${A.linkPitch.toFixed(2)} cm`].map((s, i) => T(0, i * 20, s, { size: 12, w: i ? 400 : 700 }))}</g>
  </g>;
  save("v3a_motion", svg(W, H, body));
}

// ---------- 5. glif D: side + top, 900/240/48, before/after ----------
const TOP = t34Top(spec, A, gstyleJson);
{
  const W = 1500, H = 900;
  const v2At = (L: number, x: number, y: number) => <Vehicle kind="t34" t={0} x={x - ((V2.x0 + V2.x1) / 2) * (L / (V2.x1 - V2.x0))} y={y + (V2.h * L) / (V2.x1 - V2.x0) / 2} px={L / (V2.x1 - V2.x0)} rim={false} shadow={false} />;
  const body = <g>
    {T(30, 34, "v3d glif peta: side (siluet) + top (hull/turret/meriam terpisah). Ukuran = panjang total.", { size: 17, w: 700 })}
    {T(30, 56, "Aturan stilisasi H-style: laras min 2,2 px, garis tepi 0,6 px, titik roda hanya bila Ø ≥ 4,5 px, tonjolan atap hanya bila ≥ 1,2 px. Bukan klaim sejarah.", { size: 12, fill: MUTE })}
    {T(40, 110, "side @860 (lembar ini; 900 px ada di tile side_900)", { size: 12, fill: MUTE })}<GlyphSide g={A} sizePx={860} style={GS} cx={480} cy={250} />
    {T(1000, 110, "top @240 (heading 0°, turret 0° / 60°)", { size: 12, fill: MUTE })}
    <GlyphTop p={TOP} sizePx={240} headingDeg={0} turretYawDeg={0} style={GS} cx={1130} cy={190} />
    <GlyphTop p={TOP} sizePx={240} headingDeg={0} turretYawDeg={60} style={GS} cx={1130} cy={330} />
    {T(40, 420, "side @240", { size: 12, fill: MUTE })}<GlyphSide g={A} sizePx={240} style={GS} cx={200} cy={470} />
    {T(420, 420, "side @240 hatch+cupola", { size: 12, fill: MUTE })}<GlyphSide g={geo["hatch+cupola"]} sizePx={240} style={GS} cx={560} cy={470} />
    {T(40, 580, "BEFORE @48: v2 model penuh", { size: 12, fill: RED })}{v2At(48, 100, 610)}<g transform="translate(260,560) scale(4)">{v2At(48, 0, 12)}</g>
    {T(40, 700, "AFTER @48: v3d side / top", { size: 12, fill: GRN })}
    <GlyphSide g={A} sizePx={48} style={GS} cx={100} cy={740} /><g transform="translate(260,740) scale(4)"><GlyphSide g={A} sizePx={48} style={GS} /></g>
    {[0, 45, 90, 135, 180].map((y, i) => <g key={y}><GlyphTop p={TOP} sizePx={48} headingDeg={90} turretYawDeg={y} style={GS} cx={600 + i * 80} cy={620} />{T(600 + i * 80, 670, `yaw ${y}°`, { size: 10, fill: MUTE, anchor: "middle" })}
      <g transform={`translate(${600 + i * 80},770) scale(3)`}><GlyphTop p={TOP} sizePx={48} headingDeg={90} turretYawDeg={y} style={GS} /></g></g>)}
    {T(600, 870, "top @48, hull menghadap utara; baris bawah = zoom ×3 dari render 48 px", { size: 10, fill: MUTE })}
  </g>;
  save("v3d_glyphs", svg(W, H, body));
}

// ---------- 6. tile untuk uji raster (latar putih, 96x96, glif 48 px) ----------
const tiles: any[] = [];
const tile = (name: string, node: React.ReactNode, meta: any) => { writeFileSync(`${out}/tiles/${name}.svg`, svg(96, 96, node, "#ffffff")); tiles.push({ name, ...meta }); };
for (const roof of ["2hatch", "hatch+cupola"] as Roof[]) for (const flip of [false, true]) for (const sz of [32, 48, 64])
  tile(`side_${roof}_${flip ? "L" : "R"}_${sz}`, <GlyphSide g={geo[roof]} sizePx={sz} flip={flip} style={GS} cx={48} cy={48} />, { test: "T1", view: "side", roof, front: flip ? "left" : "right", size: sz });
for (const yaw of [0, 45, 90, 135, 180]) for (const bar of [true, false]) {
  const p = bar ? TOP : { ...TOP, muzzleFromPivot: 0 };
  tile(`top_y${yaw}_${bar ? "gun" : "nogun"}`, <GlyphTop p={p} sizePx={48} headingDeg={0} turretYawDeg={yaw} style={GS} cx={48} cy={48} />, { test: "T2T3", view: "top", heading: 0, yaw, gun: bar, pivot_px: [48 + TOP.turretX * 48 / TOP.length, 48] });
}
// T4: siluet pembanding dari v2 (Sherman, Panzer IV, T-34 v2) dirender apa adanya pada 48 px
const v2tile = (kind: VKind, x0: number, x1: number, h: number) => { const k = 48 / (x1 - x0); return <Vehicle kind={kind} t={0} x={48 - ((x0 + x1) / 2) * k} y={48 + (h * k) / 2} px={k} rim={false} shadow={false} />; };
writeFileSync(`${out}/v3d_side_900.svg`, svg(1000, 420, <GlyphSide g={A} sizePx={900} style={GS} cx={500} cy={210} />));
writeFileSync(`${out}/v3d_top_900.svg`, svg(1000, 560, <GlyphTop p={TOP} sizePx={900} headingDeg={0} turretYawDeg={30} style={GS} cx={500} cy={280} />));
tile("cmp_t34_v3d", <GlyphSide g={A} sizePx={48} style={GS} cx={48} cy={48} />, { test: "T4", ref: "v3d" });
tile("cmp_t34_v2", v2tile("t34", V2.x0, V2.x1, V2.h), { test: "T4", ref: "v2 t34" });
tile("cmp_sherman_v2", v2tile("sherman", -300, 390, 280), { test: "T4", ref: "v2 sherman (rentang x/h perkiraan dari render)" });
tile("cmp_panzer4_v2", v2tile("panzer4", -300, 420, 250), { test: "T4", ref: "v2 panzer4 (rentang x/h perkiraan dari render)" });

// ---------- 7. kuis 12 glif (seed tetap) ----------
let seed = 1943; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const DIRS = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"];
const quiz: any[] = [];
for (let i = 0; i < 12; i++) {
  if (rnd() < 0.5) { const flip = rnd() < 0.5, roof: Roof = rnd() < 0.5 ? "2hatch" : "hatch+cupola"; quiz.push({ n: i + 1, view: "side", flip, roof, answer: { front: flip ? "kiri" : "kanan" } }); }
  else { const h = Math.floor(rnd() * 8) * 45, y = Math.floor(rnd() * 8) * 45; quiz.push({ n: i + 1, view: "top", heading: h, yaw: y, answer: { hull: DIRS[h / 45], gun: DIRS[((h + y) % 360) / 45] } }); }
}
const qnode = (q: any, cx: number, cy: number) => q.view === "side" ? <GlyphSide g={geo[q.roof as Roof]} sizePx={48} flip={q.flip} style={GS} cx={cx} cy={cy} /> : <GlyphTop p={TOP} sizePx={48} headingDeg={q.heading} turretYawDeg={q.yaw} style={GS} cx={cx} cy={cy} />;
quiz.forEach((q) => tile(`quiz_${(q.n < 10 ? "0" : "") + q.n}`, qnode(q, 48, 48), { test: "quiz", ...q }));
{
  const W = 1000, H = 560;
  const body = <g>
    {T(30, 34, "Kuis pengenalan 12 glif @48 px (tanpa label). Untuk Nanda.", { size: 17, w: 700 })}
    {T(30, 56, "Siluet samping: tulis arah DEPAN (kiri/kanan). Tampak atas: tulis arah HULL dan arah MERIAM (E/NE/N/NW/W/SW/S/SE; atas = N).", { size: 12, fill: MUTE })}
    {quiz.map((q, i) => { const cx = 110 + (i % 6) * 150, cy = 170 + Math.floor(i / 6) * 220; return <g key={i}>
      <rect x={cx - 60} y={cy - 60} width={120} height={120} fill="#e6ddc6" />{qnode(q, cx, cy)}{T(cx - 56, cy - 44, String(q.n), { size: 13, w: 700 })}
      {T(cx - 56, cy + 84, "jawaban: ________", { size: 11, fill: MUTE })}</g>; })}
    {T(30, 540, "Kunci jawaban: v3d_quiz_key.json (jangan dibuka sebelum menjawab).", { size: 11, fill: MUTE })}
  </g>;
  save("v3d_quiz", svg(W, H, body));
}
writeFileSync(`${out}/v3d_quiz_key.json`, JSON.stringify(quiz, null, 1));
writeFileSync(`${out}/tiles/tiles.json`, JSON.stringify(tiles, null, 1));

// ---------- 8. metrik ----------
const val = validateSpec(spec);
const m = {
  generated_by: "lab/v3/audit/t34-v3.tsx", spec: "lab/v3/vehicles/packs/ww2/t34_obr42.spec.json", spec_validation: val,
  asset_ids: { side: "t34_obr42_v3a", glyph: "t34_obr42_glyph_v3d" },
  v3a: { "2hatch": sideMetrics(A), "hatch+cupola": sideMetrics(geo["hatch+cupola"]), "2hatch_photo_raw_heights": sideMetrics(geoRaw) },
  v3a_motion_flat: motion,
  roof_contexts: ["pre_jun1943", "kursk_jul1943", "late1943", "bagration_jun1944"].map((c) => ({ context: c, ...roofForContext(spec, c) })),
  v2_before: { source: "production/docs/phase2/t34/t34_metrics.json (Batch 1) + kode Vehicles2.tsx L76–97", hull_code_cm: 616, height_with_cupola_cm: 222, height_turret_roof_cm: 206,
    glacis_upper_from_h: 20.4, lower_nose_from_h: 77.5, gun_overhang_cm: 100, road_wheel_pitch_cm: 94, front_wheel: "r37 (8 jari)", rear_wheel: "r31 (12 jari)", batch1_metrics: v1m },
  glyph_top_params: TOP,
};
writeFileSync(`${out}/t34_v3_metrics.json`, JSON.stringify(m, null, 1));
console.log("sheets ok; spec valid:", val.ok, val.errors);
