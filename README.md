# Tourstack End-to-End Automation

This repository contains an independent, black-box Playwright test suite for the Tourstack platform at <https://tourstack.ckrowd.com/en>. It tests the site through its browser interface; it does not contain or change Tourstack application code.

## Goal

The goal is to automate the complete set of important manual user journeys from beginning to end. The suite will grow incrementally from the current promoter login check into multi-role workflows that cover onboarding, ecosystem relationships, project interest, event setup, and ticketing.

Automation should follow the same visible browser flows a user follows, assert meaningful outcomes along the way, and pause only when a human administrator must perform an approval that is not available to the test account.

## Current status

The current ecosystem test in `tests/ecosystem.spec.ts`:

1. Opens the Tourstack English landing page.
2. Follows **Get started** to registration.
3. Follows **Sign in** to the login page.
4. Checks that the email and password fields are visible.
5. Reads the promoter email and password from environment variables and fills the form.
6. Submits the login form and expects the promoter dashboard URL.

This is an early authentication journey, not yet the complete end-to-end ecosystem workflow. The example tests in `tests/example.spec.ts` are also discovered when running the full Playwright suite.

## Planned end-to-end journeys

Implementation will proceed in small, verifiable flows. Exact screens, required fields, and success criteria should be confirmed against the live test environment as each flow is added.

1. **Authentication and onboarding:** Sign in as promoter, service provider, workforce, and artist-management test users; complete role-specific onboarding when needed.
2. **Ecosystem setup:** As the promoter, add or link the provider, workforce, and artist-management users using their appropriate platform identifiers.
3. **Project expression of interest:** Find a suitable tour project and submit an expression of interest (EOI).
4. **Administrator approval:** Pause at the approval boundary for a human administrator to review and approve the EOI, then resume and verify the resulting status.
5. **Tour stop and ticketing:** Create a tour stop and configure its ticketing page and inventory; assert that each action reached its expected state.

### Actor and browser strategy

Use one Chromium browser owned by one Playwright worker. For multi-user scenarios, create isolated browser contexts in that browser so each actor has separate cookies and session state. Keep the workflow sequential and use named `test.step()` blocks inside a clear master journey, rather than launching a separate browser for each actor or running the actor flows in parallel.

The local run should be headed so a person can watch the flow. Use `page.pause()` only at a deliberate human-intervention point or when interactively debugging; resume execution in Playwright Inspector to continue the test. Do not leave an inspection pause in a flow intended to run unattended.

## Requirements

- Node.js (an active LTS release is recommended)
- npm
- Playwright's Chromium browser
- Test accounts for the roles being automated

Install dependencies and the Chromium browser from the repository root:

```powershell
npm ci
npx playwright install chromium
```

## Configure test credentials

Playwright loads `.env` through `dotenv/config` in `playwright.config.ts`. The test reads credentials from `process.env`; it does not embed account credentials in the test source.

Create a local `.env` from the checked-in template:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and replace the example values with credentials for authorized Tourstack test accounts. The template lists these variable names:

| Role | Email variable | Password variable |
|---|---|---|
| Promoter | `TOURSTACK_PROMOTER_EMAIL` | `TOURSTACK_PROMOTER_PASSWORD` |
| Service provider | `TOURSTACK_PROVIDER_EMAIL` | `TOURSTACK_PROVIDER_PASSWORD` |
| Workforce | `TOURSTACK_WORKFORCE_EMAIL` | `TOURSTACK_WORKFORCE_PASSWORD` |
| Artist management | `TOURSTACK_ARTIST_EMAIL` | `TOURSTACK_ARTIST_PASSWORD` |

`.env` is ignored by Git. Never commit it, paste real credentials into source code, or include them in screenshots, test logs, or issue reports. Use dedicated test accounts and a test environment whenever available; an automated journey can create or change account and event data.

## Run tests

Run only the ecosystem journey:

```powershell
npm run test:ecosystem
```

List the ecosystem test without running it:

```powershell
npm run test:ecosystem:list
```

Run every discovered test (including the examples):

```powershell
npx playwright test
```

Open the most recent HTML report:

```powershell
npm run report:ecosystem
```

The test runner reports test cases, not browser windows. One test runs in one Chromium project; Playwright may still create multiple operating-system child processes for that browser.

## Playwright configuration

The root `playwright.config.ts` currently:

- Discovers tests under `tests/`.
- Uses one active project, named `chromium`.
- Sets `workers: 1` and `fullyParallel: false`, so test cases are not run concurrently.
- Runs headed locally; `headless` becomes true when the `CI` environment variable is set.
- Uses the HTML reporter and retains video on failure.
- Loads `.env` at startup through `dotenv/config`.

The three-minute timeout in the current ecosystem test (`test.setTimeout(180000)`) is the maximum total duration for that test, in milliseconds. It does not make the test wait for three minutes. Individual Playwright actions and assertions have their own timeouts and can fail earlier.

## Writing and extending tests

- Use TypeScript and Playwright's test runner.
- Keep actions explicit and in the order a user performs them.
- Prefer accessible, user-facing locators such as `getByRole()` and `getByLabel()`.
- Use Playwright's auto-waiting locators and assertions; avoid fixed sleeps such as `page.waitForTimeout()`.
- Assert important state changes (URL, visible page heading, status, or confirmation) before continuing.
- Use exact, role-aware locators when a label might also match a password visibility control or another element.
- Keep credentials in environment variables and fail clearly if a required variable is missing.
- Make human-admin pauses explicit and place them at the actual approval boundary.

## Troubleshooting

- **It says multiple tests were found:** `npx playwright test` runs tests from all files under `tests/`. Use `npm run test:ecosystem` to run only the ecosystem test.
- **The browser closes after a pass:** Playwright closes the page when the test ends. Add a temporary `await page.pause()` for interactive inspection, then remove it or resume the Inspector.
- **The test remains on a previous page:** Check the first failing assertion and the URL in the failure report. A URL assertion timeout is not necessarily the overall test timeout.
- **A locator reports a strict-mode violation:** It matched multiple elements. Narrow it to the intended role and accessible name, such as `getByRole('textbox', { name: 'Password', exact: true })`.
- **Login does not complete:** Verify that the correct test account variables are set, that the account can sign in manually, and that the expected post-login URL matches the application's actual redirect. Do not print or share the password while debugging.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` installs dependencies and browsers, then runs `npx playwright test` on pushes and pull requests to the configured branches. CI sets `CI`, so tests run headless. Before adding authenticated live-site tests to CI, configure the required credentials as protected GitHub Actions secrets and pass them to the test step as environment variables. Do not put credentials in the workflow file.
