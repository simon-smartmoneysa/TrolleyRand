# Local-first development workflow

## Purpose

Localhost is the current development and testing environment. The app should remain usable locally without cloud accounts, a hosted database or retailer integrations. Hosted staging and production deployment are not current tasks.

## Environment sequence

1. **Local development:** run the app on `127.0.0.1` only. No network exposure, public URL, DNS or cloud deployment.
2. **GitHub review:** push a short-lived feature/fix branch and open a pull request into `staging`. GitHub Actions runs unit tests, browser tests and the dependency audit.
3. **Staging branch:** use `staging` as the reviewed integration branch. A green CI run does not authorize a hosted deployment.
4. **Production:** `main` is release-only. Never merge or deploy there without explicit user approval.

Historical hosting configuration and setup notes in the repository are reference material only. Do not configure or change hosting providers, deployment settings or DNS unless the user explicitly asks.

## Local setup

Requirements: Node.js 22.12+ and Python 3 for the optional static server. Install the pinned development dependencies once:

```powershell
npm install
```

Start the local application:

```powershell
npm run dev
```

Open `http://127.0.0.1:4173`. The server binds to loopback. Do not change it to `0.0.0.0` for normal development. Stop it with Ctrl+C.

Unit tests:

```powershell
npm test
```

Browser tests (first-time setup):

```powershell
Copy-Item .dev.vars.example .dev.vars
npx playwright install chromium
npm run test:browser
```

The example file contains throwaway test credentials only. Never reuse them as production credentials. Keep real secrets out of Git, browser code and chat.

The browser suite runs against the local Pages runtime. CI creates a separate throwaway `.dev.vars` file with test-only credentials. For local auth testing, create your own untracked `.dev.vars` file; never reuse a production password.

## Branch and pull-request rules

- Create a short-lived branch from the latest `staging`, e.g. `fix/123-budget-copy` or `feature/product-alerts`.
- Do not routinely commit directly to `staging`.
- Complete local manual checks for the changed feature.
- Run `npm test` and `npm run test:browser`.
- Open a pull request targeting `staging`.
- The PR description must record local checks performed and any known limitations.
- Merge only when required GitHub Actions checks pass and the change is reviewed.
- Do not merge to `main`, deploy, change DNS or spend money without explicit approval.

## Development data and secrets

- Continue using fictional demonstration products, stores and prices only.
- Do not put secrets, retailer credentials, personal data or production data in the static frontend.
- Do not create a database, live user accounts or payment integration without separate approval.
- Keep `main`, DNS and production services unchanged.

## Local verification checklist

- [ ] Local app starts on loopback and is usable.
- [ ] Unit tests pass.
- [ ] Playwright browser tests pass.
- [ ] Dependency audit reports no known vulnerabilities.
- [ ] PR targets `staging` and CI is green.
- [ ] No unlicensed retailer data, real retailer branding or live prices have been introduced.
- [ ] No database, account system, payment integration, hosting change or production release was activated without approval.
