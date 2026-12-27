import { matchesComponent } from './search.js';
import { bookmarks, toggleBookmark, userId } from "./session.js";
import { components } from "/assets/js/catalog.js?v=inlay-21";
const $ = (s) => document.querySelector(s);
const id = document.body.dataset.component;
const item = components.find((x) => x.id === id);
let source = "";
const context = new URLSearchParams(location.search);
const back = new URL("/components/", location.origin);
for (const key of ["q", "type", "saved", "theme"])
  if (context.has(key)) back.searchParams.set(key, context.get(key));
const breadcrumb = $(".detail-breadcrumb a");
breadcrumb.href = back.pathname + back.search;
if (["q", "type", "saved"].some(key => context.has(key))) breadcrumb.textContent = "Back to results";
$(".sidebar-overview").href = back.pathname + back.search;
for (const link of document.querySelectorAll(
  ".detail-pagination a,.related-components a",
))
  link.search = back.search;

const status = (message) => {
  $("#page-status").textContent = message;
};
let command = "";
function favorite() {
  const active = bookmarks().has(id);
  const label = $("#save-item span");
  label.className = "roll-window";
  label.setAttribute("aria-hidden", "true");
  label.replaceChildren(
    ...Array.from(active ? "Saved" : "Save", (char, index) => {
      const glyph = document.createElement("span");
      glyph.className = "roll-glyph";
      glyph.style.setProperty("--delay", index * 18 + "ms");
      glyph.dataset.glyph = glyph.textContent = char;
      return glyph;
    }),
  );
  $("#save-item").setAttribute(
    "aria-label",
    active ? "Remove from saved components" : "Save component",
  );
  $("#save-item").setAttribute("aria-pressed", active);
}
favorite();
window.addEventListener("inlay:account", favorite);
$("#save-item").onclick = async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  status("");
  try {
    const previouslySaved = bookmarks().has(id);
    await toggleBookmark(id);
    if (!previouslySaved && bookmarks().has(id))
      document.dispatchEvent(new Event("inlay-saved"));
  } catch {
    status("Could not sync this change. Please try again.");
  } finally {
    button.disabled = false;
    favorite();
  }
};
const wrapButton = $("#wrap-source");
const mobilePreview = $("#narrow-preview");
const compact = matchMedia("(max-width: 700px)");
let wrapPreference;
function updateWrap() {
  const wrap = wrapPreference ?? compact.matches;
  wrapButton.setAttribute("aria-pressed", String(wrap));
  $("#detail-code").classList.toggle("wrapped", wrap);
}
wrapButton.onclick = () => {
  wrapPreference = wrapButton.getAttribute("aria-pressed") !== "true";
  updateWrap();
};
compact.addEventListener("change", updateWrap);
updateWrap();

const share = $("#share-component");
share.hidden = false;
share.onclick = () => copy(share, document.querySelector('link[rel="canonical"]').href, "Link");
const stage = $(".detail-stage");

for (const button of document.querySelectorAll("[data-view]"))
  button.onclick = () => {
    const code = button.dataset.view === "code";
    if (code) highlightSource();
    $("#detail-frame").hidden = code;
    $("#detail-code").hidden = !code;
    if (mobilePreview) mobilePreview.hidden = code;
    status("");
    for (const tab of document.querySelectorAll("[data-view]"))
      tab.setAttribute("aria-pressed", String(tab === button));
  };
const copyDialog = $("#copy-fallback");
const copyText = $("#copy-fallback-text");

async function copy(button, value, label) {
  if (!value) return;
  if (!userId()) return;
  try {
    await navigator.clipboard.writeText(value);
    status("");
    button.dispatchEvent(new CustomEvent("inlay-copied", { bubbles: true, detail: label + " copied" }));
  } catch {
    copyText.value = value;
    if (!copyDialog.open) copyDialog.showModal();
    copyText.focus();
    copyText.select();
  }
}
$("#copy-command").onclick = () => copy($("#copy-command"), command, "Install command");
$("#copy-source").onclick = () => copy($("#copy-source"), source, "Code");
const fileCopy = document.querySelector("[data-source]");
fileCopy.onclick = () => copy(fileCopy, source, "Code");
$("#copy-agent").onclick = () => {
  const fence = String.fromCharCode(96).repeat(3);
  const example = $("#prompt-example").content.textContent;
  const prompt = [
    "Integrate the Inlay “" + item.name + "” React component.",
    "Component page: " + document.querySelector('link[rel="canonical"]').href,
    "Use the project’s existing import aliases and replace example values with the app’s own data and actions.",
    item.usage,
    item.promptGuidance,
    "Match the project’s typography and color tokens. Check keyboard focus, narrow screens, and reduced motion.",
    "Usage example\n" + fence + "tsx\n" + example + "\n" + fence,
    source.length > 60000
      ? "Install the component with its bundled assets from the project root:\n" + command
      : "Component source\n" +
        fence +
        "tsx\n" +
        source.trimEnd() +
        "\n" +
        fence,
  ]
    .filter(Boolean)
    .join("\n\n");
  return copy($("#copy-agent"), prompt, "Prompt");
};
const expand = $("#expand-stage");
function resizeStage() {
  const active =
    !!document.fullscreenElement || stage.classList.contains("expanded-stage");
  expand.querySelector("span").textContent = active
    ? "Exit full screen"
    : "Full screen";
  expand.title = expand.querySelector("span").textContent;
  expand.setAttribute("aria-pressed", String(active));
}
expand.onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (stage.classList.contains("expanded-stage"))
    stage.classList.remove("expanded-stage");
  else {
    try {
      await stage.requestFullscreen();
    } catch {
      stage.classList.add("expanded-stage");
    }
  }
  resizeStage();
};
document.addEventListener("fullscreenchange", resizeStage);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    stage.classList.remove("expanded-stage");
    resizeStage();
  }
});
$("#sidebar-search").oninput = (e) => {
  const query = e.target.value.toLowerCase().trim();
  for (const link of document.querySelectorAll(
    ".component-sidebar a[data-name]",
  ))
    link.hidden = !matchesComponent(components.find(entry => entry.name === link.textContent.trim()), query);
  for (const group of document.querySelectorAll(".sidebar-group")) {
    group.hidden = ![...group.querySelectorAll("a")].some((a) => !a.hidden);
    group.querySelector("small").textContent =
      group.querySelectorAll("a:not([hidden])").length;
    if (query) group.open = !group.hidden;
    else group.open = !!group.querySelector("[aria-current=page]");
  }
  $("#no-matches").hidden = !!$(".sidebar-group:not([hidden])");
};
$("#browse-toggle").onclick = () => {
  const expanded = $("#browse-toggle").getAttribute("aria-expanded") !== "true";
  $("#browse-toggle").setAttribute("aria-expanded", expanded);
  $(".component-sidebar").classList.toggle("expanded", expanded);
};
function highlightSource() {
    if (!source || $(".line-count")) return;
    const code = $("#detail-code code");
    const languages = window.Prism?.languages;
    const language = languages?.tsx
      ? "tsx"
      : languages?.typescript
        ? "typescript"
        : "javascript";
    if (languages?.[language])
      code.innerHTML = Prism.highlight(source, languages[language], language);
    const gutter = document.createElement("span");
    gutter.className = "line-count";
    gutter.setAttribute("aria-hidden", "true");
    gutter.textContent = source
      .trimEnd()
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n");
    code.before(gutter);
}
async function loadSource() {
  const path = "/react/" + id + ".tsx";
  $("#install-note").textContent = ["127.0.0.1", "localhost"].includes(
    location.hostname,
  )
    ? "Keep this local preview running during installation."
    : "Review the file changes before accepting.";
  command =
    "npx shadcn@latest add " + location.origin + "/r/" + id + "-react.json";
  $("#install-text").textContent = command;
  const code = $("#detail-code code");
  const controls = document.querySelectorAll(
    "#copy-source, #copy-agent, [data-source]",
  );
  controls.forEach((button) => (button.disabled = true));
  source = "";
  code.textContent = "Loading source…";
  $(".line-count")?.remove();
  status("");
  try {
    const response = await fetch(path);
    if (!response.ok) throw Error("Unavailable");
    const text = await response.text();
    source = text;
    code.textContent = source;
    if (!$("#detail-code").hidden) highlightSource();
    controls.forEach((button) => (button.disabled = false));
  } catch {
    status("Could not load source. Reload to retry.");
    code.textContent = "Source unavailable";
  }
}
await loadSource();

if (mobilePreview) mobilePreview.onclick = () => {
  const narrow = mobilePreview.getAttribute("aria-pressed") !== "true";
  mobilePreview.setAttribute("aria-pressed", narrow);
  $("#detail-frame").classList.toggle("narrow", narrow);
  status(narrow ? "Narrow preview · 320 pixels" : "Full-width preview");
};
for (const group of document.querySelectorAll(".sidebar-group"))
  group.addEventListener("toggle", () => {
    if (group.open && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      group.querySelectorAll("a:not([hidden])").forEach((link, i) =>
        link.animate(
          [
            { opacity: 0, transform: "translateX(-7px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 240,
            delay: Math.min(i * 22, 140),
            fill: "backwards",
            easing: "cubic-bezier(.2,.8,.2,1)",
          },
        ),
      );
    }
  });

const colors = $(".preview-colors");
if (colors) {
  const frame = $("#detail-frame");
  function updateColor() {
    const color = colors.querySelector('[aria-pressed="true"]').ariaLabel;
    // Sandboxed demos have opaque origins. Only send the public color name.
    frame.contentWindow.postMessage({type:"inlay:preview-color",color},"*");
  }
  frame.addEventListener("load", updateColor);
  colors.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    for (const option of colors.children)
      option.setAttribute("aria-pressed", String(option === button));
    updateColor();
  });
}
