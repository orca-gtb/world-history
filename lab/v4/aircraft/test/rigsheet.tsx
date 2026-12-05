// uji visual rig Ju 87: grid roll × elevasi. LAB SAJA.
import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
import { Ju87Rig } from "../ju87rig"; import { PLANES } from "../specs";
const sp = PLANES.find((p) => p.id === "ju87d5")!, rolls = [0, 45, 90, 135, 180, 270], els = [8, -10]; const yaws = [0, 30];
export const sheet = () => renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={1500} height={1100} viewBox="0 0 1500 1100"><rect width={1500} height={1100} fill="#8fb0c8" />
  {yaws.map((yw, m) => els.map((el, j) => rolls.map((r, i) => <g key={`${i}${j}${m}`} transform={`translate(${30 + i * 245},${120 + (j + 2 * m) * 270}) scale(-17,17) translate(-11.5,0)`}>
    <Ju87Rig sp={sp} v={{ roll: r, el, yaw: yw, brakes: 1, gear: 1, t: 0.3, rpm: 1500, uid: `t${i}${j}${m}` }} /></g>)))}
  {yaws.map((yw, m) => els.map((el, j) => rolls.map((r, i) => <text key={`l${i}${j}${m}`} x={40 + i * 245} y={30 + (j + 2 * m) * 270} fontSize={16} fontFamily="DejaVu Sans">{`roll ${r}° el ${el}° yaw ${yw}°`}</text>)))}</svg>);
(globalThis as any).RIGSHEET = sheet;
