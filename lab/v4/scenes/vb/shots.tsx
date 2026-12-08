// Villers-Bocage short · 12 shot (waktu absolut). Brief Dio 8 Des 2026, fakta dikoreksi (FACTCHECK.md).
import React from "react";
import { W, H, F, c01, seg, eio, ein, eout, sm, lerp, nz, rng, T, TE, START, END, TOTAL, spring, shake, recoil, INK, DIM, RED, AMBER, MONO, SANS, SERIF, Typed, IdCard, Tag, Hook, Sub, Paper } from "./kit";
import { HalfTrack, SixPdr, Figure, Hedge, Facades, Smoke, Fire, Muzzle, Impact, Dust, mix } from "./units";
import { Tiger, tigerMuzzle, TIGER_L, Cromwell, Firefly, Carrier } from "./labunits";
import { MapBase, Route, Column, Ger, Label, OVER, STRIP, camMix, proj, Cam, MONTBROCQ, P213, VB, RLEN } from "./maps";
import * as B from "./shotsB";

type Shot = { a: number; b: number; f: (t: number) => JSX.Element; caps?: boolean; black?: (t: number) => number };
const Cam: React.FC<{ x?: number; y?: number; s?: number; r?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, ox = W / 2, oy = H / 2, children }) =>
  <g transform={`translate(${F(ox + x)} ${F(oy + y)}) rotate(${F(r * 57.3)}) scale(${F(s)}) translate(${F(-ox)} ${F(-oy)})`}>{children}</g>;

// ===================================================== S1 HOOK (0 – akhir vo_01)
const S1_FIRE = 0.15, S1B = T("vo_01", "A"), S1C = T("vo_01", "That"), S1END = END("vo_01") + 0.05, TITLE_END = START("vo_02");
const S1a = (t: number) => {
  const sk = shake(t, [[S1_FIRE, 26]]), push = 1 + 0.07 * eio(seg(t, 0.3, S1B));
  const rec = recoil(t, S1_FIRE), pitch = 1.3 * spring(t - S1_FIRE - 0.03, 1.6, 2.6);
  const tg = { x: 300, y: 1330, k: 130, dir: 1, rec, pitch, dist: 0, id: "s1" };
  const [mx, my] = tigerMuzzle(tg), blow = Math.exp(-3 * Math.max(0, t - S1_FIRE)) * (t > S1_FIRE ? 1 : 0);
  return (
    <g>
      <rect width={W} height={H} fill="url(#skyM)" />
      <Cam s={push} x={sk.x} y={sk.y} r={sk.r} oy={1000}>
        <Hedge wx0={-100} wx1={1200} y={960} h={130} seed={21} depth={0.82} trees={0.6} />
        <rect x={-50} y={950} width={W + 100} height={600} fill={mix("#566043", "#9aa09a", 0.5)} />
        <Hedge wx0={-100} wx1={1200} y={1140} h={260} seed={22} depth={0.45} trees={0.4} gaps={[[-100, 760]]} />
        <Tiger {...tg} />
        <Dust x={mx - 60} y={1330} t={t} t0={S1_FIRE} s={1.4} dir={-1} op={0.7} />
        <Muzzle x={mx} y={my} t={t} t0={S1_FIRE} s={1.1} />
        {/* rumpun daun yang ditembus laras (tersibak semburan) */}
        <g transform={`translate(${F(840 + 30 * blow)} ${F(1040 - 10 * blow)}) scale(${F(1 + 0.06 * blow)} ${F(1 - 0.05 * blow)})`}>
          <ellipse cx={0} cy={0} rx={120} ry={150} fill="#34402a" filter="url(#leaf)" /><ellipse cx={-30} cy={-50} rx={70} ry={70} fill="#4a5a35" opacity={0.6} filter="url(#leaf)" />
        </g>
        <Hedge wx0={-100} wx1={1200} y={1560} h={330} seed={23} depth={0} trees={0.1} shake={blow * 1.5} />
        <rect x={-50} y={1540} width={W + 100} height={600} fill="#202116" />
      </Cam>
      <Hook s="ONE TANK." t={t} t0={T("vo_01", "One")} t1={S1B} y={300} />
      <Hook s="15 MINUTES?" t={t} t0={T("vo_01", "Fifteen")} t1={S1B} y={420} col={AMBER} />
    </g>
  );
};
const S1b = (t: number) => {
  const pan = 60 * eio(seg(t, S1B, S1C));
  const units: [string, number, number, number][] = [["c", 120, 1260, 46], ["h", 470, 1160, 34], ["h", 760, 1090, 27], ["c", 980, 1040, 22], ["h", 1150, 1004, 18], ["c", 1300, 978, 15]];
  return (
    <g>
      <rect width={W} height={H} fill="url(#skyS)" />
      <g transform={`translate(${F(-pan)} 0)`}>
        <Hedge wx0={-100} wx1={1400} y={960} h={90} seed={31} depth={0.7} trees={0.7} haze="#6d655a" />
        <path d={`M-100,1320 L1500,960 L1500,1000 L-100,1420 Z`} fill="#4a463e" />
        {units.map(([kd, x, y, k], i) => <g key={i}>
          {kd === "c" ? <Cromwell x={x} y={y} k={k} burnt={1} dir={1} id={"b" + i} /> : <HalfTrack x={x} y={y} k={k} burnt={1} dir={1} />}
          <Fire x={x + 10} y={y - 1.6 * k} t={t} t0={S1B - 1} s={k / 40} seed={i} />
          <Smoke x={x} y={y - 2 * k} t={t} t0={S1B - 6} s={k / 30} wind={22} rise={75} dark={0.9} seed={i + 4} n={12} dt={0.45} life={5.5} />
        </g>)}
      </g>
      <Hedge wx0={-100} wx1={1200} y={1650} h={340} seed={32} depth={0} trees={0.05} haze="#3b3530" />
      <rect x={0} y={1630} width={W} height={300} fill="#1c1a15" />
      <Hook s="A COLUMN, WIPED OUT." t={t} t0={T("vo_01", "A") + 0.2} t1={S1C} y={330} size={84} />
    </g>
  );
};
const S1c = (t: number) => {
  const dr = 50 * eio(seg(t, S1C, S1END));
  return (
    <g>
      <rect width={W} height={H} fill="url(#skyS)" />
      <ellipse cx={560} cy={1120} rx={900} ry={520} fill="url(#fireglow)" />
      <Smoke x={300} y={1150} t={t} t0={S1C - 8} s={2.4} wind={18} rise={60} dark={0.95} seed={8} n={14} dt={0.5} life={7} />
      <Smoke x={820} y={1150} t={t} t0={S1C - 8} s={2.0} wind={14} rise={66} dark={0.95} seed={9} n={14} dt={0.5} life={7} />
      <Fire x={560} y={1180} t={t} t0={S1C - 1} s={1.6} seed={3} />
      <Tiger x={600 - dr} y={1300} k={112} dir={-1} dark={0.9} id="s1c" />
      <rect x={0} y={1290} width={W} height={700} fill="#100f0c" />
      <Hook s="THE LEGEND" t={t} t0={T("vo_01", "legend") - 0.1} t1={T("vo_01", "The", 2)} y={330} />
      <Hook s="THE REAL STORY?" t={t} t0={T("vo_01", "real")} t1={S1END} y={330} col={AMBER} size={92} />
    </g>
  );
};
const Title = (t: number) => (
  <g>
    <rect width={W} height={H} fill="#0b0a08" />
    <Typed x={W / 2} y={820} s="VILLERS-BOCAGE" t={t} t0={S1END + 0.05} size={86} bold anchor="middle" cps={30} c={INK} ls={4} font={SANS} />
    <Typed x={W / 2} y={910} s="13 JUNE 1944 · NORMANDY" t={t} t0={S1END + 0.4} size={34} anchor="middle" cps={45} c={DIM} ls={4} />
    <line x1={F(540 - 300 * eout(seg(t, S1END + 0.2, S1END + 0.9)))} x2={F(540 + 300 * eout(seg(t, S1END + 0.2, S1END + 0.9)))} y1={960} y2={960} stroke={AMBER} strokeWidth={3} />
  </g>
);

// ===================================================== S2–S4 PETA (vo_02 – vo_04)
const ZOOM_A = T("vo_02", "cheered") - 0.6, ZOOM_B = T("vo_02", "road") + 0.2, STOP = T("vo_03", "stopped");
const backOf = (i: number, t: number) => { const a = T("vo_02", "Their") + i * 0.07, b = STOP + 0.4 + i * 0.09; return 1.6 * (1 - eio(seg(t, a, b))); };
const camAt = (t: number): Cam => { if (t < ZOOM_A) return OVER; if (t < ZOOM_B) return camMix(OVER, STRIP, eio(seg(t, ZOOM_A, ZOOM_B))); return STRIP; };
const S2 = (t: number) => {
  const c = camAt(t);
  const routeP = seg(t, T("vo_02", "spearhead"), T("vo_02", "Point") - 0.3);
  return (
    <g>
      <MapBase t={t} c={c} line={eio(seg(t, T("vo_02", "found") - 0.6, T("vo_02", "gap")))} gap={seg(t, T("vo_02", "gap"), T("vo_02", "gap") + 0.3)} />
      <Route c={c} p={routeP} o={1} />
      {t > ZOOM_A + 0.4 && <Column c={c} t={t} back={(i) => backOf(i, t)} o={seg(t, ZOOM_A + 0.4, ZOOM_A + 1)} />}
      {t > T("vo_02", "cheered") && (() => { const r = rng(4); return Array.from({ length: 26 }, (_, i) => { const [x, y] = proj(c, VB[0] + (r() - 0.5) * 0.55, VB[1] + (r() - 0.5) * 0.3); const o = seg(t, T("vo_02", "cheered") + i * 0.03, T("vo_02", "cheered") + 0.3 + i * 0.03) * (1 - seg(t, T("vo_02", "Point"), T("vo_02", "Point") + 1)); return <circle key={i} cx={F(x)} cy={F(y + 2 * Math.sin(t * 9 + i))} r={4} fill={AMBER} opacity={F(o)} />; }); })()}
      {t > T("vo_02", "Point") - 0.1 && (() => { const [x, y] = proj(c, P213[0], P213[1]); const k = eout(seg(t, T("vo_02", "Point") - 0.1, T("vo_02", "Point") + 0.5)); return <g><circle cx={F(x)} cy={F(y)} r={F(70 + 30 * (1 - k))} fill="none" stroke={INK} strokeWidth={3} opacity={F(k)} strokeDasharray="8 7" /><Typed x={x} y={y - 92} s="POINT 213" t={t} t0={T("vo_02", "Point")} size={38} bold c={INK} anchor="middle" /></g>; })()}
      <Typed x={60} y={210} s="13 JUNE 1944" t={t} t0={T("vo_02", "thirteenth")} size={46} bold cps={26} />
      <Typed x={60} y={268} s="D-DAY + 7" t={t} t0={T("vo_02", "One")} size={32} c={DIM} cps={30} />
      <IdCard t={t} t0={T("vo_02", "Desert") - 0.1} t1={T("vo_02", "found") + 2.0} y={330} tag="UK" tagCol="#8fb3c9" lines={["7TH ARMOURED DIVISION", "\"THE DESERT RATS\""]} />
      {t > T("vo_02", "west") && t < ZOOM_A && <circle {...(() => { const [x, y] = proj(c, 0, 0); return { cx: F(x), cy: F(y) }; })()} r={F(34 + 6 * Math.sin(t * 7))} fill="none" stroke={INK} strokeWidth={3} />}
    </g>
  );
};
const S3 = (t: number) => {
  const c = STRIP;
  const dots = seg(t, T("vo_03", "Crews"), T("vo_03", "Crews") + 1.4), mp = eout(seg(t, T("vo_03", "maps") - 0.5, T("vo_03", "maps") + 0.3));
  return (
    <g>
      <MapBase t={t} c={c} />
      <Route c={c} p={1} o={0.45} />
      <Column c={c} t={t} back={(i) => backOf(i, t)} dots={dots} mapOpen={mp} />
      {(() => { const [x, y] = proj(c, P213[0], P213[1]); return <Typed x={x} y={y - 92} s="POINT 213" t={t} t0={START("vo_03") - 1} size={38} bold c={INK} cps={200} anchor="middle" />; })()}
      <IdCard t={t} t0={T("vo_03", "Lieutenant-Colonel") - 0.1} t1={END("vo_03") + 0.2} y={210} tag="UK · COMMANDING" tagCol="#8fb3c9" lines={["LT-COL VISCOUNT CRANLEY", "4TH COUNTY OF LONDON YEOMANRY"]} />
      <Typed x={80} y={470} s={"“OUT ON A LIMB.”"} t={t} t0={T("vo_03", "felt")} size={50} bold font={SERIF} c={INK} cps={24} />
      <Typed x={80} y={540} s={"BRIGADE: “ALL WELL.”"} t={t} t0={T("vo_03", "He", 2)} size={40} font={SERIF} c={AMBER} cps={24} />
      {t > STOP && <Typed x={80} y={1180} s="COLUMN HALTED ON THE ROAD" t={t} t0={STOP} size={30} c={DIM} cps={40} />}
    </g>
  );
};
const MP_A = T("vo_04", "one", 1) - 0.2, MP_B = MP_A + 1.1;   // transisi peta → jalan (multiplane)
const S4map = (t: number) => {
  const c = STRIP, hp = seg(t, START("vo_04"), START("vo_04") + 0.8) * (1 - seg(t, MP_A - 0.6, MP_A));
  const gs = [[-19.78, -10.68], [-19.62, -10.74], [-19.9, -10.8], [-19.5, -10.66]];
  return (
    <g>
      <MapBase t={t} c={c} hedgePulse={hp} />
      <Column c={c} t={t} back={() => 0} dots={1} mapOpen={1} />
      {gs.map(([x, y], i) => { const k = eout(seg(t, T("vo_04", "Tiger") + i * 0.15, T("vo_04", "Tiger") + 0.4 + i * 0.15)); const mv = i === 0 ? eio(seg(t, T("vo_04", "rolled") - 0.3, T("vo_04", "road") + 0.2)) : 0; return <Ger key={i} c={c} x={lerp(x, -19.83, mv)} y={lerp(y, -10.44, mv)} o={k} s={0.6 + 0.4 * k} />; })}
      <IdCard t={t} t0={T("vo_04", "Tiger") - 0.1} t1={MP_A + 0.3} y={210} tag="GER" tagCol="#8a8478" lines={["101ST SS HEAVY PANZER BATTALION", "2ND COMPANY · TIGER I"]} />
      <Typed x={80} y={1180} s={"≈ 09:00"} t={t} t0={T("vo_04", "nine")} size={54} bold c={AMBER} cps={20} />
    </g>
  );
};

// ===================================================== jadwal
export const SHOTS: Shot[] = [
  { a: 0, b: S1B, f: S1a },
  { a: S1B, b: S1C, f: S1b },
  { a: S1C, b: S1END, f: S1c },
  { a: S1END, b: TITLE_END, f: Title, caps: false },
  { a: TITLE_END, b: START("vo_03"), f: S2 },
  { a: START("vo_03"), b: START("vo_04"), f: S3 },
  { a: START("vo_04"), b: MP_B, f: (t) => t < MP_A ? S4map(t) : B.MapToRoad(t, MP_A, MP_B, S4map) },
  ...B.SHOTS_B(MP_B),
];
export const EVENTS_A = () => ({ S1_FIRE, S1B, S1C, S1END, TITLE_END, MP_A, MP_B });
