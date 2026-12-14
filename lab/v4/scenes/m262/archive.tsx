// Me 262 · adegan MODE A (Living Archive / blueprint). Waktu = timestamp kata VO (at("kata")).
import React from "react";
import { W, H, F, P, c01, seg, eio, eout, ein, sm, lerp, smooth, poly, Draw, Typed, Paper, Note, INK, DIM, RED, AMBER, PAPER, MONO, Plane, typedEnd, rng } from "./kit";
import { Me262Side, planform, Jumo, mixC } from "./blueprint";

type At = (w: string, n?: number, d?: number) => number;
export type Scene = (t: number, at: At, L: number) => JSX.Element;
const LX = 70;
const row = (i: number, y0 = 92, dy = 34) => y0 + i * dy;

// ghost blueprint kecil (dipakai di kartu teks)
const Ghost = ({ t, cx, cy, S, o, draw = 1, explode = 0 }: { t: number; cx: number; cy: number; S: number; o: number; draw?: number; explode?: number }) =>
  <g opacity={F(o)}><Me262Side t={t} cx={cx} cy={cy} S={S} st={{ draw, lineO: 1, explode, id: "gh" + Math.round(cx) }} /></g>;

export const B04: Scene = (t, at) => {
  const wr = at("wrong"), items: [string, number][] = [["→ ENGINES", at("engines")], ["→ METAL", at("metal")], ["→ FUEL", at("fuel")], ["→ PILOTS", at("hands")], ["→ FORCED LABOUR · THURINGIA", at("Thuringia")]];
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={110} s="THE USUAL STORY:" t={t} t0={0.4} size={16} c={DIM} />
    <g opacity={F(1 - 0.6 * eout(seg(t, wr + 0.6, wr + 1.4)))}><Typed x={LX} y={148} s={"\"A MIRACLE WEAPON, RUINED BY HITLER.\""} t={t} t0={0.9} size={24} bold /></g>
    <Draw d={`M${LX - 6},${141} C${LX + 160},${134} ${LX + 330},${147} ${LX + 560},${138}`} p={eio(seg(t, wr, wr + 0.7))} w={3} c={RED} />
    {items.map(([s, t0], i) => <Typed key={i} x={LX} y={row(i, 240, 48)} s={s} t={t} t0={t0} size={22} c={i === 4 ? "#e6b8a6" : INK} />)}
    <Ghost t={t} cx={900} cy={420} S={40} o={0.55} draw={seg(t, at("real"), at("real") + 3)} explode={eio(seg(t, at("apart") - 0.3, at("apart") + 1.4))} />
  </g>;
};

export const B04b: Scene = (t, at) => {
  const Q: [string, number][] = [["1  WHAT PUT IT SO FAR AHEAD?", at("What made")], ["2  WHAT WAS WRONG FROM THE FIRST FLIGHT?", at("What was")], ["3  HOW DID THE ALLIES BEAT IT?", at("And how")]];
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={120} s="THREE QUESTIONS" t={t} t0={0.5} size={16} c={DIM} ls={3} />
    {Q.map(([s, t0], i) => <Typed key={i} x={LX + 20} y={row(i, 250, 90)} s={s} t={t} t0={t0} size={28} bold cps={30} />)}
    <Ghost t={t} cx={1010} cy={600} S={22} o={0.35} />
  </g>;
};

export const B05: Scene = (t, at) => {
  const fail = at("Both");
  const X = (s: number) => <g>{[2.7, 5.5].map((x, i) => { const cx = 640 + 5.3 * 64 - x * 64, cy = 390 + 0.83 * 64; return <g key={i}><Draw d={`M${cx - 26},${cy - 22} L${cx + 26},${cy + 22}`} p={s} w={3} c={RED} /><Draw d={`M${cx + 26},${cy - 22} L${cx - 26},${cy + 22}`} p={s} w={3} c={RED} /></g>; })}</g>;
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="1938–39   DESIGN WORK BEGINS AT MESSERSCHMITT" t={t} t0={at("1938")} size={18} />
    <Typed x={LX} y={row(1)} s="          NO JET ENGINE READY YET" t={t} t0={at("years")} size={18} c={DIM} />
    <Typed x={LX} y={row(2)} s="MAR 1942  FIRST FLIGHT · 2 × BMW JET + PISTON ENGINE IN NOSE" t={t} t0={at("March")} size={18} />
    <Typed x={LX} y={row(3)} s="          BOTH JETS FAIL · LANDS ON THE PROPELLER" t={t} t0={fail + 0.6} size={18} c="#e6b8a6" />
    <Me262Side t={t} cx={640} cy={390} S={64} st={{ draw: seg(t, 0.6, at("waiting") + 1), stations: eout(seg(t, 0.4, 1.4)), prop: seg(t, at("piston"), at("piston") + 1.2), id: "b05" }} />
    {X(eio(seg(t, fail, fail + 0.8)))}
    <Note s="SIDE ELEVATION · SCHEMATIC (LATE-WAR SHAPE)" t={t} t0={1.2} />
  </g>;
};

export const B06: Scene = (t, at) => {
  const fl = at("flew"), lift = eio(seg(t, fl - 0.4, fl + 2.6)), bt = at("Between");
  const cy = 420 - 70 * lift;
  const rw = 420 + 1.75 * 64;
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="18 JULY 1942 · LEIPHEIM" t={t} t0={at("eighteenth")} size={22} bold />
    <Typed x={LX} y={row(1, 98)} s="2 × JUNKERS JUMO 004 · NO PROPELLER" t={t} t0={at("Jumo")} size={18} />
    <Typed x={LX} y={row(2, 98)} s="FIRST FLIGHT ON JET POWER ALONE" t={t} t0={at("milestone")} size={18} c={DIM} />
    <Draw d={`M60,${rw} L1220,${rw}`} p={eout(seg(t, 0.4, 1.6))} w={1.2} c={DIM} />
    {Array.from({ length: 14 }, (_, i) => <Draw key={i} d={`M${80 + i * 82},${rw + 6} L${120 + i * 82},${rw + 6}`} p={eout(seg(t, 0.6 + i * 0.04, 1.2 + i * 0.04))} w={2} c={DIM} o={0.5} />)}
    <g transform={`rotate(${F(-3.5 * lift)} 640 ${F(cy)})`}>
      <Me262Side t={t} cx={640} cy={cy} S={64} st={{ draw: 1, prop: 1 - seg(t, at("no propeller"), at("no propeller") + 0.8), glowNac: eout(seg(t, at("Jumo"), at("Jumo") + 1)) * (1 - 0.5 * seg(t, bt, bt + 1)), run: seg(t, at("Jumo"), at("Jumo") + 1), id: "b06" }} />
    </g>
    {t > bt && <g>
      <Draw d={`M200,640 L1080,640`} p={eio(seg(t, bt, bt + 2.2))} w={3} c={AMBER} />
      <Typed x={200} y={620} s="JUL 1942" t={t} t0={bt} size={16} />
      <Typed x={1080} y={620} s="1944 · FIRST JET COMBAT UNITS" t={t} t0={bt + 2.0} size={16} anchor="end" />
      <Typed x={640} y={675} s="> 2 YEARS" t={t} t0={at("two years")} size={22} bold anchor="middle" c={AMBER} />
    </g>}
  </g>;
};

/** tampak atas: badan/sayap/nasel/ekor. Hidung ke atas. */
function Planform({ kind, cx, cy, S, sweep = 1, draw = 1, nacFill = 0, o = 1, col = INK }: { kind: "me262" | "f86" | "mig15"; cx: number; cy: number; S: number; sweep?: number; draw?: number; nacFill?: number; o?: number; col?: string }) {
  const p = planform(kind, sweep), m = (q: P[]) => q.map(([x, y]) => [cx + x * S, cy + (y - 5.3) * S] as P);
  return <g opacity={o}>
    {nacFill > 0 && p.nacR && [p.nacR, p.nacL!].map((n, i) => <path key={i} d={poly(m(n))} fill={AMBER} opacity={0.55 * nacFill} />)}
    <Draw d={smooth(m(p.body))} p={draw} w={1.6} c={col} />
    <Draw d={poly(m(p.wingR))} p={c01(draw * 1.3 - 0.2)} w={1.5} c={col} />
    <Draw d={poly(m(p.wingL))} p={c01(draw * 1.3 - 0.2)} w={1.5} c={col} />
    <Draw d={poly(m(p.tail))} p={c01(draw * 1.4 - 0.4)} w={1.3} c={col} />
    {p.nacR && [p.nacR, p.nacL!].map((n, i) => <Draw key={i} d={poly(m(n))} p={c01(draw * 1.5 - 0.5)} w={1.3} c={col} />)}
  </g>;
}
export { Planform };

export const B07: Scene = (t, at) => {
  const S = 40, cx = 640, cy = 380, hv = at("heavier"), an = at("angled");
  const sweep = eio(seg(t, an, an + 2.6));
  const cg = 5.0 - 0.55 * eio(seg(t, at("pulled"), at("pulled") + 1.4)), cl = 5.0 - 0.55 * sweep;
  const yOf = (m: number) => cy + (m - 5.3) * S;
  const p = planform("me262", sweep), le = p.le.map(([x, y]) => [cx + x * S, yOf(y)] as P);
  const ang = 18.5 * sweep;
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="PLAN VIEW · SCHEMATIC" t={t} t0={0.4} size={14} c={DIM} ls={2} />
    <Typed x={LX} y={row(1)} s="MYTH: SWEEP FOR HIGH-SPEED AERODYNAMICS" t={t} t0={at("sweep")} size={18} c={DIM} />
    <Typed x={LX} y={row(2)} s="ENGINES HEAVIER THAN PLANNED → BALANCE MOVES FORWARD" t={t} t0={hv} size={18} />
    <Typed x={LX} y={row(3)} s="OUTER WING ANGLED BACK ≈ 18.5° → CENTRE OF LIFT FOLLOWS" t={t} t0={an + 0.4} size={18} />
    <Typed x={LX} y={row(4)} s="A FIX FOR WEIGHT, NOT A LEAP IN THEORY" t={t} t0={at("fix")} size={20} bold c={AMBER} />
    <Planform kind="me262" cx={cx} cy={cy + 60} S={S} sweep={sweep} draw={seg(t, 0.5, 3)} nacFill={eout(seg(t, hv, hv + 0.8))} />
    {/* CG ⊕ dan pusat angkat ▲ */}
    {t > hv && <g transform={`translate(0 60)`}>
      <circle cx={cx} cy={F(yOf(cg))} r={11} fill="none" stroke={INK} strokeWidth={2} /><path d={`M${cx - 11},${F(yOf(cg))} H${cx + 11} M${cx},${F(yOf(cg) - 11)} V${F(yOf(cg) + 11)}`} stroke={INK} strokeWidth={2} />
      <path d={`M${cx + 30},${F(yOf(cl) - 9)} l9,16 h-18 Z`} fill={AMBER} />
      <text x={cx + 48} y={F(yOf(cl) + 6)} fill={AMBER} fontFamily={MONO} fontSize={13}>LIFT</text>
      <text x={cx - 30} y={F(yOf(cg) + 5)} fill={INK} fontFamily={MONO} fontSize={13} textAnchor="end">BALANCE</text>
    </g>}
    {sweep > 0.02 && <g transform="translate(0 60)">
      <path d={`M${le[0][0]},${le[0][1]} L${le[1][0]},${le[0][1]}`} stroke={DIM} strokeWidth={1} strokeDasharray="5 4" />
      <path d={`M${le[0][0] + 120},${le[0][1]} A120,120 0 0 1 ${F(le[0][0] + 120 * Math.cos(ang * Math.PI / 180))},${F(le[0][1] + 120 * Math.sin(ang * Math.PI / 180))}`} fill="none" stroke={AMBER} strokeWidth={2} />
      <text x={le[0][0] + 132} y={le[0][1] + 26} fill={AMBER} fontFamily={MONO} fontSize={18}>≈ {ang.toFixed(1)}°</text>
    </g>}
    <Typed x={W - 40} y={H - 52} s="SIDE EFFECT: A SMALL HIGH-SPEED BONUS" t={t} t0={at("accident")} size={13} c={DIM} anchor="end" />
  </g>;
};

export const B08: Scene = (t, at) => {
  const pb = at("pale"), bl = at("blotches"), sm2 = at("smooth"), tr = at("Tricycle"), sl = at("slung");
  const st = { draw: 1, fill: seg(t, pb, pb + 1.6), camo: seg(t, bl, bl + 1.4), det: seg(t, sm2 - 0.3, sm2 + 0.8), lineO: 1 - 0.75 * eout(seg(t, pb + 0.6, bl + 1.6)), gear: seg(t, tr, tr + 1), glowNac: 0.6 * eout(seg(t, sl, sl + 0.8)), id: "b08" };
  const lab = (s: string, t0: number, x1: number, y1: number, x2: number, y2: number) => <g>
    <Draw d={`M${x1},${y1} L${x2},${y2}`} p={seg(t, t0, t0 + 0.4)} w={0.9} c={DIM} />
    <Typed x={x2 + (x2 > x1 ? 6 : -6)} y={y2 + 5} s={s} t={t} t0={t0 + 0.3} size={15} anchor={x2 > x1 ? "start" : "end"} />
  </g>;
  return <g>
    <Paper t={t} />
    <Me262Side t={t} cx={640} cy={360} S={80} st={st} />
    {lab("RLM 76 · LIGHT BLUE UNDERSIDE", pb, 520, 402, 380, 560)}
    {lab("RLM 81 / 82 · BROWN-VIOLET & GREEN, SPRAYED BY HAND", bl, 700, 322, 760, 170)}
    {lab("TRICYCLE UNDERCARRIAGE", tr + 0.6, 1000, 480, 1010, 668)}
    {lab("JUMO 004 B UNDER EACH WING", sl, 620, 440, 860, 620)}
    <Note s="COLOURS APPROXIMATE · VARIED MACHINE TO MACHINE" t={t} t0={bl + 1} />
  </g>;
};

export const B09: Scene = (t, at) => {
  const a = at("Air"), bk = at("back");
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="JUNKERS JUMO 004 B · AXIAL-FLOW TURBOJET · CUTAWAY (SCHEMATIC)" t={t} t0={0.4} size={17} />
    <Jumo t={t} x0={200} cy={390} len={880} R={115} draw={seg(t, 0.5, 3.2)} flow={eout(seg(t, a, a + 1.2))} labels={seg(t, a, bk + 1)} hot={0.25 * Math.sin(Math.PI * seg(t, at("nightmare"), at("nightmare") + 1.5))} />
    <Typed x={LX} y={H - 92} s="THRUST ≈ 8.8 kN EACH" t={t} t0={at("eight point")} size={20} bold />
    <Typed x={LX} y={H - 58} s="TWO ENGINES · ≈ 7 t AIRCRAFT" t={t} t0={at("seven")} size={20} />
    <Typed x={W - 70} y={H - 58} s="ON PAPER: SIMPLE" t={t} t0={at("paper")} size={20} anchor="end" />
    <Typed x={W - 70} y={H - 92} s="IN METAL: ?" t={t} t0={at("metal")} size={20} anchor="end" c={AMBER} />
  </g>;
};

export const B10: Scene = (t, at) => {
  const S = 190, cx = 1080 - 5.3 * S, cy = 330, f4 = at("four"), mn = at("mine");
  const NX = cx + 5.3 * S, gx = (x: number) => NX - x * S, gy = (z: number) => cy - z * S;
  const shell = (x: number, y: number, thick: number, lab: string, t0: number, col: string) => {
    const p = eout(seg(t, t0, t0 + 1));
    const outer = `M${x},${y} h120 q46,0 64,32 q-18,32 -64,32 h-120 Z`, inner = `M${x + thick},${y + thick} h${120 - thick} q${40 - thick},0 ${56 - thick},${32 - thick} q-${16 - thick / 2},${32 - thick} -${56 - thick},${32 - thick} h-${120 - thick} Z`;
    return <g opacity={p}>
      <path d={outer} fill="#5a564c" stroke={INK} strokeWidth={1.5} />
      <path d={inner} fill={col} />
      <text x={x} y={y + 96} fill={INK} fontFamily={MONO} fontSize={15}>{lab}</text>
    </g>;
  };
  return <g>
    <Paper t={t} />
    <Me262Side t={t} cx={cx} cy={cy} S={S} st={{ draw: seg(t, 0.4, 2.4), glowNose: 0.5 * eout(seg(t, f4, f4 + 0.6)), id: "b10" }} />
    {[[0.32, 0.26], [0.36, 0.12], [0.4, -0.04], [0.44, -0.18]].map(([x0, z], i) => <Draw key={i} d={`M${gx(x0)},${gy(z)} L${gx(x0 + 1.9)},${gy(z)}`} p={seg(t, f4 + i * 0.18, f4 + i * 0.18 + 0.6)} w={3} c={AMBER} />)}
    <Typed x={LX} y={row(0)} s="NOSE · 4 × MK 108 · 30 mm CANNON" t={t} t0={f4} size={20} bold />
    {/* tampak depan: 4 laras */}
    {(() => { const ox = 1110, oy = 150, p = eout(seg(t, f4 + 0.6, f4 + 1.4)); return <g opacity={p}>
      <circle cx={ox} cy={oy} r={62} fill="none" stroke={INK} strokeWidth={1.4} />
      {[[-20, -24], [20, -24], [-30, 12], [30, 12]].map(([dx, dy], i) => <circle key={i} cx={ox + dx} cy={oy + dy} r={7} fill="#141310" stroke={AMBER} strokeWidth={1.5} />)}
      <text x={ox} y={oy + 86} textAnchor="middle" fill={DIM} fontFamily={MONO} fontSize={12}>FRONT VIEW</text></g>; })()}
    {shell(110, 470, 12, "CONVENTIONAL SHELL", mn - 1.0, "#c9a36a")}
    {shell(110, 590, 4, "MINE SHELL (MINENGESCHOSS)", mn, "#e9b24a")}
    <Typed x={420} y={520} s="← THICK WALL, LESS EXPLOSIVE" t={t} t0={mn - 0.5} size={14} c={DIM} />
    <Typed x={420} y={640} s="← THIN DRAWN WALL, FAR MORE EXPLOSIVE" t={t} t0={mn + 0.6} size={14} />
    <Typed x={W - 50} y={H - 70} s="GERMAN ESTIMATE: A HANDFUL OF 30 mm HITS" t={t} t0={at("handful")} size={16} anchor="end" />
    <Typed x={W - 50} y={H - 44} s="≈ MANY TIMES MORE HITS FROM SMALLER GUNS" t={t} t0={at("handful") + 1.3} size={16} anchor="end" />
  </g>;
};

export const B11: Scene = (t, at) => {
  const sl = at("slowly"), pc = at("picture"), hb = at("heartbeat"), rm = at("rams");
  const gx0 = 130, gy0 = 210;
  const traj = Array.from({ length: 40 }, (_, i) => { const x = i / 39; return [gx0 + x * 980, gy0 + 150 * x * x] as P; });
  // jarak menyusut: jet (kiri) mendekati pembom (kanan)
  const k = 9, by = 520;
  const close = eio(seg(t, pc + 1, hb + 0.6));
  const jx = lerp(260, 900 - 22.66 * 0 - 30, close) - 0, jy = by + 16;
  const pull = eout(seg(t, rm - 0.2, rm + 1.4));
  const sand = 1 - seg(t, hb - 0.2, hb + 2.2);
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="MK 108 · LOW MUZZLE VELOCITY (≈ 500–540 m/s)" t={t} t0={sl} size={18} />
    <Draw d={`M${gx0},${gy0} L${gx0 + 1000},${gy0}`} p={eout(seg(t, sl, sl + 1))} w={1} c={DIM} />
    <text x={gx0 + 1000} y={gy0 - 8} textAnchor="end" fill={DIM} opacity={F(seg(t, sl + 0.6, sl + 1))} fontFamily={MONO} fontSize={12}>LINE OF SIGHT</text>
    <Draw d={poly(traj, false)} p={eio(seg(t, sl + 0.6, sl + 2.4))} w={2.4} c={AMBER} />
    <text x={gx0 + 980} y={gy0 + 170} textAnchor="end" fill={AMBER} opacity={F(seg(t, sl + 2, sl + 2.6))} fontFamily={MONO} fontSize={12}>SHELL PATH DROPS FAST</text>
    <Typed x={LX} y={row(1)} s="TO HIT ANYTHING: GET CLOSE" t={t} t0={at("close")} size={18} c={AMBER} />
    <line x1={60} y1={400} x2={W - 60} y2={400} stroke={DIM} strokeWidth={0.6} opacity={F(0.5 * seg(t, pc, pc + 0.6))} />
    {t > pc && <g opacity={F(eout(seg(t, pc, pc + 0.8)))}>
      <Plane g="b17" x={1150} y={by} k={k} col={INK} rim={0} op={0.9} />
      <g transform={`rotate(${F(-14 * pull)} ${F(jx)} ${jy})`}><Plane g="me262" x={jx} y={jy - 60 * pull} k={k} col={INK} rim={0} op={0.95} /></g>
      <Draw d={`M${F(jx + 12)},${by + 60} L${1150 - 22.66 * k - 8},${by + 60}`} p={1} w={1.2} c={DIM} />
      <text x={F((jx + 1150 - 22.66 * k) / 2)} y={by + 84} textAnchor="middle" fill={DIM} fontFamily={MONO} fontSize={13}>CLOSING · HUNDREDS OF km/h FASTER</text>
      {/* jam pasir */}
      <g transform="translate(150 470)">
        <path d="M-26,-40 H26 L4,0 L26,40 H-26 L-4,0 Z" fill="none" stroke={INK} strokeWidth={1.6} />
        <path d={`M${F(-22 * sand)},${F(-36 + 34 * (1 - sand))} H${F(22 * sand)} L2,-2 H-2 Z`} fill={AMBER} opacity={0.85} />
        <path d={`M-22,36 H22 L${F(22 - 20 * (1 - sand))},${F(36 - 30 * (1 - sand))} H${F(-22 + 20 * (1 - sand))} Z`} fill={AMBER} opacity={0.85} />
      </g>
    </g>}
    <Typed x={240} y={640} s="TIME TO AIM, FIRE, BREAK AWAY: A HEARTBEAT" t={t} t0={hb} size={18} />
    <Typed x={W - 60} y={H - 40} s="ITS SPEED MADE ITS GUNS HARDER TO USE" t={t} t0={at("greatest")} size={18} bold anchor="end" c={AMBER} />
  </g>;
};

export const B14: Scene = (t, at) => {
  const z = eio(seg(t, 0.4, 3.0));            // zoom kunci: dari mesin utuh ke turbin
  const len = lerp(880, 2700, z), R = lerp(115, 350, z), x0 = lerp(200, 640 - 0.735 * 2700, z), cy = lerp(390, 380, z);
  const hot = eout(seg(t, at("burning"), at("burning") + 2));
  return <g>
    <Paper t={t} />
    <Jumo t={t} x0={x0} cy={cy} len={len} R={R} draw={1} flow={0.8} hot={hot} />
    <rect x={40} y={50} width={720} height={194} fill={PAPER} opacity={0.82} />
    <Typed x={LX} y={row(0)} s="THE HOTTEST PLACE: THE TURBINE" t={t} t0={at("hottest")} size={20} bold />
    <Typed x={LX} y={row(1)} s="BLADES SPIN IN A STREAM OF BURNING GAS" t={t} t0={at("spin")} size={17} />
    <Typed x={LX} y={row(2)} s="NEEDED: NICKEL · CHROMIUM" t={t} t0={at("nickel")} size={17} c={AMBER} />
    <Typed x={LX} y={row(3)} s="GERMANY: ALMOST NO NICKEL OF ITS OWN" t={t} t0={at("Germany")} size={17} c="#e6b8a6" />
    <Typed x={LX} y={row(4)} s="SUBSTITUTE: HOLLOW FOLDED SHEET, AIR-COOLED · LEAN STEEL ALLOYS" t={t} t0={at("hollow")} size={15} />
  </g>;
};

export const B15: Scene = (t, at) => {
  const wo = at("wore"), tn = at("ten"), cm = at("comparison");
  const bar = (y: number, w: number, s: string, t0: number, col: string, open = false) => <g>
    <rect x={300} y={y} width={F(w * eio(seg(t, t0, t0 + 1.4)))} height={26} fill={col} opacity={0.85} />
    {open && <path d={`M${300 + w},${y - 4} l22,17 l-22,17 Z`} fill={col} opacity={F(seg(t, t0 + 1.2, t0 + 1.5))} />}
    <Typed x={290} y={y + 19} s={s} t={t} t0={t0} size={16} anchor="end" />
  </g>;
  return <g>
    <Paper t={t} />
    <Jumo t={t} x0={330} cy={300} len={620} R={80} draw={1} flow={0.7} hot={0.25 + 0.55 * seg(t, wo, wo + 3)} creep={eio(seg(t, wo, tn + 3))} />
    <Typed x={640} y={130} s="10–25 HOURS" t={t} t0={tn} size={60} bold anchor="middle" cps={14} />
    <Typed x={640} y={168} s="EXPECTED LIFE OF A JUMO 004 B BEFORE OVERHAUL OR SCRAP" t={t} t0={tn + 0.9} size={14} c={DIM} anchor="middle" />
    <Typed x={LX} y={H - 40} s="TURBINE BLADES STRETCH & BEND UNDER HEAT (CREEP) · SCHEMATIC" t={t} t0={wo + 1} size={12} c={DIM} />
    {t > cm - 0.3 && <g>
      {bar(500, 25 * 6, "JUMO 004 B", cm, AMBER)}
      {bar(552, 100 * 6, "PISTON ENGINE", cm + 0.8, DIM, true)}
      <Typed x={300 + 25 * 6 + 14} y={519} s="10–25 h" t={t} t0={cm + 1.3} size={16} />
      <Typed x={300 + 600 + 34} y={571} s="100+ h" t={t} t0={cm + 2.1} size={16} />
    </g>}
  </g>;
};

export const B16: Scene = (t, at) => {
  const sl = at("slams"), fast = at("fast"), ovh = at("overheated"), go = at("go out"), fire = at("catch"), gen = at("gently");
  // tuas: posisi 0..1. Dorong cepat (fast) → kurva suhu melonjak melewati batas
  const lev = Math.max(eout(seg(t, sl, sl + 0.4)) * 0.9 * (1 - seg(t, sl + 1, sl + 1.6)), seg(t, fast - 0.3, fast + 0.1) * (1 - seg(t, gen - 1, gen - 0.4)), eio(seg(t, gen, gen + 3.2)));
  const gx = 600, gy = 430, gw = 580, gh = 250;
  const tempAt = (k: number) => {   // k = 0..1 waktu grafik
    const spike = k > 0.25 && k < 0.7 ? Math.exp(-Math.pow((k - 0.42) / 0.1, 2)) : 0;
    return 0.25 + 0.95 * spike;
  };
  const gk = seg(t, fast - 0.6, fire + 1.0);
  const NP = Math.max(2, Math.round(60 * gk)); const pts = Array.from({ length: NP }, (_, i) => { const k = (i / (NP - 1)) * gk; return [gx + k * gw, gy - tempAt(k) * gh * 0.8] as P; });
  const gentlePts = Array.from({ length: 40 }, (_, i) => { const k = i / 39; return [gx + k * gw, gy - (0.25 + 0.35 * sm(k)) * gh * 0.8] as P; });
  const flame = eout(seg(t, fast, fast + 0.4)) * (1 - seg(t, go, go + 0.5));
  const ang = -60 + 100 * lev;
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="THROTTLE · JUMO 004 B" t={t} t0={0.4} size={18} bold />
    <Typed x={LX} y={row(1)} s="PISTON ENGINE: SLAM THE THROTTLE, ENGINE ANSWERS" t={t} t0={sl} size={15} c={DIM} />
    <Typed x={LX} y={row(2)} s="JET: TOO FAST → TOO MUCH FUEL, NOT ENOUGH AIR" t={t} t0={fast + 0.4} size={15} c={AMBER} />
    {/* kuadran tuas */}
    <g transform="translate(300 470)">
      <path d="M-150,0 A150,150 0 0 1 150,0" fill="none" stroke={DIM} strokeWidth={1.2} strokeDasharray="4 6" transform="rotate(-90) rotate(30)" />
      <path d={`M0,0 L${F(150 * Math.cos((ang - 90) * Math.PI / 180))},${F(150 * Math.sin((ang - 90) * Math.PI / 180))}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={F(150 * Math.cos((ang - 90) * Math.PI / 180))} cy={F(150 * Math.sin((ang - 90) * Math.PI / 180))} r={14} fill={lev > 0.85 && t < gen ? RED : INK} />
      <circle cx={0} cy={0} r={8} fill={DIM} />
      <text x={-120} y={40} fill={DIM} fontFamily={MONO} fontSize={12}>IDLE</text><text x={110} y={40} fill={DIM} fontFamily={MONO} fontSize={12}>FULL</text>
    </g>
    {/* grafik suhu */}
    <g opacity={F(seg(t, fast - 1, fast - 0.4))}>
      <path d={`M${gx},${gy - gh} V${gy} H${gx + gw}`} fill="none" stroke={DIM} strokeWidth={1.2} />
      <text x={gx} y={gy - gh - 10} fill={DIM} fontFamily={MONO} fontSize={12}>TURBINE TEMPERATURE (SCHEMATIC)</text>
      <line x1={gx} y1={gy - gh * 0.72} x2={gx + gw} y2={gy - gh * 0.72} stroke={RED} strokeWidth={1.2} strokeDasharray="8 5" />
      <text x={gx + gw} y={gy - gh * 0.72 - 6} textAnchor="end" fill={RED} fontFamily={MONO} fontSize={12}>LIMIT</text>
      {t < gen && pts.length > 1 && <path d={poly(pts, false)} fill="none" stroke={AMBER} strokeWidth={2.6} />}
      {t >= gen - 0.2 && <Draw d={poly(gentlePts, false)} p={eio(seg(t, gen, gen + 3.2))} w={2.6} c={BLUEPATH} />}
    </g>
    <Jumo t={t} x0={640} cy={590} len={460} R={52} flow={0.8 * (1 - seg(t, go, go + 0.4)) + 0.8 * seg(t, gen, gen + 1)} hot={eout(seg(t, ovh, ovh + 0.6)) * (1 - seg(t, gen - 0.5, gen))} flame={flame + 0.9 * eout(seg(t, fire, fire + 0.4)) * (1 - seg(t, gen - 0.6, gen))} flameout={seg(t, go, go + 0.4) * (1 - seg(t, gen - 0.2, gen + 0.6))} />
    <Typed x={1180} y={row(3, 92)} s="OVERHEAT · FLAME-OUT · FIRE" t={t} t0={ovh} size={15} c="#e6b8a6" anchor="end" />
    <Typed x={1180} y={row(4, 92)} s="RULE: MOVE IT GENTLY, SLOWLY" t={t} t0={gen + 0.6} size={15} anchor="end" c={BLUEPATH} />
  </g>;
};
const BLUEPATH = "#9ccbe6";

export const B20: Scene = (t, at) => {
  const R: [string, number, string, number][] = [
    ["TIME", at("time"), "NONE TO SPARE", at("none")],
    ["FUEL", at("fuel"), "SO SCARCE PRACTICE WAS RATIONED", at("rationed")],
    ["EXPERIENCE", at("careful"), "VETERANS DYING FOR YEARS", at("veteran")],
    ["TRAINING HOURS", at("Training"), "CUT", at("cut")],
  ];
  const vf = at("very few");
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={110} s="A JET PILOT NEEDED" t={t} t0={0.5} size={18} bold />
    <Typed x={600} y={110} s="GERMANY, LATE 1944" t={t} t0={at("late")} size={18} bold />
    <Draw d={`M${LX},124 L1210,124`} p={eout(seg(t, 0.6, 1.6))} w={1} c={DIM} />
    {R.map(([a, ta, b, tb], i) => <g key={i}>
      <Typed x={LX} y={row(i, 180, 60)} s={a} t={t} t0={ta} size={20} />
      <Typed x={600} y={row(i, 180, 60)} s={b} t={t} t0={tb} size={20} c={i === 3 ? AMBER : "#e6b8a6"} />
    </g>)}
    {/* batang jam latih menyusut (tanpa angka) */}
    <rect x={820} y={row(3, 180, 60) - 20} width={F(340 * (1 - 0.72 * eio(seg(t, at("cut"), at("cut") + 2))) * seg(t, at("Training"), at("Training") + 0.6))} height={24} fill={AMBER} opacity={0.8} />
    <Typed x={640} y={H - 70} s="MANY NEW JET PILOTS: VERY FEW HOURS ON ANY AIRCRAFT" t={t} t0={vf} size={20} bold anchor="middle" />
  </g>;
};

export const B23: Scene = (t, at) => {
  const C: [string, number][] = [["ENGINE FAILURE · TAKE-OFF", at("take-off")], ["ENGINE FAILURE · APPROACH", at("approach")], ["LOST · NO ENEMY IN SIGHT", at("without")],
    ["8 NOV 1944 · NOWOTNY KILLED NEAR HESEPE", at("eighth")], ["CAUSE: STILL DISPUTED", at("Whether")], ["UNIT WITHDRAWN → JAGDGESCHWADER 7", at("Within days")]];
  return <g>
    <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#14130f" />
    <Typed x={LX} y={70} s="KOMMANDO NOWOTNY · LOSSES, AUTUMN 1944" t={t} t0={0.4} size={15} c={DIM} ls={2} />
    {C.map(([s, t0], i) => {
      const p = eout(seg(t, t0 - 0.15, t0 + 0.5)), col = i % 2, rw = Math.floor(i / 2);
      const x = 90 + col * 560, y = 130 + rw * 170 + (1 - p) * 60, rot = ((i * 37) % 7) - 3;
      return p > 0 && <g key={i} transform={`rotate(${rot} ${x + 250} ${y + 60})`} opacity={F(p)}>
        <rect x={x} y={y} width={500} height={120} fill="#d9d1bd" />
        <line x1={x} y1={y + 34} x2={x + 500} y2={y + 34} stroke="#b04a3a" strokeWidth={1.2} />
        {[0, 1, 2].map((k) => <line key={k} x1={x} y1={y + 62 + k * 22} x2={x + 500} y2={y + 62 + k * 22} stroke="#8fa3b8" strokeWidth={0.7} opacity={0.6} />)}
        <Typed x={x + 18} y={y + 24} s={`CARD ${i + 1}`} t={t} t0={t0} size={12} c="#5a5446" cps={60} />
        <Typed x={x + 18} y={y + 76} s={s} t={t} t0={t0 + 0.2} size={18} c="#1a1814" bold={i === 3} />
      </g>;
    })}
  </g>;
};

export const B31: Scene = (t, at) => {
  const bz = at("Blitzbomber"), sp = at("small");
  const sh = eio(seg(t, sp, sp + 1.2));
  const rows: [string, number][] = [["ENGINES THAT LASTED A FEW DOZEN HOURS AT BEST", at("engines")], ["METAL GERMANY DID NOT HAVE", at("metal")], ["PILOTS IT COULD NOT TRAIN", at("pilots")], ["FUEL FROM SUPPLY LINES CUT EVERY DAY", at("fuelled")]];
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={110} s="WHY DID THE Me 262 FAIL TO SAVE GERMANY?" t={t} t0={0.4} size={22} bold />
    <text x={F(lerp(640, LX, sh))} y={F(lerp(330, 200, sh))} textAnchor={sh > 0.5 ? "start" : "middle"} fill={sh > 0.5 ? DIM : INK} opacity={F(seg(t, bz, bz + 0.3))} fontFamily={MONO} fontSize={F(lerp(34, 20, sh))} fontWeight={700}>{"1  HITLER'S BLITZBOMBER ORDER" + (sh > 0.95 ? "  (A SMALL PART)" : "")}</text>
    {rows.map(([s, t0], i) => <Typed key={i} x={LX} y={row(i + 1, 200, 64)} s={`${i + 2}  ${s}`} t={t} t0={t0} size={20} />)}
  </g>;
};

export const B32b: Scene = (t, at) => {
  const ev = at("everything");
  const rows: [string, number][] = [["REPLACEMENT ENGINES · CONSTANTLY", at("replacement")], ["TRAINED JET PILOTS · THOUSANDS", at("thousands")], ["FUEL AT AIRFIELDS THE ALLIES COULD SEE AND BOMB", at("fuel")]];
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={130} s="WHAT IF?" t={t} t0={at("What if")} size={48} bold cps={12} />
    <Typed x={LX} y={180} s="1,000 Me 262s · SPRING 1944 (HYPOTHETICAL)" t={t} t0={at("thousand")} size={20} />
    <Typed x={LX} y={260} s="THEY WOULD STILL NEED:" t={t} t0={at("still")} size={16} c={DIM} ls={2} />
    {rows.map(([s, t0], i) => <Typed key={i} x={LX + 30} y={row(i, 310, 52)} s={"→ " + s} t={t} t0={t0} size={21} />)}
    <Draw d={`M900,285 Q930,285 930,330 L930,400 Q930,420 950,420 Q930,420 930,440 L930,410 L930,470 Q930,515 900,515`} p={eio(seg(t, ev, ev + 0.8))} w={1.6} c={AMBER} />
    <Typed x={965} y={426} s="EVERYTHING BEHIND" t={t} t0={ev + 0.5} size={15} c={AMBER} />
    <Typed x={965} y={448} s="THE AIRFRAME" t={t} t0={ev + 1.0} size={15} c={AMBER} />
    <Typed x={640} y={H - 60} s="THE BOTTLENECK WAS NEVER THE AIRFRAME" t={t} t0={at("bottleneck")} size={24} bold anchor="middle" />
    <Ghost t={t} cx={1040} cy={170} S={18} o={0.4 * (1 - seg(t, ev, ev + 2))} />
  </g>;
};

export const B33: Scene = (t, at) => {
  const f86 = at("F-86"), mig = at("MiG-15");
  const S = 24, cy = 400;
  const swept = (cx: number, kind: "me262" | "f86" | "mig15", deg: number, t0: number) => {
    const p = planform(kind, 1), le = p.le.map(([x, y]) => [cx + x * S, cy + (y - 5.3) * S] as P), a = deg * Math.PI / 180, pp = seg(t, t0 + 1.2, t0 + 1.8);
    return <g opacity={F(pp)}><path d={`M${le[0][0]},${le[0][1]} L${le[0][0] + 110},${le[0][1]}`} stroke={DIM} strokeDasharray="4 4" /><path d={`M${le[0][0] + 90},${le[0][1]} A90,90 0 0 1 ${F(le[0][0] + 90 * Math.cos(a))},${F(le[0][1] + 90 * Math.sin(a))}`} fill="none" stroke={AMBER} strokeWidth={2} /></g>;
  };
  return <g>
    <Paper t={t} />
    <Typed x={LX} y={row(0)} s="1945: GERMAN RESEARCH CARRIED OFF · REPORTS · WIND-TUNNEL DATA · ENGINES" t={t} t0={at("reports")} size={16} />
    <Planform kind="me262" cx={270} cy={cy} S={S} draw={seg(t, 0.5, 2.5)} />
    <Typed x={270} y={600} s="Me 262 · 1944" t={t} t0={1.2} size={18} anchor="middle" bold />
    <Typed x={270} y={626} s="OUTER WING ≈ 18.5°" t={t} t0={1.8} size={14} anchor="middle" c={DIM} />
    <Planform kind="f86" cx={640} cy={cy} S={S} draw={seg(t, f86 - 0.6, f86 + 1.6)} />
    {swept(640, "f86", 35, f86 - 0.6)}
    <Typed x={640} y={600} s="F-86 SABRE · FIRST FLIGHT 1947" t={t} t0={f86} size={18} anchor="middle" bold />
    <Typed x={640} y={626} s="WING SWEEP 35°" t={t} t0={f86 + 1.2} size={14} anchor="middle" c={DIM} />
    <Planform kind="mig15" cx={1010} cy={cy} S={S} draw={seg(t, mig - 0.4, mig + 1.8)} />
    {swept(1010, "mig15", 35, mig - 0.4)}
    <Typed x={1010} y={600} s="MiG-15 · FIRST FLIGHT 1947" t={t} t0={mig} size={18} anchor="middle" bold />
    <Typed x={1010} y={626} s="ENGINE: COPY OF ROLLS-ROYCE NENE" t={t} t0={at("Nene") - 0.4} size={14} anchor="middle" c={DIM} />
    <Note s="PLAN VIEWS · SCHEMATIC · SAME SCALE" t={t} t0={2} />
  </g>;
};

export const B34: Scene = (t, at) => {
  const ko = at("Korea"), id = at("idea"), mc = at("machine");
  const unfill = eio(seg(t, ko - 0.4, id));
  return <g>
    <Paper t={t} />
    <Me262Side t={t} cx={640} cy={380} S={80} st={{ draw: 1, fill: 1 - unfill, camo: 1 - unfill, det: 1 - eout(seg(t, ko - 0.6, ko + 0.6)), lineO: (0.25 + 0.75 * eout(seg(t, ko, id))) * (1 - eio(seg(t, mc, mc + 2.4))), glowNac: 0.7 * Math.sin(Math.PI * seg(t, at("warning"), at("warning") + 2.4)), id: "b34" }} />
    <Typed x={LX} y={row(0)} s="NOT THE BLUEPRINT FOR LATER JETS" t={t} t0={at("blueprint")} size={18} c={DIM} />
    <Typed x={LX} y={row(1)} s="THE FIRST PROOF A JET FIGHTER COULD WORK IN COMBAT" t={t} t0={at("first proof")} size={18} />
    <Typed x={LX} y={row(2)} s="AND A WARNING: THE ENGINE WAS NOT READY" t={t} t0={at("warning")} size={18} c={AMBER} />
    <Typed x={LX} y={H - 84} s="EARLY 1950s · SABRE vs MiG OVER KOREA" t={t} t0={at("early")} size={18} />
    <Typed x={LX} y={H - 52} s="ENGINE LIFE: HUNDREDS OF HOURS" t={t} t0={at("hundreds")} size={18} />
  </g>;
};

export const B35: Scene = (t, at) => {
  const ls = at("already lost");
  const fade = 1 - eio(seg(t, ls + 0.6, ls + 2.6));
  const R: [string, number, string?][] = [["THE DESIGN", at("brilliance")], ["THE ENGINES", at("engines")], ["THE PILOTS", at("pilots")], ["THE PEOPLE FORCED TO BUILD IT", at("people"), "#e6b8a6"]];
  return <g>
    <Paper t={t} />
    <g opacity={F(fade)}>
      <Typed x={LX} y={130} s="REMEMBER ALL OF IT" t={t} t0={at("all of it")} size={18} c={DIM} ls={3} />
      {R.map(([s, t0, c], i) => <Typed key={i} x={LX} y={row(i, 200, 56)} s={s} t={t} t0={t0} size={26} bold c={c ?? INK} />)}
      <Typed x={LX} y={470} s="REIMAHG, KAHLA · ≈ 12,000–14,000 PEOPLE BROUGHT THERE" t={t} t0={at("dark")} size={18} />
      <Typed x={LX} y={502} s="≈ 1,000 DEAD CAN BE NAMED · THE TRUE NUMBER IS HIGHER" t={t} t0={at("hill")} size={18} />
    </g>
  </g>;
};

// ---------- sisipan B13 (v6): memecah peta 48 dtk. Me 262 dengan dua bom di bawah badan depan (konsep 'Blitzbomber').
export const BlitzIns = ({ t, u, d }: { t: number; u: number; d: number }) => {
  const S = 74, cx = 640, cy = 360, NX = cx + 5.3 * S, X = (a: number) => NX - a * S, Y = (z: number) => cy - z * S;
  // dua bom di bawah badan depan, tertutup nasel dekat → digambar sebagai garis tersembunyi (putus-putus) gaya gambar teknik
  const bomb = (a: number, z: number, p: number) => { const L = 1.64 * S, r = 0.19 * S, x = X(a), y = Y(z);
    const d = `M${F(x + L / 2)},${F(y)} q0,${F(-r)} ${F(-r * 1.6)},${F(-r)} h${F(-(L - r * 3.2))} q${F(-r * 1.2)},0 ${F(-r * 1.6)},${F(r * 0.55)} v${F(r * 0.9)} q${F(r * 0.4)},${F(r * 0.55)} ${F(r * 1.6)},${F(r * 0.55)} h${F(L - r * 3.2)} q${F(r * 1.6)},0 ${F(r * 1.6)},${F(-r)} Z`;
    return <g opacity={F(p)}><path d={d} fill="none" stroke={AMBER} strokeWidth={2} strokeDasharray="7 5" />
      <path d={`M${F(x - L / 2 + r * 0.2)},${F(y - r * 1.2)} l${F(-r * 0.8)},${F(-r * 0.25)} v${F(r * 2.9)} l${F(r * 0.8)},${F(-r * 0.25)}`} fill="none" stroke={AMBER} strokeWidth={1.6} strokeDasharray="5 4" /></g>; };
  const p = eout(seg(u, 0.5, 1.2));
  return <g>
    <Paper t={t} />
    <Me262Side t={t} cx={cx} cy={cy} S={S} st={{ draw: 1, fill: 1, camo: 1, det: 1, id: "b13i" }} />
    {bomb(3.0, -0.88, p)}
    <Draw d={`M${F(X(3.0))},${F(Y(-1.1))} L${F(X(3.0) - 40)},${F(Y(-2.3))} H${F(X(3.0) - 300)}`} p={seg(u, 1.0, 1.8)} w={1} c={AMBER} />
    <Typed x={F(X(3.0) - 300)} y={F(Y(-2.3) + 22)} s="2 BOMBS UNDER THE FUSELAGE (HIDDEN LINE)" t={t} t0={t - u + 1.6} size={14} c={AMBER} />
    <Typed x={LX} y={92} s="'BLITZBOMBER'" t={t} t0={t - u + 0.2} size={24} bold />
    <Typed x={LX} y={126} s="A FIGHTER ASKED TO CARRY BOMBS" t={t} t0={t - u + 0.9} size={16} c={DIM} />
    <Note s="SIDE ELEVATION · SCHEMATIC" t={t} t0={t - u + 0.4} />
  </g>;
};
