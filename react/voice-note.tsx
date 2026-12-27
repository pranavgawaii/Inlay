// Adapted from the portfolio player, inspired by Voice Note by @ds-spec.
import { useEffect, useRef, useState } from "react";

const levels = [
  3, 3, 3, 2, 3, 3, 2, 2, 3, 1, 2, 2, 1, 1, 1, 1, 1, 2, 2, 3, 2, 1, 1, 2, 3, 2,
  2, 2, 3, 3, 2, 3, 0, 0, 3, 3, 1, 0,
];
const rates = [1, 1.5, 2] as const;

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

function RollingText({ text }: { text: string }) {
  return (
    <span className="vn-roll" aria-hidden="true">
      {[...text].map((character, index) =>
        /[0-9]/.test(character) ? (
          <span className="vn-digit" key={text.length - index}>
            <span
              style={{
                transform: "translateY(-" + Number(character) * 10 + "%)",
              }}
            >
              {Array.from({ length: 10 }, (_, digit) => (
                <span key={digit}>{digit}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={text.length - index}>{character}</span>
        ),
      )}
    </span>
  );
}

export type VoiceNoteProps = {
  src?: string;
  duration?: number;
  label?: string;
  className?: string;
  onClose?: () => void;
};

export function VoiceNote({
  src,
  duration: seconds = 18,
  label = "Voice note preview",
  className,
  onClose,
}: VoiceNoteProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [length, setLength] = useState(0);
  const duration =
    length || (Number.isFinite(seconds) ? Math.max(1, seconds) : 18);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState(0);
  const position = Math.min(elapsed, duration);

  useEffect(() => {
    setLength(0);
    setElapsed(0);
    setPlaying(false);
    setFailed(false);
  }, [src]);

  useEffect(() => {
    if (src || !playing) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - previous) / 1000;
      previous = now;
      setElapsed((current) =>
        Math.min(duration, current + rates[speed] * delta),
      );
    }, 40);
    return () => window.clearInterval(timer);
  }, [playing, duration, speed, src]);

  useEffect(() => {
    if (elapsed >= duration) setPlaying(false);
  }, [elapsed, duration]);

  function seek(value: number) {
    const next = Math.max(0, Math.min(value, duration));
    if (audio.current) audio.current.currentTime = next;
    setElapsed(next);
  }
  function toggle() {
    const player = audio.current;
    if (player) {
      if (!player.paused) return player.pause();
      if (player.ended || position >= duration) seek(0);
      player.playbackRate = rates[speed];
      setFailed(false);
      player.play().catch((error) => {
        if (error.name !== "AbortError" && audio.current === player)
          setFailed(true);
      });
      return;
    }
    if (playing) {
      setPlaying(false);
      return;
    }
    if (position >= duration) seek(0);
    setPlaying(true);
  }
  function cycleSpeed() {
    const next = (speed + 1) % rates.length;
    if (audio.current) audio.current.playbackRate = rates[next];
    setSpeed(next);
  }

  const edge = duration ? (position / duration) * levels.length : 0;
  return (
    <div
      data-inlay="voice-note"
      className={className}
      role="group"
      aria-label={label}
    >
      <style>{styles}</style>
      {src && (
        <audio
          key={src}
          ref={audio}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const seconds = e.currentTarget.duration;
            if (Number.isFinite(seconds)) setLength(seconds);
          }}
          onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setFailed(true);
          }}
        />
      )}
      <button
        className="vn-play"
        type="button"
        aria-label={
          failed
            ? "Audio unavailable. Retry"
            : (playing ? "Pause " : "Play ") + (src ? "audio" : "animation")
        }
        title={failed ? "Audio unavailable. Retry" : undefined}
        onClick={toggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          {playing ? (
            <>
              <rect x="6" y="5" width="4" height="14" rx="1.6" />
              <rect x="14" y="5" width="4" height="14" rx="1.6" />
            </>
          ) : (
            <path d="M8 5.8v12.4l9.6-6.2z" />
          )}
        </svg>
      </button>
      <div className="vn-wave" data-playing={playing}>
        {levels.map((level, x) => (
          <span
            key={x}
            aria-hidden="true"
            data-front={playing && Math.abs(x - edge) < 1.5}
          >
            {[-3, -2, -1, 0, 1, 2, 3].map((y) => (
              <i
                key={y}
                style={{
                  opacity: Math.abs(y) > level ? 0.09 : x < edge ? 1 : 0.31,
                }}
              />
            ))}
          </span>
        ))}
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.01}
          value={position}
          disabled={!duration}
          aria-label="Seek preview"
          aria-valuetext={clock(position) + " of " + clock(duration)}
          onChange={(event) => seek(Number(event.target.value))}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            seek(position + (event.key === "ArrowRight" ? 2 : -2));
          }}
        />
      </div>
      <div className="vn-time" aria-hidden="true">
        <RollingText text={clock(position)} />
        <span className="vn-total">/ {clock(duration)}</span>
      </div>
      <button
        className="vn-speed"
        type="button"
        aria-label={"Playback speed " + rates[speed] + " times"}
        onClick={cycleSpeed}
      >
        <RollingText text={rates[speed] + "×"} />
      </button>
      {onClose && (
        <button
          type="button"
          className="vn-close"
          aria-label="Close voice note"
          onClick={() => {
            setPlaying(false);
            onClose();
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}

const styles = `
[data-inlay="voice-note"] {
  --vn-paper: light-dark(#f7f6f5,#202022);
  --vn-ink: light-dark(#222126,#f2f0ef);
  display:grid;
  grid-template-columns:32px minmax(0,1fr) max-content 39px;
  align-items:center;
  gap:7px;
  width:min(344px,100%);
  min-width:0;
  padding:6px 9px 6px 6px;
  box-sizing:border-box;
  background:var(--vn-paper);
  color:var(--vn-ink);
  border:1px solid light-dark(#c9c6c3,#555558);
  border-radius:32px;
  position:relative;
  box-shadow:0 4px 20px #0001;
  font:12px/1.35 system-ui,sans-serif;
  color-scheme:light dark;
}
[data-inlay="voice-note"] button { border:0; color:inherit; font:inherit; cursor:pointer; }
[data-inlay="voice-note"] button:active { transform:scale(.95); }
[data-inlay="voice-note"] button:focus-visible,
[data-inlay="voice-note"] .vn-wave:has(input:focus-visible) { outline:2px solid currentColor; outline-offset:2px; }
  @media (prefers-reduced-motion:no-preference) {
    [data-inlay="voice-note"] :is(.vn-play,.vn-speed) { transition:scale .2s cubic-bezier(.2,.9,.35,1.35); }
    [data-inlay="voice-note"] :is(.vn-play,.vn-speed):hover { scale:1.06; }
    [data-inlay="voice-note"] :is(.vn-play,.vn-speed):active { scale:.92; }
  }

[data-inlay="voice-note"] .vn-play { display:grid; place-items:center; width:32px; height:32px; padding:0; border-radius:50%; background:var(--vn-ink); color:var(--vn-paper); }
[data-inlay="voice-note"] .vn-play svg { display:block; width:16px; height:16px; }
[data-inlay="voice-note"] .vn-play[aria-label="Play animation"] svg { translate:1px 0; }
[data-inlay="voice-note"] .vn-wave { display:grid; grid-template-columns:repeat(38,minmax(0,1fr)); align-items:center; min-width:0; height:30px; position:relative; }
[data-inlay="voice-note"] .vn-wave > span { display:grid; justify-items:center; min-width:0; gap:1.3px; }
[data-inlay="voice-note"] .vn-wave i { width:min(2px,100%); height:2px; border-radius:50%; background:currentColor; transition:opacity .14s; }
[data-inlay="voice-note"] .vn-wave [data-front=true] { animation:inlay-voice-bob .46s ease-in-out infinite alternate; }
[data-inlay="voice-note"] input { position:absolute; inset:-7px 0; height:44px; width:100%; padding:0; margin:0; opacity:0; cursor:pointer; }
[data-inlay="voice-note"] .vn-time {
  display:flex;
  align-items:center;
  justify-content:flex-end;
  gap:4px;
  min-width:62px;
  white-space:nowrap;
  font-variant-numeric:tabular-nums;
  line-height:1.25;
}
[data-inlay="voice-note"] .vn-total { opacity:.62; line-height:1.25; }
[data-inlay="voice-note"] .vn-roll { font-variant-numeric:tabular-nums; display:inline-flex; vertical-align:middle; height:1.25em; line-height:1.25; overflow:hidden; }
[data-inlay="voice-note"] .vn-digit { display:block; width:1ch; height:1.25em; overflow:hidden; }
[data-inlay="voice-note"] .vn-digit > span { display:flex; flex-direction:column; align-items:center; /* Portfolio spring, 380 stiffness, 34 damping, 0.8 mass, sampled every 10 ms. */ transition:transform .4s linear(0.0, 0.02064, 0.07187, 0.14115, 0.21954, 0.30087, 0.38099, 0.45723, 0.52799, 0.59245, 0.6503, 0.70159, 0.74663, 0.78584, 0.81973, 0.84884, 0.87369, 0.89481, 0.91267, 0.92771, 0.94033, 0.95088, 0.95967, 0.96697, 0.97302, 0.97801, 0.98213, 0.9855, 0.98827, 0.99053, 0.99237, 0.99387, 0.99509, 0.99607, 0.99687, 0.99751, 0.99802, 0.99844, 0.99877, 0.99903, 0.99924); }
[data-inlay="voice-note"] .vn-digit > span > span { flex:0 0 1.25em; line-height:1.25; }
[data-inlay="voice-note"] .vn-speed { display:grid; place-items:center; height:26px; padding:0; border-radius:20px; background:color-mix(in srgb,currentColor 8%,transparent); }
[data-inlay="voice-note"] .vn-close { position:absolute; top:-11px; left:-7px; width:22px; height:22px; border-radius:50%; background:var(--vn-paper); }
@keyframes inlay-voice-bob { from { transform:scaleY(.58); } to { transform:scaleY(1.13); } }
@media (prefers-reduced-motion:reduce) {
  [data-inlay="voice-note"] *,[data-inlay="voice-note"] .vn-wave [data-front=true] { animation:none; transition:none; }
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
