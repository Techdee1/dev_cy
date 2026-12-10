// X embeds, loaded as late and as carefully as possible.
// Every embed starts as our own static card (rendered at build). widgets.js is
// fetched once, when Work is about a viewport away (and only after the visitor
// has scrolled or tapped, so an idle page load never pays for it). Each
// chapter's post is mounted as it nears the viewport. If X never answers, the
// card stays.
//
// What X actually renders for these posts is the bare player, sized to the
// video (16:9 or 1:1). The frame reserves that exact aspect (clips.ts), the
// player sits inside it absolutely, and the title card only fades out once the
// player has real height. X fires "rendered" while its iframe is still 2px tall
// and sizes it later, only once it's on screen, so the event alone is not enough.

interface TwttrEvent { target: Element | null }
interface Twttr {
  ready(cb: (t: Twttr) => void): void;
  widgets: { load(el?: Element): Promise<unknown> };
  events: { bind(name: 'rendered', cb: (e: TwttrEvent) => void): void };
}
declare global {
  interface Window { twttr?: Twttr }
}

const ARM_EVENTS = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
const WIDGETS_SRC = 'https://platform.twitter.com/widgets.js';
const SCRIPT_TIMEOUT_MS = 12000;
const EMBED_TIMEOUT_MS = 15000;

let loader: Promise<Twttr> | null = null;
let onRenderedHook: (() => void) | null = null;

function loadWidgets(): Promise<Twttr> {
  if (loader) return loader;
  loader = new Promise<Twttr>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = WIDGETS_SRC;
    s.async = true;
    s.charset = 'utf-8';
    s.onerror = () => reject(new Error('widgets.js blocked'));
    s.onload = () => {
      const t = window.twttr;
      if (!t?.ready) return reject(new Error('twttr missing'));
      t.ready((tt) => {
        tt.events.bind('rendered', handleRendered);
        resolve(tt);
      });
    };
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('widgets.js timeout')), SCRIPT_TIMEOUT_MS);
  });
  // a rejected loader is final for this page view: cards stay, nothing retries
  loader.catch(() => document.querySelectorAll<HTMLElement>('[data-embed][data-state="loading"]').forEach(fail));
  return loader;
}

function setStatus(host: HTMLElement, text: string): void {
  const el = host.querySelector<HTMLElement>('[data-embed-status]');
  if (el) el.textContent = text;
}

function fail(host: HTMLElement): void {
  if (host.dataset.state === 'rendered') return;
  host.dataset.state = 'failed';
  host.querySelector('.embed__live')?.replaceChildren();
  setStatus(host, 'Embed offline');
}

function handleRendered(e: TwttrEvent): void {
  const host = e.target?.closest<HTMLElement>('[data-embed]');
  if (!host || host.dataset.state === 'failed') return;
  host.dataset.state = 'rendered';
  const iframe = host.querySelector('iframe');
  const frame = host.querySelector<HTMLElement>('.embed__frame');
  if (!iframe || !frame) return;

  const ro = new ResizeObserver(() => {
    const h = iframe.offsetHeight;
    if (h < frame.offsetHeight * 0.5) return; // still X's 2px placeholder
    // X served something taller than the player (a full post card): let the frame
    // grow rather than crop it. Rare; costs one shift.
    if (h > frame.offsetHeight + 24) host.classList.add('is-tall');
    host.classList.add('is-rendered');
    setStatus(host, 'Playing from X');
    onRenderedHook?.();
    ro.disconnect();
  });
  ro.observe(iframe);
}

function blockquoteFor(url: string, theme: string): HTMLQuoteElement {
  const bq = document.createElement('blockquote');
  bq.className = 'twitter-tweet';
  bq.dataset.theme = theme;
  bq.dataset.dnt = 'true';
  bq.dataset.conversation = 'none';
  bq.dataset.align = 'center';
  bq.dataset.mediaMaxWidth = '420';
  const a = document.createElement('a');
  a.href = url;
  bq.appendChild(a);
  return bq;
}

// X's embed setup is heavy script. Never start it mid-swipe: wait for a beat of
// scroll quiet, so it lands between gestures instead of dropping frames in one.
let lastScroll = 0;
addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
function scrollIdle(quietMs = 150): Promise<void> {
  return new Promise((resolve) => {
    const check = () => {
      const wait = quietMs - (performance.now() - lastScroll);
      if (wait <= 0) resolve();
      else setTimeout(check, wait);
    };
    check();
  });
}

async function mount(host: HTMLElement): Promise<void> {
  if (host.dataset.state) return;
  host.dataset.state = 'loading';
  setStatus(host, 'Loading from X');
  setTimeout(() => host.dataset.state === 'loading' && fail(host), EMBED_TIMEOUT_MS);

  try {
    const twttr = await loadWidgets();
    await scrollIdle();
    const live = host.querySelector<HTMLElement>('.embed__live');
    if (!live || host.dataset.state !== 'loading') return;
    // the blockquote only exists once widgets.js is here, so its own page scan
    // can never render embeds we haven't asked for yet
    live.appendChild(blockquoteFor(host.dataset.url!, host.dataset.theme ?? 'dark'));
    await twttr.widgets.load(live);
  } catch {
    fail(host);
  }
}

export function initEmbeds(onRendered?: () => void): void {
  onRenderedHook = onRendered ?? null;
  const section = document.getElementById('work');
  const hosts = document.querySelectorAll<HTMLElement>('[data-embed]');
  if (!section || !hosts.length || !('IntersectionObserver' in window)) return;

  // 1. fetch widgets.js once Work is roughly one viewport away, but never on an
  //    untouched page load: arm on the first scroll, wheel, touch or key.
  const near = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadWidgets().catch(() => {});
        near.disconnect();
      }
    },
    { rootMargin: '100% 0px' },
  );

  // 2. mount each tweet as its chapter approaches. Embeds inside the collapsed
  //    "more cuts" list are display:none, so they can't intersect until expanded.
  const each = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const host = e.target as HTMLElement;
        if (host.closest('[hidden]')) continue;
        each.unobserve(host);
        mount(host);
      }
    },
    { rootMargin: '800px 0px' },
  );

  // both observers wait for the first interaction
  const arm = () => {
    for (const ev of ARM_EVENTS) removeEventListener(ev, arm);
    near.observe(section);
    hosts.forEach((h) => each.observe(h));
  };
  for (const ev of ARM_EVENTS) addEventListener(ev, arm, { passive: true });
}
