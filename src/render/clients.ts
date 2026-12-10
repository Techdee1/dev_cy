// Build-time HTML for the client list: a typographic list, not a logo wall.
// Respects SHOW_BETTING_WORK through visibleClients().
import { visibleClients } from '../data/clients.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderClients(): string {
  const rows = visibleClients()
    .map(
      (c, i) => `
        <li class="client">
          <span class="client__no mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <span class="client__name">${esc(c.name)}</span>
          ${c.meta ? `<span class="client__meta mono">${esc(c.meta)}</span>` : ''}
        </li>`,
    )
    .join('');
  return `<ul class="clients__list">${rows}
        <li class="client client--more"><span class="client__no mono" aria-hidden="true">++</span><span class="client__name">&amp; more</span></li>
      </ul>`;
}
