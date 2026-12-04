#!/usr/bin/env node
// Writes docs/src-envanteri.md: every block in src/build.json with its type, size, version tag, what it says it does
// (its first comment), the proposed feature group, and for scripts which global functions it (re)defines that an
// earlier block also defines (an override chain).   node scripts/inventory-src.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = JSON.parse(fs.readFileSync(path.join(root, 'src/build.json'), 'utf8'));
const RULES = [['companion', /compan|mascot|pet|animal|owl|avatar|wardrobe|outfit/], ['onboarding', /onboard|welcome|first-?run/],
  ['kuran', /quran|surah|arabic|harf|letter|tajweed|ayah/], ['premium', /premium|paywall|subscri|energy|offer|trial/],
  ['magaza', /market|shop|store|sparkle|gem/], ['seri', /streak|daily|goal|chest|quest|xp\b|level|reward|celebrat|badge|league/],
  ['ders', /lesson|question|quiz|answer|feedback|stage|result|gameplay|learn|path|unit|mastery|review|mistake/],
  ['profil', /profile|settings|account|sync/], ['dil', /locale|i18n|english|lang|rtl|translation|german|french/],
  ['tema', /theme|design|glass|layout|center|safe|fill|dom|polish|font|color|motion|anim|ui\b/]];
const group = (id) => { const s = (id || '').toLowerCase(); for (const [g, r] of RULES) if (r.test(s)) return g; return 'core'; };
const ver = (id) => ((id || '').match(/v(\d{3,5})/) || [])[1] || '';
const firstComment = (t) => { const m = t.match(/\/\*([\s\S]{0,400}?)\*\/|\/\/([^\n]{0,200})/); return m ? (m[1] || m[2]).replace(/\s+/g, ' ').trim().slice(0, 140) : ''; };
const defined = new Map(); // global name -> first block n
const rows = [];
for (const b of build.blocks) {
  const text = fs.readFileSync(path.join(root, 'src', b.file), 'utf8');
  let over = [];
  if (b.tag === 'script') {
    const names = new Set();
    for (const m of text.matchAll(/(?:^|[\s;{(])function\s+([A-Za-z_$][\w$]*)\s*\(/g)) names.add(m[1]);
    for (const m of text.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) names.add(m[1]);
    for (const n of names) { if (defined.has(n) && defined.get(n) !== b.n) over.push(`${n}←#${defined.get(n)}`); else if (!defined.has(n)) defined.set(n, b.n); }
  }
  rows.push({ n: b.n, tag: b.tag, id: b.id || '(kimliksiz)', kb: (Buffer.byteLength(text) / 1024).toFixed(1), v: ver(b.id), g: group(b.id), what: firstComment(text), over });
}
const byGroup = rows.reduce((a, r) => ((a[r.g] = (a[r.g] || 0) + 1), a), {});
let md = `# src/ blok envanteri\n\nÜreten: \`node scripts/inventory-src.mjs\`. Bloklar \`src/build.json\` sırasında.\n\n`;
md += `Toplam ${rows.length} blok (${rows.filter((r) => r.tag === 'script').length} script, ${rows.filter((r) => r.tag === 'style').length} stil). Önerilen gruplar (kimliğe göre, ilk taslak): ${Object.entries(byGroup).map(([g, n]) => `${g} ${n}`).join(', ')}.\n\n`;
md += `"Üzerine yazar" sütunu: bu blokta tanımlanan ve daha önceki bir blokta da tanımlanmış global fonksiyonlar (ad←ilk blok). Bunlar Faz 3'ün override zincirleri için başlangıç listesidir. Not: sayım fonksiyon adına göre yapıldığı için IIFE içindeki yerel yardımcılar (ör. \`add\`, \`ensureState\`) da sayılır; gerçek global üzerine yazmaların üst sınırıdır.\n\n`;
md += `| # | tür | kimlik | KB | sürüm | grup | ne yaptığı (ilk yorum) | üzerine yazar |\n|---|---|---|---|---|---|---|---|\n`;
for (const r of rows) md += `| ${r.n} | ${r.tag} | \`${r.id}\` | ${r.kb} | ${r.v} | ${r.g} | ${r.what.replace(/\|/g, '/')} | ${r.over.slice(0, 6).join(', ')}${r.over.length > 6 ? ` +${r.over.length - 6}` : ''} |\n`;
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/src-envanteri.md'), md);
const chains = rows.filter((r) => r.over.length);
console.log(`docs/src-envanteri.md: ${rows.length} blocks; ${chains.length} script blocks redefine ${chains.reduce((a, r) => a + r.over.length, 0)} globals defined earlier`);
