import type { CSSProperties } from "react";

export type SocialLink = {
  label: string;
  href: string;
  icon?: "email" | "github" | "linkedin" | "x";
};

export type SocialLinksProps = {
  links?: SocialLink[];
  color?: string;
  className?: string;
};

const defaults: SocialLink[] = [
  {
    label: "Email",
    href: "mailto:pranavgawai1518@gmail.com",
    icon: "email",
  },
  {
    label: "GitHub",
    href: "https://github.com/pranavgawaii",
    icon: "github",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/pranavgawai",
    icon: "linkedin",
  },
  {
    label: "X",
    href: "https://x.com/pranavgawai_",
    icon: "x",
  },
];
const icons = {
  email: (
    <>
      {" "}
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />{" "}
    </>
  ),
  github: (
    <>
      {" "}
      <path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 3-.3 6-1.5 6-6a5 5 0 0 0-1.3-3.4 4.5 4.5 0 0 0-.3-3.5S17 2.8 15 4.5a13 13 0 0 0-6 0C7 2.8 5.6 3 5.6 3a4.5 4.5 0 0 0-.3 3.6A5 5 0 0 0 4 10c0 4.5 3 5.7 6 6-.7.5-1 1.5-1 2.5V22" />{" "}
    </>
  ),
  linkedin: (
    <>
      {" "}
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M7.5 10v7m0-10h.01M12 17v-7m0 3c0-4 5-4 5 0v4" />{" "}
    </>
  ),
  x: (
    <>
      {" "}
      <path
        fill="currentColor"
        stroke="none"
        d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l8.2-9.4L.8 2h6.4l4.4 6.7L18.9 2Zm-1.1 18h1.7L6.2 3.9H4.4L17.8 20Z"
      />{" "}
    </>
  ),
};

export function SocialLinks({
  links = defaults,
  color,
  className,
}: SocialLinksProps) {
  return (
    <nav
      aria-label="Social links"
      data-inlay="social-links"
      className={className}
      style={{ "--social-ink": color } as CSSProperties}
    >
      <style>{styles}</style>
      {links.map(({ label, href, icon }) => (
        <a
          key={label + href}
          href={href}
          target={/^https?:/i.test(href) ? "_blank" : undefined}
          rel="noopener noreferrer"
        >
          <svg
            className="inlay-social-frame"
            viewBox="0 0 100 44"
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path d="M-4 3 104 2 M-4 41 104 42 M3-3 3 47 M97-3 97 47" />
            <path
              pathLength="1"
              d="M-4 3 104 2 M-4 41 104 42 M3-3 3 47 M97-3 97 47"
            />
          </svg>
          <span className="inlay-social-icon">
            <svg
              className="inlay-social-brand"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {icon ? icons[icon] : <path d="M5 19 19 5M9 5h10v10" />}
            </svg>
            <svg
              className="inlay-social-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 19 19 5M9 5h10v10" />
            </svg>
          </span>
          <span className="inlay-social-label">{label}</span>
        </a>
      ))}
    </nav>
  );
}

const styles = `[data-inlay="social-links"] {
  display: flex;
  flex-wrap: wrap;
  container-type:inline-size;
  justify-content: center;
  gap: 13px 11px;
  width: 100%;
  box-sizing: border-box;
  color: var(--social-ink, inherit);
  font: 500 14px/1.25 system-ui, sans-serif;
}
[data-inlay="social-links"] > a {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  box-sizing: border-box;
  padding: 9px 14px;
  color: inherit;
  text-decoration: none;
  transition: background .2s ease;
}
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) {
  background: color-mix(in srgb, currentColor 7%, transparent);
}
[data-inlay="social-links"] > a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
}
[data-inlay="social-links"] .inlay-social-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  opacity: .34;
}
[data-inlay="social-links"] .inlay-social-frame path { vector-effect: non-scaling-stroke; }
[data-inlay="social-links"] .inlay-social-frame path + path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset .26s ease;
}
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) .inlay-social-frame { opacity: .85; }
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) .inlay-social-frame path + path { stroke-dashoffset: 0; }
[data-inlay="social-links"] .inlay-social-icon { display: grid; place-items: center; width: 16px; height: 16px; flex: none; }
[data-inlay="social-links"] .inlay-social-icon svg { width: 16px; height: 16px; grid-area: 1/1; transition: opacity .16s ease, transform .2s ease; }
[data-inlay="social-links"] .inlay-social-arrow { opacity: 0; transform: translate(-3px,3px); }
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) .inlay-social-brand { opacity: 0; }
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) .inlay-social-arrow { opacity: 1; transform: none; }
@container (max-width:450px) {
 [data-inlay="social-links"] > a {width:min(116px,45%);padding:7px;justify-content:center;gap:5px;font-size:13px}
}
[data-inlay="social-links"] > a:is(:hover,:focus-visible) .inlay-social-label { text-decoration: underline; text-underline-offset: 4px; }
  @media (prefers-reduced-motion:no-preference) {
    [data-inlay="social-links"] a:is(:hover,:focus-visible) .inlay-social-brand { transform:translate(4px,-4px) scale(.8); }
  }

@media(prefers-reduced-motion:reduce) {
  [data-inlay="social-links"] > a, [data-inlay="social-links"] svg { transition: none; }
}`;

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
