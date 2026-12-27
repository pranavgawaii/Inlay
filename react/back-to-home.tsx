import type { ReactNode } from "react";

export type HomeLinkProps = {
  href?: string;
  children?: ReactNode;
};

export function HomeLink({
  href = "/",
  children = "Back to Home",
}: HomeLinkProps) {
  return (
    <a data-inlay="back-to-home" href={href}>
      <style>{styles}</style>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m11 5-7 7 7 7M4 12h16" />
      </svg>
      <span>{children}</span>
    </a>
  );
}

export { HomeLink as BackToHome };
export type BackToHomeProps = HomeLinkProps;

const styles = String.raw`
@scope ([data-inlay="back-to-home"]) {
  :scope {
    color-scheme: light dark;
    --home-fill: var(--return-surface, light-dark(#e7dcfb, #e0d3fa));
    --home-text: var(--return-ink, #211831);
    position: relative;
    z-index: 0;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    gap: 14px;
    min-height: 42px;
    width: fit-content;
    box-sizing: border-box;
    padding: 8px 18px 8px 11px;
    border-radius: 28px;
    color: var(--return-label, light-dark(#20182e, #f9f2ff));
    font: 500 14px/1.2 Syne, system-ui, sans-serif;
    text-decoration: none;
    white-space: nowrap;
  }
  :scope::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0 auto 0 0;
    width: 42px;
    border-radius: inherit;
    background: var(--home-fill);
    transition: width .34s cubic-bezier(.25,.8,.25,1);
  }
  svg {
    width: 20px;
    height: 20px;
    flex: none;
    stroke: var(--home-text);
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform .34s cubic-bezier(.25,.8,.25,1);
  }
  :scope:is(:hover, :focus-visible) { color: var(--home-text); }
  :scope:is(:hover, :focus-visible)::before { width: 100%; }
  :scope:is(:hover, :focus-visible) svg { transform: translateX(-3px); }
  :scope:focus-visible { outline: 2px solid var(--return-label, light-dark(#20182e, #f9f2ff)); outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) {
    :scope::before, svg { transition: none; }
    :scope:is(:hover, :focus-visible) svg { transform: none; }
  }
}
`;
