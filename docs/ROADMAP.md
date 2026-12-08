# Roadmap
1. Infrastructure, architecture, tests, toolchain; verify scaffold and dependencies.
2. Movement, physics, camera, keyboard and touch prototype; approve physics tuning.
3. Procedural generator, simulation validation, seed scoring and registry; test 1,000 candidates per chapter, defer final approvals until content stable.
4. Health, lives, checkpoints, rewards and persistence.
5. Enemies, combat and reload.
6. Favela complete including boss and tutorial.
7. Metro complete.
8. Delegacia complete.
9. Bus complete.
10. Copacabana complete.
11. Random mode and exclusions.
12. Sprites, music, sound, visual refinement.
13. Balance, full seed recertification, manual review, final approval, publication.
For each sprint: plan, implement, test, review, update status with evidence. Do not claim completion without checks. Sprint 1 infrastructure, fullscreen hosting and fixed 16:9 rendering are complete and locally verified in branch `sprint/01-infrastructure`. Node.js 22.12.0 is approved automatically because it satisfies `.nvmrc` and the package engine requirement; dependency, CI and Playwright configuration checks are automated. The mandatory regression-testing policy is enforced by `AGENTS.md` and referenced by project guidance. Approved visual baselines are tracked in `tests/e2e/visual.spec.ts-snapshots/`, and CI runs visual regression when they are present. Sprint 1 is complete and approved. Sprint 2 movement contracts, configuration, laboratory prototype and reproducible capability profile are implemented on branch `sprint/02-movement-physics-camera`; automated validation is in progress and manual gameplay/visual approval remains pending. Do not start Sprint 3 until Sprint 2 is accepted.
