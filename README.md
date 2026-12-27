<div align="center">

<a href="https://inlay.lol">
<img src="docs/media/banner.svg" alt="Inlay" width="1200" />
</a>

<p><strong>Open-source components you can try before you build.</strong></p>

<p>
Explore live interactions, copy the source code,<br />
or take a prompt straight to your coding assistant.
</p>

<p>React · TypeScript · shadcn CLI · <a href="LICENSE">MIT License</a></p>

<p>
<a href="https://inlay.lol">inlay.lol</a> ·
<a href="https://inlay.lol/components/">Components</a> ·
<a href="https://inlay.lol/docs/">Installation</a> ·
<a href="#run-locally">Run locally</a> ·
<a href="app/skills/inlay-components/SKILL.md">Agent skill</a> ·
<a href="CONTRIBUTING.md">Contribute</a>
</p>

</div>

https://github.com/user-attachments/assets/762bf461-f055-4eca-a216-20fdd67acc9f

## What it does

Inlay is a collection of interactive React components written in TypeScript.
Try an interaction in the browser, then bring the source into your project.

- **Preview the behavior.** Brush the grass in [Poppy Vale](https://inlay.lol/components/poppy-vale/)
  or explore [Contribution Atlas](https://inlay.lol/components/contribution-heatmap/) with the arrow keys.
- **Take the source.** Install a component with the shadcn CLI or read the
  [TSX files](app/react/) directly. The component lives in your project, so you can edit it there.
- **Work with an assistant.** Use **Copy prompt** on a component page, paste it
  into your coding assistant and tell it where the component belongs.

You can browse previews, read the source and use the CLI without an account.
Sign in on the website to copy code or prompts, download files or sync saved components.

## Quickstart

Add [Thought Wave](https://inlay.lol/components/thought-wave/) to a chat interface
so people can see when a reply is on its way.

From a React and TypeScript project configured for shadcn, run

```bash
npx shadcn@latest add https://inlay.lol/r/thought-wave-react.json
```

The CLI adds [thought-wave.tsx](app/react/thought-wave.tsx) to
`components/inlay/`. Adjust the import if your project uses a different alias.

```tsx
import { ThoughtWave } from "@/components/inlay/thought-wave";

export function ReplyStatus({ pending }: { pending: boolean }) {
  return pending ? <ThoughtWave label="Thinking" color="Purple" /> : null;
}
```

Place `ReplyStatus` below the latest message and pass your request’s pending state.
The indicator disappears when the request finishes.

[Installation guide](https://inlay.lol/docs/) · [Standalone HTML registry item](https://inlay.lol/r/thought-wave.json) · [Agent skill](app/skills/inlay-components/SKILL.md)

## Run locally

Use Git, Node.js 26, npm and Python 3.10 or newer.

```bash
git clone https://github.com/pranavgawaii/Inlay.git
cd Inlay/app
npm ci --ignore-scripts
npm run preview
```

The preview command builds the registry and starts the
[local gallery](http://127.0.0.1:5204/components/).

| Command in `app/` | Purpose |
| --- | --- |
| `npm run build:registry` | Rebuild previews, component pages and CLI registry items. |
| `npm run check` | Check TypeScript and validate component files against the registry. |
| `npm run verify` | Rebuild and test interactions, reduced motion, routes and CLI installs. |

Verification uses fixtures. For local sign-in testing, configure a Clerk
publishable key in [session.ts](app/src/session.ts) and allow the preview
origin’s `/auth/callback/` URL. Keep secret keys out of browser code.

## Repository layout

| Path | Contents |
| --- | --- |
| [app/react/](app/react/) | React components and their TypeScript props |
| [app/catalog.json](app/catalog.json) | Component names, categories and preview settings |
| [app/src/](app/src/) | Browser modules for search, sessions and account controls |
| [app/templates/](app/templates/) | Shared page markup |
| [app/scripts/](app/scripts/) | Build tools, preview server and verification scripts |
| [app/r/](app/r/) | Generated registry items for the shadcn CLI |
| [docs/](docs/) | Release instructions, artwork and credits |

## Contributing

Start with the [contribution guide](CONTRIBUTING.md) and
[code of conduct](CODE_OF_CONDUCT.md). Edit the component source, run
`npm run verify` and include a short recording for interaction changes.
For a bug report, include the component URL, browser and steps to reproduce it.

[Report a bug](https://github.com/pranavgawaii/Inlay/issues/new/choose) · [Security policy](SECURITY.md) · [Support](.github/SUPPORT.md) · [Changelog](CHANGELOG.md) · [Deployment](docs/RELEASE.md)

## License

Inlay’s original code is available under the [MIT License](LICENSE).
Keep the copyright and permission notice with copies or substantial portions of the code.

Fonts, icons and other third-party assets retain their own licenses.
Review the [credits](docs/CREDITS.md) and [third-party notices](app/licenses/) before redistribution.

---

<p align="center">© 2027 Inlay · Built by <a href="https://pranavx.in/">Pranav Gawai</a></p>
