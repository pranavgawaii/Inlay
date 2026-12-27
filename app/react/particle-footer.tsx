"use client";

import { useEffect, useRef } from "react";

type FooterLink = { label: string; href: string };
export type ParticleFooterProps = {
  className?: string;
  heading?: string;
  action?: FooterLink;
  links?: FooterLink[];
};

export function ParticleFooter({
  className,
  heading = "All rights reserved.",
  action = { label: "Contact us", href: "mailto:hello@example.com" },
  links = [
    { label: "Components", href: "/components/" },
    { label: "Docs", href: "/docs/" },
    { label: "Saved", href: "/components/?saved" },
  ],
}: ParticleFooterProps) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => connectParticleFooter(root.current!), []);
  return (
    <footer ref={root} data-inlay="particle-footer" className={className}>
      <style>{styles}</style>
      <div className="footer-copy">
        <div className="footer-intro">
          <strong className="footer-brand">
            <svg aria-hidden="true" viewBox="4 4 60 60" fill="currentColor">
              <path d="M8 46 33 8l9 6-25 38Z" />
              <path d="M21 49 48 21l8 8-27 28Z" />
              <path d="M36 51l19-12 5 9-19 12Z" />
            </svg>
            Inlay</strong>
          <p>© {new Date().getFullYear()} Inlay<br />{heading}</p>
        </div>
        <nav aria-label="Footer links">
          <span>Navigation</span>
          {links.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="company">
          <span>Company</span>
          <a href={action.href}>{action.label}</a>
          <a href="/community/">Community</a>
          <a href="/privacy/">Privacy policy</a>
        </div>
      </div>
      <button type="button" className="particle-scene" aria-label="Swing the lantern through the skyline" data-gallery-interactive>
        <canvas className="buildings" />
        <canvas className="city-cloud" />
        <CityArtwork />
        <canvas className="dust" />
      </button>
    </footer>
  );
}

// Draw once at print resolution. The interactive dust runs on a separate canvas.
function printSkyline(canvas: HTMLCanvasElement, bank: HTMLCanvasElement) {
  const masonry = canvas.getContext("2d");
  const mist = bank.getContext("2d");
  if (!masonry || !mist) return;
  let ink = masonry;
  if (!ink || typeof ink.fillText !== "function") return;
  canvas.width = 2400;
  canvas.height = 780;
  ink.scale(2.5, 2.5);
  ink.font = "5px monospace";
  ink.lineWidth = .55;
  let seed = 719;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function shape(path: string, fill: string, stroke = "#454441") {
    const outline = new Path2D(path);
    ink!.fillStyle = fill;
    ink!.fill(outline);
    ink!.strokeStyle = stroke;
    ink!.stroke(outline);
  }
  function facade(x: number, y: number, width: number, slant: number, shade: boolean, style: string) {
    ink!.save();
    ink!.transform(1, slant / width, 0, 1, x, y);
    const height = 360 - y;
    shape(`M0 0h${width}v${height}H0Z`, shade ? "#aaa9a5" : "#efeeeb");
    const pitch = style === "rib" ? 4 : 6;
    for (let row = 3; row < height; row += 6) {
      ink!.fillStyle = shade ? "#555450" : "#969592";
      if (style === "band" || row % 24 === 3) ink!.fillRect(0, row - 2, width, style === "band" ? 2 : .65);
      for (let column = 2; column < width - 2; column += pitch) {
        const shadeLevel = random();
        ink!.fillStyle = shadeLevel < .12 ? "#a7a6a1" : shade ? "#32322f" : "#575652";
        if (style === "rib") ink!.fillRect(column, row - 2, 1.2, 6);
        else if (style === "stone") ink!.fillRect(column, row, 2.5, 3.6);
        ink!.fillText(shadeLevel < .35 ? "#" : shadeLevel < .65 ? ":" : "H", column + 1, row + 3);
      }
    }
    ink!.restore();
  }
  function tower(x: number, y: number, width: number, depth: number, style: string, tiers = 0) {
    for (let level = tiers; level >= 0; level--) {
      const inset = level * 4;
      const top = y - level * 9;
      facade(x + inset, top + 7, width - inset * 2, -7, false, style);
      facade(x + width - inset, top, depth, 10, true, style);
    }
  }

  ink.globalAlpha = .54;
  for (let x = 62; x < 910; x += 36) {
    const valley = 1 - Math.abs(x - 480) / 480;
    tower(x, 132 + random() * 50 + valley * 77, 34, 15, "band");
  }
  ink.globalAlpha = 1;
  tower(60, 145, 41, 30, "rib", 1);
  tower(127, 96, 24, 23, "rib");
  tower(181, 86, 39, 21, "band", 2);
  tower(740, 146, 35, 20, "rib", 2);
  tower(788, 99, 60, 33, "band", 2);
  tower(598, 127, 38, 28, "stone", 1);
  tower(643, 197, 47, 25, "band");
  shape("M670 176L690 137 714 176Z", "#aaa9a5");
  tower(669, 166, 27, 20, "band", 1);

  // A stepped Art Deco crown and antenna form the highest point of the skyline.
  shape("M348 76 356 55 361 49 364 29 367 49 372 55 381 76Z", "#aaa9a5");
  ink.fillStyle = "#373735";
  ink.fillRect(363.5, 3, 1, 55);
  for (let x = 352; x < 377; x += 3) ink.fillRect(x, 51 + Math.abs(x - 364), 1, 18);
  tower(330, 80, 44, 18, "rib", 2);
  tower(322, 108, 17, 7, "rib");
  tower(374, 98, 10, 14, "rib");
  tower(303, 210, 31, 16, "stone", 1);
  tower(394, 246, 26, 11, "rib", 1);
  tower(413, 215, 21, 13, "rib");
  tower(421, 266, 33, 12, "rib", 2);
  shape("M501 171 517 121 525 171Z", "#d1d0cc");
  shape("M517 121 537 171H523Z", "#74736f");
  ink.fillStyle = "#565552";
  ink.fillRect(516.5, 113, 1, 14);
  for (let x = 507; x < 523; x += 3) ink.fillRect(x, 145 + Math.abs(x - 516), 1, 13);
  tower(502, 157, 22, 9, "rib");
  tower(490, 185, 42, 14, "stone", 3);
  tower(484, 214, 52, 15, "stone");
  tower(566, 237, 19, 20, "stone", 1);
  shape("M231 194 249 150 267 194Z", "#b9b8b3");
  shape("M249 150 288 191H262Z", "#666560");
  tower(239, 174, 15, 9, "rib", 1);
  tower(231, 180, 31, 60, "stone");
  facade(262, 180, 60, 48, true, "stone");
  tower(169, 216, 26, 50, "stone", 1);

  function fadeSides() {
    ink.globalCompositeOperation = "destination-in";
    const edges = ink.createLinearGradient(0, 0, 960, 0);
    edges.addColorStop(0, "transparent");
    edges.addColorStop(.055, "black");
    edges.addColorStop(.945, "black");
    edges.addColorStop(1, "transparent");
    ink.fillStyle = edges;
    ink.fillRect(0, 0, 960, 312);
  }
  fadeSides();
  // Print the stippled foreground separately so it can drift past the fixed skyline.
  bank.width = canvas.width;
  bank.height = canvas.height;
  ink = mist;
  ink.scale(2.5, 2.5);
  ink.font = "5px monospace";
  // Low banks of engraved mist, with the tallest wisps at the outer edges.
  for (let layer = 0; layer < 3; layer++) {
    // Overlapping rounded lobes form a low bank of engraved cumulus.
    const puffs = Array.from({length:26}, (_,i)=>({
      center:i*42-40+random()*23, radius:22+random()*38, rise:17+random()*33
    }));
    const heights = Float32Array.from({length:961},(_,x)=>{
      const edge = ((x-480)/480)**2;
      let height = 0;
      for(const puff of puffs) {
        const dx=(x-puff.center)/puff.radius;
        if(Math.abs(dx)<1) height=Math.max(height,puff.rise*Math.sqrt(1-dx*dx));
      }
      return 300 + layer*18 - 59*edge - height + Math.sin(x*.09+layer)*2;
    });
    const ridge=(x:number)=>heights[Math.floor(x)];
    ink.beginPath();
    ink.moveTo(0,312);
    for(let x=0;x<=960;x+=2) ink.lineTo(x,ridge(x));
    ink.lineTo(960,312);
    ink.fillStyle=["#bcbcbaf2","#dededc","#faf9f5"][layer];
    ink.fill();
    for(let i=0;i<5800;i++){
      const x=random()*960;
      const offset=(random()+random()+random()-1.15)*14;
      ink.globalAlpha=.16+random()*.48;
      ink.fillStyle=offset<0?"#ffffff":"#666561";
      ink.fillText("·:.-+"[i%5],x,ridge(x)+offset);
    }
    ink.globalAlpha=1;
  }
  fadeSides();
}

function CityArtwork() {
  return (
    <svg className="city" viewBox="0 0 960 312" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(389 98)">
        <g className="web-swing">
          <path d="M0 0 Q-1 33 0 66" stroke="#44454a" strokeWidth="1.1" fill="none"/>
          <g transform="translate(0 66) scale(1.31)" strokeLinecap="round" strokeLinejoin="round">
            <g className="acrobat">
              <path d="M0 0L-9 13H9Z" fill="none" stroke="#583743"/>
              <rect x="-13" y="11" width="26" height="31" rx="10" fill="#e97443"/>
              <rect x="-6" y="11" width="12" height="31" rx="6" fill="#ffbf57"/>
              <path d="M-9 11H9M-9 42H9M0 42V52" stroke="#573748" strokeWidth="3"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

type Dot = { x: number; y: number; phase: number; alpha: number; size: number; drift: number };

function createDots() {
  let seed = 27391;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dots: Dot[] = [];
  function dot(x: number, y: number, alpha: number, drift: number) {
    dots.push({ x, y, alpha, drift, phase: random() * 6.283, size: 0.65 + random() * 1.25 });
  }
  for (let i = 0; i < 520; i++) {
    const x = random() * 960;
    const y = 208 + Math.sin(x / 149 + .3) * 22 + random() * 97;
    dot(x, y, .12 + random() * .42, .55);
  }
  for (let i = 0; i < 250; i++) dot(random() * 960, random() * 255, 0.08 + random() * 0.23, .36);
  return dots;
}

export function connectParticleFooter(root: HTMLElement) {
  const rider = root.querySelector<SVGGElement>(".web-swing")!;
  const scene = root.querySelector<HTMLButtonElement>(".particle-scene")!;
  const bank = scene.querySelector<HTMLCanvasElement>(".city-cloud")!;
  const mist = document.createElement("canvas");
  printSkyline(scene.querySelector<HTMLCanvasElement>(".buildings")!, mist);
  bank.width = mist.width;
  bank.height = mist.height;
  const haze = bank.getContext("2d");
  const drift = new Float32Array(160);
  const canvas = scene.querySelector<HTMLCanvasElement>(".dust")!;
  const context = canvas.getContext("2d");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const points = context ? createDots() : [];
  let playing = !preference.matches;
  let visible = true;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let flight = 0;

  let pointer: { x: number; y: number } | null = null;
  let pointerStrength = 0;
  let pointerInside = false;
  let ripple: { x: number; y: number; start: number } | null = null;

  function draw() {
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    const scale = width / 960;
    context.clearRect(0, 0, width, height);
    const wind = pointer && playing ? (pointer.x / 960 - .5) * pointerStrength : 0;
    const lift = pointer && playing ? Math.max(0, Math.min(1, 1 - pointer.y / 304)) * pointerStrength : 0;
    // Shift narrow slices of the print so nearby clouds part, keeping the city still.
    if (haze) {
      haze.clearRect(0,0,bank.width,bank.height);
      const strip = bank.width / drift.length;
      for (let i=0; i<drift.length; i++) {
        const x = i * 6, ridge = 275 - 56 * ((x - 480) / 480) ** 2;
        const near = pointer ? Math.max(0, 1 - Math.hypot(x-pointer.x,ridge-pointer.y)/145) : 0;
        const offset = 4 * Math.sin(x*.022 + elapsed*1.4) + 3 * Math.cos(x*.046 - elapsed)
          + 39 * near * near * pointerStrength - 7 * lift;
        drift[i] += ((playing ? offset : 0) - drift[i]) * .18;
        const dy = Math.round(drift[i]*2.5);
        haze.drawImage(mist,i*strip,0,strip,mist.height,i*strip,dy,strip,mist.height);
        if (dy<0) haze.drawImage(mist,i*strip,mist.height-1,strip,1,i*strip,mist.height+dy,strip,-dy);
      }
    }
    bank.style.transform = 'translateX(' + wind*3 + '%) scaleX(1.035)';
    rider.parentElement!.setAttribute("transform","translate(389 98) rotate(" + (-wind*29) + ")");
    // A loose flock banks above the roofs, following the updraft near the pointer.
    if (playing) {
      context.save();
      context.scale(scale, height / 304);
      context.strokeStyle = "#36383b";
      context.lineWidth = 1.35;
      context.lineCap = "round";
      for (let n = 0; n < 5; n++) {
        const x = (flight * 29 + 720 + (n >= 3 ? 540 : 0)) % 1060 - 30 - (n % 3) * 18;
        const altitude = 76 + Math.sin(flight + n) * 9 - 17 * pointerStrength + (n % 2 ? 1 : -1) * n * 6;
        const y = altitude - (pointer ? Math.max(0, 1 - Math.hypot(x-pointer.x, altitude-pointer.y)/115) * pointerStrength * 36 : 0);
        const wing = Math.sin(elapsed * 6 + n * 2) * 3 - 1;
        context.beginPath();
        context.moveTo(x-5, y+wing);
        context.quadraticCurveTo(x-2, y-2, x, y);
        context.quadraticCurveTo(x+2, y-2, x+5, y+wing);
        context.stroke();
      }
      context.restore();
    }
    context.fillStyle = "#45463e";
    pointerStrength += ((pointerInside ? 1 : 0) - pointerStrength) * .12;
    for (const point of points) {
      let x = point.x + Math.sin(elapsed * .37 + point.phase) * point.drift * 4;
      let y = point.y + Math.sin(elapsed * .53 + point.x / 132 + point.phase * .16) * point.drift * 12;
      if (pointer && playing) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const push = Math.max(0, 1 - distance / 105) ** 2 * 30 * point.drift * pointerStrength;
        x += dx / Math.max(distance, 1) * push;
        y += dy / Math.max(distance, 1) * push;
      }
      if (ripple && playing) {
        const distance = Math.hypot(x - ripple.x, y - ripple.y);
        const age = elapsed - ripple.start;
        const wave = Math.max(0, 1 - Math.abs(distance - age * 270) / 72) * Math.max(0, 1 - age / 1.6);
        y -= Math.sin(wave * Math.PI / 2) * 19;
      }
      context.globalAlpha = point.alpha;
      const size = point.size * scale;
      context.fillRect(x * scale, y * height / 304, size, size);
    }
    context.globalAlpha = 1;
  }
  function animate(time: number) {
    if (!previous || time - previous >= 30) {
      const dt = previous ? Math.min(time - previous, 50) / 1000 : 0;
      elapsed += dt;
      flight += dt * (1 + 1.65 * pointerStrength);
      previous = time;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (playing && visible && !document.hidden && context) frame = requestAnimationFrame(animate);
    else draw();
  }
  function resize() {
    const rect = scene.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));
    draw();
  }
  function move(event: PointerEvent) {
    if (!playing) return;
    const rect = scene.getBoundingClientRect();
    pointerInside = true;
    pointer = { x: (event.clientX - rect.left) * 960 / rect.width, y: (event.clientY - rect.top) * 304 / rect.height };
  }
  function pulse(event: PointerEvent) {
    if (!playing) return;
    const rect = scene.getBoundingClientRect();
    move(event);
    ripple = { x: (event.clientX - rect.left) * 960 / rect.width, y: (event.clientY - rect.top) * 304 / rect.height, start: elapsed };
  }
  function launch() {
    if (preference.matches) {
      root.toggleAttribute("data-rooftop");
      return;
    }
    if (root.hasAttribute("data-swinging")) return;
    root.setAttribute("data-swinging", "");
  }
  function land(event: AnimationEvent) { if (event.target === rider && event.animationName === "inlay-city-swing") root.removeAttribute("data-swinging"); }
  function leave() { pointerInside = false; }
  function approach(event: PointerEvent) { if (event.pointerType === "mouse" && playing) { move(event); launch(); } }
  function reset() { playing = !preference.matches; update(); }
  const sizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  sizeObserver.observe(scene);
  visibilityObserver.observe(root);
  root.addEventListener("pointerenter", approach);
  scene.addEventListener("click", launch);
  rider.addEventListener("animationend", land);
  scene.addEventListener("pointerdown", pulse);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  preference.addEventListener("change", reset);
  document.addEventListener("visibilitychange", update);
  resize();
  update();

  return () => {
    cancelAnimationFrame(frame);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    root.removeEventListener("pointerenter", approach);
    scene.removeEventListener("click", launch);
    rider.removeEventListener("animationend", land);
    scene.removeEventListener("pointerdown", pulse);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    preference.removeEventListener("change", reset);
    document.removeEventListener("visibilitychange", update);
  };
}

const styles = String.raw`
@scope ([data-inlay="particle-footer"]) {
  :scope {
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    overflow: hidden;
    color: #242723;
    background: #f8f8f6;
    font: 500 clamp(10px,1.5vw,20px)/1.35 Syne,sans-serif;
  }
  .footer-copy {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 3%;
    padding: 6% 5.35% 0;
  }
  .footer-intro { display: flex; flex-direction: column; align-items: start; justify-content: space-between; }
  .footer-brand svg { width:1em; height:1em; overflow:visible; }
  @media (prefers-reduced-motion:no-preference) {
    .footer-brand path { transition:translate .32s cubic-bezier(.2,.85,.35,1.6); }
    .footer-brand path:nth-child(2) { transition-delay:45ms; }
    .footer-brand path:last-child { transition-delay:90ms; }
    .footer-brand:hover path { translate:0 -6px; }
  }
  .footer-brand { display:inline-flex; align-items:center; gap:.25em; font: 500 1.65em/1 Syne,sans-serif; letter-spacing:-.035em; }
  p { margin: 0; color: #555850; font-size:.9em; }
  nav, .company { display: grid; align-content: start; gap:.4em; }
  nav span, .company span { color:#706f69; }
  .footer-copy a { width:fit-content; color: inherit; text-decoration:none; }
  .footer-copy a:is(:hover,:focus-visible) { text-decoration:underline; text-underline-offset:.22em; }
  .particle-scene { position: relative; margin-inline:auto; width:94%; aspect-ratio:960/312; isolation:isolate; cursor:pointer; }
  .city-cloud { transform-origin:50% 60%; }
  .particle-scene { overflow:hidden; mask-image:linear-gradient(to right, transparent, black 6% 94%, transparent); }
  .city, canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
  canvas { pointer-events: none; }
  .particle-scene { padding:0; border:0; background:transparent; }
  .particle-scene:focus-visible { outline:1px dashed currentColor; outline-offset:-3px; }
  @media (prefers-reduced-motion:no-preference) {
    :scope:not([data-swinging],[data-rooftop]) .web-swing { animation:skyline-breeze 4s ease-in-out infinite; }
  }
  @keyframes skyline-breeze { 0%,100% {transform:rotate(-26deg)} 50% {transform:rotate(-21deg)} }
  .web-swing { transform-origin: 0 0; transform: rotate(-26deg); }
  :scope[data-swinging] .web-swing { animation: inlay-city-swing 2.2s cubic-bezier(.42,0,.58,1) both; }
  :scope[data-rooftop] .web-swing { transform: rotate(-38deg); }
  :scope[data-swinging] .acrobat { animation: aerial-turn 2.2s ease-in-out; transform-origin:0 0; }
  @keyframes aerial-turn { 28% {transform:rotate(47deg)} 55% {transform:rotate(-9deg)} 80% {transform:rotate(8deg)} }
  @keyframes inlay-city-swing {
    0%,100% { transform: rotate(-26deg); }
    28% { transform: rotate(-76deg); }
    55% { transform: rotate(8deg); }
    80% { transform: rotate(-34deg); }
  }
  @media (max-width: 500px) {
    .footer-copy { padding-top: min(5%,max(5px,100svh - 54vw)); grid-template-columns: 1.5fr 1fr 1fr; }
    nav, .company { gap: .18em; }

  }
}
`;
