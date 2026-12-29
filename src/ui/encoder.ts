/** Encoder view: builds a JWT from a header, payload, and key. */
import { isAlgorithmAvailable, isSupportedAlgorithm } from '../lib/algorithms';
import { currentTimeSeconds, nowInSeconds } from '../lib/claims';
import { parseJson, parseJsonObject, prettyJson, type JsonObject } from '../lib/json';
import { createUnsecuredToken } from '../lib/jwt';
import { signToken } from '../lib/jws';
import { KeyError } from '../lib/keys';
import { lintHeader, lintPayload } from '../lib/lint';
import { buildEncoderShareUrl, type EncoderUrlState } from '../lib/url-state';
import { copyWithFeedback } from './clipboard';
import { latestOnly, qs, setStatus } from './dom';
import { createKeyPanel, type KeyMaterial } from './key-panel';
import { keyErrorMessage } from './messages';
import { m, onLocaleChange } from '../i18n';
import { renderToken, renderWarnings } from './views';

export interface EncoderResult {
  token: string;
  material: KeyMaterial;
}

export interface Encoder {
  /** Resolves once the initial generation has completed */
  ready: Promise<void>;
  current(): EncoderResult;
  /** Replaces the inputs with the given content (e.g. from the URL) and regenerates */
  load(state: EncoderUrlState, material?: Partial<KeyMaterial>): Promise<void>;
}

export interface EncoderOptions {
  onOpenInDecoder(result: EncoderResult): void;
}

const DEFAULT_SECRET = 'a-string-secret-at-least-256-bits-long';

function defaultPayload(): JsonObject {
  return { sub: '1234567890', name: 'Taro Yamada', admin: true, iat: nowInSeconds() };
}

/** JSON parse error details. "Not an object" is translated; syntax errors use the browser message as is */
function parseErrorDetail(result: { message: string; code?: 'not-object' }): string {
  return result.code === 'not-object' ? m().common.notJsonObject : result.message;
}

export function createEncoder(root: HTMLElement, options: EncoderOptions): Encoder {
  const algSelect = qs<HTMLSelectElement>(root, '[data-ref="alg"]');
  const headerInput = qs<HTMLTextAreaElement>(root, '[data-ref="header"]');
  const headerStatus = qs(root, '[data-ref="header-status"]');
  const payloadInput = qs<HTMLTextAreaElement>(root, '[data-ref="payload"]');
  const payloadStatus = qs(root, '[data-ref="payload-status"]');
  const headerWarnings = qs(root, '[data-ref="header-warnings"]');
  const payloadWarnings = qs(root, '[data-ref="payload-warnings"]');
  const output = qs(root, '[data-ref="output"]');
  const outputStatus = qs(root, '[data-ref="output-status"]');
  const copyButton = qs<HTMLButtonElement>(root, '[data-action="copy"]');
  const openButton = qs<HTMLButtonElement>(root, '[data-action="open-decoder"]');
  const shareButton = qs<HTMLButtonElement>(root, '[data-action="share"]');

  const keyPanel = createKeyPanel('sign', () => void update());
  qs(root, '[data-ref="key-panel"]').append(keyPanel.element);

  let token = '';
  const beginUpdate = latestOnly();

  function setToken(value: string): void {
    token = value;
    renderToken(output, value);
    copyButton.disabled = openButton.disabled = value === '';
  }

  /** Updates part of the payload JSON (used by buttons) */
  function patchPayload(patch: JsonObject): void {
    const parsed = parseJsonObject(payloadInput.value);
    if (!parsed.ok) return;
    payloadInput.value = prettyJson({ ...parsed.value, ...patch });
    void update();
  }

  async function update(): Promise<void> {
    const isLatest = beginUpdate();
    const header = parseJsonObject(headerInput.value);
    const payload = parseJson(payloadInput.value);
    setStatus(
      headerStatus,
      'error',
      header.ok ? '' : m().encoder.headerInvalid(parseErrorDetail(header)),
    );
    setStatus(
      payloadStatus,
      'error',
      payload.ok ? '' : m().encoder.payloadInvalid(parseErrorDetail(payload)),
    );
    renderWarnings(headerWarnings, header.ok ? lintHeader(header.value) : []);
    renderWarnings(
      payloadWarnings,
      payload.ok
        ? lintPayload(payload.value, { isJson: true, nowSeconds: currentTimeSeconds() })
        : [],
    );
    if (!header.ok || !payload.ok) {
      setToken('');
      setStatus(outputStatus, 'idle', '');
      return;
    }

    const headerAlg = header.value.alg;
    if (
      typeof headerAlg === 'string' &&
      [...algSelect.options].some((o) => o.value === headerAlg)
    ) {
      algSelect.value = headerAlg;
    }
    // If the header has no alg, only warn and sign with the selected algorithm
    const alg = headerAlg === undefined ? algSelect.value : headerAlg;
    const note =
      headerAlg === undefined && algSelect.value !== 'none'
        ? m().encoder.signedWithoutAlg(algSelect.value)
        : '';
    keyPanel.setAlgorithm(isSupportedAlgorithm(alg) ? alg : null);

    let result: { token: string; error?: string };
    if (alg === 'none') {
      result = { token: createUnsecuredToken(header.value, payload.value) };
    } else if (!isSupportedAlgorithm(alg)) {
      result = { token: '', error: m().common.unsupportedAlg(String(alg)) };
    } else if (!(await isAlgorithmAvailable(alg))) {
      result = { token: '', error: m().common.algUnavailable(alg) };
    } else {
      try {
        const key = await keyPanel.signingKey();
        result = { token: await signToken(header.value, payload.value, key, alg) };
      } catch (e) {
        const message =
          e instanceof KeyError
            ? keyErrorMessage(e)
            : m().encoder.signError(e instanceof Error ? e.message : String(e));
        result = { token: '', error: message };
      }
    }
    if (!isLatest()) return;
    setToken(result.token);
    if (result.error) setStatus(outputStatus, 'error', result.error);
    else setStatus(outputStatus, note ? 'warn' : 'idle', note);
  }

  algSelect.addEventListener('change', () => {
    const header = parseJsonObject(headerInput.value);
    if (!header.ok) return;
    headerInput.value = prettyJson({ ...header.value, alg: algSelect.value });
    void update();
  });
  headerInput.addEventListener('input', () => void update());
  payloadInput.addEventListener('input', () => void update());
  qs(root, '[data-action="set-iat"]').addEventListener('click', () =>
    patchPayload({ iat: nowInSeconds() }),
  );
  qs(root, '[data-action="set-exp"]').addEventListener('click', () =>
    patchPayload({ exp: nowInSeconds() + 3600 }),
  );
  copyButton.addEventListener('click', () => void copyWithFeedback(copyButton, token));

  const current = (): EncoderResult => ({ token, material: keyPanel.verifierMaterial() });
  openButton.addEventListener('click', () => options.onOpenInDecoder(current()));

  // Annotate options for algorithms this browser does not support
  function labelUnavailableAlgorithms(): void {
    for (const option of algSelect.options) {
      const value = option.value;
      if (!isSupportedAlgorithm(value)) continue;
      void isAlgorithmAvailable(value).then((available) => {
        option.textContent = available ? value : `${value}${m().common.unavailableSuffix}`;
      });
    }
  }
  labelUnavailableAlgorithms();
  onLocaleChange(() => {
    labelUnavailableAlgorithms();
    void update();
  });

  headerInput.value = prettyJson({ alg: 'HS256', typ: 'JWT' });
  payloadInput.value = prettyJson(defaultPayload());
  keyPanel.setMaterial({ secret: DEFAULT_SECRET, secretBase64: false });

  shareButton.addEventListener('click', () => {
    const url = buildEncoderShareUrl(window.location.href, headerInput.value, payloadInput.value);
    void copyWithFeedback(shareButton, url);
  });

  /** Pretty-print if valid JSON, otherwise show it as is (update reports the error) */
  const formatIfJson = (value: string): string => {
    const parsed = parseJson(value);
    return parsed.ok ? prettyJson(parsed.value) : value;
  };

  async function load(state: EncoderUrlState, material?: Partial<KeyMaterial>): Promise<void> {
    if (material) keyPanel.setMaterial(material);
    if (state.header !== undefined) headerInput.value = formatIfJson(state.header);
    if (state.payload !== undefined) payloadInput.value = formatIfJson(state.payload);
    if (state.alg !== undefined) {
      const header = parseJsonObject(headerInput.value);
      if (header.ok) headerInput.value = prettyJson({ ...header.value, alg: state.alg });
    }
    await update();
  }

  return { ready: update(), current, load };
}
