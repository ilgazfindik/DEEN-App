#!/usr/bin/env node
// Phase 3 report: where the blocks in src/ undo or overwrite each other.   node scripts/analyze-chains.mjs
// Writes docs/faz3-zincirler.md with
//  - CSS: for every (media context, selector, property) declared in more than one block, the later block wins (same
//    selector, so same specificity; an !important earlier rule only loses to a later !important). Per block: how many
//    of its declarations are overridden later, and blocks whose declarations are ALL overridden ("fully dead");
//  - JS: global functions (window.X = ... or a top-level function X()) defined or wrapped by more than one block, with
//    the chain in load order; wrappers that call the previous one (const base = window.X) are marked;
//  - guards: blocks that keep correcting the page with MutationObserver / setInterval, and what they observe;
//  - the named chain from the brief (v9921, v9931, v9933, v9934, v9937) in detail.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = JSON.parse(fs.readFileSync(path.join(root, 'src/build.json'), 'utf8'));
const read = (b) => fs.readFileSync(path.join(root, 'src', b.file), 'utf8');
const label = (b) => `#${b.n} \`${b.id || '(kimliksiz)'}\``;

// ---------- CSS ----------
function parseCss(text) {
  const out = []; // {ctx, sel, prop, imp}
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const stack = [];
  let i = 0, buf = '';
  while (i < text.length) {
    const ch = text[i];
    if (ch === '{') {
      const head = buf.trim(); buf = '';
      if (head.startsWith('@')) { stack.push({ at: head }); i++; continue; }
      const end = text.indexOf('}', i);
      if (end < 0) break;
      const body = text.slice(i + 1, end);
      const ctx = stack.map((s) => s.at).join(' ');
      if (!/^@(keyframes|font-face)/.test(ctx) && !/@(-webkit-)?keyframes/.test(ctx)) {
        for (const sel of head.split(',').map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean)) {
          for (const decl of body.split(';')) {
            const k = decl.indexOf(':'); if (k < 0) continue;
            const prop = decl.slice(0, k).trim().toLowerCase(); if (!prop || /[{}]/.test(prop)) continue;
            out.push({ ctx, sel, prop, imp: /!important/i.test(decl.slice(k)) });
          }
        }
      }
      i = end + 1; continue;
    }
    if (ch === '}') { stack.pop(); buf = ''; i++; continue; }
    buf += ch; i++;
  }
  return out;
}
const cssBlocks = build.blocks.filter((b) => b.tag === 'style');
const declIndex = new Map(); // key -> [{n, imp}]
const perBlock = new Map();
for (const b of cssBlocks) {
  const decls = parseCss(read(b));
  perBlock.set(b.n, { b, total: decls.length, over: 0, by: new Map() });
  for (const d of decls) {
    const key = d.ctx + '|' + d.sel + '|' + d.prop;
    if (!declIndex.has(key)) declIndex.set(key, []);
    declIndex.get(key).push({ n: b.n, imp: d.imp });
  }
}
for (const list of declIndex.values()) {
  for (let a = 0; a < list.length; a++) {
    const winner = list.slice(a + 1).find((l) => l.n !== list[a].n && (!list[a].imp || l.imp));
    if (winner) { const pb = perBlock.get(list[a].n); pb.over++; pb.by.set(winner.n, (pb.by.get(winner.n) || 0) + 1); }
  }
}
const cssRows = [...perBlock.values()].filter((r) => r.total).sort((x, y) => y.over / y.total - x.over / x.total || y.over - x.over);
const dead = cssRows.filter((r) => r.over === r.total);

// ---------- JS ----------
const jsBlocks = build.blocks.filter((b) => b.tag === 'script');
const globals = new Map(); // name -> [{n, wraps}]
for (const b of jsBlocks) {
  const t = read(b);
  const names = new Map();
  for (const m of t.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) names.set(m[1], names.get(m[1]) || false);
  if (!/^\s*\(?\s*(\(\s*\)\s*=>|function\s*\()/.test(t)) for (const m of t.matchAll(/^function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) names.set(m[1], names.get(m[1]) || false);
  for (const m of t.matchAll(/(?:const|let|var)\s+[\w$]+\s*=\s*(?:window\.)?([A-Za-z_$][\w$]*)\s*[;,]/g)) if (names.has(m[1])) names.set(m[1], true);
  for (const [n, wraps] of names) { if (!globals.has(n)) globals.set(n, []); globals.get(n).push({ n: b.n, wraps }); }
}
const chains = [...globals.entries()].filter(([name, l]) => l.length > 1 && !/^__/.test(name)).sort((a, b) => b[1].length - a[1].length);
const byN = new Map(build.blocks.map((b) => [b.n, b]));

// ---------- guards ----------
const guards = [];
for (const b of jsBlocks) {
  const t = read(b);
  const mo = (t.match(/new MutationObserver/g) || []).length, si = (t.match(/setInterval\(/g) || []).length;
  if (!mo && !si) continue;
  const targets = [...t.matchAll(/\.observe\(\s*([^,)]{1,60})/g)].map((m) => m[1].trim()).slice(0, 3);
  const subtree = /subtree\s*:\s*true/.test(t);
  guards.push({ b, mo, si, targets, subtree });
}

// ---------- named chain ----------
const NAMED = ['v9921', 'v9931', 'v9933', 'v9934', 'v9937'];
const named = build.blocks.filter((b) => b.id && NAMED.some((v) => b.id.includes(v)));

// ---------- write ----------
let md = `# Faz 3 raporu: katman zincirleri\n\nÜreten: \`node scripts/analyze-chains.mjs\` (yalnızca okur, kod değiştirmez). Blok numaraları \`src/build.json\` sırasıdır (yüklenme sırası).\n\n`;
md += `## Özet\n\n`;
const totalDecl = cssRows.reduce((a, r) => a + r.total, 0), totalOver = cssRows.reduce((a, r) => a + r.over, 0);
md += `- **CSS:** ${cssBlocks.length} stil bloğunda ${totalDecl} bildirim; bunların **${totalOver}'i (${((totalOver / totalDecl) * 100).toFixed(0)}%) sonraki bir blok tarafından aynı seçici ve özellikle eziliyor**. Bildirimlerinin tamamı ezilen (tamamen ölü) blok: **${dead.length}**.\n`;
md += `- **JS:** ${chains.length} global fonksiyon birden fazla blokta tanımlanıyor ya da sarılıyor (en uzun zincir: \`${chains[0]?.[0]}\`, ${chains[0]?.[1].length} blok).\n`;
md += `- **Guard'lar:** ${guards.length} blok sayfayı sürekli izleyip düzeltiyor (${guards.reduce((a, g) => a + g.mo, 0)} MutationObserver, ${guards.reduce((a, g) => a + g.si, 0)} setInterval); ${guards.filter((g) => g.subtree).length} tanesi tüm alt ağacı izliyor.\n\n`;
md += `Not: CSS analizi aynı seçici metnine bakar; farklı yazılmış ama aynı öğeyi hedefleyen seçicileri yakalamaz (gerçek ezilme bundan fazladır). JS analizi global atamalara bakar; IIFE içindeki yerel adlar sayılmaz.\n\n`;
md += `## Promptta adı geçen zincir: ders ekranı ortalama ve arkadaş\n\n| # | kimlik | tür | KB | ilk yorum |\n|---|---|---|---|---|\n`;
for (const b of named) { const t = read(b); const c = (t.match(/\/\*([\s\S]{0,300}?)\*\//) || [])[1] || ''; md += `| ${b.n} | \`${b.id}\` | ${b.tag} | ${(Buffer.byteLength(t) / 1024).toFixed(1)} | ${c.replace(/\s+/g, ' ').trim().replace(/\|/g, '/').slice(0, 160)} |\n`; }
md += `\nBu bloklardaki CSS bildirimlerinin ezilme durumu:\n\n| blok | bildirim | sonradan ezilen | ezen bloklar |\n|---|---|---|---|\n`;
for (const b of named.filter((x) => x.tag === 'style')) { const r = perBlock.get(b.n); md += `| ${label(b)} | ${r.total} | ${r.over} | ${[...r.by.entries()].sort((a, c) => c[1] - a[1]).slice(0, 5).map(([n, k]) => `#${n} (${k})`).join(', ')} |\n`; }
md += `\n## CSS: tamamen ölü bloklar (${dead.length})\n\nBu blokların her bildirimi daha sonra yüklenen bir blokta aynı seçici ve özellikle yeniden tanımlanıyor.\n\n| blok | bildirim | ezen bloklar |\n|---|---|---|\n`;
for (const r of dead) md += `| ${label(r.b)} | ${r.total} | ${[...r.by.entries()].sort((a, c) => c[1] - a[1]).slice(0, 5).map(([n, k]) => `#${n} (${k})`).join(', ')} |\n`;
md += `\n## CSS: en çok ezilen 40 blok\n\n| blok | bildirim | ezilen | % | başlıca ezen |\n|---|---|---|---|---|\n`;
for (const r of cssRows.filter((r) => r.over && r.over < r.total).slice(0, 40)) md += `| ${label(r.b)} | ${r.total} | ${r.over} | ${((r.over / r.total) * 100).toFixed(0)} | ${[...r.by.entries()].sort((a, c) => c[1] - a[1]).slice(0, 3).map(([n, k]) => `#${n} (${k})`).join(', ')} |\n`;
md += `\n## JS: birden fazla blokta tanımlanan globaller (ilk 50)\n\n"↻" = önceki tanımı saklayıp sarar (zincir); işaretsiz = üzerine yazar.\n\n| global | blok sayısı | zincir (yüklenme sırası) |\n|---|---|---|\n`;
for (const [n, l] of chains.slice(0, 50)) md += `| \`${n}\` | ${l.length} | ${l.map((x) => `#${x.n}${x.wraps ? '↻' : ''}`).join(' → ')} |\n`;
md += `\n## Guard'lar: sayfayı sürekli düzelten bloklar (${guards.length})\n\n| blok | MutationObserver | setInterval | izlediği | alt ağaç |\n|---|---|---|---|---|\n`;
for (const g of guards) md += `| ${label(g.b)} | ${g.mo} | ${g.si} | ${g.targets.map((t) => '`' + t.replace(/\|/g, '/') + '`').join(', ')} | ${g.subtree ? 'evet' : ''} |\n`;
fs.writeFileSync(path.join(root, 'docs/faz3-zincirler.md'), md);
console.log(`docs/faz3-zincirler.md: css ${totalOver}/${totalDecl} declarations overridden, ${dead.length} fully dead blocks; ${chains.length} js global chains; ${guards.length} guard blocks`);
