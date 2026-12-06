// One place for scripts and tests to read the app source, without knowing how it is cut into release segments.
// Segment numbers are an output detail of scripts/build-release.mjs and change whenever the HTML changes size,
// so nothing outside the build and the loader should name a segment. Use these instead:
//   releaseHtml()          the page the loader assembles from the committed segments
//   blockText(id)          the source of the <script>/<style> block with that element id (src/features/<feature>/...)
//   writeBlock(id, text)   replace a block's source; run build-release.mjs and build-release-manifest.mjs afterwards
//   questionBank()         the base QUESTIONS array (src/data/questions.json)
//   blockSource(block)     a block as it goes into the page: data includes (see expandIncludes) filled in
//
// Data includes: a block may hold /*@@DATA:<name>.json@@*/[] (or ...{}) where the page needs a large JSON value. The
// value lives in src/data/<name>.json, written one array item per line so that a change shows up as a small diff;
// the build puts JSON.stringify(JSON.parse(file)) in place of the whole include, so the page gets compact JSON. The
// engine block's question bank is the one include today: const QUESTIONS=/*@@DATA:questions.json@@*/[];
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSegments, joinSegments } from './release-format.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(root, 'src');
export const DATA_DIR = path.join(SRC, 'data');
export const DATA_INCLUDE = /\/\*@@DATA:([a-z0-9][a-z0-9._-]*\.json)@@\*\/(?:\[\]|\{\})/g;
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
/** Fill in the data includes of a block's text (see the header). */
export function expandIncludes(text) {
  return text.replace(DATA_INCLUDE, (_, name) => JSON.stringify(JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'))));
}
/** A block (from blocks()) or block file path, as it goes into the page. */
export const blockSource = (b) => expandIncludes(fs.readFileSync(typeof b === 'string' ? b : b.path, 'utf8'));
/** Write a JSON array to src/data/<name>: one item per line, compact within the line. */
export function writeDataArray(name, items) {
  const text = '[\n' + items.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
}
/** The engine block: the anonymous <script> that opens with `const QUESTIONS=` (after a newline). */
export function engineBlockFile() {
  const hits = blocks().filter((b) => b.tag === 'script' && !b.id && /^\s*const QUESTIONS=/.test(fs.readFileSync(b.path, 'utf8').slice(0, 64)));
  if (hits.length !== 1) throw new Error(`expected one engine block starting with const QUESTIONS=, found ${hits.length}`);
  return hits[0].path;
}
export function questionBank() {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions.json'), 'utf8'));
}
