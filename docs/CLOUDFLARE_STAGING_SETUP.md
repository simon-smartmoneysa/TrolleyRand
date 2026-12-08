# Cloudflare Pages staging deployment

This guide configures a **staging-only** host for TrolleyRand. It does not authorise a public production launch, custom domain, DNS change, paid plan, or use of real retailer data.

## Important account/terms gate

Before creating the hosted project, review Cloudflare's current terms and plan eligibility for a commercial-intent project. Do not assume that a zero-cost tier is permitted for commercial use merely because Pages is technically available. Stop if the applicable terms require a paid plan or are unclear; obtain the user's approval before accepting paid terms or incurring charges.

## Intended configuration

- Cloudflare Pages project name: `trolleyrand-staging`
- Git provider: GitHub
- Repository: `simon-smartmoneysa/TrolleyRand` (private)
- Production branch for this separate staging project: `staging`
- Preview branches: `None` (disabled)
- Framework preset: `None` / static HTML
- Build command: leave blank (no build step)
- Build output directory: `.` (repository root)
- Root directory: `/` (repository root)
- Environment variables: none
- Custom domains: none
- Do not connect `trolleyrand.co.za` or change DNS

Cloudflare labels the selected branch's environment "production" internally. Because this is a separate project named `trolleyrand-staging` with only the Git `staging` branch selected, its purpose remains staging. Never connect the production `main` branch to this project.

## Setup sequence

1. Confirm the Cloudflare account and review the current applicable terms/plan eligibility.
2. In Cloudflare, open **Workers & Pages** and create a Pages application using **Import an existing Git repository**.
3. Authorise the Cloudflare Workers & Pages GitHub App for this private repository only, if GitHub offers repository-scoped access.
4. Select `simon-smartmoneysa/TrolleyRand`.
5. Set the project name and build configuration exactly as listed above.
6. Set the production branch to `staging`.
7. Under **Settings → Builds → Branch control**, disable preview branch deployments (set Preview branch to **None**). Verify the production branch remains `staging`.
8. Do not add a custom domain. Wait for the first deployment and record the generated `pages.dev` hostname and deployed commit SHA.

Cloudflare Git integration deploys pushes automatically and can create preview deployments for other branches; branch controls are therefore important. See [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/) and [branch deployment controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/).

## Restrict staging access

A `pages.dev` hostname is not private merely because the GitHub repository is private. Cloudflare's Pages preview Access policy protects hash-based preview hostnames only; it does not automatically protect the stable `trolleyrand-staging.pages.dev` hostname. Cloudflare's documented workaround requires separate protection for the base hostname and previews ([known issue](https://developers.cloudflare.com/pages/platform/known-issues/)).

The existing preview Access policy is an email allowlist for the owner's account. The Cloudflare dashboard would not save a base-hostname Access application without activating Zero Trust billing setup. The Zero Trust Free plan is advertised at $0 per seat/month for up to 50 users, but this account's activation flow required a payment method, billing address, and consent to charge for usage beyond free limits. No payment details were entered and no plan was activated.

To avoid enabling billing, the staging branch now includes a temporary Pages Function Basic Auth middleware for the exact stable hostname `trolleyrand-staging.pages.dev`:

1. Before deploying this middleware, set encrypted **Production** secrets in Pages > Settings > Variables and Secrets: `STAGING_ADMIN_USER` and `STAGING_ADMIN_PASSWORD`.
2. Never put these credentials in Git, `.dev.vars` committed files, frontend JavaScript, or build output.
3. If either secret is missing, the middleware fails closed with HTTP 503. With valid secrets, the browser prompts for the administrator username and password.
4. Hash-based preview deployments are not handled by this middleware; they remain behind the existing Cloudflare Access email allowlist.
5. Test the stable hostname without credentials (must return HTTP 401), with incorrect credentials (401), and with the administrator credentials (200).
6. Set Pages Functions quota exhaustion behavior to **Fail closed**, so the static site is not served if the Functions request quota is exhausted.

The middleware runs before static assets on the base hostname. Pages Functions requests count toward the Workers Free quota (100,000 requests/day); static assets would otherwise be free/unlimited. The traffic screenshot showed 309 requests in one hour, roughly 7,416/day if sustained, but monitor usage and keep the fail-closed setting. See [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) and [middleware](https://developers.cloudflare.com/pages/functions/middleware/).

Do not share the URL publicly. `X-Robots-Tag: noindex, nofollow` is an indexing hint, not access control.

## Verification after deployment

- Confirm the deployed commit SHA is the intended `staging` commit.
- Confirm the page loads over HTTPS and static assets load correctly.
- Confirm the demo-data disclaimer is visible.
- Test search, categories, list editing, quantities, budget, single-store/split-basket comparison, CSV export and sharing.
- Check response headers include `X-Robots-Tag`, `X-Content-Type-Options`, `Referrer-Policy` and the configured CSP from the root `_headers` file.
- Confirm `main` has not been deployed and no custom domain/DNS records were added.
- Record the Pages project, hostname, commit SHA, access test and date in the project status.

## Rollback

Use the Pages deployment history to roll back to the last known-good staging deployment. Do not change Git `main` or the production domain as part of a staging rollback.
