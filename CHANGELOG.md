# Changelog

## Unreleased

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
