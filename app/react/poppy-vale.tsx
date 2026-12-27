"use client";
import { useEffect, useRef } from "react";

export function PoppyVale({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => connectVale(ref.current!), []);
  return (
    <button
      type="button"
      ref={ref}
      data-inlay="poppy-vale"
      className={className}
      data-gallery-interactive
      aria-label="Poppy Vale, toggle dusk"
      aria-pressed="false"
      style={{
        display: "block",
        position: "relative",
        width: "100%",
        aspectRatio: "16/9",
        padding: 0,
        border: 0,
        overflow: "hidden",
        background: "#ffdfae",
        cursor: "pointer",
      }}
    >
      <canvas
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </button>
  );
}
export function connectVale(root: HTMLButtonElement) {
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const c = ctx;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let seed = 438;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Render the slow landscape separately from the stems that flex every frame.
  function layer(w: number, h: number) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el.getContext("2d")!;
  }
  const table = Float32Array.from({ length: 65536 }, random);
  function noise(x: number, y: number) {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      u = x - ix,
      v = y - iy;
    const a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    const i = (iy * 256 + ix) & 65535;
    return (
      (1 - b) * (table[i] * (1 - a) + table[(i + 1) & 65535] * a) +
      b * (table[(i + 256) & 65535] * (1 - a) + table[(i + 257) & 65535] * a)
    );
  }
  const ridge = (x: number) =>
    253 + 26 * Math.sin(x * 0.007 - 1.75) + 10 * Math.sin(0.012 * x);
  const path = (z: number) => 302 + 300 * Math.sin(z * 3.8) * z + 287 * z;
  function landscape(dark: boolean) {
    const g = layer(1440, 810);
    g.scale(1.5, 1.5);
    const sky = g.createLinearGradient(0, 0, 0, 285);
    const colors = dark
      ? ["#1c2147", "#825779", "#ec987b", "#e2ae92"]
      : ["#578ca7", "#ecd1b4", "#ffda91", "#ffe6af"];
    colors.forEach((color, i) =>
      sky.addColorStop([0, 0.51, 0.84, 1][i], color),
    );
    g.fillStyle = sky;
    g.fillRect(0, 0, 960, 540);
    const sx = dark ? 682 : 696,
      sy = dark ? 85 : 177;
    const glow = g.createRadialGradient(sx, sy, 14, sx, sy, dark ? 104 : 232);
    glow.addColorStop(0, dark ? "#ffecbc60" : "#fff9c6ee");
    glow.addColorStop(1, "#ffbc6600");
    g.fillStyle = glow;
    g.fillRect(0, 0, 960, 300);
    g.fillStyle = "#fff8ce";
    g.beginPath();
    g.arc(sx, sy, dark ? 15 : 29, 0, Math.PI * 2);
    g.fill();
    if (dark)
      for (let i = 0; i < 160; i++)
        g.fillRect(random() * 960, random() * 150, 1, 1);
    return g.canvas;
  }
  // Seamless cloud density with vertical light sampling for sunlit edges.
  const vapor = layer(960, 215);
  if (typeof vapor.createImageData === "function") {
    const pixels = vapor.createImageData(960, 215),
      field = new Float32Array(960 * 215);
    for (let y = 0; y < 215; y++)
      for (let x = 0; x < 960; x++) {
        let sum = 0;
        for (let k = 1; k <= 64; k *= 2) {
          const u = x / 960,
            v = (y * k) / 58;
          sum +=
            ((1 - u) * noise(7 * k * u, v) + u * noise(7 * k * (u - 1), v)) / k;
        }
        field[y * 960 + x] =
          sum -
          0.14 * Math.sin((x * Math.PI) / 240 + y * 0.014) -
          0.36 * Math.pow((y - 82) / 110, 2);
      }
    field.forEach((v, i) => {
      const y = Math.floor(i / 960),
        shade = Math.max(
          0,
          Math.min(
            1,
            0.55 +
              (field[i + 7680] ?? v) -
              v +
              (v - (field[i - 3840] ?? v)) * 2.1,
          ),
        );
      pixels.data.set(
        [
          173 + 82 * shade,
          147 + 100 * shade,
          152 + 66 * shade,
          Math.max(0, Math.min(1, (v - 1.06) * 7)) *
            Math.min(1, (215 - y) / 42) *
            207,
        ],
        4 * i,
      );
    });
    vapor.putImageData(pixels, 0, 0);
  }
  function countryside(dark: boolean) {
    const g = layer(1440, 810);
    g.scale(1.5, 1.5);
    for (let j = 0; j < 5; j++) {
      g.fillStyle = (
        dark
          ? ["#a37583", "#79627c", "#574b64", "#34374e", "#192939"]
          : ["#e7b682", "#c79c74", "#a28d65", "#7d8245", "#686829"]
      )[j];
      g.beginPath();
      g.moveTo(0, 540);
      for (let x = 0; x <= 960; x += 0.8) {
        const h =
          j === 4
            ? ridge(x)
            : 172 +
              j * 22 +
              Math.cos(x * 0.008 + j) * 19 +
              noise(x / 75, j * 3) * 21 +
              noise(x / 15, j) * 6;
        g.lineTo(x, h + random() * (j + 1) * 0.65);
      }
      g.lineTo(960, 540);
      g.fill();
    }
    // A small tiled farm and cypresses along the ridge.
    const base = ridge(262);
    g.save();
    g.translate(255, base);
    function shape(color: string, ...points: number[]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2)
        g.lineTo(points[i], points[i + 1]);
      g.fill();
    }
    const plaster = dark ? "#514155" : "#ffdc96";
    const shadow = dark ? "#34293f" : "#b46b42";
    const roof = dark ? "#231e33" : "#773829";
    const tile = dark ? "#49354b" : "#be5130";
    const glass = dark ? "#ffdb83" : "#493329";
    shape(shadow, -36, 9, -36, -31, -21, -45, -6, -34, -6, 9);
    g.fillStyle = plaster;
    g.fillRect(-11, -36, 43, 44);
    g.fillRect(29, -21, 17, 30);
    shape(roof, 25, -18, 30, -27, 43, -27, 51, -18);
    shape(roof, -41, -29, -22, -51, 21, -51, 38, -29, -12, -29, -22, -43);
    shape(tile, -22, -49, 20, -49, 34, -32, -10, -32);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = dark ? "#614158" : "#f68e4c";
      g.fillRect(-20 + i * 2.6, -48 + i * 3.5, 41, 0.9);
    }
    g.fillStyle = shadow;
    g.fillRect(-4, -60, 7, 15);
    g.fillStyle = roof;
    g.fillRect(-6, -62, 11, 4);
    g.fillRect(-11, -29, 43, 2);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 ? "#59262129" : "#ffe6b538";
      g.fillRect(-10 + random() * 39, -26 + random() * 26, 2.5, 1);
    }
    for (const [x, y] of [
      [-26, -28],
      [-26, -12],
      [-6, -24],
      [8, -24],
      [22, -24],
      [-6, -10],
      [22, -10],
      [36, -14],
    ]) {
      g.fillStyle = roof;
      g.fillRect(x - 2, y - 1, 9, 9);
      g.fillStyle = glass;
      g.fillRect(x, y, 5, 7);
      g.fillStyle = shadow;
      g.fillRect(x + 2, y, 1, 7);
      g.fillRect(x, y + 3, 5, 0.8);
      g.fillStyle = plaster;
      g.fillRect(x - 1, y + 8, 7, 1);
    }
    g.fillStyle = roof;
    g.fillRect(7, -10, 8, 16);
    g.restore();
    seed = 1937;
    for (const x of [
      114, 148, 182, 194, 206, 296, 312, 359, 417, 465, 497, 826, 841, 879,
    ]) {
      const h = (x > 395 ? 19 : 38) + random() * 43;
      for (let i = 0; i < 420; i++) {
        const t = random(),
          dx =
            (random() - 0.5) * Math.pow(Math.sin(t * Math.PI), 0.61) * h * 0.21;
        g.fillStyle = dark ? "#1b2230" : dx > h * 0.052 ? "#6e682b" : "#313a25";
        g.fillRect(x + dx, ridge(x) + 4 - t * h, 1 + random() * 2, 3);
      }
    }
    for (let i = 0; i < 70000; i++) {
      const x = random() * 960,
        z = i / 70000,
        y = ridge(x) + z * 330;
      const sun =
        noise(x * 0.007, z * 4 + 0.35 * Math.sin(x * 0.011)) +
        0.21 * Math.cos(x * 0.013 + z * 7) +
        0.26 * noise(x * 0.17, y * 0.22) -
        0.13;
      g.fillStyle =
        Math.abs(x - path(z)) < 4 + z * 53
          ? dark
            ? "#745760"
            : "#d7a15e"
          : (dark
              ? ["#141c30", "#1d2b36", "#323847"]
              : ["#313d1a", "#767525", "#c6a53b"])[
              sun < 0.27 ? 0 : sun < 0.75 ? 1 : 2
            ];
      g.fillRect(x, y, random() * 8 + 1, 2 + z * 8);
    }
    return g.canvas;
  }
  // Petals are drawn once with pleats, translucent highlights and dark stamens.
  function flower(kind: number) {
    const g = layer(144, 144);
    g.translate(72, 72);
    for (let p = 0; p < 5; p++) {
      g.rotate(1.2566);
      const r = 51 + random() * 14;
      const wash = g.createRadialGradient(0, 0, 3, 0, 0, r);
      wash.addColorStop(0, "#451523");
      wash.addColorStop(0.38, kind === 1 ? "#d44a08" : "#b0150d");
      wash.addColorStop(0.83, kind === 1 ? "#ff9c1b" : "#ff4020");
      wash.addColorStop(1, "#ff9961");
      g.fillStyle = wash;
      g.beginPath();
      g.moveTo(0, 0);
      for (let i = 0; i <= 48; i++) {
        const a = i / 30 - 0.8,
          l = r * (1 - 0.44 * a * a) + Math.sin(i * 0.74) * 1.6 + random() * 2;
        g.lineTo(Math.sin(a) * l, -Math.cos(a) * l);
      }
      g.fill();
      for (let i = 0; i < 17; i++) {
        const a = random() * 1.38 - 0.69;
        g.strokeStyle = i % 2 ? "#ffc77b45" : "#6a041132";
        g.lineWidth = random() * 2;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(
          a * 23,
          -21,
          a * r * 0.84,
          -r * (0.96 - 0.76 * a * a),
        );
        g.stroke();
      }
    }
    for (let i = 0; i < 95; i++) {
      const a = random() * 6.28,
        r = random() * 16;
      g.fillStyle = i % 6 ? "#2b1220" : "#ffba46";
      g.beginPath();
      g.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + random() * 1.8, 0, 6.29);
      g.fill();
    }
    return g.canvas;
  }
  const skies = [landscape(false), landscape(true)],
    hills = [countryside(false), countryside(true)],
    flowers = [0, 1, 2].map(flower);
  const stems = Array.from({ length: 12000 }, (_, i) => {
    const x = random() * 960,
      z = (i / 12000) ** 1.5,
      y = ridge(x) + z * 345;
    const trail = Math.abs(x - path(z)) < z * 48 + random() * 9;
    const length =
      (6 + z * z * 119) * (0.42 + random() * 0.8) * (trail ? 0.07 : 1);
    const bloom =
      !trail &&
      random() <
        0.022 + 0.125 * Math.max(0, noise(x * 0.016, y * 0.019) - 0.42);
    const shade = Math.floor(
      Math.min(
        5,
        random() * 3 + noise(x * 0.007, z * 4 + 0.35 * Math.sin(x * 0.011)) * 3,
      ),
    );
    return {
      x,
      y,
      z,
      length,
      bloom,
      shade,
      phase: random() * 6.28,
      bend: 0,
      speed: 0,
    };
  });
  const grain = layer(480, 270);
  for (let i = 0; i < 67000; i++) {
    grain.fillStyle = i % 2 ? "#fff5d422" : "#130d1c24";
    grain.fillRect(random() * 480, random() * 270, 1, 1);
  }
  let px = -400,
    py = 0,
    wake = 0,
    night = 0,
    frame = 0,
    last = 0,
    time = 0,
    cloudOffset = 0,
    visible = true;
  const greens = [
    "#172708",
    "#33400e",
    "#576013",
    "#7a781c",
    "#b5a538",
    "#f4cf5f",
  ];
  function draw(now: number) {
    if (!visible || document.hidden) return;
    frame = motion.matches ? 0 : requestAnimationFrame(draw);
    if (last && now - last < 32 && !motion.matches) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!motion.matches) time += dt;
    const target = Number(root.getAttribute("aria-pressed") === "true");
    night += (target - night) * (motion.matches ? 1 : 1 - Math.exp(-dt * 4));
    function blend(planes: HTMLCanvasElement[]) {
      c.drawImage(planes[0], 0, 0, 960, 540);
      if (night > 0.001) {
        c.globalAlpha = night;
        c.drawImage(planes[1], 0, 0, 960, 540);
        c.globalAlpha = 1;
      }
    }
    blend(skies);
    cloudOffset += (wake * (px - 480) * 0.047 - cloudOffset) * 0.06;
    // Two depths of haze move at different rates and wrap offscreen.
    for (const far of [true, false]) {
      const drift =
        (960 + time * (far ? 3 : 8) + cloudOffset * (far ? 0.35 : 1)) % 960;
      c.globalAlpha = (far ? 0.42 : 0.91) * (1 - night * 0.61);
      const top = far ? 88 : -10;
      for (const x of [drift - 960, drift])
        c.drawImage(vapor.canvas, x, top, 960, far ? 84 : 211);
    }
    c.globalAlpha = 1;
    blend(hills);
    const hearth = ridge(262);
    if (night) {
      const glow = c.createRadialGradient(
        266,
        hearth - 14,
        1,
        266,
        hearth - 14,
        46,
      );
      glow.addColorStop(0, "#ffbd5a99");
      glow.addColorStop(1, "#ffaf4000");
      c.globalAlpha = night * 0.55;
      c.fillStyle = glow;
      c.fillRect(220, hearth - 60, 92, 92);
    }
    for (let i = 0; i < 20; i++) {
      const t = (time * 0.18 + i / 20) % 1;
      c.globalAlpha = 0.105 * (1 - t);
      c.fillStyle = "#ffebc9";
      c.beginPath();
      c.arc(
        255 + t * t * 44 + Math.sin(t * 9 - time) * t * 8,
        hearth - 63 - t * 61,
        2 + t * 10,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.globalAlpha = 1;
    c.strokeStyle = night > 0.5 ? "#282234" : "#684738";
    c.lineWidth = 1.7;
    for (let i = 0; i < 5; i++) {
      const x = ((time * 17 + 396 + i * 26) % 1090) - 65;
      const y = 114 + Math.sin(time * 0.68 + i) * 8 + Math.abs(i - 2) * 10;
      const wing = Math.cos(time * 4 + i) * 4;
      c.beginPath();
      c.moveTo(x - 6, y - wing);
      c.quadraticCurveTo(x - 2, y - 3, x, y + 1);
      c.quadraticCurveTo(x + 2, y - 3, x + 6, y - wing);
      c.stroke();
    }
    for (const p of stems) {
      const { x, y, z, length, phase } = p;
      const dx = x - px,
        dy = y - length * 0.74 - py;
      const force =
        wake * Math.max(0, 1 - (dx * dx + dy * dy) / (3700 + z * 8500));
      const aim = force * Math.tanh(dx / 13);
      p.speed = (p.speed + (aim - p.bend) * 0.18) * 0.72;
      p.bend += p.speed;
      const wind =
        0.19 * Math.sin(x * 0.014 - time * 2 + z * 6) +
        0.066 * Math.cos(phase + time * 3);
      const tx =
        x + length * (wind + 0.14 + 0.24 * Math.cos(phase) + p.bend * 1.08);
      const ty = y - length * (1 - 0.44 * Math.abs(p.bend));
      const w = 0.54 + z * 2.3;
      c.fillStyle = greens[p.shade];
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x, y - length * 0.55, tx, ty);
      c.quadraticCurveTo(x + w, y - length * 0.53, x + w, y);
      c.fill();
      if (!p.bloom) continue;
      const r = (1.4 + z ** 2.5 * 38) * (0.72 + Math.sin(phase) * 0.33);
      c.save();
      c.translate(tx, ty);
      c.rotate(wind + p.bend * 0.56 + Math.cos(phase) * 0.35);
      c.scale(1, 0.49 + Math.sin(phase) * 0.34);
      if (z > 0.94 && r > 16) c.filter = "blur(2px)";
      c.drawImage(flowers[p.shade % 3], -r, -r, 2 * r, 2 * r);
      c.restore();
    }
    if (night > 0.001) {
      const shade = c.createLinearGradient(0, 215, 0, 410);
      shade.addColorStop(0, "#14164300");
      shade.addColorStop(1, "#141643");
      c.fillStyle = shade;
      c.globalAlpha = night * 0.68;
      c.fillRect(0, 215, 960, 325);
      c.globalAlpha = 1;
    }
    for (let i = 0; i < 74; i++) {
      const x =
          ((((i * 171) % 1024) + time * 8) % 1024) -
          32 +
          13 * Math.sin(time + i),
        y = 190 + ((i * 47) % 338) + 18 * Math.cos(time * 0.84 + i);
      c.globalAlpha =
        (0.5 + 0.47 * Math.sin(i + time * 2)) * (0.38 + 0.62 * night);
      c.fillStyle = "#fff3a3";
      c.beginPath();
      c.arc(x, y, 0.6 + (i % 3) * 0.49, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 0.25;
    c.drawImage(grain.canvas, 0, 0, 960, 540);
    c.globalAlpha = 1;
  }
  function sync() {
    cancelAnimationFrame(frame);
    const scale = Math.min(
      2,
      Math.max(0.5, (root.clientWidth * devicePixelRatio) / 960),
    );
    canvas.width = 960 * scale;
    canvas.height = 540 * scale;
    c.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
    last = 0;
    draw(performance.now());
  }
  function move(e: PointerEvent) {
    if (motion.matches) return;
    const bounds = root.getBoundingClientRect();
    px = ((e.clientX - bounds.left) * 960) / bounds.width;
    py = ((e.clientY - bounds.top) * 540) / bounds.height;
    wake = 1;
  }
  function leave() {
    wake = 0;
  }
  function toggle() {
    root.setAttribute(
      "aria-pressed",
      String(root.getAttribute("aria-pressed") !== "true"),
    );
    if (motion.matches) sync();
  }
  const resize = new ResizeObserver(sync),
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
  observer.observe(root);
  resize.observe(root);
  const events = new AbortController(),
    options = { signal: events.signal };
  root.addEventListener("pointermove", move, options);
  root.addEventListener("pointerleave", leave, options);
  root.addEventListener("pointercancel", leave, options);
  root.addEventListener("click", toggle, options);
  motion.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);
  sync();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
  };
}
