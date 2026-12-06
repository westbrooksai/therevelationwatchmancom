// Fetch title / channel / date / length / description for the Prince Hassan links + playlist entries.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const direct = readFileSync(dir + 'direct.txt', 'utf8').match(/(?:youtu\.be\/|\/live\/|v=)([\w-]{11})/g).map((s) => s.slice(-11));
const playlist = JSON.parse(readFileSync(dir + 'playlist.json', 'utf8')).map((v) => v.id);
const ids = [...new Set([...direct, ...playlist])];
const UA = { 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36' };
async function meta(id) {
  const html = await (await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, { headers: UA })).text();
  const m = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});(?:var|<\/script>)/s);
  if (!m) return { id, ok: false };
  const pr = JSON.parse(m[1]); const vd = pr.videoDetails || {}; const mf = pr.microformat?.playerMicroformatRenderer || {};
  return { id, ok: !!vd.title, title: vd.title, channel: vd.author, channelId: vd.channelId, lengthSeconds: +vd.lengthSeconds || 0,
    publishDate: mf.publishDate || mf.uploadDate || null, description: vd.shortDescription || '', playable: pr.playabilityStatus?.status,
    embeddable: pr.playabilityStatus?.playableInEmbed !== false, inDirect: direct.includes(id), inPlaylist: playlist.includes(id) };
}
const out = []; let i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < ids.length) { const id = ids[i++]; try { out.push(await meta(id)); } catch (e) { out.push({ id, ok: false, error: String(e) }); } } }));
writeFileSync(dir + 'meta.json', JSON.stringify(out, null, 1));
const byCh = {}; for (const v of out) byCh[v.channel ?? '(failed)'] = (byCh[v.channel ?? '(failed)'] || 0) + 1;
console.log(`${ids.length} unique (${direct.length} direct, ${playlist.length} playlist). Channels:`);
console.log(Object.entries(byCh).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${n}  ${c}`).join('\n'));
console.log('not ok:', out.filter((v) => !v.ok || v.playable !== 'OK').map((v) => `${v.id}:${v.playable}`).join(' ') || 'none');
console.log('not embeddable:', out.filter((v) => v.ok && !v.embeddable).map((v) => v.id).join(' ') || 'none');
