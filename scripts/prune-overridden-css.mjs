#!/usr/bin/env node
// Remove CSS declarations from chosen src/ style blocks when a LATER style block declares the same property for the
// exact same selector in the same @media/@supports context (same specificity and later in the document, so the later
// one always wins; an !important declaration is only removed when the later one is !important too). Rules left with
// no declarations are dropped. Everything else in the file is kept byte for byte.
//   node scripts/prune-overridden-css.mjs [--dry] <block number> ...
// Rules whose body contains a url(...) with ';' or a quoted ';' are skipped (no risk of splitting them wrongly).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = JSON.parse(fs.readFileSync(path.join(root, 'src/build.json'), 'utf8'));
const dry = process.argv.includes('--dry');
const targets = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);

// Walk a stylesheet and report every rule: {ctx, selectors, bodyStart, bodyEnd, ruleStart}
function rules(text) {
  const out = [], stack = [];
  let i = 0, headStart = 0;
  const skipComment = () => { const e = text.indexOf('*/', i + 2); i = e < 0 ? text.length : e + 2; };
  while (i < text.length) {
    if (text.startsWith('/*', i)) { skipComment(); continue; }
    const ch = text[i];
    if (ch === '"' || ch === "'") { const e = text.indexOf(ch, i + 1); i = e < 0 ? text.length : e + 1; continue; }
    if (ch === '{') {
      const head = text.slice(headStart, i).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (head.startsWith('@')) { stack.push(head); i++; headStart = i; continue; }
      // find matching } (no nesting inside a style rule)
      let j = i + 1;
      while (j < text.length && text[j] !== '}') { if (text.startsWith('/*', j)) { const e = text.indexOf('*/', j + 2); j = e < 0 ? text.length : e + 2; continue; } j++; }
      out.push({ ctx: stack.join(' '), selectors: head.split(',').map((s) => s.trim().replace(/\s+/g, ' ')), ruleStart: headStart, bodyStart: i + 1, bodyEnd: j });
      i = j + 1; headStart = i; continue;
    }
    if (ch === '}') { stack.pop(); i++; headStart = i; continue; }
    if (ch === ';' && !stack.length) { headStart = i + 1; }
    i++;
  }
  return out;
}
const decls = (body) => body.split(';').map((d) => { const k = d.indexOf(':'); return k < 0 ? null : { raw: d, prop: d.slice(0, k).replace(/\/\*[\s\S]*?\*\//g, '').trim().toLowerCase(), imp: /!important/i.test(d.slice(k)) }; });

// Later declarations: key ctx|selector|prop -> best importance seen after each block
const styles = build.blocks.filter((b) => b.tag === 'style');
const text = new Map(styles.map((b) => [b.n, fs.readFileSync(path.join(root, 'src', b.file), 'utf8')]));
const laterIndex = (n) => {
  const m = new Map();
  for (const b of styles) if (b.n > n) for (const r of rules(text.get(b.n))) {
    if (/keyframes|font-face/.test(r.ctx)) continue;
    for (const d of decls(text.get(b.n).slice(r.bodyStart, r.bodyEnd))) if (d && d.prop) for (const s of r.selectors) {
      const k = r.ctx + '|' + s + '|' + d.prop; m.set(k, (m.get(k) || false) || d.imp);
    }
  }
  return m;
};

let removedTotal = 0;
for (const n of targets) {
  const b = build.blocks[n - 1];
  if (!b || b.tag !== 'style') { console.error(`#${n} is not a style block`); process.exit(1); }
  const later = laterIndex(n);
  let src = text.get(n), removed = 0;
  const edits = [];
  for (const r of rules(src)) {
    if (/keyframes|font-face/.test(r.ctx)) continue;
    const body = src.slice(r.bodyStart, r.bodyEnd);
    if (/url\([^)]*;|"[^"]*;[^"]*"|'[^']*;[^']*'/.test(body)) continue;
    const parts = decls(body);
    // a declaration is dead only if it is overridden for EVERY selector of the rule
    const keep = parts.map((d) => {
      if (!d || !d.prop) return true;
      const dead = r.selectors.every((s) => { const k = r.ctx + '|' + s + '|' + d.prop; return later.has(k) && (!d.imp || later.get(k)); });
      if (dead) removed++;
      return !dead;
    });
    if (keep.every(Boolean)) continue;
    const segs = body.split(';');
    const kept = segs.filter((_, i) => keep[i] !== false);
    const left = kept.join(';');
    if (!left.replace(/\/\*[\s\S]*?\*\//g, '').replace(/[\s;]/g, '')) edits.push([r.ruleStart, r.bodyEnd + 1, '']);
    else edits.push([r.bodyStart, r.bodyEnd, left]);
  }
  for (const [a, z, rep] of edits.sort((x, y) => y[0] - x[0])) src = src.slice(0, a) + rep + src.slice(z);
  src = src.replace(/\n{3,}/g, '\n\n');
  removedTotal += removed;
  console.log(`#${n} ${b.id}: ${removed} overridden declarations removed, ${edits.filter((e) => e[2] === '').length} empty rules dropped`);
  if (!dry) fs.writeFileSync(path.join(root, 'src', b.file), src);
}
console.log(`${dry ? '(dry run) ' : ''}removed ${removedTotal} declarations`);
