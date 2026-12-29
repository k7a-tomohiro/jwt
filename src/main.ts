import './styles/main.css';
import { parseUrlState } from './lib/url-state';
import { qs } from './ui/dom';
import { createDecoder } from './ui/decoder';
import { createEncoder } from './ui/encoder';
import { initModes } from './ui/modes';
import { initSite } from './ui/site';

// Apply language and theme before building the views
initSite();
const modes = initModes();
const decoder = createDecoder(qs(document, '#panel-decoder'), {
  onEditInEncoder({ header, payload, material }) {
    void encoder.load({ header, payload }, material);
    modes.select('encoder');
  },
});
const encoder = createEncoder(qs(document, '#panel-encoder'), {
  onOpenInDecoder({ token, material }) {
    decoder.load(token, material);
    modes.select('decoder');
  },
});

/**
 * Applies state specified in the URL (?... or #...).
 * Opens the decoder if token is present, or the encoder for header / payload / alg (decoder if both).
 * Opens the view given by tab. Returns true if any of token / header / payload / alg was applied.
 * On fragment changes after page load, set includeQuery to false so the stale query is not re-read.
 */
function applyUrlState(includeQuery: boolean): boolean {
  const state = parseUrlState(includeQuery ? window.location.search : '', window.location.hash);
  if (state.encoder) {
    void encoder.load(state.encoder);
    modes.select('encoder');
  }
  if (state.token !== undefined) {
    decoder.load(state.token);
    modes.select('decoder');
  }
  // An explicit tab takes precedence over the view inferred from token / header etc.
  if (state.tab) modes.select(state.tab);
  return state.encoder !== undefined || state.token !== undefined;
}

window.addEventListener('hashchange', () => applyUrlState(false));

if (!applyUrlState(true)) {
  // If the URL specifies nothing, show the encoder's sample token in the decoder
  void encoder.ready.then(() => {
    const { token, material } = encoder.current();
    decoder.load(token, material);
  });
}
