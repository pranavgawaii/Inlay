// Offline development task. Use NODE_PATH to point to a local playwright-core install.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const items = JSON.parse(await readFile("catalog.json"));
const url = (path) => pathToFileURL(resolve(path)).href;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const captures = new Map();
  const demo = await browser.newPage({
    viewport: { width: 540, height: 440 },
    deviceScaleFactor: 2,
  });
  await demo.route(/^https?:/, (route) => route.abort());
  await mkdir("assets/social", { recursive: true });
  for (const item of items) {
    if (process.env.CARD_CACHE) {
      captures.set(
        item.id,
        "data:image/png;base64," +
          (await readFile(
            process.env.CARD_CACHE + "/" + item.id + ".png",
            "base64",
          )),
      );
      continue;
    }
    await demo.goto(url("demos/" + item.id + "/index.html"));
    await demo.evaluate(() => document.fonts.ready);
    await demo.mouse.move(2, 2);
    await demo.waitForTimeout(250);
    if (
      [
        "halftone",
        "folder",
        "tool-stack",
        "pool",
        "web-lens",
        "poppy-vale",
      ].includes(item.id)
    )
      await demo.mouse.move(257, 213, { steps: 6 });
    await demo.waitForTimeout(item.id === "folder" ? 950 : 450);
    const shot = await demo.screenshot();
    captures.set(item.id, "data:image/png;base64," + shot.toString("base64"));
  }
  const pages = [
    ["inlay", "Inlay", "Interactive React components", ""],
    ["components", "Components", "Explore the collection", ""],
    ["docs", "Documentation", "Install your first component", ""],
    ["community", "Community", "Contribute to Inlay", ""],
    ["fonts", "Fonts", "Preview the type collection", ""],
    ["privacy", "Privacy", "How Inlay handles your data", ""],
    ...items.map((i) => [i.id, i.name, i.intent, i.type]),
  ];
  const card = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await card.route(/^https?:/, (route) => route.abort());
  const logo = await readFile("assets/mark.svg", "utf8");
  const font = await readFile("assets/fonts/syne-500.ttf", "base64");
  const pixel = await readFile(
    "assets/fonts/geist-pixel-square.woff2",
    "base64",
  );
  const serif = await readFile("assets/fonts/source-serif-4.woff2", "base64");
  const css = `
@font-face{font-family:Syne;src:url(data:font/ttf;base64,${font})}
@font-face{font-family:Pixel;src:url(data:font/woff2;base64,${pixel})}
@font-face{font-family:Serif;src:url(data:font/woff2;base64,${serif})}
*{box-sizing:border-box}body{margin:0;font:500 42px Syne;color:var(--ink);overflow:hidden;isolation:isolate;background:var(--paper)}
header{position:absolute;top:58px;left:66px;display:flex;align-items:center;gap:12px;letter-spacing:-.05em;z-index:3}
header svg{width:51px}header path{fill:var(--mark)}
main{position:absolute;left:66px;bottom:106px;z-index:2;max-width:640px}
h1{font:500 100px/.975 Syne;margin:0;letter-spacing:-.062em;white-space:pre}
p{margin:21px 0 0;font-size:32px;line-height:1.15;letter-spacing:-.032em;opacity:.77}
img{display:block;width:100%}aside{background:var(--paper);position:absolute;inset:0;overflow:hidden;z-index:0}
figure{margin:0;position:absolute;overflow:hidden;display:grid;place-items:center}
figure img{position:absolute;width:100%;top:50%;transform:translateY(-50%) scale(var(--z,1))}
.tile{border-radius:26px;box-shadow:0 28px 65px -22px #21183855,0 4px 12px #1d10201c;outline:2px solid #ffffff80;outline-offset:-2px}
.art{position:absolute;inset:0;width:100%;height:100%}
`;
  const art = (body) =>
    '<svg class="art" viewBox="0 0 1200 630">' + body + "</svg>";
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const panel = (
    key,
    x,
    y,
    w,
    h,
    angle = 0,
    zoom = 1,
    style = "",
    cls = "tile",
  ) =>
    '<figure class="' +
    cls +
    '" style="left:' +
    x +
    "px;top:" +
    y +
    "px;width:" +
    w +
    "px;height:" +
    h +
    "px;transform:rotate(" +
    angle +
    "deg);--z:" +
    zoom +
    ";" +
    style +
    '"><img src="' +
    captures.get(key) +
    '"></figure>';
  const linework = (color) =>
    art(
      repeat(
        36,
        (i) =>
          '<path fill="none" stroke="' +
          color +
          '" stroke-width="1.4" opacity=".42" d="M-80 ' +
          (120 + i * 4) +
          " C 530 " +
          (-165 + i * 18) +
          " 620 " +
          (855 - i * 14) +
          " 1300 " +
          (480 - i * 9) +
          '"/>',
      ),
    );
  const dark = "#15131e",
    lilac = "#c5b1ff",
    white = "#fcfbff";
  for (const [id, name, description] of pages) {
    let paper = "#f5f4f8",
      ink = dark,
      mark = "#8864cf",
      heading = name.replace(" ", "\n"),
      sub = description,
      scene = "",
      rules = "";
    const night = (tone = "#101016") => {
      paper = tone;
      ink = white;
      mark = lilac;
    };
    const large = () => {
      rules += "main{bottom:115px}h1{font-size:112px}";
    };
    const crop = (x, y, w, h, z = 1, style = "") =>
      panel(id, x, y, w, h, 0, z, style, "");
    const fan = (keys) =>
      keys
        .map((k, i) =>
          panel(
            k,
            650 + i * 64,
            84 + i * 60,
            508,
            348,
            -14 + i * 12,
            k === "halftone" ? 2 : 1,
          ),
        )
        .join("");
    switch (id) {
      case "inlay":
        paper = "linear-gradient(130deg,#fff 14%,#f7f5ff 61%,#d7cdff)";
        heading = "Interactive\ncomponents";
        sub = "Open-source React & TypeScript library";
        scene =
          fan(["pool", "lake-castle", "poppy-vale"]) +
          panel("thought-wave", 634, 385, 368, 112, -6, 2.25);
        rules =
          "h1{font-size:94px}main{bottom:123px}header{font-size:54px}header svg{width:64px}";
        break;
      case "components":
        night("#191629");
        heading = "Components";
        sub = "Explore the library";
        scene =
          art('<path d="M0 0H1200V630H0Z" fill="#171420"/>') +
          [
            "poppy-vale",
            "sign-in",
            "pool",
            "lake-castle",
            "halftone",
            "folder",
            "thought-wave",
            "owl-404",
            "highland-footer",
          ]
            .map((k, i) =>
              panel(
                k,
                608 + (i % 3) * 252 + Math.floor(i / 3) * 32,
                -110 + Math.floor(i / 3) * 238 - (i % 3) * 34,
                236,
                220,
                -8,
                ["sign-in", "halftone", "thought-wave"].includes(k) ? 2.3 : 1,
              ),
            )
            .join("");
        rules = "h1{font-size:91px}main{bottom:132px}";
        break;
      case "fonts":
        paper = "#ebdfc8";
        mark = ink;
        heading = "Fonts";
        sub = "Typefaces for the web";
        large();
        scene = ["Syne", "Serif", "Pixel"]
          .map(
            (family, i) =>
              '<div style="position:absolute;top:' +
              (-55 + i * 65) +
              "px;left:" +
              (570 + i * 152) +
              "px;transform:rotate(" +
              (i * 10 - 12) +
              "deg);background:" +
              ["#252128", "#bd6548", "#fff8eb"][i] +
              ";color:" +
              ["#efdebd", "#fff5dd", "#282123"][i] +
              ";font:420px/1.5 " +
              family +
              ';text-align:center;width:394px;height:760px;box-shadow:-12px 0 28px #2d141222">a</div>',
          )
          .join("");
        break;
      case "docs":
        night("#101727");
        heading = "Docs";
        sub = "Install your first component";
        large();
        scene =
          art(
            repeat(
              18,
              (i) =>
                '<path d="M' +
                (558 + i * 13) +
                " " +
                (200 - i * 6) +
                'l350 -66 130 355 -350 66Z" fill="#17213b" stroke="#99bafa" stroke-width="2"/>',
            ),
          ) +
          '<div style="position:absolute;left:873px;top:210px;transform:rotate(-11deg);font:114px Pixel;color:#c3dbff">&lt;/&gt;</div>';
        mark = "#bedaff";
        break;
      case "privacy":
        paper = "#e4eeed";
        ink = "#163332";
        mark = ink;
        sub = "How Inlay handles your data";
        large();
        scene = art(
          repeat(
            14,
            (i) =>
              '<rect x="' +
              (603 + i * 15) +
              '" y="' +
              (217 + i * 12) +
              '" width="' +
              (488 - i * 30) +
              '" height="' +
              (340 - i * 24) +
              '" rx="' +
              (66 - i * 4) +
              '" fill="none" stroke="#26675e" stroke-width="4"/>',
          ) +
            '<path d="M706 216V184a141 141 0 0 1 282 0V216" stroke="#26675e" stroke-width="17" fill="none"/>',
        );
        break;
      case "community":
        paper = "#ede8ff";
        mark = ink;
        sub = "Contribute to Inlay";
        scene =
          art(
            repeat(
              24,
              (i) =>
                '<ellipse cx="881" cy="310" rx="94" ry="265" transform="rotate(' +
                i * 15 +
                ' 881 310)" stroke="#7355c4" stroke-width="2.8" fill="none"/>',
            ),
          ) +
          '<div style="position:absolute;left:827px;top:257px;width:108px">' +
          logo +
          "</div>";
        break;
      case "lake-castle":
      case "folder":
      case "pool":
      case "owl-404":
      case "poppy-vale":
      case "web-lens": {
        const [tone, x, y, w] = {
          "lake-castle": ["#0a0d14", 411, -32, 842],
          folder: ["#0b1420", 420, -74, 917],
          pool: ["#0b3853", 238, -94, 1030],
          "owl-404": ["#10291d", 395, -255, 906],
          "poppy-vale": ["#1c3125", 400, -20, 830],
          "web-lens": ["#100709", 308, -83, 1050],
        }[id];
        night(tone);
        mark = white;
        scene =
          crop(x, y, w, Math.round((w * 440) / 540)) +
          '<div class="art" style="background:linear-gradient(90deg,' +
          tone +
          " 0%," +
          tone +
          " " +
          x / 12 +
          '%,transparent 65%)"></div>';
        if (id === "web-lens")
          scene = crop(
            480,
            0,
            720,
            630,
            1.9,
            "mask-image:radial-gradient(ellipse,#000 28%,transparent 71%)",
          );
        if (id === "pool")
          scene =
            crop(0, -184, 1200, 860) +
            '<div class="art" style="background:linear-gradient(65deg,#061934fa,transparent 76%)"></div>';
        if (id === "poppy-vale")
          scene =
            crop(-80, -60, 1390, 810, 1, "transform:scaleX(-1)") +
            '<div class="art" style="background:linear-gradient(75deg,#101b12ff,transparent 78%)"></div>';
        large();
        break;
      }
      case "highland-footer":
      case "particle-footer":
        paper = id === "highland-footer" ? "#f4efe3" : "#f9f9f8";
        ink = id === "highland-footer" ? "#493821" : "#212127";
        mark = ink;
        scene = crop(
          0,
          0,
          1200,
          976,
          1,
          "top:-328px;mask-image:linear-gradient(transparent 45%,black 64%)",
        );
        heading = name;
        rules =
          "main{top:169px;bottom:auto}h1{font-size:87px}p{margin-top:12px;font-size:29px}";
        break;
      case "halftone":
        paper = "#e6e3fa";
        mark = ink;
        scene =
          art(
            repeat(74, (i) =>
              repeat(41, (j) => {
                const x = 392 + i * 12,
                  y = j * 16 - 16,
                  wave = Math.cos(x / 125 + y / 98);
                const r = Math.max(
                  0,
                  5.6 *
                    (1 - Math.abs(y - 255 - 128 * wave) / 310) *
                    Math.min(1, i / 23),
                );
                return (
                  '<circle cx="' +
                  x +
                  '" cy="' +
                  y +
                  '" r="' +
                  r +
                  '" fill="' +
                  (i > 50 ? "#a48bea" : "#beabf6") +
                  '"/>'
                );
              }),
            ),
          ) +
          panel(
            id,
            585,
            235,
            517,
            146,
            -8,
            3.09,
            "border-radius:90px;box-shadow:0 20px 40px #4538782b",
            "",
          );
        break;
      case "thought-wave":
        night("#101014");
        heading = "Thought Wave";
        sub = "AI thinking indicator";
        scene = art(
          repeat(2, (i) =>
            repeat(83, (j) => {
              const x = j * 15,
                y = 208 + Math.sin(j * 0.112 - 0.7 + i * Math.PI) * 84;
              return (
                '<circle cx="' +
                x +
                '" cy="' +
                y +
                '" r="' +
                (3 + 3.5 * (1 + Math.cos(j * 0.112 - 0.7))) +
                '" fill="' +
                (i ? lilac : "#fff") +
                '"/>'
              );
            }),
          ),
        );
        rules = "header{top:44px}main{bottom:98px}h1{font-size:104px}";
        break;
      case "voice-note":
        paper = "#f0f0ec";
        mark = ink;
        scene = art(
          repeat(124, (i) => {
            const h =
              12 + Math.abs(Math.sin(i * 0.27) * Math.cos(i * 0.121)) * 218;
            return (
              '<rect x="' +
              i * 10 +
              '" y="' +
              (231 - h / 2) +
              '" width="5" rx="3" height="' +
              h +
              '" fill="' +
              (i < 72 ? "#25232a" : "#c6c4c9") +
              '"/>'
            );
          }) +
            '<circle cx="710" cy="231" r="61" fill="#151418"/><path d="M696 206L733 231L696 256Z" fill="white"/>',
        );
        heading = name;
        rules = "main{bottom:101px}";
        break;
      case "sign-in":
        paper = "#d5c4fc";
        mark = ink;
        scene = repeat(5, (i) =>
          panel(
            id,
            651 - i * 28,
            -142 + i * 160,
            537,
            140,
            -10,
            2.82,
            "mix-blend-mode:multiply;opacity:" + [0.09, 0.32, 1, 0.32, 0.09][i],
            "",
          ),
        );
        large();
        break;
      case "paper-quote":
        paper = "#ede6d7";
        ink = "#41332c";
        mark = ink;
        scene =
          '<div style="position:absolute;left:640px;top:-170px;font:930px Serif;color:#d7c9af">“</div>' +
          panel(id, 511, 209, 653, 206, -7, 1.21, "border-radius:16px");
        large();
        break;
      case "snowdrift":
        night("#131b2d");
        mark = white;
        scene = art(
          repeat(1050, (i) => {
            const x = (i * 397.54) % 1200,
              y = (i * i * 51.76) % 630;
            return (
              '<circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="' +
              (0.7 + Math.pow((i % 29) / 29, 7) * 7) +
              '" opacity="' +
              (0.12 + (0.8 * x) / 1200) +
              '" fill="white"/>'
            );
          }) +
            repeat(
              6,
              (i) =>
                '<path transform="translate(885 312) rotate(' +
                i * 60 +
                ')" d="M0 0V-215M-70 -158L0 -91 70 -158M-48 -193L0 -149 48 -193" stroke="#deeaff" stroke-width="12" fill="none" stroke-linecap="round"/>',
            ),
        );
        break;
      case "particle-wordmark":
        night("#171717");
        scene = crop(
          542,
          0,
          610,
          630,
          1,
          "mask-image:linear-gradient(transparent,black 30% 75%,transparent)",
        );
        heading = "Inlay\nin Dots";
        break;
      case "contribution-heatmap":
        paper = "#e0efe3";
        ink = "#133629";
        mark = ink;
        scene = art(
          repeat(17, (i) =>
            repeat(
              17,
              (j) =>
                '<rect transform="rotate(-12 924 320)" x="' +
                (614 + i * 36) +
                '" y="' +
                (18 + j * 36) +
                '" width="30" height="30" rx="6" fill="' +
                ["#c9e4cf", "#a7d5b0", "#5faf82", "#328057", "#16563e"][
                  Math.floor(
                    2.49 +
                      2.45 *
                        Math.sin(i * 0.39 + j * 0.26 + Math.sin(i * j) * 1.23),
                  )
                ] +
                '"/>',
            ),
          ),
        );
        break;
      case "potterhead":
      case "social-links":
      case "stack-marquee":
      case "tool-stack":
        paper = {
          potterhead: "#f5eee1",
          "social-links": "#e6e8f5",
          "stack-marquee": "#e7e6e1",
          "tool-stack": "#eff0f3",
        }[id];
        mark = ink;
        scene = crop(
          0,
          89,
          1200,
          328,
          id === "potterhead" ? 1.19 : 0.96,
          "mix-blend-mode:multiply",
        );
        heading = name;
        rules = "main{bottom:100px}h1{font-size:91px}";
        break;
      default:
        throw Error("Provide art direction for " + id);
    }
    await card.setContent(
      "<style>" +
        css +
        "body{--ink:" +
        ink +
        ";--mark:" +
        mark +
        ";--paper:" +
        paper +
        "}" +
        rules +
        "</style><aside>" +
        scene +
        "</aside><header>" +
        logo +
        "Inlay</header><main><h1></h1><p></p></main>",
    );
    await card.evaluate(
      async ({ heading, sub }) => {
        const h = document.querySelector("h1"),
          p = document.querySelector("p");
        h.textContent = heading;
        p.textContent = sub;
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode()));
        if (
          h.getBoundingClientRect().right > 1150 ||
          p.getBoundingClientRect().bottom > 550
        )
          throw Error(heading + " exceeds safe area");
      },
      { heading, sub },
    );
    execFileSync(
      "cwebp",
      [
        "-quiet",
        "-q",
        "90",
        "-m",
        "6",
        "-sharp_yuv",
        "-o",
        "assets/social/" + id + ".webp",
        "--",
        "-",
      ],
      { input: await card.screenshot() },
    );
  }
} finally {
  await browser.close();
}
