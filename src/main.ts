import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/nav.css';
import './styles/sections/hero.css';
import './styles/sections/work.css';
import './styles/sections/clients.css';
import './styles/sections/process.css';
import './styles/sections/contact.css';

import { TELEGRAM_URL, X_URL } from './config';
import { initMotion, prefersReducedMotion, refreshScroll } from './motion';
import { initTimecode, refreshMarkers } from './timecode';
import { initCaptions } from './captions';
import { initEmbeds } from './embeds';
import { initWork } from './work';
import { initContact } from './contact';

// keep hard-coded hrefs in the HTML honest if config changes
document.querySelectorAll<HTMLAnchorElement>('[data-link="telegram"]').forEach((a) => (a.href = TELEGRAM_URL));
document.querySelectorAll<HTMLAnchorElement>('[data-link="x"]').forEach((a) => (a.href = X_URL));

// hairline under the nav once the page moves
const nav = document.getElementById('nav');
const onScroll = () => nav?.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// hero animations (REC blink) cost nothing once the hero has scrolled away
const hero = document.querySelector('.hero');
if (hero && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => hero.classList.toggle('is-offscreen', !e.isIntersecting)).observe(hero);
}

initMotion();
initTimecode();
initCaptions(prefersReducedMotion());

const onLayoutChange = () => {
  refreshMarkers();
  refreshScroll();
};
initWork(onLayoutChange);
initEmbeds(onLayoutChange);
// Process (and ScrollTrigger with it) loads once the page has settled: it's far
// down the page, and keeping it out of the first bundle keeps the main thread
// free while the hero boots. Early enough that anchors land on final positions.
const loadProcess = () => import('./process').then((m) => m.initProcess());
if ('requestIdleCallback' in window) {
  addEventListener('load', () => requestIdleCallback(() => void loadProcess(), { timeout: 2000 }), { once: true });
} else {
  addEventListener('load', () => setTimeout(loadProcess, 300), { once: true });
}
initContact(prefersReducedMotion());
