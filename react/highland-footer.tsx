"use client";

import { useEffect, useRef, useId, type ReactNode } from "react";

export type HighlandFooterProps = {
  className?: string;
  brand?: string;
  contactHref?: string;
  links?: {label:string; href:string}[];
};

export function HighlandFooter({
  className,
  brand = "Inlay",
  contactHref = "mailto:hello@example.com",
  links = [
    {label:"Components",href:"/components/"},
    {label:"Docs",href:"/docs/"},
    {label:"Saved",href:"/components/?saved"},
  ],
}: HighlandFooterProps) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => connectHighlandFooter(root.current!), []);
  return (
    <footer ref={root} data-inlay="highland-footer" className={className}>
      <style>{styles}</style>
      <div className="footer-copy">
        <div className="footer-intro">
          <strong className="footer-brand">
            <svg aria-hidden="true" viewBox="4 4 60 60" fill="currentColor">
              <path d="M8 46 33 8l9 6-25 38Z" />
              <path d="M21 49 48 21l8 8-27 28Z" />
              <path d="M36 51l19-12 5 9-19 12Z" />
            </svg>
            {brand}</strong>
          <p>© 2026 {brand}<br/>All rights reserved.</p>
        </div>
        <nav aria-label="Footer links">
          <span>Navigation</span>
          {links.map(({label,href}) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="company">
          <span>Company</span>
          <a href={contactHref}>Say hello
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <g><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/></g>
              <path d="M5 19 19 5M5 5h14v14"/>
            </svg>
          </a>
          <a href="/community/">Community</a>
          <a href="/privacy/">Privacy policy</a>
        </div>
      </div>
      <HighlandScene />
    </footer>
  );
}

export function connectHighlandFooter(root: HTMLElement) {
  const castle = root.querySelector<SVGGElement>(".hl-castle")!;
  function light() {root.toggleAttribute("data-lanterns");}
  let visible = true;
  const syncVisibility = () => root.classList.toggle("hl-sleeping", !visible || document.hidden);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVisibility();
  });
  observer.observe(root);
  castle.addEventListener("click", light);
  document.addEventListener("visibilitychange", syncVisibility);
  return () => {
    observer.disconnect();
    castle.removeEventListener("click", light);
    document.removeEventListener("visibilitychange", syncVisibility);
  };
}

const repeat = (n: number, render: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => render(i));
const seed = (i: number) => Math.abs(Math.sin(i * 487.94 + 17) * 735.73) % 1;
// Keep the banks inside the arch between the footings at x=735 and x=811 until y=791.
const river =
  'M724 722 C813 741 803 752 782 765 C765 776 784 786 795 792 C817 804 929 792 921 816 C915 850 694 857 757 906 H411 C458 854 771 840 792 817 C805 803 752 803 747 781 C742 759 816 753 714 722 Z';
const ridge =
  'M0 664L63 649 119 621 171 636 195 650 216 647 337 682 390 663 421 664 518 619 554 628 582 643 661 631 747 594 798 610 824 624 847 620 929 656 1020 640 1122 627 1423 661 1532 605 1600 638V900H0Z';
const railTime = 42;
const distance = 1440;
const railSpeed = distance / railTime;
function Wheels({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${-r})`}>
      <g className="hl-wheel" style={{ animationDuration: (2 * Math.PI * r) / railSpeed + 's' }}>
        <circle r={r} fill="var(--iron)" stroke="var(--metal)" strokeWidth=".9" />
        <path
          d={`M0 -${r}V${r} M-${r} 0H${r} M-${r * 0.7} -${r * 0.7}l${1.4 * r} ${1.4 * r}M-${r * 0.7} ${r * 0.7}l${1.4 * r} -${1.4 * r}`}
          stroke="var(--metal)"
          strokeWidth=".7"
        />
        <circle r="1.5" fill="var(--lamp)" />
      </g>
    </g>
  );
}
function Train() {
  return (
    <g transform="translate(0 702)">
      <g className="hl-train" style={{ animationDuration: railTime + 's' }}>
        {repeat(4, (i) => (
          <g key={i} transform={`translate(${-174 - i * 94} 0)`} className="hl-coach">
            <path d="M4 -9H96" stroke="var(--iron)" strokeWidth="2.4" />
            <rect
              x="1"
              y="-27"
              width="86"
              height="19.5"
              rx="1.6"
              fill="var(--coach)"
              stroke="var(--iron)"
              strokeWidth="1.25"
            />
            <path d="M0 -26Q1 -31 7 -31H81Q87 -31 88 -26Z" fill="var(--iron)" />
            <path d="M6 -29H81 M2 -13H86 M2 -10H86" stroke="var(--metal)" strokeWidth=".8" />
            {repeat(8, (j) => (
              <g key={j} transform={`translate(${12 + j * 8.2} -24)`}>
                <rect
                  width="6"
                  height="8.7"
                  rx="1"
                  fill="var(--lamp)"
                  stroke="var(--iron)"
                  strokeWidth=".6"
                />
                <path d="M0 2.5H6" stroke="var(--coach)" strokeWidth=".7" />
              </g>
            ))}
            {[4, 78].map((x) => (
              <g key={x} transform={`translate(${x} -24)`}>
                <rect
                  width="6"
                  height="15"
                  rx=".5"
                  stroke="var(--iron)"
                  fill="none"
                  strokeWidth=".9"
                />
                <rect x="1" y="1" width="4" height="7" rx="1" fill="var(--lamp)" opacity=".75" />
              </g>
            ))}
            <path d="M6 -7H25M63 -7H82M29 -7H59" stroke="var(--iron)" strokeWidth="3" />
            {[10, 21, 67, 78].map((x) => (
              <Wheels key={x} x={x} r={4} />
            ))}
          </g>
        ))}
        <g className="hl-engine" fill="var(--iron)">
          <path
            d="M-80 -30H-51V-10H-80Z"
            fill="var(--coach)"
            stroke="var(--iron)"
            strokeWidth="1.5"
          />
          <path d="M-83 -30Q-83 -35 -75 -35H-55Q-48 -35 -48 -30Z" />
          <path d="M-76 -27H-68V-18H-76ZM-64 -27H-56V-18H-64Z" fill="var(--lamp)" />
          <rect x="-51" y="-25" width="46" height="15" rx="4" />
          <path d="M-43 -24V-29Q-39 -34 -35 -29V-24M-17 -24L-19 -35H-9L-11 -24M-20 -36H-8V-34H-20ZM-82 -12H-1L5 -6H-82Z" />
          <path
            d="M-50 -22H-6M-78 -14H-3 M-33 -24V-14M-21 -24V-14"
            stroke="var(--metal)"
            strokeWidth="1"
          />
          <circle cx="-4" cy="-19" r="2.4" fill="var(--lamp)" />
          {[-75, -7].map((x) => (
            <Wheels key={x} x={x} r={4} />
          ))}
          {[-58, -41, -24].map((x) => (
            <Wheels key={x} x={x} r={7} />
          ))}
          <path d="M-59 -6H-23" stroke="var(--metal)" strokeWidth="1.6" />
        </g>
        <g className="hl-exhaust" transform="translate(-14 -37)">
          {repeat(14, (i) => (
            <g key={i} transform={`translate(${seed(i) * 5 - 2} 0)`}>
              <path
                className="hl-puff"
                style={{ animationDelay: -i * 0.34 + 's' }}
                d="M-6 1C-10 -2 -7 -6 -4 -5Q-1 -10 3 -6Q8 -7 7 -2Q11 3 4 4Q0 8 -4 4Z"
                fill="var(--steam)"
                stroke="var(--smoke)"
                strokeWidth=".5"
              />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}
function Castle({ hatch }: { hatch: string }) {
  function building(x: number, y: number, width: number, roof: number, tower = true) {
    const h = 650 - y;
    return (
      <g
        key={`${x}-${y}`}
        transform={`translate(${x} ${y})`}
        stroke="var(--ink)"
        strokeLinejoin="round"
        strokeWidth="1.1"
      >
        <rect width={width} height={h} fill="var(--stone)" />
        <path
          d={`M${width * 0.68} 0H${width}V${h}H${width * 0.68}Z`}
          fill="var(--shade)"
          opacity=".45"
          stroke="none"
        />
        <path
          d={
            tower
              ? `M-3 1Q${width * 0.2} -10 ${width * 0.5} -${roof}Q${width * 0.8} -10 ${width + 3} 1Z`
              : `M-4 1L9 -${roof}H${width - 10}L${width + 4} 1Z`
          }
          fill="var(--roof)"
        />
        <path
          d={
            tower
              ? `M2 -2L${width * 0.5} -${roof - 6}L${width * 0.57} -2Z`
              : `M0 -1L10 -${roof - 2}H${width - 13}L${width - 20} -1Z`
          }
          fill={hatch}
          stroke="none"
        />
        <path d={`M-1 4H${width + 1}M0 ${h - 9}H${width}`} strokeWidth=".9" />
        {tower && <path d={`M${width / 2} -${roof}v-6`} strokeWidth="1.2" />}
        {repeat(Math.max(1, Math.floor((h - 5) / 20)), (j) => (
          <g key={j} transform={`translate(0 ${10 + j * 19})`}>
            {repeat(Math.max(1, Math.floor(width / 10)), (k) => (
              <path
                key={k}
                className={(k + j + x) % 3 === 0 ? 'hl-window hl-lit' : 'hl-lit'}
                style={{ animationDelay: (-(x + j + k) % 8) + 's' }}
                transform={`translate(${(width * (k + 0.5)) / Math.max(1, Math.floor(width / 10))} 0)`}
                d="M-1.9 8V3Q-1.9 1 0 -1Q1.9 1 1.9 3V8Z"
                strokeWidth=".55"
                fill={(k + x + j) % 4 === 1 ? 'var(--shade)' : 'var(--lamp)'}
              />
            ))}
          </g>
        ))}
      </g>
    );
  }
  return (
    <g transform="translate(0 2)">
      <g fill="var(--roof)" stroke="var(--ink)" strokeWidth="1">
        <path d="M1180 617V589L1188 548L1196 589V617ZM1372 614V577L1384 521L1396 577V614Z" />
        <path d="M1374 579H1394V611H1374Z" fill="var(--stone)" />
      </g>
      {building(1140, 599, 200, 23, false)}
      {building(1194, 580, 22, 39)}
      {building(1255, 565, 27, 48)}
      {building(1340, 596, 22, 49)}
      {building(1361, 610, 85, 26, false)}
      {building(1302, 554, 39, 59)}
      {building(1407, 595, 24, 44)}
      {building(1091, 631, 102, 18, false)}
      {building(1085, 623, 18, 28)}
      {building(1148, 596, 32, 53)}
      {building(1203, 586, 100, 30, false)}
      {building(1194, 605, 22, 42)}
      {building(1283, 590, 22, 41)}
      {building(1348, 614, 18, 31)}
      {building(1435, 623, 14, 27)}
      <g stroke="var(--ink)" fill="var(--stone)">
        <path d="M1090 648H1449V701H1090Z" />
        {repeat(23, (i) => (
          <path
            key={i}
            transform={`translate(${1100 + i * 15} 652)`}
            d="M0 47V8Q0 3 5 0Q10 3 10 8V47Z"
            fill="var(--shade)"
          />
        ))}
        <path d="M1090 645H1449M1090 650H1449" />
      </g>
    </g>
  );
}
function Grove({ x, y, n, size }: { x: number; y: number; n: number; size: number }) {
  return (
    <g fill="var(--pine)">
      {repeat(n, (i) => (
        <g
          key={i}
          transform={`translate(${x + i * size * 0.43 + size * 0.13 * seed(i + 42)} ${y + seed(i) * 8}) scale(${(size * (0.5 + 0.55 * seed(i + 13 + x))) / 100})`}
        >
          <path
            className="hl-fir"
            style={{ animationDelay: (-i % 7) + 's' }}
            d="M-2 1L-1 -17L-24 -14L-15 -23L-28 -20L-14 -36L-22 -33L-10 -49L-18 -46L-7 -62L-13 -60L-5 -75L-8 -73L0 -100L8 -73L5 -75L14 -58L8 -61L17 -46L10 -49L23 -32L14 -36L27 -21L16 -23L24 -14L2 -17L2 1Z"
          />
        </g>
      ))}
    </g>
  );
}
function HighlandScene() {
  const id = 'valley' + useId().replace(/:/g, '');
  const ref = (name: string) => 'url(#' + id + name + ')';
  const hatch = ref('hatch');
  const sunX = 1145,
    sunY = 506;
  return (
    <div className="scenery-illustration hl" aria-hidden="true">
      <svg viewBox="0 406 1600 494" focusable="false" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={id + 'sky'} x2="0" y2="1">
            <stop offset=".49" stopColor="var(--sky)" />
            <stop offset=".65" stopColor="var(--twilight, var(--sky))" />
            <stop offset=".78" stopColor="var(--horizon, var(--haze))" />
            <stop offset="1" stopColor="var(--haze)" />
          </linearGradient>
          <radialGradient id={id + 'mist'}>
            <stop stopColor="var(--mist-color,#ffdfab)" stopOpacity=".24" />
            <stop offset="1" stopColor="#f4cd9a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'water'} x2="0" y2="1">
            <stop stopColor="var(--shine)" />
            <stop offset=".58" stopColor="var(--reflection, var(--water))" />
            <stop offset="1" stopColor="var(--water)" />
          </linearGradient>
          <radialGradient id={id + 'halo'}>
            <stop stopColor="var(--sun)" stopOpacity=".75" />
            <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'beam'}>
            <stop stopColor="#ffdc87" stopOpacity=".86" />
            <stop offset=".48" stopColor="#ffe4a3" stopOpacity=".34" />
            <stop offset="1" stopColor="#fff0b0" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={id + 'lampGlow'}>
            <stop stopColor="#fffbd5" />
            <stop offset=".32" stopColor="#ffd475" stopOpacity=".66" />
            <stop offset="1" stopColor="#ffbf55" stopOpacity="0" />
          </radialGradient>
          <pattern
            id={id + 'hatch'}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V6" stroke="var(--ink)" opacity=".58" strokeWidth="1.2" />
          </pattern>
          <pattern id={id + 'dot'} width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.3" fill="var(--ink)" />
          </pattern>
          <clipPath id={id + 'stream'}>
            <path d={river} />
          </clipPath>
          <clipPath id={id + 'line'}>
            <path d="M0 480H1005V710H0Z" />
          </clipPath>
        </defs>
        <g className="hl-world">
          <path className="hl-sky" d="M0 0H1600V900H0Z" fill={ref('sky')} />
          <g transform={`translate(${sunX} ${sunY})`}>
            <g className="hl-sun-drift">
              <g className="hl-orbit">
                <circle className="hl-halo" r="110" fill={ref('halo')} />
                <circle className="hl-orb" r={68} fill="var(--sun)" />
                <circle r={67} fill={ref('dot')} opacity={0.7} />
                {[77, 86].map((r) => (
                  <circle key={r} r={r} stroke="var(--glint)" opacity=".38" fill="none" />
                ))}
              </g>
            </g>
          </g>
          {[
            [245, 536],
            [620, 578],
            [1352, 532],
            [48, 606],
          ].map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${i % 2 ? 0.75 : 1})`}>
              <g
                className="hl-cloud"
                style={{ animationDuration: 24 + i * 7 + 's', animationDelay: -i * 11 + 's' }}
                stroke="var(--cloud)"
                strokeWidth="1.45"
                strokeLinecap="round"
              >
                <path d="M0 0h83m8 0h33M-32 9h93M34 -9h104M81 -17h42M9 17h34" />
              </g>
            </g>
          ))}
          <g
            className="hl-birds"
            stroke="var(--ink)"
            fill="none"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            {[
              [0, 0],
              [38, -10],
              [64, 5],
              [97, -13],
            ].map(([x, y], i) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <path
                  className="hl-wing"
                  style={{ animationDelay: -i * 0.43 + 's' }}
                  d="M-10 -4Q-3 -5 0 1Q3 -4 10 -4"
                />
              </g>
            ))}
          </g>
          {/* The ridge masks the end of the car flight. */}
          <g className="hl-car">
            <g className="hl-chassis" stroke="var(--iron)" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M37 -9 L130 -13 L130 21 L37 -3Z" fill={ref('beam')} stroke="none" />
              <path
                d="M-38 1L-35 -9L-21 -10L-16 -26L10 -26L23 -12L34 -10Q40 -8 38 1L33 4H-34Z"
                fill="var(--car)"
              />
              <path d="M-19 -24Q-18 -28 -13 -28H8Q13 -28 15 -24Z" fill="#ebe3cd" />
              <path d="M-18 -12L-15 -23H-5V-12ZM-4 -12V-23H10L19 -12Z" fill="#394250" />
              <path
                d="M-15 -13L-12 -22H-9L-12 -13ZM11 -21L17 -13H15Z"
                fill="#b6d6da"
                stroke="none"
              />
              {/* Pilot in profile, with a copper quiff and green coat. */}
              <g stroke="none">
                <path d="M-3 -12Q0 -20 6 -15L10 -13L13 -15L14 -13L11 -12Z" fill="#8ab6a0" />
                <path d="M0 -20H7L9 -17.5L7.6 -17L7 -15H2Z" fill="#ffdaac" />
                <path d="M0 -16Q-5 -22 2 -23Q8 -24 9 -21L4 -20L3 -17L2 -18L2 -16Z" fill="#c76737" />
                <circle cx="6" cy="-18.8" r=".72" fill="#342a23" />
                <path d="M12 -16L15 -12" stroke="#dad1b4" strokeWidth="1.3" />
                <circle cx="12" cy="-14" r="1.1" fill="#ffdaac" />
              </g>
              <path d="M-37 -7Q-29 -4 36 -6" stroke="#fcf0d6" strokeWidth="2.2" fill="none" />
              <path d="M-4 -11V2M16 -11V2M0 -9h4M-39 1h8M32 1h9" fill="none" />
              <path d="M-35 -10l-4 -4 1 9h4" fill="#974f3f" />
              <circle cx="36" cy="-6" r="3.6" fill="#d79845" />
              <circle cx="37" cy="-6" r="13" fill={ref('lampGlow')} stroke="none" />
              <circle cx="37" cy="-6" r="2.6" fill="#fffde2" stroke="none" />
              {[-23, 23].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={3} r="6.5" fill="var(--iron)" />
                  <circle cx={x} cy={3} r="3.4" fill="#d6d5c7" />
                </g>
              ))}
            </g>
          </g>
          <g stroke="var(--linework)" strokeWidth="1.4" strokeLinejoin="round">
            <path d={ridge} fill="var(--far)" />
            <path
              d="M0 664L63 649 119 621 171 636 195 650 118 633 94 655ZM422 664L518 619 554 628 582 643 518 634 500 648 491 645ZM625 646L747 594 798 610 824 624 738 608 707 631 690 629Z"
              fill={hatch}
              stroke="none"
            />
            <path
              d="M0 678L99 667 156 683 223 650 307 677 413 650 498 663 575 641 633 671 694 662 792 627 888 648 961 635 1090 673 1413 629 1511 655 1600 627V900H0Z"
              fill="var(--mid)"
            />
            <path
              fill="none"
              d="M151 684l72-34 32 22m150-20 86 24 47-5m95 0 128-16 31-28m-21 32 50-10 103 26"
            />
            <path
              d="M0 726Q202 681 319 714T540 713Q666 662 785 685T1046 693L1600 677V900H0Z"
              fill="var(--meadow)"
            />
            <path
              d={river}
              fill={ref('water')}
              stroke="var(--bank, var(--linework))"
              strokeWidth=".9"
            />
          </g>
          <g clipPath={ref('stream')}>
            {repeat(50, (i) => {
              const y = 742 + i * 3.25;
              const center =
                y < 780
                  ? 780 - (y - 742) * 0.56
                  : y < 816
                    ? 759 + (y - 780) * 2.7
                    : y < 854
                      ? 856 - (y - 816) * 5.2
                      : 657 - (y - 854) * 1.75;
              const breadth = y < 792 ? 18 : (y - 745) * 1.55;
              const x = center + (seed(i + 42) - 0.5) * breadth;
              const width = 5 + seed(i + 15) * (10 + (y - 742) * 0.19);
              return (
                <path
                  key={i}
                  className="hl-ripple"
                  style={{
                    animationDelay: -i * 0.63 + 's',
                    animationDuration: 4.8 + seed(i) * 3 + 's',
                  }}
                  stroke={i % 4 ? 'var(--glint)' : 'var(--shine)'}
                  strokeWidth={0.85 + seed(i + 6) * 0.95}
                  strokeLinecap="round"
                  fill="none"
                  d={`M${x - width} ${y} q${width * 0.5} -1.7 ${width} 0 t${width * 0.66} 0`}
                />
              );
            })}
          </g>
          <g stroke="var(--ink)" strokeWidth="1.25" fill="var(--bridge)">
            {repeat(13, (i) => (
              <g key={i} transform={`translate(${51 + 76 * i} 708)`}>
                <path d="M0 0H76V81H69V45C69 3 7 3 7 45V81H0Z" />
                <path d="M0 3H76V81H72V43C72 -2 4 -2 4 43V81H0Z" fill={hatch} stroke="none" />
                <path d="M6 81V43C6 0 70 0 70 43V81" strokeWidth="3" fill="none" opacity=".46" />
                <path
                  d="M0 40H8M68 40H76M0 47H6M70 47H76M38 8V14M16 17l4 5m40 -5-4 5"
                  fill="none"
                  opacity=".7"
                />
              </g>
            ))}
            {repeat(12, (i) => (
              <path key={i} transform={`translate(${127 + i * 76} 785)`} d="M-8 0H8L11 6H-11Z" />
            ))}
            <path d="M47 703H1042V712H47Z" />
            <path d="M49 701H1040M49 706H1040" fill="none" />
          </g>
          <g clipPath={ref('line')}>
            <Train />
          </g>
          <g stroke="var(--linework)" strokeWidth="1.5" strokeLinejoin="round">
            <path
              d="M842 784L887 725 962 648 1045 633 1118 643 1164 670 1240 687 1319 661 1400 649 1470 624 1600 652V900H1140L946 816Z"
              fill="var(--mid)"
            />
            <path
              d="M887 725L962 648 1045 633 980 663 955 697 937 699Z"
              fill={hatch}
              stroke="none"
            />
            <g className="hl-castle" data-gallery-interactive transform="translate(0 635) scale(1 1.41) translate(0 -650)">
              <Castle hatch={hatch} />
            </g>
            <path
              d="M834 787Q872 772 905 741L995 688 1086 661 1149 667 1201 678 1281 686 1374 668 1420 660 1515 667 1600 702V900H1200L946 817Q899 798 834 787Z"
              fill="var(--meadow)"
            />
            <path
              d="M891 750L995 688 1086 661 1149 667 1066 677 1010 700 981 704ZM1226 705L1374 668 1420 660 1515 667 1409 671 1375 684Z"
              fill={hatch}
              stroke="none"
            />
            <path
              d="M0 653Q70 641 138 725Q236 750 351 769T668 780Q495 763 439 900H0Z"
              fill="var(--hill)"
            />
            <path d="M0 707Q105 692 201 756T473 819" fill="none" opacity=".52" />
            <path
              d="M849 826Q1003 758 1115 746L1265 703 1394 688 1600 736V900H754Q714 849 873 818Z"
              fill="var(--hill)"
            />
            <path
              d="M0 800Q107 790 243 824T516 863L420 900H0ZM818 875Q1057 783 1163 794T1398 764Q1523 729 1600 763V900H754Z"
              fill="var(--near)"
            />
            <path
              d="M0 840Q140 816 321 875M2 867Q105 856 199 890M873 888Q1048 810 1201 827T1430 795Q1509 771 1600 802M1203 859Q1314 860 1458 822T1602 836M1042 883Q1177 854 1323 889"
              fill="none"
              opacity=".75"
            />
            <path
              d="M0 713Q81 697 186 756L113 738 59 720ZM939 795L1115 746 1265 703 1237 728 1137 752Z"
              fill={hatch}
              stroke="none"
            />
          </g>
          <Grove x={63} y={799} n={4} size={84} />
          <Grove x={1370} y={768} n={4} size={81} />
          <Grove x={1041} y={753} n={5} size={32} />
          <Grove x={325} y={789} n={4} size={34} />
        </g>
      </svg>
    </div>
  );
}


const styles = String.raw`
@scope ([data-inlay="highland-footer"]) {
  @media (prefers-reduced-motion:no-preference) {
    .hl-lit { transition:fill .32s ease,filter .32s ease; }
    .hl-lit:nth-child(3n) { transition-delay:90ms; }
    .hl-lit:nth-child(3n+1) { transition-delay:160ms; }
  }

  :scope {
    --footer-sky: #f4efe6;
    color-scheme: only light;
    box-sizing: border-box;
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: var(--footer-sky);
    color: #3d3427;
    font: 500 clamp(10px,1.5vw,20px)/1.4 Syne, sans-serif;
  }
  .footer-copy {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 3%;
    padding: 8.4% 5.35% 0;
  }
  .footer-intro { display: flex; flex-direction: column; align-items: start; justify-content: space-between; }
  .footer-brand svg { width:1em; height:1em; overflow:visible; }
  @media (prefers-reduced-motion:no-preference) {
    .footer-brand path { transition:translate .32s cubic-bezier(.2,.85,.35,1.6); }
    .footer-brand path:nth-child(2) { transition-delay:45ms; }
    .footer-brand path:last-child { transition-delay:90ms; }
    .footer-brand:hover path { translate:0 -6px; }
  }
  .footer-brand { display:inline-flex; align-items:center; gap:.25em; font: 500 1.65em/1 Syne,sans-serif; letter-spacing:-.035em; }
  p { margin: 0; color: #555850; font-size:.9em; }
  nav, .company { display: grid; align-content: start; gap:.4em; }
  nav span, .company span { color:#706f69; }
  .footer-copy a { width:fit-content; color: inherit; text-decoration:none; }
  .footer-copy a:is(:hover,:focus-visible) { text-decoration:underline; text-underline-offset:.22em; }
  a { display:inline-flex; align-items:center; gap:.35em; color:inherit; text-decoration:none; }
  a svg { width:1em; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; }
  a svg > path { opacity:0; transform:translate(-3px,3px); }
  a:is(:hover,:focus-visible) { text-decoration: underline; text-underline-offset: .22em; }
  a:is(:hover,:focus-visible) g { opacity:0; transform:translate(3px,-3px); }
  a:is(:hover,:focus-visible) svg > path { opacity:1; transform:none; }
  @media (prefers-reduced-motion: no-preference) {
    a svg > * { transition: transform .16s, opacity .16s; }
    .credit[data-tipping] svg { animation: highland-tip .98s ease-in-out; }
  }
  @keyframes highland-tip {
    14% { transform:translateY(.055em) rotate(-14deg); }
    40% { transform:translate(-.12em,-.38em) rotate(-37deg); }
    67% { transform:translateY(.025em) rotate(-16deg); }
    81% { transform:translateY(-.05em) rotate(-22deg); }
  }
  .hl-castle { cursor:pointer; }
  :scope[data-lanterns] .hl-lit, .hl-castle:hover .hl-lit {
    animation:none; opacity:1; fill:#fff2b8; filter:drop-shadow(0 0 3px #d19533);
  }
  .hl > svg {display:block;}
  @media (max-width:500px){
    .footer-copy {padding-top:min(5%,max(6px,100svh - 54vw));grid-template-columns:1.5fr 1fr 1fr;}
    nav,.company {gap:.18em;}
  }
  @media (prefers-reduced-motion:no-preference) {
    a svg > * {transition:transform .16s, opacity .16s;}
  }

.hl {
  --sky: var(--footer-sky);
  --haze: #fff8ea;
  --far: #eee5d7;
  --mid: #e4d9ca;
  --meadow: #dbcebc;
  --hill: #cabbab;
  --near: #bbaa97;
  --ink: #716354;
  --linework: #998873;
  --bridge: #d7c9b6;
  --stone: #dfd2c0;
  --roof: #a89780;
  --shade: #a08c75;
  --iron: #493e35;
  --metal: #c1ac90;
  --coach: #735d4f;
  --pine: #62584a;
  --lamp: #fff1c8;
  --water: #faf5ed;
  --shine: #fffdf2;
  --glint: #d2a767;
  --sun: #f4e6d0;
  --cloud: #ad9780;
  --steam: #f9f3e8;
  --smoke: #8a7664;
  overflow: hidden;
  isolation: isolate;
  opacity: 1;
  background: var(--sky);
}
.hl-sun-drift {
  animation: hl-sunrise 19s ease-in-out infinite alternate;
}
@keyframes hl-sunrise {
  from {
    transform: translate(-4px, 5px);
  }
  to {
    transform: translate(5px, -9px);
  }
}
.hl svg {
  min-width: 0;
  width: 100%;
  height: auto;
  bottom: 0;
  overflow: visible;
}
.hl-world {
  transform-origin: 800px 900px;
  --relief: 0.92;
  transform: scaleY(var(--relief));
}
@media (min-width: 1590px) {
  .hl-world {
    --relief: 0.78;
  }
}
@media (min-width: 1880px) {
  .hl-world {
    --relief: 0.72;
  }
}
@media (max-width: 880px) {
  .hl-world {
    --relief: 0.96;
  }
}
@media (max-width: 720px) {
  .hl-world {
    --relief: 1.04;
  }
}
.hl-train {
  animation: hl-cross linear infinite;
  animation-delay: -10s;
}
@keyframes hl-cross {
  from {
    transform: translateX(-32px);
  }
  to {
    transform: translateX(1408px);
  }
}
.hl-wheel {
  animation: hl-spin linear infinite;
}
@keyframes hl-spin {
  to {
    transform: rotate(360deg);
  }
}
.hl-puff {
  animation: hl-steam 4.76s ease-out infinite;
}
@keyframes hl-steam {
  0% {
    transform: translate(0, 0) scale(0.26);
    opacity: 0;
  }
  8% {
    opacity: 0.9;
  }
  42% {
    opacity: 0.74;
    transform: translate(-54px, -30px) scale(1.24);
  }
  100% {
    opacity: 0;
    transform: translate(-174px, -72px) scale(2.65);
  }
}
.hl-ripple {
  animation: hl-flow linear infinite;
}
@keyframes hl-flow {
  0% {
    transform: translate(9px, -3px);
    opacity: 0;
  }
  35%,
  65% {
    opacity: 0.82;
  }
  100% {
    transform: translate(-12px, 5px);
    opacity: 0;
  }
}
.hl-fir {
  animation: hl-sway 6.4s ease-in-out infinite alternate;
}
@keyframes hl-sway {
  from {
    transform: skewX(-0.55deg);
  }
  to {
    transform: skewX(0.55deg);
  }
}
.hl-cloud {
  animation: hl-clouds ease-in-out infinite alternate;
}
@keyframes hl-clouds {
  from {
    transform: translateX(-36px);
  }
  to {
    transform: translateX(57px);
  }
}
.hl-halo {
  animation: hl-glow 8.1s ease-in-out infinite alternate;
}
.hl-window {
  animation: hl-glow 5.7s ease-in-out infinite alternate;
}
@keyframes hl-glow {
  from {
    opacity: 0.38;
  }
  to {
    opacity: 1;
  }
}
.hl-birds {
  animation: hl-flock 29s -4s linear infinite;
}
@keyframes hl-flock {
  0% {
    transform: translate(-130px, 503px);
    opacity: 0;
  }
  14% {
    opacity: 0.74;
  }
  30% {
    transform: translate(186px, 471px);
    opacity: 0.8;
  }
  50% {
    transform: translate(392px, 488px);
    opacity: 0.78;
  }
  72% {
    transform: translate(591px, 442px);
    opacity: 0;
  }
  100% {
    transform: translate(866px, 425px);
    opacity: 0;
  }
}
.hl-wing {
  animation: hl-wing 1.6s ease-in-out infinite alternate;
}
@keyframes hl-wing {
  to {
    transform: scaleY(-0.35);
  }
}
@media (prefers-reduced-motion: reduce) {
  .hl * {
    animation-play-state: paused !important;
  }
}
.scenery-illustration.hl {
  opacity: 1;
}
.hl-exhaust {
  animation: hl-smoke-hide 42s -10s linear infinite;
}
@keyframes hl-smoke-hide {
  0%,
  5%,
  73%,
  100% {
    opacity: 0;
  }
  11%,
  64% {
    opacity: 1;
  }
}
:scope.hl-sleeping .hl * {
  animation-play-state: paused !important;
}
.hl-coach,
.hl-engine,
.hl-train {
  shape-rendering: geometricPrecision;
}

.hl {
  --car: #668a9b;
}

.hl-orbit {
  transform: scaleX(var(--relief));
}
/* One pass from the left edge to the ridge below the castle. */
.hl-car {
  --flight-time: 24s;
  offset-path: path(
    'M-145 403 C35 461 139 507 313 518 S544 500 695 513 C841 526 952 589 1080 631 S1212 672 1310 684'
  );
  offset-anchor: 0 0;
  offset-position: 0 0;
  offset-rotate: auto;
  offset-distance: 33%;
  animation: hl-flight var(--flight-time) linear infinite;
}
@keyframes hl-flight {
  from {
    offset-distance: 0%;
  }
  to {
    offset-distance: 100%;
  }
}
.hl-chassis {
  transform: scale(0.7);
  animation: hl-distance var(--flight-time) linear infinite;
}
@keyframes hl-distance {
  0% {
    transform: scale(0.62);
  }
  42% {
    transform: scale(0.74);
  }
  70% {
    transform: scale(0.66);
  }
  100% {
    transform: scale(0.42);
  }
}
@media (prefers-reduced-motion: reduce) and (max-width: 650px) {
  .hl-car {
    offset-distance: 45%;
  }
}

}
`;
