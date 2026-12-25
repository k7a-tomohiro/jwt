/**
 * 鍵入力パネル。アルゴリズムに応じて HMAC シークレット入力と PEM/JWK 入力を切り替える。
 * デコーダ（検証）とエンコーダ（署名）で共通利用する。
 */
import { familyOf, isAlgorithmAvailable, type Algorithm } from '../lib/algorithms';
import {
  generateSampleKeyPair,
  hmacSecret,
  importSigningKey,
  importVerificationKey,
  type SigningKey,
  type VerificationKey,
} from '../lib/keys';
import { Base64Error, decodeBase64Strict } from '../lib/base64url';
import { lintHmacKey } from '../lib/lint';
import { h, setStatus } from './dom';
import { base64ErrorMessage } from './messages';
import { m, onLocaleChange } from '../i18n';
import { translateDom } from '../i18n/dom';
import { renderWarnings } from './views';

export type KeyPanelMode = 'verify' | 'sign';

export interface KeyMaterial {
  secret: string;
  secretBase64: boolean;
  keyText: string;
}

export interface KeyPanel {
  element: HTMLElement;
  /** null はアルゴリズム未対応 / none（鍵入力を隠す） */
  setAlgorithm(alg: Algorithm | null): void;
  setMaterial(material: Partial<KeyMaterial>): void;
  /** デコーダで検証するための鍵素材（署名モードでは生成した公開鍵を返す） */
  verifierMaterial(): KeyMaterial;
  verificationKey(): Promise<VerificationKey>;
  signingKey(): Promise<SigningKey>;
}

let panelCount = 0;

// PEM の書式例なので翻訳しない
const PUBLIC_KEY_PLACEHOLDER = '-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----';
const PRIVATE_KEY_PLACEHOLDER = '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----';

export function createKeyPanel(mode: KeyPanelMode, onChange: () => void): KeyPanel {
  let alg: Algorithm | null = null;
  /** サンプル生成した鍵のアルゴリズム。ユーザーが鍵を編集したら undefined に戻す */
  let generatedFor: Algorithm | undefined;

  const secretInput = h('input', {
    className: 'input input--mono',
    attrs: { type: 'text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off' },
  });
  const base64Checkbox = h('input', { attrs: { type: 'checkbox' } });
  // base64 として解釈した結果 / エラーを入力欄の直下に出す
  const secretStatus = h('p', {
    className: 'status',
    attrs: { id: `secret-status-${++panelCount}`, 'aria-live': 'polite' },
  });
  secretStatus.hidden = true;
  secretInput.setAttribute('aria-describedby', secretStatus.id);
  const secretHint = h('ul', { className: 'warnings' });
  secretHint.hidden = true;

  const keyInput = h('textarea', {
    className: 'input input--mono',
    attrs: {
      rows: '7',
      spellcheck: 'false',
      autocomplete: 'off',
      placeholder: mode === 'verify' ? PUBLIC_KEY_PLACEHOLDER : PRIVATE_KEY_PLACEHOLDER,
    },
  });
  const publicKeyOutput = h('textarea', {
    className: 'input input--mono',
    attrs: { rows: '5', readonly: '', spellcheck: 'false' },
  });
  const publicKeyField = h('label', { className: 'field' }, [
    h('span', {
      className: 'field__label',
      attrs: { 'data-i18n': 'keyPanel.generatedPublicKeyLabel' },
    }),
    publicKeyOutput,
  ]);
  publicKeyField.hidden = true;
  const generateButton = h('button', {
    className: 'button',
    attrs: { type: 'button', 'data-i18n': 'keyPanel.generateKeyPair' },
  });

  const hmacGroup = h('div', { className: 'key-panel__group' }, [
    h('label', { className: 'field' }, [
      h('span', { className: 'field__label', attrs: { 'data-i18n': 'keyPanel.secretLabel' } }),
      secretInput,
    ]),
    h('label', { className: 'checkbox' }, [
      base64Checkbox,
      h('span', { attrs: { 'data-i18n': 'keyPanel.secretBase64' } }),
    ]),
    secretStatus,
    secretHint,
  ]);
  const asymGroup = h('div', { className: 'key-panel__group' }, [
    h('label', { className: 'field' }, [
      h('span', {
        className: 'field__label',
        attrs: {
          'data-i18n': mode === 'verify' ? 'keyPanel.publicKeyLabel' : 'keyPanel.privateKeyLabel',
        },
      }),
      keyInput,
    ]),
    ...(mode === 'sign'
      ? [h('div', { className: 'actions' }, [generateButton]), publicKeyField]
      : []),
  ]);
  const element = h('div', { className: 'key-panel' }, [hmacGroup, asymGroup]);

  function updateSecretHint(): void {
    const value = secretInput.value;
    let keyBytes: number | undefined;
    let invalid = false;
    if (base64Checkbox.checked && value.trim() !== '') {
      try {
        const decoded = decodeBase64Strict(value);
        keyBytes = decoded.bytes.length;
        setStatus(secretStatus, 'idle', m().keyPanel.secretDecoded(decoded.variant, keyBytes));
      } catch (e) {
        invalid = true;
        const message = e instanceof Base64Error ? base64ErrorMessage(e) : String(e);
        setStatus(secretStatus, 'error', message);
      }
    } else {
      setStatus(secretStatus, 'idle', '');
      keyBytes = value === '' ? undefined : new TextEncoder().encode(value).length;
    }
    if (invalid) secretInput.setAttribute('aria-invalid', 'true');
    else secretInput.removeAttribute('aria-invalid');
    renderWarnings(secretHint, alg && keyBytes ? lintHmacKey(alg, keyBytes) : []);
  }

  function refresh(): void {
    const family = alg ? familyOf(alg) : null;
    hmacGroup.hidden = family !== 'hmac';
    asymGroup.hidden = family === null || family === 'hmac';
    updateSecretHint();
  }

  async function generate(target: Algorithm): Promise<void> {
    // 未対応ブラウザでは生成できない（エラー表示は呼び出し側の画面が行う）
    if (familyOf(target) === 'hmac' || !(await isAlgorithmAvailable(target))) return;
    generateButton.disabled = true;
    generateButton.textContent = m().keyPanel.generating;
    try {
      const pair = await generateSampleKeyPair(target as Exclude<Algorithm, `HS${string}`>);
      keyInput.value = pair.privateKeyPem;
      publicKeyOutput.value = pair.publicKeyPem;
      publicKeyField.hidden = false;
      generatedFor = target;
    } finally {
      generateButton.disabled = false;
      generateButton.textContent = m().keyPanel.generateKeyPair;
    }
    onChange();
  }

  secretInput.addEventListener('input', () => {
    updateSecretHint();
    onChange();
  });
  base64Checkbox.addEventListener('change', () => {
    updateSecretHint();
    onChange();
  });
  keyInput.addEventListener('input', () => {
    generatedFor = undefined;
    publicKeyOutput.value = '';
    publicKeyField.hidden = true;
    onChange();
  });
  generateButton.addEventListener('click', () => {
    if (alg) void generate(alg);
  });

  // 文言は data-i18n で翻訳する。動的な表示（復号結果など）は言語の切り替え時に作り直す
  translateDom(element);
  onLocaleChange(updateSecretHint);
  refresh();

  return {
    element,
    setAlgorithm(next) {
      if (next === alg) return;
      alg = next;
      refresh();
      // 署名モードでは、未入力またはサンプル鍵のままなら新しいアルゴリズム用の鍵を自動生成する
      const needsKey = keyInput.value.trim() === '' || generatedFor !== undefined;
      if (
        mode === 'sign' &&
        next &&
        familyOf(next) !== 'hmac' &&
        needsKey &&
        generatedFor !== next
      ) {
        void generate(next);
      }
    },
    setMaterial(material) {
      if (material.secret !== undefined) secretInput.value = material.secret;
      if (material.secretBase64 !== undefined) base64Checkbox.checked = material.secretBase64;
      if (material.keyText !== undefined) {
        keyInput.value = material.keyText;
        generatedFor = undefined;
      }
      updateSecretHint();
    },
    verifierMaterial() {
      return {
        secret: secretInput.value,
        secretBase64: base64Checkbox.checked,
        keyText: mode === 'sign' ? publicKeyOutput.value : keyInput.value,
      };
    },
    async verificationKey() {
      if (!alg) throw new Error('algorithm is not set');
      if (familyOf(alg) === 'hmac') return hmacSecret(secretInput.value, base64Checkbox.checked);
      return importVerificationKey(keyInput.value, alg);
    },
    async signingKey() {
      if (!alg) throw new Error('algorithm is not set');
      if (familyOf(alg) === 'hmac') return hmacSecret(secretInput.value, base64Checkbox.checked);
      return importSigningKey(keyInput.value, alg);
    },
  };
}
