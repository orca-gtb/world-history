// node lab/v4/scenes/vbevents.mjs → longform/villers-bocage/events.json (waktu kejadian untuk mix audio)
import { build } from "esbuild"; import { writeFileSync, rmSync } from "fs"; import { createRequire } from "module";
const req = createRequire(import.meta.url), f = `/tmp/claude-0/vbev-${process.pid}.cjs`;
await build({ entryPoints: ["lab/v4/scenes/vbfilm.tsx"], bundle: true, platform: "node", format: "cjs", jsx: "automatic", outfile: f, logLevel: "error", loader: { ".json": "json" } });
req(f); rmSync(f, { force: true });
const ev = { ...globalThis.VBF.events(), shots: globalThis.VBF.shots() };
writeFileSync("longform/villers-bocage/events.json", JSON.stringify(ev, null, 1)); console.log(JSON.stringify(ev));
