import catalog from "../../catalog.json" with { type: "json" };

const paths = new Set([
  "/",
  "/components/",
  "/docs/",
  "/fonts/",
  "/community/",
  "/privacy/",
  ...catalog.map(({ id }) => `/components/${id}/`),
]);
const events = new Set([
  "page_view",
  "visible_seconds",
  "component_interacted",
  "code_copied",
  "prompt_copied",
  "install_command_copied",
  "component_saved",
  "share_clicked",
  "github_clicked",
  "download_clicked",
]);
const channels = new Set(["github", "community", "search", "unknown", "other"]);

interface Context {
  request: Request;
  env: {
    INLAY_DB: {
      prepare(query: string): {
        bind(...values: (string | number)[]): { run(): Promise<unknown> };
      };
    };
  };
}

export async function onRequest({ request, env }: Context) {
  const end = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  const h = request.headers;
  if (request.method !== "POST") return end(405);
  if (
    new URL(request.url).origin !== "https://inlay.lol" ||
    h.get("origin") !== "https://inlay.lol" ||
    h.get("content-type") !== "application/json" ||
    h.get("dnt") === "1" ||
    h.get("sec-gpc") === "1"
  )
    return end(403);
  const length = Number(h.get("content-length"));
  if (!length || length > 320) return end(413);
  let values: (string | number)[];
  try {
    const body = await request.json();
    const { event, path, channel, returning, value } = body;
    if (
      Object.keys(body).length !== 5 ||
      !events.has(event) ||
      !paths.has(path) ||
      !channels.has(channel) ||
      typeof returning !== "boolean" ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > (event === "visible_seconds" ? 60 : 1)
    )
      return end(400);
    values = [path, event, channel, Number(returning), value];
  } catch {
    return end(400);
  }
  try {
    await env.INLAY_DB.prepare(
      "INSERT INTO totals VALUES(date('now'),?,?,?,?,?) ON CONFLICT(day,path,event,channel,returning_visit) DO UPDATE SET n=n+excluded.n",
    )
      .bind(...values)
      .run();
    return end(204);
  } catch {
    return end(503);
  }
}
