# Sanguinho Survives

A Brazilian Portuguese 2D platformer set in Rio de Janeiro. This is a development scaffold, not the completed game.

## Start
Requires Node.js 22.12+ and npm 10+. Use `.nvmrc` or your version manager to select the required Node.js version.
```sh
nvm use
npm ci
npx playwright install --with-deps chromium
npm run dev
```
Open the local URL printed by Vite. In another terminal, run `claude` from the repository root. Start with: `Read CLAUDE.md and docs/ROADMAP.md. Inspect the scaffold and implement Sprint 1 only. Report blockers and test results.`

## Checks
`npm run check` validates the Node.js runtime, then runs typechecking, lint, unit tests, asset validation and build. `npm run test:e2e` runs browser tests with browser-error checks. `npm run test:visual` compares approved screenshots and fails when baselines are missing. `npm run test:visual:generate` creates candidate screenshots for manual review only; never commit them before explicit approval. `npm run seeds:report` prints registry status; it does not certify seeds. `npm run seeds:blacklist -- <chapter> <difficulty> <seed> <reason>` records a rejected candidate. Commit the registry changes. Seed generation, evaluation and approval remain future sprint work.

## Deployment
GitHub Pages deploys `dist/` automatically after successful integration into `main` through `.github/workflows/deploy.yml`. The development preview domain is `https://sanguinho.senhorbento.com.br`; configure the `sanguinho CNAME senhorbento.github.io` DNS record and GitHub Pages custom domain with owner approval. See `docs/DEPLOYMENT.md` for quality gates, release stages and rollback.

## Assets
Use clearly marked placeholders or licensed temporary assets, record provenance and license, never replace approved art automatically. No final sprites or music are included.
