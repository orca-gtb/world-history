// Data geografi inti (period-free). Daftar id HARUS sama dengan production/engine/geodata.json (dicek selftest).
import theatre from "../conquer/basemap-theatre.json";
type Line = { name: string; pts: [number, number][] };
export const GEO: Record<string, Record<string, Line[]>> = {
  "ne10m-belarus-theatre": { rivers: (theatre as any).rivers, rail: (theatre as any).rail },
};
