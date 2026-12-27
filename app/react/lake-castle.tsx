"use client";
import * as React from "react";
type Pixel = (x: number, y: number, color: number, r?: number) => void;
const { sin, cos, sqrt } = Math;
const n = (i: number) => {
  const a = sin(i * 785.232 + 12.67) * 87563;
  return a - Math.floor(a);
};
const castleColors = "202746 434465 8a87a5 e8b78b fff1be";
function line(
  p: Pixel,
  x: number,
  y: number,
  a: number,
  b: number,
  color: number,
) {
  const steps = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) * 1.4));
  for (let i = 0; i <= steps; i++) {
    p(x + ((a - x) * i) / steps, y + ((b - y) * i) / steps, color, 0.8);
  }
}

const towers = [
  [-58, 9, 10, 24],
  [55, 8, 8, 22],
  [-34, 10, -10, 34],
  [29, 8, -2, 31],
  [-12, 13, -20, 43],
  [9, 10, 5, 26],
  [-47, 7, 21, 23],
  [42, 9, 23, 27],
];

function polygon(
  ctx: CanvasRenderingContext2D,
  points: number[][],
  fill: string,
) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function studioCastle(
  stone: HTMLCanvasElement,
  lights: HTMLCanvasElement,
  snowfield: HTMLCanvasElement,
  scene: HTMLElement,
  toggle: HTMLButtonElement,
  animated = true,
) {
  const base = stone.getContext("2d");
  const overlay = lights.getContext("2d");
  const snow = snowfield.getContext("2d");
  if (!base || !overlay || !snow) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let palette: string[] = [];
  let snowy = false;
  let wind = 1;
  let windTarget = 1;
  let visible = false;
  let time = 0;
  let frame = 0;
  let previous = 0;
  const flakes = Array.from({ length: 164 }, (_, i) => ({
    x: 0,
    y: 0,
    round: 0,
    phase: n(i + 701) * Math.PI * 2,
    depth: [0.26, 0.59, 1][i % 3],
    size: 0.55 + n(i + 2081) * 0.66,
  }));

  const starPositions = [
    [-112, -39, 2],
    [-81, -60, 1.55],
    [103, -53, 2.15],
  ];
  const roofColumns = Array.from({ length: 151 }, (_, i) => {
    const x = i - 75;
    let y = Infinity;
    for (const [center, w, eave, height] of towers) {
      const slope = Math.abs(x - center) / (w * 1.17);
      if (slope <= 1) y = Math.min(y, eave - height + slope * (height + 1));
    }
    return { x, y, powder: 0 };
  });
  const ridgelines = [
    [
      [-143, 57],
      [-132, 53],
      [-110, 51],
      [-92, 54],
      [-75, 56],
    ],
    [
      [-102, 49],
      [-84, 43],
      [-59, 36],
      [-32, 32],
      [0, 31],
      [33, 34],
      [63, 37],
      [85, 44],
      [103, 50],
    ],
    [
      [81, 55],
      [102, 50],
      [121, 52],
      [142, 57],
    ],
  ];
  const groundColumns = Array.from({ length: 287 }, (_, i) => {
    const x = i - 143;
    let y = Infinity;
    for (const ridge of ridgelines) {
      for (let j = 1; j < ridge.length; j++) {
        const [left, top] = ridge[j - 1];
        const [right, bottom] = ridge[j];
        if (x >= left && x <= right) {
          y = Math.min(y, top + ((x - left) / (right - left)) * (bottom - top));
        }
      }
    }
    return { x, y, powder: 0 };
  });
  function groundAt(x: number) {
    return groundColumns[Math.round(x + 143)];
  }
  const surfaces = [roofColumns, groundColumns];

  const rooftopFlakes = Array.from({ length: 68 }, (_, i) => ({
    x: (n(i + 3611) - 0.5) * 148,
    y: -82 - n(i + 4117) * 16,
    phase: n(i + 1082) * Math.PI * 2,
    speed: 24 + n(i + 5011) * 15,
    radius: 0.33 + n(i + 6007) * 0.39,
    rounds: 0,
    slide: 0,
    slideSpeed: 0,
  }));

  function roofAt(x: number) {
    return roofColumns[Math.round(x + 75)];
  }

  function recycle(flake: (typeof rooftopFlakes)[number], i: number) {
    flake.rounds++;
    flake.x = (n(i * 37 + flake.rounds * 113 + 617) - 0.5) * 282 - wind * 25;
    flake.y = -83 - n(i * 17 + flake.rounds * 79) * 49;
    flake.slide = 0;
    flake.slideSpeed = 0;
  }

  function slopeAt(x: number, y: number) {
    const left = roofAt(x - 1)?.y;
    const right = roofAt(x + 1)?.y;
    const dyLeft = left !== undefined && Math.abs(left - y) < 7 ? left - y : 0;
    const dyRight =
      right !== undefined && Math.abs(right - y) < 7 ? right - y : 0;
    return dyRight > dyLeft && dyRight > 0.4 ? 1 : dyLeft > 0.4 ? -1 : 0;
  }

  function deposit(surface: (typeof roofColumns)[number], roof: boolean) {
    const downhill = roof ? slopeAt(surface.x, surface.y) : 0;
    const sheltered = downhill * wind > 0.1;
    const retention = n(surface.x * 8 + 754) + (sheltered ? 0.2 : 0);
    const amount = roof ? (sheltered ? 0.63 : 0.39) : 0.31;
    const nearby = roof ? roofAt : groundAt;
    if (retention < 0.31 && surface.powder < 0.18) return;
    surface.powder = Math.min(2.7, surface.powder + amount);
    for (const offset of [-2, -1, 1, 2]) {
      const neighbor = nearby(surface.x + offset);
      if (neighbor && Math.abs(neighbor.y - surface.y) < Math.abs(offset) * 5) {
        const downwind = offset * wind > 0;
        neighbor.powder = Math.min(
          2.7,
          neighbor.powder + (downwind ? 0.25 : 0.1) / Math.abs(offset),
        );
      }
    }
  }

  function settleSnow(dt: number) {
    for (const [i, flake] of rooftopFlakes.entries()) {
      const roof = roofAt(flake.x);
      if (flake.slide > 0 && roof && Number.isFinite(roof.y)) {
        const nextX = flake.x + flake.slideSpeed * dt;
        const nextRoof = roofAt(nextX);
        if (
          !nextRoof ||
          !Number.isFinite(nextRoof.y) ||
          Math.abs(nextRoof.y - roof.y) > 6
        ) {
          recycle(flake, i);
          continue;
        }
        flake.x = nextX;
        flake.y = nextRoof.y - 0.42;
        const downhill = slopeAt(nextRoof.x, nextRoof.y);
        flake.slideSpeed += (downhill * 12 + wind * 3) * dt;
        flake.slide -= dt;
        if (flake.slide <= 0) {
          deposit(nextRoof, true);
          recycle(flake, i);
        }
        continue;
      }
      const before = flake.y;
      flake.x += (wind * 12 + sin(time * 0.85 + flake.phase) * 2.9) * dt;
      flake.y += flake.speed * dt;
      const hit = roofAt(flake.x);
      if (hit && before <= hit.y && flake.y >= hit.y) {
        const down = slopeAt(hit.x, hit.y);
        if (down && n(i + flake.rounds * 33 + 301) > 0.28) {
          flake.y = hit.y - 0.42;
          flake.slide = 0.23 + n(i + 302) * 0.36;
          flake.slideSpeed = down * (4 + n(i + 468) * 7);
        } else {
          deposit(hit, true);
          recycle(flake, i);
        }
      } else {
        const ground = groundAt(flake.x);
        if (ground && before <= ground.y && flake.y >= ground.y) {
          deposit(ground, false);
          recycle(flake, i);
        } else if (flake.y >= 74 || (hit && flake.y >= hit.y)) {
          recycle(flake, i);
        }
      }
    }
  }

  function paintSettledSnow(
    ctx: CanvasRenderingContext2D,
    columns: typeof roofColumns,
  ) {
    const still = reduced.matches;
    ctx.fillStyle = "#e5edf9";
    let patch: { x: number; y: number; depth: number }[] = [];
    function flush() {
      if (patch.length < 2) {
        patch = [];
        return;
      }
      const crest = patch.map(({ x, y, depth }) => [x, y - depth]);
      const foot = patch.map(({ x, y }) => [x, y + 0.24]);
      ctx.beginPath();
      ctx.moveTo(foot[0][0] - 0.4, foot[0][1]);
      for (const [i, point] of crest.entries()) {
        const next = crest[i + 1];
        if (next)
          ctx.quadraticCurveTo(
            point[0],
            point[1],
            (point[0] + next[0]) / 2,
            (point[1] + next[1]) / 2,
          );
        else ctx.lineTo(point[0] + 0.35, point[1] + 0.4);
      }
      for (const [x, y] of foot.reverse()) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      patch = [];
    }
    for (const roof of columns) {
      const depth = still
        ? n(Math.floor(roof.x / 5) + 840) > 0.45
          ? 0.48 + n(roof.x + 972) * 1.36
          : 0
        : roof.powder;
      const previous = patch.at(-1);
      if (!Number.isFinite(roof.y) || depth < 0.3) {
        flush();
        continue;
      }
      if (previous && Math.abs(roof.y - previous.y) > 7) flush();
      patch.push({ x: roof.x, y: roof.y, depth });
    }
    flush();
  }

  function brush(ctx: CanvasRenderingContext2D): Pixel {
    return (x, y, c, r = 1) => {
      ctx.fillStyle = palette[c];
      ctx.fillRect(x - r / 2, y - r / 2, r, r);
    };
  }

  function paintBase() {
    const ctx = base!;
    palette = castleColors
      .split(" ")
      .map((color) => "#" + color);
    ctx.setTransform(6, 0, 0, 6, stone.width / 2, stone.height / 2);
    ctx.clearRect(-160, -82, 320, 164);
    const dot = brush(ctx);

    // Tiny, fixed stars stay behind the castle and away from the water.
    for (let i = 0; i < 34; i++) {
      ctx.globalAlpha = 0.24 + n(i + 62) * 0.36;
      dot(
        (n(i + 32) - 0.5) * 244,
        -14 - n(i + 140) * 53,
        i % 7 === 0 ? 3 : 2,
        0.58 + n(i + 72) * 0.55,
      );
    }
    ctx.globalAlpha = 1;

    {
      // Restore the original stippled moon behind the right-hand towers.
      const moonX = 32;
      const moonY = -28;
      const radius = 29;
      ctx.fillStyle = "#e8b78b";
      ctx.globalAlpha = 0.68;
      ctx.beginPath();
      ctx.arc(moonX, moonY, radius - 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      const count = Math.ceil(radius * radius * 1.52);
      for (let i = 0; i < count; i++) {
        const angle = i * 2.39996;
        const distance = radius * sqrt(i / count);
        const crater = n(i + 9407) < 0.16;
        ctx.globalAlpha = crater ? 0.29 : 1;
        dot(
          moonX + distance * cos(angle),
          moonY + distance * sin(angle),
          crater ? 2 : 3,
          (0.55 + n(i) * 0.63) * 1.75,
        );
      }
      ctx.globalAlpha = 1;
    }

    // Short strokes add texture to the low ground.
    for (let i = 0; i < 36; i++) {
      const x = (n(i + 6500) - 0.5) * 264;
      const y = 48 + n(i + 5530) * 22;
      const length = 5 + n(i + 6591) * 29;
      ctx.globalAlpha = 0.09 + n(i + 2524) * 0.12;
      ctx.fillStyle = palette[i % 5 === 0 ? 3 : 2];
      ctx.fillRect(x, y, length, 0.38 + n(i + 552) * 0.31);
    }
    ctx.globalAlpha = 0.66;
    polygon(
      ctx,
      [
        [-143, 57],
        [-132, 53],
        [-110, 51],
        [-92, 54],
        [-75, 56],
        [-105, 59],
      ],
      palette[0],
    );
    polygon(
      ctx,
      [
        [81, 55],
        [102, 50],
        [121, 52],
        [142, 57],
        [127, 60],
        [102, 57],
      ],
      palette[0],
    );
    ctx.globalAlpha = 1;

    polygon(
      ctx,
      [
        [-102, 49],
        [-84, 43],
        [-59, 36],
        [-32, 32],
        [0, 31],
        [33, 34],
        [63, 37],
        [85, 44],
        [103, 50],
      ],
      palette[0],
    );
    for (let i = 0; i < 910; i++) {
      const x = (n(i + 202) - 0.5) * 195,
        y = 33 + n(i + 274) * 18;
      if (y > 33 + Math.abs(x) * 0.14) dot(x, y, i % 2, 0.6 + n(i + 48) * 0.8);
    }

    for (const [x, w, y, h] of towers) {
      const roof = w * 1.17;
      const tip = y - h;
      // Opaque walls and roofs close the gaps while retaining dither on top.
      ctx.fillStyle = palette[0];
      ctx.fillRect(x - w, y, w * 2, 39 - y);
      ctx.fillStyle = palette[1];
      ctx.fillRect(x - w, y, w * 0.72, 39 - y);
      polygon(
        ctx,
        [
          [x - roof, y + 1],
          [x, tip],
          [x + roof, y + 1],
        ],
        palette[0],
      );
      polygon(
        ctx,
        [
          [x - roof, y + 1],
          [x, tip],
          [x - w * 0.19, y + 1],
        ],
        palette[1],
      );
      for (let i = 0; i < 580; i++) {
        const k = i + (x + 60) * 49;
        const dx = (n(k + 31) * 2 - 1) * w;
        const height = n(k + 290);
        const ry = n(k + 87);
        const rx = (n(k + 187) * 2 - 1) * roof * ry;
        dot(
          x + dx,
          y + 0.4 + height * (37 - y),
          dx < -w * 0.35 ? 2 : 1,
          0.38 + n(k + 200) * 0.83,
        );
        if (i < 260)
          dot(x + rx, tip + ry * h, rx < 0 ? 2 : 1, 0.35 + n(k + 48) * 0.65);
      }
      ctx.globalAlpha = 0.65;
      line(dot, x - roof, y, x + roof, y, 2);
      line(dot, x, tip - 4, x, tip, 2);
      for (let i = 0; i < 38; i++) {
        const key = i + (x + 60) * 67;
        const position = n(key + 14);
        ctx.globalAlpha = 0.24 + n(key + 88) * 0.37;
        dot(
          x + roof * position,
          tip + (h + 1) * position,
          i % 7 === 0 ? 3 : 2,
          0.48,
        );
      }
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < 810; i++) {
      const d = n(i + 22),
        x = (n(i + 199) - 0.5) * (207 - 100 * d);
      ctx.globalAlpha = (1 - d) * 0.46;
      dot(
        x,
        51 + d * 17,
        Math.abs(x - 32) < 11 ? 3 : 1,
        0.3 + n(i + 667) * 0.58,
      );
    }
    ctx.globalAlpha = 1;
    paintLight();
  }

  function paintLight() {
    const ctx = overlay!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lights.width, lights.height);
    ctx.setTransform(4, 0, 0, 4, lights.width / 2, lights.height / 2);
    const dot = brush(ctx);
    const ambient = animated ? time : 0;
    for (const [x, w, y] of towers) {
      for (let row = y + 5; row < 27; row += 9) {
        for (const side of [-1, 1]) {
          const windowX = x + side * Math.min(w * 0.55, 4);
          const seed = x * 47 + row * 11 + side;
          // Each window dims independently, holds briefly, then relights.
          const period = 3.8 + n(seed + 41) * 4;
          const cycle = (ambient / period + n(seed)) % 1;
          const fade = Math.min(1, Math.max(0, (Math.abs(cycle - 0.5) - 0.065) / 0.065));
          const lit = animated && !reduced.matches ? fade * fade * (3 - 2 * fade) : 1;
          const shimmer = 0.04 + lit * (0.87 + 0.09 * sin(ambient * 3 + seed));
          ctx.globalAlpha = 0.29 * shimmer;
          ctx.fillStyle = palette[3];
          ctx.fillRect(windowX - 1.3, row - 0.45, 2.6, 4.2);
          ctx.globalAlpha = shimmer;
          ctx.fillStyle = palette[4];
          ctx.fillRect(windowX - 0.66, row, 1.32, 3.3);
        }
      }
    }
    for (let i = 0; i < 180; i++) {
      const d = n(i + 21),
        x = (n(i + 485) - 0.5) * (218 - 105 * d);
      ctx.globalAlpha = (1 - d) * (0.35 + 0.22 * sin(i + ambient));
      dot(
        x + sin(d * 7 + ambient) * 2,
        51 + d * 16,
        i % 6 === 0 ? 3 : 1,
        0.6 + n(i + 99) * 0.77,
      );
    }
    for (const [i, [x, y, r]] of starPositions.entries()) {
      const twinkle = 0.66 + 0.33 * sin(ambient * 2 + i * 1.8);
      ctx.globalAlpha = twinkle;
      line(dot, x - r * twinkle, y, x + r * twinkle, y, 4);
      line(dot, x, y - r * 1.4 * twinkle, x, y + r * 1.4 * twinkle, 4);
      dot(x, y, 4, 1.25);
    }
    if (snowy) {
      const still = reduced.matches;
      ctx.globalAlpha = 0.88;
      for (const columns of surfaces) paintSettledSnow(ctx, columns);
      if (!still) {
        for (const flake of rooftopFlakes) {
          const roof = roofAt(flake.x);
          if (
            flake.y < -80 ||
            flake.y >= Math.min(roof?.y ?? Infinity, groundAt(flake.x)?.y ?? 74)
          )
            continue;
          ctx.globalAlpha = 0.57;
          ctx.fillStyle = "#eef4ff";
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    paintSnow();
  }

  function advanceSnow(dt: number) {
    wind += (windTarget - wind) * (1 - Math.exp(-dt * 3.6));
    const width = snowfield.width;
    const height = snowfield.height;
    for (const [i, flake] of flakes.entries()) {
      const sway = sin(time * (0.7 + flake.depth * 0.23) + flake.phase) * 9;
      flake.x += (wind * (26 + flake.depth * 37) + sway) * dt;
      flake.y += (21 + flake.depth * 44) * dt;
      if (flake.x < -20 || flake.x > width + 20 || flake.y > height + 20) {
        flake.round++;
        const seed = i * 101 + flake.round * 67;
        const sideEntry = n(seed + 2) < 0.37;
        flake.x = sideEntry
          ? wind >= 0
            ? -15
            : width + 15
          : n(seed + 3) * width;
        flake.y = sideEntry
          ? n(seed + 4) * height * 0.72
          : -14 - n(seed + 5) * 42;
      }
    }
    settleSnow(dt);
  }

  function paintSnow() {
    const ctx = snow!;
    const { width, height } = snowfield;
    ctx.clearRect(0, 0, width, height);
    if (!snowy) return;
    ctx.fillStyle = "#f1f5fb";
    for (const flake of flakes) {
      const edge = Math.max(
        0,
        Math.min(
          1,
          flake.y / 36,
          (height - flake.y) / 34,
          flake.x / 30,
          (width - flake.x) / 30,
        ),
      );
      if (!edge) continue;
      ctx.globalAlpha = (0.29 + flake.depth * 0.46) * edge;
      ctx.beginPath();
      ctx.arc(
        flake.x,
        flake.y,
        (flake.size + flake.depth * 1.55) * 0.62,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function pointWind(event: PointerEvent) {
    if (!snowy || reduced.matches) return;
    const bounds = scene.getBoundingClientRect();
    const offset = (event.clientX - bounds.left) / bounds.width;
    if (offset < 0.45) windTarget = 1;
    else if (offset > 0.55) windTarget = -1;
  }

  function keyWind(event: KeyboardEvent) {
    if (!snowy || reduced.matches) return;
    if (event.key === "ArrowLeft") windTarget = -1;
    else if (event.key === "ArrowRight") windTarget = 1;
    else return;
    event.preventDefault();
  }

  function tick(now: number) {
    if (previous) {
      const delta = Math.min(0.06, (now - previous) / 1000);
      time += delta;
      if (snowy) advanceSnow(delta);
    }
    previous = now;
    paintLight();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!(animated || snowy) || !visible || document.hidden || reduced.matches)
      return;
    frame = requestAnimationFrame(tick);
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(lights);
  const motionChanged = () => {
    paintLight();
    sync();
  };
  reduced.addEventListener("change", motionChanged);
  scene.addEventListener("pointermove", pointWind);
  scene.addEventListener("pointerdown", pointWind);
  toggle.addEventListener("keydown", keyWind);
  document.addEventListener("visibilitychange", sync);
  paintBase();
  return {
    setSnow(next: boolean) {
      if (next && !snowy) {
        wind = windTarget = 1;
        flakes.forEach((flake, i) => {
          flake.x = n(i + 901) * snowfield.width;
          flake.y = n(i + 1190) * snowfield.height;
          flake.round = 0;
        });
        rooftopFlakes.forEach((flake, i) => {
          flake.x = (n(i + 3611) - 0.5) * 282 - 25;
          flake.y = -82 - n(i + 4117) * 16;
          flake.rounds = 0;
          flake.slide = 0;
          flake.slideSpeed = 0;
        });
      }
      if (!next) {
        for (const columns of surfaces)
          for (const surface of columns) surface.powder = 0;
      }
      snowy = next;
      paintLight();
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      view.disconnect();
      reduced.removeEventListener("change", motionChanged);
      scene.removeEventListener("pointermove", pointWind);
      scene.removeEventListener("pointerdown", pointWind);
      toggle.removeEventListener("keydown", keyWind);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}

export type CastleProps = { className?: string; animated?: boolean };
export function Castle({ className, animated = true }: CastleProps) {
  const stone = React.useRef<HTMLCanvasElement>(null),
    lights = React.useRef<HTMLCanvasElement>(null),
    snowfall = React.useRef<HTMLCanvasElement>(null);
  const container = React.useRef<HTMLDivElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const [snowing, setSnowing] = React.useState(false);
  const weather = React.useRef<ReturnType<typeof studioCastle>>(undefined);
  React.useEffect(() => {
    const scene = studioCastle(
      stone.current!,
      lights.current!,
      snowfall.current!,
      container.current!,
      toggle.current!,
      animated,
    );
    weather.current = scene;
    return () => {
      scene?.dispose();
      weather.current = undefined;
    };
  }, [animated]);
  React.useEffect(() => weather.current?.setSnow(snowing), [animated, snowing]);
  return (
    <div data-inlay="lake-castle" className={className} ref={container}>
      <style>{styles}</style>
      <div className="inlay-content">
        <div role="img" aria-label="Pixel-art castle on a ridge">
          <canvas ref={stone} width={1920} height={984} />
          <canvas className="lights" ref={lights} width={1280} height={656} />
        </div>
      </div>
      <canvas
        ref={snowfall}
        className="snowfield"
        width={1100}
        height={620}
        aria-hidden="true"
      />
      <button
        ref={toggle}
        className="castle-weather"
        data-gallery-interactive=""
        type="button"
        aria-pressed={snowing}
        aria-label="Snowfall"
        title={snowing ? "Stop snow" : "Start snow"}
        onClick={() => setSnowing((value) => !value)}
      >
        <svg viewBox="0 0 24 28" aria-hidden="true">
          <path fill="#aa8053" d="M10.4 22.4h3.2V27h-3.2z" />
          <path
            fill="#46547a"
            d="M8.2 16.6h7.6l5.4 6.7c.4.5.1 1.2-.6 1.2H3.4c-.7 0-1-.7-.6-1.2Z"
          />
          <path
            fill="#64769b"
            d="M10.3 11.4h3.4l5.4 6.6c.4.5.1 1.2-.6 1.2h-13c-.7 0-1-.7-.6-1.2Z"
          />
          <path
            fill="#96a8c6"
            d="M11.5 6.2c.3-.4.7-.4 1 0l4.2 6c.4.5 0 1.1-.6 1.1H7.9c-.6 0-1-.6-.6-1.1Z"
          />
          <path
            fill="#ffd689"
            d="m12 1.1.85 1.7 1.9.28-1.37 1.33.32 1.89L12 5.4l-1.7.9.32-1.89-1.37-1.33 1.9-.28Z"
          />
          <g className="tree-lights">
            <circle fill="#fff0c8" cx="10.5" cy="11.2" r=".96" />
            <circle fill="#ffbd72" cx="14.4" cy="16.1" r="1.1" />
            <circle fill="#fff0c8" cx="8.7" cy="17.3" r="1.06" />
            <circle fill="#ffe2a0" cx="6.8" cy="22.4" r="1.04" />
            <circle fill="#ffbd72" cx="12.2" cy="21.3" r=".94" />
            <circle fill="#fff0c8" cx="17.3" cy="22.1" r="1.12" />
          </g>
          <g className="tree-snow" fill="#f8f5ff">
            <path d="M8.2 11c1.4.3 2.2.5 3.8.1 1.1-.3 2.3-.3 3.9.1l.8 1.1c.3.5 0 1-.6 1H7.9c-.6 0-.9-.5-.6-1Z" />
            <path d="M6 16.6c1.8.3 3.7.8 5.5.3 1.8-.5 3.3.1 6.2-.2l1.4 1.3c.4.5.1 1.2-.6 1.2h-13c-.7 0-1-.7-.6-1.2Z" />
            <path d="M4.1 21.6c1.6.4 3.3.3 5.1 0 2.2-.4 3.4.2 5.2 0 1.7-.2 3.6-.4 5.4.2l1.4 1.5c.4.5.1 1.2-.6 1.2H3.4c-.7 0-1-.7-.6-1.2Z" />
          </g>
        </svg>
      </button>
    </div>
  );
}
export { Castle as LakeCastle, Castle as WinterCastle };
export type LakeCastleProps = CastleProps;
export type WinterCastleProps = CastleProps;

const styles = String.raw`
@scope ([data-inlay="lake-castle"]) {
  @media (prefers-reduced-motion:no-preference) {
    .castle-weather :is(.tree-lights,.tree-snow) { transition:opacity .32s ease; }
    .castle-weather svg { transform-origin:50% 95%; transition:rotate .28s ease,scale .28s ease; }
    .castle-weather:active svg { scale:.9; rotate:-8deg; }
  }

  :scope {
    position: relative;
    isolation:isolate;
    margin: 0;
    display: grid;
    place-items: center;
    min-height: 0px;
    background: #0b0c14;
    color-scheme: dark;
  }
  .inlay-content {
    position: relative;
    z-index:1;
    width: min(100%, 159svh, 790px);
  }
  canvas {
    display: block;
    width: 100%;
    height: auto;
  }
  .lights {
    position: absolute;
    inset: 0;
  }

  :scope {
    container-type: inline-size;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;
  }
  .inlay-content {
    max-width: 100%;
  }
  .snowfield { position:absolute; inset:0; height:100%; width:100%; pointer-events:none; z-index:0; }
  .castle-weather {
    z-index:2;
    position:absolute;
    inset:8px 8px auto auto;
    width:36px;
    height:36px;
    display:grid;
    place-items:center;
    padding:0;
    border:0;
    background:transparent;
    color:#a0bcb4;
    color-scheme:dark;
    border-radius:0;
    cursor:pointer;
  }
  .castle-weather svg { width:23px; height:27px; }
  .castle-weather:hover svg { transform:translateY(-1px); }
  .castle-weather .tree-snow { opacity:0; }
  .castle-weather[aria-pressed=true] .tree-lights { opacity:0; }
  .castle-weather[aria-pressed=true] .tree-snow { opacity:1; }
  @media(prefers-reduced-motion:reduce) { .castle-weather:hover svg {transform:none;} }
  .castle-weather:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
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
