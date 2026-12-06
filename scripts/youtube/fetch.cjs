// Reads links.txt (## topic headers), fetches each unique video's public metadata from its YouTube watch page,
// and writes meta.json: { id: { topics[], first[], title, description, lengthSeconds, publishDate, ok } }.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const lines = fs.readFileSync(path.join(dir, 'links.txt'), 'utf8').split(/\r?\n/);
const vids = {};
let topic = null, idxInTopic = 0;
for (const l of lines) {
  const h = l.match(/^##\s+(\S+)/);
  if (h) { topic = h[1]; idxInTopic = 0; continue; }
  const m = l.match(/youtu\.be\/([\w-]{11})/);
  if (!m) continue;
  const id = m[1];
  vids[id] ??= { topics: [], first: [] };
  if (!vids[id].topics.includes(topic)) vids[id].topics.push(topic);
  if (idxInTopic === 0) vids[id].first.push(topic);
  idxInTopic++;
}

async function meta(id) {
  const res = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, {
    headers: { 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' },
  });
  const html = await res.text();
  const m = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});(?:var|<\/script>)/s);
  if (!m) return { ok: false, status: res.status };
  const pr = JSON.parse(m[1]);
  const vd = pr.videoDetails || {};
  const mf = pr.microformat?.playerMicroformatRenderer || {};
  return {
    ok: Boolean(vd.title),
    title: vd.title,
    description: vd.shortDescription || '',
    lengthSeconds: Number(vd.lengthSeconds || 0),
    isLive: Boolean(vd.isLiveContent),
    publishDate: mf.publishDate || mf.uploadDate || null,
    playability: pr.playabilityStatus?.status,
  };
}

(async () => {
  const ids = Object.keys(vids);
  let i = 0;
  const worker = async () => {
    while (i < ids.length) {
      const id = ids[i++];
      try { Object.assign(vids[id], await meta(id)); } catch (e) { vids[id].ok = false; vids[id].error = String(e); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(vids, null, 2));
  const bad = ids.filter((id) => !vids[id].ok);
  console.log(`${ids.length} unique videos, ${ids.length - bad.length} fetched, ${bad.length} failed`, bad.map((id) => `${id}:${vids[id].playability ?? vids[id].status ?? vids[id].error}`).join(' '));
})();
