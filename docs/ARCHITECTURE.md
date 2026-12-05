# TrolleyRand architecture — draft
Domain: trolleyrand.co.za. Private staging only. No paid services authorised.
## Accounts
Use Supabase Auth after approval. Email/password or magic link to be selected after reviewing delivery and consent requirements. No email sending is authorised at present. Never expose service-role keys. Use row-level security and test cross-account access, deletion and export.
## Shopping
Lists belong to one account; multiple lists and budgets are supported by the draft schema. Household sharing is deferred until membership and invitation permissions are designed. Local demo storage remains separate from cloud accounts.
## Price ingestion
Use only approved licensed sources. Require stable product identity, pack size, unit, retailer and branch/region, currency, price in integer cents, observation time, expiry, availability and provenance. Unknown prices are not zero. Never claim a cheapest complete basket when offers are missing. Keep source rights evidence and expiry; no ingestion before approval.
## Payments
PayPal sandbox only after account setup. Entitlements must be server-controlled; verify webhook signatures, idempotency, currency and cancellation. No live checkout.
## Release
Run unit, browser and RLS tests before staging. Confirm commercial hosting and access protection before Vercel deployment. No DNS or production changes without approval.
