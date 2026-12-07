# Sanguinho Survives

A Brazilian Portuguese 2D platformer set in Rio de Janeiro. This is a development scaffold, not the completed game.

## Start
Requires Node.js 22 (22.12+) and npm.
```sh
npm install
npx playwright install --with-deps chromium
npm run dev
```
Open the local URL printed by Vite. In another terminal, run `claude` from the repository root. Start with: `Read CLAUDE.md and docs/ROADMAP.md. Inspect the scaffold and implement Sprint 1 only. Report blockers and test results.`

## Checks
`npm run check` runs typechecking, lint, unit tests, asset validation and build. `npm run test:e2e` runs browser tests. `npm run test:visual` compares approved screenshots; initialize baselines only after human approval. `npm run seeds:report` prints registry status; it does not certify seeds. `npm run seeds:blacklist -- <chapter> <difficulty> <seed> <reason>` records a rejected candidate. Commit the registry changes. Seed generation, evaluation and approval remain future sprint work.

## Deployment
GitHub Pages: enable GitHub Actions as Pages source. Deployment workflow is manually dispatched. Relative Vite base supports project sites. No secrets or paid image APIs are required.

## Assets
Use clearly marked placeholders or licensed temporary assets, record provenance and license, never replace approved art automatically. No final sprites or music are included.
