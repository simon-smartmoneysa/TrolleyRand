# TrolleyRand

Private development project for [trolleyrand.co.za](https://trolleyrand.co.za).

## Current prototype

The staging branch contains a browser-based grocery shopping demo with:
- A structured, fictional catalogue of 30 grocery products (`catalog.js`).
- Three fictional demo stores with separate price observations in integer cents, including source type, licence status and timestamp metadata.
- Product search and category filters.
- Multiple named shopping lists with create, switch, rename and delete controls, stored in this browser.
- A local shopping list with quantity controls.
- A shopping budget and basket comparison.
- Same-product pack-size comparisons for fictional milk and bread variants, using normalized unit prices.
- Single-store totals and a lowest-price split-basket estimate.

**All products, retailers and prices are fictional. They are not retailer offers or current market prices.** Lists are stored in the current browser only; there are no accounts or cloud sync.

## Run locally

Requires Node.js 20+ for the test suite. To preview the static app, run a local web server from the repository root, for example:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

Run the basket calculation tests:

```bash
npm test
```

## Database preparation

A first Supabase schema and row-level-security migration is prepared under `supabase/migrations/`. It is not applied; no Supabase project or accounts have been created. See [the database security design](docs/DATABASE_SECURITY_DESIGN.md).

## Data-provider rights review

See [the data-provider review](docs/DATA_PROVIDER_REVIEW.md). No provider is cleared for integration; the app continues to use synthetic data only.

## Cloudflare staging preparation

Cloudflare Pages staging instructions are in [CLOUDFLARE_STAGING_SETUP.md](docs/CLOUDFLARE_STAGING_SETUP.md). The root [`_headers`](/_headers) file provides the security headers for a Pages deployment. No Cloudflare account connection, project, deployment, Access policy or DNS change has been made yet.

## Release and data safeguards

- Application development occurs on `staging`; `main` is reserved for explicitly approved releases.
- No production release is approved.
- No live payments, user accounts, retailer integrations or unlicensed data.
- Do not scrape retailer websites or apps without permission.
- Public release requires explicit approval, data rights review, privacy and security testing, and confirmation that the hosting plan permits the intended use.
