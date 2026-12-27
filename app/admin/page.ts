export const dashboard = (nonce:string) => String.raw`<!doctype html>
<html lang="en">
  <meta charset="utf-8" /><meta
    name="viewport"
    content="width=device-width,initial-scale=1"
  /><title>Analytics · Inlay</title>
  <style>
    @font-face {
      font-family: Jost;
      font-display: swap;
      src: url(/assets/fonts/jost-latin.woff2);
      font-weight: 100 900;
    }
    * {
      box-sizing: border-box;
    }
    body{color-scheme:light;--paper:white;--text:#202026;--rail:#fafafb;--hover:#efecfc;margin:0;font:400 15px/1.45 Jost,system-ui,sans-serif;color:var(--text);background:var(--paper);--line:#e4e4e9;--soft:#f6f6f8;--ink:#666674;--iris:#694cc8;font-variant-numeric:tabular-nums}
    button,select{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0}
    select,#refresh{background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:7px 12px;box-shadow:0 1px 2px #15152208;font-size:14px}
    button:hover,select:hover{background:var(--hover)}
    :focus-visible{outline:2px solid var(--iris);outline-offset:2px}
    a{color:var(--iris)}
    h1,h2,p{margin:0}
    h1{font-size:23px;letter-spacing:-.6px;font-weight:550}
    h2,strong,b{font-size:17px;font-weight:550}
    p,small,footer,.sub,.legend span{font-size:13px;color:var(--ink)}
    header{position:fixed;inset:0 auto 0 0;width:208px;display:flex;flex-direction:column;padding:20px 14px;border-right:1px solid var(--line);background:var(--rail)}
    header strong,header small,nav button,.flex,.filters,.item,.legend,.key{display:flex;align-items:center;gap:10px}
    header strong{padding:0 10px;font-size:21px;letter-spacing:-.6px}
    header img{width:26px}
    header small{margin-top:auto;padding:10px 6px 0}
    header svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
    nav{margin-top:38px}
    nav button{width:100%;color:var(--ink);padding:10px 12px;margin-bottom:4px;border-radius:7px}
    nav button[aria-pressed=true]{color:var(--iris);background:var(--hover);font-weight:500}
    main{margin-left:208px;padding:0 clamp(16px,2vw,36px) 32px}
    .flex,.legend{justify-content:space-between}
    .title{padding:18px 0;border-bottom:1px solid var(--line);margin-bottom:14px}
    #owner-email{overflow-wrap:anywhere;margin:6px;font-size:12px;text-wrap:balance}
    #source:before,.key i{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#16805d;margin-right:7px}
    #source[data-offline=true]:before{background:#cb4928}
    #metrics,#lists,#actions{display:grid;gap:12px}
    #metrics{grid-template-columns:repeat(4,1fr)}
    #metrics button,.chart,.box,#actions{border:1px solid var(--line);background:var(--soft);border-radius:12px;overflow:hidden}
    #metrics button{text-align:left;padding-top:11px;text-indent:16px;font-size:14px}
    #metrics b{display:block;background:var(--paper);border-top:1px solid var(--line);padding:12px 0;margin-top:10px;border-radius:11px;font-size:clamp(23px,2.3vw,36px);letter-spacing:-.045em}
    #metrics button:hover,#metrics button[aria-pressed=true]{border-color:#ab9bdb;background:var(--hover)}
    .chart{position:relative;margin:16px 0}
    .legend,.box>.flex{padding:15px 18px;font-size:17px;font-weight:500}
    .legend span{font-weight:400}
    .key{padding:15px 18px 6px;border-radius:12px 12px 0 0;background:var(--paper);border-top:1px solid var(--line);flex-wrap:wrap;font-size:13px}
    .key span{border:1px solid var(--line);border-radius:6px;padding:4px 9px}
    .key i{border-radius:2px}
    #plot{background:var(--paper);padding:16px 0;cursor:crosshair;min-height:110px}
    #plot svg{display:block;fill:var(--ink);font-size:12px}
    .track{fill:transparent}
    .selected .track{fill:#7158cd10}
    #tip{position:absolute;top:108px;background:var(--paper);border-radius:10px;border:1px solid var(--line);padding:12px 14px;box-shadow:0 6px 22px #17132718;font-size:13px;pointer-events:none;max-width:100%}
    #tip div{display:flex;justify-content:space-between;gap:18px;margin-top:5px}
    #tip b,#tip strong{font-size:14px}
    .current,.more{color:var(--iris)}
    #lists{grid-template-columns:1.2fr 1fr;margin-bottom:22px}
    #lists.single{grid-template-columns:1fr}
    .box{min-width:0;background:var(--paper)}
    .box>.flex{background:var(--soft)}
    .item,.sub,.more,.box>p{width:100%;padding:10px 16px;border-top:1px solid var(--line)}
    .item{text-align:left;min-height:48px}
    .item img{width:42px;border-radius:5px}
    .item b{margin-left:auto;font-size:15px}
    .name{flex:1}
    .name i{display:block;width:var(--p);height:3px;background:#927be1;margin-top:4px}
    .route,.sub{display:grid;grid-template-columns:minmax(0,1fr) 46px 46px 75px;gap:5px;text-align:right}
    .path,.sub span:first-child{text-align:left;overflow-wrap:anywhere}
    #actions{grid-template-columns:repeat(6,1fr);margin:10px 0 16px;gap:1px;background:var(--line)}
    #actions div{background:var(--paper);padding:12px;font-size:13px;color:var(--ink)}
    #actions b{display:block;color:var(--text);font-size:23px}
    dialog,#lock{width:min(420px,92vw);margin:auto;padding:24px;border:1px solid var(--line);border-radius:16px;overflow-wrap:anywhere}
    #lock{margin:15vh auto;text-align:center}
    #lock img{width:44px}
    dialog::backdrop{background:#15152166}
    #close{font-size:24px;width:36px}
    #detail img{width:100%;border-radius:10px;margin-top:12px}
    #detail p,#lock p{font-size:16px;margin:12px 0;line-height:1.8}
    @media(max-width:1120px){#lists{grid-template-columns:1fr}#actions{grid-template-columns:repeat(3,1fr)}}
    @media(max-width:920px){
      header{position:static;width:auto;flex-direction:row;align-items:center;justify-content:space-between;padding:10px;border-bottom:1px solid var(--line)}
      nav{display:flex;margin:0}nav button{margin:0;width:auto}
      main{margin:0}#owner-email{display:none}
    }
    @media(max-width:650px){
      header small,nav svg{display:none}
      header strong{font-size:16px;gap:4px;padding:0}header img{width:19px}
      nav button{padding:9px 6px;font-size:13px}
      main{padding:0 10px 20px}.title{align-items:start;flex-wrap:wrap}
      .filters{gap:6px}#metrics{grid-template-columns:1fr 1fr;gap:8px}
      #metrics b{margin-top:6px;padding:7px 0}
      .legend,.box>.flex,.key,.item,.sub{padding:10px}
      .key{gap:4px}.key span{padding:3px 5px;font-size:12px}
      .route,.sub{font-size:12px;grid-template-columns:minmax(0,1fr) 35px 36px 60px}
      #actions{grid-template-columns:repeat(2,1fr)}
    }
    body.dark{color-scheme:dark;--paper:#161619;--rail:#111114;--soft:#202024;--text:#f5f4fa;--line:#35353c;--ink:#b4b3bf;--iris:#c5afff;--hover:#302944}
    .dark dialog{background:var(--paper);color:var(--text)}
    #theme{width:38px;height:38px;vertical-align:middle;border:0;color:var(--ink)}
    #theme svg{width:21px;vertical-align:middle;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round}
    #theme,#refresh,select,nav button,.more,#close{border-radius:999px}
    #theme[aria-pressed=true]{background:var(--hover);color:var(--iris)}
    #refresh{background:var(--text);color:var(--paper);padding-inline:18px}
    #refresh:hover{opacity:.85}
    .filters{flex-wrap:wrap}
    @media(max-width:650px){
      .filters{width:100%}
      .filters select{margin-left:auto}
      .legend,.box>.flex{flex-wrap:wrap}
      #metrics button{padding-inline:10px;text-indent:0}
      #metrics b{margin-inline:-10px;padding-inline:10px}
      .key span{white-space:nowrap}
    }
    @media(max-width:370px){
      header strong{font-size:0;gap:0}
      .filters select,#refresh{padding-inline:10px}
    }
  </style>
  <body class="dark">
  <script nonce="${nonce}">
    try { if (sessionStorage.getItem("inlay-theme")==="light") document.body.classList.remove("dark"); } catch {}
  </script>
  <div id="lock">
    <img width="44" alt="Inlay" src="/assets/mark.svg" />
    <h2>Private analytics</h2>
    <p id="message">Checking your Clerk session…</p>
    <a href="/components/">Back to Inlay</a>
  </div>
  <div hidden id="app">
    <header>
      <strong><img src="/assets/mark.svg" alt="" />Inlay</strong>
      <nav>
        <button><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 3a9 9 0 1 0 11 11H10Z M14 2v8h8a9 9 0 0 0-8-8Z"/></svg>Overview</button>
        <button><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5Z M9 11h6M9 15h5"/></svg>Pages</button>
        <button><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z"/></svg>Components</button>
      </nav>
      <small
        ><svg viewBox="0 0 24 24" fill="none" stroke-width="1.7">
          <rect x="5" y="10" width="14" height="11" rx="3" />
          <path d="M8 10V7a4 4 0 018 0v3" /></svg
        >Private · Owner</small
      >
      <p hidden id="owner-email"></p>
    </header>
    <main>
      <div class="title flex">
        <div>
          <h1>Analytics</h1>

          <p>inlay.lol &nbsp;·&nbsp; <span id="updated"></span></p>
        </div>
        <div class="filters"><button type="button" id="theme" aria-label="Light theme"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M12 3a9 9 0 0 0 0 18Z"/></svg></button><button id="refresh" type="button">Refresh</button>
        <select id="range" aria-label="Date range">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="1">Today</option>
        </select></div>
      </div>
      <p id="source" style="margin:0 0 16px;line-height:1.6"></p><section>
        <div id="metrics"></div>
        <div class="chart">
          <div class="legend"></div>
          <div class="key"></div><div id="plot"></div>
          <output hidden id="tip"></output>
        </div>
      </section>
      <div id="lists"></div>
      <h2>Actions · Opt-in</h2>
      <div id="actions" aria-label="Opt-in events"></div>
      <footer>
        Cloudflare estimates visits and page views, excluding detected bots. Visits count entries, including repeat visits. Time, interactions and copies cover opted-in activity only. Visible time
        excludes hidden tabs. Copies count code and prompt actions, not
        installations.<br /><a
          href="https://dash.cloudflare.com/8294df7b2cc0a26511c5fc8330608380/web-analytics/overview/page-views?siteTag~in=a08b386a79e342dbaddb2c61defcccd1&excludeBots=Yes"
          target="_blank"
          rel="noreferrer"
          >Open live Cloudflare traffic</a
        >
      </footer>
    </main>
    <dialog>
      <div class="flex">
        <h2></h2>
        <button aria-label="Close" id="close">×</button>
      </div>
      <div id="detail"></div>
    </dialog>
  </div>
  <script type="module" nonce="${nonce}">
    const lock = document.querySelector("#lock"),
      app = document.querySelector("#app");
    const theme = document.querySelector("#theme");
    function setTheme(dark) {
      document.body.classList.toggle("dark",dark);
      theme.setAttribute("aria-pressed",String(!dark));
      theme.title = dark ? "Use light mode" : "Use dark mode";
    }
    let darkMode = document.body.classList.contains("dark");
    setTheme(darkMode);
    theme.onclick = () => {
      darkMode = !darkMode;
      setTheme(darkMode);
      try { sessionStorage.setItem("inlay-theme", darkMode?"dark":"light"); } catch {}
      window.dispatchEvent(new Event("resize"));
    };
    function stop(message) {
      app.hidden = true;
      app.replaceChildren();
      lock.hidden = false;
      document.querySelector("#message").textContent = message;
    }
    async function start() {
      const { loadClerk } = await import("/assets/js/session.js");
      const clerk = await loadClerk();
      const session = clerk.session;
      if (!session)
        return stop(
          "Sign in on Inlay with the owner account, then reopen this page.",
        );
      const response = await fetch("?report=1", {
        cache: "no-store",
        headers: { Authorization: "Bearer " + (await session.getToken()) },
      });
      if (!response.ok)
        return stop(
          response.status === 403
            ? "Owner access required."
            : response.status === 401
              ? "Session expired. Sign in again."
              : "Report unavailable. Try again later.",
        );
      let { today, catalog, results, traffic } = await response.json();
      if (session.id !== clerk.session?.id) return location.reload();
      const email = session.user?.primaryEmailAddress;
      if (email?.verification?.status === "verified" && email.emailAddress) {
        const owner = document.querySelector("#owner-email");
        owner.textContent = "" + email.emailAddress;
        owner.hidden = false;
      }
      clerk.addListener(({ session: current }) => {
        if (current?.id !== session.id) location.reload();
      });
      window.addEventListener("pagehide", () => {
        app.hidden = true;
      });
      window.addEventListener("pageshow", (e) => {
        if (e.persisted) location.reload();
      });
      lock.hidden = true;
      app.hidden = false;

      const $ = (q) => document.querySelector(q),
        fmt = (n) => n.toLocaleString("en-US"),
        time = (s) =>
          Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s";
      let tab = 0,
        metric = 0,
        days = 7,
        sort = "Total",
        order = "Views",
        points = [],
        labels = [];
      const names = [
        "Visits",
        "Page views",
        "Avg. visible time",
        "Copies",
      ];
      const pages = [
        ["/", "Home"],
        ["/components/", "Components"],
        ["/fonts/", "Fonts"],
        ["/docs/", "Installation"],
        ["/community/", "Community"],
        ["/privacy/", "Privacy"],
        ...catalog.map((c) => ["/components/" + c.id + "/", c.name]),
      ];
      function summary() {
        const keys = Array.from({ length: days }, (_, i) =>
          new Date(Date.parse(today) - (days - 1 - i) * 86400000)
            .toISOString()
            .slice(0, 10),
        );
        labels = keys;
        points = keys.map(() => [0, 0, 0, 0, 0]);
        const extra = new Set();
        const normalized = (traffic?.rows || []).map(row => {
          const path = row.path.split(/[?#]/)[0].replace(/index[.]html$/, "").replace(/[/]+$/, "") + "/";
          if (!pages.some(([p]) => p === path) && keys.includes(row.day)) extra.add(path);
          return {...row,path};
        });
        for (const row of results) {
          if (keys.includes(row.day) && !pages.some(([p]) => p === row.path)) extra.add(row.path);
        }
        const all = pages.concat(Array.from(extra, path => [path, path]));
        return all.map(([path, name]) => {
          let views = 0, visits = 0;
          for (const row of normalized) {
            const j = keys.indexOf(row.day);
            if (row.path !== path || j < 0) continue;
            points[j][0] += row.visits;
            points[j][1] += row.views;
            views += row.views;
            visits += row.visits;
          }
          const totals = Object.create(null);
          for (const row of results) {
            const j = keys.indexOf(row.day);
            if (row.path !== path || j < 0) continue;
            totals[row.event] = (totals[row.event] || 0) + row.n;
            const k = [
              "component_interacted",
              "page_view",
              "visible_seconds",
              "code_copied",
              "prompt_copied",
            ].indexOf(row.event);
            if (k > 0) points[j][k === 1 ? 4 : Math.min(3, k)] += row.n;
          }
          const {
            page_view: sample = 0,
            visible_seconds: sec = 0,
            code_copied: Code = 0,
            prompt_copied: Prompt = 0,
          } = totals;
          return {
            path,
            name,
            views,
            sec,
            visits, sample, avg: sample ? Math.round(sec / sample) : 0,
            Code,
            Prompt,
            Total: Code + Prompt,
            img: catalog.find(c=>path==="/components/"+c.id+"/")?.img,
            totals,
          };
        });
      }
      const plot = $("#plot"), tip = $("#tip");
      let inspect;
      function dismiss() {
        tip.hidden = true;
        plot.querySelector(".selected")?.classList.remove("selected");
      }
      function chart() {
        dismiss();
        inspect = null;
        plot.removeAttribute("tabindex");
        plot.removeAttribute("role");
        plot.removeAttribute("aria-label");
        const compare = metric < 2 && tab === 0;
        const series = compare ? [1,0,3] : [metric];
        const colors = darkMode ? ["#54d0ad","#ff916e","#bb9bff","#95baff"] : ["#12826a","#cf592f","#694cc8","#577bd1"];
        const value = (p,k) => k===2 ? (p[4] ? Math.round(p[2]/p[4]) : null) : p[k];
        const values = points.map(p => value(p,metric));
        $(".key").innerHTML = "";
        if ((metric < 2 && !traffic) || values.every(v => v === null)) {
          plot.textContent = metric < 2 ? "Traffic data unavailable." : "No opted-in page views for this period.";
          return;
        }
        const w = plot.clientWidth, h = w < 540 ? 175 : 245;
        if(!w) return;
        const format = v => v === null ? "No sample" : metric === 2 ? time(v) : fmt(v);
        const step = Math.max(1,Math.ceil(Math.max(...points.flatMap(p=>series.map(k=>value(p,k)??0)))/4));
        const left = Math.max(44,format(4*step).length*8+20);
        const cell = (w-left-14)/days, bar = Math.min(34,cell*.42);
        const x = i => left + cell*(i+.5), y = n => 14+h*(1-n/(4*step));
        const date = (i,full=false) => new Date(labels[i]).toLocaleDateString("en-US", {
          month:"short",day:"numeric",weekday:full?"short":undefined,timeZone:"UTC"
        });
        const peak = values.indexOf(Math.max(...values));
        $(".key").innerHTML = series.map(k => '<span><i style="background:'+colors[k]+'"></i>'+names[k]+'</span>').join("") +
          (peak>=0 && values[peak]>0 ? '<small style="margin-left:auto">Peak '+names[metric].toLowerCase()+' · '+date(peak)+' · '+format(values[peak])+'</small>' : '');
        let svg = '<svg width="100%" height="'+(h+44)+'" aria-hidden="true">';
        for(let i=0;i<=4;i++){
          const row=y(i*step);
          svg+='<text x="10" y="'+(row+4)+'">'+format(i*step)+'</text><path stroke="var(--line)" stroke-dasharray="3 5" d="M'+left+' '+row+'H'+(w-14)+'"/>';
        }
        for(const k of series){
          const color=colors[k];
          let line="";
          points.forEach((p,i)=>{
            const v=value(p,k);
            if(v===null) return;
            if(k===3 || days===1){
              const width=days===1?bar*(1-series.indexOf(k)*.3):bar;
              if(v>0) svg+='<rect fill="'+color+'" fill-opacity=".32" stroke="'+color+'" x="'+(x(i)-width/2)+'" y="'+y(v)+'" width="'+width+'" height="'+(y(0)-y(v))+'" rx="3"/>';
              return;
            }
            const prev=i?value(points[i-1],k):null;
            const mid=x(i)-cell/2;
            line+=prev===null?'M'+x(i)+' '+y(v):' C'+mid+' '+y(prev)+' '+mid+' '+y(v)+' '+x(i)+' '+y(v);
            if(k===2 || (i===peak && k===metric)) svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="var(--paper)" stroke="'+color+'" stroke-width="2"/>';
          });
          if(line) svg+='<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="'+(metric===k?2.6:1.8)+'"/>';
        }
        const stride=Math.max(1,Math.ceil(64/cell));
        values.forEach((v,i)=>{
          svg+='<g><rect class="track" x="'+(x(i)-cell/2)+'" y="4" width="'+cell+'" height="'+(h+12)+'"/>';
          if((days-1-i)%stride===0){
            const anchor=cell>=54?"middle":i===days-1?"end":i<stride/2?"start":"middle";
            svg+='<text x="'+x(i)+'" y="'+(h+37)+'" text-anchor="'+anchor+'">'+date(i)+'</text>';
          }
          svg+='</g>';
        });
        plot.innerHTML = svg + '</svg>';
        plot.tabIndex = 0;
        plot.setAttribute("role","group");
        const groups = plot.querySelectorAll("g");
        let index = days-1;
        const describe = i => date(i,true)+" · "+names[metric]+" · "+format(values[i]);
        plot.setAttribute("aria-label", names[metric]+" by day in UTC. Use arrow keys. "+describe(index));
        inspect = (i) => {
          index = Math.max(0, Math.min(days-1,i));
          dismiss();
          groups[index].classList.add("selected");
          const p = points[index];
          tip.innerHTML = "<strong>"+date(index,true)+" · UTC</strong>" +
            names.map((n,k)=>'<div class="'+(metric===k?'current':'')+'">'+(k===2?"Avg. time":n)+'<b>'+
              (k<2 && !traffic ? "N/A" : k===2 ? p[4]?time(Math.round(p[2]/p[4])):"No sample" : fmt(p[k]))+'</b></div>').join("");
          tip.hidden = false;
          const pos = x(index), shift = Math.min(cell/2,36)+8;
          tip.style.left = Math.max(0, Math.min(w-tip.offsetWidth,pos>w/2?pos-shift-tip.offsetWidth:pos+shift))+"px";
        };
        plot.onfocus = () => inspect?.(index);
        plot.onkeydown = e => {
          if (e.key==="Escape") return dismiss();
          const next = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:days-1}[e.key];
          if (Number.isInteger(next)) {e.preventDefault(); inspect?.(next);}
        };
        plot.onpointerdown = plot.onpointermove = e => {
          if (e.type==="pointermove" && e.pointerType==="touch" && !e.buttons) return;
          inspect?.(Math.floor((e.clientX-plot.getBoundingClientRect().left-left)/cell));
        };
      }
      plot.onblur = plot.onpointercancel = dismiss;
      plot.onpointerleave = e => { if(e.pointerType!=="touch") dismiss(); };
      document.addEventListener("pointerdown", e => { if(!plot.contains(e.target)) dismiss(); });
      function escapePath(path) {
        const span = document.createElement("span");
        span.textContent = path;
        return span.innerHTML;
      }
      function render() {
        $("#source").dataset.offline = String(!traffic);
        const source = traffic ? "Cloudflare · Auto-refresh every 30s" : "Cloudflare unavailable · Check the production analytics token";
        $("#source").textContent = source + " · Time and copies include opt-in activity only";
        $("h1").textContent = ["Analytics","Pages","Components"][tab];
        let data = summary(),
          sums = [0, 1, 2, 3].map((k) => points.reduce((a, p) => a + p[k], 0));
        sums[2] = Math.round(sums[2] / (points.reduce((n,p)=>n+p[4],0) || 1));
        document.querySelectorAll("nav button").forEach((b, i) => {
          b.setAttribute("aria-pressed", tab === i);
          b.onclick = () => {
            tab = i;
            metric = [0, 1, 3][i];
            render();
          };
        });
        $("#metrics").innerHTML = names
          .map(
            (n, i) =>
              '<button aria-pressed="' +
              (metric === i) +
              '" data-metric="' +
              i +
              '">' +
              n +
              "<b>" +
              (i < 2 && !traffic ? "N/A" : i === 2 ? points.some(p=>p[4]) ? time(sums[i]) : "N/A" : fmt(sums[i])) +
              "</b></button>",
          )
          .join("");
        $("#actions").innerHTML = [
          ["component_interacted","interactions"],
          ["github_clicked", "GitHub clicks"],
          ["download_clicked", "download clicks"],
          ["install_command_copied", "CLI copies"],
          ["component_saved", "saves"],
          ["share_clicked", "shares"],
        ]
          .map(
            ([key, label]) =>
              '<div><b>' + fmt(data.reduce((n,d)=>n+(d.totals[key]||0),0)) + "</b>" + label + "</div>",
          )
          .join("");
        $(".legend").innerHTML =
          (tab===0 && metric<2 ? "Traffic" : "Daily " + names[metric].toLowerCase()) +
          "<span>" +
          (metric < 2 ? (traffic ? "Cloudflare · UTC" : "Unavailable") : "Opt-in activity") +
          "</span>";
        chart();
        let top = data.filter((d) => d.img).sort((a, b) => b[sort] - a[sort]);
        let ranked = [...data].sort(
          (a, b) =>
            b[
              { Visits:"visits", Views: "views", "Average time": "avg", "Total time": "sec" }[
                order
              ]
            ] -
            a[
              { Visits:"visits", Views: "views", "Average time": "avg", "Total time": "sec" }[
                order
              ]
            ],
        );
        let select = (key, opts, val) =>
          '<select aria-label="Sort by ' +
          key +
          '" data-sort="' +
          key +
          '">' +
          opts
            .map(
              (o) =>
                "<option " +
                (o === val ? "selected" : "") +
                ">" +
                o +
                "</option>",
            )
            .join("") +
          "</select>";
        let more = (i) =>
          tab
            ? ""
            : '<button class="more" data-tab="' +
              i +
              '">View all ' +
              (i === 1 ? "pages" : "components") +
              "</button>";
        let block =
          '<section class="panel box"><div class="flex"><h2>Most copied</h2>' +
          select("sort", ["Total", "Code", "Prompt"], sort) +
          "</div>" +
          (!tab && !top[0]?.Total ? "<p>No copies recorded for this period.</p>" : top
            .slice(0, tab ? Infinity : 5)
            .map(
              (d) =>
                '<button class="item" data-row="' +
                data.indexOf(d) +
                '"><img src="' +
                d.img +
                '" alt=""><span class="name">' +
                d.name +
                '<i style="--p:' +
                (100 * d[sort]) / (top[0][sort] || 1) +
                '%"></i></span><b>' +
                fmt(d[sort]) +
                "</b></button>",
            )
            .join("")) +
          more(2) +
          "</section>";
        let table =
          '<section class="panel box"><div class="flex"><h2>Top pages</h2>' +
          select("order", ["Views", "Visits", "Average time", "Total time"], order) +
          '</div><div class="sub"><span>Path</span><span>Visits</span><span>Views</span><span>' +
          (order === "Total time" ? "Total" : "Avg. time") +
          "</span></div>" +
          ranked
            .slice(0, tab ? Infinity : 5)
            .map(
              (d) =>
                '<button class="item route" data-row="' +
                data.indexOf(d) +
                '"><span class="path">' +
                escapePath(d.path) +
                "</span><span>" + (traffic ? fmt(d.visits) : "N/A") + "</span><span>" +
                (traffic ? fmt(d.views) : "N/A") +
                '</span><span class="numeric">' +
                (d.sample ? time(order === "Total time" ? d.sec : d.avg) : "N/A") +
                "</span></button>",
            )
            .join("") +
          more(1) +
          "</section>";
        $("#lists").className = tab ? "single" : "";
        $("#lists").innerHTML =
          tab === 1 ? table : tab === 2 ? block : table + block;
        $("#close").onclick = () => $("dialog").close();
        document.querySelectorAll("[data-tab]").forEach(
          (b) =>
            (b.onclick = () => {
              document.querySelectorAll("nav button")[+b.dataset.tab].click();
              scrollTo(0, 0);
            }),
        );
        document.querySelectorAll("[data-metric]").forEach(
          (b) =>
            (b.onclick = () => {
              metric = +b.dataset.metric;
              render();
              document.querySelectorAll("[data-metric]")[metric].focus({preventScroll:true});
            }),
        );
        document.querySelectorAll("[data-sort]").forEach(
          (b) =>
            (b.onchange = () => {
              if (b.dataset.sort === "sort") sort = b.value;
              else order = b.value;
              render();
            }),
        );
        document.querySelectorAll("[data-row]").forEach(
          (b) =>
            (b.onclick = () => {
              let d = data[b.dataset.row];
              $("dialog h2").textContent = d.name;
              $("#detail").innerHTML =
                (d.img ? '<img src="' + d.img + '" alt="">' : "") +
                "<small>" +
                escapePath(d.path) +
                " · UTC</small><p>" + (traffic ? fmt(d.visits) : "N/A") + " visits · " +
                (traffic ? fmt(d.views) : "N/A") +
                " page views<br>" +
                (d.sample ? time(d.avg) : "N/A") +
                " avg. visible time (" + d.sample + " opt-in views)" +
                (d.img
                  ? "<br>" +
                    d.Code +
                     (d.Code === 1 ? " code copy · " : " code copies · ") +
                    d.Prompt +
                    (d.Prompt === 1 ? " prompt copy" : " prompt copies")
                  : "") +
                "<br>GitHub clicks " +
                (d.totals.github_clicked || 0) +
                " · Downloads clicked " +
                (d.totals.download_clicked || 0) +
                "<br>Commands copied " +
                (d.totals.install_command_copied || 0) +
                " · Saves " +
                (d.totals.component_saved || 0) +
                " · Shares " +
                (d.totals.share_clicked || 0) +
                "</p>";
              $("dialog").showModal();
            }),
        );
      }
      $("#range").onchange = (e) => {
        days = Number(e.target.value);
        render();
      };
      function stamp() {
        $("#updated").textContent = (traffic ? "Report checked at " : "Actions checked at ") + new Date().toISOString().slice(11,19) + " UTC";
      }
      let pending = false;
      async function refresh() {
        if (pending || document.hidden || app.hidden || $("dialog").open) return;
        pending = true;
        $("#refresh").disabled = true;
        $("#refresh").textContent = "Checking…";
        try {
          const token = await session.getToken();
          if (!token || session.id !== clerk.session?.id) return location.reload();
          const next = await fetch("?report=1", {
            cache: "no-store", headers: { Authorization: "Bearer " + token },
          });
          if ([401,403].includes(next.status)) return stop("Owner session required. Sign in and reload.");
          if (!next.ok) throw Error();
          const data = await next.json();
          if ($("dialog").open || app.hidden) return;
          if (JSON.stringify(traffic) !== JSON.stringify(data.traffic) || today !== data.today || JSON.stringify(results) !== JSON.stringify(data.results)) {
            traffic = data.traffic;
            today = data.today;
            results = data.results;
            render();
          }
          stamp();
        } catch {
          traffic = null;
          render();
          $("#updated").textContent = "Refresh failed. Previous opt-in totals shown.";
        } finally {
          pending = false;
          $("#refresh").disabled = false;
          $("#refresh").textContent = "Refresh";
        }
      }
      stamp();
      $("#refresh").onclick = refresh;
      setInterval(refresh, 30000);
      document.addEventListener("visibilitychange", refresh);
      $("dialog").addEventListener("close", refresh);
      window.onresize = () => {chart()};
      render();
    }
    start().catch(() => stop("Could not load analytics. Refresh to retry."));
  </script>
</body>
</html>
`;
