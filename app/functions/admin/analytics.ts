import { traffic, type AnalyticsEnv } from "../../admin/traffic.ts";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { dashboard } from "../../admin/page.ts";
import catalog from "../../catalog.json" with { type: "json" };

const issuer = "https://clerk.inlay.lol";
const keys = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"));
const origin = "https://inlay.lol";
interface Context {
  request: Request;
  env: AnalyticsEnv & {
    INLAY_OWNER_ID?: string;
    INLAY_DB: {
      prepare(sql: string): { all(): Promise<{ results: unknown[] }> };
    };
  };
}
export async function onRequest({ request, env }: Context) {
  const url = new URL(request.url);
  const nonce = crypto.randomUUID();
  const reply = (
    status: number,
    body: string | null = null,
    type = "application/json",
  ) =>
    new Response(body, {
      status,
      headers: {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy":
          "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self' 'nonce-" +
          nonce +
          "' https://clerk.inlay.lol; connect-src 'self' https://clerk.inlay.lol; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-src https://clerk.inlay.lol",
      },
    });
  if (url.origin !== origin || request.method !== "GET") return reply(404);
  if (!url.searchParams.has("report"))
    return reply(200, dashboard(nonce), "text/html");
  if (!env.INLAY_OWNER_ID) return reply(503);
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return reply(401);
  try {
    const { payload: p } = await jwtVerify(token, keys, {
      issuer,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "iat", "sub", "sid", "azp"],
      maxTokenAge: 120,
    });
    if (
      p.azp !== origin ||
      p.sub !== env.INLAY_OWNER_ID ||
      !p.sid ||
      p.act ||
      (p.sts !== undefined && p.sts !== "active")
    )
      return reply(403);
  } catch {
    return reply(401);
  }
  try {
    const now = new Date();
    const { results } = await env.INLAY_DB.prepare(
      "SELECT day,path,event,sum(n) AS n FROM totals WHERE day BETWEEN date('now','-29 days') AND date('now') GROUP BY day,path,event",
    ).all();
    return reply(
      200,
      JSON.stringify({
        traffic: await traffic(env, now),
        today: now.toISOString().slice(0, 10),
        catalog: catalog.map(({ id, name }) => ({
          id,
          name,
          img: "/assets/social/" + id + ".webp",
        })),
        results,
      }),
    );
  } catch {
    return reply(503);
  }
}
