/**
 * Switching between the decoder and encoder views.
 * Driven by main menu links (href="./#tab=..."). Within the tool page it switches without rewriting the URL;
 * when opened from another page or a new tab, the URL tab parameter selects the view.
 */
import type { Mode } from '../lib/url-state';
import { qs } from './dom';

export interface Modes {
  select(mode: Mode): void;
}

export function initModes(root: ParentNode = document): Modes {
  const panels: Record<Mode, HTMLElement> = {
    decoder: qs(root, '#panel-decoder'),
    encoder: qs(root, '#panel-encoder'),
  };
  const links = [...root.querySelectorAll<HTMLAnchorElement>('.main-menu [data-mode]')];

  function select(mode: Mode): void {
    for (const [name, panel] of Object.entries(panels)) panel.hidden = name !== mode;
    for (const link of links) {
      if (link.dataset.mode === mode) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  for (const link of links) {
    link.addEventListener('click', (e) => {
      // Leave modifier-key and middle clicks to the browser default (e.g. open in new tab)
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      select(link.dataset.mode as Mode);
    });
  }

  return { select };
}
