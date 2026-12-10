// OUT CONTACT: Discord copy button, and the GM mug.
// Three.js is dynamically imported when Contact is 600px away, and only when the
// device should run it. Otherwise the static fallback image (already in the HTML)
// is the mug.

function initCopy(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const note = btn.parentElement?.querySelector<HTMLElement>('.crow__note');
    let timer = 0;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy ?? '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // old browsers / insecure contexts: select-and-copy fallback
        const ta = Object.assign(document.createElement('textarea'), { value: text });
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      }
      if (!note) return;
      note.textContent = ok ? 'Copied' : 'Copy failed';
      btn.classList.toggle('is-copied', ok);
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        note.textContent = '';
        btn.classList.remove('is-copied');
      }, 1500);
    });
  });
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function shouldRender3D(reduce: boolean): boolean {
  if (reduce || !hasWebGL()) return false;
  const mobileViewport = matchMedia('(max-width: 767px)').matches;
  const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4 && mobileViewport;
  return !lowEnd;
}

function initMug(reduce: boolean): void {
  const host = document.querySelector<HTMLElement>('[data-mug]');
  if (!host || reduce || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(
    async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      // the WebGL probe creates a GL context: expensive, so only now, not at boot
      if (!shouldRender3D(reduce)) return;
      try {
        const { mountMug } = await import('./mug/scene');
        mountMug(host);
      } catch {
        // any failure leaves the static mug in place
      }
    },
    { rootMargin: '600px 0px' },
  );
  io.observe(host);
}

export function initContact(reduce: boolean): void {
  initCopy();
  initMug(reduce);
}
