import { m } from '../i18n';

/** クリップボードにコピーし、ボタンのラベルで結果を一時的に表示する。 */
export async function copyWithFeedback(button: HTMLButtonElement, value: string): Promise<void> {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = m().common.copied;
  } catch {
    button.textContent = m().common.copyFailed;
  }
  setTimeout(() => {
    button.textContent = original;
  }, 1500);
}
