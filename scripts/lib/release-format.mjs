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
/** Cut the joined HTML back into segments of the given lengths (the joiners between them are checked and dropped). */
export function splitByLengths(html, lengths) {
  const parts = [];
  let at = 0;
  lengths.forEach((len, i) => {
    parts.push(html.slice(at, at + len));
    at += len;
    const j = joinerAfter(i, lengths.length);
    if (html.slice(at, at + j.length) !== j) throw new Error(`segment ${i}: expected the joiner after it`);
    at += j.length;
  });
  if (at !== html.length) throw new Error('the joined HTML is longer than the recorded segment lengths');
  return parts;
}
/** Cut the joined HTML into SEGMENT_COUNT segments of about equal size. Where the loader adds a newline after a
 *  segment, the cut is made at a newline in the HTML and that newline becomes the joiner. */
export function splitEvenly(html, n = SEGMENT_COUNT) {
  const parts = [];
  let at = 0;
  for (let i = 0; i < n; i++) {
    const rest = n - i;
    if (rest === 1) { parts.push(html.slice(at)); break; }
    const target = at + Math.round((html.length - at) / rest);
    const j = joinerAfter(i, n);
    let cut = target;
    if (j === '\n') {
      let back = html.lastIndexOf('\n', target), fwd = html.indexOf('\n', target);
      if (back < at + 1) back = -1;
      cut = back < 0 ? fwd : fwd < 0 ? back : target - back <= fwd - target ? back : fwd;
      if (cut < 0) throw new Error('no newline left to cut at');
    }
    parts.push(html.slice(at, cut));
    at = cut + j.length;
  }
  return parts;
}

/** Cut the new joined HTML like the old one: segments before and after the edit keep their length, the segment that
 *  holds the edit grows or shrinks by the difference. Returns null when the edit crosses a segment boundary in a way
 *  that cannot be kept (the caller then cuts evenly). */
export function splitLikeBefore(oldHtml, newHtml, oldLengths) {
  let p = 0;
  const max = Math.min(oldHtml.length, newHtml.length);
  while (p < max && oldHtml.charCodeAt(p) === newHtml.charCodeAt(p)) p++;
  const delta = newHtml.length - oldHtml.length;
  // segment that holds position p in the old HTML
  let start = 0, k = 0;
  for (; k < oldLengths.length; k++) {
    const end = start + oldLengths[k] + joinerAfter(k, oldLengths.length).length;
    if (p < end || k === oldLengths.length - 1) break;
    start = end;
  }
  const lengths = oldLengths.slice();
  lengths[k] += delta;
  if (lengths[k] < 0) return null;
  try { return splitByLengths(newHtml, lengths); } catch { return null; }
}
