import { SHOW_BETTING_WORK } from '../config.ts';

export interface Client {
  name: string;
  /** Mono metadata on the right of the row. */
  meta?: string;
  betting?: boolean;
}

export const clients: Client[] = [
  { name: 'GMGN', meta: '42 clips' },
  { name: 'Insentos', meta: 'Top cut 20.9K' },
  { name: 'Kickwin', meta: 'Top cut 26.5K', betting: true },
  { name: 'Reinbow' },
  { name: 'MitchJonez', meta: 'Stream clips', betting: true },
  { name: 'Nitrosend', meta: 'Top cut 4.9K' },
  { name: 'Derive', meta: 'Top cut 8K' },
  { name: 'SPECS', meta: 'Top cut 11.8K' },
  { name: 'When Shift Happens', meta: 'Podcast' },
  { name: 'Clipur.com' },
  { name: 'Vyro' },
  { name: 'Clipify' },
  { name: 'Lumina' },
  { name: 'Clipping Agency' },
];

export function visibleClients(): Client[] {
  return clients.filter((c) => SHOW_BETTING_WORK || !c.betting);
}
