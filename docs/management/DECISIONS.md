# Management Decisions

This file records coordination decisions and points to technical decisions. Product and mechanic decisions remain in `docs/DECISIONS.md` and require owner approval when marked open there.

| ID | Decision | Rationale | Approval |
|---|---|---|---|
| DEC-MGMT-001 | Keep Sprint 02 open until automated, technical, independent and manual acceptance evidence is complete | CI success alone is not functional acceptance | Coordination policy |
| DEC-MGMT-002 | Use one production-code owner per task and read-only auditors | Prevent concurrent edits and self-approval | Coordination policy |
| DEC-MGMT-003 | Preserve pre-existing working-tree changes and do not commit/publish during infrastructure setup | Avoid scope contamination and accidental publication | Owner instruction |

Open product decisions are tracked in `docs/DECISIONS.md`; do not resolve them in this file.
