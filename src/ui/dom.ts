/** Minimal DOM helpers. Untrusted data is always rendered via textContent. */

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

/** Status display styled via the data-status attribute. */
export function setStatus(el: HTMLElement, kind: StatusKind, message: string): void {
  el.dataset.status = kind;
  el.textContent = message;
  el.hidden = message === '';
}

/** Prevents async races: only the result of the most recently started task is applied. */
export function latestOnly() {
  let seq = 0;
  return () => {
    const current = ++seq;
    return () => current === seq;
  };
}
