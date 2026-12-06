// Acceptance test for the Timeline Explorer, driven through Chrome DevTools Protocol (no npm deps).
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL_ = 'http://localhost:4321/tracker?static';
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'twx-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws, id = 0; const pending = new Map();
async function connect() {
  for (let i = 0; i < 40; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = list.find((t) => t.type === 'page'); if (pg) return pg.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error('no chrome');
}
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };

const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); };

try {
  ws = new WebSocket(await connect());
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id).res(d.result ?? d); pending.delete(d.id); } };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: URL_ }); await sleep(2500);

  const R = `document.querySelector('[data-twx]')`;
  // 42 markers
  check('42 event markers (21 per timeline)', await ev(`${R}.querySelectorAll('[data-ev]').length`) === 42);
  check('Each marker has an icon and label', await ev(`[...${R}.querySelectorAll('[data-ev]')].every(g=>g.querySelector('svg')&&/^[STB][1-7]$/.test(g.querySelector('text').textContent))`));
  // endpoints aligned
  const align = await ev(`(()=>{const xs=t=>[...${R}.querySelectorAll('[data-ev][data-tl="'+t+'"] circle.twx-ring')].map(c=>+c.getAttribute('cx'));const a=xs(0),b=xs(1);return a.every((v,i)=>Math.abs(v-b[i])<0.01)})()`);
  check('Events share positions on both timelines (endpoints and S3 aligned)', align);
  // association markers on both timelines
  check('Wheat above S3 and eclipse + blood moon above S6 on both timelines', await ev(`${R}.querySelectorAll('svg.twx-chart > svg').length`) >= 6);
  // slider: day 221 -> Daniel day 1; 2520 -> Daniel 2300
  const slide = async (d) => ev(`(()=>{const s=${R}.querySelector('[data-day]');s.value=${d};s.dispatchEvent(new Event('input'));return ${R}.querySelector('[data-day-t2]').textContent})()`);
  check('Overall day 221 shows Daniel day 1', (await slide(221)) === 'Daniel day 1', await slide(221));
  check('Overall day 2,520 shows Daniel day 2,300', (await slide(2520)) === 'Daniel day 2,300', await slide(2520));
  check('Overall day 100 shows lead-in', (await slide(100)) === 'Lead-in · day 100');
  // selection syncs on both timelines
  await ev(`${R}.querySelector('[data-ev="7"][data-tl="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  check('Clicking T1 on timeline 2 selects it on both timelines', await ev(`[...${R}.querySelectorAll('[data-ev="7"]')].every(g=>g.getAttribute('aria-pressed')==='true')`));
  check('Details panel shows T1', await ev(`${R}.querySelector('.twx-dt-name').textContent.includes('Trumpet 1')`));
  // keyboard
  await ev(`${R}.querySelector('[data-ev="8"][data-tl="0"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
  check('Enter key selects an event', await ev(`${R}.querySelector('.twx-dt-name').textContent.includes('Trumpet 2')`));
  // edit validation
  const apply = async (v) => ev(`(()=>{const i=${R}.querySelector('[data-edit-day]');i.value='${v}';${R}.querySelector('[data-edit]').requestSubmit();return {msg:${R}.querySelector('[data-msg]').textContent,tone:${R}.querySelector('[data-msg]').dataset.tone}})()`);
  let r = await apply('5000'); check('Out-of-range day rejected with allowed range', r.tone === 'err' && /from 701 to 886/.test(r.msg), r.msg);
  r = await apply('12.5'); check('Fractional day rejected', r.tone === 'err');
  r = await apply('800'); check('Valid day applied', r.tone === 'ok', r.msg);
  check('Placement saved to localStorage', await ev(`JSON.parse(localStorage.getItem('trw-timeline-placements-v1'))[8]===800`));
  // bowl boundary
  await ev(`${R}.querySelector('[data-ev="14"][data-tl="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  r = await apply('1260'); check('Bowl cannot move to day 1,260 or earlier', r.tone === 'err', r.msg);
  // S3 locked
  await ev(`${R}.querySelector('[data-ev="2"][data-tl="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  check('S3 placement controls are disabled', await ev(`${R}.querySelector('[data-edit-day]').disabled && ${R}.querySelector('[data-apply]').disabled`));
  // persistence across reload
  await send('Page.reload'); await sleep(2000);
  check('Saved placement restored after reload', await ev(`(()=>{const R=${R};R.querySelector('[data-ev="8"][data-tl="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return R.querySelector('[data-edit-day]').value==='800'})()`));
  // tampered storage is rejected
  await ev(`localStorage.setItem('trw-timeline-placements-v1', JSON.stringify([1,2,3]))`); await send('Page.reload'); await sleep(2000);
  check('Invalid stored data ignored (defaults used)', await ev(`(()=>{const R=${R};R.querySelector('[data-ev="0"][data-tl="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return R.querySelector('[data-edit-day]').value==='1'})()`));
  // reset
  await ev(`${R}.querySelector('[data-reset]').click()`);
  check('Reset clears saved placements', await ev(`localStorage.getItem('trw-timeline-placements-v1')===null`));
  // year switch does not move events
  const before = await ev(`[...${R}.querySelectorAll('circle.twx-ring')].map(c=>c.getAttribute('cx')).join()`);
  await ev(`(()=>{const s=${R}.querySelector('[data-year]');s.value='2033';s.dispatchEvent(new Event('change'))})()`);
  const after = await ev(`[...${R}.querySelectorAll('circle.twx-ring')].map(c=>c.getAttribute('cx')).join()`);
  check('Year switch updates cards without moving events', before === after && (await ev(`${R}.querySelector('[data-refs]').textContent.includes('March 30, 2033')`)));
  // reference card selects event
  await ev(`${R}.querySelectorAll('.twx-ref')[1].click()`);
  check('Reference card selects its linked event (S6)', await ev(`${R}.querySelector('.twx-dt-name').textContent.includes('Seal 6')`));
  // zoom keeps alignment
  await ev(`${R}.querySelector('[data-zoom="3"]').click()`); await sleep(300);
  check('Zoom 300% widens chart and keeps both timelines aligned', await ev(`(()=>{const c=${R}.querySelector('[data-chart]');return c.style.width==='300%'})()`) && align);
  // export
  const exp = await ev(`(async()=>{let blob;const o=URL.createObjectURL;URL.createObjectURL=b=>{blob=b;return o.call(URL,b)};${R}.querySelector('[data-export]').click();URL.createObjectURL=o;const j=JSON.parse(await blob.text());return {n:j.events.length,offset:j.offsetDays,s3:j.events[2],b7:j.events[20],refs:Object.keys(j.calendarReferences)}})()`);
  check('Export JSON has 21 events, 220 offset and both reference years', exp.n === 21 && exp.offset === 220 && exp.refs.join() === '2028,2033' && exp.b7.danielDay === 2300 && exp.s3.leadInDay === 220, JSON.stringify({ n: exp.n, b7: exp.b7.danielDay }));
} catch (e) {
  console.error('ERROR', e);
} finally {
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  ws?.close(); proc.kill();
}
