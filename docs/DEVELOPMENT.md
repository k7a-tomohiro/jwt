# 開発ガイド

## セットアップ

Node.js のバージョンは [.nvmrc](../.nvmrc) を参照。

```sh
npm install
npm run dev        # 開発サーバー（http://localhost:5173）
npm run check      # lint + フォーマットチェック + 型チェック + テスト
npm run build      # dist/ に静的ファイルを出力
npm run preview    # ビルド結果をローカルで確認
```

コミット前に `npm run check` が通ることを確認する。CI（[ci.yml](../.github/workflows/ci.yml)）でも同じチェックとビルドを実行する。

## ディレクトリ構成

```txt
├── index.html               ツール本体のマークアップ（静的な構造はここに置く）
├── jwt-spec.html            JWT 仕様解説ページ（外枠のみ。本文は src/content/）
├── url-spec.html            URL パラメータ仕様ページ（外枠のみ。本文は src/content/）
├── site.config.ts           ページ一覧（ビルド入力）
├── build/                   言語別のドキュメント本文を埋め込む Vite プラグイン
├── public/                  そのままコピーされる静的ファイル
│   ├── favicon.svg          ファビコン
│   ├── logo.svg             ヘッダーのロゴ（<use> で参照し、テーマに追従）
│   └── init.js              初回描画前に保存済みの言語とテーマを適用
├── src/
│   ├── main.ts              ツールのエントリポイント（画面の初期化と接続のみ）
│   ├── doc.ts               ドキュメントページのエントリポイント
│   ├── i18n/                多言語対応（locales/<lang>.ts が辞書、dom.ts が HTML を翻訳）
│   ├── content/             ドキュメントページの言語別本文（<page>/<lang>.html）
│   ├── lib/                 ロジック層: DOM に依存しない純粋なコード（単体テスト対象）
│   │   ├── base64url.ts     base64url のエンコード / デコード
│   │   ├── json.ts          JSON のパース・整形・ハイライト用トークン化
│   │   ├── jwt.ts           JWT の分割と組み立て（暗号処理なし）
│   │   ├── algorithms.ts    対応アルゴリズムの定義
│   │   ├── keys.ts          鍵の読み込み（PEM / JWK / JWKS）とサンプル鍵の生成
│   │   ├── jws.ts           署名と検証（jose のラッパー）
│   │   ├── claims.ts        exp / nbf など時刻系クレームのチェック
│   │   ├── lint.ts          仕様上の警告（RFC の節番号付き）
│   │   └── url-state.ts     URL パラメータの読み込みと共有 URL の生成
│   ├── ui/                  UI 層: DOM 操作とイベント処理
│   │   ├── messages.ts      エラーコードと警告を現在の言語の文言に変換
│   │   ├── site.ts          全ページ共通の初期化（言語・テーマ・設定）
│   │   ├── preferences.ts   設定の保存とテーマの適用
│   │   ├── decoder.ts       デコーダー画面
│   │   ├── encoder.ts       エンコーダー画面
│   │   ├── key-panel.ts     鍵入力パネル（両画面で共有）
│   │   ├── views.ts         トークン・JSON・クレーム表の描画
│   │   └── modes.ts（画面切り替え）/ format.ts（日時表示）/ clipboard.ts / dom.ts
│   └── styles/
│       ├── main.css         デザイントークン（CSS 変数）と共通スタイル
│       └── doc.css          ドキュメントページのスタイル
├── tests/                   Vitest のテスト（lib/、ページ構造、i18n 辞書）
└── .github/                 CI・Pages デプロイ・Dependabot の設定
```

設計方針やよくある変更の手順は [ARCHITECTURE.md](ARCHITECTURE.md)、デプロイは [DEPLOYMENT.md](DEPLOYMENT.md) を参照。
