// Villers-Bocage short · shot mode B (jalan, POV, interior, kota) + verdict & penutup.
import React from "react";
import { W, H, F, c01, seg, eio, ein, eout, sm, lerp, nz, rng, T, TE, START, END, TOTAL, spring, shake, recoil, flashOn, INK, DIM, RED, AMBER, MONO, SANS, SERIF, Typed, IdCard, Tag, Hook, Sub } from "./kit";
import { HalfTrack, SixPdr, Figure, Hedge, Facades, Smoke, Fire, Muzzle, Impact, Dust, mix } from "./units";
import { Tiger, tigerMuzzle, TIGER_L, Cromwell, Firefly, Carrier, ffMuzzle } from "./labunits";
import { MapBase, Column, Ger, STRIP, proj, P213, VB, RN175, along, plen, COLUMN, ROUTE, RLEN } from "./maps";

type Shot = { a: number; b: number; f: (t: number) => JSX.Element; caps?: boolean; black?: (t: number) => number };
const CamG: React.FC<{ x?: number; y?: number; s?: number; r?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, ox = W / 2, oy = H / 2, children }) =>
  <g transform={`translate(${F(ox + x)} ${F(oy + y)}) rotate(${F(r * 57.3)}) scale(${F(s)}) translate(${F(-ox)} ${F(-oy)})`}>{children}</g>;
/** integrasi kecepatan (m) dari ta ke t, langkah 1/30 */
const integ = (v: (t: number) => number, ta: number, t: number) => { let d = 0; for (let x = ta; x < t; x += 1 / 30) d += v(x) / 30; return d; };

// ----------------------------------------------------- lanskap samping (multiplane). off = posisi kamera (m), k = px/m di bidang jalan
const LandBack: React.FC<{ off: number; k: number; yR: number; sky?: string; haze?: string; gaps?: [number, number][]; drop?: number[]; poles?: boolean; midH?: number }> = ({ off, k, yR, sky = "skyM", haze = "#9aa09a", gaps = [], drop = [0, 0, 0], poles = true, midH = 230 }) => {
  const px = (par: number) => off * k * par;
  return (
    <g>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      <g transform={`translate(${F(-px(0.25))} ${F(-drop[0])})`}><Hedge wx0={px(0.25) - 100} wx1={px(0.25) + W + 100} y={yR - 330} h={110} seed={41} depth={0.86} trees={0.7} haze={haze} /></g>
      <rect x={-20} y={F(yR - 335 - drop[0])} width={W + 40} height={H} fill={mix("#5e6847", haze, 0.55)} />
      <g transform={`translate(${F(-px(0.6))} ${F(-drop[1])})`}><Hedge wx0={px(0.6) - 100} wx1={px(0.6) + W + 100} y={yR - 50} h={midH} seed={42} depth={0.42} trees={0.45} haze={haze} gaps={gaps.map(([a, b]) => [a * k * 0.6, b * k * 0.6])} /></g>
      <g transform={`translate(0 ${F(-drop[2])})`}>
        <rect x={-20} y={yR - 52} width={W + 40} height={110} fill="url(#road)" />
        <rect x={-20} y={yR - 52} width={W + 40} height={5} fill="#2e2b25" opacity={0.5} />
        {poles && <g transform={`translate(${F(-px(1) % (34 * k))} 0)`}>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={i * 34 * k + 200} y={yR - 9.5 * k - 50} width={0.22 * k} height={9.5 * k} fill="#2b261e" /><rect x={i * 34 * k + 200 - 0.6 * k} y={yR - 9.2 * k - 50} width={1.4 * k} height={0.12 * k} fill="#2b261e" /></g>)}</g>}
      </g>
    </g>
  );
};
const LandFront: React.FC<{ off: number; k: number; yR: number; haze?: string; drop?: number; nearH?: number; shakeH?: number }> = ({ off, k, yR, drop = 0, nearH = 300, shakeH = 0 }) => (
  <g transform={`translate(0 ${F(drop)})`}>
    <rect x={-20} y={yR + 56} width={W + 40} height={H} fill="#3a3a28" />
    <g transform={`translate(${F(-off * k * 1.5)} 0)`}><Hedge wx0={off * k * 1.5 - 100} wx1={off * k * 1.5 + W + 100} y={yR + 120 + nearH} h={nearH} seed={44} depth={0} trees={0.05} shake={shakeH} /></g>
    <rect x={-20} y={yR + 110 + nearH} width={W + 40} height={H} fill="#22231a" />
  </g>
);

// ===================================================== S4b peta → jalan, Tiger keluar dari celah bocage
const R1 = START("R1_oconnor");
export function MapToRoad(t: number, a: number, b: number, mapFn: (t: number) => JSX.Element) {
  const k = eio(seg(t, a, b));
  return (
    <g>
      <g transform={`translate(540 930) scale(${F(1 + 0.6 * k)}) translate(-540 -930)`} opacity={F(1 - seg(t, a, a + (b - a) * 0.7))}>{mapFn(Math.min(t, a + 0.01))}</g>
      <g opacity={F(seg(t, a + 0.15, a + 0.5))}>{RoadEmerge(t, (1 - k))}</g>
    </g>
  );
}
const EM_A = T("vo_04", "rolled") + 0.6, EM_B = R1 - 0.4;
const tigerEmerge = (t: number) => {
  // berjalan di balik pagar → naik tanggul di celah → turun ke jalan (pegas suspensi), lalu melaju
  const u = seg(t, EM_A - 1.2, EM_B), x = lerp(-6.5, 2.2, eio(u)), climb = seg(t, EM_A + 0.2, EM_A + 1.1);
  const onRoad = eio(climb), lift = 0.5 * Math.sin(Math.PI * climb), pitch = 9 * Math.sin(Math.PI * c01(climb * 1.15)) - 6 * Math.sin(Math.PI * c01((climb - 0.55) / 0.45)) + 1.4 * spring(t - EM_A - 1.1, 1.5, 2.8);
  return { x, onRoad, lift, pitch, dist: x + 6.5 };
};
export const RoadEmerge = (t: number, drop = 0) => {
  const k = 78, yR = 1200, d = drop * 900, s = tigerEmerge(t);
  const sk = shake(t, [[EM_A + 1.05, 6]]);
  const yT = lerp(yR - 70, yR, s.onRoad), kT = lerp(k * 0.86, k, s.onRoad);
  return (
    <g>
      <CamG x={sk.x} y={sk.y}>
        <LandBack off={0} k={k} yR={yR} drop={[d * 0.3, d * 0.6, d * 0.9]} gaps={[[-1.2, 4.5]]} />
        {s.onRoad < 0.5 && <g transform={`translate(0 ${F(-d * 0.75)})`}><Tiger x={540 + s.x * k} y={yT} k={kT} dir={1} dist={s.dist} pitch={s.pitch} lift={s.lift} id="em" /></g>}
        {s.onRoad < 0.5 && <g transform={`translate(${F(-0 * k * 0.6)} ${F(-d * 0.6)})`}><Hedge wx0={-100} wx1={W + 100} y={yR - 20} h={150} seed={46} depth={0.3} trees={0} gaps={[[440, 860]]} /></g>}
        {s.onRoad >= 0.5 && <Tiger x={540 + s.x * k} y={yT} k={kT} dir={1} dist={s.dist} pitch={s.pitch} lift={s.lift} id="em" />}
        <Dust x={540 + s.x * k} y={yR} t={t} t0={EM_A + 0.9} s={1.1} dir={-1} op={0.55} />
        <Smoke x={540 + (s.x - 3) * k} y={yT - 2.3 * kT} t={t} t0={EM_A - 1.4} s={0.5} wind={-20} rise={50} dark={0.5} n={10} dt={0.25} life={2.5} op={0.6} seed={2} />
        <LandFront off={0} k={k} yR={yR} drop={0} />
      </CamG>
      <Tag s={"≈ 09:00 · ROUTE NATIONALE 175"} y={170} o={seg(t, EM_A - 1, EM_A - 0.5)} />
      {/* kantong film A: radio skuadron Inggris masih santai saat Tiger keluar dari bocage (dramatisasi) */}
      <Tag s="BRITISH SQUADRON NET · DRAMATISATION" y={212} size={22} o={seg(t, START("NET_A1") - 0.2, START("NET_A1") + 0.2) * (1 - seg(t, R1 - 0.2, R1))} />
      <Sub t={t} a={START("NET_A1")} b={END("NET_A1") + 0.15} who="RADIO" lines={["HELLO ALL STATIONS ABLE.", "HALT WHERE YOU ARE. OVER."]} y={1520} size={52} />
      <Sub t={t} a={START("NET_A2") + 0.15} b={R1} who="RADIO" lines={["ABLE TWO. HALTED. OVER."]} y={1520} size={52} />
    </g>
  );
};

// ===================================================== S5 POV half-track + radio O'Connor (dramatisasi suara, kata tercatat)
const S5 = (t: number) => {
  const u = t - R1, off = u * 7.5, vib = { x: 2.2 * nz(t * 3, 1), y: 3 * nz(t * 3.4, 2) };
  const tigerX = 640 + 40 * Math.sin(u * 0.7), bob = 4 * Math.sin(u * 5.1);
  return (
    <g>
      <g transform={`translate(${F(vib.x)} ${F(vib.y)})`}>
        <rect width={W} height={H} fill="url(#skyM)" />
        <g transform={`translate(${F(-off * 12)} 0)`}><Hedge wx0={off * 12 - 100} wx1={off * 12 + W + 100} y={860} h={90} seed={51} depth={0.85} trees={0.8} /></g>
        <rect x={-20} y={855} width={W + 40} height={300} fill={mix("#5e6847", "#9aa09a", 0.5)} />
        {/* Tiger di balik pagar ±50 yard: hanya turret & laras di atas pagar, melaju sejajar */}
        <Tiger x={tigerX} y={1125 + bob} k={50} dir={1} dist={u * 7.5} id="pov" />
        <Smoke x={tigerX - 3 * 50} y={985} t={t} t0={R1 - 3} s={0.5} wind={-60} rise={40} dark={0.55} n={10} dt={0.2} life={2} op={0.55} seed={3} />
        <g transform={`translate(${F(-off * 34)} 0)`}><Hedge wx0={off * 34 - 100} wx1={off * 34 + W + 100} y={1150} h={110} seed={52} depth={0.25} trees={0.3} /></g>
        <rect x={-20} y={1140} width={W + 40} height={300} fill="#4d5135" />
        <g transform={`translate(${F(-off * 80)} 0)`}>{Array.from({ length: 30 }, (_, i) => { const x = Math.floor(off * 80 / 140) * 140 + i * 140 - 280; return <rect key={i} x={x} y={1200 + (i % 3) * 30} width={60} height={8} fill="#3a3d28" opacity={0.6} filter="url(#mblur)" />; })}</g>
      </g>
      {/* tepi kotak half-track (lapis baja) + bahu prajurit (siluet, tanpa wajah) */}
      <g transform={`translate(${F(vib.x * 1.8)} ${F(vib.y * 1.8)})`}>
        <path d="M-20,1330 L1100,1300 L1100,1960 L-20,1960 Z" fill="#3e402b" />
        <path d="M-20,1330 L1100,1300" stroke="#6b6d4c" strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={40 + i * 92} cy={1352 - i * 2.4} r={7} fill="#2a2b1d" />)}
        <path d="M-20,1960 L-20,1180 Q60,1080 170,1110 Q250,1130 270,1250 L330,1330 L340,1960 Z" fill="#14140f" />
        <ellipse cx={120} cy={1095} rx={150} ry={38} fill="#14140f" />
      </g>
      <Tag s="RADIO · SGT O'CONNOR, 1ST RIFLE BRIGADE" y={150} size={25} />
      <Tag s="WORDS RECORDED · VOICE: DRAMATISATION" y={192} size={22} o={0.8} />
      <Sub t={t} a={R1} b={R1 + 2.3} who="RADIO" lines={["FOR CHRIST'S SAKE,", "GET A MOVE ON!"]} y={1520} />
      <Sub t={t} a={R1 + 2.3} b={END("R1_oconnor") + 0.2} who="RADIO" lines={["THERE'S A TIGER RUNNING", "ALONGSIDE US,", "FIFTY YARDS AWAY!"]} y={1500} />
    </g>
  );
};

// ===================================================== S6 radio set (Wireless Set No. 19), close-up
const S6 = (t: number) => {
  const a = START("vo_06"), push = 1 + 0.05 * eio(seg(t, a, a + 3.6));
  const needle = -38 + 40 * Math.exp(-2.2 * Math.max(0, t - a)) * (1 + 0.5 * nz(t * 4, 3)) + 4 * nz(t * 6, 1);
  return (
    <g>
      <rect width={W} height={H} fill="#16170f" />
      <rect width={W} height={H} fill="url(#lamp)" />
      <CamG s={push} oy={900}>
        <rect x={60} y={420} width={960} height={940} rx={18} fill="#3d4430" />
        <rect x={60} y={420} width={960} height={940} rx={18} fill="url(#shade)" />
        <rect x={60} y={420} width={960} height={940} rx={18} fill="none" stroke="#252a1c" strokeWidth={8} />
        {[[300, 720, 150], [760, 720, 150]].map(([x, y, r], i) => <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#1b1d15" /><circle cx={x} cy={y} r={r - 18} fill="#d8ccab" />
          {Array.from({ length: 31 }, (_, j) => { const an = (-150 + j * 10) * Math.PI / 180; return <line key={j} x1={F(x + Math.cos(an) * (r - 30))} y1={F(y + Math.sin(an) * (r - 30))} x2={F(x + Math.cos(an) * (r - (j % 5 ? 44 : 56)))} y2={F(y + Math.sin(an) * (r - (j % 5 ? 44 : 56)))} stroke="#2a2620" strokeWidth={j % 5 ? 2 : 4} />; })}
          <text x={x} y={y + 60} textAnchor="middle" fontFamily={MONO} fontSize={24} fill="#2a2620">{i ? "B SET" : "A SET"}</text>
          <circle cx={x} cy={y} r={30} fill="#1a1a14" />
        </g>)}
        {/* meter sinyal */}
        <rect x={420} y={960} width={240} height={170} rx={10} fill="#1b1d15" /><rect x={436} y={976} width={208} height={138} rx={6} fill="#e3d8bb" />
        <path d="M460,1090 A90,90 0 0,1 620,1090" stroke="#2a2620" strokeWidth={3} fill="none" />
        <line x1={540} y1={1100} x2={F(540 + 96 * Math.sin(needle * Math.PI / 180))} y2={F(1100 - 96 * Math.cos(needle * Math.PI / 180))} stroke={RED} strokeWidth={4} />
        {[[200, 1040], [300, 1100], [800, 1040], [880, 1100]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={34} fill="#141510" /><rect x={x - 5} y={y - 30} width={10} height={24} fill="#5c5a4e" /></g>)}
        <path d="M640,1250 C760,1330 840,1420 1000,1460" stroke="#111" strokeWidth={14} fill="none" />
        <text x={540} y={500} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#d9cfb2" letterSpacing={4}>WIRELESS SET No. 19</text>
      </CamG>
    </g>
  );
};

// ===================================================== S7 tembakan pertama & kedua, lalu kolom terkunci
const V7 = START("vo_07"), S7B = T("vo_07", "His"), SHOT1 = T("vo_07", "shot") - 0.05, S7C = T("vo_07", "the next"), S7D = T("vo_07", "Now"), V8 = START("vo_08");
const S7a = (t: number) => {
  const k = 70, yR = 1220, el = lerp(2.5, 0.6, eio(seg(t, V7 + 0.5, S7B)));
  return (
    <g>
      <LandBack off={2} k={k} yR={yR} poles={false} />
      <Tiger x={470} y={yR} k={k} dir={1} elev={el} id="s7a" />
      <Smoke x={470 - 3 * k} y={yR - 2.3 * k} t={t} t0={V7 - 3} s={0.6} wind={-15} rise={35} dark={0.5} n={10} dt={0.3} life={3} op={0.5} seed={5} />
      <LandFront off={2} k={k} yR={yR} />
      <IdCard t={t} t0={T("vo_07", "Michael") - 0.15} t1={S7B + 0.1} y={210} tag="GER · COMMANDER" tagCol="#8a8478" lines={["MICHAEL WITTMANN", "SS-OBERSTURMFÜHRER · 2ND COMPANY"]} />
    </g>
  );
};
const S7b = (t: number) => {
  // Tiger menembak (± 0,25 dtk), lalu potong ke Cromwell paling belakang di punggung bukit
  if (t < SHOT1 + 0.22) {
    const k = 70, yR = 1220, rec = recoil(t, SHOT1), sk = shake(t, [[SHOT1, 18]]), tg = { x: 470, y: yR, k, dir: 1, rec, elev: 0.6, pitch: 1.1 * spring(t - SHOT1 - 0.03, 1.6, 2.6), id: "s7b" };
    const [mx, my] = tigerMuzzle(tg);
    return <CamG x={sk.x} y={sk.y}><LandBack off={2} k={k} yR={yR} poles={false} /><Tiger {...tg} /><Muzzle x={mx} y={my} t={t} t0={SHOT1} s={0.7} /><Dust x={mx - 40} y={yR} t={t} t0={SHOT1} s={0.8} dir={-1} /><LandFront off={2} k={k} yR={yR} /></CamG>;
  }
  const hit = SHOT1 + 0.3, sk = shake(t, [[hit, 14]]), k = 64;
  return (
    <CamG x={sk.x} y={sk.y}>
      <rect width={W} height={H} fill="url(#skyM)" />
      <path d="M-50,1180 Q300,1090 600,1110 Q850,1125 1130,1070 L1130,1960 L-50,1960 Z" fill="#59623f" />
      <g transform="translate(0 0)"><Hedge wx0={-100} wx1={W + 100} y={1100} h={90} seed={61} depth={0.6} trees={0.5} /></g>
      <Cromwell x={560} y={1150} k={k} dir={-1} burnt={seg(t, hit + 0.3, hit + 3)} pitch={-1.6 * spring(t - hit, 1.8, 3)} id="s7c" />
      <Impact x={560 + 0.6 * k} y={1150 - 1.4 * k} t={t} t0={hit} s={1.1} seed={5} big />
      <Fire x={560 + 1.8 * k} y={1150 - 1.9 * k} t={t} t0={hit + 0.25} s={0.9} seed={2} />
      <Smoke x={560 + 1.8 * k} y={1150 - 2.2 * k} t={t} t0={hit + 0.3} s={1.1} wind={20} rise={80} dark={0.92} n={14} dt={0.3} life={4.5} seed={6} />
      <path d="M-50,1400 Q500,1340 1130,1390 L1130,1960 L-50,1960 Z" fill="#30331f" />
      <Tag s="POINT 213 · THE RIDGE" y={170} o={seg(t, hit, hit + 0.3)} />
    </CamG>
  );
};
const S7c = (t: number) => {
  const hit = T("vo_07", "set") - 0.05, sk = shake(t, [[hit, 14]]), k = 66, yR = 1220;
  return (
    <CamG x={sk.x} y={sk.y}>
      <LandBack off={9} k={k} yR={yR} poles={false} />
      <Firefly x={560} y={yR} k={k} dir={1} burnt={seg(t, hit + 0.4, hit + 3.5)} pitch={-1.4 * spring(t - hit, 1.8, 3)} />
      {flashOn(t, hit - 0.25) && <rect width={W} height={H} fill="#ffe7b0" opacity={0.18} />}
      <Impact x={560 - 1.2 * k} y={yR - 1.5 * k} t={t} t0={hit} s={1.1} seed={9} big />
      <Fire x={560 - 1.6 * k} y={yR - 1.95 * k} t={t} t0={hit + 0.3} s={1.0} seed={4} />
      <Smoke x={560 - 1.6 * k} y={yR - 2.3 * k} t={t} t0={hit + 0.35} s={1.2} wind={18} rise={85} dark={0.95} n={14} dt={0.3} life={4.5} seed={7} />
      <LandFront off={9} k={k} yR={yR} />
      <Tag s="SHERMAN FIREFLY" y={170} o={seg(t, S7C, S7C + 0.3)} />
    </CamG>
  );
};
/** diagram atas: jalan cekung di antara bocage, kolom terkunci */
const S7d = (t: number) => {
  const k = eout(seg(t, S7D, S7D + 0.5));
  const cols = Array.from({ length: 9 }, (_, i) => 520 + i * 90);
  return (
    <g>
      <rect width={W} height={H} fill="url(#paper)" />
      <rect width={W} height={H} filter="url(#paperTex)" />
      <rect x={0} y={0} width={420} height={H} fill="#34402a" filter="url(#leaf)" opacity={0.9} />
      <rect x={660} y={0} width={420} height={H} fill="#34402a" filter="url(#leaf)" opacity={0.9} />
      <rect x={430} y={0} width={220} height={H} fill="#7a7262" />
      {cols.map((y, i) => <g key={i} transform={`translate(540 ${y})`}><rect x={-38} y={-34} width={76} height={62} fill={i === 8 ? "#4a4640" : "#8fb3c9"} stroke="#0f1418" strokeWidth={3} /></g>)}
      <g transform={`translate(540 1380) rotate(${F(55 * k)})`}><rect x={-40} y={-80} width={80} height={160} fill="#4a4640" stroke="#0f1418" strokeWidth={3} /></g>
      <Fire x={540} y={1400} t={t} t0={S7D} s={0.9} seed={7} />
      <Smoke x={540} y={1360} t={t} t0={S7D - 2} s={1.2} wind={30} rise={70} dark={0.9} n={10} dt={0.35} life={3.5} seed={8} />
      <path d={`M600,${F(620)} C760,560 760,420 600,380`} stroke={AMBER} strokeWidth={8} fill="none" opacity={F(seg(t, S7D + 0.8, S7D + 1.3))} strokeDasharray="20 12" />
      {t > S7D + 1.4 && <g transform="translate(720 500)"><line x1={-40} y1={-40} x2={40} y2={40} stroke={RED} strokeWidth={14} /><line x1={40} y1={-40} x2={-40} y2={40} stroke={RED} strokeWidth={14} /></g>}
      <Typed x={60} y={240} s="SUNKEN LANE · HEDGES BOTH SIDES" t={t} t0={S7D + 0.1} size={32} bold c={INK} cps={40} />
      <Typed x={60} y={296} s="BURNING FIREFLY BLOCKS THE ROAD" t={t} t0={S7D + 0.9} size={30} c={AMBER} cps={40} />
    </g>
  );
};

// ===================================================== S8 menyusuri kolom → jalan utama kota → interior turret
const S8M = T("vo_08", "On the main"), WRECK = T("vo_08", "wrecked"), INS_A = WRECK + 0.15, INS_B = INS_A + 1.9;
const HITS8 = [V8 + 1.2, V8 + 4.7, V8 + 7.9];
const v8 = (x: number) => 4.2 * eio(seg(x, V8 - 0.2, V8 + 1.0)) * (1 - 0.7 * HITS8.reduce((a, h) => a + Math.exp(-Math.pow((x - h) / 0.45, 2)), 0));
const S8a = (t: number) => {
  const k = 40, yR = 1200, pos = -integ(v8, V8 - 0.2, t), off = pos - 6.5;   // Tiger di x layar ±800, menghadap kiri
  const tx = 540 + (pos - off) * k;
  const targets: [number, "h" | "c"][] = [[pos0(HITS8[0]) - 13, "h"], [pos0(HITS8[1]) - 13.5, "c"], [pos0(HITS8[2]) - 13, "h"]];
  const sk = shake(t, HITS8.map((h) => [h, 12] as [number, number]));
  const rec = HITS8.reduce((a, h) => Math.max(a, recoil(t, h)), 0), pit = HITS8.reduce((a, h) => a + 1.0 * spring(t - h - 0.03, 1.6, 2.6), 0);
  const tg = { x: tx, y: yR, k, dir: -1, dist: -pos, rec, pitch: pit, id: "s8" };
  const [mx, my] = tigerMuzzle(tg);
  return (
    <CamG x={sk.x} y={sk.y}>
      <LandBack off={off} k={k} yR={yR} />
      {targets.map(([wx, kd], i) => { const sx = 540 + (wx - off) * k, hit = HITS8[i] + 0.06; const burnt = seg(t, hit + 0.2, hit + 2); return <g key={i}>
        {kd === "h" ? <HalfTrack x={sx} y={yR - 22} k={k * 0.95} dir={1} burnt={burnt} crew={1 - burnt} /> : <Carrier x={sx} y={yR - 22} k={k * 0.95} dir={1} burnt={burnt} />}
        <Impact x={sx} y={yR - 22 - 1.0 * k} t={t} t0={hit} s={0.75} seed={i + 11} big />
        <Fire x={sx} y={yR - 22 - 1.2 * k} t={t} t0={hit + 0.2} s={0.7} seed={i} />
        <Smoke x={sx} y={yR - 22 - 1.6 * k} t={t} t0={hit + 0.25} s={0.9} wind={25} rise={80} dark={0.93} n={14} dt={0.32} life={5} seed={i + 21} />
      </g>; })}
      <Tiger {...tg} />
      {HITS8.map((h, i) => <Muzzle key={i} x={mx} y={my} t={t} t0={h} s={0.55} ang={180} />)}
      <Smoke x={tx + 3 * k} y={yR - 2.3 * k} t={t} t0={V8 - 3} s={0.5} wind={60} rise={40} dark={0.5} n={10} dt={0.22} life={2.2} op={0.5} seed={9} />
      <LandFront off={off} k={k} yR={yR} nearH={240} />
      <Tag s="ALONG THE COLUMN · POINT-BLANK" y={170} o={seg(t, V8 + 0.3, V8 + 0.8)} />
    </CamG>
  );
};
function pos0(h: number) { return -integ(v8, V8 - 0.2, h); }

/** jalan utama kota (multiplane fasad) */
const v8s = (x: number) => 3.2 * (1 - 0.75 * Math.exp(-Math.pow((x - WRECK) / 0.5, 2)));
const Street = (t: number) => {
  const k = 46, yR = 1250, pos = -integ(v8s, S8M, t), off = pos - 5.5, tx = 540 + (pos - off) * k;
  const sk = shake(t, [[WRECK, 14]]);
  const rec = recoil(t, WRECK), tg = { x: tx, y: yR, k, dir: -1, dist: -pos, rec, pitch: spring(t - WRECK - 0.03, 1.6, 2.6), id: "st" };
  const [mx, my] = tigerMuzzle(tg);
  const wr: [number, string, string, number][] = [[pos0s(WRECK) - 12.5, "c", "CROMWELL OP TANK", T("vo_08", "two")], [pos0s(WRECK) - 24, "c", "CROMWELL OP TANK", T("vo_08", "tanks")], [pos0s(WRECK) - 33, "s", "SCOUT CAR", T("vo_08", "scout")], [pos0s(WRECK) - 44, "m", "MEDICAL OFFICER'S HALF-TRACK", T("vo_08", "medical")]];
  return (
    <CamG x={sk.x} y={sk.y}>
      <rect width={W} height={H} fill="url(#skyS)" />
      <g transform={`translate(${F(-off * k * 0.35)} 0)`}><Facades x0={-1200} y={yR - 260} s={0.75} seed={71} n={14} depth={0.7} haze="#7a746a" /></g>
      <Smoke x={300} y={yR - 500} t={t} t0={S8M - 6} s={2.2} wind={14} rise={50} dark={0.95} n={10} dt={0.6} life={6} seed={30} />
      <g transform={`translate(${F(-off * k * 0.75)} 0)`}><Facades x0={-1600} y={yR - 70} s={1.2} seed={72} n={16} depth={0.15} dmg={0.6} /></g>
      <rect x={-20} y={yR - 70} width={W + 40} height={140} fill="url(#road)" />
      {wr.map(([wx, kd, lab, tl], i) => { const sx = 540 + (wx - off) * k, burnt = i === 0 ? seg(t, WRECK + 0.25, WRECK + 2) : 1; return <g key={i}>
        {kd === "c" ? <Cromwell x={sx} y={yR - 30} k={k * 0.95} dir={1} burnt={burnt} id={"w" + i} /> : kd === "s" ? <Carrier x={sx} y={yR - 30} k={k * 0.95} dir={1} burnt={1} /> : <HalfTrack x={sx} y={yR - 30} k={k * 0.95} dir={1} burnt={0.7} red />}
        {(i > 0 || t > WRECK + 0.2) && <Fire x={sx} y={yR - 30 - 1.4 * k} t={t} t0={i === 0 ? WRECK + 0.2 : S8M - 2} s={0.75} seed={i + 3} />}
        {(i > 0 || t > WRECK + 0.2) && <Smoke x={sx} y={yR - 30 - 1.8 * k} t={t} t0={i === 0 ? WRECK + 0.25 : S8M - 6} s={1} wind={20} rise={80} dark={0.95} n={14} dt={0.32} life={5} seed={i + 40} />}
        {i === 0 && <Impact x={sx} y={yR - 30 - 1.2 * k} t={t} t0={WRECK + 0.05} s={0.8} seed={44} big />}
        {t > tl && <g><line x1={sx} y1={yR - 3.2 * k} x2={sx} y2={yR - 4.4 * k} stroke={INK} strokeWidth={2} opacity={0.7} /><Typed x={sx} y={yR - 4.6 * k} s={lab} t={t} t0={tl} size={24} bold anchor="middle" c={INK} cps={50} /></g>}
      </g>; })}
      <Tiger {...tg} />
      <Muzzle x={mx} y={my} t={t} t0={WRECK} s={0.6} ang={180} />
      <rect x={-20} y={yR + 70} width={W + 40} height={H} fill="#2a2620" />
      <g transform={`translate(${F(-off * k * 1.5)} 0)`}>{Array.from({ length: 16 }, (_, i) => { const x = Math.floor(off * k * 1.5 / 260) * 260 + i * 260 - 520, h = 60 + ((i * 37 + Math.floor(off * k * 1.5 / 260) * 37) % 70); return <path key={i} d={`M${x},1920 L${x + 30},${1760 - h} L${x + 110},${1735 - h} L${x + 170},${1770 - h} L${x + 240},1920 Z`} fill="#15130f" />; })}</g>
      <Tag s="VILLERS-BOCAGE · MAIN STREET" y={170} o={seg(t, S8M, S8M + 0.4)} />
    </CamG>
  );
};
function pos0s(h: number) { return -integ(v8s, S8M, h); }

/** interior turret: sungsang 8,8 cm, selongsong kuningan jatuh ke lantai turret (tidak terlempar keluar) */
const Interior = (t: number, fire: number, opts: { casing?: boolean; crew?: boolean } = {}) => {
  const r = recoil(t, fire, 1), d = t - fire, sk = shake(t, [[fire, 16]]);
  // selongsong: keluar ke belakang saat sungsang terbuka (d>0.12), jatuh gravitasi, mantul 2x, menggelinding
  let cs: JSX.Element | null = null;
  if (opts.casing && d > 0.12) {
    const u = d - 0.12, g = 2600, floor = 1500;
    let x = 610 + 250 * (1 - Math.exp(-3 * u)), y = 905 + 0.5 * g * u * u, rot = 40 * u, vy = 0;
    const tf = Math.sqrt(2 * (floor - 905) / g);
    if (u > tf) { const u2 = u - tf, v1 = g * tf * 0.32, t2 = 2 * v1 / g; if (u2 < t2) { y = floor - (v1 * u2 - 0.5 * g * u2 * u2); rot = 40 * tf + 260 * u2; } else { const u3 = u2 - t2, v2 = v1 * 0.3, t3 = 2 * v2 / g; y = u3 < t3 ? floor - (v2 * u3 - 0.5 * g * u3 * u3) : floor; rot = 40 * tf + 260 * t2 + 70 * Math.min(u3, 0.9); } x = 610 + 250 * (1 - Math.exp(-3 * u)) + 40 * Math.min(u - tf, 1.0); }
    vy;
    cs = <g transform={`translate(${F(x)} ${F(y)}) rotate(${F(rot)})`}><rect x={-170} y={-38} width={300} height={76} rx={8} fill="url(#brass)" /><path d="M130,-38 L170,-26 L170,26 L130,38 Z" fill="url(#brass)" /><rect x={-178} y={-44} width={14} height={88} rx={3} fill="#8a6428" /><ellipse cx={-176} cy={0} rx={6} ry={20} fill="#3a2a12" opacity={0.6} /></g>;
  }
  const lit = Math.exp(-6 * Math.max(0, d)) * (d >= 0 ? 1 : 0);
  return (
    <CamG x={sk.x} y={sk.y}>
      <rect width={W} height={H} fill="#1a1b17" />
      <rect width={W} height={H} fill="url(#lamp)" opacity={0.9} />
      <path d="M0,0 L1080,0 L1080,360 Q540,300 0,360 Z" fill="#2a2c26" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={60 + i * 120} cy={330 - Math.sin(i / 8 * Math.PI) * 30} r={9} fill="#11120f" />)}
      <rect x={0} y={1520} width={W} height={400} fill="#262721" /><rect x={0} y={1516} width={W} height={8} fill="#3a3b33" />
      {/* lantai turret: pelat dengan pola */}
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100} y1={1530} x2={i * 100 - 60} y2={1920} stroke="#1c1d18" strokeWidth={3} />)}
      {/* pelindung recoil + sungsang */}
      <path d="M140,760 L480,760 L480,1130 L140,1130 Z" fill="#2f312b" />
      <g transform={`translate(${F(r * 300)} 0)`}>
        <rect x={160} y={800} width={560} height={220} rx={14} fill="#4b4e47" />
        <rect x={160} y={800} width={560} height={220} rx={14} fill="url(#shade)" />
        <rect x={560} y={820} width={60} height={180} fill="#35372f" />
        <rect x={640} y={840} width={40} height={140} fill="#5d6058" />
        <circle cx={420} cy={910} r={40} fill="#3a3c35" /><circle cx={420} cy={910} r={16} fill="#22231f" />
        <rect x={-200} y={870} width={360} height={80} fill="#3d4039" />
        {/* cincin sungsang, blok geser vertikal + tuas, silinder recoil, cradle */}
        <rect x={700} y={790} width={46} height={240} rx={8} fill="#5a5d55" /><rect x={700} y={790} width={46} height={240} rx={8} fill="url(#shade)" />
        <rect x={600} y={850} width={120} height={120} fill="#2b2d27" stroke="#6a6d64" strokeWidth={4} />
        <circle cx={660} cy={910} r={34} fill="#191a16" /><circle cx={660} cy={910} r={20} fill="#0d0d0b" />
        <path d="M740,1000 L800,1080 L790,1090 L725,1015 Z" fill="#6b6e66" /><circle cx={800} cy={1085} r={12} fill="#2b2d27" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={190 + i * 70} cy={812} r={6} fill="#2a2c26" />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={"b" + i} cx={190 + i * 70} cy={1008} r={6} fill="#2a2c26" />)}
      </g>
      {/* silinder recoil & recuperator (diam, batang piston ikut mundur) */}
      <rect x={160} y={720} width={520} height={52} rx={26} fill="#3b3e37" /><rect x={160} y={720} width={520} height={52} rx={26} fill="url(#shade)" />
      <rect x={160} y={1048} width={520} height={44} rx={22} fill="#3b3e37" /><rect x={160} y={1048} width={520} height={44} rx={22} fill="url(#shade)" />
      <rect x={F(680 + r * 300 - 300)} y={736} width={F(300 - r * 0)} height={20} fill="#8d9088" opacity={0.7} />
      <path d="M130,700 L170,700 L170,1110 L130,1110 Z" fill="#26282300" />
      <rect x={120} y={700} width={36} height={420} fill="#2a2c26" />
      <rect x={120} y={1100} width={600} height={30} fill="#1d1e1a" />
      {opts.crew && <g>
        {/* penembak (kiri) & pengisi (kanan): siluet, tanpa wajah */}
        <path d="M-20,1920 L-20,980 Q30,880 120,890 Q170,900 180,960 L200,1100 Q160,1150 150,1250 L190,1920 Z" fill="#0b0b09" />
        <ellipse cx={95} cy={860} rx={78} ry={84} fill="#0b0b09" /><rect x={20} y={830} width={150} height={26} rx={10} fill="#0b0b09" />
        <path d="M1100,1920 L1100,900 Q1040,820 960,840 Q900,860 890,930 L860,1150 Q900,1250 920,1920 Z" fill="#0b0b09" />
        <ellipse cx={965} cy={800} rx={70} ry={78} fill="#0b0b09" />
        <path d="M880,1000 L760,1060 L770,1090 L900,1040 Z" fill="#0b0b09" />
      </g>}
      {cs}
      <rect width={W} height={H} fill="#ffcf8a" opacity={F(0.28 * lit)} />
    </CamG>
  );
};
const S8c = (t: number) => <g>{Interior(t, INS_A + 0.1, { casing: true })}<Tag s="INSIDE THE TURRET · 88 mm CASING" y={170} o={seg(t, INS_A, INS_A + 0.3)} /></g>;

// ===================================================== S9 interkom Tiger (dramatisasi)
const R2 = START("R2_tiger"), FEUER = END("R2_tiger") - 0.45;
const S9 = (t: number) => (
  <g>
    {Interior(t, FEUER, { crew: true })}
    <Tag s="INTERCOM · DRAMATISATION" y={170} />
    <Sub t={t} a={R2} b={END("R2_tiger") + 0.4} who="TIGER INTERCOM" lines={["“TREFFER! NÄCHSTES ZIEL…", "GELADEN!  FEUER!”", "HIT! NEXT TARGET… LOADED! FIRE!"]} y={1400} size={46} />
  </g>
);

// ===================================================== S10 kota melawan → 6-pdr melumpuhkan → kru kabur jalan kaki
const V10 = START("vo_10"), FF_SHOT = T("vo_10", "Firefly") + 0.1, PULL_A = T("vo_10", "forced"), PULL_B = T("vo_10", "away") + 0.9, S10B = T("vo_10", "Then"), GUN = T("vo_10", "gun") - 0.05, CRIP = T("vo_10", "crippled"), S10C = T("vo_10", "Wittmann"), V11 = START("vo_11");
const S10a = (t: number) => {
  const k = 52, yR = 1260, back = 9 * eio(seg(t, PULL_A, PULL_B)), sk = shake(t, [[FF_SHOT + 0.05, 12]]);
  const ffx = 900, ff = { rec: recoil(t, FF_SHOT) };
  return (
    <CamG x={sk.x} y={sk.y}>
      <rect width={W} height={H} fill="url(#skyS)" />
      <Facades x0={-300} y={yR - 260} s={0.75} seed={81} n={10} depth={0.7} haze="#7a746a" />
      <Facades x0={-500} y={yR - 70} s={1.2} seed={82} n={5} depth={0.15} dmg={0.4} />
      <rect x={-20} y={yR - 70} width={W + 40} height={140} fill="url(#road)" />
      <Smoke x={200} y={yR - 300} t={t} t0={V10 - 6} s={1.8} wind={14} rise={50} dark={0.95} n={10} dt={0.6} life={6} seed={31} />
      <Tiger x={330 - back * k} y={yR} k={k} dir={1} dist={-back} pitch={-0.8 * spring(t - FF_SHOT - 0.06, 1.8, 3) + 0.6 * Math.sin(Math.PI * seg(t, PULL_A, PULL_A + 0.6))} id="s10a" />
      <Impact x={330 - back * k + 3.4 * k} y={yR - 2.3 * k} t={t} t0={FF_SHOT + 0.05} s={0.6} seed={61} />
      {/* Firefly di persimpangan, sebagian tertutup sudut rumah */}
      <Firefly x={ffx + 140} y={yR - 10} k={k * 0.95} dir={-1} rec={ff.rec} />
      <Muzzle x={ffMuzzle({ x: ffx + 140, y: yR - 10, k: k * 0.95, dir: -1, rec: ff.rec })[0]} y={ffMuzzle({ x: ffx + 140, y: yR - 10, k: k * 0.95, dir: -1, rec: ff.rec })[1]} t={t} t0={FF_SHOT} s={0.55} ang={180} />
      <path d={`M${ffx + 230},0 L1100,0 L1100,${yR + 80} L${ffx + 230},${yR + 80} Z`} fill="#8f8576" />
      <path d={`M${ffx + 230},0 L1100,0 L1100,${yR + 80} L${ffx + 230},${yR + 80} Z`} fill="url(#shade)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={ffx + 280} y={300 + i * 230} width={60} height={110} fill="#1f2124" />)}
      <rect x={-20} y={yR + 70} width={W + 40} height={H} fill="#2a2620" />
      <Tag s="THE TOWN FIGHTS BACK" y={170} o={seg(t, V10 + 0.1, V10 + 0.5)} />
    </CamG>
  );
};
const S10b = (t: number) => {
  const k = 70, yR = 1300, broken = eout(seg(t, CRIP, CRIP + 0.4));
  const vT = (x: number) => 1.6 * (1 - seg(x, CRIP, CRIP + 0.5));
  const dist = integ(vT, S10B - 1, t), tx = 820 - dist * k * 0.4;
  const sk = shake(t, [[GUN, 10], [CRIP, 18]]), gr = recoil(t, GUN);
  return (
    <CamG x={sk.x} y={sk.y}>
      <rect width={W} height={H} fill="url(#skyS)" />
      <Facades x0={-200} y={yR - 300} s={0.7} seed={91} n={10} depth={0.7} haze="#7a746a" />
      <rect x={-20} y={yR - 120} width={W + 40} height={200} fill="url(#road)" />
      <Smoke x={700} y={yR - 400} t={t} t0={V10 - 6} s={1.6} wind={14} rise={50} dark={0.95} n={10} dt={0.6} life={6} seed={33} />
      <Tiger x={tx} y={yR - 70} k={k * 0.62} dir={-1} dist={dist} broken={broken} pitch={1.6 * spring(t - CRIP, 1.6, 2.4)} id="s10b" />
      {t > CRIP && <path d={`M${F(tx - 3.6 * k * 0.62)},${yR - 66} q60,${F(10 * broken)} ${F(150 * broken)},${F(18 * broken)}`} stroke="#26251f" strokeWidth={12} fill="none" strokeDasharray="10 6" />}
      <Impact x={tx - 2.4 * k * 0.62} y={yR - 70 - 0.8 * k * 0.62} t={t} t0={CRIP} s={0.9} seed={71} big />
      <Smoke x={tx} y={yR - 70 - 1.6 * k * 0.62} t={t} t0={CRIP + 0.2} s={0.9} wind={-10} rise={70} dark={0.6} n={12} dt={0.3} life={4} seed={72} />
      {/* 6-pdr di gang depan, kru siluet berlutut */}
      <rect x={-20} y={yR + 60} width={W + 40} height={H} fill="#3b352b" /><rect x={-20} y={yR + 60} width={W + 40} height={H} fill="url(#shade)" opacity={0.35} />
      <SixPdr x={430} y={yR + 430} k={k * 1.25} dir={1} rec={gr} />
      <Muzzle x={430 + 2.48 * k * 1.25} y={yR + 430 - 0.88 * k * 1.25} t={t} t0={GUN} s={0.6} ang={-4} />
      <Dust x={430 + 2.3 * k * 1.25} y={yR + 430} t={t} t0={GUN} s={1} dir={1} op={0.5} />
      <Figure x={250} y={yR + 430} k={k * 1.25} pose="kneel" helm="uk" />
      <Figure x={140} y={yR + 430} k={k * 1.25} pose="crouch" helm="uk" />
      <path d="M-20,1920 L-20,1840 Q300,1860 700,1880 L1100,1890 L1100,1920 Z" fill="#14130f" />
      <Tag s="QF 6-POUNDER ANTI-TANK GUN" y={170} o={seg(t, S10B, S10B + 0.4)} />
    </CamG>
  );
};
const S10c = (t: number) => {
  const k = 60, yR = 1240, push = 1 + 0.04 * eio(seg(t, S10C, V11));
  const crew = [0, 1, 2, 3, 4].map((i) => { const t0 = S10C + 0.3 + i * 0.35, u = t - t0; if (u < 0) return null; const climb = seg(u, 0, 0.5), x = 600 - 40 * climb - 150 * ein(seg(u, 0.4, 1.2)) - 230 * Math.max(0, u - 1.2), y = yR - (2.9 - 2.9 * eio(seg(u, 0.35, 0.65))) * k; return <Figure key={i} x={x} y={y} k={k * 0.9} dir={-1} pose={u > 0.65 ? "run" : "crouch"} ph={u * 9 + i} helm="none" op={1 - seg(x, 40, -60)} />; });
  return (
    <CamG s={push} oy={1100}>
      <rect width={W} height={H} fill="url(#skyS)" />
      <Facades x0={-250} y={yR - 260} s={0.75} seed={101} n={10} depth={0.7} haze="#7a746a" />
      <Facades x0={-600} y={yR - 70} s={1.2} seed={102} n={6} depth={0.15} dmg={0.6} />
      <rect x={-20} y={yR - 70} width={W + 40} height={140} fill="url(#road)" />
      <Smoke x={640} y={yR - 2.4 * k} t={t} t0={S10C - 3} s={1.1} wind={-14} rise={70} dark={0.6} n={12} dt={0.32} life={4.5} seed={74} />
      <Tiger x={640} y={yR} k={k} dir={-1} broken={1} id="s10c" />
      <path d={`M${640 - 3.4 * k},${yR + 4} q80,6 220,14`} stroke="#26251f" strokeWidth={14} fill="none" strokeDasharray="12 7" />
      {crew}
      <rect x={-20} y={yR + 70} width={W + 40} height={H} fill="#2a2620" />
      <Tag s="ABANDONED · CREW ESCAPES ON FOOT" y={170} o={seg(t, T("vo_10", "abandoned"), T("vo_10", "abandoned") + 0.4)} />
    </CamG>
  );
};

// ===================================================== S11 vonis di peta
const S11 = (t: number) => {
  const c = STRIP, a = V11;
  const tankX = (i: number) => T("vo_11", "more") + i * 0.12, trX = (i: number) => T("vo_11", "transport") + i * 0.1;
  const ring = eio(seg(t, T("vo_11", "surrounded") - 0.6, T("vo_11", "surrounded") + 0.6));
  const ret = seg(t, T("vo_11", "pulled") - 0.2, T("vo_11", "town", 1) + 0.4);
  const civ = seg(t, T("vo_11", "nine") - 0.1, T("vo_11", "nine") + 1.4);
  const X: React.FC<{ x: number; y: number; s: number; o: number; c?: string }> = ({ x, y, s, o, c: col = RED }) => o > 0 ? <g transform={`translate(${F(x)} ${F(y)}) scale(${F(s * (0.6 + 0.4 * eout(o)))})`} opacity={F(c01(o * 2))}><line x1={-14} y1={-14} x2={14} y2={14} stroke={col} strokeWidth={7} /><line x1={14} y1={-14} x2={-14} y2={14} stroke={col} strokeWidth={7} /></g> : null;
  const tanks = [...[0, 1, 2, 3, 4].map((i) => COLUMN[i]), ...[13, 14, 15, 16].map((i) => COLUMN[i])];
  return (
    <g>
      <MapBase t={t} c={c} />
      <Column c={c} t={t} back={() => 0} o={0.8} dead={() => 1} />
      {COLUMN.map((u, i) => { const [x, y] = along(ROUTE, RLEN - u.off); const [X0, Y0] = proj(c, x, y); const isT = u.kind === "T"; const o = isT ? seg(t, tankX(i % 9), tankX(i % 9) + 0.3) : seg(t, trX(i - 5), trX(i - 5) + 0.3); return <X key={i} x={X0 + (isT ? 0 : 6)} y={Y0 - 30} s={isT ? 1.1 : 0.8} o={o} />; })}
      {/* tank tambahan di kota (RHQ) */}
      {[[-20.85, -10.95], [-20.95, -11.05], [-20.7, -10.85], [-21.1, -11.08], [-20.55, -10.8]].map(([x, y], i) => { const [X0, Y0] = proj(c, x, y); return <X key={"q" + i} x={X0} y={Y0 + 26} s={1} o={seg(t, tankX(9 + i), tankX(9 + i) + 0.3)} />; })}
      {/* kompi Tiger: penanda Jerman */}
      {[[-19.8, -10.6], [-19.55, -10.7], [-19.95, -10.75], [-19.4, -10.35], [-19.1, -10.25]].map(([x, y], i) => <Ger key={i} c={c} x={x} y={y} o={seg(t, T("vo_11", "company") + i * 0.12, T("vo_11", "company") + 0.3 + i * 0.12)} s={0.8} />)}
      {/* Point 213 dikepung */}
      {ring > 0 && (() => { const [X0, Y0] = proj(c, P213[0], P213[1]); return <g><circle cx={F(X0)} cy={F(Y0)} r={F(220 - 110 * ring)} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="22 12" opacity={F(ring)} /><Typed x={Math.min(X0, W - 200)} y={Y0 - 150} s="CRANLEY CAPTURED" t={t} t0={T("vo_11", "captured")} size={30} bold c={RED} anchor="middle" /></g>; })()}
      {/* mundur dari kota */}
      {ret > 0 && (() => { const pts: [number, number][] = [[-21, -11], [-21.6, -11.2], [-22.3, -11.5], [-23.2, -11.9]]; const p = proj(c, pts[0][0], pts[0][1]), q = proj(c, pts[3][0], pts[3][1]); const k = eio(ret); return <g opacity={0.9}><line x1={F(p[0])} y1={F(p[1])} x2={F(lerp(p[0], q[0], k))} y2={F(lerp(p[1], q[1], k))} stroke="#8fb3c9" strokeWidth={14} strokeDasharray="26 14" /><path d="M0,-22 L-34,0 L0,22 Z" fill="#8fb3c9" transform={`translate(${F(lerp(p[0], q[0], k))} ${F(lerp(p[1], q[1], k))}) rotate(${F(Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3 + 180)})`} /></g>; })()}
      {civ > 0 && (() => { const r = rng(9); return Array.from({ length: 9 }, (_, i) => { const [X0, Y0] = proj(c, VB[0] + (r() - 0.5) * 0.4, VB[1] + (r() - 0.5) * 0.22); return <circle key={i} cx={F(X0)} cy={F(Y0)} r={7} fill="#f2efe6" opacity={F(seg(civ, i / 12, i / 12 + 0.3))} />; }); })()}
      {/* panel angka */}
      <rect x={40} y={120} width={1000} height={F(330 + 0 * t)} fill="#0e0d0a" opacity={F(0.55 * seg(t, a, a + 0.4))} />
      <Typed x={70} y={190} s={"IN UNDER 15 MINUTES"} t={t} t0={a + 0.05} size={34} c={DIM} cps={40} />
      <Typed x={70} y={250} s={"13–14 TANKS"} t={t} t0={T("vo_11", "dozen")} size={48} bold c={INK} cps={30} />
      <Typed x={70} y={306} s={"2 ANTI-TANK GUNS"} t={t} t0={T("vo_11", "tanks") + 0.2} size={38} bold c={INK} cps={40} />
      <Typed x={70} y={360} s={"13–15 TRANSPORT VEHICLES"} t={t} t0={T("vo_11", "transport")} size={38} bold c={INK} cps={40} />
      {t > T("vo_11", "Not") && <g>
        <Typed x={70} y={428} s="LOST TO ONE TANK" t={t} t0={T("vo_11", "Not")} size={40} bold c={DIM} cps={34} />
        {t > T("vo_11", "but") && <line x1={70} y1={414} x2={F(70 + 420 * eout(seg(t, T("vo_11", "but"), T("vo_11", "but") + 0.3)))} y2={414} stroke={RED} strokeWidth={6} />}
        <Typed x={530} y={428} s="A COMPANY OF TIGERS" t={t} t0={T("vo_11", "company") - 0.1} size={40} bold c={AMBER} cps={34} />
      </g>}
      <rect x={40} y={470} width={1000} height={F(110)} fill="#0e0d0a" opacity={F(0.55 * seg(t, T("vo_11", "outflank") - 0.1, T("vo_11", "outflank") + 0.3))} />
      <Typed x={70} y={515} s="OUTFLANKING CAEN: FAILED" t={t} t0={T("vo_11", "outflank")} size={34} bold c={INK} cps={36} />
      <Typed x={70} y={560} s="AT LEAST 9 FRENCH CIVILIANS KILLED" t={t} t0={T("vo_11", "nine")} size={30} c="#f2efe6" cps={36} />
    </g>
  );
};

// ===================================================== S12 koran rekonstruksi → penutup
const V12 = START("vo_12"), PR = T("vo_12", "press"), ENDV = END("vo_12");
const S12 = (t: number) => {
  // split-screen (satu-satunya di short ini, di payoff tesis): atas = klaim propaganda, bawah = catatan sejarah
  const k = eout(seg(t, V12, V12 + 0.7)), strike = eout(seg(t, PR - 0.2, PR + 0.5)), A = T("vo_12", "ambush") - 0.15;
  const sp = eio(seg(t, A, A + 0.65)), out = 1 - seg(t, ENDV + 0.3, ENDV + 1);
  const nx = lerp(540 + 300 * (1 - k), 540, sp), ny = lerp(820, 470, sp), ns = lerp(1, 0.72, sp), nr = lerp(-4 + 6 * (1 - k), -2, sp);
  const py = lerp(H + 40, 930, sp), row = (i: number) => eout(seg(t, A + 0.45 + i * 0.22, A + 0.95 + i * 0.22));
  const rows: [number, string, string, (y: number) => JSX.Element][] = [
    [1075, "2ND COMPANY,", "101ST SS HEAVY PANZER BN", (y) => <g>{[110, 215, 320].map((x, i) => <Tiger key={i} x={x} y={y} k={15} dir={1} id={"r1" + i} />)}</g>],
    [1215, "THE TOWN FOUGHT BACK:", "6-PDR GUNS, FIREFLIES", (y) => <g><Firefly x={150} y={y} k={16} dir={-1} id="r2f" /><SixPdr x={300} y={y} k={22} dir={1} /></g>],
    [1355, "HIS TIGER KNOCKED OUT,", "CREW ESCAPED ON FOOT", (y) => <g><Tiger x={190} y={y} k={18} dir={-1} broken={1} id="r3t" /><Figure x={330} y={y} k={18} pose="run" ph={t * 8} helm="none" col="#d8d2c2" /><Figure x={360} y={y} k={18} pose="run" ph={t * 8 + 1.7} helm="none" col="#d8d2c2" /></g>],
  ];
  return (
    <g>
      <rect width={W} height={H} fill="#0c0b09" />
      <g opacity={F(out)}>
        <text x={W / 2} y={914} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={DIM} letterSpacing={5} opacity={F(sp)}>PROPAGANDA · JUNE 1944</text>
        <g transform={`translate(${F(nx)} ${F(ny)}) rotate(${F(nr)}) scale(${F(ns)})`} opacity={F(c01(k * 2))}>
          <rect x={-430} y={-560} width={860} height={1120} fill="#000" opacity={0.4} filter="url(#b16)" />
          <rect x={-440} y={-570} width={860} height={1120} fill="url(#news)" />
          <rect x={-440} y={-570} width={860} height={1120} filter="url(#paperTex)" />
          <rect x={-400} y={-520} width={780} height={6} fill="#2a2620" /><rect x={-400} y={-400} width={780} height={3} fill="#2a2620" />
          <text x={-10} y={-440} textAnchor="middle" fontFamily={SERIF} fontSize={44} fill="#2a2620" letterSpacing={6}>— JUNE 1944 —</text>
          <text x={-10} y={-260} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={150} fill="#1d1a14">ONE MAN</text>
          <text x={-10} y={-150} textAnchor="middle" fontFamily={SERIF} fontSize={46} fill="#2a2620">SINGLE TIGER DESTROYS</text>
          <text x={-10} y={-96} textAnchor="middle" fontFamily={SERIF} fontSize={46} fill="#2a2620">BRITISH COLUMN</text>
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-400 + (i % 2) * 400} y={-30 + Math.floor(i / 2) * 64} width={360} height={14} fill="#5a5243" opacity={0.45} />)}
          {strike > 0 && <g><line x1={-380} y1={-300} x2={F(-380 + 760 * strike)} y2={F(-300 + 40 * strike)} stroke={RED} strokeWidth={16} /><line x1={-380} y1={-170} x2={F(-380 + 760 * strike)} y2={F(-120 + 0 * strike)} stroke={RED} strokeWidth={10} /></g>}
          <text x={380} y={520} textAnchor="end" fontFamily={MONO} fontSize={22} fill="#5a5243" letterSpacing={2}>RECREATION</text>
        </g>
        {sp > 0 && <g transform={`translate(0 ${F(py - 930)})`}>
          <rect x={0} y={930} width={W} height={H - 930} fill="#17150f" />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} x2={W} y1={960 + i * 110} y2={960 + i * 110} stroke="#2a271f" strokeWidth={2} />)}
          <rect x={0} y={926} width={W} height={6} fill={AMBER} opacity={0.85} />
          <text x={60} y={1000} fontFamily={MONO} fontSize={28} fill={AMBER} letterSpacing={5}>THE RECORD</text>
          {rows.map(([y, l1, l2, art], i) => { const r = row(i); return <g key={i} opacity={F(r)} transform={`translate(${F(-40 * (1 - r))} 0)`}>
            {art(y)}
            <text x={470} y={y - 36} fontFamily={SANS} fontWeight={800} fontSize={33} fill={INK} letterSpacing={1}>{l1}</text>
            <text x={470} y={y + 4} fontFamily={SANS} fontWeight={600} fontSize={29} fill={DIM} letterSpacing={1}>{l2}</text>
          </g>; })}
        </g>}
      </g>
      <Hook s="THE AMBUSH: REAL." t={t} t0={A} t1={ENDV + 0.4} y={1520} size={72} />
      <Hook s="THE LEGEND: PRESS RELEASE." t={t} t0={T("vo_12", "one-man")} t1={ENDV + 0.4} y={1610} size={60} col={AMBER} />
      <g opacity={F(seg(t, ENDV + 0.6, ENDV + 1.2))}>
        <text x={W / 2} y={880} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} fill={INK} letterSpacing={3}>THE 15-MINUTE</text>
        <text x={W / 2} y={975} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} fill={INK} letterSpacing={3}>AMBUSH</text>
        <text x={W / 2} y={1060} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={DIM} letterSpacing={3}>SOURCES IN THE DESCRIPTION</text>
      </g>
    </g>
  );
};

// ===================================================== jadwal B
export const SHOTS_B = (mpB: number): Shot[] => [
  { a: mpB, b: R1, f: (t) => RoadEmerge(t, 0) },
  { a: R1, b: START("vo_06"), f: S5, caps: false },
  { a: START("vo_06"), b: V7, f: S6 },
  { a: V7, b: S7B, f: S7a },
  { a: S7B, b: S7C, f: S7b },
  { a: S7C, b: S7D, f: S7c },
  { a: S7D, b: V8, f: S7d },
  { a: V8, b: S8M, f: S8a },
  { a: S8M, b: INS_A, f: Street },
  { a: INS_A, b: INS_B, f: S8c },
  { a: INS_B, b: R2, f: Street },
  { a: R2, b: V10, f: S9, caps: false },
  { a: V10, b: S10B, f: S10a },
  { a: S10B, b: S10C, f: S10b },
  { a: S10C, b: V11, f: S10c },
  { a: V11, b: V12, f: S11 },
  { a: V12, b: T("vo_12", "ambush") - 0.15, f: S12 },
  { a: T("vo_12", "ambush") - 0.15, b: TOTAL, f: S12, caps: false, black: (t) => seg(t, TOTAL - 0.6, TOTAL) },
];

/** waktu kejadian untuk mix audio (vb_assemble.py membaca lewat vbrender --events) */
export const EVENTS_B = () => ({
  R1, EM_A, EM_B, V7, S7B, SHOT1, SHOT1_HIT: SHOT1 + 0.3, S7C, FF_HIT: T("vo_07", "set") - 0.05, S7D, V8, HITS8, S8M, WRECK, INS_A, INS_B,
  CASING_LAND: INS_A + 0.1 + 0.12 + Math.sqrt(2 * (1500 - 905) / 2600), R2, FEUER, V10, FF_SHOT, PULL_A, PULL_B, S10B, GUN, CRIP, S10C, V11, V12, ENDV,
});
