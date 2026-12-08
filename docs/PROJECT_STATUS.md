# TrolleyRand — Project Status and Handover

Last checked: 8 December 2026  
Domain: https://trolleyrand.co.za  
Repository: https://github.com/simon-smartmoneysa/TrolleyRand  
Development branch: `staging`  
Latest verified staging security CI run: [48123437065](https://github.com/simon-smartmoneysa/TrolleyRand/actions/runs/48123437065) on the merged local-first security change.

Production is not approved. Do not merge to `main`, deploy, change DNS or spend money without explicit approval.

## Product and commercial direction

TrolleyRand is a South African grocery-list and price-comparison product. The intended experience helps households build baskets, track budgets and compare prices across retailers once trustworthy, authorised data is available. A freemium/subscription model may be explored later; no monetisation is implemented.

## Non-negotiable constraints

- Keep costs at R0 where practical. The user will consider upgrading plans when the project earns money.
- Do not send emails to retailers or providers.
- Do not scrape retailer websites/apps or use unlicensed product, price, image, description, logo or trademark data.
- Verify a data provider's authority to license the underlying data for commercial consumer comparison, including fields, territory, refresh cadence, caching, attribution, fees, retention and termination.
- Until rights are confirmed, use only clearly labelled synthetic demonstration data.
- No live payments, paid subscriptions, user accounts, cloud database, production deployment or DNS changes have been approved.
- Keep all development on `staging`; `main` is release-only.

## Implemented browser prototype

The current app is a static browser prototype, not yet the proposed Next.js/Supabase architecture.

- 30 fictional grocery products across five categories, in a structured catalogue.
- Three fictional demo stores with synthetic price observations in integer cents and source/licence/timestamp metadata.
- Catalogue validation rejects unknown stores, duplicate store observations, non-demo source types, missing store coverage, invalid currency amounts and invalid unit-basis metadata.
- Comparable unit prices per kg, litre, each or roll.
- Explicit product-family identities. Pack sizes are compared only within the same assigned family and normalized unit basis. The demo includes 1 L/2 L milk and 350 g/700 g bread variants.
- Product search and category filters.
- Multiple named shopping lists with create, switch, rename and delete controls. Each list has its own items and budget, stored in browser localStorage.
- Existing single-list localStorage saves are migrated when the new multi-list app loads.
- Quantity controls, budget tracking and basket comparisons (single-store and lowest-price split-basket estimate).
- CSV export with a fictional-data warning.
- Share-list action using Web Share where available, with clipboard fallback; shared text includes a fictional-data disclaimer.
- Responsive layout and empty states.
- No accounts or cloud sync; lists remain in the current browser.

All stores, products and prices in this prototype are fictional and must never be described as live retailer offers.

## Quality status

GitHub Actions run `47912701262` completed successfully on the latest verified commit:

- 22/22 Node unit tests passed.
- 15/15 Playwright browser tests passed.
- Browser coverage includes catalogue/search, basket calculations, budget persistence, mobile layout, CSV contents/format, sharing, pack-size comparisons, multi-list create/switch/rename/delete, reload persistence and legacy single-list migration.
- Four static tests check key SQL migration security invariants. They do not replace actual PostgreSQL RLS integration tests.

The staging workflow cancels superseded checks so rapid commits do not run multiple overlapping suites.

## Data-provider research

See [DATA_PROVIDER_REVIEW.md](DATA_PROVIDER_REVIEW.md).

- Loyalty Hub's published API terms expressly allow commercial consumer-facing display, but its compliance page says its supermarket data is collected from public retailer websites, not official retailer feeds. Its authority over the underlying retailer data rights remains unverified.
- AZ Labs states that its API does not grant a separate licence to retailer content.
- No provider is cleared for integration. No emails have been sent and no API keys have been created.
- Continue using fictional data until the rights gate is met.

## Database preparation

See [DATABASE_SECURITY_DESIGN.md](DATABASE_SECURITY_DESIGN.md) and `supabase/migrations/202612070001_initial_shopping_lists.sql`.

- A first schema for user-owned shopping lists and items is prepared in version control.
- Lists reference Supabase Auth users; `owner_id` defaults to `auth.uid()` and RLS policies restrict list and item access to the owner.
- Budgets are integer cents in ZAR; quantities are constrained to 1–99.
- The migration is not applied. No Supabase project exists.
- Static SQL checks pass, but two-user RLS behavior, unauthenticated access, cross-user item moves and deletion behavior must be integration-tested before activation.
- Do not create a Supabase project or apply the migration without explicit approval.

## Infrastructure and release position

- GitHub repository is private.
- Vercel account is on Hobby and no Vercel project/deployment is configured.
- Do not deploy this commercial-intent project on Hobby; confirm an appropriate plan before any hosted commercial use. No upgrade is approved.
- The domain is owned by the user, but no DNS records have been changed.
- No Supabase project/database, authentication, PayPal integration or production deployment is configured.

## Remaining work and release gates

1. Cross-device list sync requires an approved Supabase project, authentication design, actual RLS integration tests with separate users, privacy notices, account deletion/export and POPIA review.
2. Real grocery data requires written confirmation of upstream data rights and commercial display permissions. Do not contact providers unless the user authorizes it; do not integrate before rights are verified.
3. Real retailer data requires robust matching, regional price-basis handling, freshness/stale-price handling, availability caveats, source attribution and legal review.
4. Payment sandbox, hosting and production deployment remain gated by explicit approval and plan eligibility.
5. Public launch requires explicit approval, data rights, privacy/security review, consumer disclosures and suitable hosting.

## Working agreement

When the user says “continue”, proceed with the next safe, low-cost implementation or research task without repeatedly asking broad preferences. Be accurate about what was actually changed and tested. Never claim a deployment, licence, integration or test succeeded unless verified.


## Local-first workflow and staging access update (8 December 2026)

- A local-first workflow is being introduced: short-lived feature/fix branch → localhost test → pull request into `staging` → green GitHub Actions → approved merge → Cloudflare staging deployment. `main` remains release-only.
- `npm run dev` uses Wrangler Pages on loopback (`127.0.0.1:4173`); Playwright browser tests are being moved to the same local Pages runtime.
- Cloudflare Access currently protects preview hash URLs with an email allowlist for the owner's account. The stable base hostname is not protected by that wildcard app.
- The Cloudflare Zero Trust Free plan is $0/seat/month for up to 50 users, but the account's activation flow required a payment method and consent to overage charges. No payment details were entered and no plan was activated.
- A Pages Function Basic Auth middleware protects only `trolleyrand-staging.pages.dev`, using encrypted Production secrets `STAGING_ADMIN_USER` and `STAGING_ADMIN_PASSWORD`. It fails closed if secrets are missing. The change was merged to `staging`; the owner verified successful login and rejection of incorrect credentials in Microsoft Edge InPrivate. Preview hash URLs remain a separate Cloudflare Access policy; preview branch deployments are disabled.
- Cloudflare Pages Functions count against the Workers Free allowance of 100,000 requests/day. The observed 309 requests/hour would be about 7,416/day if sustained. Monitor this and keep quota exhaustion set to fail closed.
- No DNS, custom domains, paid Cloudflare plan, production branch or `main` changes were made.


## Local verification update (8 December 2026)

The owner completed local setup on Windows using Node.js, Git, npm and Microsoft Edge. The local Wrangler Pages server started successfully on `http://127.0.0.1:4173`; the browser loaded the catalogue, stylesheet, engine and app scripts with HTTP 200 responses. Manual checks confirmed search, add/quantity controls, trolley count, split-basket estimate and overall trolley budget.

- Node unit tests: 26 passed, 0 failed.
- Playwright browser tests: 18 passed, 0 failed, after installing Playwright Chromium and creating an untracked local `.dev.vars` from `.dev.vars.example`.
- Total locally verified automated tests: 44 passed, 0 failed.
- These are local results reported from the owner's Windows machine; they are not a new GitHub Actions run. The test-only `.dev.vars` file is ignored by Git and must never contain real Cloudflare credentials.

The README and this status file supersede older statements above that the stable staging hostname was not yet protected or that the middleware was still being prepared. No production release, DNS change, paid service, database activation or live data integration was performed.
