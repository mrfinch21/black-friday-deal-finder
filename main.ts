// DealHound — the handover program (Node 22, standard library only).
// The site is plain static files in app/ (opened at app/index.html, no build
// step, no network request); its 46 deals live in app/data.js, checked at
// their stores on 27 November 2026. This program copies app/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json — the summary the grader reads (the screenshots, the
// first load's files and bytes, and the site's source) — with the vendored
// make.fun library. vendor/makefun-frontend.ts is left exactly as the kit
// shipped it: the scorer requires dossier.json to be byte for byte what its
// own copy of the library writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Pre-flight self-check: the scorer refuses more than 4 screenshots or any
// over 256 KiB, so catch that here with a plain error instead of handing in
// an entry the gate would reject.
const shotFiles = readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.'));
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`DealHound: expected 3-4 screenshots, found ${shotFiles.length}`);
}
for (const f of shotFiles) {
  const bytes = statSync(join(out, 'screenshots', f)).size;
  if (bytes > 262144) throw new Error(`DealHound: screenshot ${f} is ${bytes} bytes, over the 256 KiB cap`);
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the rest refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files — app/ counts beside /output's own 1000-entry
// cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Read the dossier back and report its size, so a failed write is caught
// here instead of at the scorer.
const dossierBytes = readFileSync(join(out, 'dossier.json')).length;
const shotCount = readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.')).length;
console.log(`DealHound: dossier ${dossierBytes} bytes, ${shotCount} screenshots, app/ + dossier.json written to ${out}`);
