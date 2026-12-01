import { readdirSync, readFileSync } from "node:fs";

const triggers = new Set([
  "SessionStart",
  "Stop",
  "UserPromptSubmit",
  "PreTaskExec",
  "PostTaskExec",
  "PreToolUse",
  "PostToolUse",
  "PostFileCreate",
  "PostFileSave",
  "PostFileDelete",
]);

const problems = [];

for (const file of readdirSync(".kiro/hooks").filter((name) => name.endsWith(".json"))) {
  const spec = JSON.parse(readFileSync(`.kiro/hooks/${file}`, "utf8"));
  if (spec.version !== "v1" || !Array.isArray(spec.hooks) || spec.hooks.length === 0) {
    problems.push(`${file}: version must be v1 and hooks must be a non-empty array`);
    continue;
  }
  for (const hook of spec.hooks) {
    if (!hook.name || !triggers.has(hook.trigger)) problems.push(`${file}: ${hook.name ?? "?"} has a bad trigger`);
    const action = hook.action ?? {};
    if (action.type === "command" && typeof action.command !== "string") problems.push(`${file}: ${hook.name} command missing`);
    if (action.type === "agent" && typeof action.prompt !== "string") problems.push(`${file}: ${hook.name} prompt missing`);
    if (action.type !== "command" && action.type !== "agent") problems.push(`${file}: ${hook.name} action type`);
    // A PostToolUse matcher must select tools (e.g. "write", "read", a plain name), not a file path.
    // File-path patterns (containing "/" or a path separator like "\\." preceding a known extension)
    // belong on PostFileSave or PostFileCreate.
    if (hook.trigger === "PostToolUse" && typeof hook.matcher === "string") {
      const looksLikeFilePath = /[/\\]|\\\.ts|\\\.js|\\\.mjs|\\\.json/.test(hook.matcher);
      if (looksLikeFilePath) {
        problems.push(
          `${file}: ${hook.name} uses PostToolUse with a file-path matcher ("${hook.matcher}"); ` +
          `use PostFileSave or PostFileCreate for file events, or a tool-name matcher for PostToolUse`,
        );
      }
    }
  }
}

for (const file of readdirSync(".kiro/steering").filter((name) => name.endsWith(".md"))) {
  const text = readFileSync(`.kiro/steering/${file}`, "utf8");
  if (!text.startsWith("---\n")) problems.push(`${file}: front matter must be the first bytes`);
  const end = text.indexOf("\n---", 4);
  const front = end === -1 ? "" : text.slice(4, end);
  const inclusion = /^inclusion:\s*(always|fileMatch|manual|auto)\s*$/m.exec(front);
  if (!inclusion) problems.push(`${file}: inclusion must be always, fileMatch, manual, or auto`);
  if (inclusion?.[1] === "fileMatch" && !/^fileMatchPattern:/m.test(front)) {
    problems.push(`${file}: fileMatch needs fileMatchPattern`);
  }
}

const agent = readFileSync(".kiro/agents/exchange-clerk.md", "utf8");
if (!agent.startsWith("---\n") || !/^name:\s*exchange-clerk\s*$/m.test(agent) || !/^includeMcpJson:\s*true\s*$/m.test(agent)) {
  problems.push("exchange-clerk.md is missing name or includeMcpJson");
}

const mcp = JSON.parse(readFileSync(".kiro/settings/mcp.json", "utf8"));
const server = mcp.mcpServers?.["night-board"];
if (!server || server.command !== "npx" || !server.args?.includes("mcp/server.ts")) {
  problems.push("mcp.json does not point night-board at mcp/server.ts");
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
