const flakes: ReadonlyArray<readonly [x: number, radius: number]> = [
  [0, 2], [10, 1.5], [65, 2], [59, 1.5], [6, 2.2], [68, 1.5], [-3, 1.3], [61, 2.2], [16, 1.4]
];
const snow = flakes.map(([x, r]) => `<circle cx="${x}" r="${r}"/>`).join("");
export const holidayMark = `<span class="holiday-mark" aria-hidden="true">
    <svg viewBox="4 4 60 60" fill="none">
      <g class="snow" fill="currentColor">${snow}</g>
      <g class="sticks" fill="currentColor">
        <g>
          <path d="M8 46 33 8l9 6-25 38Z"/>
          <g class="santa-hat">
            <g transform="translate(36 12) rotate(26)">
              <path fill="#ed3048" d="M-16-3Q-11-28 5-28C15-29 23-19 25-9L19-8Q17-14 11-15L16-3Z"/>
              <path fill="#ae1633" d="M5-7Q12-12 10-20Q15-16 20-13L12-15 16-3Z"/>
              <path fill="#ff8079" d="M-11-9Q-7-23 4-24Q-3-21-6-10Z"/>
              <g fill="#fffaf7" stroke="#d5d4e0" stroke-width="1">
                <path d="M-19-3Q-19-8-14-8Q-1-10 14-8Q19-8 19-3V0Q19 5 14 5Q0 3-14 5Q-19 5-19 0Z"/>
                <circle cx="24" cy="-8" r="6.5"/>
              </g>
            </g>
          </g>
        </g>
        <path d="M21 49 48 21l8 8-27 28Z"/><path d="M36 51l19-12 5 9-19 12Z"/>
      </g>
    </svg>
  </span>`;
