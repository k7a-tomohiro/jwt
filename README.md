<!-- markdownlint-disable MD013 -- line wrapping is handled by Prettier (printWidth 100) -->

# JWT Debugger

[![CI](https://github.com/k7a-tomohiro/jwt/actions/workflows/ci.yml/badge.svg)](https://github.com/k7a-tomohiro/jwt/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

A static site for decoding, encoding, and verifying JWTs entirely in the browser, hosted on GitHub Pages.

**Live site: <https://k7a-tomohiro.github.io/jwt/>**

![Screenshot of the JWT Debugger](docs/images/screenshot.png)

## Features

- **Decoder**: paste a JWT to see its header and payload color-coded, with descriptions of each claim and its expiry status
- **Signature verification**: verify with an HMAC secret, a public key in PEM, an X.509 certificate, a JWK, or a JWKS
- **Encoder**: edit the header and payload to produce a signed JWT; sample key pairs can be generated
- **Algorithms**: HS256/384/512, RS256/384/512, PS256/384/512, ES256/384/512, Ed25519, EdDSA (deprecated by RFC 9864 in favor of Ed25519), ML-DSA-44/65/87 (post-quantum signatures, in supporting browsers only), none
- **Spec checks**: warns about a missing `alg`, claim type violations, expired tokens, short HMAC keys, and more, each linked to the relevant RFC section (processing is never blocked)
- **JWT specification guide**: explains structure, headers, claims, algorithms, validation steps, and security pitfalls with references to the RFCs ([JWT specification page](https://k7a-tomohiro.github.io/jwt/jwt-spec.html))
- **Languages and themes**: English (default), 日本語, 中文（简体）, Español, Français, Deutsch, Português (Brasil), Italiano, Русский, 한국어; light / dark / follow system
- **Initial state from the URL**: the decoder and encoder contents can be set via the URL (see below)

## URL parameters

Initial values for the decoder and encoder can be given in the URL, e.g.
`https://k7a-tomohiro.github.io/jwt/?payload=...&alg=RS256` or `https://k7a-tomohiro.github.io/jwt/#token=...`.
See the [URL parameters page](https://k7a-tomohiro.github.io/jwt/url-spec.html) for the full specification.

## Privacy

Tokens and keys never leave the browser. Production builds embed a CSP with `connect-src 'none'`,
so the browser blocks any network requests. No external CDNs are used.

Google Analytics 4 can optionally be enabled at build time (see
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#google-analytics-4-optional)). It is off unless a
measurement ID is configured; when on, the CSP allows only the Google Analytics hosts and only the
page path is reported, never the query string or fragment (which can contain tokens).

## Development

Requires Node.js 22 or later.

```sh
npm install
npm run dev     # http://localhost:5173
npm run check   # lint, format check, type check, and tests
```

| Document                                     | Contents                                                  |
| -------------------------------------------- | --------------------------------------------------------- |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)   | Setup, scripts, directory layout, tests                   |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Design, security rules, recipes for common changes        |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)     | Deploying to GitHub Pages and rolling back                |
| [docs/MAINTENANCE.md](docs/MAINTENANCE.md)   | Maintainer tasks: triage, reviews, dependencies, releases |

## Contributing

Bug reports, translations, and pull requests are welcome. Please read
[CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[Apache License 2.0](LICENSE)
