/**
 * Content model. Every page reads content only through these collections
 * (via src/lib/content.ts). Today they load local seed files; when Sanity is
 * connected, each `loader` is swapped for a Sanity loader with the same schema
 * and no page code changes.
 */
import { defineCollection, reference, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const STATUS = ['fulfilled', 'in-progress', 'pending'] as const;
const POST_TYPES = ['video', 'article', 'news', 'case-file'] as const;

const topics = defineCollection({
  loader: file('src/content/topics.json'),
  schema: z.object({
    name: z.string(),
    short: z.string(),               // one-line tile subtitle
    intro: z.string(),               // "Start Here" intro
    keyScriptures: z.array(z.string()),
    scriptureChips: z.array(z.string()).default([]),
    standingNote: z.boolean().default(false),
    order: z.number(),
    inNav: z.boolean().default(true),
    image: z.string().optional(),     // poster artwork for tiles and hub banners
    imageNote: z.string().optional(), // e.g. "Illustration" for artwork depicting real people
  }),
});

const prophecies = defineCollection({
  loader: file('src/content/prophecies.json'),
  schema: z.object({
    title: z.string(),
    short: z.string(),               // timeline label
    scripture: z.string(),
    scriptureText: z.string().optional(),
    scriptureVersion: z.string().default('KJV'), // translation of scriptureText, e.g. NKJV
    quotes: z.array(z.object({ ref: z.string(), text: z.string(), version: z.string().default('KJV'), highlight: z.array(z.string()).default([]) })).default([]), // several passages, each with phrases to highlight; replaces scriptureText when set
    topic: reference('topics'),
    status: z.enum(STATUS),
    date: z.string().optional(),     // display date, e.g. "1948"
    timeline: z.number().optional(), // position on the visual timeline; omit to leave off
    era: z.string().optional(),      // timeline divider shown before this stop, e.g. "Revelation 17 prophecy initiated"
    image: z.string().optional(),     // header image above the title, e.g. /media/tracker/israel-1948.webp
    imageAlt: z.string().optional(),
    imageSize: z.tuple([z.number(), z.number()]).optional(), // [width, height] of the image file; defaults to 1376x537
    gallery: z.array(z.object({ src: z.string(), alt: z.string(), label: z.string(), sub: z.string().optional() })).default([]), // numbered portrait row above the title (e.g. the five fallen kings)
    imageNote: z.string().optional(), // e.g. "Illustration" for artwork that is not a real photo
    figures: z.array(z.object({ src: z.string(), alt: z.string(), size: z.tuple([z.number(), z.number()]), caption: z.string().optional(), note: z.string().optional() })).default([]), // two or more images side by side above the title
    details: z.array(z.string()).default([]), // short list shown on the Tracker, e.g. the five fallen kings
    summary: z.string(),
    evidence: z.array(z.object({ label: z.string(), url: z.string().url().optional() })).default([]),
    updated: z.coerce.date(),
    sample: z.boolean().default(false),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    type: z.enum(POST_TYPES),
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    summary: z.string(),
    topics: z.array(reference('topics')).min(1),
    youtube: z.string().url().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    duration: z.string().optional(),     // "42 min"
    readTime: z.string().optional(),     // "6 min read"
    chapters: z.array(z.object({ time: z.string(), title: z.string() })).default([]),
    scriptures: z.array(z.string()).default([]),
    prophecies: z.array(reference('prophecies')).default([]),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    meansForYou: z.string().optional(),
    changelog: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]), // case files
    featured: z.boolean().default(false), // hero / topic case file
    cornerstoneFor: z.array(z.string()).default([]), // topic ids where this is the "Start Here" video
    source: z.enum(['youtube', 'manual']).default('manual'), // youtube = generated from a YouTube link
    sample: z.boolean().default(false),
  }),
});

const resources = defineCollection({
  loader: file('src/content/resources.json'),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['book', 'pdf', 'tool', 'link']),
    summary: z.string(),
    url: z.string().optional(),
    gated: z.boolean().default(false),
    comingSoon: z.boolean().default(false),
    sample: z.boolean().default(false),
  }),
});

export const collections = { topics, prophecies, posts, resources };
export { STATUS, POST_TYPES };
