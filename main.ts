// Deal Lantern — a Black Friday deal finder entry (Node 22, standard library
// only). The site is this directory's app/ folder: plain static files a
// browser opens at app/index.html (ES modules, CSS, no build step), its deals
// held in its own files in app/deals.js: nothing it runs, styles or shows
// loads over the network, and each deal links out to its store. The program
// hands it in: it copies app/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads (your
// screenshots, the first load's files and bytes, and your source), with the
// vendored make.fun library. Leave vendor/makefun-frontend.ts as it is: the
// scorer requires dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Pre-flight: the gate refuses an entry with no screenshots, more than four,
// or any one over 256 KiB, so fail loudly here instead of handing in a
// snapshot the scorer would refuse.
const shotsDir = join(here, "screenshots");
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((f) => !f.startsWith(".")) : [];
if (shots.length < 3 || shots.length > 4) throw new Error(`screenshots/: need 3 or 4 shots, found ${shots.length}`);
for (const shot of shots) {
  const bytes = statSync(join(shotsDir, shot)).size;
  if (bytes > 262144) throw new Error(`screenshots/${shot} is ${bytes} bytes, over the 256 KiB cap`);
  if (bytes === 0) throw new Error(`screenshots/${shot} is empty`);
}

// Pre-flight: a screenshot that is not a whole JPEG or PNG (checked by its
// magic bytes) would fail the gate's screenshots row, so refuse it here.
const MAGIC = { jpg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47] };
for (const shot of shots) {
  const head = [...readFileSync(join(shotsDir, shot)).subarray(0, 4)];
  const isJpg = MAGIC.jpg.every((b, i) => head[i] === b);
  const isPng = MAGIC.png.every((b, i) => head[i] === b);
  if (!isJpg && !isPng) throw new Error(`screenshots/${shot} is not a JPEG or PNG`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`wrote ${out}: app/ + ${shots.length} screenshots (${shots.join(", ")}) + dossier.json (${dossier.length} bytes)`);
