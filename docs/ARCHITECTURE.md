# アーキテクチャと保守ガイド

## 技術選定

| 項目   | 採用                                  | 理由                                                              |
| ------ | ------------------------------------- | ----------------------------------------------------------------- |
| ビルド | Vite                                  | 静的ファイルを出力するだけでよく、設定が少ない                    |
| 言語   | TypeScript (strict)                   | トークンや鍵の型の取り違えをコンパイル時に防ぐ                    |
| UI     | フレームワークなし（DOM API）         | 画面が 2 つと小さく、依存更新の負担を最小にするため               |
| 暗号   | [jose](https://github.com/panva/jose) | WebCrypto ベースで依存ゼロ、JWS 全アルゴリズムと PEM/JWK に対応   |
| テスト | Vitest                                | Vite と設定を共有でき、Node の WebCrypto で暗号処理まで検証できる |

ランタイム依存は `jose` のみです。

## レイヤー構成

```
main.ts ──▶ ui/*  ──▶ lib/*  ──▶ jose
```

- **lib/** は DOM に触れない。入力を受け取り値を返すか、**エラーコード**付きの例外を投げる
  （`JwtDecodeError`, `KeyError`）。文言は持たない。
- **ui/** はエラーコードを `ui/messages.ts` で日本語に変換して表示する。
- 依存は一方向（ui → lib）。lib から ui を import しない。

## 多言語対応とテーマ

- 既定の言語は英語。選んだ言語とテーマ（システム / ライト / ダーク）は localStorage に保存する（`src/ui/preferences.ts`）
- `public/init.js` が描画前に保存済みのテーマと言語を `<html>` に適用し、ちらつきを防ぐ。
  CSP でインラインスクリプトを禁止しているため別ファイルにしている。保存キーは `preferences.ts` と一致させる（テストで確認）
- 色は `src/styles/main.css` で `light-dark(ライト, ダーク)` として 1 か所に定義し、`data-theme` で `color-scheme` を切り替える
- ドキュメント本文は `build/localized-content.ts`（Vite プラグイン）が `<!-- @content name -->` の位置に
  全言語分を埋め込み、実行時に `src/i18n/dom.ts` が表示する言語を選ぶ。本文がない言語は英語を表示する

## セキュリティ上のルール

- 未信頼データ（トークン・JSON）は必ず `textContent` / `h()` ヘルパーで描画する。
  `innerHTML` は ESLint で禁止している。
- 外部通信をしない。本番ビルドには `vite.config.ts` のプラグインが CSP（`connect-src 'none'`）を埋め込む。
  外部リソースを追加する場合は CSP を見直すこと。
- URL には鍵やシークレットを含めない（読み込みも生成もしない）。共有リンクはサーバーに送られないフラグメント形式で生成する。
  URL パラメータの仕様は README を参照し、変更時は `src/lib/url-state.ts` と `tests/url-state.test.ts` を更新する。

## よくある変更

### 言語を追加する

UI の文言は `src/i18n/locales/<code>.ts`、ドキュメントページの本文は `src/content/<page>/<code>.html` にある。

1. `src/i18n/locales/en.ts` をコピーして `<code>.ts` を作り、`export const xx: Messages = {...}` として値を翻訳する。
   訳し漏れ・余分なキーは型チェックでエラーになる
2. `src/i18n/index.ts` の `LOCALES` に 1 行追加する（言語メニューは自動で増える）
3. `src/content/jwt-spec/<code>.html` と `src/content/url-spec/<code>.html` を追加する。
   HTML の構造・`href`・`<code>` はそのままにして文章だけ訳す
4. `npm run check` を実行する。`tests/i18n.test.ts` が HTML から参照しているキーの不足・本文ファイルの不足を、
   `tests/jwt-spec.test.ts` / `tests/url-spec.test.ts` が本文の表やリンクの欠落を言語ごとに検出する

### 文言を追加・変更する

1. `src/i18n/locales/en.ts` にキーを追加する（他の言語は型エラーになるので同じキーを追加する）
2. HTML の静的な文言は `data-i18n="キー"`（テキスト）/ `data-i18n-attr="属性:キー;..."`（属性）で参照する。
   HTML に書いた英語は JS が動かない場合の表示用で、実行時に辞書の値で上書きされる
3. TS からは `m().decoder.verifyValid` のように参照する。言語切り替え時に作り直す必要がある表示は
   `onLocaleChange` で再描画する

### アルゴリズムを追加する

1. `src/lib/algorithms.ts` の `ALGORITHMS` と `familyOf` を更新。
   ブラウザによって WebCrypto の対応が分かれるものは `isAlgorithmAvailable` で確認対象にする
2. `index.html` のエンコーダ用 `<select>` と `url-spec.html` のアルゴリズム一覧に追加
   （一覧への記載漏れは `tests/url-spec.test.ts` が検出する）
3. `tests/jws.test.ts` は `ALGORITHMS` から自動でテストケースを作るので、そのまま実行して確認

### 仕様上の警告を追加する

仕様違反は処理を止めず「警告」として表示する方針（JSON の構文エラーなど、続行できないものだけエラー）。

1. `src/lib/lint.ts` の `SpecWarning` にコードを追加し、`lintHeader` / `lintPayload` などで検出する。
   根拠は `rfc(番号, '節')` で付ける（RFC 以外の仕様は `{ label, url }` を直接指定）
2. `src/ui/messages.ts` の `specWarningMessage` に文言を追加（switch が網羅されていないと型エラーになる）
3. `tests/lint.test.ts` にケースを追加

### URL パラメータを変更する

URL パラメータは公開仕様（`url-spec.html`）なので、既存の名前と形式は変えずに追加だけ行う。

1. `src/lib/url-state.ts` の `URL_PARAMS` と `parseUrlState` を更新
2. `url-spec.html` のパラメータ表・例を更新
3. `tests/url-spec.test.ts` が、表への記載漏れと、例のリンクを実装で読み込めるかを検証する

### ページを追加する

1. ルートに HTML を置き、`vite.config.ts` の `build.rollupOptions.input` に登録する
2. 全ページの `<nav class="main-menu">`（メインメニュー）に項目を追加する。自ページの項目には `aria-current="page"` を付ける。
   ヘッダー直後の `<div class="site-notice">`（プライバシーの表示）も入れる
3. 登録漏れ・メニューの不一致は `tests/pages.test.ts` が検出する。CSP は全ページに自動で埋め込まれる

### 解説ページ（jwt-spec.html）を更新する

アルゴリズム・登録済みクレーム・ヘッダーパラメータの記載漏れと、クレームの RFC 節番号が
警告（`src/lib/lint.ts` の `REGISTERED_CLAIM_SECTIONS`）と一致しているかは `tests/jwt-spec.test.ts` が検出する。

### クレームの説明を追加する

`src/ui/messages.ts` の `claimDescriptions` / `headerDescriptions` に追記する。

### 多言語化する

「言語を追加する」を参照。

### 色・見た目を変える

`src/styles/main.css` 冒頭の CSS 変数（ライト / ダーク）を変更する。
セグメントの色は `--c-header` / `--c-payload` / `--c-signature`。

## 既知の制約

- JWE（暗号化 JWT）には未対応
- ES256K（secp256k1）と Ed448 は未対応。どのブラウザの WebCrypto も対応しておらず、jose も扱わないため。
  追加する場合は `@noble/curves` などの純 JS 実装が必要
- Ed25519 / ML-DSA はブラウザの対応状況に依存する（未対応なら画面に表示）
- PKCS#1 形式（`BEGIN RSA PUBLIC KEY` 等）や SEC1 形式（`BEGIN EC PRIVATE KEY`）の PEM は非対応。
  画面上に openssl での変換方法を案内している
- 表示用に JSON を一度パースするため、2^53 を超える整数は精度が落ちて表示される

## 依存の更新

Dependabot が週次で PR を作成する。CI（lint・型チェック・テスト・ビルド）が通れば基本的にマージしてよい。
`jose` のメジャー更新時は `src/lib/keys.ts` と `src/lib/jws.ts` の API 変更を確認する。
