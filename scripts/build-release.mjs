#!/usr/bin/env node
// Build the release segments from src/ (Phase 2).
//   node scripts/build-release.mjs           write release/v9.9.3-direct/segment-*.txt from src/
//   node scripts/build-release.mjs --check   fail if the committed segments are not what src/ builds (CI)
// src/shell.html holds the document with one @@SRC:nnnn@@ placeholder per <script>/<style> block; src/build.json
// lists, in order, which file under src/ fills each placeholder. The joined HTML is cut into the 67 segments the
// loader in index.html expects: with the recorded lengths when the HTML is unchanged; after an edit the committed
// segments keep their cuts and only the edited one changes size (even cuts only as a last resort).
// After a build, run node scripts/build-release-manifest.mjs to refresh the hashes in index.html and sw.js.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SEGMENT_DIR, SEGMENT_COUNT, segmentName, joinSegments, readSegments, splitByLengths, splitEvenly, splitLikeBefore } from './lib/release-format.mjs';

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
  return fs.readFileSync(path.join(SRC, b.file), 'utf8');
});
if (seen.size !== build.blocks.length) throw new Error(`src/build.json lists ${build.blocks.length} blocks, the shell uses ${seen.size}`);

const sha = crypto.createHash('sha256').update(html).digest('hex');
const unchanged = sha === build.htmlSha256;
let how = 'unchanged, same cuts';
let parts;
if (unchanged) parts = splitByLengths(html, build.segmentLengths);
else {
  // Keep the cuts of the committed segments and let the edited segment absorb the size change; cut evenly only if
  // the edit cannot be placed that way.
  const before = readSegments(root);
  parts = splitLikeBefore(joinSegments(before), html, before.map((x) => x.length));
  how = 'changed, same cuts except the edited segment';
  if (!parts) { parts = splitEvenly(html, SEGMENT_COUNT); how = 'changed, re-cut evenly'; }
}
if (joinSegments(parts) !== html) throw new Error('internal: the segments do not join back to the built HTML');

if (check) {
  const current = readSegments(root);
  const same = joinSegments(current) === html;
  if (!same) {
    console.error('FAIL: release segments are not up to date with src/ — run node scripts/build-release.mjs and node scripts/build-release-manifest.mjs');
    process.exit(1);
  }
  console.log(`PASS: segments match src/ (${build.blocks.length} blocks, ${SEGMENT_COUNT} segments)`);
  process.exit(0);
}
for (let i = 0; i < SEGMENT_COUNT; i++) fs.writeFileSync(path.join(root, SEGMENT_DIR, segmentName(i)), parts[i]);
if (!unchanged) {
  build.htmlSha256 = sha;
  build.segmentLengths = parts.map((p) => p.length);
  fs.writeFileSync(path.join(SRC, 'build.json'), JSON.stringify(build, null, 1) + '\n');
}
console.log(`built ${SEGMENT_COUNT} segments from src/ (${how}); now run node scripts/build-release-manifest.mjs`);
