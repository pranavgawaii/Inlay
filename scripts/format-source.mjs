import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { format } from "prettier";

await mkdir("source", { recursive: true });
const items = JSON.parse(await readFile("catalog.json", "utf8"));
for (const { id } of items) {
  const raw = await readFile(`demos/${id}/index.html`, "utf8");
  const formatted = await format(raw, {
    parser: "html", printWidth: 88, htmlWhitespaceSensitivity: "css",
  });
  const output = `source/${id}.html`;
  // Identical downloads are served directly from the original demo.
  if (formatted === raw) await rm(output, { force: true });
  else await writeFile(output, formatted);
}
