import React from "react";
import type { ActorModule } from "./types";
// Aktor generik core (tanpa periode): penanda titik/kotak untuk diagram dan uji pack.
export const CORE_ACTORS: Record<string, ActorModule> = {
  "core.marker": { Render: ({ x, y, px, props }) => <g><circle cx={x} cy={y - 50 * px} r={50 * px} fill={props.color ?? "#c8261c"} />{props.label && <text x={x} y={y - 120 * px} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={Math.max(14, 60 * px)} fill="#f4efe4">{props.label}</text>}</g> },
};
