# JWT Debugger

A static site for decoding, encoding, and verifying JWTs entirely in the browser, hosted on GitHub Pages.

**Live site: <https://k7a-tomohiro.github.io/jwt/>**

- **Decoder**: paste a JWT to see its header and payload color-coded, with descriptions of each claim and its expiry status
- **Signature verification**: verify with an HMAC secret, a public key in PEM, an X.509 certificate, a JWK, or a JWKS
- **Encoder**: edit the header and payload to produce a signed JWT; sample key pairs can be generated
- **Algorithms**: HS256/384/512, RS256/384/512, PS256/384/512, ES256/384/512, Ed25519, EdDSA (deprecated by RFC 9864 in favor of Ed25519), ML-DSA-44/65/87 (post-quantum signatures, in supporting browsers only), none
- **Spec checks**: warns about a missing `alg`, claim type violations, expired tokens, short HMAC keys, and more, each linked to the relevant RFC section (processing is never blocked)
- **JWT specification guide**: explains structure, headers, claims, algorithms, validation steps, and security pitfalls with references to the RFCs ([JWT specification page](https://k7a-tomohiro.github.io/jwt/jwt-spec.html))
- **Languages and themes**: English (default) / 日本語 / 中文（简体）/ Español, and light / dark / follow system. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how to add a language
- **Initial state from the URL**: the decoder and encoder contents can be set via the URL (see below)

## URL parameters

Initial values for the decoder and encoder can be given in the URL, e.g.
`https://k7a-tomohiro.github.io/jwt/?payload=...&alg=RS256` or `https://k7a-tomohiro.github.io/jwt/#token=...`.
See the [URL parameters page](https://k7a-tomohiro.github.io/jwt/url-spec.html) for the full specification.

## Privacy

Tokens and keys never leave the browser. Production builds embed a CSP with `connect-src 'none'`,
so the browser blocks any network requests. No analytics or external CDNs are used.

## Development

```sh
npm install
npm run dev
```

- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): setup, commands, and directory layout
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): deploying to GitHub Pages
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): design, common changes, and known limitations
