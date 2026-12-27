# Contributing to Inlay

Start with a small reproducible problem or a short description of what the interaction helps someone do. Search existing issues before starting a large change. For security concerns, use [private reporting](SECURITY.md).

For each component, maintain the standalone demo and the typed source in `react/<id>.tsx`. Provide sample props in `scripts/build-react.mjs` and verify the gallery demo, React detail preview and both registry formats.

## Local development

Use Node.js 26, npm and Python 3.10 or newer. From the repository root run

```sh
cd app
npm ci --ignore-scripts
npm run verify
npm run preview
```

Open [the preview](http://127.0.0.1:5204/). Browsing and automated tests require no personal credentials. See [the README](README.md) for Clerk setup.

## Making a change

1. Check `scripts/build-static-demos.mjs` first. For generated demos, edit the source or generator. For hand-written demos, edit `demos/<id>/index.html`. Update the metadata in `catalog.json`. Use a unique lowercase slug for new entries. Match the fields of a neighboring entry. Shared gallery scripts and styles live under `assets/`.
2. Use semantic controls, visible keyboard focus, accessible names and reduced motion. Keep the example usable at narrow widths and in both color schemes. Use sample data and local assets. Document any new storage or network use in `templates/privacy.html`.
3. Add a regression test in `scripts/` and run the build, checks and tests above. Include tracked catalog and registry changes. Preview and deployment builds regenerate component pages, compiled browser modules and demo outputs from source. Edit the footer, community and privacy templates at their source.
4. Describe what changed and how to reproduce it. Include desktop and mobile screenshots for visual changes. Remove private information before sharing.

## Component acceptance

- Explain a real use case and what existing components fail to do. Prefer improving an existing entry over adding a cosmetic variant.
- Include one typed example and a descriptive `intent` phrase in the catalog. Verify the actual downloaded file, dependencies and shadcn target. Test the agent prompt in a clean project without supplying credentials.
- Provide a keyboard path, a touch path and a still state. Include a narrow viewport check and note any browser or GPU requirements.
- Add asset sources and redistribution evidence to the credits. Keep tracking, authentication and hosted preview code out of reusable files. Run `npm run cards:build` with Chrome, cwebp and a local playwright-core installation (set NODE_PATH to its node_modules directory if outside this repo) when adding or renaming components and commit the relevant 1200 × 630 WebP. Normal builds use the committed images.

Only submit work you have permission to distribute. Original contributions are offered under the [MIT license](LICENSE). Retain third-party notices and identify the source and license of new assets. Follow the [code of conduct](CODE_OF_CONDUCT.md).

Keep the Inlay license comment from an existing demo at the end of each new HTML example. The registry includes this notice in distributed files.

## From a demo to a pull request

1. Use a topic branch in your fork. Keep one interaction or fix per pull request. For an idea, use the component proposal template and explain the task it solves.
2. Start with the smallest failing check. Demo interactions live in `scripts/smoke-components.mjs`. Gallery and account behavior live in `scripts/check-pages.mjs`. Public routes live in `scripts/check-preview.py`.
3. For a new demo, use a lowercase hyphenated ID in the catalog and directory. Include a title, keyboard controls and a reduced-motion state. Test it independently and inside the preview. Avoid new runtime dependencies. Explain any external requests.
4. Edit authentication, profile, analytics, theme, search and icon logic in `app/src/*.ts` and the seasonal mark in `app/scripts/holiday-mark.ts`. Run `npm run build:browser` from `app/` to compile browser modules.
5. Rebuild before opening the pull request. Review `source/`, `r/`, `registry.json`, `assets/js/catalog.js` and the generated pages. Do not hand-edit those outputs. Check the second build produces the same files.
5. Share the commands you ran, results, remaining limitations and redacted screenshots. Reference the issue if one exists. Respond to review in the same pull request.

## Review checklist

- At 320, 390, 768 and 1440 CSS pixels, check the first render, loaded state and keyboard focus. Test both themes where available.
- For header changes, compare the GitHub icon center on home and Components, before and after authentication. Confirm the profile menu closes with Escape.
- For account changes, use a test identity. Exercise canceled login, a failed save, session expiry and the delete confirmation without deleting a real account.
- Demos must work with sandbox="allow-scripts" and no parent DOM access. The preview bridge is only added when served. Review every script, dependency, embedded link and network request before merging. Avoid user data in HTML strings and use textContent for names.
- Keep keys, account screenshots and local prototype files out of commits. CI runs untrusted changes without deployment credentials.


## Release parity

CineHub uses original geometric covers. Never include reference posters in a contribution.

Rebuild from the repository root before submitting changes. Check the generated diff for local paths. The release check rejects home-directory paths in public text files.
