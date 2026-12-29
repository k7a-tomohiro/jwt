<!-- markdownlint-disable MD013 -- line wrapping is handled by Prettier (printWidth 100) -->

# Contributing

Thank you for your interest in improving JWT Debugger. This project is a personal project maintained in
spare time, so please be patient with reviews.

## Reporting bugs and requesting features

- Search [existing issues](https://github.com/k7a-tomohiro/jwt/issues) first.
- For bugs, include your browser and version, steps to reproduce, and
  what you expected.
- **Never paste real tokens, secrets, or private keys.** Generate a sample with the encoder
  instead.

Out of scope by design: features that send data over the network (e.g. fetching a JWKS URL) and
anything that requires a server. The site must work fully offline in the browser.

## Making changes

1. Fork the repository and create a branch from `main`.
2. Set up the project as described in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
3. Make your change. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has step-by-step recipes for
   common changes (languages, algorithms, warnings, URL parameters, pages).
4. Add or update tests in `tests/` where it makes sense.
5. Run `npm run check` and make sure it passes. For UI changes, also try the change in
   `npm run dev` and `npm run preview`, in light and dark themes.
6. Open a pull request describing what changed and why.

Keep pull requests focused on one change. For large changes, open an issue to discuss the approach
first.

## Ground rules

- Untrusted data is rendered with `textContent` / DOM APIs only (`innerHTML` is forbidden by lint).
- No network requests, external scripts, CDNs, or analytics, apart from the existing optional Google
  Analytics 4 integration.
- Never put keys or secrets into URLs.
- Existing URL parameters are a public contract: add new ones, but do not rename or change them.
- `src/lib/` contains pure logic: no DOM access and no user-facing text.
- Code comments, identifiers, commit messages, and documentation are in English.

## Translations

UI text is in `src/i18n/locales/<code>.ts` and documentation pages are in
`src/content/<page>/<code>.html`. Improvements to existing translations and new languages are both
welcome; see "Add a language" in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#add-a-language).
If you add English UI text and cannot translate it into the other languages, copy the English text
into them and mention it in the pull request.

## Commit messages

Use the imperative mood and keep the subject line under about 72 characters, for example
`Add ES256K warning` or `Fix exp display for negative values`. Explain the reason in the body when
it is not obvious.

## License

By contributing, you agree that your contributions are licensed under the
[Apache License 2.0](LICENSE).
