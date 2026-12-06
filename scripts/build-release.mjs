#!/usr/bin/env node
// Build the release segments from src/.
//   node scripts/build-release.mjs           write release/v9.9.3-direct/segment-*.txt from src/
//   node scripts/build-release.mjs --check   fail if the committed segments are not exactly what src/ builds (CI)
// src/shell.html holds the document with one @@SRC:nnnn@@ placeholder per <script>/<style> block; src/build.json
// lists, in order, which file under src/features/ fills each placeholder. The joined HTML is cut into the 67 segments the
// loader in index.html expects.
// The cuts depend only on the HTML (splitRelease in scripts/lib/release-format.mjs), so any edit anywhere in src/ builds the same way, in one step.
// Segment numbers are therefore an output detail: scripts and tests read the source through
// scripts/lib/release-source.mjs, never a numbered segment. The loader re-downloads every segment of a new release
// anyway (its cache is keyed by the BUILD token), so moving cuts costs users nothing.
// After a build, run node scripts/build-release-manifest.mjs to refresh the hashes in index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEGMENT_DIR, SEGMENT_COUNT, segmentName, joinSegments, readSegments, splitRelease } from './lib/release-format.mjs';
import { blockSource, DATA_DIR, DATA_INCLUDE } from './lib/release-source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'src');
const check = process.argv.includes('--check');
const build = JSON.parse(fs.readFileSync(path.join(SRC, 'build.json'), 'utf8'));
const shell = fs.readFileSync(path.join(SRC, 'shell.html'), 'utf8');

const seen = new Set();
const html = shell.replace(/@@SRC:(\d{4})@@/g, (_, d) => {
  const n = Number(d), b = build.blocks[n - 1];
  if (!b || b.n !== n) throw new Error(`placeholder ${d} has no block in src/build.json`);
  if (seen.has(n)) throw new Error(`placeholder ${d} appears twice`);
  seen.add(n);
  return blockSource(path.join(SRC, b.file));
});
if (seen.size !== build.blocks.length) throw new Error(`src/build.json lists ${build.blocks.length} blocks, the shell uses ${seen.size}`);

// Every block lives in src/features/<feature>/NNNN-<name>.js|css (NNNN = its place on the page), and every file there
// is a block: a stray or forgotten file is an error, not silently left out of the page.
const listed = new Set(build.blocks.map((b) => b.file));
for (const b of build.blocks) {
  const m = b.file.match(/^features\/[a-z0-9-]+\/(\d{4})-[^/]+\.(js|css)$/);
  if (!m || Number(m[1]) !== b.n || m[2] !== (b.tag === 'script' ? 'js' : 'css')) throw new Error(`src/build.json: block ${b.n} has an unexpected path ${b.file}`);
}
for (const dir of fs.readdirSync(path.join(SRC, 'features'))) {
  for (const f of fs.readdirSync(path.join(SRC, 'features', dir))) {
    if (!listed.has(`features/${dir}/${f}`)) throw new Error(`src/features/${dir}/${f} is not a block in src/build.json`);
  }
}

// Every file in src/data is used by a data include (see scripts/lib/release-source.mjs), and none is left over.
const used = new Set();
for (const b of build.blocks) for (const m of fs.readFileSync(path.join(SRC, b.file), 'utf8').matchAll(DATA_INCLUDE)) used.add(m[1]);
for (const f of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) if (!used.has(f)) throw new Error(`src/data/${f} is not used by any block`);
if (html.includes('@@DATA:')) throw new Error('a data include was not filled in (expected /*@@DATA:<name>.json@@*/[] or {})');

const parts = splitRelease(html, SEGMENT_COUNT);
if (joinSegments(parts) !== html) throw new Error('internal: the segments do not join back to the built HTML');

if (check) {
  const current = readSegments(root);
  const stale = parts.map((p, i) => (p === current[i] ? null : i)).filter((i) => i !== null);
  if (stale.length) {
    const same = joinSegments(current) === html;
    console.error(`FAIL: release segments ${JSON.stringify(stale)} are not what src/ builds` +
      (same ? ' (same page, older cuts)' : ' (the page differs from src/)') +
      ' — run node scripts/build-release.mjs and node scripts/build-release-manifest.mjs');
    process.exit(1);
  }
  console.log(`PASS: segments match src/ (${build.blocks.length} blocks, ${SEGMENT_COUNT} segments)`);
  process.exit(0);
}
let changed = 0;
for (let i = 0; i < SEGMENT_COUNT; i++) {
  const file = path.join(root, SEGMENT_DIR, segmentName(i));
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== parts[i]) { fs.writeFileSync(file, parts[i]); changed++; }
}
console.log(`built ${SEGMENT_COUNT} segments from src/ (${changed} changed); now run node scripts/build-release-manifest.mjs`);
