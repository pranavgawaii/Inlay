# Measuring actual reuse

## Decision

Keep the static site fully functional without analytics. Use [Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start) for search queries, landing pages, clicks and indexing once the site is verified. [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) is a candidate for real-user performance after hosting review. It does not by itself establish what someone copied. [PostHog](https://posthog.com/docs/privacy/data-collection) is a possible future choice for multi-step cohorts. Its setup, consent and identity decisions would be disproportionate until there is a question that requires user-level history. Do not enable replay or autocapture by default.

For now Inlay includes a small optional aggregate counter. It has no SDK, vendor key, cookies, cross-site identity, user ID or session replay. No account or server was provisioned. No production data exists.

## Operator setup after approval

1. Decide if operating a server is worth it. On a static-only host leave INLAY_COUNTS unset. Use interviews and Search Console. Do not expose a SQLite file from the public directory.
2. For an approved self-hosted deployment, set INLAY_ORIGIN to the site’s exact origin and INLAY_COUNTS_DB to a private persistent file outside the checkout. Run `node scripts/counts.mjs` under a restricted user. It binds loopback port 5210. A static Pages deployment alone cannot run it.
3. Reverse proxy only POST /api/count on that origin. Preserve Origin, DNT and Sec-GPC. Disable request-body logging, restrict body size, rate-limit and define host log deletion before enabling. The handler rejects unrecognized fields, IDs, channels, events and cross-origin submissions. It cannot prevent deliberate count inflation.
4. Set INLAY_COUNTS=1 at release build time only after review. Check the opt-in under Privacy. Before consent, with DNT or GPC, and after withdrawal there should be no count requests. Verify provider disclosures, retention and consent rules for your jurisdiction. The browser retains consent and a first counted UTC day until withdrawn or cleared, plus a coarse channel in tab storage. Daily totals persist until removed. Schedule monthly deletion of rows older than 90 days and align backups. Disable by rebuilding without the flag.
5. With the same database setting, run `node scripts/counts.mjs report` weekly. The output groups today and six previous UTC dates by component and action, then channel, returning status and action. Keep dated snapshots. Never publish low-count user details.

## Event meanings

| Event | Trigger | Interpretation |
| --- | --- | --- |
| component_viewed | Detail module starts with a catalog ID | Page load, including reloads |
| component_interacted | First trusted pointer press or activation/arrow key in the visible detail sandbox | Intentional input proxy. Excludes hover, gallery and automatic animation. Does not prove success |
| code_copied | Full source clipboard write resolves | Includes both source buttons, excludes example and manual fallback |
| prompt_copied | Component prompt clipboard write resolves on detail or Docs | Excludes generic skill setup. No prompt text captured |
| install_command_copied | Component CLI clipboard write resolves on detail or Docs | Never an installation |
| component_saved | Previously absent bookmark is present after account update | Excludes unsave, logged-out prompt and failed writes |
| share_clicked | Copy link pressed on detail | Intent only, even if clipboard access fails |

The site sends only action, component, channel and a boolean for a prior counted UTC day. The first referring hostname in a tab is bucketed locally. Common search hosts, GitHub and selected community hosts have explicit buckets. Missing, stripped and internal referrals are unknown. The browser sends no page referrer or credentials with this request. Infrastructure can still see the connection. There is no instrumentation in React source or registry downloads.

## Weekly decisions

- **Acquisition.** Export Search Console page and query clicks for 28 days vs the previous 28. Separate branded searches and identify queries where the live interaction actually solves the task. Review pages with impressions and no clicks before creating content.
- **Engagement.** Divide first-interaction events by detail views, per component. Hover-only usefulness is undercounted. Avoid comparisons between ambient scenes and buttons.
- **Intent.** Report each successful copy type, saves and share clicks separately. Docs copies and repeated actions can exceed detail views. These are event totals, never unique conversion rates or a joined funnel.
- **Repeat use.** Show the share of detail views with a prior counted day. This is a browser proxy affected by device changes, consent, clearing storage and late-night sessions. It is not retention by person.
- **Adoption.** Keep a private, permission-based table with date, component, integration method, observed working result, friction, and follow-up date. Count one project once. Accept a working demo, reviewed PR, or a developer confirming it runs. Track a second distinct use separately. Do not collect source, names or URLs without consent.
- With fewer than 30 views for a component, favor observed sessions over ratios. Investigate high views and few interactions for unclear affordances. High copies with few confirmed uses call for installation interviews. Zero counts first require verifying configuration and consent.
