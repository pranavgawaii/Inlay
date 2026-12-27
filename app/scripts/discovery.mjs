import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export async function discover(items, origin) {
  const pages = [
    [
      "",
      "Inlay · Interactive React components with TypeScript",
      "Try live React interactions, copy typed source or a coding prompt, and install individual components with the shadcn CLI.",
    ],
    [
      "components/",
      "Interactive React component library · Inlay",
      "Browse animated buttons, backgrounds, loading indicators and more. Preview each interaction and take the TypeScript source into your project.",
    ],
    [
      "docs/",
      "Install Inlay React components with shadcn or source code",
      "Add a single component to your project, adjust imports and props, or give a coding agent an Inlay prompt.",
    ],
    [
      "community/",
      "Contribute a React component · Inlay",
      "Propose an interaction, report a bug or improve Inlay documentation and accessibility.",
    ],
    [
      "fonts/",
      "Preview and download web fonts · Inlay",
      "Compare font families and weights with your own text. Download available web fonts with CSS and license files.",
    ],
    [
      "privacy/",
      "Privacy policy · Inlay",
      "How Inlay handles sign-in, saved components, local preferences and clipboard actions.",
    ],
    ...items.map((item) => [
      "components/" + item.id + "/",
      item.name +
        " · React " +
        (item.id === "halftone"
          ? "button with a dotted hover effect"
          : item.intent.startsWith("AI ")
            ? item.intent
            : item.intent.replace(/^./, (c) => c.toLowerCase())) +
        " · Inlay",
      item.detail +
        " Preview it in React, copy TypeScript or install with shadcn.",
      item,
    ]),
  ];
  for (const [path, title, description, item] of pages) {
    const file = "site/" + path + "index.html";
    const url = new URL("/" + path, origin).href;
    const asset =
      "assets/social/" + (item?.id || path.slice(0, -1) || "inlay") + ".webp";
    const revision = createHash("sha256")
      .update(await readFile(asset))
      .digest("hex")
      .slice(0, 10);
    const image = new URL("/" + asset + "?v=" + revision, origin).href;
    const alt = item ? item.name + " by Inlay · " + item.intent : title;
    const meta = { title, description, image, "image:alt": alt };
    const tags = (name, values) =>
      Object.entries(values)
        .map(
          ([key, value]) =>
            `<meta ${name === "og" ? "property" : "name"}="${name}:${key}" content="${escape(value)}">`,
        )
        .join("");
    const trail = item ? ["Inlay", "Components", item.name] : [];
    const structured = item
      ? '<script type="application/ld+json">' +
        JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((name, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: [origin + "/", origin + "/components/", url][i],
          })),
        }).replaceAll("<", "\\u003c") +
        "</script>"
      : "";
    const head =
      `<title>${escape(title)}</title><link rel="canonical" href="${url}"><meta name="description" content="${escape(description)}">` +
      tags("og", {
        ...meta,
        "image:type": "image/webp",
        "image:width": "1200",
        "image:height": "630",
        type: "website",
        url,
        site_name: "Inlay",
      }) +
      tags("twitter", { ...meta, card: "summary_large_image" }) +
      structured;
    let html = (await readFile(file, "utf8")).replace(
      /<head>[^]*?<\/head>/,
      (part) =>
        part
          .replace(
            /<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[^]*?<\/script>/g,
            "",
          )
          .replace(/<title>[^]*?<\/title>/, () => head),
    );
    if (path === "components/") {
      const cards = items
        .map(
          (c) =>
            `<article data-id="${c.id}"><div class="preview"></div><div class="caption"><a class="title" href="/components/${c.id}/">${escape(c.name)}</a></div><p class="card-detail">${escape(c.detail)}</p></article>`,
        )
        .join("");
      html = html
        .replace(
          /<section id="groups"[^]*?(?=<section class="empty")/,
          () =>
            `<section id="groups" aria-label="Components"><section><h2>Explore the collection</h2><div class="grid">${cards}</div></section></section>\n    `,
        )
        .replace(
          /<p id="results"[^]*?<\/p>/,
          `<p id="results" role="status">${items.length} components</p>`,
        );
    }
    await writeFile(file, html);
  }
}
