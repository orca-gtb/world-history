// lab/v3 core — tipe spec ber-provenance + validator. Generik: tidak tahu kendaraan atau periode.
export type Kind = "M" | "S" | "I" | "F" | "D" | "H" | "H-style" | "gap";
export type SpecValue = { value: number | string | null; kind: Kind; src: string; tol?: number; tol_pct?: number; note?: string };
export type Spec = { id: string; label: string; sources: Record<string, string>; values: Record<string, SpecValue>; [k: string]: unknown };

export function num(spec: Spec, key: string): number {
  const v = spec.values[key];
  if (!v) throw new Error(`spec ${spec.id}: nilai '${key}' tidak ada`);
  if (typeof v.value !== "number") throw new Error(`spec ${spec.id}: '${key}' bukan angka (kind ${v.kind})`);
  return v.value;
}

export type Validation = { ok: boolean; errors: string[]; byKind: Record<string, string[]>; provisional: string[] };

/** Aturan: tiap nilai wajib punya kind; kind selain H/H-style/gap wajib punya src yang terdaftar; gap wajib value null. */
export function validateSpec(spec: Spec): Validation {
  const errors: string[] = [], byKind: Record<string, string[]> = {};
  for (const key of Object.keys(spec.values)) {
    const v = spec.values[key];
    (byKind[v.kind] = byKind[v.kind] || []).push(key);
    if (["M", "S", "I", "F", "D"].indexOf(v.kind) >= 0) {
      const ids = String(v.src).split("/");
      for (const id of ids) if (!spec.sources[id]) errors.push(`${key}: sumber '${id}' tidak terdaftar`);
    }
    if (v.kind === "gap" && v.value !== null) errors.push(`${key}: kind gap harus value null`);
    if (v.kind !== "gap" && v.value === null) errors.push(`${key}: value null tanpa kind gap`);
  }
  const provisional = (byKind["F"] || []).concat(byKind["H"] || []);
  return { ok: errors.length === 0, errors, byKind, provisional };
}
