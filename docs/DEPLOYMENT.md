# デプロイ（GitHub Pages）

公開先: <https://k7a-tomohiro.github.io/jwt/>

## 初回設定

リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする。

## デプロイの流れ

- `main` への push で [deploy.yml](../.github/workflows/deploy.yml) が `npm run check` → `npm run build` を実行し、
  `dist/` を GitHub Pages にデプロイする
- Actions タブから手動実行（`workflow_dispatch`）もできる
- `main` 以外のブランチと PR では [ci.yml](../.github/workflows/ci.yml) が同じチェックとビルドのみ実行する（デプロイしない）

## ホスティングパスについて

`vite.config.ts` で `base: './'` としているため、ビルド結果は配置パスに依存しない。
独自ドメインやリポジトリ名の変更でも設定変更は不要。

## CSP

本番ビルドでは `vite.config.ts` のプラグインが CSP（`connect-src 'none'` など）を HTML に埋め込む。
外部リソースを追加する場合は CSP を見直すこと（詳細は [ARCHITECTURE.md](ARCHITECTURE.md#セキュリティ上のルール)）。
