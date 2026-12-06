#!/usr/bin/env node
// Remove CSS declarations that a later block always overrides (Mimari 3. adım).
//   node scripts/prune-overridden-css.mjs <feature> [--write]
// Without --write it only reports. <feature> is a folder under src/features/ (or "all"): only declarations in those
// blocks are removed; the overriding declaration may be in any later block.
//
// A declaration D in block A is removed only when, for EVERY selector of its rule, a later block B (B after A on the
// page) has a declaration W with the same at-rule context, the same selector text and the same property, and
//   - W wins over D: D is not !important, or W is;
//   - neither A nor B is a block that JavaScript touches by id (moved, disabled, rewritten: see TOUCHED below), because
//     then the page order or presence of the block is not the build order;
//   - W's value is not something an older browser may drop (dvh, env(), clamp(), color-mix(), vendor prefixes ...),
//     where D could be the fallback that older devices still use — unless D and W have the same value.
// Rules and at-rules left empty are removed too. Everything else stays byte for byte (postcss keeps the raws).
// Check the result with scripts/test-css-cascade.cjs, which recomputes the winners with Chromium's own parser.
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import { blocks, root } from './lib/release-source.mjs';

const feature = process.argv[2];
const write = process.argv.includes('--write');
if (!feature) { console.error('usage: node scripts/prune-overridden-css.mjs <feature|all> [--write]'); process.exit(2); }

const all = blocks();
const styles = all.filter((b) => b.tag === 'style');

// Style blocks whose id appears in JavaScript (page blocks, assets, the loader): their order or presence can change at
// run time, so they are never pruned and never count as the overriding block.
let js = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const b of all.filter((x) => x.tag === 'script')) js += fs.readFileSync(b.path, 'utf8');
for (const dir of ['assets/design', 'assets/i18n']) {
  for (const f of fs.readdirSync(path.join(root, dir))) if (f.endsWith('.js')) js += fs.readFileSync(path.join(root, dir, f), 'utf8');
}
const TOUCHED = new Set(styles.filter((b) => b.id && js.includes(b.id)).map((b) => b.n));

const RISKY = /\b\d*\.?\d+(dvh|svh|lvh|dvw|svw|lvw|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)\b|\benv\(|\bclamp\(|\bmin\(|\bmax\(|color-mix\(|\boklch\(|\boklab\(|\blch\(|\blab\(|-webkit-|-moz-|-ms-|\bfit-content\b|\bmax-content\b|\bmin-content\b|\bstretch\b|\bsubgrid\b|\bmasonry\b/i;
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const ctxOf = (node) => {
  const parts = [];
  for (let p = node.parent; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule') parts.unshift('@' + p.name + ' ' + norm(p.params));
  return parts.join(' ');
};
const inKeyframes = (node) => { for (let p = node.parent; p; p = p.parent) if (p.type === 'atrule' && /keyframes$|^font-face$|^page$|^property$/i.test(p.name)) return true; return false; };

const parsed = new Map(); // block n -> postcss root
const index = new Map(); // ctx|sel|prop -> [{n, imp, value}]
for (const b of styles) {
  let ast;
  try { ast = postcss.parse(fs.readFileSync(b.path, 'utf8'), { from: b.path }); } catch (e) { console.warn(`skip #${b.n} (${b.file}): ${e.message}`); continue; }
  parsed.set(b.n, ast);
  ast.walkDecls((d) => {
    if (d.parent.type !== 'rule' || inKeyframes(d)) return;
    const ctx = ctxOf(d.parent);
    for (const sel of d.parent.selectors.map(norm)) {
      const key = ctx + '|' + sel + '|' + d.prop.toLowerCase();
      if (!index.has(key)) index.set(key, []);
      index.get(key).push({ n: b.n, imp: !!d.important, value: norm(d.value) });
    }
  });
}

const targets = styles.filter((b) => (feature === 'all' || b.file.startsWith(`features/${feature}/`)) && parsed.has(b.n) && !TOUCHED.has(b.n));
let removed = 0, kept = 0;
const report = [];
for (const b of targets) {
  const ast = parsed.get(b.n);
  const before = ast.toString();
  let n = 0;
  ast.walkDecls((d) => {
    if (d.parent.type !== 'rule' || inKeyframes(d)) return;
    const ctx = ctxOf(d.parent), prop = d.prop.toLowerCase(), value = norm(d.value);
    const dead = d.parent.selectors.map(norm).every((sel) => (index.get(ctx + '|' + sel + '|' + prop) || []).some((w) =>
      w.n > b.n && !TOUCHED.has(w.n) && (!d.important || w.imp) && (w.value === value || !RISKY.test(w.value))));
    if (dead) { d.remove(); n++; } else kept++;
  });
  if (!n) continue;
  // Drop rules, then at-rules, that the removal left empty (a rule with only comments counts as empty).
  ast.walkRules((r) => { if (!r.nodes.some((x) => x.type === 'decl')) r.remove(); });
  ast.walkAtRules((a) => { if (a.nodes && !a.nodes.some((x) => x.type !== 'comment')) a.remove(); });
  removed += n;
  const after = ast.toString();
  report.push(`#${b.n} ${b.file}: ${n} declarations, ${before.length - after.length} bytes`);
  if (write) fs.writeFileSync(b.path, after);
}
console.log(report.join('\n'));
console.log(`${feature}: ${removed} overridden declarations ${write ? 'removed' : 'removable'} in ${report.length} blocks (${kept} kept; ${TOUCHED.size} JS-touched style blocks left alone)`);
