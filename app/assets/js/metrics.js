// Loaded only by an explicitly enabled site build. Never shipped in a component.
import { components } from "./catalog.js";
const key = "inlay:anonymous-counts";
const consent = document.querySelector("#usage-consent");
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
  const input = consent.querySelector("input");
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

function classify(host) {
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
function count(event, component = id) {
  if (!ids.has(component) || !allowed()) return;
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
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        component,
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
if (id) {
  count("component_viewed");
  let interacted = false;
  window.addEventListener("message", (e) => {
    const frame = document.querySelector("#detail-frame");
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
  if (target.matches("#copy-source,[data-source]")) count("code_copied");
  if (target.matches("#copy-agent")) count("prompt_copied");
  if (target.matches("#copy-command")) count("install_command_copied");
  if (target.matches('[data-copy="demo-command"]'))
    count(
      "install_command_copied",
      document.querySelector("#component-select").value,
    );
  if (target.matches("#copy-example"))
    count("prompt_copied", document.querySelector("#agent-component").value);
});
