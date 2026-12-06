// One place for scripts and tests to read the app source, without knowing how it is cut into release segments.
// Segment numbers are an output detail of scripts/build-release.mjs and change whenever the HTML changes size,
// so nothing outside the build and the loader should name a segment. Use these instead:
//   releaseHtml()          the page the loader assembles from the committed segments
//   blockText(id)          the source of the <script>/<style> block with that element id (src/features/<feature>/...)
//   writeBlock(id, text)   replace a block's source; run build-release.mjs and build-release-manifest.mjs afterwards
//   questionBank()         the base QUESTIONS array (first line of the engine block)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSegments, joinSegments } from './release-format.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(root, 'src');
const build = () => JSON.parse(fs.readFileSync(path.join(SRC, 'build.json'), 'utf8'));

export function releaseHtml() {
  return joinSegments(readSegments(root));
}
export function blockFile(id) {
  const hits = build().blocks.filter((b) => b.id === id);
  if (hits.length !== 1) throw new Error(`src/build.json: expected one block with id ${JSON.stringify(id)}, found ${hits.length}`);
  return path.join(SRC, hits[0].file);
}
/** The block with this number (src/features/<feature>/NNNN-...), for the few blocks that have no element id. */
export function blockFileByNumber(n) {
  const b = build().blocks[n - 1];
  if (!b || b.n !== n) throw new Error(`src/build.json has no block ${n}`);
  return path.join(SRC, b.file);
}
export const blockText = (id) => fs.readFileSync(blockFile(id), 'utf8');
export function writeBlock(id, text) {
  const file = blockFile(id);
  if (fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
}
/** All block files in page order, with their ids (null for anonymous blocks). */
export function blocks() {
  return build().blocks.map((b) => ({ ...b, path: path.join(SRC, b.file) }));
}
/** The engine block: the anonymous <script> that opens with `const QUESTIONS=[...]` (after a newline). */
export function engineBlockFile() {
  const hits = blocks().filter((b) => b.tag === 'script' && !b.id && /^\s*const QUESTIONS=/.test(fs.readFileSync(b.path, 'utf8').slice(0, 64)));
  if (hits.length !== 1) throw new Error(`expected one engine block starting with const QUESTIONS=, found ${hits.length}`);
  return hits[0].path;
}
export function questionBank() {
  const text = fs.readFileSync(engineBlockFile(), 'utf8').replace(/^\s+/, '');
  const line = text.slice(0, text.indexOf('\n'));
  return JSON.parse(line.replace(/^const QUESTIONS=/, '').trim().replace(/;$/, ''));
}
