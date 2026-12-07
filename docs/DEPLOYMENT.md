# Deployment

## Production domain

The GitHub Pages deployment uses `https://sanguinho.senhorbento.com.br`.

DNS must contain:

- Record: `CNAME`
- Host: `sanguinho`
- Target: `senhorbento.github.io`

DNS changes must not modify the existing Bendito deployment.

## GitHub Pages

Pages must be configured to use **GitHub Actions** as its publishing source. Repository settings and custom-domain configuration require owner approval and are not changed by local commits.

The workflow publishes only `dist/` using the official Pages artifact and deployment actions. It runs after pushes to `main`; manual dispatch must be started with `main` selected and is rejected by the workflow guard on any other ref. The current Pages inspection reports source `main:/`, workflow publishing, custom domain `sanguinho.senhorbento.com.br`, and an approved certificate; HTTPS enforcement still requires owner confirmation.

## CI/CD architecture

`.github/workflows/ci.yml` validates sprint branch pushes and pull requests targeting `main`. The workflow's current job IDs are `check`, `e2e-desktop`, `e2e-mobile-landscape`, `e2e-mobile-portrait` and `visual`; these are the names to verify in a completed GitHub run before adding required status checks to a Ruleset. Each E2E job uploads Playwright reports and failure screenshots as artifacts. `.github/workflows/deploy.yml` runs the same required checks on `main`, validates the preview release stage, builds Vite output and deploys Pages only from `main`.

Deployment quality gates are:

- runtime, TypeScript, ESLint, unit and integration tests;
- asset validation and production build;
- desktop, mobile landscape and mobile portrait E2E suites;
- approved visual regression;
- development preview release validation.

The workflow uses Node.js from `.nvmrc`, `npm ci`, least-privilege Pages permissions and a concurrency group that cancels conflicting deployments. Incomplete campaign seed registries block only `test:release:complete`; they do not block normal CI or development preview validation.

## Release stages

`npm run test:release:preview` validates the current development preview and does not require unfinished campaign content or approved campaign seeds. Preview deployments must expose only approved public functionality and must not expose movement laboratories, procedural laboratories or debug interfaces through ordinary navigation.

`npm run test:release:complete` additionally runs the complete campaign release validation and remains blocked until approved seeds and release criteria exist.

## Verification

After an owner-authorized deployment, verify:

- custom domain and HTTPS;
- production boot initialization;
- static asset loading;
- no browser console errors;
- desktop and mobile rendering;
- absence of debug and laboratory interfaces.

Local verification uses:

```sh
npm run check
npm run test:e2e:desktop
npm run test:e2e:mobile:landscape
npm run test:e2e:mobile:portrait
npm run test:visual
```

## Read-only GitHub inspection

Run these commands before preparing repository rules. They inspect state only and do not change GitHub:

```sh
gh auth status
gh repo view senhorbento/sanguinho-survives
gh api repos/senhorbento/sanguinho-survives/branches/main/protection
gh api repos/senhorbento/sanguinho-survives/rulesets
gh api repos/senhorbento/sanguinho-survives/pages
gh run list --repo senhorbento/sanguinho-survives --limit 10
```

The current inspection found repository administration permission, no legacy branch protection, an active `Protect main` Ruleset with deletion, non-fast-forward and pull-request rules but no required status checks, and Pages configured for `main:/` with workflow publishing. The observed completed CI run job names must be confirmed from a successful run before using them in a required-status-check rule.

## Owner-approved remote configuration

No remote settings are changed by local validation or commits. After one consolidated owner approval, configure the `main` Ruleset to require pull requests, prevent deletion and force pushes, allow squash merging according to repository policy, and require the verified CI job names. Confirm Pages uses GitHub Actions, the custom domain, and enforced HTTPS. Do not alter Bendito DNS or deployment settings.

## Rollback

Redeploy the last known-good commit on `main` through the same workflow. Do not publish generated files manually or create a separate `gh-pages` branch.

## Troubleshooting

If the custom domain is unavailable, verify the CNAME target, Pages custom-domain configuration, HTTPS provisioning and DNS propagation. If deployment is skipped, inspect the quality job and confirm that the workflow ran from `main`. If assets fail, inspect Vite base URLs and the contents of `dist/`; do not bypass asset or browser checks.
