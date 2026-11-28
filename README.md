# Not on the Menu

An original, offline Thanksgiving escape runner. Guide Marmalade through the orchard, barn and farmhouse kitchen, outpace Farmer Moss, and reach the open window before dinner.

Competition: `turkey-run-game-01`.

**Controls:** ←/→ or A/D change lanes · Space hops · ↓/S ducks · Shift bursts · Esc pauses · R retries. Mouse/touch controls are also supported.

Run `node serve.ts` from the repository root and open `http://localhost:8080`. The playable game is plain static files in `game/`; no install or build step and no network access are needed.

## Entry

- `main.ts` writes the static game, its three browser captures and the make.fun dossier to `MAKEFUN_OUTPUT_DIR` (or `/output`).
- The static page is `game/index.html`.
- The game is written in small, named ES modules under `game/src/`.

## Screens and tests

`shots.json` records the real browser states captured under `screenshots/`. Local Playwright audit instructions and measurements are kept in the ignored `.makefun-kit/` workspace.

## License

MIT. The make.fun dossier library in `vendor/makefun-game.ts` is the unchanged competition-kit copy.
