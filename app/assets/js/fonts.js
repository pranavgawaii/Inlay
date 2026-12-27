import { userId } from "./session.js";
const library = document.querySelector(".font-library");
const text = library.querySelector('input[type="text"]');
const size = library.querySelector('.specimen-tools input[type="range"]');
const samples = library.querySelectorAll(".type-sample");
const civane = library.querySelector('[data-family="Civane"] .type-sample');

document.querySelector("#try-local").addEventListener("click", async event => {
  const button = event.currentTarget;
  const message = document.querySelector("#local-type");
  try {
    const faces = await document.fonts.load("400 32px Civane");
    if (!faces.length) throw new Error("No local face");
    document.querySelector(".static-specimen").hidden = true;
    civane.hidden = false;
    button.hidden = true;
    message.textContent = "Installed locally";
  } catch {
    message.textContent = "Local font unavailable";
  }
});

function updateText() {
  for (const sample of samples)
    sample.textContent = text.value.trim() ? text.value : sample.closest("article").dataset.sample;
}
function updateRange(input) {
  const sample = input.closest("article")?.querySelector(".type-sample");
  if (sample) sample.style.fontWeight = input.value;
  else library.style.setProperty("--size", input.value + "px");
  input.nextElementSibling.value = input.value + (sample ? "" : "px");
}
text.addEventListener("input", updateText);
const catalog = library.querySelector(".font-catalog");
const layouts = library.querySelectorAll("[data-view]");
const desktop = matchMedia("(min-width: 900px)");
function defaultSize() {
  return desktop.matches ? (catalog.dataset.layout === "grid" ? 40 : 56)
    : Math.min(46, Math.max(28, Math.round(innerWidth * .064)));
}
let manualSize = false;
function syncSize() {
  if (manualSize) return;
  size.value = String(defaultSize());
  updateRange(size);
}
desktop.addEventListener("change", syncSize);
size.addEventListener("input", () => { manualSize = true; });
for (const button of layouts) {
  button.addEventListener("click", () => {
    catalog.dataset.layout = button.dataset.view;
    for (const option of layouts) option.setAttribute("aria-pressed", String(option === button));
    syncSize();
  });
}
const sliders = library.querySelectorAll('input[type="range"]');
for (const slider of sliders) slider.addEventListener("input", () => updateRange(slider));
function reset() {
  manualSize = false;
  text.value = "";
  updateText();
  for (const slider of sliders) {
    slider.value = slider === size ? String(defaultSize()) : slider.defaultValue;
    updateRange(slider);
  }
}
reset();
library.querySelector("#reset-fonts").addEventListener("click", reset);
for (const button of library.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const row = button.closest("article");
    const {file,weights,fallback} = button.dataset;
    const name = row.dataset.family;
    const weight = row.querySelector("input")?.value || "400";
    const css = `@font-face {
  font-family: "${name}";
  src: url("./${file}") format("${file.endsWith(".ttf") ? "truetype" : "woff2"}");
  font-weight: ${weights};
  font-style: normal;
  font-display: swap;
}

.${file.split(".")[0]} {
  font-family: "${name}", ${fallback};
  font-weight: ${weight};
  font-size: ${size.value}px;
}`;
    if (!userId()) return;
    try {
      await navigator.clipboard.writeText(css);
      button.dispatchEvent(new CustomEvent("inlay-copied", { bubbles: true, detail: "CSS copied" }));
    } catch {
      const dialog = library.querySelector("#css-fallback");
      const field = dialog.querySelector("textarea");
      field.value = css;
      dialog.showModal();
      field.select();
    }
  });
}
