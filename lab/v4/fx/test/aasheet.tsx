// lab/v4/fx/test/aasheet.tsx — lembar uji visual semua unit AA (lab/v4/fx/aa.tsx). Hasil ke scratchpad, bukan repo.
import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
import { AAUnit, AA_INFO, AA_KINDS } from "../aa"; import { RealDefs } from "../real";
(globalThis as any).AASHEET = (aims: number[], fire: number) => {
  const cw = 560, ch = 300, cols = 3, rows = Math.ceil(AA_KINDS.length / cols), k = 62;
  return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={cw * cols} height={ch * rows} viewBox={`0 0 ${cw * cols} ${ch * rows}`}>
    <defs><RealDefs /></defs><rect width="100%" height="100%" fill="#d8d6c8" />
    {AA_KINDS.map((kd, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, s = Math.min(k, (cw - 40) / (AA_INFO[kd].len + 2.2));
      return <g key={kd}><rect x={x + 4} y={y + 4} width={cw - 8} height={ch - 8} fill="#c9cfc6" /><rect x={x + 4} y={y + ch - 40} width={cw - 8} height={36} fill="#8a8463" />
        <g transform={`translate(${x + cw / 2},${y + ch - 40}) scale(${s})`}><AAUnit kind={kd} aim={aims[i % aims.length]} fire={fire} uid={"s" + i} rot={i * 0.7} /></g>
        <text x={x + 14} y={y + 26} fontSize={17} fontFamily="DejaVu Sans" fill="#222">{AA_INFO[kd].name}</text></g>; })}</svg>);
};
