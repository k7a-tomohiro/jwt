/** 最小限の DOM ヘルパー。未信頼データは必ず textContent 経由で描画する。 */

export function qs<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
}

interface ElementOptions {
  className?: string;
  text?: string;
  attrs?: Record<string, string>;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (options.className) el.className = options.className;
  if (options.text !== undefined) el.textContent = options.text;
  for (const [name, value] of Object.entries(options.attrs ?? {})) el.setAttribute(name, value);
  el.append(...children);
  return el;
}

export type StatusKind = 'idle' | 'ok' | 'warn' | 'error';

/** data-status 属性でスタイルを切り替えるステータス表示。 */
export function setStatus(el: HTMLElement, kind: StatusKind, message: string): void {
  el.dataset.status = kind;
  el.textContent = message;
  el.hidden = message === '';
}

/** 非同期処理の競合を防ぐ。最後に開始した処理の結果だけを反映する。 */
export function latestOnly() {
  let seq = 0;
  return () => {
    const current = ++seq;
    return () => current === seq;
  };
}
