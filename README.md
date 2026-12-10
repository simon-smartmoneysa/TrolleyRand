# TrolleyRand

Private development project for [trolleyrand.co.za](https://trolleyrand.co.za).

## Current development workflow

**Local-first development is the active workflow.** Run and test the application on your own computer using `http://127.0.0.1:4173`. GitHub Actions provides automated checks for pull requests targeting `staging`.

- Make changes on a short-lived feature/fix branch based on `staging`.
- Run the app locally on loopback only.
- Run unit tests, browser tests and the dependency audit.
- Open a pull request into `staging`; review the diff and wait for CI to pass.
- Keep `main` release-only. Do not merge to `main`, deploy, change DNS or spend money without explicit user approval.
- Hosted staging and production deployment are not current tasks. Historical hosting configuration in the repository is reference material only; do not treat it as an instruction to configure a hosting provider.

## Current prototype

The `staging` branch contains a browser-based grocery shopping demo with a fictional catalogue of 30 products, three fictional demo stores, search and category filters, multiple browser-local shopping lists, quantity controls, budget tracking, single-store and split-basket comparisons, and pack-size comparisons.

**All products, retailers and prices are fictional. They are not retailer offers or current market prices.** Lists are stored in this browser only; there are no accounts or cloud sync.

## Run locally

Requires Node.js 22.12+ and Python 3 for the optional static server. Install the pinned development tools once with:

```bash
npm install
```

Start the local app:

```bash
npm run dev
```

Open http://127.0.0.1:4173. The server binds only to loopback, so it is not exposed to your LAN or the public internet by default. Stop it with Ctrl+C.

Run unit tests with `npm test`. For browser tests, copy `.dev.vars.example` to `.dev.vars`, install Chromium with `npx playwright install chromium`, then run `npm run test:browser`. The example credentials are for local tests only.

The exact development-tool versions and dependency graph are pinned in package.json and package-lock.json. CI installs directly from the committed lockfile using npm ci and uploads the audit report, dependency tree and lockfile as a build artifact.

## Database preparation

A first Supabase schema and row-level-security migration is prepared under `supabase/migrations/`. It is not applied; no Supabase project or accounts have been created. See [the database security design](docs/DATABASE_SECURITY_DESIGN.md).

## Data-provider rights review

See [the data-provider review](docs/DATA_PROVIDER_REVIEW.md). No provider is cleared for integration; the app continues to use synthetic data only.

## Release and data safeguards

- No production release is approved.
- No live payments, user accounts, retailer integrations or unlicensed data.
- Do not scrape retailer websites or apps without permission.
- Public release requires explicit approval, data rights review, privacy and security testing, and confirmation that the hosting plan permits the intended use.
