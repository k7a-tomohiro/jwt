<!-- markdownlint-disable MD013 -->

# Architecture and Maintenance Guide

This document explains how the code is organized, the rules that keep it safe, and step-by-step
recipes for the most common changes. For setup and commands, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Technology choices

| Area     | Choice                                | Reason                                                                         |
| -------- | ------------------------------------- | ------------------------------------------------------------------------------ |
| Build    | Vite                                  | Only static files are produced, so minimal configuration is needed             |
| Language | TypeScript (strict)                   | Catches mix-ups between token and key types at compile time                    |
| UI       | No framework (plain DOM API)          | Only two screens; keeps the dependency-update burden as small as possible      |
| Crypto   | [jose](https://github.com/panva/jose) | WebCrypto-based, zero dependencies, supports every JWS algorithm and PEM/JWK   |
| Tests    | Vitest                                | Shares Vite's configuration; Node's WebCrypto lets tests cover real crypto ops |

`jose` is the only runtime dependency.

## Layers

```txt
main.ts ──▶ ui/*  ──▶ lib/*  ──▶ jose
```

- **lib/** never touches the DOM. Functions take input and return values, or throw exceptions that
  carry an **error code** (`JwtDecodeError`, `KeyError`). lib/ contains no user-facing text.
- **ui/** turns error codes into text in the current language via `ui/messages.ts` and renders it.
- Dependencies point one way (ui → lib). Never import ui/ from lib/.

## Internationalization and themes

- The default language is English. The selected language and theme (system / light / dark) are
  stored in localStorage (`src/ui/preferences.ts`).
- `public/init.js` applies the saved theme and language to `<html>` before first paint to avoid a
  flash. It is a separate file because the CSP forbids inline scripts. Its storage keys must match
  `preferences.ts` (a test checks this).
- Colors are defined once in `src/styles/main.css` as `light-dark(light, dark)`; `data-theme`
  switches `color-scheme`.
- Documentation page bodies are embedded for every language by `build/localized-content.ts` (a
  Vite plugin) at each `<!-- @content name -->` placeholder. At runtime `src/i18n/dom.ts` selects
  which one to show. If a language has no body, the English one is shown.

## Security rules

- Always render untrusted data (tokens, JSON) with `textContent` or the `h()` helper.
  `innerHTML` / `outerHTML` are forbidden by ESLint.
- The site makes no network requests. A plugin (`build/csp.ts`) embeds a CSP with
  `connect-src 'none'` into production builds. Review the CSP if you ever add an external resource.
- The only exception is the optional Google Analytics 4 integration (`src/ui/analytics.ts`), enabled
  by setting `VITE_GA_MEASUREMENT_ID` at build time. Only then does the CSP allow the Google
  Analytics hosts. It must only ever report origin + path: the query string and fragment can contain
  tokens, so never send `location.href`, `document.referrer`, or app data to analytics as-is.
- Keys and secrets are never read from or written to the URL. Share links use the URL fragment,
  which is not sent to servers. The URL parameter specification is `url-spec.html`
  (body in `src/content/url-spec/`); when changing it, update `src/lib/url-state.ts` and
  `tests/url-state.test.ts`.

## Common changes

### Add a language

UI strings live in `src/i18n/locales/<code>.ts`; documentation page bodies live in
`src/content/<page>/<code>.html`.

1. Copy `src/i18n/locales/en.ts` to `<code>.ts`, export it as `export const xx: Messages = {...}`,
   and translate the values. Missing or extra keys are type errors.
2. Add one line to `LOCALES` in `src/i18n/index.ts` (the language menu updates automatically).
3. Add `src/content/jwt-spec/<code>.html` and `src/content/url-spec/<code>.html`. Keep the HTML
   structure, `href`s, and `<code>` contents unchanged; translate only the prose.
4. Run `npm run check`. `tests/i18n.test.ts` detects keys referenced from HTML that are missing
   and missing body files; `tests/jwt-spec.test.ts` / `tests/url-spec.test.ts` detect missing
   tables or links in each language.

### Add or change UI text

1. Add the key to `src/i18n/locales/en.ts`. Every other locale then fails type checking until it
   gets the same key.
2. In HTML, reference static text with `data-i18n="key"` (text content) or
   `data-i18n-attr="attribute:key;..."` (attributes). The English text written in the HTML is a
   fallback for when JavaScript does not run; it is replaced with the dictionary value at runtime.
3. In TypeScript, reference strings as `m().decoder.verifyValid`. Anything that must be rebuilt when
   the language changes should re-render in an `onLocaleChange` handler.

### Add an algorithm

1. Update `ALGORITHMS` and `familyOf` in `src/lib/algorithms.ts`. If WebCrypto support varies by
   browser, include the algorithm in the `isAlgorithmAvailable` check.
2. Add it to the encoder's `<select>` in `index.html` and to the algorithm list in the URL spec
   page body (`src/content/url-spec/*.html`). `tests/url-spec.test.ts` detects omissions.
3. `tests/jws.test.ts` generates test cases from `ALGORITHMS`, so simply run the tests.

### Add a specification warning

Spec violations never stop processing; they are shown as **warnings**. Only problems that make it
impossible to continue (such as invalid JSON syntax) are errors.

1. Add a code to `SpecWarning` in `src/lib/lint.ts` and detect it in `lintHeader`, `lintPayload`,
   etc. Attach the source with `rfc(number, 'section')` (for non-RFC specs, pass `{ label, url }`).
2. Add text to `specWarningMessage` in `src/ui/messages.ts` (a non-exhaustive switch is a type
   error).
3. Add cases to `tests/lint.test.ts`.

### Change URL parameters

URL parameters are a public specification (`url-spec.html`). Never rename or change the format of
existing parameters; only add new ones.

1. Update `URL_PARAMS` and `parseUrlState` in `src/lib/url-state.ts`.
2. Update the parameter table and examples in `src/content/url-spec/*.html`.
3. `tests/url-spec.test.ts` verifies that every parameter is documented and that the example links
   can be parsed by the implementation.

### Add a page

1. Put the HTML file in the repository root and register it in `PAGES` in `site.config.ts`
   (used as the Vite build input and by the tests).
2. Add an item to the `<nav class="main-menu">` on every page; the current page's item gets
   `aria-current="page"`. Also include the `<div class="site-notice">` (privacy notice) right after
   the header.
3. `tests/pages.test.ts` detects unregistered pages and inconsistent menus. The CSP is embedded
   into every page automatically.

### Update the JWT specification guide (jwt-spec.html)

`tests/jwt-spec.test.ts` detects missing algorithms, registered claims, and header parameters, and
checks that claim RFC section numbers match the warnings (`REGISTERED_CLAIM_SECTIONS` in
`src/lib/lint.ts`).

### Add a claim description

Add it to `claimDescriptions` / `headerDescriptions` in `src/ui/messages.ts`.

### Change colors or appearance

Edit the CSS variables (light / dark) at the top of `src/styles/main.css`. Token segment colors are
`--c-header`, `--c-payload`, and `--c-signature`.

## Known limitations

- JWE (encrypted JWTs) is not supported.
- ES256K (secp256k1) and Ed448 are not supported: no browser's WebCrypto implements them and jose
  does not handle them. Adding them would require a pure-JS implementation such as
  `@noble/curves`.
- Ed25519 and ML-DSA depend on browser support (the UI says so when unavailable).
- PKCS#1 (`BEGIN RSA PUBLIC KEY`, etc.) and SEC1 (`BEGIN EC PRIVATE KEY`) PEM formats are not
  supported. The UI explains how to convert them with openssl.
- JSON is parsed once for display, so integers larger than 2^53 lose precision in the view.

## Dependency updates

See [MAINTENANCE.md](MAINTENANCE.md#dependency-updates). On a major update of `jose`, check
`src/lib/keys.ts` and `src/lib/jws.ts` for API changes.
