# therevelationwatchman.com

The website for **The Revelation Watchman**: Bible prophecy taught from Scripture, a living Prophecy Tracker, and a community of watchmen.

- **Source of truth:** [docs/BRIEF.md](docs/BRIEF.md) (audience, content, pages, tone, goals)
- **Product record:** [PRODUCT.md](PRODUCT.md)
- **History:** [CHANGELOG.md](CHANGELOG.md)

## Stack ($0/month on free tiers)

| Part | Tool |
|---|---|
| Site | [Astro](https://astro.build), static output |
| Hosting | Cloudflare Pages (free, commercial use allowed) |
| CMS | Sanity (free tier), connected in a later phase |
| Sign-in + comments | Supabase (free tier), connected in a later phase |
| Email list, gated PDFs | GoHighLevel / LeadConnector webhook |
| Donations | Stripe Payment Link |

## Run it locally

Requires Node 20+.

```sh
npm install
cp .env.example .env    # fill in what you have; everything is optional for local work
npm run dev             # http://localhost:4321
npm run build           # production build into dist/
```

> **Windows note:** `package.json` overrides Rollup with `@rollup/wasm-node`, because Windows Smart App Control blocks Rollup's native `.node` binary. Don't remove the override.

## Environment variables

| Name | What it does |
|---|---|
| `PUBLIC_EMAIL_WEBHOOK_URL` | GoHighLevel inbound webhook. Newsletter and gated-PDF forms POST `{ first_name, email, source, page }` here. Empty = forms show "not connected yet". |
| `PUBLIC_DONATE_URL` | Stripe Payment Link for Donate buttons. |
| `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` | Comments and sign-in (later phase). |

## Content

Until Sanity is connected, content lives in `src/content/`:

| File | What |
|---|---|
| `topics.json` | The shared topic list (hubs, tags) |
| `prophecies.json` | Prophecy Tracker: one record per prophecy. Drives the table, timeline, counts and every Prophetic Connection box |
| `posts/*.md` | Videos, Articles, News Briefs, Case Files (`type:` in the front matter) |
| `resources.json` | Books, PDFs, tools, links |

The schema is in `src/content.config.ts`. Anything with `sample: true` is placeholder content: it shows `[DATE]` instead of a date and uses bracketed copy. Replace or delete it before launch. Never publish invented dates, statistics or quotes.

### Adding a post (until the CMS is live)

Create `src/content/posts/my-post.md`:

```md
---
type: video                     # video | article | news | case-file
title: "The title"
date: 2026-12-02
summary: "One or two sentences."
topics: ["antichrist"]          # ids from topics.json
youtube: https://www.youtube.com/watch?v=XXXXXXXXXXX
duration: 42 min
prophecies: ["daniel-9-27"]     # ids from prophecies.json
meansForYou: "A short takeaway or action step."
---

Article body in Markdown. Use `>` for Scripture quotes.
```

It appears automatically on the home feed, every tagged topic hub and (for news) the News page.

## URLs

Clean URLs: `/antichrist`, `/news/<slug>`, `/videos/<slug>`, `/tracker/daniel-9-27`. Old site URLs redirect via `public/_redirects`.

## Design system

- Tokens: `src/styles/tokens.css` (colors, type, spacing, motion). Change values there, not in components.
- Global styles: `src/styles/global.css` (buttons, chips, panels, forms, reveal-on-scroll).
- Components: `src/components/`. `MediaPlaceholder` becomes a real image when you pass `src`; `YouTube` is a click-to-load facade.
- Motion follows Emil Kowalski's rules (`.claude/skills/emil-design-eng`): ease-out curves, UI under 300ms, press scale on buttons, hover effects only on hover-capable devices, everything reduced under `prefers-reduced-motion`.
- Design quality passes use [impeccable](https://github.com/pbakaus/impeccable) (`.claude/skills/impeccable`).

## Media

- `public/media/*.mp4` are silent background film loops (with a `.jpg` poster each). They play only while on screen, never for reduced-motion or Save-Data visitors. Keep each under ~1.5 MB: 1280–1600px wide, H.264, CRF 27, no audio.
- `public/media/posters/*.webp` are topic poster artworks (900px wide). A topic's poster is set by its `image` field in `topics.json`; posts without their own image borrow their topic's poster.
- Generated with Higgsfield (Seedance 2.5 video, GPT Image 2.6 stills). The book cover and portrait are still placeholders: add real files and pass them as `src`.

## Review switches

- `/?nointro`: skip the opening sequence.
- `/?static`: no intro, no motion (everything visible). Use it for screenshots and QA.

## Deploy (Cloudflare Pages)

Connect this repo in Cloudflare Pages → build command `npm run build`, output `dist`, add the env variables, then point the domain at it.

## Adding YouTube videos

1. Open `scripts/youtube/links.txt`. Under each `## topic-id` heading, paste YouTube links (one per line). Topic ids: `antichrist`, `false-prophet`, `book-of-revelation`, `book-of-enoch`, `nephilim-hybrids`, `ufos-abductions`, `prophecy-tracker`, `news`.
2. Run `npm run videos`. It reads each video's real title, date, length and description from YouTube and writes one page per video in `src/content/posts/` (`source: youtube`), tagged with every topic it was listed under.
3. The **first** link under a topic becomes that topic's "Start Here" video (`cornerstoneFor`).

Re-running replaces only the generated video pages; hand-written posts are never touched.

## NewsWatch (daily headlines)

`/newswatch` shows the headlines the Watchman follows, gathered by keyword every morning.

- **Topics** live in `src/data/newswatch-topics.json`: a label, one or more Bing News searches (`query`), the words a story must contain (`match`, optional `requireAll`), and the related teaching page (`hub`) and Tracker entries (`prophecies`). Edit this file to add, remove or retune topics.
- **Fetching:** `npm run news` searches each topic, keeps only stories whose headline or summary contains the keywords, merges duplicates (one card, several topic badges) and keeps a rolling 30-day archive in `src/data/newswatch.json`. Headlines, summaries (publisher excerpts), sources, dates and links come straight from the feed; nothing is AI-written.
- **Daily refresh:** `.github/workflows/newswatch.yml` runs at 6 AM Eastern, commits the updated file and the host redeploys. Run it any time from GitHub → Actions → "NewsWatch daily refresh" → Run workflow.
- **Bookmarks** are personal to each visitor's browser.
- Tests: `node tests/newswatch.test.mjs` (dev server running).

## Source video libraries (other publishers)

Videos published by other channels are never turned into "The Watchman" posts. They live in research libraries, credited to each channel and played via YouTube embed:

- `/antichrist/source-videos`: Prince Hassan bin Talal (data: `src/data/source-videos-prince-hassan.json`; `pinned: true` = the Watchman's own picks, shown first on the Antichrist page).
- To rebuild: put links in `scripts/source-videos/direct.txt` (and playlist entries in `playlist.json`), run `node scripts/source-videos/meta.mjs`, then regenerate the JSON. Videos from The Revelation Watchman channel go into `scripts/youtube/links.txt` instead.
