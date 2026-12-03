#!/usr/bin/env node
// Runs the repo's scripts/test-* files one by one and prints a summary: passed / failed / needs a browser / timed out.
//
//   npm test                 fast tests only (those that do not start a browser)
//   npm run test:all         every test, including the browser (Playwright) ones
//   node scripts/run-tests.mjs [--all] [--browser] [--timeout 300] [--only name,name] [--json out.json]
//
// A test "needs a browser" when its source uses Playwright. In the fast run those are listed, not started. If Playwright
// is not installed next to the repo, the global npm modules are put on NODE_PATH so `require('playwright')` resolves.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const all = flag('--all'), browserOnly = flag('--browser');
const timeoutS = Number(opt('--timeout', all || browserOnly ? 900 : 120));
const only = opt('--only', '').split(',').filter(Boolean);
const jsonOut = opt('--json', '');

const files = fs.readdirSync(path.join(root, 'scripts'))
  .filter((f) => /^test-.*\.(mjs|cjs|js)$/.test(f))
  .filter((f) => !only.length || only.some((o) => f.includes(o)))
  .sort();
const needsBrowser = (f) => /playwright/.test(fs.readFileSync(path.join(root, 'scripts', f), 'utf8'));

// ES-module tests ignore NODE_PATH, so when Playwright is only installed globally a temporary
// node_modules/playwright link is made for the run and removed afterwards.
let nodePath = process.env.NODE_PATH || '';
let tempLink = null;
try { await import('playwright'); } catch {
  try {
    const g = execSync('npm root -g', { encoding: 'utf8' }).trim();
    nodePath = [nodePath, g].filter(Boolean).join(path.delimiter);
    const link = path.join(root, 'node_modules', 'playwright');
    if (fs.existsSync(path.join(g, 'playwright')) && !fs.existsSync(link)) {
      fs.mkdirSync(path.dirname(link), { recursive: true });
      fs.symlinkSync(path.join(g, 'playwright'), link, 'dir');
      tempLink = link;
    }
  } catch {}
}
const cleanup = () => { if (tempLink) { try { fs.unlinkSync(tempLink); } catch {} tempLink = null; } };
process.on('exit', cleanup);
process.on('SIGINT', () => { cleanup(); process.exit(130); });

function run(file) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(process.execPath, [path.join('scripts', file)], {
      cwd: root, env: { ...process.env, NODE_PATH: nodePath }, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (d) => { out = (out + d).slice(-4000); });
    child.stderr.on('data', (d) => { out = (out + d).slice(-4000); });
    const timer = setTimeout(() => { child.kill('SIGKILL'); resolve({ file, status: 'timeout', ms: Date.now() - t0, tail: out }); }, timeoutS * 1000);
    child.on('close', (code) => { clearTimeout(timer); resolve({ file, status: code === 0 ? 'passed' : 'failed', ms: Date.now() - t0, tail: out }); });
  });
}

const results = [];
for (const f of files) {
  const browser = needsBrowser(f);
  if (browserOnly && !browser) continue;
  if (!all && !browserOnly && browser) { results.push({ file: f, status: 'browser', ms: 0 }); continue; }
  const r = await run(f);
  results.push(r);
  const mark = { passed: 'ok  ', failed: 'FAIL', timeout: 'TIME' }[r.status];
  console.log(`${mark} ${f} (${(r.ms / 1000).toFixed(1)}s)`);
}

const count = (s) => results.filter((r) => r.status === s).length;
console.log('\n--- summary ---');
console.log(`passed: ${count('passed')}  failed: ${count('failed')}  timeout: ${count('timeout')}  needs browser (not run): ${count('browser')}  total: ${results.length}`);
for (const r of results.filter((r) => r.status === 'failed' || r.status === 'timeout')) {
  const last = (r.tail || '').trim().split('\n').filter((l) => !/^\s+at /.test(l)).slice(-3).join(' | ');
  console.log(`  ${r.status.toUpperCase()} ${r.file}: ${last.slice(0, 300)}`);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results.map(({ tail, ...r }) => r), null, 1));
process.exit(count('failed') + count('timeout') ? 1 : 0);
