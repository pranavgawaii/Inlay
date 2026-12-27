"use client";
import * as React from "react";

export type HalftoneProps = {
  className?: string;
  label?: string;
  onClick?: () => void;
};

const arrow = "M5 12h14m-6-6 6 6-6 6";
const check = "M5 12l4 4L19 6";

function steerGlow(surface: HTMLElement, clientX: number, clientY: number) {
  const bounds = surface.getBoundingClientRect();
  surface.style.setProperty(
    "--glow-x",
    ((clientX - bounds.left) / bounds.width) * 100 + "%",
  );
  surface.style.setProperty(
    "--glow-y",
    ((clientY - bounds.top) / bounds.height) * 100 + "%",
  );
}

export function Halftone({
  className,
  label = "Get Started",
  onClick,
}: HalftoneProps) {
  const [active, setActive] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div data-inlay="halftone" className={className}>
      <style>{styles}</style>
      <button
        type="button"
        className={active ? "halftone-button confirmed" : "halftone-button"}
        onClick={() => {
          setActive(true);
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setActive(false), 1300);
          onClick?.();
        }}
      >
        <span
          className="label-surface"
          onPointerMove={(event) => {
            steerGlow(event.currentTarget, event.clientX, event.clientY);
          }}
        >
          <span className="label">{active ? "Let’s go" : label}</span>
        </span>
        <span className="arrow-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d={active ? check : arrow} />
          </svg>
        </span>
      </button>
    </div>
  );
}

// The standalone HTML preview uses the same markup, styles, and pointer math.
export function connectHalftone(button: HTMLButtonElement) {
  const surface = button.querySelector<HTMLElement>(".label-surface")!;
  const label = button.querySelector<HTMLElement>(".label")!;
  const icon = button.querySelector(".arrow-badge path")!;
  const initial = label.textContent;
  let timer = 0;
  surface.addEventListener("pointermove", (event) =>
    steerGlow(surface, event.clientX, event.clientY),
  );
  button.addEventListener("click", () => {
    clearTimeout(timer);
    button.classList.add("confirmed");
    label.textContent = "Let’s go";
    icon.setAttribute("d", check);
    timer = window.setTimeout(() => {
      button.classList.remove("confirmed");
      label.textContent = initial;
      icon.setAttribute("d", arrow);
    }, 1300);
  });
}

const styles = String.raw`
@scope ([data-inlay="halftone"]) {
  @media (prefers-reduced-motion:no-preference) {
    .confirmed .arrow-badge svg { animation:halftone-check .36s ease-out; }
    @keyframes halftone-check { from { scale:.55; rotate:-16deg; } 60% { scale:1.14; } }
  }

  :scope {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-width: 0;
    padding: 40px 12px;
    background: radial-gradient(#7871bd42 .8px, transparent 1px) center / 8px 8px, #e4e2fa;
  }
  .halftone-button {
    --badge-size: 42px;
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    box-sizing: border-box;
    padding: 6px;
    border: 0;
    border-radius: 100px;
    background: #fff;
    color: #171421;
    box-shadow: 0 10px 21px -12px #4536a354, 0 2px 4px #39366819;
    font: 500 16px/1 system-ui, sans-serif;
    letter-spacing: -.035em;
    cursor: pointer;
    transition: transform .2s ease;
  }
  .halftone-button:active { transform: scale(.97); }
  .halftone-button:focus-visible { outline: 2px solid #6a4ab7; outline-offset: 4px; }
  .label-surface {
    position: relative;
    isolation: isolate;
    display: grid;
    align-items: center;
    min-height: var(--badge-size);
    min-width: 0;
    overflow: hidden;
    box-sizing: border-box;
    border-radius: 100px;
    /* Let the dots run behind the round badge, including both curved corners. */
    padding: 0 calc(15px + var(--badge-size)) 0 16px;
  }
  .label {
    position: relative;
    min-width: 82px;
    overflow-wrap: anywhere;
  }
  .label-surface::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse 60px 45px at var(--glow-x, 50%) var(--glow-y, 50%), #ffc66d, #e452ab 42%, #755fff 70%, transparent);
    mask-image: radial-gradient(black 33%, transparent 38%);
    mask-size: 5px 5px;
    mask-position: center;
    opacity: 0;
    transition: opacity .18s ease;
  }
  .halftone-button:focus-visible .label-surface::before { opacity: .86; }
  @media (hover: hover) {
    .label-surface:hover::before { opacity: .86; }
    .halftone-button:hover .arrow-badge svg { transform: translateX(2px); }
  }
  .arrow-badge {
    flex: 0 0 var(--badge-size);
    height: var(--badge-size);
    margin-left: calc(-1 * var(--badge-size));
    z-index: 1;
    pointer-events: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: #201c34;
    color: #fff;
  }
  .arrow-badge svg {
    width: 20px;
    height: 20px;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform .2s ease;
  }
  .halftone-button.confirmed .arrow-badge { background: #08795b; }
  .halftone-button.confirmed .arrow-badge svg { transform: none; }
  @media (prefers-reduced-motion: reduce) {
    .halftone-button, .label-surface::before, .arrow-badge svg { transition: none; }
    .halftone-button:is(:hover,:active), .halftone-button:hover .arrow-badge svg { transform: none; }
  }
}
`;
/*
MIT License

Copyright (c) 2026 Pranav Gawai

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
