import { spawn } from "node:child_process";
import { describe, expect, it } from "vitest";
import { encodeMessage, handleRpc } from "./server";

describe("night-board mcp", () => {
  it("judges the dress-rehearsal miss the same way the desk does", () => {
    const listed = handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    expect(JSON.stringify(listed)).toMatch(/judge_call/);
    const judged = handleRpc({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "judge_call", arguments: { residentId: "marcus-pell", charge: 80, cycles: 1, rehearsal: true } },
    }) as { result: { content: Array<{ text: string }> } };
    expect(JSON.parse(judged.result.content[0].text)).toMatchObject({ judgment: "no-answer", policy: "never" });
    const ordinary = handleRpc({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "judge_call", arguments: { residentId: "marcus-pell", charge: 80, cycles: 1, rehearsal: false } },
    }) as { result: { content: Array<{ text: string }> } };
    expect(JSON.parse(ordinary.result.content[0].text).judgment).toBe("answer");
  });

  it("speaks Content-Length framing to a spawned process", async () => {
    const child = spawn("npx", ["--no-install", "tsx", "mcp/server.ts"], { cwd: process.cwd(), stdio: ["pipe", "pipe", "pipe"] });
    const response = await new Promise<string>((resolve, reject) => {
      let raw = Buffer.alloc(0);
      const timer = setTimeout(() => reject(new Error("mcp timeout")), 8000);
      child.stdout.on("data", (chunk: Buffer) => {
        raw = Buffer.concat([raw, chunk]);
        const headerEnd = raw.indexOf("\r\n\r\n");
        if (headerEnd === -1) return;
        const match = /Content-Length:\s*(\d+)/i.exec(raw.subarray(0, headerEnd).toString("utf8"));
        if (!match) return;
        const length = Number(match[1]);
        const start = headerEnd + 4;
        if (raw.length < start + length) return;
        clearTimeout(timer);
        resolve(raw.subarray(start, start + length).toString("utf8"));
      });
      child.stdin.write(encodeMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }));
    });
    child.kill();
    expect(JSON.parse(response).result.serverInfo.name).toBe("night-board");
  });
});
