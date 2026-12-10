import { SHOW_BETTING_WORK } from '../config.ts';

export type ClipCategory = 'podcast' | 'brand' | 'event' | 'betting';

export interface Clip {
  id: string;
  url: string;
  /** Views at time of writing. null for chapters that lead with something else. */
  views: number | null;
  subject: string;
  note: string;
  category: ClipCategory;
  featured: boolean;
  hidden?: boolean;
  /** Replaces the view count as the chapter's headline stat. */
  lead?: string;
  /**
   * Shape of the media as X's embed renders it (it shows the player only, sized
   * to the video). Reserves exactly that space so nothing shifts. Default 16:9.
   */
  aspect?: ClipAspect;
}

export type ClipAspect = '16:9' | '1:1' | '9:16';

export const clips: Clip[] = [
  // ---- featured, in order ----
  {
    id: 'kickwin',
    url: 'https://x.com/LAZROOSEE/status/2084175787729547649',
    views: 26473,
    subject: 'Kickwin',
    note: 'Sports and esports promo. Hook: "First slip goes wrong? We\'ve got your back."',
    category: 'betting',
    featured: true,
  },
  {
    id: 'insentos-macro',
    url: 'https://x.com/LAZROOSEE/status/2093197888947884132',
    views: 20890,
    subject: 'Insentos',
    note: 'Stop chasing exchange listings. Play the macro narrative.',
    category: 'brand',
    featured: true,
  },
  {
    id: 'ansem',
    url: 'https://x.com/LAZROOSEE/status/2093214171693289663',
    views: 16423,
    subject: 'Ansem',
    note: 'Early Bitcoin miners as the greatest value creators in history.',
    category: 'podcast',
    featured: true,
  },
  {
    id: 'ufc-walkout',
    url: 'https://x.com/LAZROOSEE/status/2084177731789480259',
    views: 14593,
    subject: 'UFC walkout',
    note: '"Once the cage door closes, it\'s a fight."',
    category: 'event',
    featured: true,
  },
  {
    id: 'jordi-visser',
    url: 'https://x.com/LAZROOSEE/status/2089384822766461164',
    views: 11808,
    subject: 'Jordi Visser on When Shift Happens',
    note: 'Ethereum vs Bitcoin, tokenization and stablecoins.',
    category: 'podcast',
    featured: true,
  },
  {
    id: 'scott-melker',
    url: 'https://x.com/LAZROOSEE/status/2085781080179724479',
    views: 11744,
    subject: 'Scott Melker',
    note: 'Pushing back on the "worst bear market ever" take.',
    category: 'podcast',
    featured: true,
  },
  {
    id: 'gmgn-ggc',
    url: 'https://x.com/LAZROOSEE/status/2123135997093294177',
    views: null,
    lead: '42 clips for GMGN',
    subject: 'GMGN GGC finale, London',
    note: 'Event coverage and trader stories.',
    category: 'event',
    featured: true,
  },

  // ---- more cuts (collapsed) ----
  {
    id: 'gaming-launch',
    aspect: '1:1',
    url: 'https://x.com/LAZROOSEE/status/2084174753703645439',
    views: 19861,
    subject: 'Asian online gaming platform',
    note: 'Launch promo.',
    category: 'betting',
    featured: false,
  },
  {
    id: 'specs',
    aspect: '1:1',
    url: 'https://x.com/LAZROOSEE/status/2100675615661682965',
    views: 11827,
    subject: 'SPECS',
    note: 'Online shopping tech promo.',
    category: 'brand',
    featured: false,
  },
  {
    id: 'derive',
    url: 'https://x.com/LAZROOSEE/status/2088148407302918618',
    views: 8026,
    subject: 'Derive, CEO Nick',
    note: 'Founder clip.',
    category: 'podcast',
    featured: false,
  },
  {
    id: 'insentos-conviction',
    url: 'https://x.com/LAZROOSEE/status/2093198026676248736',
    views: 7337,
    subject: 'Insentos',
    note: 'Conviction trades.',
    category: 'brand',
    featured: false,
  },
  {
    id: 'nitrosend',
    url: 'https://x.com/LAZROOSEE/status/2077804768970355056',
    views: 4866,
    subject: 'Nitrosend',
    note: 'Email platform built for AI agents.',
    category: 'brand',
    featured: false,
  },
  {
    id: 'business-cycle',
    url: 'https://x.com/LAZROOSEE/status/2067859781969150447',
    views: 4770,
    subject: 'Crypto business cycle',
    note: 'Education clip.',
    category: 'podcast',
    featured: false,
  },
  {
    id: 'mitchjonez',
    aspect: '1:1',
    url: 'https://x.com/LAZROOSEE/status/2070831015807889778',
    views: 4329,
    subject: 'MitchJonez',
    note: 'Big-win stream clip.',
    category: 'betting',
    featured: false,
  },
];

/** Clips that should actually render, respecting hidden and the betting switch. */
export function visibleClips(): Clip[] {
  return clips.filter((c) => !c.hidden && (SHOW_BETTING_WORK || c.category !== 'betting'));
}
