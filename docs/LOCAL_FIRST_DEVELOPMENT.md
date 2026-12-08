# Local-first development and private staging

## Purpose
Use localhost as the first review gate. Cloudflare staging is a temporary, private integration environment, not a public preview site. Production remains a separate, explicitly approved release.

## Environment sequence
1. **Local development:** run the static app on `127.0.0.1` only. No network exposure, public URL, DNS, or cloud deployment.
2. **GitHub review:** push a feature/fix branch and open a pull request into `staging`. GitHub Actions runs unit and browser tests. Review the diff and test output before merge.
3. **Private staging:** merge only after local verification and green CI. Cloudflare Pages automatically deploys the `staging` branch. Access must be restricted to the administrator allowlist.
4. **Production:** `main` is release-only. Never merge or deploy there without explicit user approval.

## Local setup
Requirements: Node.js 20+; Wrangler is installed with `npm install --no-save wrangler @playwright/test`.
```bash
npm run dev
```
Open `http://127.0.0.1:4173`. Wrangler binds to loopback. Do not change it to `0.0.0.0` for normal development. The temporary admin middleware only activates for the exact staging hostname; localhost remains convenient for private UI development. Stop with Ctrl+C.

Unit tests:
```bash
npm test
```
Browser tests (first-time setup):
```powershell
Copy-Item .dev.vars.example .dev.vars
npx playwright install chromium
npm run test:browser
```

The example file contains throwaway test credentials only. Never use them on Cloudflare or reuse them as the real staging password. Keep your real production secrets only in Cloudflare's encrypted Pages settings.

The browser suite runs against Wrangler Pages locally and includes a Basic Auth check for the staging hostname. CI creates a separate throwaway `.dev.vars` file with test-only credentials. For local auth testing, create your own untracked `.dev.vars` file; never reuse the production password.

## Branch and pull-request rules
- Create a short-lived branch from the latest `staging`, e.g. `fix/123-budget-copy` or `feature/product-alerts`.
- Do not routinely commit directly to `staging`.
- Complete local manual checks for the changed feature.
- Run `npm test` and `npm run test:browser`.
- Open a pull request targeting `staging`.
- The PR description must record local checks performed and any known limitations.
- Merge only when required GitHub Actions checks pass and the change is reviewed.
- The staging branch is the only branch connected to Cloudflare Pages as its deployment branch. Do not enable public preview deployments.

## Staging access policy
- **Stable base hostname:** `trolleyrand-staging.pages.dev` is protected by the Pages Function Basic Auth middleware in PR #6. Before deployment, configure encrypted Production secrets `STAGING_ADMIN_USER` and `STAGING_ADMIN_PASSWORD` in Cloudflare Pages. Missing secrets fail closed with HTTP 503; missing or incorrect credentials receive HTTP 401. Never put real credentials in Git, `.dev.vars`, browser code or chat.
- **Preview hostnames:** hash-based preview deployments remain protected separately by the existing Cloudflare Access email allowlist for the owner's account. Preview branch deployments are currently disabled, so no new preview URLs should be created.
- After deployment, test the base hostname in a fresh signed-out/incognito browser: no credentials and incorrect credentials must be rejected; the administrator credentials must allow access. If preview deployments are ever re-enabled, verify their Access gate separately.
- Keep `X-Robots-Tag: noindex` as a supplementary indexing hint only; it is not access control. A private GitHub repository does not make a public Pages URL private.

## Development data and secrets
- Continue using fictional demonstration products, stores and prices only.
- Do not put secrets, retailer credentials, personal data or production data in the static frontend.
- Do not create a database, live user accounts or payment integration as part of this workflow without separate approval.
- Keep `main`, DNS, custom domains and production services unchanged.

## Staging verification checklist
- [ ] Local app starts on loopback and is usable.
- [ ] Unit tests pass.
- [ ] Playwright browser tests pass.
- [ ] PR targets `staging` and CI is green.
- [ ] Cloudflare deployment commit matches the merged staging commit.
- [ ] Encrypted Cloudflare Production secrets `STAGING_ADMIN_USER` and `STAGING_ADMIN_PASSWORD` are configured.
- [ ] Base `pages.dev` hostname rejects missing and incorrect Basic Auth credentials.
- [ ] Base `pages.dev` hostname serves the app only with the administrator credentials.
- [ ] Existing preview Access policy remains enabled (verify if preview deployments are re-enabled).
- [ ] No custom domain, DNS, paid feature or production setting was changed.
