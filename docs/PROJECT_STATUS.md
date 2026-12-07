# TrolleyRand — Project Status and Handover

Last checked: 7 December 2026
Domain: https://trolleyrand.co.za
Repository: https://github.com/simon-smartmoneysa/TrolleyRand
Branch: `staging`
Current staging commit: updated by the unit-price comparison milestone
Production: Not approved; do not merge to `main` or deploy without explicit approval.

## Product and commercial direction

TrolleyRand is a South African grocery-list and price-comparison product. The intended experience helps households build a basket, track a budget and compare prices across retailers once trustworthy, authorised data is available. A freemium/subscription model may be explored later; no monetisation is implemented.

## Non-negotiable constraints

- Keep costs at R0 where practical. The user will consider upgrading plans when the project earns money.
- Do not send emails to retailers or providers.
- Do not scrape retailer websites/apps or use unlicensed product, price, image, description, logo or trademark data.
- Verify a data provider's authority to sublicense commercial consumer-comparison use, including fields, territory, refresh cadence, caching, attribution, fees and termination.
- Until rights are confirmed, use only clearly labelled synthetic demonstration data.
- No live payments, paid subscriptions, user accounts, cloud database, production deployment or DNS changes have been approved.
- Keep all development on `staging`; `main` is release-only.

## Implemented prototype

The current app is a static browser prototype, not yet the proposed Next.js/Supabase architecture.

- 12 fictional grocery products across five categories, stored in a separate structured catalogue.
- Three fictional demo stores with synthetic price observations stored in integer cents, each tagged with source type, licence status and timestamp field.
- Catalogue validation rejects unknown stores, duplicate store observations, non-demo source types, missing store coverage, invalid currency amounts, and invalid unit-basis metadata.
- Each fictional product has an explicit comparable unit basis (kg, L, each or roll); product cards show the lowest demo price per base unit.
- Product search and category filters.
- Shopping trolley with quantity controls and browser-local persistence.
- Shopping budget and basket comparisons (single-store and split-basket estimate).
- CSV export with a fictional-data warning.
- Share-list action: Web Share API when available, clipboard fallback otherwise; shared text includes a fictional-data disclaimer.
- Responsive layout and empty states.
- Browser localStorage only; no accounts or cloud sync.

All stores, products and prices in this prototype are fictional and must never be described as live retailer offers.

## Quality status

GitHub Actions workflow: [Prototype checks](https://github.com/simon-smartmoneysa/TrolleyRand/actions/runs/47878633116)

- Latest verified staging commit at this check: `b11bd9db0c31a86d50a06cd846e20982e5e44e30`.
- Workflow run for that exact commit completed successfully.
- The workflow run `47879449862` completed successfully, including Node unit tests and Playwright browser tests, after the structured catalogue changes. The unit-price feature is being added in the next commit and still requires its own CI run.
- The automated CSV check confirms the download event and filename; it does not yet validate every exported CSV cell or newline format.

## Infrastructure and release position

- GitHub repository is private.
- Vercel account is on Hobby and no Vercel project/deployment is configured.
- Do not deploy this commercial-intent project on Hobby; confirm an appropriate plan before any hosted commercial use. No upgrade is approved.
- Domain is owned by the user, but no DNS records have been changed.
- No Supabase project/database or PayPal integration is configured.

## Product specification and next work

See [PRODUCT_SPEC.md](PRODUCT_SPEC.md) for MVP scope, data/legal gates, architecture direction and original build sequence.

Recommended next steps:
1. Improve the current demo's trustworthiness and test quality: validate CSV contents/format and share cancellation/error states; ensure all totals and labels are unambiguous.
2. Extend the structured catalogue with validated unit-price metadata so future pack-size comparisons can use a common basis without assuming products are identical.
3. Research legitimate data-provider options and licence conditions without sending emails; do not integrate until commercial rights are verified.
4. Only after the user approves, plan accounts/database, hosting, and payment sandbox. Keep release and spending decisions gated by explicit approval.

## Working agreement

When the user says “continue”, proceed with the next safe, low-cost implementation/research task without repeatedly asking for broad preferences. Be accurate about what was actually changed and tested. Never claim a deployment, licence, integration, or test succeeded unless verified.
