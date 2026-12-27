<p align="center"><img src="docs/media/banner.svg" alt="Inlay" width="100%"></p>

<p align="center">Interactive components you can try live and use in your own project.</p>

<p align="center">
  <a href="https://inlay.lol">Website</a> ·
  <a href="#run-locally">Get started</a> ·
  <a href="app/catalog.json">Components</a> ·
  <a href="app/skills/inlay-components/SKILL.md">Agent skill</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

https://github.com/user-attachments/assets/4f7661f3-4963-4a65-a5b9-bfa081008167

## Start with an interaction

Brush the grass in Poppy Vale, turn on snow in Frostkeep Castle, or use the arrow keys to explore Contribution Atlas. The gallery includes live previews, source downloads and an optional registry installer. Preview components without an account. Sign in to copy TypeScript or a prompt, download components and sync favorites.

## Run locally

Run all npm commands inside `app/`.

Use Node.js 26, npm and Python 3.10 or newer. From the project root run

```sh
cd app
npm ci --ignore-scripts
npm run build:registry
npm run preview
```

Open the [gallery](http://127.0.0.1:5204/components/), [account settings](http://127.0.0.1:5204/account/) or [installation guide](http://127.0.0.1:5204/docs/). The preview binds to loopback. Stop it with Ctrl+C.

## Try one component

Start with [Thought Wave](app/react/thought-wave.tsx), a pending-reply indicator. With the local preview running, open [the example](http://127.0.0.1:5204/components/thought-wave/). Change the color and inspect Code. Choose Copy code to own the TSX directly, or Copy prompt to hand off integration instructions. Both copy buttons require sign-in.

In an existing React TypeScript project configured for shadcn, run this from the project root. Review the proposed changes.

```sh
npx shadcn@latest add http://127.0.0.1:5204/r/thought-wave-react.json
```

This adds `components/inlay/thought-wave.tsx`. Render the indicator only while the request is pending.

```tsx
import { ThoughtWave } from "@/components/inlay/thought-wave";

export function ReplyStatus({ pending }: { pending: boolean }) {
  return pending ? <ThoughtWave label="Thinking" color="Purple" /> : null;
}
```

Test with reduced motion enabled and confirm the label stays readable. For a standalone HTML demo, use `/r/thought-wave.json` instead. The `-react` suffix selects TSX.

Adjust the import to your project alias. TSX components use React and scoped CSS in modern browsers. Edit `react/<id>.tsx` and the example props in `scripts/build-react.mjs` to contribute changes.

The optional [agent skill](app/skills/inlay-components/SKILL.md) is available at `/r/inlay-skill.json`. There is no published npm package. The local URLs only work on the machine running the preview.

## Accounts and data

Browsing, source files and registry items are public. Sign in with Google or GitHub to copy, download or sync saved components on the site. The CLI works without an account.

Clerk stores saved IDs and profile preferences. The browser keeps view, theme and sound settings. The checked-in key identifies a development instance. Forks should configure their own Clerk application in `assets/js/session.js` before testing sign-in. Enable the desired social providers and use `/auth/callback/` on the preview origin. Only a publishable key belongs in the browser. Tests use fixture data and require no account.

## Develop and verify

Application paths below are relative to `app/`. The `docs/` folder lives at the repository root. The build generates `app/r/` for shadcn installs at `/r/`.

| Edit here | Purpose |
| --- | --- |
| `demos/<id>/index.html` and `catalog.json` | Demo and metadata |
| [react/](app/react/) | React and TypeScript implementations |
| [assets/social/](app/assets/social/) | Share artwork for public pages. Run `npm run cards:preview` to inspect it locally. |
| [docs/](docs/) | [Release checklist](docs/RELEASE.md), [credits](docs/CREDITS.md) and [font review](docs/FONTS-REVIEW.md) |
| `site/` | Public pages, including the home page and custom 404 |
| `templates/` | Navigation, footer, account and policy pages |
| `assets/css/` and `assets/js/` | Product styles, authentication and interaction |
| `scripts/` | Generators, local server and tests |
| `skills/inlay-components/` | Optional agent instructions |

Run `npm run build:registry`, `npm run check` and `npm test`. The tests cover registry schemas, demo interactions, reduced motion, navigation, account UI and local server routes. Review generated changes before submitting. See [Contributing](CONTRIBUTING.md) and the [release checklist](docs/RELEASE.md).

The build regenerates component detail pages, formatted downloads in `source/` only when they differ from the demo, registry files in `r/` and the shared catalog. Make changes in the source files above and include the generated output in your pull request.

## Production packaging

Follow the [release checklist](docs/RELEASE.md) to configure your public origin, repository URL and production Clerk publishable key. Run `npm run release` to check and stage the static files in `dist/`. Only deploy this directory with the supplied hosting policies. Running the release script does not publish anything.

## Community and licensing

Read the [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), [security review](docs/SECURITY-REVIEW.md), [support guide](.github/SUPPORT.md), [privacy notice](app/templates/privacy.html) and [changelog](CHANGELOG.md). Inlay is [MIT licensed](LICENSE). Review [credits and release restrictions](docs/CREDITS.md) before redistributing demo media. Keep the [third-party notices](app/licenses/) for Syne, Lucide, Simple Icons and Prism.
