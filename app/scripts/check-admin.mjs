import assert from "node:assert/strict";
import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { onRequest } from "../functions/admin/analytics.ts";
const { privateKey, publicKey } = await generateKeyPair("RS256");
const key = await exportJWK(publicKey);
globalThis.fetch = async (url) => {
  assert.equal(String(url), "https://clerk.inlay.lol/.well-known/jwks.json");
  return Response.json({ keys: [key] });
};
let reads = 0;
const env = {
  INLAY_OWNER_ID: "fixture",
  INLAY_DB: {
    prepare() {
      reads++;
      return { all: async () => ({ results: [] }) };
    },
  },
};
const origin = "https://inlay.lol";
async function check(token, status) {
  const request = new Request(origin + "/admin/analytics?report=1", {
    headers: token ? { Authorization: "Bearer " + token } : {},
  });
  const r = await onRequest({ request, env });
  assert.equal(r.status, status);
  assert.match(r.headers.get("cache-control"), /no-store/);
}
const sign = (extra) =>
  new SignJWT({ sub: "fixture", sid: "test", azp: origin, ...extra })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer("https://clerk.inlay.lol")
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(privateKey);
await check("", 401);
await check("invalid", 401);
for (const claims of [
  { sub: "other" },
  { azp: "https://example.org" },
  { sts: "pending" },
  { sts: "ended" },
  { act: { sub: "other" } },
])
  await check(await sign(claims), 403);
assert.equal(reads, 0);
await check(await sign({}), 200);
assert.equal(reads, 1);

const { traffic } = await import("../admin/traffic.ts");
const tokenEnv = { INLAY_ANALYTICS_READ: "fixture" };
const date = new Date("2026-12-28T10:00:00Z");
let query;
globalThis.fetch = async (url, options) => {
  assert.equal(url, "https://api.cloudflare.com/client/v4/graphql");
  assert.equal(options.headers.Authorization, "Bearer fixture");
  query = JSON.parse(options.body).query;
  const groups = [
    {
      dimensions: { date: "2026-12-27", requestPath: "/docs/" },
      count: 7,
      sum: { visits: 3 },
    },
  ];
  return Response.json({
    data: {
      viewer: { accounts: [{ rumPageloadEventsAdaptiveGroups: groups }] },
    },
  });
};
const report = await traffic(tokenEnv, date);
assert.match(query, /requestHost:"inlay.lol"/);
assert.match(query, /date_geq:"2026-11-29"/);
assert.deepEqual(report.rows, [
  { day: "2026-12-27", path: "/docs/", views: 7, visits: 3 },
]);
globalThis.fetch = async () =>
  Response.json({ errors: [{ message: "unavailable" }] });
assert.equal(await traffic(tokenEnv, date), null);
// Never display stale counts when configuration or the upstream service fails.
assert.equal(
  await traffic(
    { INLAY_TRAFFIC_SNAPSHOT: JSON.stringify({ rows: report.rows }) },
    date,
  ),
  null,
);
assert.equal(
  await traffic({ ...tokenEnv, INLAY_TRAFFIC_SNAPSHOT: '{"rows":[]}' }, date),
  null,
);
globalThis.fetch = async () =>
  Response.json({
    data: { viewer: { accounts: [{ rumPageloadEventsAdaptiveGroups: [] }] } },
  });
assert.deepEqual(await traffic(tokenEnv, date), { rows: [] });
globalThis.fetch = async () => {
  throw new Error("Network unavailable");
};
assert.equal(await traffic(tokenEnv, date), null);
