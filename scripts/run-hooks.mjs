import { readdirSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const layout = spawn("node", ["scripts/check-kiro-layout.mjs"], { stdio: "inherit" });
const layoutCode = await new Promise((resolve) => layout.on("close", resolve));
if (layoutCode !== 0) process.exit(layoutCode ?? 1);
console.log("ok Kiro layout");

const all = process.argv.includes("--all");
const files = readdirSync(".kiro/hooks").filter((name) => name.endsWith(".json")).sort();

for (const file of files) {
  const spec = JSON.parse(readFileSync(`.kiro/hooks/${file}`, "utf8"));
  if (spec.version !== "v1" || !Array.isArray(spec.hooks)) {
    console.error(`${file} is not a v1 hook file`);
    process.exit(1);
  }
  for (const hook of spec.hooks) {
    if (hook.enabled === false) continue;
    if (hook.action?.type === "agent") {
      console.log(`skip agent hook ${hook.name} (no Kiro session in this environment)`);
      continue;
    }
    if (hook.action?.type !== "command" || typeof hook.action.command !== "string") {
      console.error(`${hook.name} has no command`);
      process.exit(1);
    }
    if (hook.action.command === "npm test" && !all) {
      console.log(`skip ${hook.name} (npm test; pass --all to run it)`);
      continue;
    }
    const code = await run(hook.action.command, sample(hook.trigger));
    if (code !== 0) {
      console.error(`fail ${hook.name} (${code})`);
      process.exit(code ?? 1);
    }
    console.log(`ok ${hook.name}`);
  }
}

function sample(trigger) {
  if (trigger === "PreToolUse") {
    return JSON.stringify({ tool_input: { path: "src/domain/exchange.ts", content: "export const ok = true;\n" } });
  }
  return "";
}

function run(command, stdin) {
  return new Promise((resolve) => {
    const child = spawn(command, { shell: true, stdio: ["pipe", "inherit", "inherit"] });
    child.stdin.end(stdin);
    child.on("close", resolve);
  });
}
