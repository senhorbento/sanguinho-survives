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
For each sprint: plan, implement, test, review, update status with evidence. Do not claim completion without checks. Current status: Sprint 1 infrastructure is implemented and locally verified in branch `sprint/01-infrastructure`. Node.js 22.12.0 is approved automatically because it satisfies `.nvmrc` and the package engine requirement; dependency, CI and Playwright configuration checks are documented and automated. The mandatory regression-testing policy is enforced by `AGENTS.md` and referenced by project guidance. Automated checks and three consecutive E2E runs must pass. Visual baseline candidates remain unapproved and require explicit owner approval; Sprint 1 must not advance to Sprint 2 until that visual approval is recorded.
