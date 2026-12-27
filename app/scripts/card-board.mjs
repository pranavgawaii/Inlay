// Local-only review board. Serve only the manifest's WebPs and this page.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
const paths = [
  "",
  "components/",
  "docs/",
  "fonts/",
  "community/",
  "privacy/",
  ...JSON.parse(await readFile("catalog.json")).map(
    (i) => "components/" + i.id + "/",
  ),
];
const allowed = new Set();
async function board() {
  const cards = [];
  for (const path of paths) {
    const { window } = new JSDOM(await readFile("site/" + path + "index.html", "utf8"));
    const doc = window.document;
    const get = (k) =>
      doc.querySelector('meta[name="twitter:' + k + '"]').content;
    const src = new URL(get("image"));
    if (!/^\/assets\/social\/[a-z0-9-]+\.webp$/.test(src.pathname))
      throw Error("Invalid card image");
    allowed.add(src.pathname);
    cards.push({
      url: doc.querySelector("link[rel=canonical]").href,
      title: get("title"),
      alt: get("image:alt"),
      src: src.pathname + src.search,
      path: "/" + path,
    });
    window.close();
  }
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Inlay · Share cards</title>
<style>
body{background:#101012;color:#fafafa;font:15px system-ui;margin:36px auto;width:min(94%,1480px)}header,nav,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,footer{justify-content:space-between}h1{font-size:32px;letter-spacing:-1.5px;margin:0}p,a{color:#bcbac6}nav{margin:24px 0}button,input{border:1px solid #414047;border-radius:50px;background:#1a191d;color:inherit;font:inherit;padding:9px 16px;cursor:pointer}button:hover,button[aria-pressed=true]{background:#d1bdff;color:#17141f}input{cursor:text;max-width:80%}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(385px,100%),1fr));gap:28px 18px}article{min-width:0}article button{position:relative;display:block;overflow:hidden;width:100%;padding:0;border-radius:18px;cursor:zoom-in}img{display:block;width:100%;aspect-ratio:2/1;object-fit:cover}article span{position:absolute;bottom:9px;left:10px;max-width:89%;background:#000c;color:white;padding:3px 7px;border-radius:5px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:12px}footer{margin:9px 3px;font-size:13px}a{text-decoration:none}a:hover{text-decoration:underline}dialog{padding:12px;border:1px solid #484650;border-radius:18px;color:inherit;background:#18171e;width:min(1200px,90vw)}dialog img{aspect-ratio:1200/630;border-radius:9px}dialog::backdrop{background:#000c}dialog a{overflow-wrap:anywhere}small{color:#b79af0}
</style>
<header><h1>Inlay / Share cards</h1><a href="http://127.0.0.1:5204/">Open Inlay</a></header>
<p>Approximate X feed crop · Select a card to inspect its full 1200 × 630 image and canonical URL.</p>
<nav><button aria-pressed="true">All</button><button>Product</button><button>Components</button><input type="search" aria-label="Filter cards" placeholder="Find a card"><small></small></nav>
<main></main><dialog><img alt=""><footer><a></a><button>Close</button></footer></dialog>
<script>
const cards=${JSON.stringify(cards).replaceAll("<", "\\u003c")},main=document.querySelector('main'),dialog=document.querySelector('dialog'),q=document.querySelector('input');
let group=0;
for(const c of cards){
 let el=document.createElement('article');el.innerHTML='<button><img><span></span></button><footer><a></a><a>WebP</a></footer>';
 let [link,artwork]=el.querySelectorAll('a');link.href='http://127.0.0.1:5204'+c.path;link.textContent=c.path;artwork.href=c.src;
 let img=el.querySelector('img');img.src=c.src;img.alt=c.alt;el.querySelector('span').textContent=c.title;
 el.firstChild.onclick=()=>{let full=dialog.querySelector('img');full.src=c.src;full.alt=c.alt;let a=dialog.querySelector('a');a.href=a.textContent=c.url;dialog.showModal()};main.append(el)
}
dialog.querySelector('button').onclick=()=>dialog.close();
function filter(){let count=0;cards.forEach((c,i)=>{let show=(!group||group===(c.path.startsWith('/components/')&&c.path!='/components/'?2:1))&&(c.title+c.path).toLowerCase().includes(q.value.trim().toLowerCase());main.children[i].hidden=!show;if(show)count++});document.querySelector('small').textContent=count+' cards'}
document.querySelectorAll('nav button').forEach((b,i,all)=>b.onclick=()=>{group=i;all.forEach(x=>x.setAttribute('aria-pressed',x===b));filter()});q.oninput=filter;filter()
</script></html>`;
}
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    res.setHeader("Cache-Control", "no-store");
    if (path === "/") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(await board());
    } else if (allowed.has(path)) {
      res.setHeader("Content-Type", "image/webp");
      res.end(await readFile("." + path));
    } else {
      res.writeHead(404);
      res.end();
    }
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end("Card generation failed");
  }
}).listen(5206, "127.0.0.1");
