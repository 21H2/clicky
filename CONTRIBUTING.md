# Contributing to Clicky

Start with an issue describing the control, expected gesture, keyboard equivalent and the feedback it needs when muted. Include the browser, viewport and a small reproduction for bug reports. Keep recordings free of credentials and private information.

Use Node 24 and npm. Run `npm ci`, `npx playwright install chromium` and `npm run dev`. The demo works without a key. To exercise the counter locally, use a separate test counter and configure the server variable in `.env.local`. Local interactions with a valid key can change the configured remote count. Never use a client-prefixed variable or include secrets in a fixture.

## Where to change things

- Implement controls in `src/index.tsx`, styles under `.ck` in `src/styles.css` and synthesized strikes in `src/audio.ts`. Preserve focus, pointer cancellation, native button semantics, reduced motion and a useful muted state.
- Add the preset and editor behavior in `site/controls.tsx` and `site/gallery.tsx`. New exports need an entry in `site/catalog.json` and a family in `scripts/registry.mjs`. Update counts, guides, the React example, browser coverage and the changelog.
- Test a narrow touch viewport and a keyboard-only session. Check the disabled and controlled states, sample output and color contrast. Keep interactions independent of the demo counter.
- Run the [release checks](docs/RELEASE.md). For appearance changes run `npm run screenshots` after building and rebuild to publish the refreshed images. Review the actual image diff.
- Submit source, tests and any required license notices. Generated builds, downloaded dependencies and local environment files stay outside Git. Explain compatibility changes and attach before/after images for visual changes.

Keep changes focused. New assets need a source and a redistributable license. Contributions use the project MIT license.
