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

## Rolling back

If a deployment breaks the site, revert the offending commit on `main`
(`git revert <sha>` and push, or use the "Revert" button on the merged PR). The revert is deployed
like any other push. Alternatively, re-run an earlier successful "Release" workflow
run from the Actions tab.

## Hosting path

`vite.config.ts` sets `base: './'`, so the build output does not depend on where it is hosted.
No configuration change is needed for a custom domain or a renamed repository.

## CSP

Production builds have a CSP (including `connect-src 'none'`) embedded into the HTML by a plugin
in `vite.config.ts`. Review the CSP if you ever add an external resource (see
[ARCHITECTURE.md](ARCHITECTURE.md#security-rules)).
