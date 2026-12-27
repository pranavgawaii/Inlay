"use client";

import { useEffect, useRef } from "react";

type CalendarData = { end: string; counts: number[] };
type Lookup = (username: string) => Promise<CalendarData>;

export type ContributionHeatmapProps = {
  activity?: CalendarData & { username: string };
  loadActivity?: Lookup;
  className?: string;
  color?: "Green" | "Blue" | "Purple" | "Orange" | "Red";
  counts?: number[];
  username?: string;
  initialWeeks?: 20 | 36 | 53;
  onSelect?: (day: number, count: number) => void;
};

const dayInMs = 86400000;
const dayLabel = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthLabel = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});
const weekdays = ["", "Mon", "", "Wed", "", "Fri", ""];

export function ContributionHeatmap({
  className,
  color = "Green",
  counts,
  username,
  activity,
  loadActivity,
  initialWeeks,
  onSelect,
}: ContributionHeatmapProps) {
  const root = useRef<HTMLDivElement>(null);
  const callback = useRef(onSelect);
  callback.current = onSelect;
  useEffect(
    () =>
      connectHeatmap(
        root.current!,
        counts,
        (day, count) => callback.current?.(day, count),
        activity,
        loadActivity,
        username,
      ),
    [counts, activity, loadActivity, username],
  );

  return (
    <div
      ref={root}
      data-inlay="contribution-heatmap"
      data-color={color}
      className={className}
    >
      <style>{styles}</style>
      <section className="heatmap-panel" aria-label="Contribution heatmap">
        <div className="heatmap-heading">
          <div className="identity">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.12-3.04 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.64 1.58.24 2.75.12 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.15c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .7Z" />
            </svg>
            <span data-owner />
          </div>
          <div className="lookup">
            <input
              aria-label="GitHub username"
              autoCapitalize="none"
              spellCheck={false}
              autoComplete="off"
              placeholder="GitHub username"
              maxLength={40}
            />
            <button type="button" data-search aria-label="Show contributions">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12h15m-6-6 6 6-6 6" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            className="toggle-search"
            aria-expanded="false"
            aria-label="Search GitHub users"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <g>
                <circle cx="10" cy="10" r="6.5" />
                <path d="m15 15 5 5" />
              </g>
              <path d="M6 6l12 12M6 18 18 6" />
            </svg>
          </button>
          <div className="atlas-range">
          <select
            defaultValue={initialWeeks ?? 53}
            aria-label="Contribution range"
          >
            <option value="53">Last year</option>
            <option value="20">20 weeks</option>
            <option value="36">36 weeks</option>
          </select>
          <svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          </div>
        </div>
        <span role="status" />
        <div className="metrics">
          <div>
            <strong data-total />
            Contributions
          </div>
          <div>
            <strong data-days />
            Active days
          </div>
          <div>
            <strong data-streak />
            Longest streak
          </div>
        </div>
        <div className="heatmap-scroll">
          <div className="heatmap-calendar">
            <div className="heatmap-months" aria-hidden="true" />
            <div className="heatmap-days" aria-hidden="true">
              {weekdays.map((day, index) => (
                <span key={index}>{day}</span>
              ))}
            </div>
            <div
              className="heatmap-cells"
              role="group"
              aria-label="Daily contributions"
            />
          </div>
        </div>
        <div className="heatmap-footer">
          <div className="summary">
            <output aria-live="polite" />
            <span data-week />
          </div>
          <div className="heatmap-legend" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((tone) => (
              <i data-tone={tone} key={tone} />
            ))}
            More
          </div>
        </div>
      </section>
    </div>
  );
}

// Only the public handle is sent to the provider. Override loadActivity for a private backend.
async function publicCalendar(username: string): Promise<CalendarData> {
  const response = await fetch(
    "https://github-contributions-api.jogruber.de/v4/" +
      encodeURIComponent(username) +
      "?y=last",
    {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!response.ok)
    throw new Error(response.status === 404 ? "missing" : "unavailable");
  const { contributions } = await response.json();
  if (!Array.isArray(contributions) || !contributions.length)
    throw new Error("missing");
  const end = contributions[contributions.length - 1].date;
  const counts = contributions.map(({ date, count }, i) => {
    if (
      Date.parse(date) !==
        Date.parse(end) - (contributions.length - 1 - i) * dayInMs ||
      !Number.isSafeInteger(count) ||
      count < 0
    )
      throw new Error("Invalid calendar");
    return count;
  });
  return { end, counts };
}

export function connectHeatmap(
  root: HTMLElement,
  counts?: number[],
  onSelect?: (day: number, count: number) => void,
  activity?: ContributionHeatmapProps["activity"],
  loadActivity: Lookup = publicCalendar,
  initialUsername?: string,
) {
  const range = root.querySelector("select")!;
  const months = root.querySelector(".heatmap-months")!;
  const cells = root.querySelector<HTMLDivElement>(".heatmap-cells")!;
  const total = root.querySelector("[data-total]")!;
  const output = root.querySelector("output")!;
  const weekInfo = root.querySelector("[data-week]")!;
  const input = root.querySelector("input")!;
  const search = root.querySelector<HTMLButtonElement>("[data-search]")!;
  const toggle = root.querySelector<HTMLButtonElement>(".toggle-search")!;
  function setSearch(open: boolean) {
    root.toggleAttribute("data-searching", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close search" : "Search GitHub users",
    );
    if (open) input.focus();
    else if (toggle.offsetWidth) toggle.focus();
  }
  function toggleSearch() {
    setSearch(!root.hasAttribute("data-searching"));
  }
  const status = root.querySelector('[role="status"]')!;
  const owner = root.querySelector("[data-owner]")!;
  let username =
    initialUsername?.trim().replace(/^@/, "") || activity?.username || "";
  let data = activity?.counts ?? counts ?? [];
  let latest = activity
    ? Date.parse(activity.end)
    : Math.floor(Date.now() / dayInMs) * dayInMs;
  let weekly: number[] = [];
  let idle = "";
  let generation = 0;
  input.value = "";

  async function lookup(refresh = false) {
    const request = ++generation;
    const name = refresh ? username : input.value.trim().replace(/^@/, "");
    if (name.length > 39 || !/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(name)) {
      status.textContent = "Invalid username";
      return;
    }
    status.textContent = "Loading…";
    try {
      const next = await loadActivity(name);
      if (request !== generation) return;
      const end = Date.parse(next.end);
      if (!Number.isFinite(end) || !Array.isArray(next.counts))
        throw new Error();
      status.textContent = "";
      if (
        refresh &&
        end === latest &&
        data.length === next.counts.length &&
        data.every((n, i) => n === next.counts[i])
      )
        return;
      if (!refresh && name === input.value.trim().replace(/^@/, ""))
        input.value = "";
      latest = end;
      if (!refresh && root.hasAttribute("data-searching")) setSearch(false);
      username = name;
      data = next.counts;
      selected = hovered = -1;
      paint();
    } catch (error) {
      if (request === generation)
        status.textContent =
          error instanceof Error && error.message === "missing"
            ? "User not found"
            : "Refresh failed";
    }
  }
  function submit(event: KeyboardEvent) {
    if (event.key === "Escape" && root.hasAttribute("data-searching")) {
      event.stopPropagation();
      setSearch(false);
    }
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      lookup();
    }
  }
  let buttons: HTMLButtonElement[] = [];
  let values: number[] = [];
  let selected = -1;
  let hovered = -1;
  let firstDay = latest;

  function readout() {
    const index = hovered >= 0 ? hovered : selected;
    weekInfo.textContent =
      index < 0 ? "" : weekly[Math.floor(index / 7)] + " that week";
    output.textContent =
      index < 0 ? idle : buttons[index].getAttribute("aria-label");
  }

  function select(index: number) {
    if (selected >= 0) buttons[selected].setAttribute("aria-pressed", "false");
    const previous = cells.querySelector<HTMLButtonElement>('[tabindex="0"]');
    if (previous) previous.tabIndex = -1;
    selected = index;
    const button = buttons[index];
    button.tabIndex = 0;
    button.setAttribute("aria-pressed", "true");
    readout();
    onSelect?.(index, values[index]);
  }

  function paint() {
    const weeks = Number(range.value);
    root.dataset.year = String(weeks === 53);
    const days = weeks * 7;
    const skipped = 6 - new Date(latest).getUTCDay();
    const previousDate = selected < 0 ? null : firstDay + selected * dayInMs;
    firstDay = latest - (days - skipped - 1) * dayInMs;
    selected =
      previousDate === null || previousDate < firstDay
        ? -1
        : (previousDate - firstDay) / dayInMs;
    hovered = -1;
    values = Array.from({ length: days - skipped }, (_, index) => {
      const value = data[data.length - (days - skipped) + index];
      return Number.isFinite(value) ? Math.max(0, Math.floor(value!)) : 0;
    });
    root.style.setProperty("--weeks", String(weeks));
    const sum = values.reduce((sum, value) => sum + value, 0);
    total.textContent = sum.toLocaleString("en");
    const activeDays = values.filter(Boolean).length;
    root.querySelector("[data-days]")!.textContent = String(activeDays);
    owner.textContent = username ? "@" + username : "Activity";
    let run = 0,
      best = 0;
    for (const count of values) {
      run = count ? run + 1 : 0;
      best = Math.max(best, run);
    }
    weekly = Array.from({ length: weeks }, (_, i) =>
      values.slice(i * 7, i * 7 + 7).reduce((sum, n) => sum + n, 0),
    );
    root.querySelector("[data-streak]")!.textContent =
      best + (best === 1 ? " day" : " days");
    idle = dayLabel.format(firstDay) + " – " + dayLabel.format(latest);
    const positive = values.filter(Boolean).sort((a, b) => a - b);
    const levels = [0.25, 0.5, 0.75].map(
      (q) => positive[Math.floor((positive.length - 1) * q)],
    );
    const labels: HTMLElement[] = [];
    let previousMonth = -1;
    for (let column = 0; column < weeks; column++) {
      const date = new Date(firstDay + column * 7 * dayInMs);
      const month = date.getUTCMonth();
      if (month === previousMonth) continue;
      previousMonth = month;
      if (column > weeks - 3) break;
      if (column > 0 && column < 3) labels.pop();
      const label = document.createElement("span");

      label.style.gridColumn = String(column + 1);
      label.textContent = monthLabel.format(date);
      labels.push(label);
    }
    months.replaceChildren(...labels);
    buttons = values.map((value, index) => {
      const button = document.createElement("button");
      const date = dayLabel.format(firstDay + index * dayInMs);
      button.type = "button";
      button.className = "cell";
      button.dataset.index = String(index);
      button.dataset.tone = String(
        value === 0 ? 0 : 1 + levels.filter((level) => value > level).length,
      );
      button.tabIndex = index === Math.max(0, selected) ? 0 : -1;
      button.setAttribute("aria-pressed", String(index === selected));
      button.setAttribute(
        "aria-label",
        `${value} ${value === 1 ? "contribution" : "contributions"} on ${date}`,
      );
      return button;
    });
    for (const [index, button] of buttons.entries()) {
      button.style.setProperty(
        "--cell-delay",
        `${Math.floor(index / 7) * 9}ms`,
      );
    }
    cells.replaceChildren(...buttons);
    const scroll = root.querySelector(".heatmap-scroll")!;
    scroll.scrollLeft = scroll.scrollWidth;
    readout();
  }

  function indexOf(event: Event) {
    return Number(
      (event.target as Element).closest<HTMLButtonElement>(".cell")?.dataset
        .index ?? -1,
    );
  }

  function click(event: MouseEvent) {
    const index = indexOf(event);
    if (index < 0) return;
    hovered = -1;
    if (index === selected) clearSelection();
    else select(index);
  }

  function clearSelection() {
    if (selected >= 0) buttons[selected].setAttribute("aria-pressed", "false");
    selected = hovered = -1;
    readout();
  }

  function move(event: PointerEvent) {
    const index = indexOf(event);
    if (hovered === index) return;
    hovered = index;
    readout();
  }

  function leave() {
    hovered = -1;
    readout();
  }

  function navigate(event: KeyboardEvent) {
    const index = indexOf(event);
    if (index < 0) return;
    if (event.key === "Escape" && selected >= 0) {
      event.stopPropagation();
      clearSelection();
      return;
    }
    const offsets: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      hovered = -1;
      select(event.key === "Home" ? 0 : buttons.length - 1);
      buttons[selected].focus();
      return;
    }
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    if ((offset === -1 && index % 7 === 0) || (offset === 1 && index % 7 === 6))
      return;
    const next = index + offset;
    if (next < 0 || next >= buttons.length) return;
    hovered = -1;
    select(next);
    buttons[next].focus();
  }

  range.addEventListener("change", paint);
  cells.addEventListener("click", click);
  cells.addEventListener("pointermove", move);
  cells.addEventListener("pointerleave", leave);
  cells.addEventListener("keydown", navigate);
  paint();
  const runSearch = () => lookup();
  toggle.addEventListener("click", toggleSearch);
  search.addEventListener("click", runSearch);
  input.addEventListener("keydown", submit);
  if (username) lookup(true);

  return () => {
    generation++;
    toggle.removeEventListener("click", toggleSearch);
    search.removeEventListener("click", runSearch);
    input.removeEventListener("keydown", submit);
    range.removeEventListener("change", paint);
    cells.removeEventListener("click", click);
    cells.removeEventListener("pointermove", move);
    cells.removeEventListener("pointerleave", leave);
    cells.removeEventListener("keydown", navigate);
  };
}

const styles = String.raw`
@scope ([data-inlay="contribution-heatmap"]) {
 :scope {display:grid;place-items:center;width:100%;container-type:inline-size;font:500 13px/1.25 Syne,system-ui,sans-serif}
 * {box-sizing:border-box}
 .heatmap-panel {
   --gap:clamp(2px,.4cqi,3px);
   --muted:light-dark(#535961,#c0c5cb);
   --accent:light-dark(#126c3a,#63d889);
   --low:light-dark(#abebb4,#103d25);
   --medium:light-dark(#56cf72,#006d32);
   --high:light-dark(#28a34d,#26a641);
   --peak:light-dark(#137437,#50df70);
   color-scheme:var(--inlay-theme, light dark);
   width:min(87cqi,760px);
   color:var(--muted);
 }
 :scope[data-color="Blue"] .heatmap-panel {
   --accent:light-dark(#185ab8,#84b9ff);
   --low:light-dark(#bcdcff,#13375e);
   --medium:light-dark(#78baff,#175a9b);
   --high:light-dark(#3988ec,#2685e1);
   --peak:light-dark(#145cbd,#7ac2ff);
 }
 :scope[data-color="Purple"] .heatmap-panel {
   --accent:light-dark(#6041ad,#ccb9ff);
   --low:light-dark(#cfc1f4,#504368);
   --medium:light-dark(#af94ef,#7861a5);
   --high:light-dark(#8863d0,#a28adf);
   --peak:light-dark(#5931ae,#dbcaff);
 }
 :scope[data-color="Orange"] .heatmap-panel {
   --accent:light-dark(#994313,#ffb573);
   --low:light-dark(#ffd5a3,#542c16);
   --medium:light-dark(#ffaa56,#95431c);
   --high:light-dark(#ea7825,#da7026);
   --peak:light-dark(#ac480b,#ffae52);
 }
 :scope[data-color="Red"] .heatmap-panel {
   --accent:light-dark(#ac2347,#ff8898);
   --low:light-dark(#ffbdc6,#561d30);
   --medium:light-dark(#ff8996,#91243c);
   --high:light-dark(#e64765,#d34458);
   --peak:light-dark(#b01c42,#ff8490);
 }
 .heatmap-heading,.heatmap-footer,.heatmap-legend,.identity,.lookup,.summary {display:flex;align-items:center;gap:8px}
 .heatmap-heading,.heatmap-footer,.identity {justify-content:space-between}
 .lookup,select {background:light-dark(#fff,#252527);color:light-dark(#151518,#fafafa);border:1px solid light-dark(#dedee1,#38383c);border-radius:11px;height:40px;font:inherit}
 .lookup {padding:0 4px 0 12px;min-width:0;width:280px}
 .lookup:focus-within {border-color:var(--accent)}
 .lookup input {color:inherit;font:inherit;background:none;outline:none;min-width:0;width:100%;padding:0;border:0}
 .lookup svg {width:18px;height:18px;flex:none}
 .lookup button {padding:5px;border:0;border-radius:7px;background:var(--accent);color:light-dark(white,#08170e);cursor:pointer}
 .lookup button:hover {filter:brightness(1.1)}
 .lookup button svg {display:block}
 .atlas-range {position:relative;display:grid;flex:none}
 .atlas-range svg {pointer-events:none;position:absolute;right:11px;top:50%;transform:translateY(-50%);opacity:.76}
 select {appearance:none;padding:0 34px 0 13px;cursor:pointer}
 select:is(:hover,:focus-visible) {border-color:var(--accent)}
 select:focus-visible {outline:2px solid var(--accent);outline-offset:2px}
 .heatmap-panel {position:relative}
 .identity {min-width:0;margin-right:auto;font-size:16px;color:light-dark(#18181a,#fafafa)}
 .identity svg {width:22px;flex:none}
 .lookup[hidden] {display:none}
 .lookup input::placeholder {color:var(--muted)}
 [role=status] {position:absolute;right:0;margin-top:3px;font-size:11px}
 .toggle-search {display:none;place-items:center;padding:0;background:none;border:0;color:inherit;cursor:pointer;width:36px;height:36px;border-radius:10px;flex:none}
 .toggle-search:hover {color:var(--accent)}
 .toggle-search[aria-expanded=false] svg>path,.toggle-search[aria-expanded=true] g {display:none}
 [data-owner] {overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 [role=status] {flex:none;color:var(--accent)}
 .metrics {display:grid;grid-template-columns:repeat(3,1fr);margin:24px 0;gap:10px}
 .metrics div {display:grid;gap:5px}
 .metrics div+div {border-left:1px solid light-dark(#ddd,#39393a);padding-left:16%}
 strong {font:600 clamp(18px,4cqi,32px)/1.05 Syne,system-ui,sans-serif;color:light-dark(#17171a,#fafafa);font-variant-numeric:tabular-nums;letter-spacing:-.04em}
 [data-total],[data-week] {color:var(--accent)}
 .heatmap-days {text-align:right}
 .heatmap-legend i,.cell {border-radius:0}
 option {color:CanvasText;background:Canvas}
 .heatmap-scroll {overflow:auto;scrollbar-width:thin;padding:6px 3px}
 .heatmap-calendar {min-width:calc(26px + var(--weeks)*11px);display:grid;grid-template-columns:32px 1fr;gap:8px;align-items:stretch}
 .heatmap-months,.heatmap-cells {display:grid;grid-column:2;grid-template-columns:repeat(var(--weeks),minmax(0,1fr));gap:var(--gap)}
 .heatmap-months,.heatmap-days,.heatmap-footer {font:500 13px/1.25 Syne,system-ui,sans-serif;font-variant-numeric:tabular-nums}
 .heatmap-months span {width:0;overflow:visible}
 .heatmap-days,.heatmap-cells {grid-template-rows:repeat(7,1fr);gap:var(--gap)}
 .heatmap-days {line-height:0;font-size:11px;display:grid;align-items:center;grid-column:1}
 .heatmap-cells {grid-auto-flow:column}
 [data-tone] {background:light-dark(#e8ebef,#272c32);border-radius:2px}
 [data-tone="1"] {background:var(--low)}
 [data-tone="2"] {background:var(--medium)}
 [data-tone="3"] {background:var(--high)}
 [data-tone="4"] {background:var(--peak)}
 .cell {appearance:none;border:none;min-width:0;width:100%;padding:0;aspect-ratio:1;max-height:clamp(9px,7svh,22px);cursor:pointer}
 .cell:is(:hover,:focus-visible,[aria-pressed=true]) {outline:1.5px solid light-dark(#27143c,#fff);outline-offset:1px;z-index:1}
 .heatmap-footer {margin-top:8px;min-height:18px}
 .heatmap-legend {gap:4px}
 .heatmap-legend i {width:10px;height:10px}
 :scope[data-year=true] .heatmap-calendar {min-width:0}
 .heatmap-scroll {padding-inline:2px}
 .heatmap-months span {white-space:nowrap}
 @container (max-width:760px) {
  .heatmap-panel {width:90cqi;--gap:2px}
  .heatmap-heading {gap:6px}
  .identity {font-size:15px}
  .identity svg {width:20px}
  .toggle-search {display:grid}
  .lookup {display:none;width:auto;flex:1}
  :scope[data-searching] .lookup {display:flex}
  :scope[data-searching] :is(.identity,.atlas-range) {display:none}
  select,.lookup {height:36px;font-size:13px}
  .metrics {margin:20px 0;gap:0;font-size:12px}
  .metrics div+div {padding-left:12%}
  strong {font-size:clamp(17px,4.4cqi,25px)}
  .heatmap-months,.heatmap-footer {font-size:11px}
  .heatmap-days {font-size:10px}
  .heatmap-calendar {grid-template-columns:25px 1fr;gap:8px}
  .heatmap-legend {font-size:0;gap:3px}
  .heatmap-legend i {width:8px;height:8px}
  .heatmap-footer {margin-top:6px}
  [role=status] {margin-top:2px}
 }
 @container (max-width:560px) {
  :scope[data-year=true] .heatmap-days {display:none}
  :scope[data-year=true] .heatmap-calendar {grid-template-columns:minmax(0,1fr)}
  :scope[data-year=true] :is(.heatmap-months,.heatmap-cells) {grid-column:1}
  :scope[data-year=true] .cell {aspect-ratio:auto;height:clamp(7px,2cqi,11px)}
  :scope[data-year=true] .heatmap-panel {--gap:1.5px}
 }
 @container (max-width:460px) {
  .heatmap-panel {width:91cqi}
  .identity {font-size:13px;gap:6px}
  .identity svg {width:17px}
  .metrics {font-size:11px}
  .metrics div+div {padding-left:8%}
  .heatmap-legend {display:none}
  :scope[data-year=true] .heatmap-months span:nth-child(even){display:none}
  :scope[data-year=true] .heatmap-panel {--gap:1px}
  select {padding-inline:9px 27px;font-size:12px}
  .atlas-range svg {right:7px}
 }
 @container (max-width:340px) {
  .metrics {font-size:10px}
  strong {font-size:16px}
  .heatmap-footer {font-size:10px}
  [data-week] {display:none}
 }
 @media(max-height:260px) {
  .metrics {margin:14px 0 9px;font-size:10px}
  strong {font-size:16px}
  .heatmap-footer {margin:0;font-size:10px}
  .heatmap-scroll {padding-block:3px}
  .heatmap-calendar {row-gap:4px}
  .cell {max-height:clamp(5px,calc((100svh - 163px)/7),14px)}
  .heatmap-days {font-size:9px}
  .lookup,select,.toggle-search {height:30px}
 }
 @media(prefers-reduced-motion:no-preference){
  .cell {animation:atlas-enter .24s ease-out var(--cell-delay) backwards;transition:scale .14s}
  .cell:hover {scale:1.06}

  @keyframes atlas-enter {from{opacity:0;transform:translateY(3px)}}
 }
}
`;
