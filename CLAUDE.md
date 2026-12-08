# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Read `AGENTS.md` first: it is the authoritative source for project workflow, approvals, Git rules, mandatory regression-testing policy, silent execution and consolidated reporting. Read `docs/ROADMAP.md`, `docs/GAME_DESIGN.md` and the applicable domain specification before changing code; consult `docs/DECISIONS.md` for unresolved tuning decisions.

## Development commands

Requires Node.js 22.12+ and npm 10+. Use the repository `.nvmrc` or an equivalent version manager.

- `npm ci` — install the locked dependency tree.
- `npm run dev` — start the Vite development server.
- `npm run build` — create the production bundle.
- `npm run preview` — serve the production bundle locally.
- `npm run check` — validate Node.js, typecheck, lint, run unit tests, validate assets and build.
- `npm run typecheck` — run TypeScript without emitting files.
- `npm run lint` — lint the repository.
- `npm run test` — run all Vitest unit tests once.
- `npx vitest run tests/unit/seed.test.ts` — run one unit-test file.
- `npx vitest run -t "test name"` — run matching unit tests.
- `npm run test:e2e` — run non-visual Playwright tests across configured viewports.
- `npx playwright test tests/e2e/boot.spec.ts --project=desktop` — run one E2E file/project.
- `npx playwright test -g "test name"` — run a matching Playwright test.
- `npm run test:visual` — compare against human-approved visual baselines; it fails when baselines are missing.
- `npm run test:visual:generate` — generate visual candidates for manual review only; never approve or commit them without owner approval.
- `npm run validate:assets` — validate the runtime asset manifest.
- `npm run seeds:report` — report campaign, candidate and blacklist registry counts.
- `npm run seeds:blacklist -- <chapter> <difficulty> <seed> <reason>` — record a rejected candidate.
- `npm run seeds:release` — validate release-ready campaign metadata; it is expected to fail until approved campaign seeds exist.

Install Chromium for Playwright when needed with `npx playwright install --with-deps chromium`.

## Architecture

This is a strict TypeScript Phaser 3 platformer served by Vite. The production boot remains a small scaffold while Sprint 2 adds a pure movement contract and a development-only laboratory at `/?lab=movement`; implement only the active roadmap sprint rather than anticipating later gameplay systems.

The browser/Phaser composition root creates the game and owns the outer integration. Phaser scenes own rendering, engine lifecycles and Arcade Physics; HTML/CSS owns the shell and menus. Keep the following boundaries intact:

- Pure generation and simulation rules must remain independent of Phaser and rendering. Deterministic seed utilities belong in the generation/domain layer and should be testable with Vitest.
- Input is translated into domain actions; Phaser adapters handle scene, rendering and physics integration rather than duplicating simulation rules.
- Persistence is isolated behind repository interfaces and IndexedDB adapters; it must not leak into UI or simulation logic.
- DOM-facing UI and global presentation remain separate from game simulation. Verify responsive behavior in a real browser.
- Runtime assets are distinct from source material. Asset provenance and licensing are recorded in `public/assets/manifest.json`; do not invent final artwork or replace approved assets.
- Seed registries under `data/seeds/` are data, not approval mechanisms. Tooling must not fabricate approvals or remove blacklist entries.

Use relative asset URLs for GitHub Pages. Avoid duplicated rules, global mutable state and unbounded loops. Keep chapter, enemy and boss content data-driven as those systems are introduced.

## Testing and bug fixes

`AGENTS.md` defines the mandatory regression-testing policy for every bug fix, including defects found during development, manual testing, automated testing or review. In particular, reproduce the defect, add and fail an automated regression test before the fix, implement the smallest correction, rerun the regression and relevant existing tests, review coverage, and commit the correction with its regression test together. Select unit, integration, E2E, visual or deterministic-seed coverage according to the defect boundary. Do not alter expectations, skip tests or update visual baselines to conceal a defect.

Before claiming completion, run `npm run check` and the applicable separated E2E commands; inspect UI changes with Playwright. Report commands, results and blockers in Portuguese. Deployment is defined in `docs/DEPLOYMENT.md` and may publish only from `main` after quality gates pass. Keep source identifiers, documentation, tests and commits in English; player-facing copy is Brazilian Portuguese.

## External agent configuration

If OpenAI Codex or Gemini CLI configuration is present, offer the owner the deterministic import flow instead of reading or copying those files manually: ask them to reply `/import` to scan and list importable MCP servers, slash commands, subagents, skills and instructions, followed by `/import --yes=<digest>` to apply selected user-level items. If `/import` is unavailable, tell them to run `claude import` from a terminal.
