# Measuring actual reuse

## Decision

Keep the static site fully functional without analytics. Use [Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start) for search queries, landing pages, clicks and indexing once the site is verified. [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) provides Inlay’s traffic data. It does not by itself establish what someone copied. [PostHog](https://posthog.com/docs/privacy/data-collection) is a possible future choice for multi-step cohorts. Its setup, consent and identity decisions would be disproportionate until there is a question that requires user-level history. Do not enable replay or autocapture by default.

Cloudflare Web Analytics shows visits and page views by path. The separate, opt-in counter records actions and visible seconds for public pages only. Keep these populations separate.

## Private dashboard

Open `/admin/analytics` using the production Clerk owner account. The report verifies a signed session and compares its subject with the encrypted Pages secret `INLAY_OWNER_ID` before querying either provider. Configure the D1 binding `INLAY_DB` and a dedicated [Account Analytics Read token](https://developers.cloudflare.com/analytics/graphql-api/getting-started/authentication/api-token-auth/) as the production secret `INLAY_ANALYTICS_READ`. Redeploy after rotating a secret. Never put tokens in the browser build.

The dashboard requests the latest 30 UTC days from Cloudflare for inlay.lol, excluding detected bots. It refreshes every 30 seconds while visible with the detail dialog closed. Injection, sampling, blocked beacons and reporting delays affect counts. A visit is an entry, not a unique person. Missing traffic displays as unavailable. Check the host, account and site filter in `app/admin/traffic.ts` when adapting this deployment.

## Seven-day report

Open Cloudflare D1, select the Inlay analytics database and open Console. Run

```sql
SELECT * FROM launch;
```

The view ranks public paths by total visible seconds across today and the previous six UTC days. Average seconds divides that time by counted page views. Hidden tabs pause the clock. Idle foreground time can count and abrupt closes may lose the final interval. These are estimates, not unique visitors or attention scores.

For referral and return breakdowns run

```sql
SELECT channel, returning_visit, sum(n) AS views
FROM totals WHERE event='page_view' AND day>=date('now','-6 days')
GROUP BY channel, returning_visit ORDER BY views DESC;
```

## Deployment

Bind D1 as INLAY_DB on production Pages, initialize the schema from [analytics.sql](analytics.sql) and set INLAY_COUNTS=1 for the release build. The Pages Function accepts only same-origin POSTs at /api/count on inlay.lol. There is no public reporting endpoint. Keep counts disabled for static-only deployments. Requests are anonymous and can be spoofed. Monitor write quotas and filter abuse at the edge.

The privacy page opt-in is off by default. Do Not Track and Global Privacy Control override it. No tracking is embedded in distributed components.

## Event meanings

| Event | Trigger | Interpretation |
| --- | --- | --- |
| page_view | A public page becomes visible | Page load, including reloads |
| visible_seconds | Foreground time flushed every 30 seconds or on hide | Estimated seconds |
| github_clicked | GitHub link pressed | Outbound intent |
| download_clicked | Authenticated download started | Not a completed download |
| component_interacted | First trusted pointer press or activation/arrow key in the visible detail sandbox | Intentional input proxy. Excludes hover, gallery and automatic animation. Does not prove success |
| code_copied | Full source clipboard write resolves | Includes both source buttons, excludes example and manual fallback |
| prompt_copied | Component prompt clipboard write resolves on detail or Docs | Excludes generic skill setup. No prompt text captured |
| install_command_copied | Component CLI clipboard write resolves on detail or Docs | Never an installation |
| component_saved | Previously absent bookmark is present after account update | Excludes unsave, logged-out prompt and failed writes |
| share_clicked | Copy link pressed on detail | Intent only, even if clipboard access fails |

The site sends only action, public path, event value, channel and a boolean for a prior counted UTC day. The first referring hostname in a tab is bucketed locally. Common search hosts, GitHub and selected community hosts have explicit buckets. Missing, stripped and internal referrals are unknown. The browser sends no page referrer or credentials with this request. Infrastructure can still see the connection. There is no instrumentation in React source or registry downloads.

## Weekly decisions

- **Acquisition.** Export Search Console page and query clicks for 28 days vs the previous 28. Separate branded searches and identify queries where the live interaction actually solves the task. Review pages with impressions and no clicks before creating content.
- **Engagement.** Divide first-interaction events by detail views, per component. Hover-only usefulness is undercounted. Avoid comparisons between ambient scenes and buttons.
- **Intent.** Report each successful copy type, saves and share clicks separately. Docs copies and repeated actions can exceed detail views. These are event totals, never unique conversion rates or a joined funnel.
- **Repeat use.** Show the share of detail views with a prior counted day. This is a browser proxy affected by device changes, consent, clearing storage and late-night sessions. It is not retention by person.
- **Adoption.** Keep a private, permission-based table with date, component, integration method, observed working result, friction, and follow-up date. Count one project once. Accept a working demo, reviewed PR, or a developer confirming it runs. Track a second distinct use separately. Do not collect source, names or URLs without consent.
- With fewer than 30 views for a component, favor observed sessions over ratios. Investigate high views and few interactions for unclear affordances. High copies with few confirmed uses call for installation interviews. Zero counts first require verifying configuration and consent.
