# Sanguinho Survives

Read `docs/GAME_DESIGN.md`, `docs/ROADMAP.md` and the relevant domain documents before changing code. Requirements in those documents are authoritative. Use English identifiers, documentation, tests and commits; all player-facing copy is Brazilian Portuguese. Do not add code comments. Use TypeScript strict mode, Phaser, Arcade Physics, Vite, Vitest and Playwright. Keep simulation, generation, persistence and UI separate. Never invent final assets, approve seeds, change approved baselines or publish without human authorization. Request the owner's approval for architectural changes, mechanics changes, dependency changes with material impact, destructive operations, final artwork, campaign seeds, visual baselines and deployment. Implement approved roadmap tasks autonomously. Run `npm run check` and `npm run test:e2e` before claiming completion; report failures and untested behavior. Keep changes small and do not implement future sprints prematurely. No backend, monetization, gamepad or dialogue in initial scope. Never use real weapons or real-world tactical references for fictional combat design.

## Sprint verification

Validate documented environment requirements automatically through `npm run check:runtime`, `package.json`, `.nvmrc`, `package-lock.json`, CI workflows and Playwright configuration. Node.js 22.12.0 is accepted when these checks pass; successful automated checks do not require manual approval. Visual regression baselines remain the only Sprint 1 approval blocker until the owner explicitly approves them. Generate visual candidates locally when needed, but never approve, replace or commit them without that approval.

## Git workflow

- Create and use one dedicated branch per sprint, named `sprint/<number>-<scope>`; never implement sprint work directly on `main`.
- Use conventional commits in English, keeping commits small and focused.
- Track `package-lock.json` and manually approved visual baselines.
- Never commit generated test reports, temporary files or secrets.
- Review `git diff` and the staged file list before every commit.
- Never force-push.
- Never merge a sprint branch into `main` without the owner's approval.
- Update `docs/ROADMAP.md` only with verified progress and keep sprint acceptance evidence in the report.
- Sprint reports must include the branch name and commit hashes.
- Routine local file operations, dependency management, development commands, tests, builds, branch changes, staging and local commits are autonomous on the active sprint branch.
- Request explicit approval before every remote publication, including Git push, GitHub CLI, MCP, API or alternate publication mechanisms; never circumvent this gate.
- Only the coordinating agent may request remote publication approval; delegated agents must not push, merge or publish.
- Request approval before significant architectural changes or modifications to approved game requirements.
- Never approve or replace visual regression baselines or campaign seeds without explicit manual owner approval. Candidate visual screenshots may be generated locally, but remain untracked until approved.
- Keep project documentation and source code in English, the game interface in Brazilian Portuguese, and development reports in Brazilian Portuguese.

## Communication and reporting

AGENTS.md is authoritative for execution communication and final reporting across all sessions and sprints.

- Execute approved implementation, testing, review and local Git tasks silently. Do not narrate work, announce actions, describe individual edits, report intermediate progress, announce tests or commits, or repeat established requirements between tool calls.
- Interrupt only when explicit approval, a significant architectural decision, a change to an approved requirement, manual gameplay or visual approval, manual seed approval, an unresolvable blocker, remote publication approval, or task completion requires owner communication.
- Whenever execution stops, provide one concise final report in Brazilian Portuguese with exactly these sections: `Status`, `Implementações`, `Testes`, `Verificações`, `Pendências`, `Git`, `Sua próxima ação`, and `Próxima etapa`.
- Under `Testes`, include this table with real counts only: `| Test category | Total | Passed | Failed | Skipped | Pass rate |`. Calculate `passed / (passed + failed) * 100` with two decimals; never count skipped as passed, never report 100% when nothing ran, distinguish unexecuted and previous results, avoid double-counting regression tests, and report coverage separately when available.
- Report TypeScript, ESLint, production build, asset validation and other mandatory checks independently from test pass rates.
- Under `Sua próxima ação`, give exact owner instructions, including URL, commands, reproduction steps, expected results and evidence paths whenever manual validation or approval is required. Do not use vague requests.
- Do not claim completion without evidence, fabricate results, conceal failures or skipped tests, request approval for routine local work, or start a new sprint before the current sprint is accepted.
- Specialized agents must follow the same silent execution and final reporting policy; keep their intermediate reports internal whenever the environment supports it.
