# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Authority and scope

Read `AGENTS.md` first. It is authoritative for approvals, branch and Git rules, regression testing, silent execution and final reporting. Before changing code, read `docs/ROADMAP.md`, `docs/GAME_DESIGN.md` and the applicable domain specification; consult `docs/DECISIONS.md` for unresolved tuning decisions. Implement only the active roadmap sprint and do not start the next sprint before the current one is accepted.

Project-specific rules in `.claude/rules/` reinforce these boundaries:

- `architecture.md`: keep pure domain logic separate from Phaser and persistence adapters; use strict types and shared contracts.
- `gameplay.md`: follow `MOVEMENT.md`, `COMBAT.md`, `PROGRESSION.md` and `BOSS_DESIGN.md`; do not alter approved mechanics.
- `procedural-generation.md`: follow `LEVEL_GENERATION.md`; never fabricate approvals, bypass validation or remove blacklist entries automatically.

Use English for identifiers, source documentation, tests and commits. Player-facing copy is Brazilian Portuguese. Do not add code comments. This is an offline Phaser game with no backend, monetization, gamepad or dialogue in the initial scope.

## Commands

Requires Node.js 22.12+ and npm 10+; use `.nvmrc`.

```sh
nvm use
npm ci
npx playwright install --with-deps chromium
npm run dev
```

Quality and development commands:

- `npm run check` — runtime validation, TypeScript, ESLint, unit tests, asset validation and production build.
- `npm run check:runtime` — validate Node.js, lockfile, package, CI and Playwright requirements.
- `npm run typecheck` / `npm run lint` — run standalone static checks.
- `npm run test` — run all Vitest unit tests once.
- `npx vitest run tests/unit/seed.test.ts` — run one unit-test file.
- `npx vitest run -t "test name"` — run matching unit tests.
- `npm run test:coverage` — run Vitest with V8 coverage and terminal/HTML reports.
- `npm run test:e2e` — run non-visual Playwright tests across configured projects.
- `npm run test:e2e:desktop` — run non-visual desktop tests.
- `npm run test:e2e:mobile` — run non-visual mobile landscape and portrait tests.
- `npm run test:e2e:mobile:landscape` / `npm run test:e2e:mobile:portrait` — run one mobile orientation.
- `npx playwright test tests/e2e/boot.spec.ts --project=desktop` — run one E2E file in one project.
- `npx playwright test -g "test name"` — run matching Playwright tests.
- `npm run test:visual` — compare human-approved screenshots; fails when baselines are absent. Visual tests must disable dynamic telemetry through their explicit test URL, not environment-specific game logic.
- `npm run test:visual:generate` — generate candidates for manual review only; never approve, replace or commit them without owner approval.
- `npm run validate:assets` — validate `public/assets/manifest.json`.
- `npm run validate:movement` — verify the runtime movement configuration against `data/movement-capabilities.json`.
- `npm run build` / `npm run preview` — build or serve the production bundle.
- `npm run seeds:report` — report registry counts; it does not approve seeds.
- `npm run seeds:blacklist -- <chapter> <difficulty> <seed> <reason>` — record a rejected candidate.
- `npm run seeds:release` — validate release-ready campaign metadata; it is expected to fail before approved campaign seeds exist.
- `npm run test:release:preview` / `npm run test:release:complete` — validate release-stage gates without publishing.

## Architecture

This is a strict TypeScript, Vite and Phaser 3 platformer using Arcade Physics, Vitest and Playwright. The current production boot is a small scaffold; Sprint 2 adds the pure movement contract and a development-only laboratory at `/?lab=movement`.

- `src/main.ts` is the browser/Phaser composition root. It selects the normal boot or movement laboratory, imports the global shell styles and configures Phaser's logical 640x360 FIT canvas.
- `src/core/` contains pure simulation contracts. `movement.ts` owns the centralized fixed-step movement configuration, input/body/snapshot types, movement simulation, collision resolution and physics characterization. Keep this code independent of Phaser so it can be tested deterministically.
- `src/game/` contains Phaser adapters and scenes. `movement-lab.ts` translates keyboard/touch input into domain actions, advances the pure movement contract, renders the scene and exposes debug state only for the query-string lab.
- `src/generation/` contains deterministic generation utilities such as seeded randomness, campaign difficulty and seed scoring. Generation must not depend on rendering.
- `src/ui/` and `src/styles/` own DOM-facing presentation and shell behavior; keep UI separate from simulation and validate responsive behavior in a real browser.
- `src/persistence/` and `src/services/` are reserved for repository interfaces, IndexedDB adapters and application services as later sprints introduce them. Persistence must not leak into UI or simulation.
- `data/` contains machine-readable gameplay profiles and seed registries. Registries are records, not approval mechanisms; tooling must not invent approvals or remove blacklist entries.
- `public/assets/manifest.json` records runtime asset provenance and licensing. Keep source material distinct from runtime assets, use relative URLs for GitHub Pages and do not invent final artwork or replace approved assets.
- Future chapters, enemies, bosses and procedural content should remain data-driven and follow the relevant documents under `docs/`.

Use one shared physics configuration for runtime and generation validation. The active movement profile in `data/movement-capabilities.json` must match `MOVEMENT_CONFIG_VERSION` and the configuration in `src/core/movement.ts`. Avoid duplicated rules, global mutable state and unbounded loops.

## Agent coordination

Agents may autonomously implement approved sprint work, create local branches and commits, write and run tests, correct QA/Reviewer findings, adjust approved-scope test laboratories and update technical documentation. The coordinating manager owns the cycle: Developer implements, Reviewer audits, QA validates, Developer corrects, then Reviewer and QA revalidate. Continue this cycle without requesting owner approval for routine in-scope work.

Owner approval remains required for significant architectural changes, functional requirement changes, sprint-scope changes, feature removal, definitive functional or visual acceptance, sprint closure, remote configuration changes, push, merge and deployment. Centralize approval requests and consolidated reports through the manager. Do not update visual baselines without explicit owner approval.

## Testing and completion

For a bug fix, follow the regression policy in `AGENTS.md`: reproduce the defect, add a failing automated regression test at the defect boundary, make the smallest correction, rerun the regression and relevant existing tests, then review coverage. Do not weaken expectations or update visual baselines to hide regressions.

Before claiming completion, run `npm run check` and the applicable separated E2E commands; inspect UI changes with Playwright. Report checks, test counts, failures, skipped work and blockers in Portuguese using the exact final-report sections required by `AGENTS.md`. Deployment is defined in `docs/DEPLOYMENT.md` and may publish only from `main` after its quality gates and owner approval.

## External agent configuration

If an OpenAI Codex or Gemini CLI configuration is present, do not read or copy it manually. Offer the deterministic import flow: ask the owner to reply `/import` to scan and list importable MCP servers, slash commands, subagents, skills and instructions, then `/import --yes=<digest>` to apply selected user-level items. If `/import` is unavailable, tell them to run `claude import` from a terminal.
