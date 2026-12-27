"use client";

import { useEffect, useRef } from "react";

export function Pool({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => connectPool(ref.current!), []);
  return (
    <canvas
      ref={ref}
      className={className}
      data-inlay="pool"
      data-gallery-interactive
      aria-label="Blue swimming pool. Tap or press Enter to ripple the water."
      role="button"
      tabIndex={0}
      style={{
        display: "block",
        width: "100%",
        aspectRatio: "16 / 9",
        touchAction: "pan-y",
        backgroundColor: "#77baff",
        cursor: "crosshair",
      }}
    />
  );
}

const fragment = `
precision highp float;
uniform vec2 size;
uniform float t;
uniform vec4 drops[8];

vec2 swell(vec2 p,float phase){
 return vec2(sin(p.x+.85*sin(p.y+phase)+phase)+.57*cos(1.73*p.y-phase),
             cos(p.y+.75*sin(p.x-phase)-phase)+.55*sin(p.x*1.58+phase));
}

// A warped network of moving light ridges over the tiled floor.
float lightNet(vec2 p){
 vec2 cell=floor(p), f=fract(p);
 vec2 best=vec2(8.);
 for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
   vec2 id=vec2(float(i),float(j));
   vec2 seed=(cell+id)*mat2(13.7,63.2,32.9,19.4);
   vec2 delta=id+.5+.36*sin(seed+t*.69)-f;
   float d=dot(delta,delta);
   best=vec2(min(best.x,d),min(best.y,max(best.x,d)));
 }
 return 1.-smoothstep(0.,.095,best.y-best.x);
}

// Staggered rows of ceramic hexagons.
float grout(vec2 p){
 vec2 stepSize=vec2(1.,1.73205);
 vec2 a=mod(p,stepSize)-stepSize*.5;
 vec2 b=mod(p+stepSize*.5,stepSize)-stepSize*.5;
 vec2 q=abs(dot(a,a)<dot(b,b)?a:b);
 return smoothstep(.438,.501,max(q.x,dot(q,vec2(.5,.866025))));
}

// Bend the mosaic in body space so the markings travel with the tail.
float oval(vec2 p,vec2 axes) {
 return 1.-smoothstep(.9,1.,length(p/axes));
}
vec3 mosaic(vec2 p,vec3 base) {
 if(max(abs(p.x),abs(p.y))>.27)return base;
 float along=smoothstep(-.1,.22,p.x);
 float beat=t*4.3+.55*sin(t*1.1);
 p.y-=along*(.014+.032*along)*sin(beat-4.1*along);
 vec2 grid=p*145.;
 vec2 q=(floor(grid)+.5)/145.;
 float join=smoothstep(.34,.5,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
 q.y-=.6*q.x*q.x;
 float u=clamp((q.x+.15)/.27,0.,1.);
 float width=.064*sqrt(max(0.,1.-pow(abs(2.*u-1.),2.)))*(1.38-1.16*u);
 float body=1.-smoothstep(width,width+.003,abs(q.y));
 if(u<=0.||u>=1.)body=0.;
 vec2 fin=vec2(q.x+.044,abs(q.y)-(.062+.005*sin(beat+.6)));
 vec2 tail=vec2(q.x-.149,abs(q.y)-.023);
 float fins=oval(mat2(.86,-.51,.51,.86)*fin,vec2(.053,.018));
 float fan=oval(mat2(.84,-.54,.54,.84)*tail,vec2(.066,.022));
 vec3 porcelain=vec3(.76,.90,1.);
 vec3 ink=vec3(.04,.19,.58);
 vec3 color=mix(base,mix(porcelain,ink,.12),max(fan,fins)*.98);
 float mark=oval(q+vec2(.093,.007),vec2(.029,.032))+oval(q-vec2(.016,.026),vec2(.054,.032))+oval(q-vec2(.066,-.019),vec2(.021,.018));
 vec3 glaze=mix(porcelain,ink,min(mark,1.));
 if(length(vec2(q.x+.119,abs(q.y)-.032))<.008)glaze=ink;
 color=mix(color,glaze,body);
 return mix(base,color,.79*(1.-join*.55));
}

void main(){
 vec2 uv=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size;
 vec2 ratio=size/min(size.x,size.y);
 vec2 p=uv*ratio;
 vec2 wake=vec2(0.);
 for (int k=0;k<8;k++){
   vec4 drop=drops[k];
   if(drop.w<=0.) continue;
   vec2 d=(uv-drop.xy)*ratio;
   float r=length(d);
   float age=t-drop.z;
   float dist=r-age*.42;
   wake+=d/max(.003,r)*sin(118.*dist)*exp(-340.*dist*dist-age*2.4)*drop.w;
 }
 vec2 low=swell(p*9.,t*.48);
 vec2 high=swell(p*29.+low*.52,t*.83);
 vec2 chop=swell(p*63.+high*.5,t*1.17);
 vec2 floorPos=p+.010*low+.004*high+.0015*chop+.021*wake;
 float seam=grout(floorPos*vec2(13.,16.));
 float depth=clamp(.18+.62*uv.y-.24*uv.x+.13*sin(floorPos.x*3.+floorPos.y*2.)+.035*low.x,0.,1.);
 vec3 water=mix(vec3(.56,.81,1.),vec3(.075,.32,.86),depth);

 water-=vec3(.043,.055,.043)*seam;
 // Follow the tangent of a slow oval. The nose points along local -X.
 float phase=.85+.41*t+.055*sin(t*1.4);
 vec2 radius=vec2(min(.27*ratio.x,.57),.23);
 vec2 center=.5*ratio+radius*vec2(cos(phase),sin(phase));
 vec2 back=normalize(radius*vec2(sin(phase),-cos(phase)));
 vec2 delta=p-center+.004*low+.002*high+.012*wake;
 vec2 art=vec2(dot(delta,back),dot(delta,vec2(-back.y,back.x)));
 water=mosaic(art,water);
 vec2 caustic=p*4.8+.16*low+.047*high+.018*chop+.25*wake;
 float glint=lightNet(caustic)+.42*lightNet(caustic*1.61+5.);
 water+=vec3(1.,.99,.78)*(.018*high.x+.013*low.y+.012*chop.y+.16*glint);
 water+=vec3(.12,.11,.09)*(wake.y-wake.x);
 gl_FragColor=vec4(water,1.);
}`;

export function connectPool(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl?.createShader) return;
  const program = gl.createProgram()!;
  function attach(type: number, src: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, src);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  attach(
    gl.VERTEX_SHADER,
    "attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}",
  );
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const vertex = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(vertex);
  gl.vertexAttribPointer(vertex, 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, "size"),
    time = gl.getUniformLocation(program, "t"),
    waves = gl.getUniformLocation(program, "drops[0]");
  const drops = new Float32Array(32);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    frame = 0,
    clock = 0,
    last = 0,
    cursor = 0,
    previous = -1;
  const draw = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!motion.matches) frame = requestAnimationFrame(draw);
    if (last && now - last < 30 && frame) return;
    clock += last ? Math.min(0.066, (now - last) / 1000) : 0;
    last = now;
    for (let i = 0; i < 32; i += 4)
      if (clock - drops[i + 2] > 2.3) drops[i + 3] = 0;
    gl.uniform1f(time, clock);
    gl.uniform4fv(waves, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (motion.matches) drops.fill(0);
    frame = requestAnimationFrame(draw);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 2, 1440 / w, 1024 / h);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(size, canvas.width, canvas.height);
    refresh();
  }
  function ripple(e?: PointerEvent) {
    if (motion.matches) return;
    const trail = e?.type === "pointermove";
    if (trail && clock - previous < 0.064) return;
    const rect = canvas.getBoundingClientRect();
    drops.set(
      [
        e ? (e.clientX - rect.left) / rect.width : 0.5,
        e ? (e.clientY - rect.top) / rect.height : 0.5,
        clock,
        trail ? 0.57 : 1.65,
      ],
      cursor,
    );
    cursor = (cursor + 4) % 32;
    previous = clock;
  }
  const events = new AbortController(),
    opts = { signal: events.signal };
  canvas.addEventListener("pointermove", ripple, opts);
  canvas.addEventListener("pointerdown", ripple, opts);
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ripple();
      }
    },
    opts,
  );
  document.addEventListener("visibilitychange", refresh, opts);
  motion.addEventListener("change", refresh, opts);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  const layout = new ResizeObserver(resize);
  layout.observe(canvas);
  resize();
  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    observer.disconnect();
    layout.disconnect();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
