# Defect Register

| Defect ID | Sprint | Severity | Summary | Evidence | Status |
|---|---|---:|---|---|---|
| DEF-S02-001 | 02 | P0 | Mobile E2E fails in overlay and movement/jump scenarios | QA: 19 passed, 3 failed, 10 skipped; evidence in `test-results/mobile-landscape-movement--60f78-xposes-the-movement-overlay-mobile-landscape/error-context.md`, `test-results/mobile-portrait-movement-l-da645-xposes-the-movement-overlay-mobile-portrait/error-context.md` and `test-results/mobile-portrait-movement-l-122e1-ard-movement-and-jump-input-mobile-portrait/error-context.md` | Open |
| DEF-S02-002 | 02 | P1 | Full laboratory traversal lacks functional evidence | Developer report | Open |
| DEF-S02-003 | 02 | P2 | Collision debug behavior is incomplete | Developer report | Open |
| DEF-S02-004 | 02 | P1 | Pause/resume needs additional scenario validation | Developer report | Open |
| DEF-S02-005 | 02 | P1 | Independent review and owner visual/functional acceptance are pending | Acceptance process | Open |
| DEF-S02-006 | 02 | P1 | World elements and collision debug use fixed scroll factors and detach from camera | Reviewer: `src/game/movement-lab.ts:51,56,112` | Open |
| DEF-S02-007 | 02 | P1 | Safe recovery point respawns the standing player above the floor | Reviewer: `src/core/lab-layout.ts:9` | Open |
| DEF-S02-008 | 02 | P1 | Touch controls and mobile orientation behavior lack real/emulated E2E evidence | QA/Designer audit | Open |
| DEF-S02-009 | 02 | P1 | Duplicate debug overlays reduce legibility and accessibility | Designer audit | Open |
| DEF-S02-010 | 02 | P1 | Laboratory region labels and guidance are incomplete/inconsistent | Designer audit | Open |
| DEF-S02-011 | 02 | P1 | Arcade Physics bounds do not use `LAB_WORLD_BOUNDS` | Reviewer: `src/game/movement-lab.ts:238-239` | Open |
| DEF-S02-012 | 02 | P1 | Scene lifecycle listeners may accumulate across restarts | Reviewer: `src/game/movement-lab.ts:162-164` | Open |
| DEF-S02-013 | 02 | P1 | Moving Platforms region has no moving platform behavior | Reviewer: `src/core/lab-layout.ts:57-59` | Open |
| DEF-S02-014 | 02 | P2 | Camera clamp and recovery synchronization need edge-case validation | Reviewer audit | Open |
| DEF-S02-015 | 02 | P2 | Favicon 404 and WebGL warnings add browser noise | Designer audit | Open |
| DEF-S02-016 | 02 | P0 | Mobile fixture records HTTP 404 during official E2E | QA revalidation console evidence | Open |
| DEF-S02-017 | 02 | P1 | Phaser input listeners lack explicit teardown | QA revalidation | Open |
| DEF-S02-018 | 02 | P1 | Portrait mode hides controls and resets input before touch validation | QA revalidation | Open |
| DEF-S02-019 | 02 | P0 | Laboratory traversal is not passable end-to-end | Owner manual report | Open |
| DEF-S02-020 | 02 | P0 | Unnecessary structures remain rendered below the floor | Owner visual report | Open |
| DEF-S02-021 | 02 | P1 | Laboratory objects lack distinct visual color coding | Owner visual report | Open |
| DEF-S02-022 | 02 | P0 | Climbing section does not function | Owner manual report | Open |
| DEF-S02-023 | 02 | P0 | No explicit lower render/collision limit above the floor | Owner requirement: nothing below limit rendered; layout has lower structures | Open |
| DEF-S02-024 | 02 | P0 | One-way/platform collision permits downward penetration | Owner requirement | Open |
| DEF-S02-025 | 02 | P0 | Held W does not sustain ladder movement continuously | Owner manual report; Developer reports KeyW-held regression | Open |
| DEF-S02-026 | 02 | P2 | Favicon request returns HTTP 404 in visual preview | Developer visual inspection | Open |
| DEF-S02-027 | 02 | P0 | Single jump cannot reach the first jump-test platform | Developer corrected layout to y=255; independent validation pending | Open |
| DEF-S02-028 | 02 | P0 | Multiple obvious gameplay defects remain undiscovered by automated checks | Developer playtest found and corrected jump/climb defects; independent full traversal pending | Open |
| DEF-S02-029 | 02 | P0 | Arcade POC replay does not prove deterministic final state | Reviewer S02-POC-002: replay reproduces inputs but lacks equality assertion and strict delta normalization | Open |
| DEF-S02-030 | 02 | P1 | Arcade POC ladder state and gravity transition are incomplete | Reviewer S02-POC-002: ladder overlap exists but no explicit climbing state or gravity suppression when input is released | Open |
| DEF-S02-031 | 02 | P1 | Arcade POC one-way collision lacks ascending/descending regression coverage | Reviewer S02-POC-002: callback may zero velocity at boundary; real directional tests absent | Open |
| DEF-S02-032 | 02 | P1 | Arcade POC E2E documentation references nonexistent spec path | Reviewer S02-POC-002: documented `tests/e2e/desktop/arcade-poc.spec.ts`, actual tests are in `movement-lab.spec.ts` | Open |
| DEF-S02-033 | 02 | P1 | Arcade POC remains functionally non-equivalent to approved movement contract | Reviewer S02-POC-002: wall jump, double jump, slide, moving platforms, coyote/buffer and posture states absent | Open |
| DEF-S02-034 | 02 | P0 | Arcade POC receives Space but never accepts the jump | QA preview with URL absolute: `onFloor=true` and `spaceEvents>0`, but `diagnostics.jumpAccepted=false` through 5s timeout at `tests/e2e/desktop/movement-lab.spec.ts:58`; no velocity measurement reached. Trace/context in `test-results/desktop-movement-lab-movem-81c86-h-touch-and-replay-controls-desktop/`; check 24/24 passed | Open |
| DEF-S02-035 | 02 | P1 | Controlled Arcade E2E records HTTP 404 and may fail to boot canvas | QA latest isolated run records console.error HTTP 404 alongside missing Arcade runtime; trace/context/browser errors in `test-results/desktop-movement-lab-movem-81c86-h-touch-and-replay-controls-desktop/`; separate from DEF-034 until request is identified | Open |
| DEF-S02-036 | 02 | P0 | Original laboratory held-W ladder movement does not advance | QA latest clean preview passed ladder W; prior failure not reproduced, independent closure evidence and defect triage still pending | Open |
| DEF-S02-037 | 02 | P1 | Arcade one-way callback passes number where Phaser expects boolean | QA stop-hook report: `src/game/arcade-poc.ts:122` TS2345; runtime passed but remaining quality checks were skipped | Open |
| DEF-S02-038 | 02 | P0 | Arcade POC jump height cannot reach test platforms | Owner manual report: simple jump works but does not reach platforms; independent measurement pending | Open |
| DEF-S02-039 | 02 | P0 | Arcade POC wall jump does not function | Owner manual report; independent reproduction and contact evidence pending | Open |
| DEF-S02-040 | 02 | P0 | Arcade POC crouch does not function | Owner manual report; feet-preservation and ceiling-block evidence pending | Open |
| DEF-S02-041 | 02 | P2 | Dash is outside the approved initial scope | Designer audit: MOVEMENT contract/MOVEMENT.md do not define dash and initial scope excludes it; do not implement without owner-approved requirement change | Accepted as out of scope |
| DEF-S02-042 | 02 | P2 | Historical QA report mentions nonexistent `...1` project names | Developer trace: names appear only in `PROJECT_STATUS.md`/`DEFECTS.md` as historical report text; absent from config/scripts/fixtures and `playwright test --list` | Closed: documentation-only reference |

A defect may be marked resolved only with reproducible evidence and verification by an independent role where applicable.
