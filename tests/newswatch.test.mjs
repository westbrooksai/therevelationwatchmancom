// NewsWatch behaviour test via Chrome DevTools Protocol (no npm deps). Run with the dev server on :4321.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL_ = 'http://localhost:4321/newswatch?static';
const port = 9334;
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'nw-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
async function connect() { for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const p = l.find((t) => t.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch {} await sleep(250); } throw new Error('no chrome'); }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const results = []; const check = (n, ok, info = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  — ' + info : ''}`); };

try {
  ws = new WebSocket(await connect()); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d); pending.delete(d.id); } };
  await send('Runtime.enable'); await send('Page.navigate', { url: URL_ }); await sleep(2500);
  const R = `document.querySelector('[data-nw]')`;
  const visible = `[...${R}.querySelectorAll('.card')].filter(c=>!c.hidden)`;
  const total = await ev(`${R}.querySelectorAll('.card').length`);
  check('Stories render', total > 0, `${total} stories`);
  check('First page shows 24 with Load more', (await ev(`${visible}.length`)) === Math.min(24, total) && (await ev(`!${R}.querySelector('[data-more]').hidden`)) === total > 24);
  check('Every card links out to the original in a new tab', await ev(`[...${R}.querySelectorAll('.card .read')].every(a=>/^https?:/.test(a.href)&&a.target==='_blank')`));
  check('No card uses an illustration as its image', await ev(`[...${R}.querySelectorAll('.card .img img')].every(i=>!i.getAttribute('src').startsWith('/media/'))`));
  // topic filter + click again to return to All
  const chip = `${R}.querySelector('[data-topic="ufo"]')`;
  if (await ev(`!!${chip}`)) {
    await ev(`${chip}.click()`);
    check('Topic chip filters to that topic', await ev(`${visible}.every(c=>c.dataset.topics.split(' ').includes('ufo'))`));
    await ev(`${chip}.click()`);
    check('Clicking the chip again returns to All', await ev(`${R}.querySelector('[data-topic="all"]').getAttribute('aria-pressed')==='true'`));
  }
  // search
  await ev(`(()=>{const q=${R}.querySelector('[data-q]');q.value='zzzz-no-match';q.dispatchEvent(new Event('input'))})()`);
  check('Search with no match shows empty state', await ev(`!${R}.querySelector('[data-empty]').hidden && ${visible}.length===0`));
  const word = await ev(`${R}.querySelector('.card').dataset.text.split(' ').find(w=>w.length>6)`);
  await ev(`(()=>{const q=${R}.querySelector('[data-q]');q.value=${JSON.stringify(word)};q.dispatchEvent(new Event('input'))})()`);
  check('Search matches headlines and summaries', await ev(`${visible}.length>0 && ${visible}.every(c=>c.dataset.text.includes(${JSON.stringify(word)}))`), word);
  await ev(`(()=>{const q=${R}.querySelector('[data-q]');q.value='';q.dispatchEvent(new Event('input'))})()`);
  // bookmarks
  await ev(`${R}.querySelectorAll('[data-bm]')[0].click(); ${R}.querySelectorAll('[data-bm]')[1].click()`);
  check('Bookmarking updates the Saved count', (await ev(`${R}.querySelector('[data-saved-count]').textContent`)) === '2');
  await ev(`${R}.querySelector('[data-topic="saved"]').click()`);
  check('Saved view lists bookmarked stories', (await ev(`${visible}.length`)) === 2);
  await ev(`${visible}[0].querySelector('[data-bm]').click()`);
  check('Un-bookmarking removes it from Saved instantly', (await ev(`${visible}.length`)) === 1);
  await send('Page.reload'); await sleep(2000);
  check('Bookmarks persist after reload', (await ev(`${R}.querySelector('[data-saved-count]').textContent`)) === '1');
} catch (e) { console.error('ERROR', e); }
finally { console.log(`\n${results.filter(Boolean).length}/${results.length} checks passed`); ws?.close(); proc.kill(); }
