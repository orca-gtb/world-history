// Batch 1 (read-only): lembar anatomi T-34 v1 (Diorama) + v2 (Vehicles2), strip gerak, uji 3 ukuran, metrik numerik.
// Tidak mengubah aset: hanya MENG-IMPOR komponen yang ada dan menggambar anotasi di atasnya.
// Angka referensi = REF di bawah; tiap angka punya id sumber dari T34_HISTORICAL_REFERENCE_REGISTER.md.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "fs";
import { Vehicle } from "../../src/ww2/v2/Vehicles2";
import { T34 as T34v1 } from "../../src/conquer/Diorama";
import { Counter } from "../../src/conquer/mapkit";

const out = process.argv[2];
// REFERENSI (cm). R3 = ru.wikipedia tabel "ТТХ различных танков семейства Т-34", kolom обр. 1943 (sekunder bersitasi).
const REF = { hull: 592, overall: 662, height: 252, wheelD: 83, glacisUpperFromH: 30, glacisLowerFromH: 37 };
const BG = "#f3ecdc", INK = "#2a2418", RED = "#b22d1f", BLUE = "#1f6fb2", GRN = "#2f7a3a", MUTE = "#6d604b";
const T = (x: number, y: number, s: string, o: any = {}) => <text x={x} y={y} fontFamily="DejaVu Sans, sans-serif" fontSize={o.size ?? 14} fill={o.fill ?? INK} fontWeight={o.w ?? 400} textAnchor={o.anchor ?? "start"}>{s}</text>;
const svg = (w: number, h: number, body: React.ReactNode) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` + renderToStaticMarkup(<g><rect width={w} height={h} fill={BG} />{body}</g>) + "</svg>";
const deg = (r: number) => (r * 180) / Math.PI;

// ---------- 1. Anatomi v2 ----------
{
  const K = 1.5, ox = 600, oy = 560, gx = (x: number) => ox + x * K, gy = (y: number) => oy + y * K;
  const grid: React.ReactNode[] = [];
  for (let x = -350; x <= 450; x += 50) grid.push(<line key={"x" + x} x1={gx(x)} x2={gx(x)} y1={gy(-260)} y2={gy(0)} stroke="#cdbf9f" strokeWidth={x % 100 === 0 ? 0.9 : 0.4} />);
  for (let y = 0; y >= -260; y -= 50) grid.push(<line key={"y" + y} x1={gx(-350)} x2={gx(450)} y1={gy(y)} y2={gy(y)} stroke="#cdbf9f" strokeWidth={y % 100 === 0 ? 0.9 : 0.4} />);
  const lab = (n: number, x: number, y: number, lx: number, ly: number, s: string, c = INK) => <g key={"l" + n}>
    <line x1={gx(x)} y1={gy(y)} x2={gx(lx)} y2={gy(ly)} stroke={c} strokeWidth={1} />
    <circle cx={gx(x)} cy={gy(y)} r={3} fill={c} />
    <circle cx={gx(lx)} cy={gy(ly)} r={11} fill="#fff8e8" stroke={c} strokeWidth={1.4} />{T(gx(lx), gy(ly) + 5, String(n), { anchor: "middle", size: 13, w: 700, fill: c })}{T(gx(lx) + 15, gy(ly) + 5, s, { size: 12, fill: c })}</g>;
  const piv = (x: number, y: number, s: string) => <g key={"p" + s}><circle cx={gx(x)} cy={gy(y)} r={6} fill="none" stroke={GRN} strokeWidth={2} /><line x1={gx(x) - 9} x2={gx(x) + 9} y1={gy(y)} y2={gy(y)} stroke={GRN} strokeWidth={1.5} /><line y1={gy(y) - 9} y2={gy(y) + 9} x1={gx(x)} x2={gx(x)} stroke={GRN} strokeWidth={1.5} />{T(gx(x) + 10, gy(y) + 16, s, { size: 11, fill: GRN, w: 700 })}</g>;
  // glacis: kode vs referensi 30° dari horizontal, dimulai dari titik atas glacis kode (166,-148)
  const L = 150, a = (REF.glacisUpperFromH * Math.PI) / 180;
  const body = <g>
    {grid}
    {T(30, 40, "T-34 v2 (src/ww2/v2/Vehicles2.tsx, T34M L75–98) — anatomi kode, satuan cm, tanah y=0, menghadap +x", { size: 20, w: 700 })}
    {T(30, 64, "Hijau = pivot di kode. Merah = temuan salah/terbalik. Biru putus = garis referensi (bukan ground truth final; lihat register).", { size: 13, fill: MUTE })}
    <Vehicle kind="t34" t={0} x={ox} y={oy} px={K} rim={false} shadow={false} />
    <line x1={gx(166)} y1={gy(-148)} x2={gx(166 + L * Math.cos(a))} y2={gy(-148 + L * Math.sin(a))} stroke={BLUE} strokeWidth={2.5} strokeDasharray="7 5" />
    {T(gx(250), gy(-60), "ref glacis atas 60° dari vertikal (=30° dari horizontal) [R3]", { size: 11, fill: BLUE })}
    {T(gx(250), gy(-45), "kode: (166,−148)→(306,−96) = 20,4° dari horizontal", { size: 11, fill: RED })}
    {piv(0, -60, "pitch hull (0,−60)")}{piv(112, -176, "pivot laras (112,−176)")}
    {[-196, -102, -8, 86, 180].map((x) => <circle key={x} cx={gx(x)} cy={gy(-41)} r={3} fill={GRN} />)}
    {lab(1, -262, -78, -330, -230, "track: path statis w=8, dash 7/5 bergerak (Track L17)")}
    {lab(2, -102, -41, -330, -205, "roda jalan ×5 r=41 (Ø82 cm), jarak rata 94 cm, bump terr()×0,6")}
    {lab(3, 262, -39, 330, -20, "r=37, 8 jari → secara kode = 'sproket' tapi di DEPAN", RED)}
    {lab(4, -264, -33, -360, 28, "r=31, 12 jari di BELAKANG; manual 1942: idler di depan, sproket di belakang", RED)}
    {lab(5, -150, -120, -330, -180, "hull: 1 poligon 11 titik (L85)")}
    {lab(6, -214, -92, -330, -155, "tangki BBM fender ×2 (L88)")}
    {lab(7, 40, -190, -100, -245, "turret: 1 poligon 8 titik statis, tanpa traverse (L90)")}
    {lab(8, 2, -213, 120, -245, "kubah komandan 32×18 + 2 garis palka (L92)")}
    {lab(9, 300, -176, 360, -250, "laras 292×7,6 + mantlet; recoil −20 cm sumbu x (L93)")}
    {lab(10, 310, -70, 380, -110, "hidung bawah ≈ vertikal; ref 53° dari vertikal [R3]", RED)}
    {lab(11, -302, -90, -330, -60, "buritan ≈ vertikal; ref atas 47°/bawah 45° dari vertikal [R3]", RED)}
    <line x1={gx(-304)} x2={gx(312)} y1={gy(50)} y2={gy(50)} stroke={RED} strokeWidth={2.5} />{T(gx(-304), gy(62), "badan kode 6,16 m (−304…312)", { size: 12, fill: RED })}
    <line x1={gx(-280)} x2={gx(-280 + REF.hull)} y1={gy(70)} y2={gy(70)} stroke={BLUE} strokeWidth={2.5} strokeDasharray="7 5" />{T(gx(-280), gy(82), "ref badan 5,92 m [R3]", { size: 12, fill: BLUE })}
    <line x1={gx(-350)} x2={gx(450)} y1={gy(-222)} y2={gy(-222)} stroke={RED} strokeWidth={1.2} strokeDasharray="3 3" />{T(gx(330), gy(-226), "atas kubah 2,22 m (kode)", { size: 11, fill: RED })}
    <line x1={gx(-350)} x2={gx(450)} y1={gy(-REF.height)} y2={gy(-REF.height)} stroke={BLUE} strokeWidth={1.2} strokeDasharray="7 5" />{T(gx(330), gy(-REF.height) - 4, "ref tinggi 2,52 m (obr.1943) [R3]", { size: 11, fill: BLUE })}
    <g transform={`translate(30,${gy(92)})`}>
      {T(0, 20, "Urutan render (bawah→atas) di Vehicle(): bayangan (matrix skew, hitam, opacity .3) → rim light (salinan #d9a860 geser −rimPx) → badan:", { size: 13, w: 700 })}
      {T(0, 40, "  track → 5 roda jalan → roda r37 (+x) → roda r31 (−x) → hull → garis highlight → fender → tangki BBM → kotak → turret → garis turret → kubah+palka → grup laras", { size: 12 })}
      {T(0, 58, "  kilatan moncong digambar DI LUAR grup hull (L95): tidak ikut bounce/pitch hull → bisa lepas dari ujung laras saat bergerak sambil menembak.", { size: 12, fill: RED })}
      {T(0, 76, "Hierarki transform: translate(x,y)·scale(px·flip, px) → [translate(0, bounce)·rotate(pitch @0,−60)] → {track, roda(cy+bump), hull, turret, [translate(−recoil)·rotate(elev @112,−176)] laras}", { size: 12 })}
    </g>
  </g>;
  writeFileSync(`${out}/t34_v2_anatomy.svg`, svg(1600, 800, body));
}

// ---------- 2. v1 vs v2 vs referensi, skala sama ----------
{
  const K = 1.1; // px per cm
  const row = (oy: number, title: string, node: React.ReactNode, info: string[], hull: [number, number], muzzle: number, top: number) => {
    const gx = (x: number) => 520 + x * K, gy = (y: number) => oy + y * K;
    return <g key={title}>
      {T(30, gy(-300), title, { size: 17, w: 700 })}
      <line x1={gx(-380)} x2={gx(460)} y1={gy(0)} y2={gy(0)} stroke="#9b8a69" strokeWidth={1} />
      {node}
      <rect x={gx(-296)} y={gy(-REF.height)} width={REF.hull * K} height={REF.height * K} fill="none" stroke={BLUE} strokeWidth={1.8} strokeDasharray="7 5" />
      <line x1={gx(-296)} x2={gx(-296 + REF.overall)} y1={gy(14)} y2={gy(14)} stroke={BLUE} strokeWidth={3} />
      <line x1={gx(hull[0])} x2={gx(muzzle)} y1={gy(24)} y2={gy(24)} stroke={RED} strokeWidth={3} />
      <line x1={gx(-380)} x2={gx(460)} y1={gy(-top)} y2={gy(-top)} stroke={RED} strokeWidth={1.2} strokeDasharray="3 3" />
      {info.map((s, i) => T(gx(470), gy(-250) + i * 18, s, { size: 12, fill: i === 0 ? RED : INK }))}
    </g>;
  };
  const v1 = (oy: number) => <g transform={`translate(520,${oy}) scale(${2 * K})`}><T34v1 x={0} y={0} s={1} fill="#241e17" rot={0} /></g>;
  const v2 = (oy: number) => <Vehicle kind="t34" t={0} x={520} y={oy} px={K} rim={false} shadow={false} />;
  const body = <g>
    {T(30, 34, "T-34/76: v1 (Diorama, dipakai Bagration Part 2) vs v2 (engine) vs kotak referensi obr. 1943 — skala sama 1,1 px/cm", { size: 19, w: 700 })}
    {T(30, 56, "Biru putus = kotak 5,92 × 2,52 m + garis biru tebal 6,62 m (badan+laras) [R3]. Merah = ukuran kode. v1 diasumsikan 2 cm/satuan (komentar kode L88).", { size: 12, fill: MUTE })}
    {row(420, "v1 — src/conquer/Diorama.tsx T34 (L86–110)", v1(420), ["v1: badan 6,00 m · +laras 7,36 m · tinggi ≈2,11 m", "glacis 46° dari horizontal (komentar: ±30°)", "punuk hull depan +38 cm di x 68…98", "laras menjorok 1,36 m (ref ≈0,70 m)", "roda Ø78 cm, jarak 102 cm; sproket=idler r15", "track statis, tanpa suspensi, recoil 24 cm"], [-304, 296], 432, 211)}
    {row(800, "v2 — src/ww2/v2/Vehicles2.tsx T34M (L75–98)", v2(800), ["v2: badan 6,16 m · +laras 7,16 m · tinggi 2,22 m", "glacis 20,4° dari horizontal (ref 30°)", "laras menjorok 1,00 m (ref ≈0,70 m)", "roda Ø82 cm (ref 83 cm), jarak rata 94 cm", "sproket (r37) di depan — terbalik vs manual", "track statis vs roda ber-bump ±3,7 cm"], [-304, 312], 412, 222)}
  </g>;
  writeFileSync(`${out}/t34_v1_v2_reference.svg`, svg(1420, 860, body));
}

// ---------- 3. Strip gerak + metrik ----------
const terr = (x: number) => 3.2 * Math.sin(x / 63) + 1.8 * Math.sin(x / 21 + 1.3) + 1.1 * Math.sin(x / 9.7 + 0.4);
const WX = [-196, -102, -8, 86, 180];
const metrics: any = { source: "rumus disalin dari Vehicles2.tsx L9, L77–L84 (bukan diubah)", samples: 0 };
{
  let maxWheelTrack = 0, maxPen = 0, maxFloat = 0, maxPitch = 0, maxBounce = 0;
  for (let d = 0; d <= 5000; d += 1) {
    const b = WX.map((x) => terr(x + d)), pitch = (terr(200 + d) - terr(-200 + d)) * 0.08, ty = -(b[0] + b[4]) * 0.18, p = (pitch * Math.PI) / 180;
    maxWheelTrack = Math.max(maxWheelTrack, ...b.map((v) => Math.abs(0.6 * v)));
    maxPitch = Math.max(maxPitch, Math.abs(pitch)); maxBounce = Math.max(maxBounce, Math.abs(ty));
    for (const x of [-262, -196, -8, 180, 262]) { // tepi luar track bawah y=+2 di frame hull
      const y = ty + (-60 + x * Math.sin(p) + (2 + 60) * Math.cos(p));
      maxPen = Math.max(maxPen, y); maxFloat = Math.max(maxFloat, -y);
    }
    metrics.samples++;
  }
  Object.assign(metrics, {
    wheel_vs_static_track_max_cm: +maxWheelTrack.toFixed(2), hull_pitch_max_deg: +maxPitch.toFixed(2), hull_bounce_max_cm: +maxBounce.toFixed(2),
    track_bottom_below_ground_max_cm: +maxPen.toFixed(2), track_bottom_above_ground_max_cm: +maxFloat.toFixed(2),
    note_ground: "tepi luar track y=+2 sudah 2 cm di bawah tanah saat diam (lihat static_track_bottom_cm)", static_track_bottom_cm: 2,
    sprocket_rate_code: 0.9, sprocket_rate_no_slip: +(41 / 37).toFixed(3), idler_rate_code: 1.1, idler_rate_no_slip: +(41 / 31).toFixed(3),
    roadwheel_rate_code: "dist/41 rad (tanpa slip, benar untuk r=41)", track_dash_rate_cm_per_cm: 1,
    v1_wheel_rot_px: "rot = x/17 rad; radius efektif 19,5×0,9 = 17,55 px → slip 3,1%",
  });
  const K = 0.9, frames = [0, 40, 80, 120, 160, 200];
  const body = <g>
    {T(30, 34, "Strip gerak v2: dist = 0…200 cm (moving=true). Garis merah tipis = tanah y=0. Panel kanan: zoom 3× area roda belakang pada dist 120 cm.", { size: 17, w: 700 })}
    {frames.map((d, i) => {
      const ox = 180 + (i % 3) * 420, oy = 230 + Math.floor(i / 3) * 230;
      const b = WX.map((x) => terr(x + d));
      return <g key={d}>
        <line x1={ox - 300} x2={ox + 380} y1={oy} y2={oy} stroke={RED} strokeWidth={0.8} />
        <Vehicle kind="t34" t={d / 300} x={ox} y={oy} px={K * 0.55} moving dist={d} speed={300} rim={false} shadow={false} />
        {T(ox - 170, oy + 28, `dist ${d} cm · bump roda ${b.map((v) => (0.6 * v).toFixed(1)).join("/")} cm`, { size: 11 })}
      </g>;
    })}
    <clipPath id="zc"><rect x={1320} y={120} width={360} height={300} /></clipPath>
    <g clipPath="url(#zc)"><rect x={1320} y={120} width={360} height={300} fill="#fff8e8" /><line x1={1320} x2={1680} y1={380} y2={380} stroke={RED} strokeWidth={1.5} />
      <Vehicle kind="t34" t={0.4} x={1320 + 300 * 1.3} y={380} px={1.3} moving dist={120} speed={300} rim={false} shadow={false} /></g>
    <rect x={1320} y={120} width={360} height={300} fill="none" stroke={INK} strokeWidth={1} />
    {T(1320, 440, "zoom dist 120: roda 1 (belakang) turun 3,2 cm,", { size: 11 })}{T(1320, 456, "roda 2 naik 2,0 cm; path track tetap → celah/tumpang", { size: 11 })}{T(1320, 472, "tanah merah: tepi bawah track tembus tanah", { size: 11 })}
    {T(30, 560, "Recoil v2 (recoilOf L10): naik 0,08 s, turun exp(−(d−0,08)/0,32), jendela 1,4 s; laras mundur 20·rr cm di sumbu x + elevasi −0,5·rr°", { size: 14, w: 700 })}
    {[0, 0.04, 0.08, 0.2, 0.5, 1.0].map((tt, i) => <g key={i}>
      <Vehicle kind="t34" t={1 + tt} x={110 + i * 205} y={760} px={0.26} fireTimes={[1]} rim={false} shadow={false} />
      {T(110 + i * 205 - 60, 790, `t=+${tt}s rr=${(tt < 0.08 ? tt / 0.08 : Math.exp(-(tt - 0.08) / 0.32)).toFixed(2)}`, { size: 11 })}
    </g>)}
    {T(30, 830, `Metrik (5000 sampel dist 0–50 m): roda vs track statis maks ${metrics.wheel_vs_static_track_max_cm} cm · pitch hull maks ${metrics.hull_pitch_max_deg}° · bounce maks ${metrics.hull_bounce_max_cm} cm`, { size: 13, fill: RED })}
    {T(30, 850, `Tepi bawah track: tembus tanah maks ${metrics.track_bottom_below_ground_max_cm} cm, melayang maks ${metrics.track_bottom_above_ground_max_cm} cm · laju sproket kode ×0,9 vs tanpa-slip ×${metrics.sprocket_rate_no_slip}; idler ×1,1 vs ×${metrics.idler_rate_no_slip}`, { size: 13, fill: RED })}
  </g>;
  writeFileSync(`${out}/t34_motion_strip.svg`, svg(1700, 880, body));
  writeFileSync(`${out}/t34_metrics.json`, JSON.stringify(metrics, null, 2));
}

// ---------- 4. Uji 3 ukuran ----------
{
  const v2 = (L: number, ox: number, oy: number) => <Vehicle kind="t34" t={0} x={ox} y={oy} px={L / 716} />;
  const v1 = (L: number, ox: number, oy: number) => <g transform={`translate(${ox},${oy}) scale(${L / 368})`}><T34v1 x={0} y={0} s={1} fill="#241e17" rot={0} /></g>;
  const body = <g>
    {T(30, 34, "Uji 3 ukuran (Revisi R1 §7): panjang total di layar ±900 / ±240 / ±48 px. Aset apa adanya.", { size: 16, w: 700 })}
    {T(30, 60, "v2 besar ±900 px", { size: 13, w: 700 })}{v2(900, 430, 380)}
    {T(30, 430, "v1 besar ±900 px (2 cm/satuan)", { size: 13, w: 700 })}{v1(900, 420, 740)}
    {T(30, 800, "normal ±240 px", { size: 13, w: 700 })}{v2(240, 160, 920)}{v1(240, 470, 920)}
    {T(110, 945, "v2", { size: 12 })}{T(420, 945, "v1", { size: 12 })}
    {T(640, 800, "kecil/simbol peta ±48 px", { size: 13, w: 700 })}{v2(48, 670, 920)}{v1(48, 760, 920)}
    {T(655, 945, "v2", { size: 12 })}{T(745, 945, "v1", { size: 12 })}
    <g transform="translate(900,900)"><Counter p={[0, 0]} side="SU" ech="XX" type="pz" k={1} scale={0.9} /></g>
    {T(830, 960, "peta: Counter pz (mapkit L74)", { size: 11, fill: MUTE })}
    {T(30, 1000, "Dinilai Nanda: di 48 px, apakah T-34 masih terbaca (turret depan, glacis panjang, 5 roda besar tanpa roller atas)? Di 900 px cukup detail?", { size: 13 })}
  </g>;
  writeFileSync(`${out}/t34_three_sizes.svg`, svg(1000, 1030, body));
}
console.log("svg ok");
