// Komponen aktor pack WW2. Membungkus rig yang sudah ada (src/ww2/v2) ke kontrak ActorProps engine.
import React from "react";
import type { ActorModule, ActorProps } from "../../../../src/engine/types";
import { Vehicle, Puffs, type VKind } from "../../../../src/ww2/v2/Vehicles2";
import { Soldier, type SkinId } from "../../../../src/ww2/v2/Soldier";
import { speedOf } from "../../../../src/ww2/v2/gait";

const VehicleActor: React.FC<ActorProps> = ({ t, x, y, px, flip, props, moving, speedCmS, distCm, flags }) => {
  const sg = flip ? -1 : 1, dust = moving ? (flags.dust ?? 0.6) : 0, exhaust = moving ? 0.32 : (flags.exhaust ?? 0.25);
  return (
    <g>
      {dust > 0 && <Puffs x={x - sg * 300 * px} y={y} px={px} t={t} n={9} life={2.6} dx={-70} rise={60} r0={20} grow={50} color="#8a7456" alpha={0.32 * dust} seed={21} flip={flip} />}
      {exhaust > 0 && <Puffs x={x - sg * 290 * px} y={y - 100 * px} px={px} t={t} n={6} life={2.2} dx={-50} rise={170} r0={6} grow={22} color="#4b4033" alpha={exhaust} seed={22} flip={flip} />}
      <Vehicle kind={props.model as VKind} t={t} x={x} y={y} px={px} flip={flip} moving={moving} speed={speedCmS} dist={distCm} />
    </g>
  );
};
const SoldierActor: React.FC<ActorProps> = ({ t, x, y, px, flip, props, moving, flags }) => (
  <Soldier skin={props.skin as SkinId} anim={moving ? (flags.gait ?? "walk") : (flags.pose ?? "idle")} t={t} phase={flags.phase ?? 0} x={x} y={y} px={px} flip={flip} />
);
export const ACTORS: Record<string, ActorModule> = {
  "ww2.vehicle": { Render: VehicleActor },
  "ww2.soldier": { Render: SoldierActor, naturalSpeedCmS: (_p, f) => speedOf((f.gait ?? "walk") as any) },
};
