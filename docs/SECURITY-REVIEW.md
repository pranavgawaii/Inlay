# Inlay security and product review

The local preview is ready for design review. Public deployment requires a production identity configuration, a reviewed deployment artifact and testing on the target host. This is a defensive source and configuration review. It does not certify the hosted service or external providers.

| Priority | Observation | Action |
| --- | --- | --- |
| Launch blocker | assets/js/session.js uses a Clerk development publishable key. Forks would share that instance. | Provision a separate production application and test both providers. Keep server credentials outside the client. |
| High before accepting third-party demos | Preview frames now use a scripts-only sandbox. Hosted demos also receive a sandbox policy. Downloaded code runs under the consuming project’s permissions. | Keep manual review for code and assets. Verify headers on the target host. Do not allow unattended uploads. |
| Medium | The default Python file server exposed the workspace tree. | Replaced it with an allowlisted loopback preview. Disabled listings, excluded local configuration and limited referrers, framing and device permissions. Use a proper static host for production. |
| Medium | The app uses Clerk frontend metadata for saves and display names. UI login prompts do not restrict static files. | Keep public content public. Never make access decisions from editable account metadata. Verify sessions and ownership on the server if private features are introduced. |
| Medium | The browser loads Clerk from its provider domain and executes vendored Prism. npm audit only covers the npm dependency graph. | Review external scripts separately. Verify the production policy with the live Clerk domain. |
| Maintenance | Download formatting was disconnected from registry builds. | The build now regenerates source and checks component identifiers before writing files. Review generated output and dependencies on each pull request. |

The preview restricts scripts to the application and Clerk-related hosts. It allows inline styles. The generated _headers file requires a compatible hosting platform. Test its rules on real responses before opening access. The test suite checks local routes, metadata fixtures, component behavior and sign-in prompts. It does not perform live account deletion, validate production OAuth, test host TLS or replace a full accessibility audit. See [release checks](RELEASE.md).

## December 26 follow-up

Local checks covered the session helpers, provider chooser, callback, profile actions, saved metadata, public file manifest, preview messaging, optional aggregate counter and release headers. Removed an unused GitHub API connection permission and restricted app form submissions to the site origin. The callback now includes Fonts and tolerates unavailable session storage. Return paths are constrained to the same origin. Client preferences remain untrusted. See [Clerk metadata](https://clerk.com/docs/guides/users/extending) and the [production checklist](https://clerk.com/docs/guides/development/deployment/production).

Before launch verify the live redirect list, provider credentials, account recovery, deletion and sign-out in separate browser sessions. Confirm the actual host serves the expected headers on nested routes, including sandboxed previews. Configure abuse limits and retention before enabling any counter. Check Git history and asset provenance before making the repository public. A dependency audit covers installed dependencies only. No live provider, infrastructure or external account was audited.
