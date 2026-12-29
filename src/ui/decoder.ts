/** Decoder view: paste a JWT to inspect its contents and verify its signature. */
import { isAlgorithmAvailable, isSupportedAlgorithm } from '../lib/algorithms';
import { currentTimeSeconds } from '../lib/claims';
import { prettyJson } from '../lib/json';
import { decodeJwt, JwtDecodeError, normalizeToken, type DecodedJwt } from '../lib/jwt';
import { verifySignature } from '../lib/jws';
import { isPrivateKeyText, KeyError } from '../lib/keys';
import { buildDecoderShareUrl } from '../lib/url-state';
import { isNestedJwt, lintHeader, lintPayload } from '../lib/lint';
import { copyWithFeedback } from './clipboard';
import { latestOnly, qs, setStatus } from './dom';
import { createKeyPanel, type KeyMaterial } from './key-panel';
import { keyErrorMessage } from './messages';
import { m, onLocaleChange } from '../i18n';
import { renderClaimsTable, renderJson, renderToken, renderWarnings } from './views';

export interface Decoder {
  load(token: string, material?: Partial<KeyMaterial>): void;
}

export interface EditRequest {
  /** Decoded header / payload (JSON strings; the raw string if the payload is not JSON) */
  header: string;
  payload: string;
  /** Contains only key material the encoder can use for signing */
  material: Partial<KeyMaterial>;
}

export interface DecoderOptions {
  onEditInEncoder(request: EditRequest): void;
}

export function createDecoder(root: HTMLElement, options: DecoderOptions): Decoder {
  const tokenInput = qs<HTMLTextAreaElement>(root, '[data-ref="token"]');
  const backdrop = qs(root, '[data-ref="token-backdrop"]');
  const tokenStatus = qs(root, '[data-ref="token-status"]');
  const algBadge = qs(root, '[data-ref="alg"]');
  const headerView = qs(root, '[data-ref="header"]');
  const headerClaims = qs(root, '[data-ref="header-claims"]');
  const payloadView = qs(root, '[data-ref="payload"]');
  const payloadClaims = qs(root, '[data-ref="payload-claims"]');
  const headerWarnings = qs(root, '[data-ref="header-warnings"]');
  const payloadWarnings = qs(root, '[data-ref="payload-warnings"]');
  const verifyStatus = qs(root, '[data-ref="verify-status"]');
  const shareButton = qs<HTMLButtonElement>(root, '[data-action="share"]');
  const clearButton = qs<HTMLButtonElement>(root, '[data-action="clear"]');
  const editButton = qs<HTMLButtonElement>(root, '[data-action="edit-in-encoder"]');

  const keyPanel = createKeyPanel('verify', () => void verify());
  qs(root, '[data-ref="key-panel"]').append(keyPanel.element);

  let current: DecodedJwt | null = null;
  const beginVerify = latestOnly();

  function clearViews(): void {
    current = null;
    editButton.disabled = true;
    algBadge.textContent = '';
    headerView.replaceChildren();
    payloadView.replaceChildren();
    headerClaims.replaceChildren();
    payloadClaims.replaceChildren();
    renderWarnings(headerWarnings, []);
    renderWarnings(payloadWarnings, []);
    keyPanel.setAlgorithm(null);
  }

  function update(): void {
    // Append a space so a trailing newline is rendered (keeps the height in sync with the textarea)
    renderToken(backdrop, tokenInput.value + ' ');
    let decoded: DecodedJwt;
    try {
      decoded = decodeJwt(tokenInput.value);
    } catch (e) {
      clearViews();
      const code = e instanceof JwtDecodeError ? e.code : 'segment-count';
      tokenInput.dataset.state = code === 'empty' ? '' : 'invalid';
      setStatus(tokenStatus, code === 'empty' ? 'idle' : 'error', m().decodeErrors[code]);
      setStatus(verifyStatus, 'idle', '');
      return;
    }
    current = decoded;
    editButton.disabled = false;
    tokenInput.dataset.state = 'valid';

    const now = currentTimeSeconds();
    const headerIssues = lintHeader(decoded.header, { signature: decoded.segments.signature });
    const payloadIssues = lintPayload(decoded.payload, {
      isJson: decoded.payloadIsJson,
      nowSeconds: now,
      nested: isNestedJwt(decoded.header),
    });
    renderWarnings(headerWarnings, headerIssues);
    renderWarnings(payloadWarnings, payloadIssues);
    const hasWarnings = headerIssues.length + payloadIssues.length > 0;
    setStatus(
      tokenStatus,
      hasWarnings ? 'warn' : 'ok',
      hasWarnings ? m().decoder.tokenHasWarnings : m().decoder.tokenValid,
    );

    const alg = decoded.header.alg;
    algBadge.textContent = typeof alg === 'string' ? alg : '';
    renderJson(headerView, prettyJson(decoded.header));
    renderClaimsTable(headerClaims, decoded.header, m().headerDescriptions, now);
    if (decoded.payloadIsJson) {
      renderJson(payloadView, prettyJson(decoded.payload));
      renderClaimsTable(payloadClaims, decoded.payload, m().claimDescriptions, now);
    } else {
      payloadView.textContent = String(decoded.payload);
      payloadClaims.replaceChildren();
    }

    keyPanel.setAlgorithm(isSupportedAlgorithm(alg) ? alg : null);
    void verify();
  }

  async function verify(): Promise<void> {
    const isLatest = beginVerify();
    const decoded = current;
    if (!decoded) return;
    const alg = decoded.header.alg;
    if (alg === undefined) return setStatus(verifyStatus, 'warn', m().decoder.noAlg);
    if (typeof alg !== 'string') return setStatus(verifyStatus, 'warn', m().decoder.algInvalid);
    if (alg === 'none') return setStatus(verifyStatus, 'warn', m().decoder.algNone);
    if (!isSupportedAlgorithm(alg)) {
      return setStatus(verifyStatus, 'error', m().common.unsupportedAlg(String(alg)));
    }
    if (!(await isAlgorithmAvailable(alg))) {
      if (isLatest()) setStatus(verifyStatus, 'error', m().common.algUnavailable(alg));
      return;
    }

    let result: Parameters<typeof setStatus>;
    try {
      const key = await keyPanel.verificationKey();
      const valid = await verifySignature(decoded.token, key, alg);
      result = valid
        ? [verifyStatus, 'ok', m().decoder.verifyValid]
        : [verifyStatus, 'error', m().decoder.verifyInvalid];
    } catch (e) {
      if (e instanceof KeyError && e.code === 'empty') {
        result = [verifyStatus, 'idle', m().decoder.verifyIdle];
      } else if (e instanceof KeyError) {
        const message = keyErrorMessage(e);
        result = [verifyStatus, 'error', message];
      } else {
        result = [
          verifyStatus,
          'error',
          m().decoder.verifyError(e instanceof Error ? e.message : String(e)),
        ];
      }
    }
    if (isLatest()) setStatus(...result);
  }

  tokenInput.addEventListener('input', update);
  // Rebuild the status, warnings, and claim descriptions when the language changes
  onLocaleChange(update);
  tokenInput.addEventListener('scroll', () => {
    backdrop.scrollTop = tokenInput.scrollTop;
  });
  shareButton.addEventListener('click', () => {
    void copyWithFeedback(
      shareButton,
      buildDecoderShareUrl(window.location.href, normalizeToken(tokenInput.value)),
    );
  });
  /**
   * Key material to hand over to the encoder. A secret is passed if it is not empty.
   * A verification key is passed only if it is a private key (public keys cannot sign).
   */
  function materialForEncoder(): Partial<KeyMaterial> {
    const { secret, secretBase64, keyText } = keyPanel.verifierMaterial();
    const material: Partial<KeyMaterial> = {};
    if (secret !== '') Object.assign(material, { secret, secretBase64 });
    if (isPrivateKeyText(keyText)) material.keyText = keyText;
    return material;
  }

  editButton.addEventListener('click', () => {
    if (!current) return;
    options.onEditInEncoder({
      header: prettyJson(current.header),
      payload: current.payloadIsJson ? prettyJson(current.payload) : String(current.payload),
      material: materialForEncoder(),
    });
  });
  clearButton.addEventListener('click', () => {
    tokenInput.value = '';
    update();
    tokenInput.focus();
  });

  return {
    load(token, material) {
      if (material) keyPanel.setMaterial(material);
      tokenInput.value = token;
      update();
    },
  };
}
