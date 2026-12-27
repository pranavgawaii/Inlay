# Inlay release checklist

Run the release commands from `app/`. Keep production configuration separate from development.

## Building the static release

Set these variables in a private build environment. Do not put credentials in the repository.

| Variable | Expected value |
| --- | --- |
| INLAY_ORIGIN | Defaults to https://inlay.lol. Override with a public HTTPS origin without a trailing slash |
| INLAY_REPOSITORY | Full HTTPS GitHub repository URL |
| CLERK_PUBLISHABLE_KEY | Browser publishable key from the production instance |

Run `npm ci --ignore-scripts` and `npm run release` from `app/`. This builds the collection, runs local checks and a dependency audit, and packages only public files. The package includes the configured registry, installation skill, repository links, sitemap, robots directives, 404 page and hosting headers. The release command never deploys. The old dist/ directory is retained on failed validation. Only deploy after a successful command in a clean checkout.

The generated `_headers` uses [Cloudflare Pages static header syntax](https://developers.cloudflare.com/pages/configuration/headers/). On another host, translate those rules. Check actual responses on the homepage, a component page, a demo, a source download and the OAuth callback. Verify the browser can still authenticate and reload. Confirm a missing route returns HTTP 404 with the recovery links. Use an isolated staging hostname and test identities first.

Preview pages allow scripts inside isolated frames. The gallery receives tile selection and the detail page accepts bounded size reports. The copy action constructs a fixed email or a numeric CSS angle. Registry and download files do not contain the bridge. Keep communication in this small interface and never send session data to a frame.

## Before publishing a repository

- Review the distribution tree. Exclude personal screenshots, experiments, logs, copied credentials and dependencies. Review Git history and all staged files before pushing.
- Verify the generated GitHub link points to the intended repository. Include a license and notices with redistributed source.
- Enable branch protection, secret scanning and private vulnerability reporting where available. Confirm the maintainer receives issue and security notifications. Verify the workflow on a clean pull request.
- Run npm ci --ignore-scripts, npm audit, npm run build:registry, npm run check and npm test. Rebuild twice and compare output. Verify a registry install in a disposable consuming project.

## Before deploying the site

- Set the release variables below and publish only the resulting dist/ directory. scripts/public_site.py defines the file manifest.
- Configure a production Clerk instance and production OAuth credentials. Verify callback URLs, email identity linking, consent, session expiry, reverification and recovery with test accounts. The preview uses a development instance. Do not deploy secret keys to the browser.
- Test login with each provider, save on one device, confirm on another, remove and sign out. Exercise profile upload and account deletion with a disposable account. Verify the deletion policy and provider retention terms before publishing the privacy notice.
- Configure hosting headers, HTTPS redirects and a tested Content Security Policy for the app, Clerk and demo frames. Check the app policy separately from the demo sandbox. Retain the sandbox and review every submission. Do not deploy the Python preview server.
- Verify keyboard navigation, screen-reader names, zoom, reduced motion, Safari and Android. Test auth failure and slow loading. Verify a useful missing-page response. Review any logging for account, query and callback data.
- Tag a release only after review. Retain the previous static artifact for rollback. Document breaking changes in CHANGELOG.md.

## Comparison and references

[shadcn/ui](https://github.com/shadcn-ui/ui) provides a registry and public contribution path. Inlay distributes standalone HTML and typed React components. The missing public repository and stable production registry origin are the main distribution gaps.

[GitHub community files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file) inform the contribution, support and reporting paths. Follow the [Clerk deployment guide](https://clerk.com/docs/guides/development/deployment/production) and [OWASP HTTP headers guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) when configuring hosting.

## Discovery and integrity gates

- Run the metadata checks in npm test. Confirm the host serves the 26 intended canonical URLs and true 404 responses. Review the sitemap after every catalog change. Keep previews, source downloads, auth and account routes out of search. Robots rules do not provide access control.
- Confirm that /r/registry.json and /r/halftone-react.json resolve beside each other on the public origin. Exercise the deployed command in a disposable project. A directory namespace is separate from a working direct URL.
- Review [asset provenance](CREDITS.md) and the [optional counts deployment](ADOPTION.md). Leave INLAY_COUNTS unset on static-only deployments.

## Production deployment

GitHub Actions checks every push and pull request. Only pushes to the main branch of pranavgawaii/Inlay publish to Cloudflare Pages after verification. The deployment job downloads the checked build without checking out repository code. Configure INLAY_CLERK_PUBLIC and INLAY_CF_ACCOUNT as repository variables and INLAY_PAGES_TOKEN as an Actions secret with Pages Edit permission. To retry a failed upload, rerun the workflow from GitHub Actions.
