/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import { contentSecurityPolicy, parseMeasurementId } from './build/csp.ts';
import { localizedContent } from './build/localized-content.ts';
import { CONTENT_DIR, PAGES } from './site.config.ts';

export default defineConfig(({ mode }) => {
  // Optional Google Analytics 4 (see docs/DEPLOYMENT.md). Validated here so a typo fails the build.
  const measurementId = parseMeasurementId(
    loadEnv(mode, process.cwd(), 'VITE_').VITE_GA_MEASUREMENT_ID,
  );

  return {
    // A relative base works both at https://<user>.github.io/<repo>/ and on a custom domain
    base: './',
    plugins: [
      localizedContent(CONTENT_DIR),
      contentSecurityPolicy({ analytics: measurementId !== undefined }),
    ],
    build: {
      target: 'es2022',
      // The page list is managed in site.config.ts
      rollupOptions: {
        input: PAGES,
      },
      modulePreload: { polyfill: false },
    },
    test: {
      include: ['tests/**/*.test.ts'],
    },
  };
});
