// The release format, shared by extract-src.mjs and build-release.mjs.
// index.html joins the 67 segments into one HTML document like this (see its loader):
//   html = p[0] + '\n' + p[1] + '\n' + p[2] + ... + p[8] + '\n' + p[9] + '\n' + p[10] + ... + '\n' + p[66]
// i.e. a newline after segments 0, 1 and 8, nothing between 2..8, and a newline between every segment from 9 on.
import fs from 'node:fs';
import path from 'node:path';

export const SEGMENT_DIR = 'release/v9.9.3-direct';
export const SEGMENT_COUNT = 67;
export const segmentName = (i) => 'segment-' + String(i).padStart(2, '0') + '.txt';
/** The text the loader puts after segment i (none after the last). */
export const joinerAfter = (i, n = SEGMENT_COUNT) => (i === n - 1 ? '' : i === 0 || i === 1 || i >= 8 ? '\n' : '');

export function joinSegments(parts) {
  return parts.map((p, i) => p + joinerAfter(i, parts.length)).join('');
}
export function readSegments(root) {
  const parts = [];
  for (let i = 0; i < SEGMENT_COUNT; i++) parts.push(fs.readFileSync(path.join(root, SEGMENT_DIR, segmentName(i)), 'utf8'));
  return parts;
}
/** Cut text into n parts of about equal size, each cut at a newline that the joiner (always '\n') replaces. */
function splitAtNewlines(text, n) {
  const parts = [];
  let at = 0;
  for (let i = 0; i < n; i++) {
    const rest = n - i;
    if (rest === 1) { parts.push(text.slice(at)); break; }
    const target = at + Math.round((text.length - at) / rest);
    let back = text.lastIndexOf('\n', target), fwd = text.indexOf('\n', target);
    if (back < at + 1) back = -1;
    const cut = back < 0 ? fwd : fwd < 0 ? back : target - back <= fwd - target ? back : fwd;
    if (cut < 0) throw new Error('no newline left to cut at');
    parts.push(text.slice(at, cut));
    at = cut + 1;
  }
  return parts;
}

/** The release cut. It follows the loader's joiners: the question bank (the single long line
 *  `const QUESTIONS=[...];` that opens the engine block) fills segments 2..8, which the loader joins without
 *  separators, so it can be cut anywhere; everything before it fills segments 0..1 and everything after it 9..66,
 *  cut at newlines. The result depends only on the HTML. */
export function splitRelease(html, n = SEGMENT_COUNT) {
  if (n !== 67) throw new Error('splitRelease is written for the 67-segment loader');
  const q = html.indexOf('\nconst QUESTIONS=');
  if (q < 0 || html.indexOf('\nconst QUESTIONS=', q + 1) >= 0) throw new Error('expected one question-bank line');
  const e = html.indexOf('\n', q + 1);
  if (e < 0) throw new Error('the question-bank line has no end');
  const bank = html.slice(q + 1, e), size = Math.ceil(bank.length / 7);
  const middle = Array.from({ length: 7 }, (_, i) => bank.slice(i * size, (i + 1) * size));
  const parts = [...splitAtNewlines(html.slice(0, q), 2), ...middle, ...splitAtNewlines(html.slice(e + 1), 58)];
  if (parts.length !== n || parts.some((p) => !p)) throw new Error('internal: empty or missing segment');
  return parts;
}
