"use client";
import { useId, useEffect, useRef } from "react";

export function WebLens({ className }: { className?: string }) {
  const id = useId();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => connectLens(ref.current!), []);
  return (
    <div className={className} data-inlay="web-lens">
      <style>{styles}</style>
      <button
        ref={ref}
        type="button"
        data-gallery-interactive
        aria-label="Reveal the pattern across the peaks"
        aria-pressed="false"
      >
        <img alt="" src={artwork} width="1680" height="560" />
        <svg
          viewBox="0 0 1440 480"
          aria-hidden="true"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <defs>
            <clipPath id={id}>
              <path d={bannerPaths.join(" ")} clipRule="evenodd" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id})`}>
            <path
              d={web}
              stroke="#f15340"
              strokeOpacity=".84"
              strokeWidth="1.05"
              vectorEffect="non-scaling-stroke"
            />
          </g>
          {bannerPaths.map((d) => (
            <path
              key={d}
              d={d}
              stroke="#ff6049"
              strokeWidth="1.55"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </button>
    </div>
  );
}

export function connectLens(node: HTMLButtonElement) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame = 0,
    last = 0,
    active = false;
  let x = 0.57,
    y = 0.37,
    tx = x,
    ty = y;
  const pinned = () => node.getAttribute("aria-pressed") === "true";
  function wake() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = Math.min(50, last ? now - last : 16);
    last = now;
    const blend = motion.matches ? 1 : 1 - Math.exp(-dt / 80);
    x += (tx - x) * blend;
    y += (ty - y) * blend;
    node.style.setProperty("--x", x * 100 + "%");
    node.style.setProperty("--y", y * 100 + "%");
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.0005) wake();
  }
  function reveal(e: PointerEvent) {
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    tx = clamp((e.clientX - rect.left) / rect.width);
    ty = clamp((e.clientY - rect.top) / rect.height);
    if (!active) {
      x = tx;
      y = ty;
    }
    active = true;
    node.dataset.hover = "true";
    wake();
  }
  function leave() {
    active = false;
    node.dataset.hover = "false";
  }
  function toggle() {
    node.setAttribute("aria-pressed", String(!pinned()));
    wake();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  observer.observe(node);
  const controller = new AbortController(),
    opts = { signal: controller.signal };
  node.addEventListener("pointermove", reveal, opts);
  node.addEventListener("pointerdown", reveal, opts);
  node.addEventListener("pointerleave", leave, opts);
  node.addEventListener("pointercancel", leave, opts);
  node.addEventListener("click", toggle, opts);
  node.addEventListener("blur", leave, opts);
  document.addEventListener("visibilitychange", wake, opts);
  motion.addEventListener("change", wake, opts);
  return () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
const styles = String.raw`
@scope ([data-inlay="web-lens"]){
 :scope {position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;width:100%;aspect-ratio:16/9;container-type:inline-size;background:#100e10}
 button {position:relative;isolation:isolate;display:block;width:100%;height:auto;aspect-ratio:3;overflow:hidden;padding:0;border:0;background:#100b0b;cursor:crosshair;touch-action:pan-y}
 img,svg,button::after{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 button svg,button::after{opacity:0;transition:opacity .33s ease}
 button::after{content:"";background:black}
 button svg{z-index:1;filter:drop-shadow(0 0 3px #ef271d);mask-image:radial-gradient(circle clamp(82px,21cqi,200px) at var(--x,57%) var(--y,37%),black 25%,transparent 80%)}
 button[data-hover=true]::after,button[aria-pressed=true]::after{opacity:.42}
 button[data-hover=true] svg,button[aria-pressed=true] svg{opacity:1}
 button[aria-pressed=true] svg{mask-image:none}
 button:focus-visible{outline:2px solid white;outline-offset:-3px}
 @media(prefers-reduced-motion:reduce){svg,button::after{transition:none}}
}
`;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const bannerPaths = ["M0 480V378L280 143 432 277 719 44 986 270 1193 127 1440 359V480Z"];
const web = (() => {
  let d = "";

  const cx = 824,
    cy = 155;
  for (let ray = 0; ray < 18; ray++) {
    const a = (ray / 18) * Math.PI * 2;
    move(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
    curve(
      cx + Math.cos(a + 0.045) * 200,
      cy + Math.sin(a + 0.045) * 200,
      cx + Math.cos(a) * 650,
      cy + Math.sin(a) * 650,
    );
  }
  for (const radius of [48, 83, 126, 181, 249, 329, 422, 530])
    for (let ray = 0; ray < 18; ray++) {
      const a = (ray / 18) * Math.PI * 2,
        b = ((ray + 1) / 18) * Math.PI * 2,
        m = (a + b) / 2;
      move(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      curve(
        cx + Math.cos(m) * radius * 0.9,
        cy + Math.sin(m) * radius * 0.9,
        cx + Math.cos(b) * radius,
        cy + Math.sin(b) * radius,
      );
    }

  function move(x: number, y: number) {
    d += "M" + x + " " + y;
  }
  function curve(a: number, b: number, x: number, y: number) {
    d += "Q" + [a, b, x, y].join(" ");
  }
  return d;
})();
const artwork = "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 480"><rect width="1440" height="480" fill="#180e22"/><circle cx="874" cy="146" r="110" fill="#ffad72"/><path d="${bannerPaths[0]}" fill="#92364a"/><path d="M0 420L335 247 490 368 736 190 974 354 1193 224 1440 411V480H0Z" fill="#552039"/><path d="M0 480L382 352 643 419 966 284 1440 480Z" fill="#23172c"/></svg>`
);
