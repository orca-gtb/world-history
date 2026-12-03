import React from "react";
import type { ActorLayer as AL, ActorModule, Pt } from "../types";
import { atDist, clamp01, polyLen, EASE } from "../motion";
import { PACK_ACTORS } from "../packs.generated";
import { CORE_ACTORS } from "../coreActors";
const find = (r: string): ActorModule | undefined => PACK_ACTORS[r] ?? CORE_ACTORS[r];
/** Hitung posisi aktor dari profil gerak (data), lalu serahkan ke komponen pack. Kecepatan = data, bukan kode per scene. */
export const ActorLayer: React.FC<{ l: AL; t: number }> = ({ l, t }) => {
  const mod = find(l.renderer);
  if (!mod) return <text x={l.x} y={l.y} fill="red" fontSize={28}>renderer tidak ada: {l.renderer}</text>;
  const m = l.motion, p = m.params ?? {};
  let x = l.x, y = l.y, moving = false, speedCmS = 0, distCm = 0, dirX = 1, op = 1;
  if (m.base === "move_path") {
    const path = p.path as Pt[], st = p.start ?? 0, L = polyLen(path);
    const natural = mod.naturalSpeedCmS ? mod.naturalSpeedCmS(l.renderer_props, m.flags) : 0;
    const vpx = m.speed_px_s ?? natural * l.scale;                     // null = pakai kecepatan alami aktor (gait) → kaki tidak meluncur
    const tt = Math.max(0, t - st), raw = vpx * tt, done = raw >= L;
    const ease = EASE[p.ease ?? "linear"] ?? EASE.linear, tTot = vpx > 0 ? L / vpx : 1, d = p.ease && p.ease !== "linear" ? ease(clamp01(tt / tTot)) * L : Math.min(raw, L);
    const a = atDist(path, d); x = a.pt[0]; y = a.pt[1]; dirX = a.dx < 0 ? -1 : 1;
    moving = t >= st && !done; speedCmS = moving ? vpx / l.scale : 0; distCm = d / l.scale;
  } else if (m.base === "fade_in") { op = clamp01((t - (p.start ?? 0)) / Math.max(0.01, p.dur ?? 0.6)); }
  const flip = l.flip === "auto" || l.flip === undefined ? dirX < 0 : l.flip;
  const R = mod.Render;
  return <g opacity={op}><R t={t} x={x} y={y} px={l.scale} flip={flip} props={l.renderer_props} moving={moving || !!m.flags.always_moving} speedCmS={speedCmS} distCm={distCm} flags={m.flags} /></g>;
};
