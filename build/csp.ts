/**
 * Content Security Policy for production builds, and validation of the optional
 * Google Analytics 4 measurement ID that relaxes it.
 *
 * Without a measurement ID, connect-src 'none' makes the browser enforce that nothing is sent
 * anywhere. With one, only the Google Analytics hosts are allowed in addition.
 */
import type { Plugin } from 'vite';

const GA_MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;

/** Hosts required by gtag.js, per Google's CSP guide for GA4. */
const GA_SCRIPT_HOSTS = ['https://*.googletagmanager.com'];
const GA_CONNECT_HOSTS = [
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
];
const GA_IMG_HOSTS = ['https://*.google-analytics.com', 'https://*.googletagmanager.com'];

/**
 * Returns the measurement ID, or undefined if analytics is disabled (empty or unset).
 * Throws on a malformed value so that a typo fails the build instead of silently disabling analytics.
 */
export function parseMeasurementId(value: string | undefined): string | undefined {
  const id = value?.trim();
  if (!id) return undefined;
  if (!GA_MEASUREMENT_ID.test(id)) {
    throw new Error(`[csp] Invalid VITE_GA_MEASUREMENT_ID "${id}" (expected e.g. G-XXXXXXXXXX)`);
  }
  return id;
}

export function buildContentSecurityPolicy(options: { analytics: boolean }): string {
  const ga = (hosts: string[]) => (options.analytics ? hosts : []);
  return [
    "default-src 'none'",
    ["script-src 'self'", ...ga(GA_SCRIPT_HOSTS)].join(' '),
    "style-src 'self'",
    ["img-src 'self' data:", ...ga(GA_IMG_HOSTS)].join(' '),
    options.analytics ? ['connect-src', ...GA_CONNECT_HOSTS].join(' ') : "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

/**
 * Embeds the CSP in production builds only (the dev server is excluded since HMR uses inline styles).
 */
export function contentSecurityPolicy(options: { analytics: boolean }): Plugin {
  const policy = buildContentSecurityPolicy(options);
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}
