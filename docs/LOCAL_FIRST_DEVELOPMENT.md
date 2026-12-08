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
- Protect the exact base hostname `trolleyrand-staging.pages.dev`.
- Protect preview deployment hostnames `*.trolleyrand-staging.pages.dev` separately.
- Allow only the owner's administrator email: `simon.smartmoneysa@gmail.com`.
- Use Cloudflare Access one-time PIN to that allowlisted mailbox; never store an Access password or OTP in source code.
- Keep Access session duration short (recommended 8 hours or less for a development environment).
- Test the base hostname and a preview URL in a fresh signed-out/incognito browser. Both must show the Access login gate; the approved admin must be able to sign in.
- Never assume `X-Robots-Tag: noindex` or a private GitHub repository protects a public Pages URL.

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
- [ ] Base `pages.dev` hostname requires Access.
- [ ] Preview deployment hostname requires Access.
- [ ] Unauthenticated incognito checks are blocked on both.
- [ ] Administrator email can authenticate successfully.
- [ ] No custom domain, DNS, paid feature or production setting was changed.
