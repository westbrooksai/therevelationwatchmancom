/**
 * NewsWatch daily curation.
 * For each topic in src/data/newswatch-topics.json (query: one search or a list of searches): search Bing News RSS (free, no key), keep only stories whose
 * headline or summary actually contains the topic's keywords, merge duplicates across topics, and update the
 * rolling archive in src/data/newswatch.json (newest first, 30 days, capped per topic).
 *
 * Nothing is written by AI: headline, summary (the publisher's own excerpt), source, date and link come from the feed.
 * Run: npm run news   (also runs daily via .github/workflows/newswatch.yml)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const TOPICS = JSON.parse(readFileSync('src/data/newswatch-topics.json', 'utf8'));
const OUT = 'src/data/newswatch.json';
const KEEP_DAYS = 30;
const PER_TOPIC_MAX = 40;
const UA = { 'User-Agent': 'TheRevelationWatchman-NewsWatch/1.0 (+https://therevelationwatchman.com)', 'Accept-Language': 'en-US,en;q=0.9' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const decode = (s = '') => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&amp;/g, '&')
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const tag = (it, t) => decode((it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]);
const raw = (it, t) => ((it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '').replace(/&amp;/g, '&');

/** Bing wraps links in a click tracker; the real publisher URL is in its `url` parameter. */
function realUrl(link) {
  try { const u = new URL(link); const inner = u.searchParams.get('url'); return inner ? new URL(inner).href : u.href; }
  catch { return null; }
}
const canon = (url) => { try { const u = new URL(url); return (u.hostname.replace(/^www\./, '') + u.pathname).replace(/\/$/, '').toLowerCase(); } catch { return url; } };
const normTitle = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const idFor = (url, title) => createHash('sha1').update(canon(url) || normTitle(title)).digest('hex').slice(0, 12);

function matches(topic, text) {
  const t = ` ${text.toLowerCase()} `;
  const any = topic.match.some((k) => t.includes(k));
  const all = (topic.requireAll || []).every((k) => t.includes(k));
  return any && all;
}

async function search(topic) {
  const queries = Array.isArray(topic.query) ? topic.query : [topic.query];
  const all = [];
  for (const q of queries) { all.push(...(await searchOne(q))); if (queries.length > 1) await sleep(1200); }
  return all;
}

async function searchOne(q) {
  const url = `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&setlang=en-US&cc=US`;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`"${q}": HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const link = realUrl(raw(it, 'link'));
    const img = raw(it, 'News:Image');
    return {
      title: tag(it, 'title'),
      summary: tag(it, 'description'),
      source: tag(it, 'News:Source') || (link ? new URL(link).hostname.replace(/^www\./, '') : ''),
      url: link,
      // Bing sometimes returns a host-relative image path (/th?id=...); make it absolute.
      image: img ? `${img.startsWith('/') ? 'https://www.bing.com' + img : img}&w=640&h=360&c=14` : null,
      published: new Date(tag(it, 'pubDate') || Date.now()).toISOString(),
    };
  }).filter((a) => a.title && a.url && /^https?:/.test(a.url));
}

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { items: [] };
const byId = new Map(prev.items.map((a) => [a.id, a]));
const byTitle = new Map(prev.items.map((a) => [normTitle(a.title), a.id]));
const now = new Date();
const runStats = [];

for (const topic of TOPICS) {
  let found = 0, kept = 0, added = 0;
  try {
    const results = await search(topic);
    found = results.length;
    for (const a of results) {
      if (!matches(topic, `${a.title} ${a.summary}`)) continue;
      kept++;
      const id = byTitle.get(normTitle(a.title)) ?? idFor(a.url, a.title);
      const existing = byId.get(id);
      if (existing) {
        if (!existing.topics.includes(topic.id)) existing.topics.push(topic.id);
        if (!existing.image && a.image) existing.image = a.image;
      } else {
        byId.set(id, { id, ...a, topics: [topic.id], firstSeen: now.toISOString() });
        byTitle.set(normTitle(a.title), id);
        added++;
      }
    }
  } catch (e) {
    console.warn(`! ${topic.id}: ${e.message}`);
  }
  runStats.push({ topic: topic.id, found, kept, added });
  await sleep(1500); // be polite to the feed
}

// Rolling archive: drop old stories, cap each topic, newest first.
// Each topic may keep stories longer (keepDays), e.g. people who are rarely in the news.
const keepFor = new Map(TOPICS.map((t) => [t.id, t.keepDays ?? KEEP_DAYS]));
const age = (a) => (now.getTime() - new Date(a.published).getTime()) / 864e5;
let items = [...byId.values()].filter((a) => age(a) <= Math.max(...a.topics.map((t) => keepFor.get(t) ?? KEEP_DAYS)));
items.sort((a, b) => new Date(b.published) - new Date(a.published));
const perTopic = {};
items = items.filter((a) => {
  const ok = a.topics.some((t) => (perTopic[t] = (perTopic[t] || 0) + 1) <= PER_TOPIC_MAX);
  return ok;
});

writeFileSync(OUT, JSON.stringify({ updated: now.toISOString(), source: 'Bing News RSS (keyword search)', items }, null, 2) + '\n');
console.table(runStats);
console.log(`${items.length} stories in archive (${runStats.reduce((n, s) => n + s.added, 0)} new this run).`);
