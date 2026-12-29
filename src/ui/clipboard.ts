import { m } from '../i18n';

/** Copy to the clipboard and briefly show the result in the button label. */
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
