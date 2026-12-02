# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Proposed, awaiting owner approval (owner asked for a zero-cost build): Astro (static-first, islands for interactive parts) + Sanity (hosted CMS, free tier) + Supabase (auth + comments, free tier) on Cloudflare Pages (free, commercial use allowed). Email: GoHighLevel/LeadConnector via webhook (confirmed; keep provider swappable). Donations: Stripe Payment Link (confirmed). Comments: custom on Supabase (confirmed).

## Users

Bible-believing Christians who sense the times are changing and want Scripture, not speculation, to explain the news. Mostly arriving on phones from YouTube, TikTok and X clips, often anxious about world events. Four groups (see docs/BRIEF.md): Watchers (core, already into prophecy), Seekers (newer or unsettled believers), the Curious (drawn by UFO/Nephilim/Enoch/AI topics, sometimes not yet believers), and Students and teachers (pastors, small-group leaders).

## Product Purpose

The home base of The Revelation Watchman ministry (West "Watchman" Brooks, NDUR Watchman LLC). Three jobs: Teach end-time prophecy from Scripture; Track current events against specific prophecies in a living record; Gather a community of watchmen. Success: a visitor arrives worried about the headlines and leaves grounded in Scripture, watchful and at peace. Primary conversion is email signup; then YouTube subscribers, book sales, comments and donations.

## Positioning

Social platforms give the Watchman's teaching reach; this site gives it depth and structure they can't: a Prophecy Tracker where every prophecy is one record with Scripture, status and evidence, and every post links back to it through a Prophetic Connection; topic hubs with Start Here paths; living Case Files with changelogs; and a moderated, Scripture-first community with replies from the Watchman himself.

## Operating Context

Content is published by one non-developer (the Watchman) through a CMS: Videos (YouTube embeds with chapters), Articles, News Briefs (300–600 words, cited sources), Case Files (with changelog), Study Series (Revelation 1–22, Enoch by section), Prophecy Entries and Resources. Topics are a shared taxonomy; hubs, the home feed and News fill themselves from tags. Every video is also written up as an article for search.

## Capabilities and Constraints

- Admin/CMS for every content type and Tracker entry, no code required; alt-text fields.
- Comments: email/Google sign-in, replies, upvotes, Top/Newest sort, WATCHMAN badge and pinning, report, first-time comments held, spam protection and rate limits, admin approve/hide/delete/ban. Phase 2: discussion board, member profiles.
- Newsletter, topic alerts and email-gated PDFs via GoHighLevel webhook.
- Donations via Stripe Payment Link.
- SEO: per-page metadata, Open Graph images, sitemap, clean URLs (/antichrist, /tracker/daniel-9-27), schema.org Article/VideoObject.
- Lighthouse 90+ on mobile; mobile-first.
- Zero monthly cost requested by owner; stay within free tiers.
- Must fix from old site: real Privacy Policy and Terms, a working Donate link, no leftover template text, no empty sections.
- Undecided: target numbers for goals; the list of extra PDFs and interactive tools (bracketed ideas in the brief).

## Brand Commitments

- Name: The Revelation Watchman. Theme verse Mark 13:37, "And what I say unto you I say unto all, Watch." KJV is the default translation.
- Voice: a watchman on the wall — urgent but calm, confident but humble, always pointing back to Scripture and to Christ. Clarity, not fear; end with hope and an action step ("What this means for you").
- Content naming real public figures (Pope Francis, Prince Hassan bin Talal) is framed as "the Watchman's interpretation of Scripture"; the Antichrist and False Prophet hubs carry a standing note to test everything (Acts 17:11).
- Spelling: "Nephilim" (never "Nephilims"); one heading capitalization style.
- Approved visual comps exist (Home, Antichrist hub, post with comments, Prophecy Tracker); the brief pins palette, Cinzel + Inter, and Tracker status colors. Recorded in DESIGN.md when the design system is built.

## Evidence on Hand

- Book: *The Falling Away: Revelation's Prophecy Unveiled* (Amazon). *The Jordanian Man of Sin* is in development (waitlist only).
- Film series: *The Son of Enoch*. Apparel: NDUR Apparel (ndurapparel.com).
- Channels: YouTube @TheRevelationWatchman, TikTok, Instagram, Facebook (therevelationwatchman), X.
- No real photos, portrait, logo files or book-cover files in the repo yet: use placeholders and bracketed copy. Never invent statistics, quotes, testimonials, comment content, or Tracker dates; seed entries are clearly marked samples.

## Product Principles

1. Scripture first: every claim shows its verse.
2. Peace over panic: explain, never sensationalize; every piece ends with hope and a next step.
3. One record, many views: the Tracker is the spine that every post connects back to.
4. Every page offers one clear next step toward the email list.
5. Label interpretation honestly, and keep everything visibly current.

## Accessibility & Inclusion

WCAG 2.1 AA: readable contrast on the dark theme, keyboard navigation, visible focus, semantic landmarks, real buttons and links, alt text, status never conveyed by color alone, reduced motion respected.
