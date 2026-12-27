import { icon } from './icons.js';
for (const el of document.querySelectorAll('[data-icon]')) el.prepend(icon(el.dataset.icon));

const header = document.querySelector('.product-header');
const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 16);
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

const cover = document.querySelector('.cover');
const canvas = cover.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Cache the galaxy once. Animation only composites the texture and nearby stars.
const galaxy = document.createElement('canvas');
// A detailed source texture is built once, then composited at display resolution.
galaxy.width = galaxy.height = innerWidth < 760 ? 1536 : 3072;
const space = galaxy.getContext('2d');
let seed = 183;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
space.scale(galaxy.width/1400,galaxy.height/1400);
space.translate(700,700);
space.globalCompositeOperation = 'lighter';
for (let i=0; i<22000; i++) {
  const distance = Math.sqrt(random())*625;
  const arm = i%3;
  const angle = distance*.009 + arm*Math.PI*2/3 + (random()-.5)*(.25+distance*.0009);
  const x = Math.cos(angle)*distance, y = Math.sin(angle)*distance*.59;
  space.fillStyle = ['#d6dfff','#b5cafa','#ede0d6','#b3a1dc'][i%4];
  space.globalAlpha = .1+random()*.55;
  space.beginPath();
  space.arc(x,y,.12+random()**3*.65,0,Math.PI*2);
  space.fill();
}
const stars = Array.from({length:190},() => ({
  x:random(), y:random(), size:.45+random()**3*1.4,
  speed:3+random()*9, phase:random()*Math.PI*2
}));

function paint(time = 0) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(10000000/(w*h)));
  if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
  }
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const seconds = reduced.matches ? 0 : (time + clockOffset)/1000;
  canvas.dataset.frame = String(Math.round(time));

  ctx.fillStyle = '#050611';
  ctx.fillRect(0,0,w,h);

  const diameter = Math.max(w*1.12,h*1.55);
  ctx.save();
  ctx.translate(w*.72, h*.7);
  ctx.rotate(-.42+seconds*.018);
  ctx.drawImage(galaxy,-diameter/2,-diameter/2,diameter,diameter);
  ctx.restore();

  // A distant arm moves at a different rate from the main galaxy.
  ctx.save();
  ctx.globalAlpha = .18;
  ctx.translate(w*.12,h*.04);
  ctx.rotate(.8-seconds*.008);
  ctx.drawImage(galaxy,-diameter*.7,-diameter*.7,diameter*1.4,diameter*1.4);
  ctx.restore();

  for (const star of stars) {
    const x = (star.x*w+seconds*star.speed)%w;
    const y = (star.y*h-seconds*star.speed*.22%h+h)%h;
    const opacity = .35+(.5+.5*Math.sin(seconds*.9+star.phase))*.55;
    ctx.fillStyle = `rgba(222,231,255,${opacity})`;
    ctx.beginPath();
    ctx.arc(x,y,star.size,0,Math.PI*2);
    ctx.fill();
    if (star.size > 1.5) {
      ctx.strokeStyle = `rgba(185,205,255,${opacity*.4})`;
      ctx.beginPath();
      ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);
      ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);
      ctx.stroke();
    }
  }
  // Meteors follow offset paths, with a tapered tail and a brief bright head.
  if (!reduced.matches) {
    const paths = [
      {offset:0,cycle:9.7,startX:.08,startY:0,angle:.68,length:155,duration:1.45},
      {offset:4.2,cycle:14.3,startX:.57,startY:0,angle:.92,length:110,duration:1.1},
      {offset:7.1,cycle:19.1,startX:.3,startY:0,angle:.78,length:130,duration:1.35}
    ];
    for (const path of paths) {
      const elapsed = (seconds+path.offset)%path.cycle;
      if (elapsed > path.duration) continue;
      const progress = elapsed/path.duration;
      const brightness = Math.sin(progress*Math.PI);
      const distance = progress*Math.min(w*.75,700);
      const x = path.startX*w+Math.cos(path.angle)*distance;
      const y = -10+Math.sin(path.angle)*distance;
      const length = Math.min(path.length,w*.32);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(path.angle);
      ctx.globalAlpha = brightness;
      ctx.fillStyle = '#c4dbff';
      ctx.beginPath();
      ctx.moveTo(-length,0);
      ctx.lineTo(0,-.65);
      ctx.lineTo(0,.65);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0,0,1.65,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

}

const clockOffset=window.parent!==window && location.search.includes('pair=1') ? performance.timeOrigin - window.parent.performance.timeOrigin : 0;
let heroVisible = true, animationFrame = 0, lastFrame = -100;
function tick(time) {
  animationFrame = 0;
  if (document.hidden || !heroVisible) return;
  if (time-lastFrame >= 1000/30) { paint(time); lastFrame = time; }
  if (!reduced.matches) animationFrame = requestAnimationFrame(tick);
}
function resume() {
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  if (!document.hidden && heroVisible) animationFrame = requestAnimationFrame(tick);
}
new ResizeObserver(() => { paint(performance.now()); resume(); }).observe(canvas);
new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; resume(); }).observe(cover);
document.addEventListener('visibilitychange',resume);
reduced.addEventListener('change',resume);
resume();

new MutationObserver(()=>paint(performance.now())).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
