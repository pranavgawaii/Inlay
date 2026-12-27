import { readFile } from "node:fs/promises";

const font = await readFile(
  new URL("../assets/fonts/syne.woff2", import.meta.url),
);
export const demoFont = `@font-face { font-family: Syne; font-weight: 400 800; font-display: block; src: url("data:font/woff2;base64,${font.toString("base64")}") format("woff2"); }`;
export const demoFontLicense = await readFile(
  new URL("../licenses/Syne-OFL.txt", import.meta.url),
  "utf8",
);
