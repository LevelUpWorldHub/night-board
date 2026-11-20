---
inclusion: always
---

# Structure

- `src/domain` is the desk. Pure functions only.
- `src/components` renders that state.
- `mcp/server.ts` is the stdio MCP server. Configured in `.kiro/settings/mcp.json`.
- `.kiro/` is tracked. Do not gitignore it.
- Scripts in `scripts/` are what the hook commands run. `scripts/run-hooks.mjs` is the local stand-in and does not inject agent prompts.
