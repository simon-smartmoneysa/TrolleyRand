# TrolleyRand — Product and MVP Specification

Status: Planning baseline  
Domain: https://trolleyrand.co.za  
Repository: https://github.com/simon-smartmoneysa/TrolleyRand  
Development branch: staging  
Production status: Not approved

## Product goal

Help South African households plan grocery shopping, compare trustworthy prices across retailers, and understand the cost of a basket. The product must not imply that demonstration prices are live retailer prices.

## MVP scope

1. Search and browse a clearly labelled product catalogue.
2. Create, edit, and delete shopping lists.
3. Set quantities and a shopping budget.
4. Compare the same basket across retailers only when equivalent products and current, licensed prices are available.
5. Show price source, retailer, pack size, timestamp, and any availability caveat.
6. Show missing items separately; do not silently treat missing prices as zero.
7. Explain whether a result is a single-store basket or a multi-store split basket, and exclude travel costs unless they can be calculated reliably.

## Data and legal release gates

- Do not scrape retailer websites or apps without written permission or a licence that expressly permits the intended commercial use.
- Do not use retailer logos, product photos, product descriptions, or trademarks beyond the rights granted.
- Confirm that the provider has authority to sublicense each retailer's price and product data for a consumer-facing commercial comparison service.
- Record permitted fields, refresh frequency, caching limits, attribution, territory, commercial rights, and termination terms for every data source.
- Until rights are confirmed, use synthetic demonstration data labelled as fictional, or data with a verified licence suitable for this use.
- Obtain South African legal review of POPIA, consumer disclosures, advertising, electronic commerce, and relevant intellectual-property obligations before public launch.

## Data-provider assessment\n\nSee [DATA_PROVIDER_REVIEW.md](DATA_PROVIDER_REVIEW.md). No provider has yet passed the project's upstream data-rights gate. Continue using fictional data until a written licence or verifiable rights basis authorizes commercial display, storage and comparison.\n\n## Suggested technical architecture (not yet implemented)

- Frontend: Next.js, TypeScript, responsive web app.
- Database and authentication: Supabase Postgres and Auth, subject to plan and privacy review.
- Access control: row-level security for user-owned lists and budgets.
- Payments: PayPal sandbox during development; production payments only after merchant eligibility, currency support, fees, tax and refund handling are verified.
- Hosting: Vercel preview deployments for development where permitted by the account plan. Confirm current Hobby plan terms before any commercial use; upgrade only when required and approved.

## Data model concepts

- users / profiles
- retailers
- products
- product_identifiers
- retailer_listings
- price_observations
- shopping_lists
- shopping_list_items
- household_memberships (later phase)
- consent_records (where required)

Price observations should retain source, captured_at, currency, pack size, and licence/source reference. Never overwrite historical observations without an audit trail.

## MVP acceptance criteria

- A user can create, rename, switch and delete multiple lists locally; cross-device sync requires accounts and a database phase.
- Basket totals are calculated in integer cents to avoid floating-point currency errors.
- Comparison only includes valid, comparable product/pack-size matches.
- Missing or stale prices are visibly identified.
- Every displayed real price can be traced to an authorised source and its timestamp.
- User data is isolated by database access policies and tested with separate accounts.
- Automated tests cover totals, quantities, product matching, missing prices, and budget calculations.
- No production deployment or live payment processing occurs without explicit approval.

## Immediate build sequence

1. Inspect the actual repository and establish the application scaffold.
2. Implement and test the local shopping-list and basket-calculation MVP using clearly fictional seed data.
3. Add database migrations and row-level security; test with separate users before enabling accounts.
4. Build the shopping application first using fictional demonstration prices. This lets us develop something users can actually test without waiting for retailer data agreements.
5. Continue data-provider permission research without sending emails.
6. Build a provider adapter only after the applicable licence and permitted fields are verified.
7. Add payment sandbox only after the core product and subscription terms are defined.
8. Verify Vercel plan eligibility and deployment configuration before creating a hosted staging environment.
