// Build-time: the optional "Trade on GMGN" row, behind SHOW_GMGN_REF.
import { SHOW_GMGN_REF, GMGN_REF_URL } from '../config.ts';

export function renderGmgnRef(): string {
  if (!SHOW_GMGN_REF) return '';
  return `<li>
          <a class="crow" href="${GMGN_REF_URL}" target="_blank" rel="noopener sponsored">
            <span class="crow__k mono">GMGN</span>
            <span class="crow__v">Trade on GMGN</span>
            <span class="crow__m mono" aria-hidden="true">Ref ↗</span>
          </a>
        </li>`;
}
