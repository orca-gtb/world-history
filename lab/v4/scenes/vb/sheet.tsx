// lembar QA unit (bukan bagian film): kiri = unit v1 (gambar tangan), kanan = unit lab v2 (FleetVehicle + specs_vb), skala sama
import React from "react";
import { W, H } from "./kit";
import * as O from "./units";
import { Tiger, Cromwell, Firefly, Carrier } from "./labunits";
export const Sheet = (t: number) => {
  const k = 44, rows = [300, 560, 820, 1080, 1340, 1600];
  return <g>
    <rect width={W} height={H} fill="#9aa3a6" />
    {rows.map((y, i) => <line key={i} x1={0} x2={W} y1={y} y2={y} stroke="#333" strokeWidth={1} />)}
    <line x1={540} x2={540} y1={0} y2={H} stroke="#333" />
    <text x={270} y={80} fontSize={34} textAnchor="middle" fontFamily="sans-serif">v1 (tangan)</text><text x={810} y={80} fontSize={34} textAnchor="middle" fontFamily="sans-serif">v2 (lab)</text>
    <O.Tiger x={250} y={rows[0]} k={k} dist={t} /><Tiger x={790} y={rows[0]} k={k} dist={t} />
    <O.Cromwell x={250} y={rows[1]} k={k} dist={t} /><Cromwell x={790} y={rows[1]} k={k} dist={t} />
    <O.Firefly x={250} y={rows[2]} k={k} dist={t} /><Firefly x={790} y={rows[2]} k={k} dist={t} />
    <O.Carrier x={250} y={rows[3]} k={k} dist={t} /><Carrier x={790} y={rows[3]} k={k} dist={t} />
    <Tiger x={300} y={rows[4]} k={k} broken={1} id="b1" /><Cromwell x={790} y={rows[4]} k={k} burnt={1} id="b2" />
    <Tiger x={330} y={rows[5]} k={k} elev={6} rec={0.5} pitch={-1.5} id="e1" /><Firefly x={800} y={rows[5]} k={k} dir={-1} rec={1} id="r1" />
  </g>;
};
