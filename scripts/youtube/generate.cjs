// Writes one Markdown post per video into the repo's src/content/posts (yt-*.md), from meta.json.
// Title, date, length and description come from YouTube (the Watchman's own words); nothing is invented.
const fs = require('fs');
const path = require('path');
const meta = require('./meta.json');
const out = process.argv[2];
if (!out) throw new Error('usage: node generate.cjs <posts dir>');

// remove previous generated posts so re-runs stay clean
for (const f of fs.readdirSync(out)) if (/\nsource: youtube\r?\n/.test(fs.readFileSync(path.join(out, f), 'utf8'))) fs.unlinkSync(path.join(out, f));

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/['’"“”]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+[^-]*$/, (m) => (m.length < 4 ? '' : m)).replace(/-+$/, '');
const clean = (s) => s.replace(/\r/g, '');
const isTagLine = (l) => /^\s*(#[\w-]+\s*)+$/.test(l);
const escMd = (l) => l.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/^(\s*)([#>*+-]|\d+\.)(\s)/, '$1\\$2$3');

const used = new Set();
let n = 0;
for (const [id, v] of Object.entries(meta)) {
  if (!v.ok) continue;
  let slug = slugify(v.title) || id.toLowerCase();
  while (used.has(slug)) slug += '-' + id.slice(0, 4).toLowerCase();
  used.add(slug);

  const desc = clean(v.description || '');
  const paras = desc.split(/\n\s*\n/).map((p) => p.split('\n').filter((l) => !isTagLine(l)).join('\n').trim()).filter(Boolean);
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const firstText = (paras.find((p) => !/^https?:\/\//.test(p) && norm(p) !== norm(v.title) && !norm(v.title).startsWith(norm(p))) || '').replace(/\s+/g, ' ').replace(/#[\w-]+/g, '').trim();
  let summary = firstText.length > 220 ? firstText.slice(0, 217).replace(/\s+\S*$/, '') + '…' : firstText;
  if (!summary) summary = v.title;

  const mins = Math.max(1, Math.round(v.lengthSeconds / 60));
  const date = (v.publishDate || '').slice(0, 10);
  const fm = [
    '---',
    'type: video',
    `title: ${JSON.stringify(v.title)}`,
    `date: ${date}`,
    `summary: ${JSON.stringify(summary)}`,
    `topics: ${JSON.stringify(v.topics)}`,
    `youtube: https://www.youtube.com/watch?v=${id}`,
    `duration: ${mins} min`,
    v.first.length ? `cornerstoneFor: ${JSON.stringify(v.first)}` : null,
    'source: youtube',
    '---',
    '',
  ].filter((l) => l !== null);
  const body = paras.length
    ? paras.map((p) => p.split('\n').map(escMd).join('  \n')).join('\n\n')
    : '';
  fs.writeFileSync(path.join(out, `${slug}.md`), fm.join('\n') + body + '\n');
  n++;
}
console.log(`${n} video posts written`);
