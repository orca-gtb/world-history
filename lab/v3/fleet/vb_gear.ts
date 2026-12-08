// lab/v3 fleet — gear Sherman G2 (terukur) untuk hull M4A4 Firefly: panjang sabuk 83 link x 6 in (M4A4), lalu disisipkan ke specs_vb/firefly.json.
import { readFileSync, writeFileSync } from "fs";
import { SPEC, shermanGear } from "../tracks/adapters";
const s: any = SPEC.sherman;
const LINKS = Number(process.env.LINKS || 83); s.values.belt_length = { ...s.values.belt_length, value: LINKS * 15.24 };
// hull M4A4 ujung belakang -294,5 (sama dengan anchor G2 -294) -> idler tetap di belakang
const { g, st, derived } = shermanGear("G2");
const f = "lab/v3/fleet/specs_vb/firefly.json", S = JSON.parse(readFileSync(f, "utf8"));
S.gear = { kind: "track", g, st, front_wheel: null, derived };
writeFileSync(f, JSON.stringify(S, null, 1));
console.log("P", derived.P.toFixed(1), "wheels", g.wheels.map((w) => w.x.toFixed(0)).join(","), "drive", g.drive.x.toFixed(0), g.drive.h.toFixed(0), "idler", g.idler.x.toFixed(0));
