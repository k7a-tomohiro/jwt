<!-- markdownlint-disable MD013 -->

# Development Guide

## Setup

Requirements: Node.js (see [.nvmrc](../.nvmrc) for the version used in CI; `>=22` is required)
and npm.

```sh
npm install
npm run dev        # dev server (http://localhost:5173)
npm run check      # lint + format check + type check + tests
npm run build      # type check, then write static files to dist/
npm run preview    # serve the production build locally
```

Make sure `npm run check` passes before committing. CI ([ci.yml](../.github/workflows/ci.yml))
runs the same checks plus a build.

## Scripts

| Script                 | Description                                           |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server with hot reload             |
| `npm run build`        | Type check and build the production site into `dist`  |
| `npm run preview`      | Serve `dist` locally (includes the production CSP)    |
| `npm test`             | Run the test suite once                               |
| `npm run test:watch`   | Run tests in watch mode                               |
| `npm run typecheck`    | Type check app, tests, and build config               |
| `npm run lint`         | Run ESLint                                            |
| `npm run format`       | Format all files with Prettier                        |
| `npm run format:check` | Check formatting without writing                      |
| `npm run check`        | lint + format:check + typecheck + test (what CI runs) |

The production CSP is only injected by `vite build`, so use `npm run preview` to test anything
CSP-related; `npm run dev` does not enforce it.

## Directory layout

```txt
├── index.html               Markup for the tool itself (static structure lives here)
├── jwt-spec.html            JWT specification guide page (shell only; body in src/content/)
├── url-spec.html            URL parameter specification page (shell only; body in src/content/)
├── site.config.ts           List of pages (build input, also used by tests)
├── build/                   Vite plugins: per-language documentation bodies, CSP
├── public/                  Static files copied as-is
│   ├── favicon.svg          Favicon
│   ├── logo.svg             Header logo (referenced via <use> so it follows the theme)
│   └── init.js              Applies the saved language and theme before first paint
├── src/
│   ├── main.ts              Entry point of the tool (only initializes and wires up screens)
│   ├── doc.ts               Entry point of the documentation pages
│   ├── i18n/                Internationalization (locales/<lang>.ts are dictionaries,
│   │                        dom.ts translates the HTML)
│   ├── content/             Per-language documentation page bodies (<page>/<lang>.html)
│   ├── lib/                 Logic layer: pure code with no DOM dependency (unit tested)
│   │   ├── base64url.ts     base64url encoding / decoding
│   │   ├── json.ts          JSON parsing, formatting, and tokenizing for highlighting
│   │   ├── jwt.ts           Splitting and assembling JWTs (no cryptography)
│   │   ├── algorithms.ts    Supported algorithm definitions
│   │   ├── keys.ts          Key import (PEM / JWK / JWKS) and sample key generation
│   │   ├── jws.ts           Signing and verification (wrapper around jose)
│   │   ├── claims.ts        Checks for time-based claims such as exp / nbf
│   │   ├── lint.ts          Specification warnings (with RFC section references)
│   │   └── url-state.ts     Reading URL parameters and generating share URLs
│   ├── ui/                  UI layer: DOM manipulation and event handling
│   │   ├── messages.ts      Converts error codes and warnings into text in the current language
│   │   ├── site.ts          Initialization shared by all pages (language, theme, settings)
│   │   ├── preferences.ts   Persisting preferences and applying the theme
│   │   ├── analytics.ts     Optional Google Analytics 4 (only with VITE_GA_MEASUREMENT_ID)
│   │   ├── decoder.ts       Decoder screen
│   │   ├── encoder.ts       Encoder screen
│   │   ├── key-panel.ts     Key input panel (shared by both screens)
│   │   ├── views.ts         Rendering of tokens, JSON, and claim tables
│   │   └── modes.ts (screen switching) / format.ts (date display) / clipboard.ts / dom.ts
│   └── styles/
│       ├── main.css         Design tokens (CSS variables) and shared styles
│       └── doc.css          Styles for the documentation pages
├── tests/                   Vitest tests (lib/, page structure, i18n dictionaries)
├── docs/                    Maintainer documentation
└── .github/                 CI, Pages deployment, Dependabot
```

## Tests

Tests live in `tests/` and run in Node (no browser). They cover:

- `lib/` modules, including real signing and verification for every algorithm via Node's WebCrypto
  (ML-DSA prints an `ExperimentalWarning` on Node; this is expected).
- Consistency checks between HTML, documentation, and code (`pages`, `i18n`, `jwt-spec`,
  `url-spec`). These are what catch forgotten updates when you follow the recipes in
  [ARCHITECTURE.md](ARCHITECTURE.md#common-changes).

Apart from small helpers such as `ui/format.ts`, the UI layer has no automated tests. After UI changes, check the affected screens manually in
`npm run dev`, and once in `npm run preview`, in both light and dark themes.

## Code style

- Formatting is enforced by Prettier (`.prettierrc.json`) and EditorConfig. Run `npm run format`.
- Comments, identifiers, commit messages, and documentation are written in English.
- Keep `lib/` free of DOM access and user-facing text (see [ARCHITECTURE.md](ARCHITECTURE.md#layers)).

See [ARCHITECTURE.md](ARCHITECTURE.md) for design principles and recipes for common changes,
[DEPLOYMENT.md](DEPLOYMENT.md) for deployment, and [MAINTENANCE.md](MAINTENANCE.md) for
maintainer tasks.
