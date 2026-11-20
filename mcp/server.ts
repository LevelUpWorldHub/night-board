import { effectivePolicy, judgeCall, type Judgment } from "../src/domain/exchange";
import { HOUSE, residentById } from "../src/domain/house";
import type { PegOutcome, Policy } from "../src/domain/types";

const TOOLS = [
  {
    name: "list_residents",
    description: "List Harrow House jacks, cadences, and answer policies. Residents are simulated.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "judge_call",
    description: "Apply the Night Board answer policy. Does not place a telephone call.",
    inputSchema: {
      type: "object",
      properties: {
        residentId: { type: "string" },
        charge: { type: "number" },
        cycles: { type: "number" },
        rehearsal: { type: "boolean" },
      },
      required: ["residentId", "charge", "cycles", "rehearsal"],
      additionalProperties: false,
    },
  },
  {
    name: "validate_pegs",
    description: "Check that a peg list names real jacks and uses known outcomes.",
    inputSchema: {
      type: "object",
      properties: {
        pegs: {
          type: "array",
          items: {
            type: "object",
            properties: {
              residentId: { type: "string" },
              outcome: { type: "string" },
            },
            required: ["residentId", "outcome"],
          },
        },
      },
      required: ["pegs"],
      additionalProperties: false,
    },
  },
];

const OUTCOMES = new Set<PegOutcome>(["answered", "no-answer", "door", "skipped"]);

export function handleRpc(message: unknown): unknown | null {
  if (!message || typeof message !== "object") return error(null, -32600, "Invalid request");
  const request = message as { id?: unknown; method?: unknown; params?: unknown };
  if (request.method === "notifications/initialized") return null;
  const id = request.id ?? null;
  if (request.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "night-board", version: "1.0.0" },
      },
    };
  }
  if (request.method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  }
  if (request.method === "tools/call") {
    const params = (request.params ?? {}) as { name?: string; arguments?: Record<string, unknown> };
    const result = callTool(params.name, params.arguments ?? {});
    if (!result.ok) return error(id, -32602, result.message);
    return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result.value) }] } };
  }
  return error(id, -32601, "Method not found");
}

function callTool(name: string | undefined, args: Record<string, unknown>): { ok: true; value: unknown } | { ok: false; message: string } {
  if (name === "list_residents") {
    return {
      ok: true,
      value: HOUSE.map((resident) => ({
        id: resident.id,
        name: resident.name,
        apartment: resident.apartment,
        cadence: resident.cadence,
        policy: resident.policy,
        listenIn: resident.listenIn,
      })),
    };
  }
  if (name === "judge_call") {
    const resident = typeof args.residentId === "string" ? residentById(args.residentId) : undefined;
    if (!resident || typeof args.charge !== "number" || typeof args.cycles !== "number" || typeof args.rehearsal !== "boolean") {
      return { ok: false, message: "judge_call needs residentId, charge, cycles, and rehearsal." };
    }
    const policy: Policy = effectivePolicy(resident, args.rehearsal);
    const judgment: Judgment = judgeCall(policy, args.charge, args.cycles);
    return { ok: true, value: { residentId: resident.id, policy, judgment } };
  }
  if (name === "validate_pegs") {
    if (!Array.isArray(args.pegs)) return { ok: false, message: "validate_pegs needs a pegs array." };
    const problems: string[] = [];
    args.pegs.forEach((peg, index) => {
      if (!peg || typeof peg !== "object") {
        problems.push(`${index}: not an object`);
        return;
      }
      const row = peg as { residentId?: unknown; outcome?: unknown };
      if (typeof row.residentId !== "string" || !residentById(row.residentId)) problems.push(`${index}: unknown jack`);
      if (typeof row.outcome !== "string" || !OUTCOMES.has(row.outcome as PegOutcome)) problems.push(`${index}: unknown outcome`);
    });
    return { ok: true, value: { ok: problems.length === 0, problems } };
  }
  return { ok: false, message: "Unknown tool" };
}

function error(id: unknown, code: number, message: string) {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

export function encodeMessage(payload: unknown): Buffer {
  const body = Buffer.from(JSON.stringify(payload));
  return Buffer.concat([Buffer.from(`Content-Length: ${body.length}\r\n\r\n`), body]);
}

function isMain(): boolean {
  return process.argv.some((arg) => /(^|\/)server\.(ts|js)$/.test(arg));
}

if (isMain()) {
  let buffer: Buffer<ArrayBufferLike> = Buffer.alloc(0);
  process.stdin.on("data", (chunk: Buffer) => {
    buffer = Buffer.from(Buffer.concat([buffer, chunk]));
    buffer = drain(buffer);
  });
}

function drain(buffer: Buffer<ArrayBufferLike>): Buffer<ArrayBufferLike> {
  while (buffer.length > 0) {
    if (buffer[0] === 0x7b) {
      const end = buffer.indexOf(0x0a);
      if (end === -1) return buffer;
      const line = buffer.subarray(0, end).toString("utf8");
      buffer = Buffer.from(buffer.subarray(end + 1));
      const response = handleRpc(JSON.parse(line));
      if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
      continue;
    }
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd === -1) return buffer;
    const header = buffer.subarray(0, headerEnd).toString("utf8");
    const match = /Content-Length:\s*(\d+)/i.exec(header);
    if (!match) return Buffer.alloc(0);
    const length = Number(match[1]);
    const start = headerEnd + 4;
    if (buffer.length < start + length) return buffer;
    const body = buffer.subarray(start, start + length).toString("utf8");
    buffer = Buffer.from(buffer.subarray(start + length));
    const response = handleRpc(JSON.parse(body));
    if (response) process.stdout.write(encodeMessage(response));
  }
  return buffer;
}
