# Changelog

## Unreleased

### Fixed
- NewsWatch: Bing sometimes returns host-relative image paths (/th?id=…), which broke those story images; the fetcher now makes them absolute, and the 6 affected stories were repaired.
- Content stuck invisible (Latest Updates feed, Tracker timeline stops, Go Deeper panels, topic hub sections): a stale dev-server dependency cache stopped the motion libraries loading, and because the scroll-reveal code shared that script, nothing faded in. Motion now loads separately; if it fails, reveals still run and the timeline shows fully lit.

### Added
- Tracker: entries can show several Scripture passages (`quotes`, each with its own translation and highlighted phrases) and several images side by side (`figures`). The resurrection entry now quotes Revelation 17:8, 17:11 and Daniel 8:23 in the NKJV, highlighting "will ascend out of the bottomless pit", "the eighth" and "a king shall arise", with the owner's funeral image and resurrection illustration.
- Tracker: Revelation 17:11 "the eighth" entry retitled, quoted and summarised in the NKJV; added the owner's Pope Francis 2013 balcony image (bottom strip with the watermark trimmed), tagged Illustration.
- Tracker: Revelation 17:10 "short space" entry retitled and quoted in the NKJV ("The other has not yet come. And when he comes, he must continue a short time."); new `scriptureVersion` field labels the translation. Added the owner's Benedict XVI 2013 departure image (watermark removed), tagged Illustration.
- Tracker: John Paul II portrait on Revelation 17:10 (the sixth king), tagged Illustration.
- Tracker: portrait gallery (`gallery` field) above the title; first use shows the five fallen kings of Revelation 17:10 (Pius XI, Pius XII, St. John XXIII, St. Paul VI, John Paul I), tagged Illustrations. Swipeable row on phones.
- Tracker: owner's seven hills of Rome map artwork on Revelation 17:9, tagged Illustration.
- Tracker: owner's inquisition trial artwork on Revelation 17:6 (blood of the saints), tagged Illustration.
- Tracker: owner's golden chalice artwork on Revelation 17:4–5 (the golden cup), tagged Illustration.
- Tracker: replaced the purple and scarlet Harlot artwork with the owner's new version (jeweled tiara, pearls, golden cup).
- Tracker: owner's jeweled-tiara artwork on Revelation 17:4–5 (gold, precious stones and pearls), tagged Illustration.
- Tracker: owner's Harlot artwork on Revelation 17:4–5 (purple and scarlet), tagged Illustration.
- Tracker: 1967 Jerusalem photo on Luke 21:24. Header images now keep their own shape (`imageSize`) instead of being cropped to a wide strip.
- Tracker entries can carry a header image (`image`, `imageAlt`, `imageNote`) shown above the title and used as the share image. First one: the owner's 1948 "Israel Becomes a Nation" newspaper artwork on Isaiah 66:8, tagged Illustration.
- Header: News is now a dropdown (Latest News, NewsWatch) so visitors can go straight to NewsWatch; the mobile menu lists both. Dropdown script now handles any number of menus.
- Social channels replace on-site comments (owner decision): new SocialLinks icons (YouTube, Facebook, Instagram, TikTok, X) in the footer, the home signup section and a Community page of follow cards. Every post ends with "Join the discussion": video posts link straight to that video's YouTube comments. X shows once its profile URL is set. Removed the unconnected Comments component; privacy, terms and README updated.
- Modern-era prophecy timeline (owner's content): 17 stops from Israel 1948 through Revelation 17 to the falling away, with a "Revelation 17 prophecy initiated" era divider and the five fallen popes listed. Home: the pinned scene now glides the track sideways while the line draws and stops light; vertical on phones. Tracker: full vertical timeline with each stop's summary. New prophecy fields `era` and `details`; the line now reveals (clip-path) instead of stretching so the fulfilled/pending colour split sits in the right place.
- The Jordanian Man of Sin: owner's book cover on Resources (replaces the Coming Soon placeholder) and in the Antichrist hub waitlist box.
- Home: "Why watch" section after the book: four Scripture-referenced benefits of studying prophecy for the Christian walk, plus a real-time callout linking NewsWatch and the Tracker.

### Added — Prince Hassan bin Talal research
- NewsWatch searches for Prince Hassan are now "prince hassan bin talal jordan", "prince hassan bin talal israel" and "prince hassan bin talal" (19 relevant stories found); his stories are kept for a year (`keepDays`, new per-topic option).
- Two more of the Watchman's own videos added to the Antichrist topic (77 video pages).
- New `/antichrist/source-videos`: 100 public videos of Prince Hassan by 65 other publishers (2008–2026), credited to each channel, playable in place, with search, sort and "Watchman's picks". The Antichrist page shows six picks with a See all link. One off-topic playlist item (an audio Bible of Genesis) excluded.

### Added — NewsWatch daily news curation
- `/newswatch`: keyword-curated headlines (Pope Francis, Vatican, Prince Hassan bin Talal, Jordan, 10 Kings of Europe, European Union, Israel, Iran + Israel, Russia + Iran, Netanyahu, Third Temple, UFO/UAP) with topic strip + counts (click again to reset), search, card grid, "Why it's on the watch" links to the related teaching and Tracker entries, per-browser bookmarks with a Saved view, Load more.
- Free daily pipeline: `scripts/newswatch/fetch.mjs` (Bing News RSS, keyword-verified, de-duplicated, 30-day rolling archive) + GitHub Actions cron. Editable topics in `src/data/newswatch-topics.json`.
- Stories without a photo get a topic-colored gradient card; illustrations are never used as news images. Links from the News page and footer.
- Test: `tests/newswatch.test.mjs` (12/12 passing).

### Added — Revelation & Daniel 8 Timeline Explorer
- Interactive explorer on the Tracker page (`/tracker#timeline-explorer`), built to `docs/timeline-explorer-spec.pdf`: two timelines on one shared day scale (2,520 days; 220-day lead-in + 2,300 days), 42 selectable markers, vector icons (crowned rider, Solomon's Temple, two witnesses, seals, trumpets, bowls) with wheat, solar-eclipse and blood-moon association markers.
- Synchronized selection (mouse, touch, keyboard incl. arrow keys), day slider with cursor and Daniel-day readout, zoom (Fit/150/200/300%) with horizontal scroll, numeric placement editing with order/phase validation, S3 locked at day 220, saved in this browser with validation on load, Reset, Export JSON (`watchman-timeline.json`), 2028/2033 calendar reference cards.
- Styles namespaced under `.twx`; colors from the owner's original app. Acceptance test: `node tests/timeline-explorer.test.mjs` with the dev server running (23/23 passing).
- Resources: the planned "Seals, trumpets & bowls chart" is now the live Timeline Explorer.

### Changed — Video play button
- Play buttons are red (`--play` token) with a white arrow and a soft halo, so they stand out on busy thumbnails; slightly larger (72px).
- Large video embeds use YouTube's HD thumbnail (maxresdefault), falling back to the standard one when a video has none.

### Added — 75 YouTube videos
- One video page per unique video from the owner's lists (Antichrist, False Prophet, Revelation, Enoch, Nephilim, UFOs, Prophecy Tracker, News), with real titles, dates, lengths and descriptions from YouTube; each tagged with every topic it was listed under. First link per topic = that hub's Start Here video.
- `npm run videos` re-imports from `scripts/youtube/links.txt`.
- Prophecy Tracker page gets a "Teaching on the timeline" video list; new `prophecy-tracker` tag links to /tracker.
- Shared `postThumb` helper: YouTube thumbnails on cards, related posts and the Latest Broadcast card.
- Sample placeholder videos removed; remaining sample articles/news sorted below real content.

### Added — Portrait
- West Brooks headshot (circle crop, `public/brand/west-brooks.webp`) on the About page and the home About strip.

### Fixed — Topic banners cropped heads
- Hub banners now show the poster artwork whole at its 3:4 shape on the right, fading into the page over a blurred copy of itself, so heads and faces are never cut off. On phones the artwork sits above the title.

### Changed — Nephilim & Hybrids card
- New poster generated (Higgsfield, GPT Image 2.6) as a variation of the owner's blue-suit hybrid image: the pair on a starship bridge with rows of identical figures behind them. Alternate version kept at `public/media/posters/alternates/nephilim-a.webp`.

### Changed — Owner imagery (corrected to match the owner's title cards)
- Mapping now follows the old site's cards: News = newspaper, False Prophet = marble Pope, Antichrist = crowned portrait, Book of Revelation = The Falling Away full cover, Book of Enoch = giants, Prophecy Tracker = Vatican handshake, UFOs = pyramids craft, Nephilim & Hybrids = golden figure (old "Fulfilled Prophecies" card).
- Full Falling Away cover (series title, subtitle, author) replaces the cropped cover site-wide.
- "Illustration" tags now on News, False Prophet and Antichrist; removed from the book cover and the real handshake photo.
- Topic posters replaced with the owner's images (False Prophet, Antichrist, Revelation, Enoch, Nephilim, UFOs, Tracker, News), cropped to 3:4 and compressed to WebP.
- AI-made scenes depicting real people carry a visible "Illustration" tag on tiles and hub banners (`imageNote` field on topics), per the brief's "label interpretation" standard.
- The Falling Away cover now appears on the home book block, Resources, the book page and post sidebars.

### Added — All remaining pages (34 pages total)
- **Topic hub template** (`/false-prophet`, `/antichrist`, `/book-of-revelation`, `/book-of-enoch`, `/nephilim-hybrids`, `/ufos-abductions`): poster banner, Start Here intro, Scripture chips, standing Acts 17:11 note (False Prophet, Antichrist), featured Case File, cornerstone video, filterable latest posts, sidebar (related prophecies, key Scriptures, other topics, topic alerts). Revelation gets a chapter study index; Enoch a Son of Enoch card; Antichrist a waitlist for the upcoming book.
- **Post template** (`/videos/…`, `/articles/…`, `/news/…`, `/case-files/…`): breadcrumb, tags, chapters, Scripture blockquotes, "What this means for you", sources, Prophetic Connection, case-file changelog, share bar, discussion section, related posts and book promo. schema.org Article/NewsArticle/VideoObject.
- **Prophecy Tracker** (`/tracker`): status counts, timeline, search, status chips, topic filter, animated table (cards on mobile), `?status=` deep links. **Detail pages** (`/tracker/<id>`): KJV text, facts, evidence, linked teaching, alerts, previous/next.
- **News** (`/news`) with topic filters; **Resources** (`/resources`) with books, email-gated PDFs, tools and links; **The Falling Away** page with sample-chapter signup; **Community** with guidelines; **About** with story, statement of faith, interpretation note, Donate and contact form; **Privacy**, **Terms** (marked drafts for review); **404**.
- Discussion section is designed and structured; sign-in/posting are disabled until Supabase is connected (no fake interactivity).
- Components: PageBanner, PostList, Timeline, ShareBar, Comments; `changelog` field on posts.
- Tags without a hub page (Israel, End-Time Signs) render as plain labels instead of dead links. Link check: 0 broken internal links.

### Changed — Brand
- Replaced the placeholder eye mark with the owner's Revelation Watchman badge in the header, opening sequence and footer; favicon and Apple touch icon cropped from the badge's centre circle.

### Changed — "The Night Watch" redesign (Home)
- Cinematic direction informed by the Awwwards Film & TV winners: full-screen film hero, opening sequence, scroll-driven scenes.
- Generated media (Higgsfield): 4 silent film loops (hero night wall, star field, candlelit scroll, dawn) made seamless by forward/reverse looping, and 8 symbolic topic posters. Files in `public/media/`.
- Hero: full-bleed film, giant "WATCH." with letter-by-letter mask reveal, latest-broadcast card, scroll cue.
- Opening sequence (eye draws, gold line, curtain lifts), once per session, skippable, off for reduced motion.
- Scripture marquee; editorial feed with a 2×2 lead story; poster-wall topics with clip-path reveals; pinned Tracker timeline scene that draws as you scroll; book cover tilt over candlelight; dawn signup.
- Motion layer (`src/scripts/motion.ts`): GSAP + ScrollTrigger, Lenis smooth scroll, film grain overlay. All motion off under `prefers-reduced-motion`.
- Header is transparent over the hero and turns solid on scroll; top-level Tracker link added.
- Review switches: `?nointro` skips the opening sequence; `?static` turns all motion off (for screenshots/QA).

### Added
- Project setup: Astro (static), sitemap, self-hosted Cinzel + Inter, redirects from old site URLs.
- Brief (`docs/BRIEF.md`) and product record (`PRODUCT.md`); impeccable and emil-design-eng skills in `.claude/skills/`.
- Content model: topics, prophecies (Tracker), posts (video/article/news/case file), resources, with clearly marked sample entries.
- Design system: tokens, buttons, chips, panels, forms, type scale, reveal-on-scroll, reduced-motion handling.
- Components: Header (sticky, Prophecy dropdown, mobile drawer), Footer, Logo, Icon set, MediaPlaceholder, YouTube facade, PostCard, StatusBadge, ScriptureQuote, PropheticConnection, NewsletterForm (GoHighLevel webhook), Starfield ornament.
- Home page: latest-broadcast hero, filterable "Latest updates" feed with load more, topic tiles, Tracker teaser with count-up, book block, go-deeper cards, About strip, newsletter.
