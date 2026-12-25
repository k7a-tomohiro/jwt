/**
 * デコーダ / エンコーダの画面切り替え。
 * メインメニューのリンク（href="./#tab=..."）から切り替える。ツール画面内では URL を書き換えずに切り替え、
 * 他のページや新しいタブから開いた場合は URL の tab パラメータで画面が決まる。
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
      // 修飾キー付き・中クリックは「新しいタブで開く」などブラウザ標準の動作に任せる
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      select(link.dataset.mode as Mode);
    });
  }

  return { select };
}
