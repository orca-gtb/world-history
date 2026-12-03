import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../kit/theme"; // memuat font (generik)
import type { SceneProps, Layer, Cam } from "./types";
import { EASE, clamp01, mixCam } from "./motion";
import { MapLayer } from "./layers/MapLayer";
import { Background, Text, Shape } from "./layers/basic";
import { ActorLayer } from "./layers/ActorLayer";
export const AW = 1920, AH = 1080; // ruang authoring scene
const camAt = (sc: SceneProps["scene"], t: number): Cam => {
  const c = sc.camera; if (!c) return { x: AW / 2, y: AH / 2, z: 1 };
  const st = c.start ?? 0, du = c.dur ?? sc.duration - st, u = (EASE[c.ease ?? "in_out"] ?? EASE.in_out)(clamp01((t - st) / Math.max(0.01, du)));
  return mixCam(c.from, c.to, u);
};
const world = (l: Layer, t: number, z: number, i: number) => {
  switch (l.type) {
    case "background": return <Background key={i} l={l} W={AW} H={AH} />;
    case "map": return <MapLayer key={i} l={l as any} t={t} W={AW} H={AH} z={z} />;
    case "actor": return <ActorLayer key={i} l={l} t={t} />;
    case "shape": return <Shape key={i} l={l} />;
    default: return null;
  }
};
export const EngineScene: React.FC<SceneProps> = ({ scene, fps }) => {
  const t = useCurrentFrame() / fps, cam = camAt(scene, t);
  const tin = scene.transition_in, tout = scene.transition_out;
  let black = 0;
  if (tin && tin.type !== "cut") black = Math.max(black, 1 - clamp01(t / Math.max(0.01, tin.dur)));
  if (tout && tout.type !== "cut") black = Math.max(black, clamp01((t - (scene.duration - tout.dur)) / Math.max(0.01, tout.dur)));
  const ordered = scene.layers.map((l, i) => ({ l, i })).sort((a, b) => ((a.l as any).depth ?? 0) - ((b.l as any).depth ?? 0) || a.i - b.i);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox={`0 0 ${AW} ${AH}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g transform={`translate(${AW / 2},${AH / 2}) scale(${cam.z}) translate(${-cam.x},${-cam.y})`}>
          {ordered.filter((o) => o.l.type !== "text").map((o) => world(o.l, t, cam.z, o.i))}
        </g>
        {scene.layers.map((l, i) => l.type === "text" ? <Text key={"tx" + i} l={l} t={t} /> : null)}
        <rect x={0} y={0} width={AW} height={AH} fill="#000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};
