#!/usr/bin/env node
/* Verify that a CSS clean-up left the cascade unchanged, using Chromium's own CSS parser.
     node scripts/check-css-cascade.cjs [base-ref]      (default base: HEAD)
   Reads every <style> block of the page from src/ in the working tree and at base-ref (git), parses each with
   Chromium (CSSStyleSheet.replaceSync), expands shorthands into longhands the way the browser does, and computes for
   every (at-rule context, selector, longhand) the declaration that wins in page order (!important respected). The
   two results must be identical. Also compares @keyframes / @font-face rules. Exit 1 with the differences if not.
   It checks the static cascade only: blocks that JavaScript moves or rewrites are compared as written (the pruning
   tool never edits them), and it cannot see values an older browser would drop (the pruning tool avoids those). */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const base = process.argv[2] || 'HEAD';
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });

function styleBlocks(read, buildJson) {
  return JSON.parse(buildJson).blocks.filter((b) => b.tag === 'style').map((b) => ({ n: b.n, text: read(b.file) }));
}
const now = styleBlocks((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8'), fs.readFileSync(path.join(root, 'src/build.json'), 'utf8'));
const then = styleBlocks((f) => git('show', `${base}:src/${f}`), git('show', `${base}:src/build.json`));

function winners(blocks) {
  // Runs in the page.
  const split = (s) => { const out = []; let depth = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') depth++; if (ch === ')' || ch === ']') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
  const map = {}, other = {};
  for (const b of blocks) {
    const sheet = new CSSStyleSheet();
    try { sheet.replaceSync(b.text); } catch (e) { other['#' + b.n + ' parse'] = String(e); continue; }
    const walk = (rules, ctx) => {
      for (const r of rules) {
        if (r instanceof CSSStyleRule) {
          for (let i = 0; i < r.style.length; i++) {
            const prop = r.style[i], value = r.style.getPropertyValue(prop), imp = r.style.getPropertyPriority(prop) === 'important';
            for (const sel of split(r.selectorText)) {
              const key = ctx + '|' + sel + '|' + prop, cur = map[key];
              if (!cur || !cur.imp || imp) map[key] = { value, imp };
            }
          }
          if (r.cssRules && r.cssRules.length) walk(r.cssRules, ctx + ' & ' + r.selectorText);
        } else if (r.cssRules && !(r instanceof CSSKeyframesRule)) {
          walk(r.cssRules, ctx + ' @' + (r.conditionText !== undefined ? r.constructor.name + ' ' + r.conditionText : r.cssText.slice(0, r.cssText.indexOf('{'))));
        } else {
          const k = ctx + ' ' + r.constructor.name + ' ' + (r.name || r.cssText.slice(0, 80));
          other[k] = r.cssText; // last one wins, as in the page
        }
      }
    };
    walk(sheet.cssRules, '');
  }
  return { map, other };
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!doctype html><title>css</title>');
  const a = await page.evaluate(winners, then), b = await page.evaluate(winners, now);
  await browser.close();
  const diffs = [];
  for (const [kind, x, y] of [['decl', a.map, b.map], ['other', a.other, b.other]]) {
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
      if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) diffs.push(`${kind} ${k}\n   ${base}: ${JSON.stringify(x[k])}\n   now:  ${JSON.stringify(y[k])}`);
    }
  }
  const declsThen = then.reduce((s, x) => s + x.text.length, 0), declsNow = now.reduce((s, x) => s + x.text.length, 0);
  if (diffs.length) { console.error(diffs.slice(0, 40).join('\n')); console.error(`FAIL: ${diffs.length} cascade differences against ${base}`); process.exit(1); }
  console.log(`PASS: cascade identical to ${base} (${Object.keys(b.map).length} winning declarations; CSS ${declsThen} -> ${declsNow} bytes)`);
})().catch((e) => { console.error(e); process.exit(1); });
