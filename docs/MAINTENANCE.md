<!-- markdownlint-disable MD013 -->

# Maintainer Handbook

This project is maintained by hand. This document lists the recurring tasks, the repository
settings they rely on, and how to perform each one.

## Repository settings

These settings live on GitHub, not in the repository, so re-check them if the repository is ever
moved or recreated.

| Setting                                                     | Value                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Settings → Pages → Source                                   | GitHub Actions                                                                              |
| Settings → Branches → branch protection (or ruleset) `main` | Require a pull request; require the `CI / check` status check to pass; block force pushes   |
| Settings → General → Pull Requests                          | Allow squash merging (recommended default); automatically delete head branches              |
| Settings → Code security                                    | Enable Dependabot alerts and Dependabot security updates                                    |
| Settings → Actions → General → Workflow permissions         | Read repository contents (the workflows request any extra permissions they need explicitly) |

## Routine tasks

| When                   | Task                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------- |
| As they arrive         | Triage new issues and review pull requests (see below)                                 |
| Weekly                 | Review Dependabot pull requests (npm, opened every week)                               |
| Monthly                | Review Dependabot pull requests for GitHub Actions                                     |
| Every few months       | Check browser support for Ed25519 / ML-DSA and new JOSE RFCs (see below)               |
| Yearly                 | Bump the Node.js version in `.nvmrc` to the current LTS when the old one nears its end |
| When a release is made | Tag the release (see [Releases](#releases))                                            |

## Triage

- Label issues: `bug`, `enhancement`, `documentation`, `question`, `good first issue`,
  `dependencies`. Bug reports should include the browser, the steps, and (with any secrets removed)
  a sample token; ask for these if missing.
- If an issue contains real tokens, secrets, or private keys, edit or hide the sensitive details.
- Close issues that request server-side features (e.g. fetching a JWKS URL): the site deliberately
  makes no network requests (see [ARCHITECTURE.md](ARCHITECTURE.md#security-rules)).

## Reviewing pull requests

Check, in addition to green CI:

1. **Security rules**: no `innerHTML`, no new network access, no CSP relaxation, nothing but
   origin + path sent to analytics, no keys or
   secrets in URLs ([ARCHITECTURE.md](ARCHITECTURE.md#security-rules)).
2. **Layering**: `lib/` stays free of DOM access and user-facing text.
3. **i18n**: new UI text is added to every locale. If a contributor cannot translate a language,
   copying the English text into that locale is acceptable; open a follow-up issue for the
   translation.
4. **Public URL parameters** are only ever added, never renamed or changed.
5. **Manual check** for UI changes: run the branch locally (`npm run dev`, then `npm run preview`)
   in light and dark themes.

Prefer squash merging so that `main` keeps one commit per change. Every merge to `main` is deployed
immediately ([DEPLOYMENT.md](DEPLOYMENT.md)).

## Dependency updates

Dependabot ([dependabot.yml](../.github/dependabot.yml)) opens pull requests weekly for npm
(minor/patch dev-dependency updates are grouped into one PR) and monthly for GitHub Actions.

- **Patch / minor updates**: merge if CI passes.
- **Major updates**: read the changelog of the package before merging. Pay particular attention to:
  - `jose`: check `src/lib/keys.ts` and `src/lib/jws.ts` for API changes, and run the full test
    suite (it signs and verifies with every algorithm).
  - `vite`: check `vite.config.ts` and `build/localized-content.ts` (plugin API), then compare
    `npm run build` output and confirm the CSP `<meta>` is still injected into every page in
    `dist/`.
  - `eslint` / `typescript-eslint`: confirm the `no-restricted-properties` rule for `innerHTML`
    still applies (`eslint.config.js`).
  - `typescript`: new strictness errors should be fixed, not suppressed.
- **Manual update** (e.g. if Dependabot is disabled): `npx npm-check-updates` or `npm outdated`,
  then `npm install <pkg>@latest`, `npm run check`, `npm run build`.

Always commit `package-lock.json` together with `package.json`.

## Keeping the content current

The site documents standards and browser behavior, which change over time.

- **Browser support**: Ed25519 and ML-DSA availability is detected at runtime
  (`isAlgorithmAvailable` in `src/lib/algorithms.ts`). When support changes, update the wording in
  the documentation pages (`src/content/jwt-spec/*.html`) if it mentions specific browsers.
- **Standards**: watch the [IANA JOSE registry](https://www.iana.org/assignments/jose/jose.xhtml)
  and the [IETF JOSE / OAuth working groups](https://datatracker.ietf.org/wg/jose/about/) for new
  algorithms, claims, or deprecations. Follow the recipes in
  [ARCHITECTURE.md](ARCHITECTURE.md#common-changes) to add them.
- **Translations**: when English text changes, the other locales must be updated too. If you cannot
  translate, keep the change in English in all locales and open an issue labelled
  `documentation` asking for a translation.

## Releases

The site is continuously deployed, so releases are bookkeeping only (there is no npm package).
Make one whenever a meaningful set of user-visible changes has accumulated.

1. Choose the version following [Semantic Versioning](https://semver.org/): a breaking change to
   the public URL parameters is a major version (and should be avoided).
2. Update `version` in `package.json` (`npm version <x.y.z> --no-git-tag-version`), then open a
   pull request with the change and merge it.
3. Tag the merge commit and publish a GitHub release:

   ```sh
   git switch main && git pull
   git tag -a v1.2.0 -m "v1.2.0"
   git push origin v1.2.0
   gh release create v1.2.0 --generate-notes   # release notes from merged PRs
   ```
