import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("kiro layout", () => {
  it("matches the published hook, steering, agent, and mcp fields", () => {
    const result = spawnSync("node", ["scripts/check-kiro-layout.mjs"], { encoding: "utf8" });
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });
});

function guard(body: string): number {
  const result = spawnSync("node", ["scripts/guard-writes.mjs"], { input: body, encoding: "utf8" });
  return result.status ?? 1;
}

describe("secret-write hook", () => {
  it("allows a domain file and blocks env paths and private keys", () => {
    expect(guard(JSON.stringify({ tool_input: { path: "src/domain/exchange.ts", content: "ok" } }))).toBe(0);
    expect(guard(JSON.stringify({ tool_input: { path: ".env", content: "TOKEN=1" } }))).toBe(2);
    expect(guard("-----BEGIN PRIVATE KEY-----\nabc")).toBe(2);
  });
});
