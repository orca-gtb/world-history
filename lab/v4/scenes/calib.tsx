// lab/v4/scenes/calib.tsx — kalibrasi satuan intrinsik tiap komponen unit (dipakai scaleaudit.mjs). Satuan/m = bbox / ukuran nyata.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GunView } from "../artillery/gun";
import { BY_ID } from "../artillery/specs";
import { ManFigure, KIT, SKIN_TONES } from "../infantry/man_draw";
import { solve, P0 } from "../infantry/man";
import { Plane } from "../aircraft/plane";
import { PLANES } from "../aircraft/specs";
import { FleetVehicle } from "../../v3/fleet/fleet_vehicle";
import STUG3G from "../../v3/fleet/specs/stug3g.json";
import SDKFZ251 from "../../v3/fleet/specs/sdkfz251.json";
import T3485 from "../../v3/fleet/specs/t34_85.json";
import STUG4 from "../../v3/fleet/specs/stug4.json";
import { VEHICLES } from "../../../src/ww2/vehicles";
import { Vehicle } from "../fx/real";
import T34SPEC from "../../v3/vehicles/packs/ww2/t34_obr42.spec.json";
import { solveSide, poseSide } from "../../v3/vehicles/core/solve-side";
import { SideVehicle } from "../../v3/vehicles/core/render-side";
import { t34Input } from "../../v3/vehicles/packs/ww2/t34_obr42";
const T34G = solveSide(t34Input(T34SPEC as any, "hatch+cupola"));
// [id, node, ukuran nyata m, sumbu]
export const CAL: [string, React.ReactNode, number, "w" | "h"][] = [
  ["man_stand", <ManFigure b={solve({ ...P0 } as any, "mosin")} kit={KIT.su(SKIN_TONES[0])} wounds={[]} t={0} />, 1.75, "h"],
  ["t34_85_fleet", <FleetVehicle S={T3485 as any} px={1} />, 8.15, "w"],
  ["stug3g_fleet", <FleetVehicle S={STUG3G as any} px={1} />, 6.77, "w"],
  ["stug4_fleet", <FleetVehicle S={STUG4 as any} px={1} />, 6.70, "w"],
  ["sdkfz251_fleet", <FleetVehicle S={SDKFZ251 as any} px={1} />, 5.8, "w"],
  ["ml20_gun", <GunView S={BY_ID.ml20} t={0} fires={[]} />, 8.18, "w"],
  ["m30_gun", <GunView S={BY_ID.m30} t={0} fires={[]} />, 5.9, "w"],
  ["il2_plane", <Plane sp={PLANES.find((p) => p.id === "il2")!} t={0} rpm={0} uid="c" />, 11.6, "w"],
  ["su76m_lib", <g>{VEHICLES.find((x) => x.id === "su76m")!.draw("#3e4030")}</g>, 5.0, "w"],
  ["p4h_lib", <g>{VEHICLES.find((x) => x.id === "panzer_iv_h")!.draw("#3e4030")}</g>, 7.02, "w"],
  ["zis5_lib", <g>{VEHICLES.find((x) => x.id === "zis5_truck")!.draw("#3e4030")}</g>, 6.06, "w"],
  ["t34_76_lib", <g>{VEHICLES.find((x) => x.id === "t34_76")!.draw("#3e4030")}</g>, 6.68, "w"],
  ["opel_real", <Vehicle v={{ kind: "opel", wheel: 0 } as any} t={0} uid="c" />, 6.0, "w"],
  ["t34_side", <SideVehicle g={T34G} pose={poseSide(T34G, 0)} x={0} y={0} px={1} />, 6.68, "w"],   // T-34/76 obr.42/43: 6,68 m dgn laras
];
// tiap komponen digambar sendiri di kanvas 2400×1200 dengan skala S (satuan→px), titik asal di tengah; ukuran diukur dari piksel (bukan getBBox,
// karena getBBox ikut menghitung elemen yang terpotong clipPath, mis. pola kamuflase pesawat).
const S: Record<string, number> = { il2_plane: 100, opel_real: 100 };
(globalThis as any).CALIB = { list: CAL.map(([id, , m, ax]) => ({ id, m, ax, s: S[id] ?? 1 })),
  svg: (id: string) => { const c = CAL.find((x) => x[0] === id)!, s = S[id] ?? 1; return renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={2400} height={1200}><g transform={`translate(1200,700) scale(${s})`}>{c[1]}</g></svg>); } };
