import './styles/main.css';
import { parseUrlState } from './lib/url-state';
import { qs } from './ui/dom';
import { createDecoder } from './ui/decoder';
import { createEncoder } from './ui/encoder';
import { initModes } from './ui/modes';
import { initSite } from './ui/site';

// 言語・テーマを先に適用してから各画面を作る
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
 * URL（?... または #...）で指定された内容を反映する。
 * token があればデコーダを、header / payload / alg があればエンコーダを開く（両方あればデコーダ）。
 * tab があればその画面を開く。token / header / payload / alg のどれかを反映したら true を返す。
 * ページ表示後のフラグメント変更時は、古いクエリを読み直さないよう includeQuery を false にする。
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
  // tab の明示指定は、token / header などから決めた画面より優先する
  if (state.tab) modes.select(state.tab);
  return state.encoder !== undefined || state.token !== undefined;
}

window.addEventListener('hashchange', () => applyUrlState(false));

if (!applyUrlState(true)) {
  // URL で何も指定がなければ、エンコーダのサンプルトークンをデコーダに表示する
  void encoder.ready.then(() => {
    const { token, material } = encoder.current();
    decoder.load(token, material);
  });
}
