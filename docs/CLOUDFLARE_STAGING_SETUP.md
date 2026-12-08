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

A `pages.dev` hostname is not private merely because the GitHub repository is private. Before sharing the URL:

1. Configure a Cloudflare Access self-hosted application covering the exact staging hostname.
2. Add an allow policy for the owner's chosen identity/email and deny other visitors.
3. Test in a signed-in browser and a private/incognito browser. The signed-in owner should be allowed; an unauthenticated visitor should be blocked.
4. Verify the Access policy protects the primary `trolleyrand-staging.pages.dev` hostname, not only per-commit preview hostnames.

Do not share the URL publicly until access restriction is confirmed. The `X-Robots-Tag: noindex, nofollow` header is an indexing hint, not an access-control mechanism.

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
