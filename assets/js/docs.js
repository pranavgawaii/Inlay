import { userId } from "./session.js";
import { components } from "/assets/js/catalog.js";
const select = document.querySelector("#component-select");
const agentSelect = document.querySelector("#agent-component");
const groups = new Map();
for (const item of components) {
  if (!groups.has(item.type)) {
    const group = document.createElement("optgroup");
    group.label = item.type;
    groups.set(item.type, group);
  }
  groups.get(item.type).append(new Option(item.name, item.id));
}
select.replaceChildren(...groups.values());
agentSelect.replaceChildren(...Array.from(groups.values(), group => group.cloneNode(true)));

function update() {
  document.querySelector("#demo-command").textContent =
    "npx shadcn@latest add " + location.origin + "/r/" + select.value + "-react.json";
  document.querySelector("#usage-link").href =
    "/components/" + select.value + "/";
}
select.onchange = update;
update();
document.querySelector("#skill-command").textContent =
  "npx shadcn@latest add " + location.origin + "/r/inlay-skill.json";
for (const button of document.querySelectorAll("[data-copy]"))
  button.onclick = async () => {
    const code = document.getElementById(button.dataset.copy);
    if (!userId()) return;
    try {
      await navigator.clipboard.writeText(code.textContent);
      document.querySelector("#copy-status").textContent = "";
      button.dispatchEvent(new CustomEvent("inlay-copied", { bubbles: true, detail: "Command copied" }));
    } catch {
      window.getSelection().selectAllChildren(code);
      document.querySelector("output").textContent =
        "Select and copy the command";
    }
  };

const promptText = document.querySelector("#agent-prompt");
agentSelect.prepend(new Option("Inlay agent skill", "skill"));
agentSelect.value = "skill";
function updatePrompt() {
  const item = components.find((entry) => entry.id === agentSelect.value);
  const preview = document.querySelector("#agent-preview");
  const origin = new URL(document.querySelector('link[rel="canonical"]').href).origin;
  promptText.scrollTop = 0;
  if (!item) {
    preview.href = "#skill-install";
    preview.textContent = "Install manually";
    promptText.textContent = [
      "Set up the Inlay component skill in this project.",
      "1. Check .agents/skills/inlay-components/SKILL.md for an existing installation. Preserve any local edits.",
      "2. If the skill is missing, run this from the project root:\n" + document.querySelector("#skill-command").textContent,
      "3. Verify that the skill file is present. Read the catalog at " + location.origin + "/catalog.json and suggest three components that fit this project.",
      "4. Show me the options before adding a component."
    ].join("\n\n");
    return;
  }
  preview.href = "/components/" + item.id + "/";
  preview.textContent = "View component";
  promptText.textContent = [
    "Add Inlay’s " + item.name + " to this project.\n" + origin + preview.pathname,
    "1. Check the existing layout and React setup. Reuse the project’s styling conventions.",
    "2. Install the component from the project root:\nnpx shadcn@latest add " + location.origin + "/r/" + item.id + "-react.json",
    "3. Adapt the interaction to this project. " + item.usage,
    item.promptGuidance,
    "4. Test keyboard access, reduced motion and mobile layout. Tell me what changed and which sample values still need real data."
  ].filter(Boolean).join("\n\n");
}
agentSelect.addEventListener("change", updatePrompt);
updatePrompt();
document.querySelector("#copy-example").onclick = async () => {
  if (!userId()) return;
  try {
    await navigator.clipboard.writeText(promptText.textContent);
    document.querySelector("#copy-status").textContent = "";
    document.querySelector("#copy-example").dispatchEvent(new CustomEvent("inlay-copied", { bubbles: true, detail: "Prompt copied" }));
  } catch {
    window.getSelection().selectAllChildren(promptText);
    document.querySelector("output").textContent = "Select and copy the prompt";
  }
};
