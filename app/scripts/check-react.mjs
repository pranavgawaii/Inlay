import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { JSDOM, VirtualConsole } from "jsdom";
import { registryItemSchema } from "shadcn/schema";
import ts from "typescript";
import { examples } from "./examples.js";

const read = (file) => readFile(file, "utf8");
const items = JSON.parse(await read("catalog.json"));

for (const demo of ["folder", "react/folder", "react"]) {
  const html = await read("demos/" + demo + "/index.html");
  for (const id of ["mh", "hp", "ab"]) {
    const poster = await readFile("scripts/cinehub/" + id + ".webp");
    assert(html.includes(poster.toString("base64")), demo + " missing poster " + id);
  }
}

const dir = await mkdtemp(".examples-");
try {
  for (const { id } of items) {
    const entry = registryItemSchema.parse(
      JSON.parse(await read("r/" + id + "-react.json")),
    );
    assert.equal(entry.files[0].target, "components/inlay/" + id + ".tsx");
    assert.equal(entry.files[0].content, await read("react/" + id + ".tsx"));
    await writeFile(dir + "/" + id + ".tsx", examples[id]);
    const errors = [];
    const vc = new VirtualConsole();
    vc.on("jsdomError", (e) => {
      if (e.type !== "css-parsing") errors.push(e.cause || e);
    });
    const bundle = await read("demos/react/"+id+"/index.html");
    const { window } = new JSDOM(bundle, {
      url: "http://127.0.0.1:5204/demos/react/" + id + "/?id=" + id,
      runScripts: "dangerously",
      pretendToBeVisual: true,
      virtualConsole: vc,
      beforeParse(w) {
        w.IntersectionObserver = w.ResizeObserver = class {
          observe() {}
          disconnect() {}
        };
        w.matchMedia = () => ({
          matches: true,
          addEventListener() {},
          removeEventListener() {},
        });
        w.HTMLCanvasElement.prototype.getContext = () => null;
      },
    });
    try {
      await new Promise((r) => setTimeout(r, 50));
      const root = window.document.querySelector('[data-inlay="' + id + '"]');
      assert.equal(errors.length, 0, id + ": " + errors.join(","));
      assert.ok(root, id);
      if (id === "halftone") {
        root.querySelector(".halftone-button").click();
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(root.querySelector(".label").textContent, "Let’s go");
      }
    } finally {
      window.close();
    }
  }
  const program = ts.createProgram(
    items.map(({ id }) => dir + "/" + id + ".tsx"),
    {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      baseUrl: process.cwd(),
      paths: { "@/components/inlay/*": ["react/*"] },
    },
  );
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(
    diagnostics.length,
    0,
    ts.formatDiagnostics(diagnostics, ts.createCompilerHost({})),
  );
  console.log(
    "Verified " +
      items.length +
      " React previews, registry entries and typed usage examples.",
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
