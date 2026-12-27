// Optional same-origin service, reverse proxy POST /api/count only.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const ids = new Set(
  JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url))).map(
    (item) => item.id,
  ),
);
const events = new Set([
  "component_viewed",
  "component_interacted",
  "code_copied",
  "prompt_copied",
  "install_command_copied",
  "component_saved",
  "share_clicked",
]);
export function counter(db, origin) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS counts(day TEXT, event TEXT, component TEXT, channel TEXT, returning_visit INTEGER, n INTEGER, PRIMARY KEY(day,event,component,channel,returning_visit))",
  );
  const add = db.prepare(
    "INSERT INTO counts VALUES(date('now'), ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n=n+1",
  );
  return createServer(async (req, res) => {
    const end = (status) => {
      res.writeHead(status, { "Cache-Control": "no-store" });
      res.end();
    };
    if (
      req.url != "/api/count" ||
      req.method !== "POST" ||
      req.headers.origin !== origin ||
      req.headers["content-type"] !== "application/json" ||
      req.headers.dnt === "1" ||
      req.headers["sec-gpc"] === "1"
    )
      return end(403);
    try {
      let raw = "";
      for await (const chunk of req) {
        if (raw.length + chunk.length > 256) return end(413);
        raw += chunk;
      }
      const data = JSON.parse(raw);
      const { event, component, channel, returning } = data;
      if (
        Object.keys(data).length !== 4 ||
        !events.has(event) ||
        !ids.has(component) ||
        !["search", "github", "community", "other", "unknown"].includes(
          channel,
        ) ||
        typeof returning !== "boolean"
      )
        return end(400);
      add.run(event, component, channel, Number(returning));
      end(204);
    } catch {
      end(400);
    }
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = new DatabaseSync(process.env.INLAY_COUNTS_DB || "counts.sqlite");
  const server = counter(
    db,
    new URL(process.env.INLAY_ORIGIN || "https://inlay.lol").origin,
  );
  if (process.argv[2] === "report") {
    for (const dimensions of [
      "component,event",
      "channel,returning_visit,event",
    ])
      console.table(
        db
          .prepare(
            `SELECT ${dimensions}, SUM(n) AS actions FROM counts WHERE day >= date('now','-6 days') GROUP BY ${dimensions} ORDER BY actions DESC`,
          )
          .all(),
      );
    db.close();
  } else server.listen(5210, "127.0.0.1");
}
