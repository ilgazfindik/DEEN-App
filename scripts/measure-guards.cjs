#!/usr/bin/env node
/* Measure the "guards" (Mimari 3. adım, JS): which MutationObserver / setInterval callbacks in the page ever change
   the DOM while the app is used.
     node scripts/measure-guards.cjs [--langs tr,en,ar] [--out qa-guards.json]
   Every observer and interval callback is wrapped (init script, the app is not modified). A second, private
   MutationObserver watches the whole document; its takeRecords() right before and right after each callback gives
   exactly the DOM changes that callback made; work it defers with setTimeout, requestAnimationFrame or queueMicrotask
   counts as its own (promise callbacks do not). Rewriting a value that is already there does not count. Callbacks are matched to src/ blocks by their source
   text. The flows: home, three lessons played to the end (right and wrong answers, so every question type and the
   feedback/result screens render), the Quran hub with its buttons, profile, market, settings, Premium.
   A guard that is created but never writes in any flow is a candidate for retirement; one that writes shows what
   it still repairs. Not a pass/fail test. */
const shiftClock = require('./lib/shift-clock.cjs');
const { chromium } = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const argVal = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANGS = (argVal('--langs') || 'tr,en,ar').split(',');
const OUT = argVal('--out');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain', '.mp3': 'audio/mpeg', '.webm': 'video/webm' };
const server = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); res.end(b); });
});

function seed(lang) {
  if (sessionStorage.getItem('mg-seeded')) return; sessionStorage.setItem('mg-seeded', '1');
  localStorage.clear();
  localStorage.setItem('deen_app_language_v1', lang);
  localStorage.setItem('deen_paywall_onboard_v1', '1');
  localStorage.setItem('deen_v4_1_state', JSON.stringify({ onboarded: true, energy: 30, xp: 640, streak: 4,
    streakMeta: { currentStreak: 4, longestStreak: 6, lastStudyDate: '2026-06-14' }, history: [{ at: 1781168400000, xp: 45, unit: 'U01' }],
    profile: { name: 'Ayşe', companion: 'cat' }, settings: { language: lang, onboardingLanguageConfirmed: true }, completed: [], mistakes: [] }));
}

function instrument() {
  if (window.__mg) return;
  const MO = window.MutationObserver, SI = window.setInterval, ST = window.setTimeout, RAF = window.requestAnimationFrame, QM = window.queueMicrotask;
  const stats = {};
  window.__mg = stats;
  let G = null, cur = null; // cur: the guard whose callback (or work it deferred) is running now
  const watchAll = () => {
    if (!G) G = new MO(() => {});
    try { G.observe(document, { subtree: true, childList: true, attributes: true, characterData: true, attributeOldValue: true, characterDataOldValue: true }); } catch (_) {}
  };
  const src = (fn) => { try { return String(fn); } catch (_) { return '?'; } };
  const where = () => location.hash + document.querySelector('.screen.active, section.active')?.id;
  // Run fn as part of guard s and count the real DOM changes it makes. Rewriting an attribute or text with the value it
  // already had is recorded by the observer but changes nothing, so it does not count.
  function measured(s, fn, self, args, deferred) {
    watchAll(); G.takeRecords();
    const prev = cur; cur = s;
    if (!deferred) s.calls++;
    const t0 = performance.now();
    try { return fn.apply(self, args); } finally {
      s.ms += performance.now() - t0;
      cur = prev;
      const recs = G.takeRecords().filter((r) => r.type === 'childList' ||
        (r.type === 'attributes' ? r.oldValue !== r.target.getAttribute(r.attributeName) : r.oldValue !== r.target.data));
      if (recs.length) {
        s.writing++; s.records += recs.length; if (deferred) s.deferredWrites++;
        if (s.samples.length < 4) {
          const r = recs[0], t = r.target, tag = t && (t.nodeType === 1 ? t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + (t.className && typeof t.className === 'string' ? '.' + t.className.trim().split(/\s+/).slice(0, 2).join('.') : '') : t && t.nodeName);
          s.samples.push((deferred ? 'later ' : '') + r.type + (r.attributeName ? ':' + r.attributeName : '') + ' ' + tag + ' (' + where() + ')');
        }
      }
    }
  }
  function wrap(kind, fn) {
    const text = src(fn), k = kind + '|' + text.slice(0, 400);
    const s = stats[k] || (stats[k] = { kind, src: text.slice(0, 4000), created: 0, calls: 0, writing: 0, records: 0, deferredWrites: 0, ms: 0, samples: [] });
    s.created++;
    return function (...a) { return measured(s, fn, this, a, false); };
  }
  // Work a guard defers (setTimeout / requestAnimationFrame / queueMicrotask scheduled while it runs) belongs to it.
  const carry = (fn) => { if (!cur || typeof fn !== 'function') return fn; const s = cur; return function (...a) { return measured(s, fn, this, a, true); }; };
  window.MutationObserver = class extends MO { constructor(cb) { super(wrap('observer', cb)); } };
  window.setInterval = function (fn, ms, ...a) { return typeof fn === 'function' ? SI.call(window, wrap('interval', fn), ms, ...a) : SI.call(window, fn, ms, ...a); };
  window.setTimeout = function (fn, ms, ...a) { return ST.call(window, carry(fn), ms, ...a); };
  if (RAF) window.requestAnimationFrame = function (fn) { return RAF.call(window, carry(fn)); };
  if (QM) window.queueMicrotask = function (fn) { return QM.call(window, carry(fn)); };
}

async function flows(page, lang, log) {
  const w = (ms) => page.waitForTimeout(ms);
  const step = async (name, fn) => { try { await fn(); log.push('ok ' + name); } catch (e) { log.push('ERR ' + name + ': ' + e.message.split('\n')[0]); } };
  const closeAll = () => page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (_) {} }); document.querySelectorAll('.sub-sheet,.ds-ntf-ask,.mko').forEach((e) => e.remove()); });
  await step('home', async () => { await closeAll(); await page.evaluate(() => navigate('learnScreen')); await w(1500); });
  for (const stage of [0, 7, 19]) {
    await step('lesson ' + stage, async () => {
      await page.evaluate((i) => { state.energy = 30; const s = STAGES[Math.min(i, STAGES.length - 1)]; startStage(s.id); }, stage);
      for (let k = 0; k < 30; k++) { await w(400); const s = await page.evaluate(() => { const b = document.querySelector('.v910-overlay .v910-card-button'); if (b) { b.click(); return 'intro'; } return document.querySelector('#answerArea .option,#answerArea button,#answerArea input') ? 'ready' : 'wait'; }); if (s === 'ready') break; }
      await page.evaluate(async () => {
        const w = (ms) => new Promise((r) => setTimeout(r, ms));
        for (let i = 0; i < 40 && document.getElementById('quizView')?.style.display !== 'none'; i++) {
          const q = session.questions[session.index]; if (!q) break;
          await w(500);
          try { completeQuestion(i % 3 !== 1, q); } catch (e) {}
          await w(600);
          try { nextQuestion(); } catch (e) {}
        }
      });
      await w(3000); await closeAll(); await page.evaluate(() => navigate('learnScreen')); await w(1000);
    });
  }
  await step('quran hub', async () => {
    await page.evaluate(() => navigate('leagueScreen')); await w(2500);
    const n = await page.evaluate(() => [...document.querySelectorAll('#leagueScreen button, #leagueScreen [role=button], #leagueScreen [data-qia-nav] *')].filter((b) => b.offsetParent).length);
    for (let i = 0; i < Math.min(n, 40); i++) {
      await page.evaluate((i) => { const bs = [...document.querySelectorAll('#leagueScreen button, #leagueScreen [role=button], #leagueScreen [data-qia-nav] *')].filter((b) => b.offsetParent); bs[i]?.click(); }, i);
      await w(700); await closeAll(); await page.evaluate(() => { if (!document.getElementById('leagueScreen')?.classList.contains('active')) navigate('leagueScreen'); }); await w(300);
    }
  });
  await step('profile', async () => { await closeAll(); await page.evaluate(() => navigate('profileScreen')); await w(2000); });
  await step('market', async () => { await page.evaluate(() => navigate('marketScreen')); await w(2000); });
  await step('settings', async () => { await page.evaluate(() => settingsPanel()); await w(1500); await closeAll(); });
  await step('premium', async () => { await page.evaluate(() => window.DEEN_SUBSCRIBE?.open?.()); await w(1500); await closeAll(); });
  await step('home again', async () => { await page.evaluate(() => navigate('learnScreen')); await w(2000); });
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + server.address().port + '/index.html';
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const blocks = JSON.parse(fs.readFileSync(path.join(root, 'src/build.json'), 'utf8')).blocks.filter((b) => b.tag === 'script')
    .map((b) => ({ n: b.n, id: b.id, file: b.file, text: fs.readFileSync(path.join(root, 'src', b.file), 'utf8') }));
  let assets = ''; for (const d of ['assets/design', 'assets/i18n']) for (const f of fs.readdirSync(path.join(root, d))) if (f.endsWith('.js')) assets += '\n/*FILE ' + d + '/' + f + '*/\n' + fs.readFileSync(path.join(root, d, f), 'utf8');
  const total = {}, logs = {};
  for (const lang of LANGS) {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: 'block', locale: lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'tr-TR', timezoneId: 'Europe/Istanbul' });
    await ctx.addInitScript(shiftClock, new Date('2026-06-15T09:00:00Z').getTime());
    await ctx.addInitScript(seed, lang);
    await ctx.addInitScript(instrument);
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForSelector('.navbtn', { timeout: 120000 });
    await page.waitForTimeout(4000);
    const log = []; await flows(page, lang, log);
    const stats = await page.evaluate(() => window.__mg || null);
    if (!stats) throw new Error('instrumentation did not survive the loader (window.__mg missing)');
    for (const [k, s] of Object.entries(stats)) {
      const t = total[k] || (total[k] = { ...s, created: 0, calls: 0, writing: 0, records: 0, ms: 0, samples: [], langs: {} });
      t.created += s.created; t.calls += s.calls; t.ms = (t.ms || 0) + s.ms; t.writing += s.writing; t.records += s.records; t.deferredWrites = (t.deferredWrites || 0) + s.deferredWrites; t.samples.push(...s.samples.slice(0, 2).map((x) => lang + ' ' + x)); t.langs[lang] = s.writing;
    }
    logs[lang] = { log, pageErrors: errors.length };
    await ctx.close();
  }
  await browser.close(); server.close();
  // Attribute each callback to the src block (or asset file) whose text contains it.
  const rows = Object.values(total).map((s) => {
    const probe = s.src.slice(0, 300);
    const inBlocks = blocks.filter((b) => b.text.includes(probe)).map((b) => '#' + b.n + ' ' + (b.id || b.file));
    let where = inBlocks.join(', ');
    if (!where) { const i = assets.indexOf(probe); if (i >= 0) where = assets.slice(assets.lastIndexOf('/*FILE ', i) + 7, assets.indexOf('*/', assets.lastIndexOf('/*FILE ', i))); }
    return { where: where || '(not found)', kind: s.kind, created: s.created, calls: s.calls, ms: Math.round(s.ms * 10) / 10, writing: s.writing, deferredWrites: s.deferredWrites, records: s.records, langs: s.langs, samples: s.samples.slice(0, 4), src: s.src.slice(0, 160).replace(/\s+/g, ' ') };
  }).sort((a, b) => a.where.localeCompare(b.where, 'en', { numeric: true }));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ logs, rows }, null, 1));
  console.log(JSON.stringify(logs));
  for (const r of rows) console.log(`${r.writing ? 'WRITES' : (r.calls ? 'idle  ' : 'never ')} ${r.kind.padEnd(8)} calls=${String(r.calls).padStart(5)} writing=${String(r.writing).padStart(4)} records=${String(r.records).padStart(5)} ms=${String(Math.round(r.ms)).padStart(5)}  ${r.where}`);
})().catch((e) => { console.error(e); process.exit(1); });
