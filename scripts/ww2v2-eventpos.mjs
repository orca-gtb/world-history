// Hitung posisi layar tiap event (dari scene-math.ts, rumus yang sama dengan Showcase.tsx) -> out/ww2v2-eventpos.json
import { build } from "esbuild"; import { pathToFileURL } from "url"; import fs from "fs";
await build({ entryPoints: ["src/ww2/v2/scene-math.ts"], bundle: true, format: "esm", outfile: "/tmp/scene-math.mjs", logLevel: "error", loader: { ".json": "json" } });
const M = await import(pathToFileURL("/tmp/scene-math.mjs").href); fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/ww2v2-eventpos.json", JSON.stringify(M.eventScreenPos(), null, 1)); console.log(M.eventScreenPos().map((e) => `${e.name} t=${e.t} -> (${Math.round(e.x)},${Math.round(e.y)})`).join("\n"));
