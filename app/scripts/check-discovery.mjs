import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { DatabaseSync } from "node:sqlite";
import { counter } from "./counts.mjs";
const read = (path) => readFile(path.endsWith("index.html") ? "site/" + path : path, "utf8");
const items = JSON.parse(await read("catalog.json"));
const gallery = new JSDOM(await read("components/index.html")).window.document;
const titles = new Set(),
  images = new Set();
for (const { id } of items) {
  const route = "/components/" + id + "/";
  assert(gallery.querySelector('#groups a[href="' + route + '"]'));
  const dom = new JSDOM(await read("components/" + id + "/index.html"));
  const doc = dom.window.document;
  const canonical = doc.querySelector("link[rel=canonical]").href;
  assert.equal(new URL(canonical).pathname, route);
  assert.equal(doc.querySelectorAll("h1").length, 1);
  assert.equal(doc.querySelectorAll("meta[name=description]").length, 1);
  assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical);
  assert.equal(
    JSON.parse(
      doc.querySelector('script[type="application/ld+json"]').textContent,
    ).itemListElement.at(-1).item,
    canonical,
  );
  const image = doc.querySelector('meta[property="og:image"]').content;
  assert.equal(doc.querySelector('meta[name="twitter:image"]').content, image);
  images.add(image);
  titles.add(doc.title);
  for (const file of [
    "react/" + id + ".tsx",
    "r/" + id + ".json",
    "r/" + id + "-react.json",
  ])
    assert.doesNotMatch(
      await read(file),
      /inlay-interacted|api\/count|metrics\.js/,
    );
  dom.window.close();
}
assert.equal(images.size, items.length);
assert.equal(titles.size, items.length);
// Every shareable route must declare its own card in the initial HTML.
const routes = [
  "",
  "components/",
  "fonts/",
  "docs/",
  "community/",
  "privacy/",
  ...items.map(({ id }) => "components/" + id + "/"),
];
const uniqueCards = new Set();
for (const route of routes) {
  const dom = new JSDOM(await read(route + "index.html"));
  const doc = dom.window.document;
  const tag = (key) => {
    const tags = doc.querySelectorAll(
      "meta[" +
        (key.startsWith("og:") ? "property" : "name") +
        '="' +
        key +
        '"]',
    );
    assert.equal(tags.length, 1, route + key);
    assert(tags[0].content.trim());
    return tags[0].content;
  };
  assert.equal(tag("twitter:card"), "summary_large_image");
  for (const field of ["title", "description", "image", "image:alt"])
    assert.equal(tag("twitter:" + field), tag("og:" + field));
  const image = new URL(tag("og:image"));
  assert.equal(image.protocol, "https:");
  assert.equal(image.origin, new URL(tag("og:url")).origin);
  assert.equal(tag("og:image:type"), "image/webp");
  assert.match(image.pathname, /^\/assets\/social\/[a-z0-9-]+\.webp$/);
  const bytes = await readFile("." + image.pathname);
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  for (const [key, offset, size] of [
    ["width", 26, 1200],
    ["height", 28, 630],
  ]) {
    assert.equal(bytes.readUInt16LE(offset) & 0x3fff, size);
    assert.equal(tag("og:image:" + key), String(size));
  }
  uniqueCards.add(image.pathname);
  dom.window.close();
}
assert.equal(uniqueCards.size, routes.length);
const db = new DatabaseSync(":memory:");
const origin = "https://inlay.example.org";
const server = counter(db, origin);
await new Promise((done) => server.listen(0, "127.0.0.1", done));
try {
  const post = (payload, headers = {}) =>
    fetch("http://127.0.0.1:" + server.address().port + "/api/count", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { origin, "content-type": "application/json", ...headers },
    });
  const payload = {
    event: "code_copied",
    component: "halftone",
    channel: "unknown",
    returning: false,
  };
  for (let i = 0; i < 2; i++) assert.equal((await post(payload)).status, 204);
  for (const bad of [
    { component: "not-listed" },
    { event: "installed" },
    { prompt: "text" },
  ])
    assert.equal((await post({ ...payload, ...bad })).status, 400);
  for (const headers of [
    { origin: "https://example.org" },
    { dnt: "1" },
    { "sec-gpc": "1" },
  ])
    assert.equal((await post(payload, headers)).status, 403);
  assert.equal(db.prepare("select sum(n) as n from counts").get().n, 2);
} finally {
  server.close();
  db.close();
}
const code = (await read("assets/js/metrics.js")).replace(
  /^import .*;/m,
  "const components=" + JSON.stringify(items) + ";",
);
for (const enabled of [false, true]) {
  const { window: w } = new JSDOM(
    await read("components/halftone/index.html"),
    {
      url: origin + "/components/halftone/?q=private",
      runScripts: "outside-only",
    },
  );
  const results = [];
  w.fetch = async (path, init) => {
    assert.equal(path, "/api/count");
    results.push(JSON.parse(init.body));
  };
  if (enabled) w.localStorage.setItem("inlay:anonymous-counts", "yes");
  w.eval(code);
  const d = w.document;
  for (const selector of ["#copy-source", "#copy-agent", "#copy-command"])
    d.querySelector(selector).dispatchEvent(
      new w.CustomEvent("inlay-copied", { bubbles: true }),
    );
  d.dispatchEvent(new w.Event("inlay-saved"));
  d.querySelector("#share-component").click();
  for (const source of [
    w,
    d.querySelector("iframe").contentWindow,
    d.querySelector("iframe").contentWindow,
  ])
    w.dispatchEvent(
      new w.MessageEvent("message", {
        origin: "null",
        source,
        data: { type: "inlay-interacted" },
      }),
    );
  assert.deepEqual(
    results.map((r) => r.event),
    enabled
      ? [
          "component_viewed",
          "code_copied",
          "prompt_copied",
          "install_command_copied",
          "component_saved",
          "share_clicked",
          "component_interacted",
        ]
      : [],
  );
  assert(!JSON.stringify(results).includes("private"));
  w.close();
}
console.log(
  "Verified gallery links, metadata, cards, privacy controls and aggregate counter.",
);
