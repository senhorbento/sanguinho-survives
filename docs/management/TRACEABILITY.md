# Traceability Matrix

| Requirement ID | Sprint/task | Implementation evidence | Test evidence | Manual/owner evidence | Status |
|---|---|---|---|---|---|
| REQ-MOVE-001 | S02-REM-001 | `src/core/movement.ts`, `src/game/movement-lab.ts` | Unit and desktop E2E reported | Functional traversal pending | Open |
| REQ-PHYS-001 | S02-REM-001 | `data/movement-capabilities.json`, `tools/validate-movement-capabilities.mjs` | `npm run validate:movement` reported | Physics approval pending | Open |
| REQ-ARCH-001 | S02-REV-001 | `docs/ARCHITECTURE.md`, `.claude/rules/architecture.md` | TypeScript/build checks | Reviewer found camera/bounds/lifecycle issues | Open |
| REQ-TEST-001 | S02-QA-001 | `docs/TESTING.md`, `AGENTS.md` | `npm run check` passed; E2E incomplete | Owner review pending | Open |
| REQ-UI-001 | S02-DES-001 | `src/ui/`, `src/styles/`, lab shell | Desktop inspection; mobile evidence incomplete | Visual approval pending | Open |

Update rows with concrete evidence paths and dates; do not infer acceptance from a passing CI run.
