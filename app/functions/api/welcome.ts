import { Webhook } from "standardwebhooks";

interface Env {
  INLAY_DB: {
    prepare(sql: string): { bind(...values: string[]): {
      first(): Promise<{sent: number; expired: number} | null>;
      run(): Promise<unknown>;
    }; run(): Promise<unknown> };
  };
  CLERK_WEBHOOK_SIGNING_SECRET?: string;
  RESEND_API_KEY?: string;
  INLAY_WELCOME_TEMPLATE?: string;
}
interface Event {
  type: string;
  data: {
    id: string;
    first_name?: string;
    primary_email_address_id: string;
    email_addresses: { id: string; email_address: string; verification?: { status: string } }[];
  };
}

export async function onRequest({ request, env }: { request: Request; env: Env }) {
  const reply = (status: number) => new Response(null, { status });
  if (request.method !== "POST" || new URL(request.url).origin !== "https://inlay.lol")
    return reply(404);
  if (!env.CLERK_WEBHOOK_SIGNING_SECRET) return reply(503);
  let event: Event;
  try {
    const hook = new Webhook(env.CLERK_WEBHOOK_SIGNING_SECRET);
    const header = (key: string) => request.headers.get("svix-" + key) || "";
    event = hook.verify(await request.text(), {
      "webhook-id": header("id"),
      "webhook-timestamp": header("timestamp"),
      "webhook-signature": header("signature"),
    }) as Event;
  } catch {
    return reply(401);
  }
  if (event.type !== "user.created") return reply(204);
  const user = event.data;
  const email = user.email_addresses.find(a => a.id === user.primary_email_address_id);
  if (email?.verification?.status !== "verified" || !email.email_address) return reply(204);
  if (!env.RESEND_API_KEY || !env.INLAY_WELCOME_TEMPLATE) return reply(503);
  const name = user.first_name?.trim() || "";
  const given = /^[\p{L}\p{M} .’'-]{1,60}$/u.test(name) ? name : "there";
  try {
    // Keep only a digest of the Clerk ID. Never store names or addresses.
    const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(user.id));
    const key = Array.from(new Uint8Array(digest), n=>n.toString(16).padStart(2,"0")).join("");
    const db = env.INLAY_DB;
    await db.prepare("CREATE TABLE IF NOT EXISTS welcome_receipts (id TEXT PRIMARY KEY, started INTEGER NOT NULL, sent INTEGER NOT NULL DEFAULT 0)").run();
    await db.prepare("INSERT OR IGNORE INTO welcome_receipts(id, started) VALUES (?, unixepoch())").bind(key).run();
    const receipt = await db.prepare("SELECT sent, unixepoch()-started >= 82800 AS expired FROM welcome_receipts WHERE id=?").bind(key).first();
    if (!receipt) return reply(503);
    if (receipt.sent) return reply(204);
    // Concurrent retries share the Resend key. Stop uncertain retries before it expires.
    if (receipt.expired) return reply(503);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": "inlay-welcome/" + user.id,
      },
      body: JSON.stringify({
        from: "Pranav from Inlay <hello@inlay.lol>",
        to: [email.email_address],
        subject: "Welcome to Inlay",
        template: { id: env.INLAY_WELCOME_TEMPLATE, variables: { GIVEN_NAME: given } },
      }),
    });
    if (!response.ok) return reply(502);
    await db.prepare("UPDATE welcome_receipts SET sent=1 WHERE id=?").bind(key).run();
    return reply(204);
  } catch {
    return reply(502);
  }
}
