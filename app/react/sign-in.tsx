"use client";

import type { ComponentPropsWithoutRef } from "react";

type SignInProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  label?: string;
};

export function SignIn({ label = "Sign in", ...props }: SignInProps) {
  return (
    <span data-inlay="sign-in">
      <style>{styles}</style>
      <button type="button" aria-label={label} {...props}>
        <span aria-hidden="true">
          {Array.from(label, (letter, index) => (
            <span key={index} data-glyph={letter} style={{ transitionDelay: index * 18 + "ms" }}>
              {letter}
            </span>
          ))}
        </span>
      </button>
    </span>
  );
}

const styles = `
@scope ([data-inlay="sign-in"]) {
  :scope {display:inline-grid;place-items:center}
  button {
    appearance:none;
    border:0;
    border-radius:30px;
    padding:0 17px;
    min-width:86px;
    height:40px;
    background:light-dark(#191824,#fafafa);
    color:light-dark(#fff,#101014);
    font:500 14px/1.4 Syne,system-ui,sans-serif;
    cursor:pointer;
  }
  button:disabled {opacity:.5;cursor:default}
  button > span {display:inline-flex;vertical-align:middle;overflow:hidden;white-space:pre;pointer-events:none}
  [data-glyph] {display:block;position:relative}
  [data-glyph]::after {content:attr(data-glyph);position:absolute;left:0;top:100%}
  @media (prefers-reduced-motion:no-preference) {
    [data-glyph] {transition:transform 320ms cubic-bezier(.22,.75,.23,1)}
    button:enabled:is(:focus-visible,:active) [data-glyph] {transform:translateY(-100%)}
    @media (hover:hover) {
      button:enabled:hover [data-glyph] {transform:translateY(-100%)}
    }
  }
}
`;
