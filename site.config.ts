/**
 * サイトのページ一覧（ビルド対象）。vite.config.ts とテストの両方から参照する。
 * ページを追加したらここに登録する。
 */
export const PAGES = {
  main: 'index.html',
  jwtSpec: 'jwt-spec.html',
  urlSpec: 'url-spec.html',
} as const;

/** 言語別のドキュメント本文を置くディレクトリ（src/content/<page>/<locale>.html） */
export const CONTENT_DIR = 'src/content';
