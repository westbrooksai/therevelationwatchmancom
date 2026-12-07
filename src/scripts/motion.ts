/**
 * Site motion layer (emil-design-eng rules):
 * - calm, deliberate, ease-out; nothing bounces; UI stays under 300ms (scenes are scroll-scrubbed).
 * - prefers-reduced-motion: no smooth scroll, no scrubbing, no splits; content is simply visible.
 * Hooks (data attributes):
 *   [data-split]       letters rise from behind a mask (on load or when scrolled into view)
 *   [data-clip]        image reveals upward with a clip-path wipe when scrolled into view
 *   [data-parallax=n]  drifts n% of its height while its section scrolls past
 *   [data-tilt]        book-cover tilt that settles as its section rises
 *   [data-timeline]    prophecy timeline: line draws and stops light up, scrubbed (pinned on desktop)
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce =
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('static');
const EASE = 'expo.out';

/* ---------- Smooth scroll (pointer devices only; touch keeps native momentum) ---------- */
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // in-page anchors (#subscribe) glide instead of jumping
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    const el = document.querySelector(a.hash);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el as HTMLElement, { offset: -72, duration: 1.4 });
    history.replaceState(null, '', a.hash);
  });
}

/* ---------- Split-letter reveals ---------- */
function split(el: HTMLElement) {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text.trim());
  el.innerHTML = text
    .split(/(\s+)/)
    .map((word) =>
      /^\s+$/.test(word)
        ? word
        : `<span class="sw" aria-hidden="true">${[...word].map((c) => `<span class="sc"><span>${c}</span></span>`).join('')}</span>`,
    )
    .join('');
  return el.querySelectorAll<HTMLElement>('.sc > span');
}

const introPlaying = !document.documentElement.classList.contains('no-intro');
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  if (reduce) return;
  const chars = split(el);
  const onLoad = el.dataset.split === 'load';
  const tween = gsap.from(chars, {
    yPercent: 110,
    duration: 1.1,
    ease: EASE,
    stagger: 0.045,
    delay: onLoad ? (introPlaying ? 1.75 : 0.15) : 0,
    paused: !onLoad,
  });
  if (!onLoad) ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => tween.play() });
});

/* Load-sequence companions (fade-and-rise after the title) */
if (!reduce) {
  gsap.from('[data-after-title]', {
    autoAlpha: 0, y: 18, duration: 0.9, ease: EASE, stagger: 0.09,
    delay: introPlaying ? 2.15 : 0.5,
  });
}

/* ---------- Clip-path image reveals ---------- */
if (!reduce) {
  ScrollTrigger.batch('[data-clip]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.fromTo(els,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', stagger: 0.09 }),
  });
}

/* ---------- Parallax ---------- */
if (!reduce) {
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = Number(el.dataset.parallax || 10);
    gsap.fromTo(el, { yPercent: -amt / 2 }, {
      yPercent: amt / 2, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* ---------- Book tilt ---------- */
if (!reduce) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    gsap.fromTo(el, { rotateY: -24, rotateX: 6, y: 40 }, {
      rotateY: -8, rotateX: 0, y: 0, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top 85%', end: 'center 55%', scrub: 0.6 },
    });
  });
}

/* ---------- Prophecy timeline scene ---------- */
document.querySelectorAll<HTMLElement>('[data-timeline]').forEach((tl) => {
  const fill = tl.querySelector<HTMLElement>('[data-tl-fill]')!;
  const stops = [...tl.querySelectorAll<HTMLElement>('[data-tl-stop]')];
  const track = tl.querySelector<HTMLElement>('[data-tl-track]');
  const viewport = tl.querySelector<HTMLElement>('[data-tl-viewport]');
  const scene = tl.closest<HTMLElement>('[data-scene]');
  if (reduce) { stops.forEach((s) => s.classList.add('lit')); fill.style.clipPath = 'none'; return; }

  // Desktop: pin the scene, glide the track sideways and draw the line across it; stops light as the line reaches them.
  const buildHorizontal = () => {
    viewport!.style.overflowX = 'hidden';
    viewport!.scrollLeft = 0;
    const dist = () => Math.max(0, track!.scrollWidth - viewport!.clientWidth);
    const t = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: scene!, start: 'top top', end: () => `+=${dist() + innerHeight * 0.6}`, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true },
    });
    t.fromTo(track!, { x: 0 }, { x: () => -dist(), duration: 1 }, 0);
    t.fromTo(fill, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0); // reveal, not stretch, so the colour split stays put
    t.eventCallback('onUpdate', () => {
      const reach = t.progress() * fill.parentElement!.offsetWidth + 24;
      stops.forEach((s) => s.classList.toggle('lit', s.offsetLeft <= reach));
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); gsap.set(track!, { clearProps: 'transform' }); gsap.set(fill, { clearProps: 'clipPath' }); viewport!.style.overflowX = ''; };
  };
  // Vertical (phones/tablets, or no scene): the line draws down as you scroll.
  const buildVertical = () => {
    const t = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 55%', scrub: 0.8 } });
    t.fromTo(fill, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 });
    t.eventCallback('onUpdate', () => {
      const reach = t.progress() * fill.parentElement!.offsetHeight + 12;
      stops.forEach((s) => s.classList.toggle('lit', s.offsetTop <= reach));
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); gsap.set(fill, { clearProps: 'clipPath' }); };
  };
  const mm = gsap.matchMedia();
  if (scene && track && viewport) mm.add('(min-width: 1024px)', buildHorizontal);
  mm.add(scene && track && viewport ? '(max-width: 1023px)' : 'all', buildVertical);
});

/* Refresh measurements once media and fonts settle */
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
