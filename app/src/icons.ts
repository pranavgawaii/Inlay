// Shared 24px line icons. Each key animates its own moving parts.
const drawings = {
  coffee: '<path d="M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h1.5a3.5 3.5 0 0 1 0 7H17"/><path d="M6 6c-1.5-2 1.5-2 0-4m4 4c-1.5-2 1.5-2 0-4m4 4c-1.5-2 1.5-2 0-4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  save: '<path d="M5 20V5q0-2 2-2h10q2 0 2 2v15q0 2-1.5 1L12 17l-5.5 4Q5 22 5 20Z"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  play: '<path d="M6 5.5q0-3 2.5-1.5L20 11q1.5 1 0 2L8.5 20Q6 21.5 6 18.5Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  expand: '<path d="M7 5h12v12m0-12L5 19"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5q0-2-3-2H6Q3 3 3 6v6q0 3 2 3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  split: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 4v16"/>',
  flux: '<circle cx="12" cy="12" r="3.1" fill="currentColor"/><g transform="rotate(-34 12 12)"><ellipse cx="12" cy="12" rx="11.5" ry="4.8"/><circle cx="6" cy="8" r="1.5" fill="currentColor"/></g><path d="M5.5 7A8 8 0 0 1 16 5M8 19a8 8 0 0 0 10.5-2"/>',
  halftone: '<path d="m6 5 15 7-6.4 2.3L12 21Z" fill="currentColor"/><path d="M4 1.5 5 3M1 6l2 .5M10 2 9 4M2 11l2-1"/>',
  dial: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="10.5" stroke-dasharray=".5 3.1"/><path d="M12 12l3-3" stroke-width="2.5"/>',
  switch: '<rect x="1.5" y="5.5" width="21" height="13" rx="6.5"/><circle cx="8" cy="12" r="3.6" stroke="none" fill="currentColor"/>',
};
export function icon(name: keyof typeof drawings): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = drawings[name];
  return svg;
}
