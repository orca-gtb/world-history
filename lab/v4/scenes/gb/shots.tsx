// Goebbels "Total War" short · shot (waktu absolut). Brief Dio + ORDER Nanda 10 Des 2026. Fakta F1–F12 di BRIEF.md/SCRIPT.md.
import React from "react";
import { W, H, F, c01, seg, eio, eout, ein, sm, lerp, nz, rng, T, TE, START, END, TOTAL, env, shake, INK, DIM, STEEL, RED, RED2, PALE, MONO, SANS, SERIF, Typed, Stamp, Tag, Hook, Sub, Photo, Beams } from "./kit";
import { Hall, Mics, Podium, Wave, RadioSet } from "./hall";

export type Shot = { a: number; b: number; f: (t: number) => JSX.Element; caps?: boolean; black?: (t: number) => number };
const G: React.FC<{ x?: number; y?: number; s?: number; r?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, ox = W / 2, oy = H / 2, children }) =>
  <g transform={`translate(${F(ox + x)} ${F(oy + y)}) rotate(${F(r)}) scale(${F(s)}) translate(${-ox} ${-oy})`}>{children}</g>;
/** transisi gelap: redup→hitam→terang di sekitar batas b */
const dip = (t: number, b: number, d = 0.35) => Math.max(seg(t, b - d, b), 1 - seg(t, b, b + d));
const paperBg = (t: number) => <g><rect width={W} height={H} fill="#151413" /><rect width={W} height={H} filter="url(#paperTex)" opacity={0.6} /></g>;

// ======================================================= S1 HOOK
const A1 = START("vo_01"), B1 = T("vo_01", "Ten"), C1 = T("vo_01", "Here's"), E1 = START("vo_02") - 0.1;
const S1a = (t: number) => {
  const k = eio(seg(t, 0, B1 + 0.3));
  const bx = lerp(0, -2150, k), cx = lerp(-200, -1250, k);           // spanduk (lapis dekat) lebih cepat dari massa (lapis jauh)
  const tw = T("vo_01", "Total");
  return <g>
    <rect width={W} height={H} fill="#0b0b0b" />
    <G s={1 + 0.04 * k}>
      <Photo n="balcony" x={bx} y={560} w={3250} h={520} />
      <rect x={0} y={560} width={W} height={520} fill="#2a0f0c" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
      <Photo n="crowd" x={cx} y={1110} w={3050} h={658} o={0.75} />
      <rect x={0} y={1080} width={W} height={60} fill="#0b0b0b" opacity={0.9} filter="url(#b8)" />
    </G>
    <Beams t={t} xs={[230, 610, 900]} o={0.8} />
    <Tag s="BERLIN · SPORTPALAST" y={190} x={540} anchor="middle" o={seg(t, 0.2, 0.6)} />
    <Typed x={540} y={260} s="18 FEBRUARY 1943" t={t} t0={0.45} size={40} anchor="middle" c={PALE} bold cursor={false} />
    {t > tw && <g opacity={F(seg(t, tw, tw + 0.2))}>
      <text x={540} y={430} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={58} fill={INK} stroke="#000" strokeWidth={6} paintOrder="stroke">“Total war —</text>
      <text x={540} y={505} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={58} fill={INK} stroke="#000" strokeWidth={6} paintOrder="stroke" opacity={F(seg(t, T("vo_01", "shortest") - 0.1, T("vo_01", "shortest") + 0.1))}>shortest war.”</text>
      <line x1={F(540 - 300 * eout(seg(t, TE("vo_01", "war", 2), TE("vo_01", "war", 2) + 0.3)))} x2={F(540 + 300 * eout(seg(t, TE("vo_01", "war", 2), TE("vo_01", "war", 2) + 0.3)))} y1={530} y2={530} stroke={RED2} strokeWidth={5} />
    </g>}
  </g>;
};
const S1b = (t: number) => {
  const e = 0.25 + 0.75 * seg(t, T("vo_01", "screamed"), T("vo_01", "yes")) * (1 - 0.6 * seg(t, T("vo_01", "yes") + 0.4, C1));
  const cam = { x: -40 * eio(seg(t, B1, C1)), y: 0, s: 1 + 0.06 * eio(seg(t, B1, C1)) };
  const q0 = T("vo_01", "questions");
  return <g>
    <Hall t={t} cam={cam} light={0.9} e={e} flick={e * 0.4} />
    {/* 10 kotak pertanyaan, menyala satu per satu */}
    <g transform="translate(90 1300)">
      {Array.from({ length: 10 }, (_, i) => { const on = seg(t, q0 + i * 0.12, q0 + i * 0.12 + 0.08); return <g key={i} opacity={F(on)}>
        <rect x={i * 92} y={0} width={70} height={70} fill="none" stroke={INK} strokeWidth={3} />
        <text x={i * 92 + 35} y={48} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={INK}>{i + 1}</text>
        {t > T("vo_01", "yes") - 0.1 + i * 0.03 && <path d={`M${i * 92 + 14},36 L${i * 92 + 30},54 L${i * 92 + 58},14`} fill="none" stroke={RED2} strokeWidth={7} />}
      </g>; })}
    </g>
    <Typed x={540} y={1250} s="10 QUESTIONS" t={t} t0={B1} size={40} anchor="middle" c={DIM} bold cursor={false} />
    <Stamp t={t} t0={T("vo_01", "yes")} x={540} y={430} s="YES." size={170} />
  </g>;
};
const S1c = (t: number) => {
  const k = eio(seg(t, C1, E1 + 0.4));
  return <g>
    <rect width={W} height={H} fill="#090909" />
    <G s={1.05 + 0.12 * k} oy={1300}>
      <Photo n="crowd" x={-700} y={1000} w={2480} h={535} o={0.55} />
      <rect x={0} y={960} width={W} height={120} fill="#090909" filter="url(#b20)" />
    </G>
    <Beams t={t} xs={[540]} o={0.6} spread={520} />
    <Typed x={540} y={520} s="HOW A “YES”" t={t} t0={T("vo_01", "how")} size={92} anchor="middle" bold cps={18} cursor={false} />
    <Typed x={540} y={630} s="WAS MADE" t={t} t0={T("vo_01", "was") - 0.05} size={92} anchor="middle" bold cps={18} c={RED2} />
  </g>;
};

// ======================================================= S2 KONTEKS
const A2 = START("vo_02"), STAL = T("vo_02", "At"), BER = T("vo_02", "and", 1), D18 = T("vo_02", "So"), GOEB = T("vo_02", "Joseph"), STEP = T("vo_02", "steps"), E2 = END("vo_02");
const S2a = (t: number) => <g>
  {paperBg(t)}
  <G s={1 + 0.03 * seg(t, A2, STAL)}>
    <rect x={150} y={640} width={780} height={520} fill="url(#paperG)" />
    <rect x={150} y={640} width={780} height={520} filter="url(#paperTex)" />
    <Typed x={210} y={740} s="BERLIN" t={t} t0={A2 - 0.05} size={34} c="#3a352d" cps={20} cursor={false} />
    <Typed x={210} y={880} s="FEBRUARY" t={t} t0={A2} size={96} c="#1c1915" bold cps={16} />
    <Typed x={210} y={1010} s="1943" t={t} t0={A2 + 0.55} size={130} c="#1c1915" bold cps={8} />
  </G>
  <Beams t={t} xs={[420]} o={0.5} />
</g>;
// peta skematik Stalingrad: Volga, kota di tepi barat, cincin pengepungan menutup
const S2b = (t: number) => {
  const ring = eout(seg(t, STAL, STAL + 1.6)), gone = seg(t, T("vo_02", "whole"), T("vo_02", "gone") + 0.4);
  const R = rng(5);
  const units = Array.from({ length: 34 }, () => [380 + R() * 330, 860 + R() * 330] as [number, number]);
  return <g>
    <rect width={W} height={H} fill="#1a1c1d" />
    <rect width={W} height={H} filter="url(#paperTex)" opacity={0.7} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={W} y1={500 + i * 80} y2={500 + i * 80} stroke={STEEL} strokeWidth={1} opacity={0.15} />)}
    <G s={1 + 0.05 * seg(t, STAL, BER)} oy={1000}>
      <path d="M820,380 C760,620 860,760 780,960 C720,1120 820,1260 760,1500" fill="none" stroke="#4d5a61" strokeWidth={70} opacity={0.75} />
      <text x={880} y={640} fontFamily={MONO} fontSize={30} fill={DIM} letterSpacing={6} transform="rotate(80 880 640)">VOLGA</text>
      <path d="M700,600 C690,760 720,900 690,1050 C670,1180 700,1300 680,1400" fill="none" stroke="#9a978e" strokeWidth={26} opacity={0.5} strokeDasharray="10 8" />
      <text x={660} y={760} fontFamily={MONO} fontSize={34} fill={INK} textAnchor="end">STALINGRAD</text>
      {/* 6. Armee */}
      {units.map(([x, y], i) => <rect key={i} x={F(x)} y={F(y)} width={26} height={16} fill="#8b8f8f" opacity={F(1 - c01(gone * 1.6 - i / 40))} />)}
      <text x={540} y={1260} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={INK} opacity={F(seg(t, T("vo_02", "German"), T("vo_02", "German") + 0.3) * (1 - gone))}>GERMAN 6TH ARMY</text>
      {/* cincin Soviet */}
      <ellipse cx={545} cy={1025} rx={260} ry={260} fill="none" stroke={RED2} strokeWidth={16} strokeDasharray={`${F(1634 * ring)} 2000`} transform="rotate(-90 545 1025)" opacity={0.9} />
      {[0, 1].map((i) => { const a = (i ? 200 : -20) * Math.PI / 180, r = 290; return <path key={i} d={`M${F(545 + r * Math.cos(a))},${F(1025 + r * Math.sin(a))} l${i ? 30 : -30},${-24} l0,48 z`} fill={RED2} opacity={F(ring)} />; })}
    </G>
    <Tag s="SCHEMATIC" y={1700} x={60} size={22} />
    <Stamp t={t} t0={T("vo_02", "surrendered")} x={540} y={520} s="SURRENDERED" size={92} sub="2 FEBRUARY 1943" />
  </g>;
};
const S2c = (t: number) => {
  const e = 0.25 + 0.2 * nz(t * 2, 3);
  return <g>
    <rect width={W} height={H} fill="#0d0c0b" />
    <Beams t={t} xs={[540]} o={0.5} spread={700} />
    <G s={1 + 0.06 * seg(t, BER, D18)} oy={1000}><RadioSet x={540} y={960} s={1.15} t={t} dial={0.8} /></G>
    <Wave t={t} e={e} y={1500} h={60} o={0.7} />
    <Tag s="BERLIN · STATE RADIO" y={300} x={540} anchor="middle" />
    <Typed x={540} y={420} s="NO LONGER HIDDEN" t={t} t0={T("vo_02", "no")} size={60} anchor="middle" bold c={INK} cps={22} />
  </g>;
};
const S2d = (t: number) => {
  const k = eout(seg(t, GOEB - 0.1, GOEB + 0.45)), pan = eio(seg(t, D18, STEP + 0.8));
  return <g>
    <Hall t={t} cam={{ x: 60 - 120 * pan, y: 0, s: 1.02 }} light={0.75} e={0.1} />
    <rect width={W} height={H} fill="#000" opacity={0.35} />
    <Stamp t={t} t0={T("vo_02", "eighteenth")} x={540} y={330} s="FEBRUARY 18, 1943" size={72} rot={-4} col={INK} />
    {/* kartu identitas dengan foto Bundesarchiv */}
    {t > GOEB - 0.1 && <g transform={`translate(${F(120 - 80 * (1 - k))} 620) rotate(${F(-2 * (1 - k))})`} opacity={F(k)}>
      <rect x={8} y={10} width={840} height={560} fill="#000" opacity={0.5} filter="url(#b8)" />
      <rect width={840} height={560} fill="url(#paperG)" />
      <rect width={840} height={560} filter="url(#paperTex)" />
      <Photo n="jacket" x={34} y={34} w={330} h={492} />
      <rect x={34} y={34} width={330} height={492} fill="none" stroke="#2a251f" strokeWidth={3} />
      <Typed x={400} y={120} s="JOSEPH" t={t} t0={GOEB} size={52} c="#1c1915" bold cps={24} cursor={false} />
      <Typed x={400} y={185} s="GOEBBELS" t={t} t0={GOEB + 0.3} size={52} c="#1c1915" bold cps={24} cursor={false} />
      <Typed x={400} y={270} s="Reich Minister of" t={t} t0={GOEB + 0.8} size={28} c="#3d362c" cps={36} cursor={false} />
      <Typed x={400} y={310} s="Propaganda" t={t} t0={GOEB + 1.2} size={28} c="#3d362c" cps={36} cursor={false} />
      <line x1={400} x2={800} y1={350} y2={350} stroke="#3d362c" strokeWidth={2} />
      <Typed x={400} y={400} s="SPORTPALAST, BERLIN" t={t} t0={STEP} size={26} c={RED} bold cps={30} />
      <text x={400} y={510} fontFamily={MONO} fontSize={16} fill="#5a5144">Photo: Bundesarchiv, CC BY-SA 3.0 DE</text>
    </g>}
  </g>;
};
// dorong ke podium: mikrofon (lapis depan) bergerak lebih cepat dari massa (multiplane, eased)
const S2e = (t: number) => {
  const k = eio(seg(t, T("vo_02", "and", 2) - 0.6, E2 + 0.5)), dim = seg(t, T("vo_02", "came"), E2 + 0.5);
  return <g>
    <Hall t={t} cam={{ x: -30 * k, y: -60 * k, s: 1 + 0.25 * k }} light={1 - 0.55 * dim} e={0.15} />
    <Podium x={F(540 - 60 * k)} y={F(1560 - 260 * k)} s={F(1 + 0.6 * k)} glow={0.3 * (1 - dim)} />
    <Mics x={F(620 - 150 * k)} y={F(1300 - 420 * k)} s={F(1.1 + 0.9 * k)} glow={0.45 * (1 - dim)} />
  </g>;
};

// ======================================================= S3 KLIMAKS ARSIP (VO diam)
const AA = START("ARC"), AB = END("ARC"), Q1 = AA + 0.15, ROAR = AA + 3.1;
const S3 = (t: number) => {
  const e = env("ARC", t), roar = seg(t, ROAR - 0.2, ROAR + 0.4);
  const sk = shake(t, [[ROAR, 14], [ROAR + 1.1, 8], [ROAR + 2.2, 6]]);
  const fade = seg(t, START("vo_03") - 0.6, START("vo_03") + 0.8);
  return <g>
    <G x={sk.x} y={sk.y}>
      <Hall t={t} cam={{ x: 0, y: -20, s: 1.06 + 0.04 * roar }} light={(0.45 + 0.55 * e) * (1 - 0.5 * fade)} flick={roar * c01(e * 1.4)} e={roar * c01(e * 1.2) * (1 - fade)} red={0.4 + 0.4 * roar} />
      <Mics x={540} y={1560} s={1.6} glow={0.2 + 0.5 * e} />
    </G>
    <Tag s="ARCHIVE AUDIO · 18 FEB 1943" y={170} x={540} anchor="middle" col={PALE} />
    <Wave t={t} e={c01(e * 1.1)} y={1760} h={110} col={roar ? "#f0e2c0" : "#cfc6b2"} />
    <Sub t={t} a={Q1} b={ROAR - 0.1} who="GOEBBELS (ORIGINAL RECORDING)" lines={["„Wollt ihr den", "totalen Krieg?“"]} y={470} size={70} />
    <Sub t={t} a={Q1 + 0.3} b={ROAR - 0.1} who="" lines={["“Do you want total war?”"]} y={690} size={46} col={DIM} />
    {t > ROAR && <g opacity={F((1 - fade) * seg(t, ROAR, ROAR + 0.08))}>
      <text x={540} y={F(560 + 6 * nz(t * 20, 1))} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={F(250 + 30 * e)} fill={INK} stroke="#000" strokeWidth={10} paintOrder="stroke" letterSpacing={8}>JA!</text>
      <text x={540} y={680} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={DIM} letterSpacing={4}>“YES!”</text>
    </g>}
  </g>;
};
// gemuruh memudar jadi gema → "engineered desperation"
const S4 = (t: number) => {
  const a = START("vo_03"), k = seg(t, a - 0.5, a + 2.5);
  return <g>
    <Hall t={t} cam={{ x: 0, y: -20, s: 1.1 + 0.05 * k }} light={0.4 * (1 - 0.7 * k)} e={0.2 * (1 - k)} off={Math.floor(5 * k)} red={0.6} />
    <rect width={W} height={H} fill="#000" opacity={F(0.3 * k)} />
    <Stamp t={t} t0={T("vo_03", "engineered")} x={540} y={520} s="ENGINEERED" size={110} col={RED2} rot={-5} />
    <Stamp t={t} t0={T("vo_03", "desperation") + 0.1} x={540} y={690} s="DESPERATION" size={100} col={INK} rot={3} box={false} />
  </g>;
};

// ======================================================= S5 CARA "YA" DIBUAT
const A5 = START("vo_04"), SEL = T("vo_04", "In"), SPE = T("vo_04", "He"), TQ = T("vo_04", "Then"), EVQ = T("vo_04", "Every question"), RAD = T("vo_04", "and", 1) - 0.2, E5 = END("vo_04");
const S5a = (t: number) => {
  const rows: [string, string][] = [["SOLDIERS", "soldiers"], ["WORKERS", "workers"], ["DOCTORS", "doctors"], ["TEACHERS", "teachers"]];
  return <g>
    <rect width={W} height={H} fill="#0e0e0e" />
    <G s={1.04 + 0.04 * seg(t, A5, SEL)} oy={300}><Photo n="balcony" x={-900} y={130} w={2810} h={450} o={0.7} /></G>
    <rect x={0} y={540} width={W} height={80} fill="#0e0e0e" filter="url(#b8)" />
    <Tag s="HIS CLAIM" y={720} x={120} col={PALE} />
    <Typed x={120} y={800} s="“Every kind of German”" t={t} t0={T("vo_04", "every")} size={54} font={SERIF} cps={30} cursor={false} />
    {rows.map(([s, w], i) => { const t0 = T("vo_04", w); return <g key={i} opacity={F(seg(t, t0 - 0.05, t0 + 0.1))} transform={`translate(${F(120 + 30 * (1 - eout(seg(t, t0 - 0.05, t0 + 0.25))))} ${940 + i * 120})`}>
      <rect x={0} y={-56} width={70} height={70} fill="none" stroke={DIM} strokeWidth={3} />
      <Typed x={100} y={0} s={s} t={t} t0={t0} size={64} bold cps={30} cursor={false} />
    </g>; })}
  </g>;
};
const S5b = (t: number) => {
  const k = eio(seg(t, SEL, SPE)), R = rng(17);
  const marks = Array.from({ length: 26 }, () => [80 + R() * 920, 900 + R() * 700, R()] as [number, number, number]);
  const sel = T("vo_04", "selected");
  return <g>
    <rect width={W} height={H} fill="#0b0b0b" />
    <G s={1.1 + 0.1 * k} oy={1200}><Photo n="crowd" x={-900} y={760} w={2900} h={625} /></G>
    <rect x={0} y={680} width={W} height={150} fill="#0b0b0b" filter="url(#b20)" />
    {marks.map(([x, y, r], i) => { const t0 = T("vo_04", "carefully") + r * 0.9; return t > t0 ? <circle key={i} cx={x} cy={y} r={F(34 * eout(seg(t, t0, t0 + 0.15)))} fill="none" stroke={RED2} strokeWidth={4} opacity={0.85} /> : null; })}
    <Tag s="IN FACT" y={420} x={540} anchor="middle" col={PALE} />
    <Stamp t={t} t0={sel} x={540} y={560} s="SELECTED" size={120} />
  </g>;
};
const S5c = (t: number) => <g>
  {paperBg(t)}
  <Beams t={t} xs={[540]} o={0.45} spread={800} />
  <G s={1 + 0.03 * seg(t, SPE, TQ)}>
    <rect x={90} y={620} width={900} height={640} fill="url(#paperG)" />
    <rect x={90} y={620} width={900} height={640} filter="url(#paperTex)" />
    <text x={140} y={720} fontFamily={MONO} fontSize={26} fill="#5a5144" letterSpacing={3}>GOEBBELS TO ALBERT SPEER</text>
    <Typed x={140} y={850} s="“The best-trained" t={t} t0={T("vo_04", "best-trained") - 0.1} size={64} c="#1c1915" font={SERIF} cps={22} cursor={false} />
    <Typed x={140} y={940} s="audience in" t={t} t0={T("vo_04", "audience")} size={64} c="#1c1915" font={SERIF} cps={22} cursor={false} />
    <Typed x={140} y={1030} s="Germany.”" t={t} t0={T("vo_04", "Germany")} size={64} c="#1c1915" font={SERIF} cps={22} />
    <line x1={140} x2={F(140 + 560 * eout(seg(t, T("vo_04", "best-trained"), T("vo_04", "best-trained") + 0.6)))} y1={870} y2={870} stroke={RED} strokeWidth={5} />
    <text x={140} y={1210} fontFamily={MONO} fontSize={20} fill="#5a5144">as recalled in Speer's memoir</text>
  </G>
</g>;
// 10 kartu pertanyaan, Q2 (jam kerja) dan Q4 (perang total) diperbesar
// hanya Q1, Q2, Q4 yang teksnya terverifikasi (Wikipedia "Sportpalast speech" + teks cetak); sisanya garis samar
const QS = ["TOTAL VICTORY?", "WORK 10, 12, 14 HOURS?", "", "TOTAL WAR?", "", "", "", "", "", ""];
const S5d = (t: number) => {
  const q0 = T("vo_04", "ten"), w0 = T("vo_04", "Would"), d0 = T("vo_04", "Did");
  const big = t < d0 - 0.1 ? 1 : 3, zk = t < w0 - 0.1 ? 0 : eout(seg(t, t < d0 - 0.1 ? w0 - 0.1 : d0 - 0.1, (t < d0 - 0.1 ? w0 : d0) + 0.3));
  const yes = (i: number) => (i === 1 ? T("vo_04", "day") + 0.1 : i === 3 ? TE("vo_04", "war") : EVQ + 0.25 + [0, 0, 0.2, 0, 0.45, 0.7, 0.95, 1.2, 1.45, 1.7][i]);
  return <g>
    <rect width={W} height={H} fill="#0f0f0f" />
    <rect width={W} height={H} filter="url(#paperTex)" opacity={0.5} />
    <Tag s="THE TEN QUESTIONS" y={170} x={540} anchor="middle" col={PALE} />
    {QS.map((q, i) => {
      const cx = 140 + (i % 2) * 520, cy = 520 + Math.floor(i / 2) * 182, on = seg(t, q0 + i * 0.09, q0 + i * 0.09 + 0.12);
      const isBig = i === big && zk > 0, sc = isBig ? lerp(1, 1.0, zk) : 1, dimmed = zk > 0 && !isBig ? 0.35 : 1;
      return <g key={i} opacity={F(on * dimmed)} transform={`translate(${cx} ${F(cy + 20 * (1 - eout(on)))}) scale(${sc})`}>
        <rect width={440} height={165} fill="url(#paperG)" />
        <rect width={440} height={165} filter="url(#paperTex)" />
        <text x={24} y={50} fontFamily={MONO} fontSize={26} fill="#5a5144">Q{i + 1}</text>
        {q ? <text x={24} y={112} fontFamily={SANS} fontWeight={800} fontSize={q.length > 20 ? 25 : 32} fill="#1c1915">{q}</text> : <g opacity={0.45}><rect x={24} y={86} width={300} height={12} fill="#5c5446" /><rect x={24} y={110} width={220} height={12} fill="#5c5446" /></g>}
        <Stamp t={t} t0={yes(i)} x={340} y={128} s="YES" size={46} rot={-8} />
      </g>;
    })}
    {zk > 0 && <g opacity={F(zk)}>
      <rect x={0} y={210} width={W} height={270} fill="#000" opacity={0.75} />
      {big === 1 ? <g>
        <text x={540} y={280} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={54} fill={INK}>WORK</text>
        {["10", "12", "14"].map((n, j) => { const t0 = T("vo_04", ["ten", "twelve", "fourteen"][j], j === 0 ? 2 : 1); return <Stamp key={j} t={t} t0={t0} x={300 + j * 240} y={370} s={n} size={78} col={j === 2 ? RED2 : INK} box={false} rot={-3 + j * 3} />; })}
        <text x={540} y={455} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={DIM} opacity={F(seg(t, T("vo_04", "hours"), T("vo_04", "hours") + 0.2))}>HOURS A DAY?</text>
      </g> : <text x={540} y={380} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={84} fill={INK}>TOTAL WAR?</text>}
    </g>}
  </g>;
};
// siaran: mikrofon → menara → cincin gelombang ke "millions" dan "the enemy"
const S5e = (t: number) => {
  const a = T("vo_04", "went"), e = 0.4 + 0.3 * nz(t * 3, 2);
  const rings = Array.from({ length: 6 }, (_, i) => c01((t - a - i * 0.45) / 2.6));
  return <g>
    <rect width={W} height={H} fill="#0c0c0c" />
    <rect width={W} height={H} filter="url(#paperTex)" opacity={0.4} />
    {rings.map((k, i) => k > 0 && k < 1 ? <circle key={i} cx={300} cy={1000} r={F(40 + 900 * k)} fill="none" stroke={PALE} strokeWidth={4} opacity={F(0.6 * (1 - k))} /> : null)}
    <Mics x={300} y={1080} s={1} glow={0.4} />
    <Wave t={t} e={e} y={1640} h={50} o={0.6} />
    <Typed x={980} y={720} s="LIVE ON RADIO" t={t} t0={T("vo_04", "live")} size={58} anchor="end" bold c={INK} cps={24} cursor={false} />
    <Typed x={980} y={880} s="→ MILLIONS OF" t={t} t0={T("vo_04", "millions")} size={50} anchor="end" c={DIM} cps={28} cursor={false} />
    <Typed x={980} y={945} s="LISTENERS" t={t} t0={T("vo_04", "listeners")} size={50} anchor="end" c={DIM} cps={28} cursor={false} />
    <Stamp t={t} t0={T("vo_04", "enemy")} x={760} y={1160} s="THE ENEMY" size={72} rot={-4} />
  </g>;
};

// ======================================================= S6 REKAMAN vs CETAK (split-screen)
const A6 = START("vo_05"), ID = T("vo_05", "Afterwards"), E6 = END("vo_05");
const S6a = (t: number) => {
  const tape = T("vo_05", "On"), ext = T("vo_05", "extermination"), catchT = T("vo_05", "catches"), pr = T("vo_05", "print"), cheers = T("vo_05", "cheers");
  const R = rng(3);
  const lines = Array.from({ length: 13 }, (_, i) => [0.55 + R() * 0.4, i] as [number, number]);
  const e = t > cheers && t < tape ? 0.12 : 0.3 + 0.2 * nz(t * 4, 1);
  return <g>
    <rect width={W} height={H} fill="#101010" />
    {/* ATAS: rekaman */}
    <g>
      <text x={60} y={180} fontFamily={MONO} fontSize={30} fill={PALE} letterSpacing={4}>THE TAPE</text>
      {[300, 780].map((x, i) => <g key={i} transform={`translate(${x} 420) rotate(${F(t * 90 * (i ? 1 : 1))})`}>
        <circle r={150} fill="#1d1b19" stroke="#55514a" strokeWidth={4} />
        {[0, 120, 240].map((a) => <circle key={a} cx={F(80 * Math.cos(a * Math.PI / 180))} cy={F(80 * Math.sin(a * Math.PI / 180))} r={34} fill="#101010" />)}
        <circle r={18} fill="#55514a" />
      </g>)}
      <path d="M300,570 L540,640 L780,570" fill="none" stroke="#5a4a3a" strokeWidth={6} />
      <Wave t={t} e={t > catchT - 0.15 && t < catchT + 0.2 ? 0.02 : e} y={740} h={60} />
      {t > tape && <g>
        <Typed x={540} y={880} s="„… radikalster Ausr—“" t={t} t0={ext - 0.6} size={54} anchor="middle" font={SERIF} c={INK} cps={20} cursor={false} />
        <text x={540} y={940} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={DIM} opacity={F(seg(t, ext, ext + 0.3))}>Ausrottung = EXTERMINATION</text>
        {t > catchT && <line x1={F(330)} x2={F(330 + 500 * eout(seg(t, catchT, catchT + 0.2)))} y1={866} y2={866} stroke={RED2} strokeWidth={6} />}
        {t > catchT && <Tag s="…STOPS MID-WORD" y={1000} x={540} anchor="middle" col={RED2} o={seg(t, catchT, catchT + 0.2)} />}
      </g>}
    </g>
    <line x1={0} x2={W} y1={1060} y2={1060} stroke={STEEL} strokeWidth={3} />
    {/* BAWAH: versi cetak */}
    <g>
      <rect x={90} y={1110} width={900} height={760} fill="url(#paperG)" />
      <rect x={90} y={1110} width={900} height={760} filter="url(#paperTex)" />
      <text x={130} y={1170} fontFamily={MONO} fontSize={30} fill="#3c352a" letterSpacing={4}>THE PRINT</text>
      {lines.map(([w, i]) => <rect key={i} x={130} y={1210 + i * 30} width={F(820 * w)} height={12} fill="#5c5446" opacity={0.55} />)}
      {[0, 3, 5].map((i, j) => t > cheers + j * 0.25 ? <g key={i} opacity={F(seg(t, cheers + j * 0.25, cheers + j * 0.25 + 0.15))}>
        <rect x={130} y={1203 + i * 30} width={560} height={26} fill="#c7a76a" opacity={0.55} />
        <text x={140} y={1223 + i * 30} fontFamily={MONO} fontSize={22} fill="#2a241c">(Stürmischer Beifall.)</text>
      </g> : null)}
      {t > cheers && t < tape + 1 && <text x={540} y={1650} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill="#5a1f18" opacity={F(seg(t, cheers + 0.6, cheers + 0.9))}>“STORMY APPLAUSE” — LOUDER ON PAPER</text>}
      {t > pr && <g opacity={F(seg(t, pr, pr + 0.2))}>
        <rect x={110} y={1600} width={860} height={150} fill="#151413" opacity={0.92} />
        <Typed x={540} y={1670} s="„… mit den radikalsten Gegenmaßnahmen …“" t={t} t0={pr} size={30} anchor="middle" font={SERIF} c={INK} cps={40} cursor={false} />
        <text x={540} y={1725} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={PALE} opacity={F(seg(t, T("vo_05", "countermeasures"), T("vo_05", "countermeasures") + 0.2))}>Gegenmaßnahmen = COUNTERMEASURES</text>
      </g>}
    </g>
  </g>;
};
const S6b = (t: number) => {
  const jump = T("vo_05", "jump"), four = T("vo_05", "fourth"), win = seg(t, four, four + 0.2);
  return <g>
    <rect width={W} height={H} fill="#0d0d0d" />
    <Tag s="AFTERWARDS, IN PRIVATE" y={260} x={540} anchor="middle" col={PALE} />
    <Typed x={540} y={430} s="“An hour of idiocy.”" t={t} t0={T("vo_05", "an") - 0.1} size={74} anchor="middle" font={SERIF} c={INK} cps={22} cursor={false} />
    {/* gedung 4 lantai */}
    <g opacity={F(seg(t, T("vo_05", "Had") - 0.3, T("vo_05", "Had")))} transform={`translate(340 ${F(1600 - 40 * eout(seg(t, T("vo_05", "Had") - 0.3, T("vo_05", "Had") + 0.4)))})`}>
      <rect x={0} y={-860} width={400} height={860} fill="#1b1a19" stroke="#3a3733" strokeWidth={3} />
      {[0, 1, 2, 3].map((f) => <g key={f}>{[0, 1, 2].map((c) => <rect key={c} x={40 + c * 120} y={-200 - f * 210} width={80} height={120} fill={f === 3 && c === 1 ? `rgba(240,214,150,${F(0.15 + 0.75 * win)})` : "#0b0b0b"} />)}
        <text x={-30} y={-130 - f * 210} textAnchor="end" fontFamily={MONO} fontSize={26} fill={f === 3 ? PALE : "#4f4c47"} opacity={f === 3 ? F(win) : 0.6}>{f + 1}</text></g>)}
      <circle cx={200} cy={-560} r={F(150 * win)} fill="url(#lampG)" opacity={F(0.5 * win)} />
    </g>
    <Typed x={540} y={1720} s="“…they would have.”" t={t} t0={T("vo_05", "they")} size={56} anchor="middle" font={SERIF} c={INK} cps={22} cursor={false} />
  </g>;
};

// ======================================================= S7 AKIBAT
const A7 = START("vo_06"), RUHR = T("vo_06", "As"), BERL = T("vo_06", "That's"), MAY = T("vo_06", "On the first"), ROARS = T("vo_06", "A roar"), REAL = T("vo_06", "The war it"), E7 = END("vo_06");
const S7a = (t: number) => {
  const k = eio(seg(t, A7, RUHR)), yr = seg(t, T("vo_06", "two"), T("vo_06", "years") + 0.3);
  return <g>
    <rect width={W} height={H} fill="#0b0b0b" />
    <G s={1.15 + 0.05 * k}><Photo n="banner" x={F(-1300 - 300 * k)} y={700} w={2900} h={280} /></G>
    <line x1={F(80)} x2={F(80 + 920 * eout(seg(t, T("vo_06", "shortest"), T("vo_06", "war") + 0.3)))} y1={850} y2={830} stroke={RED2} strokeWidth={16} />
    <Tag s="“KÜRZESTER KRIEG” · SHORTEST WAR" y={600} x={540} anchor="middle" col={PALE} />
    <g transform="translate(540 1300)">
      <text x={0} y={0} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={170} fill={INK}>{1943 + Math.min(2, Math.floor(yr * 2.99))}</text>
      <text x={0} y={90} textAnchor="middle" fontFamily={MONO} fontSize={34} fill={DIM} letterSpacing={6}>{yr >= 1 ? "STILL AT WAR" : "…"}</text>
    </g>
  </g>;
};
// malam di Ruhr: cerobong, lampu sorot, pembom, kartu lelucon bisik
const S7b = (t: number) => {
  const k = seg(t, RUHR - 0.3, BERL + 0.3), turn = eio(seg(t, T("vo_06", "Fly", 2), BERL));
  const R = rng(9), stacks = Array.from({ length: 9 }, (_, i) => [i * 130 + R() * 60, 1250 + R() * 120, 30 + R() * 20, 220 + R() * 260]);
  const bomber = (i: number) => { const p = c01((t - RUHR - i * 0.6) / 9), x = lerp(-200, 1300, eio(p)), y = 520 + i * 70 - 120 * turn; return [x, y + 0 * 0]; };
  return <g>
    <rect width={W} height={H} fill="#07080a" />
    {[0, 1, 2].map((i) => { const a = -60 + 40 * Math.sin(t * 0.5 + i * 2); return <path key={i} d={`M${200 + i * 340},1300 L${F(200 + i * 340 + 1800 * Math.sin(a * Math.PI / 180) - 40)},-200 L${F(200 + i * 340 + 1800 * Math.sin(a * Math.PI / 180) + 40)},-200 Z`} fill="#dfe6ea" opacity={0.08} filter="url(#b8)" />; })}
    {[0, 1, 2, 3].map((i) => { const [x, y] = bomber(i); return <g key={i} transform={`translate(${F(x)} ${F(y - 180)}) rotate(${F(-8 * turn)}) scale(1.7)`} opacity={0.95}>
      <path d="M-62,-5 L52,-6 Q64,0 52,6 L-62,5 Z M-6,-82 L12,-82 L18,-6 L18,6 L12,82 L-6,82 L-2,6 L-2,-6 Z M-60,-28 L-48,-28 L-46,28 L-58,28 Z" fill="#050607" stroke="#8a969c" strokeWidth={1.3} />
      {[-52, -24, 24, 52].map((y) => <rect key={y} x={10} y={y - 4} width={20} height={8} rx={3} fill="#050607" stroke="#8a969c" strokeWidth={1.1} />)}
    </g>; })}
    {stacks.map(([x, y, w, h], i) => <rect key={i} x={F(x)} y={F(y - h)} width={F(w)} height={F(h + 600)} fill="#030303" />)}
    <rect x={0} y={1250} width={W} height={700} fill="#030303" />
    <path d="M0,1250 L120,1180 L260,1250 L300,1150 L420,1150 L460,1250 L700,1210 L760,1250 L1080,1190 L1080,1260 L0,1260 Z" fill="#030303" />
    <Tag s="THE RUHR · MINING COUNTRY" y={200} x={540} anchor="middle" col={PALE} />
    {/* kartu lelucon (asli Jerman) */}
    <g opacity={F(seg(t, T("vo_06", "joke") - 0.1, T("vo_06", "joke") + 0.2))} transform={`translate(90 ${F(820 + 30 * (1 - eout(seg(t, T("vo_06", "joke"), T("vo_06", "joke") + 0.4))))})`}>
      <rect width={900} height={360} fill="url(#paperG)" />
      <rect width={900} height={360} filter="url(#paperTex)" />
      <text x={30} y={50} fontFamily={MONO} fontSize={22} fill="#5a5144" letterSpacing={3}>WHISPERED JOKE</text>
      <Typed x={30} y={120} s="Lieber Tommy, fliege weiter," t={t} t0={T("vo_06", "Dear")} size={34} c="#1c1915" font={SERIF} cps={26} cursor={false} />
      <Typed x={30} y={175} s="wir sind alle Bergarbeiter." t={t} t0={T("vo_06", "we're")} size={34} c="#1c1915" font={SERIF} cps={26} cursor={false} />
      <Typed x={30} y={230} s="Fliege weiter nach Berlin," t={t} t0={T("vo_06", "Fly", 2)} size={34} c="#1c1915" font={SERIF} cps={26} cursor={false} />
      <Typed x={30} y={285} s="da ham' se alle Ja geschrien." t={t} t0={BERL} size={34} c="#5a1f18" font={SERIF} bold cps={26} />
    </g>
    {t > BERL && <g opacity={F(seg(t, BERL, BERL + 0.3) * (1 - seg(t, MAY - 0.3, MAY)))}>
      <text x={880} y={330} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} fill={INK}>→ BERLIN</text>
    </g>}
  </g>;
};
const S7c = (t: number) => {
  const lines: [string, string, string][] = [["JOSEPH GOEBBELS", "Goebbels", "SUICIDE"], ["MAGDA GOEBBELS", "wife", "SUICIDE"], ["THEIR SIX CHILDREN", "six", "POISONED"]];
  return <g>
    <rect width={W} height={H} fill="#050505" />
    <Typed x={540} y={560} s="1 MAY 1945" t={t} t0={T("vo_06", "first") - 0.2} size={96} anchor="middle" bold c={INK} cps={14} cursor={false} />
    <Typed x={540} y={640} s="BERLIN" t={t} t0={T("vo_06", "1945")} size={36} anchor="middle" c={DIM} cps={14} cursor={false} />
    {lines.map(([n, w, v], i) => { const t0 = T("vo_06", w); return <g key={i}>
      <Typed x={140} y={900 + i * 130} s={n} t={t} t0={t0 - 0.1} size={44} c={INK} cps={28} cursor={false} />
      <Typed x={140} y={950 + i * 130} s={v} t={t} t0={i === 2 ? T("vo_06", "poisoned") : T("vo_06", "killed")} size={30} c={RED2} cps={28} cursor={false} />
    </g>; })}
  </g>;
};
const S7d = (t: number) => {
  const off = Math.floor(8 * seg(t, ROARS, REAL - 0.2));
  return <g>
    <Hall t={t} cam={{ x: 0, y: -10, s: 1.08 }} light={0.8 * (1 - seg(t, REAL - 0.6, REAL))} off={off} e={0} red={0.3} />
    <Stamp t={t} t0={T("vo_06", "staged")} x={540} y={480} s="STAGED" size={130} />
  </g>;
};
// Berlin runtuh: siluet reruntuhan, asap, gemuruh lama memudar
const S7e = (t: number) => {
  const R = rng(41), k = seg(t, REAL, TOTAL);
  const ruins = Array.from({ length: 14 }, (_, i) => { const w = 60 + R() * 70, h = 160 + R() * 420; return [i * 82 - 20, w, h, R()] as [number, number, number, number]; });
  return <g>
    <rect width={W} height={H} fill="#2b2a28" />
    <rect width={W} height={H} fill="#141312" opacity={F(0.5 + 0.4 * k)} />
    {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={F(150 + i * 220 + 30 * Math.sin(t * 0.3 + i))} cy={F(900 - (t - REAL) * 30 - i * 40)} rx={240} ry={160} fill="#4a4743" opacity={0.25} filter="url(#b40)" />)}
    <G s={1.06 - 0.04 * eio(k)} oy={1500}>
      {ruins.map(([x, w, h, r], i) => <path key={i} d={`M${x},1560 L${x},${1560 - h} L${x + w * 0.3},${1560 - h + 30 * r} L${x + w * 0.55},${1560 - h - 40 * r} L${x + w},${1560 - h + 60} L${x + w},1560 Z`} fill="#070707" />)}
      {ruins.map(([x, w, h], i) => i % 3 === 0 ? [0, 1].map((j) => <rect key={i + "w" + j} x={x + 14 + j * 30} y={1560 - h + 80} width={16} height={26} fill="#2b2a28" opacity={0.8} />) : null)}
      <rect x={0} y={1560} width={W} height={400} fill="#070707" />
    </G>
    <Tag s="BERLIN · 1945" y={220} x={540} anchor="middle" col={PALE} />
    <Typed x={540} y={470} s="THE WAR WAS REAL." t={t} t0={T("vo_06", "real") - 0.1} size={78} anchor="middle" bold c={INK} cps={20} cursor={false} />
    <text x={540} y={1760} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={DIM} letterSpacing={6} opacity={F(seg(t, START("ARC_END") + 0.6, START("ARC_END") + 1.4))}>WORLD HISTORY</text>
  </g>;
};

export const SHOTS: Shot[] = [
  { a: 0, b: B1 - 0.05, f: S1a },
  { a: B1 - 0.05, b: C1, f: S1b },
  { a: C1, b: E1, f: S1c, black: (t) => seg(t, E1 - 0.25, E1) },
  { a: E1, b: STAL - 0.1, f: S2a, black: (t) => 1 - seg(t, E1, E1 + 0.25) },
  { a: STAL - 0.1, b: BER, f: S2b },
  { a: BER, b: D18 - 0.1, f: S2c },
  { a: D18 - 0.1, b: T("vo_02", "and", 2) - 0.6, f: S2d },
  { a: T("vo_02", "and", 2) - 0.6, b: AA, f: S2e },
  { a: AA, b: START("vo_03") + 0.4, f: S3, caps: false },
  { a: START("vo_03") + 0.4, b: A5 - 0.1, f: S4, black: (t) => seg(t, A5 - 0.45, A5 - 0.1) },
  { a: A5 - 0.1, b: SEL - 0.05, f: S5a, black: (t) => 1 - seg(t, A5 - 0.1, A5 + 0.25) },
  { a: SEL - 0.05, b: SPE - 0.1, f: S5b },
  { a: SPE - 0.1, b: TQ, f: S5c },
  { a: TQ, b: RAD, f: S5d },
  { a: RAD, b: A6 - 0.1, f: S5e },
  { a: A6 - 0.1, b: ID - 0.1, f: S6a },
  { a: ID - 0.1, b: A7 - 0.1, f: S6b },
  { a: A7 - 0.1, b: RUHR - 0.1, f: S7a },
  { a: RUHR - 0.1, b: MAY - 0.05, f: S7b, black: (t) => seg(t, MAY - 0.3, MAY - 0.05) },
  { a: MAY - 0.05, b: ROARS - 0.1, f: S7c },
  { a: ROARS - 0.1, b: REAL - 0.1, f: S7d, black: (t) => seg(t, REAL - 0.35, REAL - 0.1) },
  { a: REAL - 0.1, b: TOTAL + 1, f: S7e, black: (t) => Math.max(1 - seg(t, REAL - 0.1, REAL + 0.3), seg(t, TOTAL - 1.2, TOTAL - 0.1)) },
];
