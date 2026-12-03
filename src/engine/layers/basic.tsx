import React from "react";
import type { BgLayer, TextLayer, ShapeLayer } from "../types";
import { clamp01 } from "../motion";
export const Background: React.FC<{ l: BgLayer; W: number; H: number }> = ({ l, W, H }) => (
  <g>
    <defs><linearGradient id="eng-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={l.top} /><stop offset="1" stopColor={l.bottom} /></linearGradient></defs>
    <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="url(#eng-bg)" />
    {l.ground && <rect x={-W} y={l.horizon ?? H * 0.7} width={W * 3} height={H * 2} fill={l.ground} />}
  </g>
);
const ROLE = { title: { f: "Barlow Condensed", w: 700, s: 84, c: "#f4efe4", ls: 2 }, kicker: { f: "Special Elite", w: 400, s: 28, c: "#ffcf6b", ls: 8 }, caption: { f: "Barlow Condensed", w: 600, s: 44, c: "#f4efe4", ls: 1 }, label: { f: "Barlow Condensed", w: 700, s: 30, c: "#2a2418", ls: 2 } };
export const Text: React.FC<{ l: TextLayer; t: number }> = ({ l, t }) => {
  const r = ROLE[l.role], st = l.start ?? 0, du = l.dur ?? 1e9, o = clamp01((t - st) / 0.4) * (1 - clamp01((t - (st + du - 0.4)) / 0.4));
  if (o <= 0) return null;
  const anchor = l.align === "center" ? "middle" : l.align === "right" ? "end" : "start";
  return <text x={l.x} y={l.y + (1 - clamp01((t - st) / 0.5)) * 12} textAnchor={anchor} fontFamily={r.f} fontWeight={r.w} fontSize={l.size ?? r.s} letterSpacing={r.ls} fill={l.color ?? r.c} opacity={o} style={{ paintOrder: "stroke" }} stroke="rgba(0,0,0,0.35)" strokeWidth={l.role === "label" ? 0 : 3}>{l.text}</text>;
};
export const Shape: React.FC<{ l: ShapeLayer }> = ({ l }) => l.shape === "circle"
  ? <circle cx={l.x} cy={l.y} r={l.r ?? 10} fill={l.fill} opacity={l.opacity ?? 1} />
  : <rect x={l.x} y={l.y} width={l.w ?? 10} height={l.h ?? 10} fill={l.fill} opacity={l.opacity ?? 1} />;
