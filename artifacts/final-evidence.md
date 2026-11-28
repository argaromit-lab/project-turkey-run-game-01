# Not on the Menu — verification evidence

## Candidate

An original offline Canvas 2D runner: Marmalade crosses the moonlit orchard, lantern barn and farmhouse kitchen while Farmer Moss closes the gap. The playable page is `game/index.html`; no CDN, image host, font host or external runtime asset is used.

Local commit: `0ed69bb7d13bec758806c697ffcd80500468f712`.

## Required visible states

| State | Evidence |
|---|---|
| Title | `screenshots/2-title.jpg` |
| Orchard active run | `screenshots/3-orchard-run.jpg` |
| Kitchen active run with HUD, farmer, oven and knives | `screenshots/1-kitchen-run.jpg` |
| Escaped end screen with restart | `screenshots/4-escaped.jpg` |

## Browser audit

- Harness: Playwright Python, Chromium, desktop 1280x720 and mobile 390x844.
- Console errors: 0.
- External requests: 0.
- State hooks: title, farm-run, kitchen-run, end-escaped and end-caught all rendered.
- Input: Enter starts, ArrowRight changes lane, Space hops, ArrowDown ducks, Shift bursts.
- Retry: R after end-caught returns to a fresh running state.
- Active profile: 60 FPS, 16.67 ms frame time, DPR 1, 921600 canvas pixels.
- Raw report: `.makefun-kit/playwright-report.json`.

## Determinism and dossier

- `node main.ts` completed with the kit's unchanged `vendor/makefun-game.ts`.
- Two output runs produced the same dossier SHA-256: `57CE46008D1B180BC39D3FE0247033C8185BB525A44957F50B1BF54D34D2DA5D`.
- Dossier size: 561216 bytes in the local output run.
- Four screenshots are 1280x720 JPEGs, each under 256 KiB.

## Visual review

- Standard `G:\bounties\vision-critic.py` was executed, but its rubric is permanently for news infographics; its 12/100 Groq and 15/100 Gemini responses are recorded as non-comparable, not as game grades.
- The domain-specific game critic reached 88/100 on Gemini after the final contrast, lane-depth and hazard-spark pass. Groq returned 403; Mistral was not available through the utility's priced vision catalog. This is local design feedback, not an official competition score.
- Anti-slop detector: PASS, severity 0, zero gating findings.

## Known limitation

The game intentionally uses procedural Canvas art rather than external image assets. This keeps the submitted page offline, deterministic and lightweight; a future pass could deepen kitchen prop density, but the current candidate clears the functional and performance gates.
