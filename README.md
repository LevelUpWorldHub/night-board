# Night Board

**Live demo:** [https://night-board-kiroween.vercel.app](https://night-board-kiroween.vercel.app) · **Demo video:** [YouTube](https://www.youtube.com/watch?v=1kKznln-qYc) (2:32)

A manual telephone switchboard for one building's night round. You wind the magneto, ring the jacks in order, and a missed answer leaves a dark window on Harrow House plus a peg on the sheet.

This is a Kiroween 2026 Resurrection entry. The residents are simulated. The app does not place telephone calls.

**Built with Kiro, honestly:** the app and the original `.kiro/` files were written by a Cursor agent in Kiro's project layout. On 1 December 2026 real Kiro CLI sessions added spec requirements (EARS-NB-29..31), steering, a CLI custom agent, hook fixes, and tests, and called the project's MCP server. See `SUBMISSION.md` and `.kiro/SESSION-NOTES.md`.

## Run it

Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

The dress rehearsal is on by default. The clock reads 11:58. Choose **Start the night round**, wind the crank until the meter clears the mark, then **Release the crank**. Ada Voss answers. Hang up. Ring Marcus Pell. He does not lift. Seat Nell Keene's cord and pin a slip.

**Wind one turn** and **Release the crank** are the keyboard path. The round crank can also be held with a pointer or with Space / Enter.

Sound is generated in the browser. **Sound off** leaves the mouthpiece caption in place. **Ordinary night** makes Marcus answer and keeps Nell off the party line. **Print the sheet** prints the pegs. The peg book is saved in this browser only.

## Checks

```bash
npm test
npm run hooks
npm run lint
npm run typecheck
npm run build
npm start
```

`npm start` also listens on port 4317. GitHub Actions runs lint, types, tests, hook commands, and the production build.

On 20 November 2026, `npm audit` reported no known vulnerabilities for this lockfile.

`.npmrc` sets `legacy-peer-deps=true` because npm 10's arborist fails to install Vitest 5's optional peers (`edgesOut`). `npm ci` in CI uses that file.

## Layout

- `src/domain` — the desk. Pure reducer, no browser APIs.
- `src/components` — the building, the cord, the peg sheet.
- `mcp/server.ts` — MCP tools over stdio. Configured in `.kiro/settings/mcp.json`.
- `.kiro/` — specs, steering, hooks, and the exchange-clerk agent. Do not gitignore it.

## License

Apache License 2.0. Copyright 2026 LevelUpWorldHub. See `LICENSE`.
