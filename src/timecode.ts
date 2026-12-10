// The page is a 90 second reel at 30fps. Scroll position is the playhead.
// - [data-timecode] elements tick live with scroll (corner chip, hero REC line).
// - [data-tc-at] elements are static markers: they show the timecode the live
//   readout will hit when their anchor reaches the top of the viewport.
//   data-tc-at="ff" shows frames, anything else shows HH:MM:SS.
const FPS = 30;
const REEL_SECONDS = 90;
const TOTAL_FRAMES = FPS * REEL_SECONDS;

const pad = (n: number) => String(n).padStart(2, '0');

export function formatTimecode(frame: number): string {
  const ff = frame % FPS;
  const totalSeconds = Math.floor(frame / FPS);
  const ss = totalSeconds % 60;
  const mm = Math.floor(totalSeconds / 60) % 60;
  const hh = Math.floor(totalSeconds / 3600);
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const frameAt = (y: number) => Math.round(Math.min(1, Math.max(0, y / maxScroll())) * TOTAL_FRAMES);

let markersQueued = false;

/** Recompute every [data-tc-at] marker. Cheap; batched to one per frame. */
export function refreshMarkers(): void {
  if (markersQueued) return;
  markersQueued = true;
  requestAnimationFrame(() => {
    markersQueued = false;
    const navH = document.getElementById('nav')?.offsetHeight ?? 0;
    document.querySelectorAll<HTMLElement>('[data-tc-at]').forEach((el) => {
      const anchor = el.closest<HTMLElement>('[data-tc-anchor]') ?? el;
      const y = anchor.getBoundingClientRect().top + scrollY - navH;
      const tc = formatTimecode(frameAt(y));
      el.textContent = el.dataset.tcAt === 'ff' ? tc : tc.slice(0, 8);
    });
  });
}

export function initTimecode(): void {
  const live = Array.from(document.querySelectorAll<HTMLElement>('[data-timecode]'));

  let queued = false;
  let last = '';
  const update = () => {
    queued = false;
    const tc = formatTimecode(frameAt(scrollY));
    if (tc === last) return;
    last = tc;
    for (const el of live) el.textContent = tc;
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();

  // page height changes (embeds rendering, "show more") move every marker
  new ResizeObserver(() => {
    refreshMarkers();
    onScroll();
  }).observe(document.body);
  document.fonts?.ready.then(refreshMarkers);
  refreshMarkers();
}
