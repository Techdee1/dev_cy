// Build-time HTML for the Work section, injected into index.html by the Vite
// plugin in vite.config.ts. Pure string functions: no DOM, runs in Node.
import { visibleClips, type Clip, type ClipCategory } from '../data/clips.ts';
import { X_HANDLE } from '../config.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmt = (n: number) => n.toLocaleString('en-US');
const two = (n: number) => String(n).padStart(2, '0');

const CATEGORY: Record<ClipCategory, string> = {
  podcast: 'Podcast',
  brand: 'Brand',
  event: 'Event',
  betting: 'Promo',
};

/** The one chapter that gets the red "this is the hook" arrow. */
const ARROW_ON = 'ufc-walkout';

// a loose, slightly wobbly hand-drawn arrow: tail swoops from the right, head points down-left
const ARROW_SVG = `<svg class="annot__svg" viewBox="0 0 120 44" aria-hidden="true"><path pathLength="1" d="M112 6c-14 2-34 3-52 9-17 6-29 13-37 23" /><path pathLength="1" d="M14 26c3 5 6 9 9 14 5-2 11-3 17-3" /></svg>`;

function stat(c: Clip): string {
  if (c.lead) {
    return `<p class="chapter__stat"><span class="chapter__label mono">Biggest client</span><strong class="chapter__lead">${esc(c.lead)}</strong></p>`;
  }
  if (c.views == null) return '';
  return `<p class="chapter__stat"><span class="chapter__label mono">Views on X</span><strong class="chapter__views">${fmt(c.views)}</strong></p>`;
}

// The card is the player frame: header, a frame at the clip's exact aspect, footer.
// The frame holds our title card until X's player is really there, and keeps it
// for good if X never loads.
function embed(c: Clip, no: string): string {
  const aspect = c.aspect ?? '16:9';
  const views = c.views != null ? `${fmt(c.views)} views` : esc(c.lead ?? '');
  return `<figure class="embed" data-embed data-url="${esc(c.url)}" data-aspect="${aspect}">
        <figcaption class="embed__top mono"><span>X · ${esc(X_HANDLE)}</span><span data-embed-status>Clip ${no}</span></figcaption>
        <div class="embed__frame" style="--ar: ${aspect.replace(':', ' / ')}">
          <div class="embed__poster">
            <span class="embed__fmt mono" aria-hidden="true">${aspect} · Paused</span>
            <span class="embed__play" aria-hidden="true"></span>
            <p class="embed__subject">${esc(c.subject)}</p>
            <p class="embed__note">${esc(c.note)}</p>
          </div>
          <div class="embed__live"></div>
        </div>
        <p class="embed__foot"><span class="embed__views mono">${views}</span><a class="embed__link" href="${esc(c.url)}" target="_blank" rel="noopener">Watch on X <span aria-hidden="true">↗</span><span class="visually-hidden">: ${esc(c.subject)}</span></a></p>
      </figure>`;
}

function chapter(c: Clip, index: number, compact: boolean): string {
  const no = two(index + 1);
  const note =
    c.id === ARROW_ON
      ? `<div class="chapter__hook"><span class="annot annot--arrow"><span class="annot__label mono" aria-hidden="true">The hook</span>${ARROW_SVG}</span><p class="chapter__note">${esc(c.note)}</p></div>`
      : `<p class="chapter__note">${esc(c.note)}</p>`;

  return `
    <li class="chapter${compact ? ' chapter--compact' : ''}" id="cut-${c.id}" data-tc-anchor>
      <div class="chapter__text">
        <p class="chapter__meta mono"><span class="chapter__no">${no}</span><span aria-hidden="true">/</span><span data-tc-at aria-hidden="true">00:00:00</span><span class="chapter__cat">${CATEGORY[c.category]}</span></p>
        <h3 class="chapter__subject">${esc(c.subject)}</h3>
        ${note}
        ${stat(c)}
      </div>
      ${embed(c, no)}
    </li>`;
}

export function renderWork(): string {
  const clips = visibleClips();
  const featured = clips.filter((c) => c.featured);
  const more = clips.filter((c) => !c.featured);

  const moreBlock = more.length
    ? `
  <div class="more">
    <button class="more__toggle" type="button" aria-expanded="false" aria-controls="more-cuts" data-more data-count="${more.length}">
      <span class="more__tag mono" aria-hidden="true">V2.1</span>
      <span class="more__label">Show ${more.length} more</span>
      <span class="more__icon" aria-hidden="true"></span>
    </button>
    <ol class="chapters chapters--more" id="more-cuts" hidden>${more
      .map((c, i) => chapter(c, featured.length + i, true))
      .join('')}
    </ol>
  </div>`
    : '';

  return `<ol class="chapters">${featured.map((c, i) => chapter(c, i, false)).join('')}
  </ol>${moreBlock}`;
}
