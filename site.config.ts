/**
 * Site page list (build inputs). Used by both vite.config.ts and the tests.
 * Register new pages here.
 */
export const PAGES = {
  main: 'index.html',
  jwtSpec: 'jwt-spec.html',
  urlSpec: 'url-spec.html',
} as const;

/** Directory holding per-locale documentation content (src/content/<page>/<locale>.html) */
export const CONTENT_DIR = 'src/content';
