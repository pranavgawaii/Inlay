import { posterProps } from "./folder-preview.mjs";
import { build } from "esbuild";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { format } from "prettier";
import { demoFont, demoFontLicense } from "./demo-font.mjs";

const titles = new Map(JSON.parse(await readFile("catalog.json","utf8")).map(({id,name})=>[id,name]));
const require = createRequire(import.meta.url);
const temp = await mkdtemp(".owl-build-");
const input = 'import { OwlMeadow, connectOwl404 } from "./react/owl-404";\n';
try {
  const renderer = resolve(temp, "render.mjs");
  await build({
    stdin: {
      contents:
        input +
        'import { SignIn } from "./react/sign-in";\n' +
        'export const login = renderToStaticMarkup(<SignIn />);\n' +
        'import { renderToStaticMarkup } from "react-dom/server";\n' +
        'import { HomeLink } from "./react/back-to-home";\n' +
        'import { Halftone } from "./react/halftone";\n' +
        'import { ParticleWordmark } from "./react/particle-wordmark";\n' +
        'import { ParticleFooter } from "./react/particle-footer";\n' +
        'import { HighlandFooter } from "./react/highland-footer";\n' +
        "export const particles = renderToStaticMarkup(<ParticleFooter />);\n" +
        'import { Snowdrift } from "./react/snowdrift";\n' +
        "export const snow = renderToStaticMarkup(<Snowdrift />);\n" +
        'import { ToolStack } from "./react/tool-stack";\n' +
        "export const demoToolStack = renderToStaticMarkup(<ToolStack />);\n" +
        'import { StackMarquee } from "./react/stack-marquee";\n' +
        "export const demoStackMarquee = renderToStaticMarkup(<StackMarquee />);\n" +
        'import { ThoughtWave } from "./react/thought-wave";\n' +
        "export const thought = renderToStaticMarkup(<ThoughtWave />);\n" +
        'import { WebLens } from "./react/web-lens";\n' +
        "export const suit = renderToStaticMarkup(<WebLens />);\n" +
        'import { Pool } from "./react/pool";\n' +
        "export const pool = renderToStaticMarkup(<Pool />);\n" +
        'import { PoppyVale } from "./react/poppy-vale";\n' +
        "export const vale = renderToStaticMarkup(<PoppyVale />);\n" +
        'import { PaperQuote } from "./react/paper-quote";\n' +
        "export const demoPaperQuote = renderToStaticMarkup(<PaperQuote />);\n" +
        'import { Potterhead } from "./react/potterhead";\n' +
        "export const greeting = renderToStaticMarkup(<Potterhead />);\n" +
        "export const highlands = renderToStaticMarkup(<HighlandFooter />);\n" +
        "export const wordmark = renderToStaticMarkup(<ParticleWordmark />);\n" +
        'import { Folder } from "./react/folder";\n' +
        'import { ContributionHeatmap } from "./react/contribution-heatmap";\n' +
        "export const documents = renderToStaticMarkup(<Folder " + posterProps + " />);\n" +
        "export const activity = renderToStaticMarkup(<ContributionHeatmap />);\n" +
        'export const meadow = renderToStaticMarkup(<OwlMeadow />);\n' +
        "export const fallback = renderToStaticMarkup(<OwlMeadow><HomeLink /></OwlMeadow>);\n" +
        "export const halftone = renderToStaticMarkup(<Halftone />);",
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    jsx: "automatic",
    platform: "node",
    format: "esm",
    packages: "external",
    bundle: true,
    outfile: renderer,
  });
  const { login, thought, suit, pool, vale, meadow, fallback, halftone, documents, activity, wordmark, particles, highlands, demoToolStack, demoStackMarquee, demoPaperQuote, greeting, snow } =
    await import(pathToFileURL(renderer).href);
  async function buildController(contents) {
    const { outputFiles } = await build({
      absWorkingDir: process.cwd(),
      stdin: {
        contents,
        resolveDir: process.cwd(),
      },
      jsx: "automatic",
      bundle: true,
      write: false,
      plugins: [
        {
          name: "standalone-controller",
          setup(build) {
            build.onResolve(
              { filter: /^react(?:\/jsx-runtime)?$/ },
              ({ path }) => ({
                path: require.resolve(path),
                sideEffects: false,
              }),
            );
          },
        },
      ],
      define: { "process.env.NODE_ENV": '"production"' },
    });
    return outputFiles[0].text;
  }
  const script = await buildController(
    input + 'connectOwl404(document.querySelector("[data-inlay=owl-404]"));',
  );
  const halftoneScript = await buildController(
    'import { connectHalftone } from "./react/halftone";\nconnectHalftone(document.querySelector(".halftone-button"));',
  );
  const sceneStyles =
    'body { margin: 0; background: #102b23; } body > [data-inlay="owl-404"] { min-height: 100svh; }';
  const license = await readFile("../LICENSE", "utf8");
  const buildPage = ({
    title,
    markup,
    extraHead = "",
    scriptTag = "",
    styles = sceneStyles,
    bundledFont = false,
  }) =>
    format(
      `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${extraHead}
<style>${styles}${bundledFont ? demoFont : ""}</style>
</head>
<body>${markup}${scriptTag}</body>
</html>
<!--
${license}
${bundledFont ? demoFontLicense : ""}-->
`,
      { parser: "html", printWidth: 88, htmlWhitespaceSensitivity: "css" },
    );
  await mkdir("demos/owl-404", { recursive: true });
  await writeFile(
    "demos/owl-404/index.html",
    await buildPage({
      title: titles.get("owl-404"),
      markup: meadow,
      bundledFont: true,
      scriptTag: `<script>${script}</script>`,
    }),
  );
  await mkdir("demos/halftone", { recursive: true });
  await writeFile(
    "demos/halftone/index.html",
    await buildPage({
      title: titles.get("halftone"),
      markup: halftone,
      styles:
        "body { margin: 0; } body > [data-inlay=halftone] { min-height: 100svh; }",
      scriptTag: `<script>${halftoneScript}</script>`,
    }),
  );
  await mkdir("demos/thought-wave", { recursive: true });
  await writeFile("demos/thought-wave/index.html", await buildPage({
    title: titles.get("thought-wave"),
    markup: thought,
    bundledFont: true,
    styles: "body{margin:0;min-height:100svh;display:grid;place-items:center;background:#101013;color:#f5f4fa;font-size:clamp(18px,3.4vw,30px)}",
  }));
  await mkdir("demos/sign-in", { recursive: true });
  await writeFile("demos/sign-in/index.html", await buildPage({
    title: titles.get("sign-in"),
    markup: login,
    bundledFont: true,
    styles: "body{margin:0;display:grid;place-items:center;min-height:100svh;color-scheme:light dark}",
  }));
  for (const demo of [
    {id:"web-lens",handler:"connectLens",selector:"[data-inlay=web-lens] button",markup:suit},
    {id:"pool",handler:"connectPool",selector:"[data-inlay=pool]",markup:pool},
    {id:"poppy-vale",handler:"connectVale",selector:"[data-inlay=poppy-vale]",markup:vale},
    {
      id: "tool-stack",
      handler: "connectToolStack",
      selector: "[data-inlay=tool-stack]",
      markup: demoToolStack,
    },
    {
      id: "stack-marquee",
      handler: "connectMarquee",
      selector: "[data-inlay=stack-marquee]",
      markup: demoStackMarquee,
    },
    {
      id: "paper-quote",
      handler: "connectPaperQuote",
      selector: "[data-inlay=paper-quote]",
      markup: demoPaperQuote,
    },
    {
      id: "snowdrift",
      handler: "connectSnowdrift",
      selector: "[data-inlay=snowdrift]",
      markup: snow,
    },
    {
      id: "potterhead",
      handler: "connectPotterhead",
      selector: "[data-inlay=potterhead] button",
      markup: greeting,
    },
    {
      id: "particle-footer",
      markup: particles,
      handler: "connectParticleFooter",
      selector: "[data-inlay=particle-footer]",
    },
    {
      id: "highland-footer",
      markup: highlands,
      handler: "connectHighlandFooter",
      selector: "[data-inlay=highland-footer]",
    },


    {
      id: "folder",
      markup: documents,
      handler: "connectFolder",
      selector: ".document-folder",
    },
    {
      id: "contribution-heatmap",
      markup: activity,
      handler: "connectHeatmap",
      selector: "[data-inlay=contribution-heatmap]",
    },
  ]) {
    const script = await buildController(
      demo.id === "contribution-heatmap"
        ? 'import { snapshot } from "./scripts/atlas-preview.js"; import {connectHeatmap} from "./react/contribution-heatmap"; connectHeatmap(document.querySelector("[data-inlay=contribution-heatmap]"), undefined, undefined, snapshot);'
        : `import { ${demo.handler} } from "./react/${demo.id}";\n${demo.handler}(document.querySelector(${JSON.stringify(demo.selector)}));`,
    );
    await mkdir(`demos/${demo.id}`, { recursive: true });
    await writeFile(
      `demos/${demo.id}/index.html`,
      await buildPage({
        title: titles.get(demo.id),
        bundledFont: demo.id.endsWith("-footer") || ["folder","potterhead","snowdrift","paper-quote","stack-marquee","tool-stack","contribution-heatmap"].includes(demo.id),
        markup: demo.markup,
        styles:
          "body { margin: 0; } body > [data-inlay] { min-height: 100svh; }",
        scriptTag: `<script>${script}</script>`,
      }),
    );
  }
  await mkdir("demos/particle-wordmark", { recursive: true });
  const wordmarkImport =
    'import { connectWordmark } from "./react/particle-wordmark";\n';
  const wordmarkScript = await buildController(
    wordmarkImport +
      'connectWordmark(document.querySelector("[data-inlay=particle-wordmark]"));',
  );
  await writeFile(
    "demos/particle-wordmark/index.html",
    await buildPage({
      title: titles.get("particle-wordmark"),
      markup: wordmark,
      bundledFont: true,
      styles:
        "body { margin: 0; } body > [data-inlay=particle-wordmark] { min-height: 100svh; }",
      scriptTag: `<script>${wordmarkScript}</script>`,
    }),
  );
  const footerWordmark = await buildController(
    wordmarkImport +
      `
const footer = document.querySelector(".inlay-footer");
const header = footer?.querySelector(".wrap");
if (footer && header) {
  connectWordmark(footer, { header });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function settle() {
    frame = 0;
    const progress = Math.min(1, Math.max(0,
      (innerHeight - footer.getBoundingClientRect().top) / (innerHeight * 0.55)
    ));
    footer.style.setProperty("--arrival", (motion.matches ? 0 : 30 * (1 - progress) ** 3) + "px");
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(settle);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  motion.addEventListener("change", schedule);
  settle();
}
`,
  );
  await writeFile(
    "assets/js/wordmark.js",
    "// Generated by scripts/build-static-demos.mjs\n" + footerWordmark,
  );
  await writeFile("assets/js/owl-404.js", script);
  // The application policy permits same-origin fonts. Standalone demos embed theirs.
  const pixel = fallback.match(/data:font\/woff2;base64,([a-zA-Z0-9+/=]+)/);
  if (!pixel) throw new Error("Missing 404 typeface");
  await writeFile("assets/fonts/geist-pixel-square.woff2",Buffer.from(pixel[1],"base64"));
  await writeFile(
    "site/404.html",
    await buildPage({
      title: "Page not found · Inlay",
      markup: fallback.replace(pixel[0], "/assets/fonts/geist-pixel-square.woff2")
        .replace('<h1 ', '<nav class="lost-nav" aria-label="Inlay"><a href="/"><img src="/assets/mark.svg" alt="" width="27" height="27">Inlay</a><a href="/components/">Browse components</a></nav><h1 ')
        .replace('Page not found</h1>', 'Page not found</h1><p class="lost-note">Check the address or head back to Inlay.</p>'),
      styles:
        sceneStyles + `
        .lost-nav {position:absolute;inset:clamp(12px,4vw,40px) clamp(18px,5vw,72px) auto;display:flex;align-items:center;justify-content:space-between;z-index:2}
        .lost-nav a {display:flex;align-items:center;gap:7px;color:#fff8e5;text-decoration:none;font:500 clamp(13px,2vw,16px) Syne,sans-serif;min-height:44px;text-shadow:0 1px 6px #081810}
        .lost-nav a:first-child {font-size:22px;letter-spacing:-.04em}
        .lost-nav img {filter:brightness(0) invert(1)}
        .lost-nav a:hover {opacity:.83}
        body [data-inlay="owl-404"] h1 {margin:0 0 12px;font-size:clamp(22px,min(5.5vw,5svh),44px)}
        body [data-inlay="owl-404"] h1 span {display:block;position:static;transform:none;opacity:1;font-size:clamp(50px,min(18vw,12svh),125px);margin-bottom:6px;color:#ffedc1;text-shadow:0 3px 14px #0a261f}
        .lost-note {font:500 clamp(15px,2vw,18px)/1.45 Syne,sans-serif;max-width:34ch;margin:0;text-wrap:balance;text-shadow:0 1px 5px #102b23}
        body [data-inlay="owl-404"] {background:#102b23; padding-top:max(78px,11svh)}
        body [data-inlay="owl-404"]::before {content:"";position:absolute;inset:0;background:linear-gradient(#07191399,#102b2355 40%,transparent 66%);z-index:-1;pointer-events:none}
        @media(max-height:510px){body [data-inlay="owl-404"] h1{margin-block:10px}.lost-nav{top:4px}.lost-note{display:none}}
        ` +
        " @font-face { font-family: Syne; font-weight: 500; font-display: block; src: url('/assets/fonts/syne.woff2') format('woff2'); }",
      extraHead:
        '<meta name="robots" content="noindex"><link rel="preload" as="font" href="/assets/fonts/syne.woff2" crossorigin>\n<link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml">',
      scriptTag: '<script src="/assets/js/owl-404.js" defer></script>',
    }),
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
