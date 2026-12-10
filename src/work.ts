// "Show N more" toggle for the collapsed cuts.
import { refreshMarkers } from './timecode';

export function initWork(onLayoutChange: () => void): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-more]');
  if (!btn) return;
  const list = document.getElementById(btn.getAttribute('aria-controls') ?? '');
  const label = btn.querySelector<HTMLElement>('.more__label');
  if (!list || !label) return;
  const count = btn.dataset.count ?? '';

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
    label.textContent = open ? 'Show fewer' : `Show ${count} more`;
    refreshMarkers();
    onLayoutChange();
  });
}
