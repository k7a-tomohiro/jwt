/**
 * Optional Google Analytics 4. Enabled only in production builds made with VITE_GA_MEASUREMENT_ID
 * set (see docs/DEPLOYMENT.md); otherwise this module does nothing and the CSP blocks all requests.
 *
 * Privacy: the query string and fragment can contain tokens and claims (see src/lib/url-state.ts),
 * so only origin + path are ever reported, for both the page and the referrer.
 */
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** Removes the query string and fragment from a URL. Returns '' for empty or invalid input. */
export function stripUrl(url: string): string {
  try {
    const { origin, pathname } = new URL(url);
    return origin === 'null' ? '' : origin + pathname;
  } catch {
    return '';
  }
}

export function initAnalytics(): void {
  // Read the constant directly (not via a parameter) so the bundler drops this code when it is unset
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!import.meta.env.PROD || !measurementId) return;

  const dataLayer = (window.dataLayer ??= []);
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    page_location: stripUrl(location.href),
    page_referrer: stripUrl(document.referrer),
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(script);
}
