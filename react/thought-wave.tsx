type ThoughtWaveProps = {
  label?: string;
  color?: "Blue" | "Purple" | "Red" | "Orange" | "Green";
  className?: string;
};

export function ThoughtWave({ label = "Thinking", color = "Purple", className }: ThoughtWaveProps) {
  return (
    <span data-inlay="thought-wave" data-color={color} role="status" className={className}>
      <style>{styles}</style>
      <svg viewBox="0 0 68 40" aria-hidden="true">
        {[0, 1].map((strand) => (
          <g key={strand} fill={strand ? "var(--wave-accent, #bca5ff)" : "currentColor"}>
            {Array.from({ length: 13 }, (_, i) => {
              const phase = i / 12 + strand / 2;
              return <circle key={i} cx={4 + i * 5} cy={20 + Math.round(12 * Math.sin(phase * Math.PI * 2))}
                r={1.6 + Math.sin(i * Math.PI / 12)} style={{ animationDelay: (phase - 2) * 1800 + "ms" }} />;
            })}
          </g>
        ))}
      </svg>
      <span>{label}</span>
    </span>
  );
}

const styles = `
[data-inlay="thought-wave"] {
  display:inline-flex;align-items:center;gap:.65em;
  font:500 1em/1.3 Syne,system-ui,sans-serif;
}
[data-inlay="thought-wave"][data-color="Blue"] {--wave-accent:#74b4ff}
[data-inlay="thought-wave"][data-color="Red"] {--wave-accent:#ff7482}
[data-inlay="thought-wave"][data-color="Orange"] {--wave-accent:#ffa962}
[data-inlay="thought-wave"][data-color="Green"] {--wave-accent:#54dfa3}
[data-inlay="thought-wave"] svg {width:2.65em;flex:none}
@media (prefers-reduced-motion:no-preference) {
  [data-inlay="thought-wave"] circle {
    cy:20px;transform-box:fill-box;transform-origin:center;
    animation:inlay-thought-wave 1.8s linear infinite;
  }
  @media (forced-colors:none) {
    @supports (background-clip:text) and (-webkit-text-fill-color:transparent) {
      [data-inlay="thought-wave"] > span {
        background:linear-gradient(110deg,currentColor 36%,var(--wave-accent,#bca5ff) 45%,white 50%,var(--wave-accent,#bca5ff) 55%,currentColor 64%) 100% 0/300% 100% no-repeat;
        background-clip:text;
        -webkit-text-fill-color:transparent;
        animation:inlay-thought-glint 1.8s linear infinite;
      }
    }
  }
  @keyframes inlay-thought-glint {
    0%,12% {background-position:100% 0}
    86%,100% {background-position:0 0}
  }
  @keyframes inlay-thought-wave {
    0%,100% {transform:translateY(0) scale(1.1);opacity:1}
    12.5% {transform:translateY(8.5px) scale(1);opacity:.9}
    25% {transform:translateY(12px) scale(.85);opacity:.75}
    37.5% {transform:translateY(8.5px) scale(.68);opacity:.5}
    50% {transform:translateY(0) scale(.6);opacity:.35}
    62.5% {transform:translateY(-8.5px) scale(.68);opacity:.5}
    75% {transform:translateY(-12px) scale(.85);opacity:.75}
    87.5% {transform:translateY(-8.5px) scale(1);opacity:.9}
  }
}
`;
