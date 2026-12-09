# Project Status

- **Project:** Sanguinho Survives
- **Current branch:** `sprint/02-completion-remediation`
- **Active sprint:** Sprint 02 — movement, physics, camera and laboratory remediation
- **Acceptance:** Open. Automated checks have been reported as passing, but functional, visual and independent acceptance evidence is incomplete.
- **Next sprint:** Sprint 03 must not start before Sprint 02 is accepted by the owner.

## Authority

Requirements and acceptance criteria remain in `docs/GAME_DESIGN.md`, `docs/ROADMAP.md`, `docs/ACCEPTANCE_CRITERIA.md` and the applicable domain specifications. Execution, approvals, Git and reporting rules remain in `AGENTS.md`.

## Known Sprint 02 gaps

- Mobile and touch E2E validation is incomplete.
- Traversal of every laboratory region needs real functional evidence.
- Collision debug coverage is incomplete.
- Pause and resume need additional gameplay validation.
- S02-POC-002 is authorized as an isolated second-stage Arcade experiment; it must not replace the current laboratory or motor próprio.
- POC coverage for advanced mechanics, deterministic replay and mobile compatibility is pending.
- S02-POC-002 quality checks are green (24/24 unit tests, TypeScript, lint, assets, movement validation and build), but QA-REM-001 remains failed: latest complete Playwright runs exposed persistent Arcade jump failure (`jumpAccepted=false`), desktop/mobile overlay and input failures, HTTP 404, and intermittent ENOENT while copying traces/artifacts at shutdown. Independent acceptance remains blocked; all test-results artifacts must be preserved.
- Independent review found the current POC lacks advanced mechanics, replay/determinism tooling, real mobile touch coverage and complete collision evidence; it remains an isolated experiment.
- Designer found P1/P2 UX issues: duplicated debug overlays, invisible portrait guidance, incomplete Portuguese copy and missing contact/progress feedback.
- Final documentation, traceability and independent audit are pending.
- Owner functional and visual acceptance is pending.

## Coordination rule

Only the coordinating session requests owner approvals, remote publication, integration, deployment or formal sprint acceptance. Developer changes production code; QA, reviewer and game designer audit in read-only mode.
