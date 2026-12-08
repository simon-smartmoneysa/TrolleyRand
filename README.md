# TrolleyRand

Private development project for [trolleyrand.co.za](https://trolleyrand.co.za).

## Development workflow
**Local first → private staging → explicitly approved production.**
See [the local-first development workflow](docs/LOCAL_FIRST_DEVELOPMENT.md).
- Make changes on a short-lived feature/fix branch.
- Run the app on loopback-only `http://127.0.0.1:4173` and test locally.
- Run Node and Playwright checks.
- Open a pull request into `staging`; GitHub Actions must pass before merge.
- Cloudflare Pages deploys the `staging` branch only after an approved merge.
- The stable staging hostname `trolleyrand-staging.pages.dev` is protected by Pages Function Basic Auth using encrypted Cloudflare Production secrets. The owner tested successful login and rejection of incorrect credentials in Edge InPrivate. Existing hash-based preview URLs use a separate Cloudflare Access policy; preview deployments are currently disabled.
- `main` is production/release-only and requires explicit user approval.
Do not work directly on `staging` for routine feature development. Do not publish preview URLs or share staging links.

## Current prototype
The staging branch contains a browser-based grocery shopping demo with a fictional catalogue of 30 products, three fictional demo stores, search and category filters, multiple browser-local shopping lists, quantity controls, budget tracking, single-store and split-basket comparisons, and pack-size comparisons.
**All products, retailers and prices are fictional. They are not retailer offers or current market prices.** Lists are stored in this browser only; there are no accounts or cloud sync.

## Run locally
Requires Node.js 20+ and Python 3 for the optional static server. Install the local Pages runtime and browser-test tools with `npm install --no-save wrangler @playwright/test`.
```bash
npm run dev
```
Open http://127.0.0.1:4173. The server binds only to loopback, so it is not exposed to your LAN or the public internet by default. Stop it with Ctrl+C.
Run unit tests with `npm test`. For browser tests, copy `.dev.vars.example` to `.dev.vars`, install Chromium with `npx playwright install chromium`, then run `npm run test:browser`. The example credentials are for local tests only. On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution policy blocks the `.ps1` shims; for example `npm.cmd test` and `npx.cmd playwright install chromium`.

## Database preparation
A first Supabase schema and row-level-security migration is prepared under `supabase/migrations/`. It is not applied; no Supabase project or accounts have been created. See [the database security design](docs/DATABASE_SECURITY_DESIGN.md).

## Data-provider rights review
See [the data-provider review](docs/DATA_PROVIDER_REVIEW.md). No provider is cleared for integration; the app continues to use synthetic data only.

## Cloudflare staging
Cloudflare Pages project `trolleyrand-staging` deploys the Git `staging` branch. Staging and preview URLs must be protected by Cloudflare Access before being shared. See [the staging security setup](docs/CLOUDFLARE_STAGING_SETUP.md). The root `_headers` file provides response security headers, including noindex; these headers are not access control.

## Release and data safeguards
- No production release is approved.
- No live payments, user accounts, retailer integrations or unlicensed data.
- Do not scrape retailer websites or apps without permission.
- Public release requires explicit approval, data rights review, privacy and security testing, and confirmation that the hosting plan permits the intended use.
