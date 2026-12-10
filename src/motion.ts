// All motion is wired here, once, behind gsap.matchMedia so reduced-motion
// users get the calm version of every effect.
// GSAP core ships in the first bundle (the hero needs it at once). ScrollTrigger
// (Process only) and Lenis (mouse/trackpad only) are fetched on demand.
import { gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

const REDUCE = '(prefers-reduced-motion: reduce)';
// Lenis only where there's a wheel to smooth. On touch screens native momentum
// scrolling is already smooth and Lenis would only add per-frame work.
const FINE_POINTER = '(pointer: fine)';

export const prefersReducedMotion = (): boolean => matchMedia(REDUCE).matches;

let lenis: Lenis | null = null;
export const getLenis = (): Lenis | null => lenis;

/** Wraps each letter of the hero name in a span so it can rise in. */
function splitHeroTitle(title: HTMLElement): HTMLElement[] {
  const chars: HTMLElement[] = [];
  title.querySelectorAll<HTMLElement>('.hero__word').forEach((word) => {
    const text = word.textContent ?? '';
    word.textContent = '';
    for (const letter of text) {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = letter;
      word.appendChild(span);
      chars.push(span);
    }
  });
  return chars;
}

let st: typeof ScrollTriggerType | null = null;
let stLoading: Promise<typeof ScrollTriggerType> | null = null;

/** ScrollTrigger, loaded once and kept in sync with Lenis if Lenis is running. */
export function loadScrollTrigger(): Promise<typeof ScrollTriggerType> {
  stLoading ??= import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger);
    st = ScrollTrigger;
    lenis?.on('scroll', ScrollTrigger.update);
    return ScrollTrigger;
  });
  return stLoading;
}

/** Resolve when the display face is ready (it's preloaded), but never wait long. */
function displayFontReady(maxMs = 1200): Promise<unknown> {
  if (!document.fonts?.load) return Promise.resolve();
  return Promise.race([
    document.fonts.load('900 100px Archivo').catch(() => {}),
    new Promise((r) => setTimeout(r, maxMs)),
  ]);
}

async function heroIntro(reduce: boolean): Promise<void> {
  const title = document.querySelector<HTMLElement>('.hero__title');
  if (!title) return;
  // the name stays hidden until Archivo is here: revealing it in the fallback
  // face and then swapping to the condensed cut was the page's only layout shift
  await displayFontReady();

  if (reduce) {
    title.classList.add('is-ready');
    gsap.from(title, { opacity: 0, duration: 0.2 });
    return;
  }

  const chars = splitHeroTitle(title);
  const cut = title.querySelector('.hero__cut');
  gsap.set(chars, { yPercent: 108 });
  if (cut) gsap.set(cut, { scaleY: 0, transformOrigin: '50% 0%' });
  title.classList.add('is-ready');

  const tl = gsap.timeline({ delay: 0.08 });
  tl.to(chars, { yPercent: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 });
  if (cut) tl.to(cut, { scaleY: 1, duration: 0.35, ease: 'power2.out' }, 0.22);
}

/** Red editor's notes draw on as they come into view. */
function annotations(reduce: boolean): void {
  const notes = document.querySelectorAll<HTMLElement>('.annot');
  if (reduce || !('IntersectionObserver' in window)) {
    notes.forEach((n) => n.classList.add('is-drawn'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        // let the hero letters land before the first note scribbles in
        const wait = el.closest('.hero') ? 900 : 120;
        setTimeout(() => el.classList.add('is-drawn'), wait);
        io.unobserve(el);
      }
    },
    { threshold: 1, rootMargin: '0px 0px -12% 0px' },
  );
  notes.forEach((n) => io.observe(n));
}

/** Section headlines rise in line by line as they enter. */
function lineReveals(reduce: boolean): void {
  const heads = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) return;
  heads.forEach((h) => {
    const lines = h.querySelectorAll<HTMLElement>('.line > span');
    if (reduce) gsap.set(h, { opacity: 0 });
    else gsap.set(lines, { yPercent: 108 });
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const h = e.target as HTMLElement;
        io.unobserve(h);
        if (reduce) gsap.to(h, { opacity: 1, duration: 0.2 });
        else gsap.to(h.querySelectorAll('.line > span'), { yPercent: 0, duration: 0.55, ease: 'power3.out', stagger: 0.09 });
      }
    },
    { rootMargin: '0px 0px -15% 0px' },
  );
  heads.forEach((h) => io.observe(h));
}

let refreshQueued = 0;
/** Layout changed under ScrollTrigger (embeds, show more). Debounced. */
export function refreshScroll(): void {
  clearTimeout(refreshQueued);
  refreshQueued = window.setTimeout(() => st?.refresh(), 200);
}

function smoothScroll(): () => void {
  let cancelled = false;
  const raf = (time: number) => lenis?.raf(time * 1000);
  import('lenis').then(({ default: LenisCtor }) => {
    if (cancelled) return;
    lenis = new LenisCtor({ lerp: 0.12, smoothWheel: true });
    if (st) lenis.on('scroll', st.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  });

  // in-page anchors go through Lenis so the eased scroll and ScrollTrigger agree
  const onClick = (ev: MouseEvent) => {
    const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !lenis) return;
    const id = a.getAttribute('href')!;
    const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
    if (target === null) return;
    ev.preventDefault();
    const navH = document.getElementById('nav')?.offsetHeight ?? 0;
    lenis.scrollTo(target, { offset: target === 0 ? 0 : -navH });
    if (target instanceof HTMLElement) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };
  document.addEventListener('click', onClick);

  return () => {
    cancelled = true;
    document.removeEventListener('click', onClick);
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function initMotion(): void {
  let introDone = false;
  const mm = gsap.matchMedia();

  mm.add({ reduce: REDUCE, full: '(prefers-reduced-motion: no-preference)', fine: FINE_POINTER }, (ctx) => {
    const reduce = Boolean(ctx.conditions?.reduce);
    const fine = Boolean(ctx.conditions?.fine);
    if (!introDone) {
      void heroIntro(reduce);
      annotations(reduce);
      lineReveals(reduce);
      introDone = true;
    }
    if (!reduce && fine) return smoothScroll();
    return undefined;
  });
}
