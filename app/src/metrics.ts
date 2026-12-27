// Loaded only by an explicitly enabled site build. Never shipped in a component.
import { components } from "./catalog.js";
const key = "inlay:anonymous-counts";
const consent = document.querySelector<HTMLElement>("#usage-consent");
const ids = new Set(components.map((item) => item.id));
const id = document.body.dataset.component;
function allowed() {
  try {
    return (
      !navigator.globalPrivacyControl &&
      navigator.doNotTrack !== "1" &&
      localStorage.getItem(key) === "yes"
    );
  } catch {
    return false;
  }
}
if (consent) {
  consent.hidden = false;
  const input = consent.querySelector("input")!;
  input.checked = allowed();
  input.disabled =
    !!navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  input.onchange = () => {
    try {
      if (input.checked) localStorage.setItem(key, "yes");
      else {
        localStorage.removeItem(key);
        localStorage.removeItem(key + ":day");
        sessionStorage.removeItem(key + ":source");
      }
    } catch {
      input.checked = false;
    }
  };
}

function classify(host: string) {
  return /^(www\.)?(google\.com|bing\.com|duckduckgo\.com)$/.test(host)
    ? "search"
    : host === "github.com"
      ? "github"
      : [
            "x.com",
            "t.co",
            "news.ycombinator.com",
            "21st.dev",
            "www.producthunt.com",
          ].includes(host)
        ? "community"
        : host && host !== location.hostname
          ? "other"
          : "unknown";
}
const path = location.pathname.replace(/index\.html$/, "");
function count(event: string, value = 1) {
  if (!allowed() || (id && !ids.has(id))) return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const first = localStorage.getItem(key + ":day");
    if (!first) localStorage.setItem(key + ":day", today);
    let channel = sessionStorage.getItem(key + ":source");
    if (!channel) {
      const host = document.referrer ? new URL(document.referrer).hostname : "";
      channel = classify(host);
      sessionStorage.setItem(key + ":source", channel);
    }
    fetch("/api/count", {
      method: "POST",
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        path,
        value,
        channel,
        returning: !!first && first < today,
      }),
    }).catch(() => {});
  } catch {} // Counting must never interrupt the product.
}
try {
  if (allowed() && !sessionStorage.getItem(key + ":source")) {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    sessionStorage.setItem(key + ":source", classify(host));
  }
} catch {}
// Count visible time only. Never send query strings, fragments or account details.
let started: number | null = null;
let viewed = false;
let remainder = 0;
function begin() {
  if (started !== null || document.hidden || !allowed()) return;
  started = performance.now();
  if (!viewed) count("page_view");
  viewed = true;
}
function flush() {
  if (started === null) return;
  const now = performance.now();
  remainder += Math.min(60000, now - started);
  started = now;
  const seconds = Math.floor(remainder / 1000);
  remainder -= seconds * 1000;
  if (seconds) count("visible_seconds", seconds);
}
function reset() {
  started = null;
  remainder = 0;
  viewed = false;
  begin();
}
begin();
setInterval(flush, 30000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    flush();
    started = null;
  } else begin();
});
window.addEventListener("pagehide", () => {
  flush();
  started = null;
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) reset();
});
window.addEventListener("storage", (e) => {
  if (e.key === key) reset();
});
consent?.addEventListener("change", reset);
document.addEventListener("click", (e) => {
  if (
    e.target instanceof Element &&
    e.target.closest('a[href^="https://github.com/"]')
  )
    count("github_clicked");
});
document.addEventListener("inlay-download", () => count("download_clicked"));
if (id) {
  let interacted = false;
  window.addEventListener("message", (e) => {
    const frame = document.querySelector<HTMLIFrameElement>("#detail-frame");
    if (
      !interacted &&
      frame &&
      !frame.hidden &&
      e.source === frame.contentWindow &&
      e.origin === "null" &&
      e.data?.type === "inlay-interacted"
    ) {
      interacted = true;
      count("component_interacted");
    }
  });
  document.addEventListener("inlay-saved", () => count("component_saved"));
  document
    .querySelector("#share-component")
    ?.addEventListener("click", () => count("share_clicked"));
}
document.addEventListener("inlay-copied", ({ target }) => {
  if (!(target instanceof Element)) return;
  if (target.matches("#copy-source,[data-source]")) count("code_copied");
  if (target.matches("#copy-agent")) count("prompt_copied");
  if (target.matches("#copy-command")) count("install_command_copied");
  if (target.matches('[data-copy="demo-command"]'))
    count("install_command_copied");
  if (target.matches("#copy-example")) count("prompt_copied");
});
