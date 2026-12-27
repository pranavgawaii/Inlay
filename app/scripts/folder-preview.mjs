import { readFileSync } from "node:fs";

// Demo artwork only. Keep third-party posters out of the installable component.
const films = [
  ["Money Heist", "mh"],
  ["Harry Potter", "hp"],
  ["Alice in Borderland", "ab"],
];
const covers = films.map(([, id]) => {
  const image = readFileSync(new URL(`./cinehub/${id}.webp`, import.meta.url));
  return "data:image/webp;base64," + image.toString("base64");
});
export const posterProps = 'files={' + JSON.stringify(films.map(f=>f[0])) + '} covers={' + JSON.stringify(covers) + '}';
