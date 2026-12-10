// The hero phone: real hook lines, revealed word by word like burned-in captions.

interface HookLine {
  text: string;
  /** index of the word painted GM yellow */
  hi: number;
}

const LINES: HookLine[] = [
  { text: 'Most investors are missing the structural shift.', hi: 5 },
  { text: 'Early Bitcoin miners were the greatest value creators in history.', hi: 1 },
  { text: "Once the cage door closes, it's a fight.", hi: 7 },
  { text: 'Stop chasing exchange listings. Play the macro narrative.', hi: 6 },
  { text: 'He started with 10 SOL. Three were left after week one.', hi: 5 },
];

const WORD_MS = 120;
const LINE_MIN_MS = 2500;
const HOLD_AFTER_MS = 1300;
const OUT_MS = 200;

export function initCaptions(reduce: boolean): void {
  const cap = document.querySelector<HTMLElement>('[data-caption]');
  const bar = document.querySelector<HTMLElement>('.phone__bar i');
  const tc = document.querySelector<HTMLElement>('.phone__tc');
  if (!cap) return;

  // Reduced motion: the static first line already in the markup is the whole show.
  if (reduce) return;

  let lineIdx = 0;
  let timers: number[] = [];
  let running = false;
  let clockStart = 0;
  let clockRaf = 0;

  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

  const render = (line: HookLine): HTMLElement[] => {
    cap.classList.remove('is-out');
    cap.classList.add('is-live');
    cap.textContent = '';
    const words = line.text.split(' ');
    return words.map((w, i) => {
      const span = document.createElement(i === line.hi ? 'em' : 'span');
      span.className = 'w';
      span.textContent = w;
      cap.appendChild(span);
      if (i < words.length - 1) cap.appendChild(document.createTextNode(' '));
      return span;
    });
  };

  const play = () => {
    const line = LINES[lineIdx];
    const spans = render(line);
    const dur = Math.max(LINE_MIN_MS, spans.length * WORD_MS + HOLD_AFTER_MS);

    spans.forEach((s, i) => later(() => s.classList.add('on'), 60 + i * WORD_MS));

    if (bar) {
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      void bar.offsetWidth;
      bar.style.transition = `transform ${dur}ms linear`;
      bar.style.transform = 'scaleX(1)';
    }

    later(() => cap.classList.add('is-out'), dur - OUT_MS);
    later(() => {
      lineIdx = (lineIdx + 1) % LINES.length;
      play();
    }, dur);
  };

  // tiny on-screen clock, 00:SS:FF, so the preview feels like it's playing.
  // ~12 updates a second is plenty to read as running; every frame was a style
  // pass 60 times a second for a decoration.
  let lastPaint = 0;
  const tick = (now: number) => {
    if (tc && now - lastPaint >= 80) {
      lastPaint = now;
      const t = (now - clockStart) / 1000;
      const ss = Math.floor(t) % 60;
      const ff = Math.floor((t % 1) * 30);
      tc.textContent = `00:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
    }
    clockRaf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (running) return;
    running = true;
    clockStart = performance.now();
    clockRaf = requestAnimationFrame(tick);
    play();
  };
  const stop = () => {
    if (!running) return;
    running = false;
    clear();
    cancelAnimationFrame(clockRaf);
  };

  let onScreen = true;
  const sync = () => (onScreen && !document.hidden ? start() : stop());

  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
  }).observe(cap.closest('.phone') ?? cap);
  document.addEventListener('visibilitychange', sync);
}
