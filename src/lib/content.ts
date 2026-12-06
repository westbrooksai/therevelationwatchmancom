import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Topic = CollectionEntry<'topics'>;
export type Prophecy = CollectionEntry<'prophecies'>;
export type Status = Prophecy['data']['status'];
export type PostType = Post['data']['type'];

/* ---------- URLs (clean, stable) ---------- */
const TYPE_BASE: Record<PostType, string> = {
  video: 'videos',
  article: 'articles',
  news: 'news',
  'case-file': 'case-files',
};
export const postUrl = (p: Post) => `/${TYPE_BASE[p.data.type]}/${p.id}`;
/* Tags that are not hubs but still have a page of their own. */
const TAG_PAGES: Record<string, string> = { news: '/news', 'prophecy-tracker': '/tracker' };
export const topicUrl = (id: string) => TAG_PAGES[id] ?? `/${id}`;
/** URL for a topic tag, or null when the tag has no page (e.g. Israel, End-Time Signs). */
export const topicLink = (t: Topic) => (t.data.inNav || TAG_PAGES[t.id] ? topicUrl(t.id) : null);
export const prophecyUrl = (id: string) => `/tracker/${id}`;

/* ---------- Labels ---------- */
export const TYPE_LABEL: Record<PostType, string> = {
  video: 'Video',
  article: 'Article',
  news: 'News',
  'case-file': 'Case File',
};

export const STATUS_META: Record<Status, { label: string; icon: 'check' | 'half' | 'ring'; token: string }> = {
  fulfilled: { label: 'Fulfilled', icon: 'check', token: 'var(--fulfilled)' },
  'in-progress': { label: 'In Progress', icon: 'half', token: 'var(--progress)' },
  pending: { label: 'Pending', icon: 'ring', token: 'var(--pending)' },
};

/* Sample entries show a bracketed placeholder date so nothing invented reaches the page. */
export function displayDate(d: Date, sample = false) {
  if (sample) return '[DATE]';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export const postLength = (p: Post) => p.data.duration ?? p.data.readTime ?? '';

/* ---------- Queries ---------- */
export async function getPosts(filter?: (p: Post) => boolean) {
  const all = await getCollection('posts', filter);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getTopics() {
  const all = await getCollection('topics');
  return all.sort((a, b) => a.data.order - b.data.order);
}
export async function getNavTopics() {
  return (await getTopics()).filter((t) => t.data.inNav);
}
export async function getTopicMap() {
  return new Map((await getTopics()).map((t) => [t.id, t]));
}

export async function getProphecies() {
  return getCollection('prophecies');
}
export async function getStatusCounts() {
  const all = await getProphecies();
  const counts: Record<Status, number> = { fulfilled: 0, 'in-progress': 0, pending: 0 };
  for (const p of all) counts[p.data.status]++;
  return counts;
}

/** The first topic on a post that is a real hub (not the generic "news" tag). */
export function primaryTopic(p: Post) {
  const tags = ['news', 'prophecy-tracker'];
  return p.data.topics.find((t) => !tags.includes(t.id))?.id ?? p.data.topics[0].id;
}

/* ---------- Site settings (move to CMS "Site settings" singleton later) ---------- */
export const SITE = {
  name: 'The Revelation Watchman',
  tagline: 'Watching, by Scripture, for the return of Christ.',
  verse: { text: 'And what I say unto you I say unto all, Watch.', ref: 'Mark 13:37' },
  description:
    'Bible prophecy, taught from Scripture. Teaching, a living Prophecy Tracker and a community of watchmen, from The Revelation Watchman.',
  owner: 'NDUR Watchman LLC',
  author: 'West “Watchman” Brooks',
  donateUrl: import.meta.env.PUBLIC_DONATE_URL || '/about#donate',
  emailWebhook: import.meta.env.PUBLIC_EMAIL_WEBHOOK_URL || '',
  bookUrl: 'https://a.co/d/03DbJhi7',
  social: [
    { name: 'YouTube', url: 'https://www.youtube.com/@TheRevelationWatchman' },
    { name: 'X', url: '[X profile URL]' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@therevelationwatchman' },
    { name: 'Instagram', url: 'https://www.instagram.com/therevelationwatchman/' },
    { name: 'Facebook', url: 'https://www.facebook.com/therevelationwatchman/' },
  ],
};

/* ---------- Thumbnails ---------- */
export const youtubeId = (u?: string) => u?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1] ?? null;
/** Best image for a post: its own image → its YouTube thumbnail → its topic's poster. */
export function postThumb(p: Post, topics: Map<string, Topic>) {
  if (p.data.image) return p.data.image;
  const id = youtubeId(p.data.youtube);
  if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return topics.get(primaryTopic(p))?.data.image;
}
