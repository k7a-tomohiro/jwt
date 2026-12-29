<!-- markdownlint-disable MD013 -->

# Deployment (GitHub Pages)

Live site: <https://k7a-tomohiro.github.io/jwt/>

## One-time setup

In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

## How deployment works

- A push to `main` runs [release.yml](../.github/workflows/release.yml), which runs
  `npm run check` and `npm run build`, then deploys `dist/` to GitHub Pages.
- It can also be run manually from the Actions tab (`workflow_dispatch`), e.g. to redeploy after a
  failed run.
- On other branches and on pull requests, [ci.yml](../.github/workflows/ci.yml) runs the same
  checks and build only (no deployment).

Because every merge to `main` is deployed immediately, `main` must always be releasable.

## Google Analytics 4 (optional)

Analytics is disabled unless a measurement ID is provided at build time.

1. In Google Analytics, create a GA4 property and a web data stream, and copy its measurement ID
   (`G-XXXXXXXXXX`).
2. Set it as `VITE_GA_MEASUREMENT_ID` in the `env` of the `npm run build` step in
   [release.yml](../.github/workflows/release.yml). The measurement ID is public (it appears in the
   page source anyway), so it is written in the workflow directly rather than kept as a secret.
3. Push to `main` (or run the workflow manually) to redeploy.

To disable analytics, remove `VITE_GA_MEASUREMENT_ID` from release.yml (or set it to `''`) and redeploy. A malformed ID fails the build.

What the build does when the ID is set:

- `src/ui/analytics.ts` loads `gtag.js` on every page and reports a page view with
  `page_location` / `page_referrer` stripped to origin + path. The query string and fragment, which
  can contain tokens and claims, are never sent.
- The CSP (`build/csp.ts`) additionally allows the Google Analytics hosts in `script-src`,
  `img-src`, and `connect-src`. Everything else stays blocked.

Notes:

- In the GA4 data stream settings, **Enhanced measurement** can stay on. The site never changes the
  URL itself, so history-based page views do not occur.
- Depending on your visitors' jurisdictions, analytics may require a privacy notice or consent
  banner (e.g. GDPR); this project does not provide one.
- To try it locally, put `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env.local` (git-ignored) and run
  `npm run build && npm run preview`. Analytics never runs on the dev server.

## Rolling back

If a deployment breaks the site, revert the offending commit on `main`
(`git revert <sha>` and push, or use the "Revert" button on the merged PR). The revert is deployed
like any other push. Alternatively, re-run an earlier successful "Release" workflow
run from the Actions tab.

## Hosting path

`vite.config.ts` sets `base: './'`, so the build output does not depend on where it is hosted.
No configuration change is needed for a custom domain or a renamed repository.

## CSP

Production builds have a CSP (including `connect-src 'none'`, unless Google Analytics is enabled)
embedded into the HTML by a plugin in `build/csp.ts`. Review the CSP if you ever add an external resource (see
[ARCHITECTURE.md](ARCHITECTURE.md#security-rules)).
