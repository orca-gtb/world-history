// lembar QA unit (bukan bagian film)
import React from "react";
import { W, H } from "./kit";
import { Tiger, Cromwell, Firefly, HalfTrack, Carrier, SixPdr, Figure, Hedge, Facades } from "./units";
export const Sheet = (t: number) => {
  const k = 70;
  return <g>
    <rect width={W} height={H} fill="#9aa3a6" />
    {[230, 520, 810, 1100, 1390, 1680].map((y, i) => <line key={i} x1={0} x2={W} y1={y} y2={y} stroke="#333" strokeWidth={1} />)}
    <Tiger x={480} y={230} k={k} dist={t} />
    <Cromwell x={480} y={520} k={k} dist={t} />
    <Firefly x={480} y={810} k={k} dist={t} />
    <HalfTrack x={480} y={1100} k={k} dist={t} red crew={1} />
    <Carrier x={300} y={1390} k={k} dist={t} /><SixPdr x={760} y={1390} k={k} />
    <Figure x={560} y={1390} k={k} pose="kneel" /><Figure x={660} y={1390} k={k} pose="crouch" />
    <Figure x={150} y={1680} k={k} pose="run" ph={t * 8} helm="de" /><Figure x={260} y={1680} k={k} pose="stand" />
    <Hedge wx0={350} wx1={1080} y={1680} h={180} seed={3} />
    <Facades x0={0} y={1900} s={0.5} seed={2} />
  </g>;
};
