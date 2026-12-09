# Sprint 02 Report

- **Sprint:** 02 — movement, physics, camera and laboratory remediation
- **Branch:** `sprint/02-completion-remediation`
- **Status:** Open; not accepted

## Reported implementation

The developer reported movement posture corrections, centralized laboratory layout, expanded laboratory world, shared moving-platform geometry, wall-jump gaps, kill-plane recovery, expanded debug state, movement-capability validation and regression tests. Treat these as reported implementation until independently verified.

## Reported checks

The developer reported passing typecheck, Vitest, isolated lint, movement validation, build, desktop E2E and `git diff --check`. The build reportedly emitted a non-blocking bundle-size warning.

## Acceptance gaps

- Pointerdown, multi-touch and pointercancel evidence is still absent; current mobile tests use keyboard input despite touch-capable projects.
- Functional traversal of all laboratory regions is pending.
- Collision debug behavior needs additional evidence.
- Pause/resume needs broader validation.
- Reviewer and designer found camera/world, recovery, physics-bounds, lifecycle, overlay, labeling and moving-platform defects; see `DEFECTS.md`.
- Owner functional and visual approval is pending.

## S02-REM-002 implementation evidence

The developer reports safe-point derivation from the floor and standing-box height, Arcade bounds from `LAB_WORLD_BOUNDS`, deterministic moving-platform simulation shared by render and collision, scene-listener teardown, lazy debug-query resolution and regression coverage. Reported checks: `npm run check` passed with 19/19 unit tests; build retains a non-blocking bundle-size warning. Independent browser revalidation of camera scroll, overlays, touch, lifecycle and moving-platform behavior remains pending.

## S02-REM-004 implementation evidence

The developer reports Portuguese instructions, objectives and expected results for all ten laboratory regions; a fixed HUD for the current region; removal of redundant background/parallax and fixed-scroll dividers; and a structural regression test for region instructions and crouch posture. Reported checks: `npm run check` passed with 20/20 unit tests and `npm run test:e2e` passed with 22/22 executed tests and 10 skipped. Temporary visual captures were generated without updating baselines. Independent validation of crouch collision, below-floor rendering and real touch remains pending.

## Independent evidence

QA reported `npm run check` passing and E2E totals of 22 passed, 10 skipped and 0 failed, including desktop 3/3, mobile landscape 2/2 and portrait 2/2. These tests do not prove real pointer or multi-touch behavior. Reviewer and designer audits identified open P1 findings; Sprint 02 remains unaccepted.

## Decision

## S02-ARCH-002 proof of concept

The developer reports an isolated `?lab=arcade-poc` route using a real `Phaser.Physics.Arcade.Body`, native gravity/fixed step, static platforms/walls, jump, horizontal movement, crouch hitbox, contact flags and native physics debug via `?debug=physics`. The previous movement laboratory remains unchanged. Reported checks: 24 unit tests, `npm run check` passing, and E2E with 25 passed and 10 skipped. Independent review and QA validation remain pending; the favicon 404 is still reported separately.

Do not mark Sprint 02 complete or begin Sprint 03 until the acceptance criteria in `docs/ACCEPTANCE_CRITERIA.md` and `AGENTS.md` are satisfied.
