// Original geometric covers for the public demo. No third-party poster files.
const films = [
  ["Sundial", "#41152c", "#ff975a", "#eb475d"],
  ["Orbit", "#101932", "#fff4c6", "#628af1"],
  ["Cascade", "#0b333a", "#c6ffd6", "#38af91"],
];
const covers = films.map(([title, ink, light, mid], i) => {
  const arcs = Array.from({length: 12}, (_, j) =>
    `<ellipse cx="150" cy="250" rx="${55+j*13}" ry="${106+j*6}" transform="rotate(${i*46+j*5} 150 250)" stroke="${light}" stroke-width="1.8" fill="none"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="300" height="450" fill="${ink}"/><circle cx="150" cy="250" r="121" fill="${mid}"/>${arcs}<circle cx="150" cy="250" r="40" fill="${light}"/><text x="150" y="68" text-anchor="middle" font-family="serif" font-size="52" fill="${light}">${title}</text></svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
});
export const posterProps = 'files={' + JSON.stringify(films.map(f=>f[0])) + '} covers={' + JSON.stringify(covers) + '}';
