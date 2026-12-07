# TrolleyRand — Database and account security design

Status: Prepared only. No Supabase project has been created and no migration has been applied.

## Scope

The next architecture step after the browser prototype is cross-device list sync. The first database scope is intentionally small:
- User-owned shopping lists with a name, optional ZAR budget and timestamps.
- List items with a stable product key, quantity and timestamps.
- No product prices, retailer listings, product images or external data are stored in this migration.
- Product keys refer to the app catalogue; the current catalogue remains fictional demo data.

## Migration

`supabase/migrations/202612070001_initial_shopping_lists.sql` creates:
- `shopping_lists`, owned by `auth.users`.
- `shopping_list_items`, owned through their parent list.
- Indexes for owner/list lookups.
- Updated-at triggers.
- Row-level security policies restricting all CRUD to the authenticated owner.
- Anonymous table access revoked; authenticated CRUD granted subject to RLS.

Validation constraints include list names of 1–40 characters, ZAR currency, optional budget between R0 and R1,000,000 stored as integer cents, product keys limited to a safe identifier format, and quantities from 1 to 99. A unique constraint prevents duplicate product keys within one list.

## Security assumptions and required tests before activation

1. The client must never be trusted to provide `owner_id`; the insert policy must require `owner_id = auth.uid()`.
2. Item access must be tested against the parent list, including attempts to read, insert, update or delete another user's items.
3. Test two separate authenticated users and an unauthenticated request against every table and operation.
4. Test that moving an item to another user's list is denied.
5. Test cascading deletion of a list and its items.
6. Test the 40-character name, integer-cent budget and quantity constraints.
7. Keep API keys and service-role credentials server-side only; never expose a Supabase service-role key in browser code.
8. Enable email verification and account recovery only after the authentication flow and privacy notices have been reviewed.
9. Establish retention, account deletion, export and POPIA handling before collecting personal data.
10. Do not add real retailer/product/price tables until a provider passes the separate data-rights gate in `DATA_PROVIDER_REVIEW.md`.

## Activation gate

This migration is a version-controlled design artifact only. Applying it requires a Supabase project, account/auth decisions, privacy and security review, and the user's explicit approval. No project creation, deployment, DNS change, paid upgrade or external data integration is authorized by adding this file.
