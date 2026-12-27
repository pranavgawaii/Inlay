import {discover} from './discovery.mjs';
import { readFile, writeFile, mkdir } from "node:fs/promises";
const read = (path) => readFile(path, "utf8");
const preload = '<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/syne.woff2" crossorigin>';
const footer = await read("templates/footer.html");
const support = (await read("templates/support.html")).replace("{{label}}", rollLabel("Buy me a coffee"));
const withSupport = footer.replace("</footer>", support + "</footer>");
const access =
  '<link rel="stylesheet" href="/assets/css/access.css?v=launch2"><script type="module" src="/assets/js/access.js?v=launch2"></script>';
const styles = '<link rel="stylesheet" href="/assets/css/footer.css">' + access;
const saved = '<a id="saved" href="/components/?saved" class="saved-collection" aria-label="Saved components" title="Saved components"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/></svg></a>';
const logos = await read("templates/agent-logos.html");
const headerTemplate = await read("templates/header.html");
function rollLabel(label) {
  const letters = Array.from(
    label,
    (char, index) =>
      `<span class="roll-glyph" style="--delay:${index * 18}ms" data-glyph="${char}">${char}</span>`,
  ).join("");
  return `<span class="roll-window" aria-hidden="true">${letters}</span>`;
}

function navigation(path) {
  const library = path === "components/index.html";
  const current = 'aria-current="page"';
  const search =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>';
  const header = headerTemplate
    .trim()
    .replace("{{fonts}}", path === "fonts/index.html" ? current : "")
    .replace("{{home}}", path === "index.html" ? current : "")
    .replace(
      "{{links}}",
      library
        ? '<button id="all" aria-pressed="true">Components</button>'
        : '<a href="/components/" ' +
            (path.startsWith("components/") ? current : "") +
            '>Components</a>',
    )
    .replace(
      "{{search}}",
      library
        ? '<button id="find" aria-label="Search components">' +
            search +
            "</button>"
        : '<a id="find" aria-label="Search components" href="/components/?search">' +
            search +
            "</a>",
    );
  const github = header.match(/<a class="github-link"[^]*?<\/a>/)[0];
  const login = header.match(
    /<button[^>]+data-sign-in[^>]*>Sign in<\/button>/,
  )[0];
  const signIn = login.replace(
    ">Sign in<",
    ` aria-label="Sign in">${rollLabel("Sign in")}<`,
  );
  const home = path === "index.html";
  let nav = header.replace(github, "").replace(login, "");
  if (home) {
    nav = nav
      .replace(/<button id="theme"[^]*?<\/button>/, "")
      .replace(/<div class="tools">([^]*?)<\/div>/, "")
      .replace("</header>", '</header><div class="corner-tools">'+github+saved+
        '<a id="find" aria-label="Search components" href="/components/?search">'+search+'</a></div>');
  }
  nav = nav.replace(/>(Components|Fonts)</g, '><span class="nav-label">$1</span><');
  nav = nav.replace(/^[ \t]+\n/gm, "");
  if (home) return nav;
  return (
    nav +
    '<div class="corner-tools">' +
    github +
    saved +
    signIn +
    "</div>"
  );
}
const origin = process.env.INLAY_ORIGIN || 'https://inlay.lol';
if (new URL(origin).origin !== origin || !origin.startsWith('https://'))
  throw Error('Use an HTTPS origin without a path for INLAY_ORIGIN');
const items = JSON.parse(await read("catalog.json"));
for (const path of [
  "index.html",
  "components/index.html",
  "docs/index.html",
  ...items.map(({ id }) => "components/" + id + "/index.html"),
]) {
  let html = await read("site/" + path);
  if (path === "docs/index.html") {
    html = html.replace(/<div class="agent-logos">[^]*?<\/div>/, '<div class="agent-logos">' + logos + '<span>and more</span></div>');
  }
  if (!html.includes(preload)) html = html.replace("<title>", preload + "<title>");
  if (!html.includes("/assets/css/footer.css"))
    html = html.replace("</head>", styles + "</head>");
  if (!html.includes("/assets/js/access.js"))
    html = html.replace("</head>", access + "</head>");
  html = html.replace(
    /<\/header><a class="github-link"[^]*?<\/a>/,
    "</header>",
  );
  html = html.replace(
    /<\/header><div class="corner-tools">[^]*?<\/div>/,
    "</header>",
  );
  html = html.replace(/<body(?![^>]*\bid="top")/, '<body id="top"');
  html = html
    .replace(/<header[^>]*>[\s\S]*?<\/header>/, "")
    .replace(/<body[^>]*>/, (body) => body + navigation(path));
  const old =
    /<footer class="(?:wrap site-end|inlay-footer)">[\s\S]*?<\/footer>\s*/;
  const pageFooter = withSupport;
  html = old.test(html)
    ? html.replace(old, pageFooter)
    : html.replace("</body>", pageFooter + "</body>");
  html=html.replace(/\/assets\/css\/library\.css[^"]*"/g,'/assets/css/library.css?v=launch2"')
    .replace(/\/assets\/js\/access\.js[^"]*"/g,'/assets/js/access.js?v=launch2"');
  html = html.replace(/access\.css\?v=[^"]+/g, 'access.css?v=launch2');
  await writeFile("site/" + path, html);
}
const header = navigation("");
for (const [slug, title] of [
  ["account", "Account settings"],
  ["privacy", "Privacy policy"],
  ["community", "Community"],
]) {
  await mkdir("site/" + slug, { recursive: true });
  const content = (await read("templates/" + slug + ".html")).replace(
    "{{LICENSE}}",
    (await read("../LICENSE")).replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
  );
  await writeFile(
    "site/" + slug + "/index.html",
    `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Inlay</title>
${preload}<script src="/assets/js/theme.js"></script><link rel="icon" href="/assets/favicon.svg?v=2">
<link rel="stylesheet" href="/assets/css/library.css?v=launch2">${styles}
</head><body id="top">${header}
<main class="wrap project-info">${content}</main>${withSupport}</body></html>
`,
  );
}

const fonts = JSON.parse(await read("scripts/fonts.json"));
await mkdir("site/fonts", {recursive: true});
await writeFile("site/fonts/index.html", `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fonts · Inlay</title>
${preload}<script src="/assets/js/theme.js"></script><link rel="icon" href="/assets/favicon.svg?v=2">
<link rel="stylesheet" href="/assets/css/library.css?v=launch2">${styles}
<link rel="stylesheet" href="/assets/css/fonts.css">
<script type="module" src="/assets/js/fonts.js"></script>
</head><body id="top">${navigation("fonts/index.html")}
<main class="wrap font-library">
<div class="font-title"><h1>Fonts</h1><span class="font-count">${fonts.length} families</span>
<div class="font-views" role="group" aria-label="Font layout">
<button data-view="grid" aria-pressed="true" aria-label="Grid view" title="Grid view"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg></button>
<button data-view="list" aria-pressed="false" aria-label="List view" title="List view"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg></button>
</div></div>
<details class="font-note">
  <summary>Font licenses</summary>
  <p>Sign in to download a font kit. All downloadable families use the SIL Open Font License 1.1. Each ZIP includes the webfont, CSS and the original copyright and license notice. Keep the notice with the font when sharing it.</p>
  <ul>${fonts.filter(face => face.file).map(({name,license})=>`<li><a href="/licenses/${license}-OFL.txt" target="_blank" rel="noopener noreferrer">${name}</a></li>`).join("")}</ul>
  <p>Civane is available separately through <a href="https://fonts.adobe.com/fonts/civane" target="_blank" rel="noopener noreferrer">Adobe Fonts</a>.</p>
</details>
<div class="specimen-tools">
<input type="text" aria-label="Preview text for all fonts" placeholder="Type to compare fonts" maxlength="100" spellcheck="false" autocomplete="off">
<label>Size <input type="range" min="18" max="96" value="56"><output>56px</output></label>
<button type="button" id="reset-fonts">Reset</button>
</div>
<div class="font-catalog" data-layout="grid">
${fonts.map(({name,kind,file,weights,sample,source,fallback,license})=>{
  const [low, high] = weights?.split(" ").map(Number) ?? [];
  const slug = file?.split(".")[0];
  return `<article class="specimen" data-family="${name}" data-sample="${sample}">
    <div class="type-stage">
    ${source?'<div class="static-specimen">Activate Civane locally to preview this typeface.</div>':""}
    <div class="type-sample" style="font-family:'${name === 'Syne' ? 'Syne Variable' : name}',${fallback || 'sans-serif'}" ${file?'':'hidden'}>${sample}</div>
    </div>
    <div class="type-meta"><h2>${name}</h2><span>${kind}</span>${file ? `<a href="/licenses/${license}-OFL.txt" target="_blank" rel="noopener noreferrer" aria-label="Read ${name} license">OFL 1.1</a>` : ""}</div>
    ${file ? `<div class="type-actions">
    ${high ? `<label>Weight <input type="range" min="${low}" max="${high}" step="10" value="400"><output>400</output></label>` : '<span>Regular · 400</span>'}
    <button type="button" aria-live="polite" data-copy data-file="${file}" data-weights="${weights}" data-fallback="${fallback}">Copy CSS</button>
    <button type="button" data-download="/assets/fonts/${slug}.zip" aria-label="Download ${name} with CSS and license"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Download</button></div>` :
    `<div class="type-actions"><span id="local-type">Static preview</span><button id="try-local" type="button">Try local font</button><a href="${source}" target="_blank" rel="noopener noreferrer">View on Adobe Fonts</a></div>`}
  </article>`;
}).join("")}
</div>
<dialog id="css-fallback"><form method="dialog"><label>Copy CSS<textarea readonly rows="12"></textarea></label><button>Close</button></form></dialog>
</main>${withSupport}</body></html>`);

await discover(items, origin);
