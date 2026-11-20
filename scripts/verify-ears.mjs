import { readFileSync, readdirSync } from "node:fs";

const requirements = readFileSync(new URL("../.kiro/specs/night-round/requirements.md", import.meta.url), "utf8");
const ids = [...new Set(requirements.match(/EARS-NB-\d+/g) ?? [])];
const tests = readdirSync(new URL("../src/domain", import.meta.url))
  .filter((name) => name.endsWith(".test.ts"))
  .map((name) => readFileSync(new URL(`../src/domain/${name}`, import.meta.url), "utf8"))
  .join("\n");
const missing = ids.filter((id) => !tests.includes(id));
if (missing.length > 0) {
  console.error(`Missing domain tests: ${missing.join(", ")}`);
  process.exit(1);
}
if (ids.length === 0) {
  console.error("No EARS ids found.");
  process.exit(1);
}
