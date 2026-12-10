// V3 PROCESS: an NLE timeline. Desktop pins and scrubs a red playhead across the
// clip blocks; mobile stacks them with the playhead as a filling vertical rail,
// no pin. Reduced motion: no pin, no scrub, every block lit.
import { gsap } from 'gsap';
import { loadScrollTrigger } from './motion';

const REDUCE = '(prefers-reduced-motion: reduce)';
const DESKTOP = '(min-width: 1100px)';
// matchMedia only runs a callback when at least one condition matches, so the
// mobile case needs its own query or it never runs at all
const MOBILE = '(max-width: 1099px)';

export async function initProcess(): Promise<void> {
  const ScrollTrigger = await loadScrollTrigger();
  const section = document.querySelector<HTMLElement>('.process');
  const pin = section?.querySelector<HTMLElement>('.process__pin');
  const lane = section?.querySelector<HTMLElement>('.tl__lane');
  const blocks = Array.from(section?.querySelectorAll<HTMLElement>('.blk') ?? []);
  const head = section?.querySelector<HTMLElement>('.tl__head');
  const fill = section?.querySelector<HTMLElement>('.tl__fill');
  const dot = section?.querySelector<HTMLElement>('.tl__dot');
  if (!section || !pin || !lane || !head || !fill || !dot || !blocks.length) return;

  const light = (pos: number, axis: 'x' | 'y') => {
    for (const b of blocks) {
      const start = axis === 'x' ? b.offsetLeft : b.offsetTop;
      b.classList.toggle('is-on', pos >= start + 2);
    }
  };

  const mm = gsap.matchMedia();
  mm.add({ reduce: REDUCE, desktop: DESKTOP, mobile: MOBILE }, (ctx) => {
    const { reduce, desktop } = ctx.conditions as { reduce: boolean; desktop: boolean };

    if (reduce) {
      blocks.forEach((b) => b.classList.add('is-on'));
      gsap.set(head, { x: () => lane.offsetWidth - 2 });
      gsap.set(fill, { scaleY: 1 });
      gsap.set(dot, { y: () => lane.offsetHeight });
      return;
    }

    if (desktop) {
      gsap.set(head, { x: 0 });
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=130%',
        pin,
        scrub: 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = self.progress * (lane.offsetWidth - 2);
          gsap.set(head, { x });
          light(x, 'x');
        },
      });
      return () => st.kill();
    }

    // mobile and tablet: no pin, the rail fills as the stack scrolls past
    gsap.set(fill, { scaleY: 0 });
    gsap.set(dot, { y: 0 });
    const st = ScrollTrigger.create({
      trigger: lane,
      start: 'top 72%',
      end: 'bottom 55%',
      scrub: 0.3,
      onUpdate: (self) => {
        const y = self.progress * lane.offsetHeight;
        gsap.set(fill, { scaleY: self.progress });
        gsap.set(dot, { y });
        light(y, 'y');
      },
    });
    return () => st.kill();
  });
}
