# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Development commands

- `npm ci` — install the locked dependency tree.
- `npm run dev` — start the Vite development server.
- `npm run build` — create the production bundle in `dist/`.
- `npm run preview` — serve the production build locally.
- `npm run check` — validate Node.js runtime, then run typechecking, ESLint, unit tests, asset validation and the build.
- `npm run typecheck` — run TypeScript without emitting files.
- `npm run lint` — lint the repository.
- `npm run test` — run all Vitest unit tests once.
- `npx vitest run tests/unit/seed.test.ts` — run one unit-test file.
- `npx vitest run -t "test name"` — run a matching unit test.
- `npm run test:e2e` — run non-visual Playwright tests across configured viewports.
- `npm run test:visual` — compare Playwright screenshots with human-approved baselines; fails when baselines are missing.
- `npm run test:visual:generate` — generate candidate screenshots for manual review; never treat them as approved automatically.
- `npx playwright test tests/e2e/boot.spec.ts --project=desktop` — run one E2E file/project.
- `npx playwright test -g "test name"` — run a matching Playwright test.
- `npm run validate:assets` — validate the runtime asset manifest.
- `npm run seeds:report` — report campaign, candidate and blacklist registry counts.
- `npm run seeds:blacklist -- <chapter> <difficulty> <seed> <reason>` — record a rejected seed candidate.
- `npm run seeds:release` — validate release-ready campaign registry metadata; it is expected to fail until approved campaign seeds exist.

Use Node.js 22.12 or newer. The repository's `.nvmrc`, `package.json` engine requirement and CI workflows must remain aligned. Install Chromium for Playwright with `npx playwright install --with-deps chromium` when the browser is not available.

## Architecture

This is a TypeScript strict-mode Phaser 3 platformer built and served by Vite. The current implementation is intentionally a boot-screen scaffold plus pure seed utilities; gameplay systems are added incrementally by the roadmap and must not be anticipated.

- `src/main.ts` is the Phaser/browser composition root. Phaser scenes own rendering and engine lifecycles; HTML/CSS owns the outer shell and menus.
- `src/generation/` contains deterministic, rendering-independent generation and seed contracts. Keep domain logic pure where possible.
- `src/core/` is for shared domain contracts and simulation rules; `src/game/` is for Phaser adapters and scene/gameplay integration.
- `src/persistence/` is reserved for repository interfaces and IndexedDB adapters; persistence must remain separate from simulation and UI.
- `src/ui/` contains the DOM-facing interface; `src/styles/` contains global presentation. Follow the documented responsive landscape/portrait behavior and verify it in a real browser.
- `public/assets/` contains runtime assets and `assets-source/` contains source material. Asset provenance and licensing are tracked through `public/assets/manifest.json`; do not invent or replace approved artwork.
- `data/seeds/` stores campaign, candidate and blacklist registries. Registry tooling must never fabricate approvals or remove blacklist entries.
- `tests/unit/` tests pure contracts with Vitest; `tests/integration/` is for cross-boundary behavior; `tests/e2e/` tests actual browser behavior with Playwright. Visual snapshots are fixed-environment, human-approved artifacts, not disposable test output.
- `tools/` contains repository validation and registry scripts. `.github/workflows/` contains CI and manually dispatched Pages deployment.

The intended boundaries are: pure simulation/generation domain logic, Phaser adapters for rendering and physics, input translated into actions, persistence behind repository interfaces, and UI independent from game simulation. Avoid duplicated rules, global mutable state and unbounded loops. Keep asset URLs relative for GitHub Pages.

## Workflow

Read `docs/ROADMAP.md`, `docs/GAME_DESIGN.md` and the applicable domain specification before changing code. Read `docs/DECISIONS.md` for unresolved tuning decisions. Use plan mode for substantial changes and delegate bounded, non-overlapping work when useful. Use the relevant repository skill for repeatable workflows.

Use English identifiers, documentation and commits; player-facing text is Brazilian Portuguese. Do not add source comments. Keep changes scoped to the active sprint. Ask the owner before architectural or mechanic changes, dependency changes with material impact, accepting final artwork or campaign seeds, changing approved visual baselines, or deployment. Before claiming completion, run `npm run check` and `npm run test:e2e`, inspect UI changes with Playwright, and report commands, results and blockers in Portuguese. Do not mark a sprint complete until its acceptance criteria and required approvals pass.
