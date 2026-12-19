# Tourstack Campus Ticketing Test

This repository contains an independent Playwright test suite for the Tourstack event ticketing flow at:

<https://tourstack.ckrowd.com/en/events/ayo-maff-campus-takeover#story>

The suite checks the public registration and ticket-purchase journey for three campus locations:

- Obafemi Awolowo University (OAU)
- University of Ibadan (UI)
- Federal University of Agriculture, Abeokuta (FUNAAB)

It uses the browser interface only and does not change Tourstack application code.

## What the test checks

The test in `tests/campus takeover test.spec.ts` runs the registration flow separately for each city:

1. Opens the Ayo Maff Campus Takeover event page.
2. Selects the campus city.
3. Adds one General Admission ticket.
4. Continues to the student registration form.
5. Selects the applicable campus institution.
6. Completes the registration fields with test data.
7. Reviews the order.
8. Accepts the terms and verifies that the WhatsApp verification step is available.

Each city is checked within the same test. If a city fails, the test records that failure and continues to the remaining cities. The test fails at the end if any city check failed.

## Requirements

- Node.js 20 or later
- npm
- Playwright Chromium

## Install

Run these commands from the repository root:

```bash
npm ci
npx playwright install chromium
```

## Run the campus ticketing test

Run the three-city test with the Chromium project:

```bash
npx playwright test "tests/campus takeover test.spec.ts" --project=chromium
```

List the test without running it:

```bash
npx playwright test "tests/campus takeover test.spec.ts" --project=chromium --list
```

Open the latest HTML report:

```bash
npx playwright show-report
```

Test results, screenshots, traces, and other failure artifacts are written under `test-results/` and `playwright-report/`.

## Test configuration

The root `playwright.config.ts` is configured for low-resource, sequential execution:

- `workers: 1`
- `fullyParallel: false`
- Chromium Desktop project
- HTML reporter
- Headed browser for local runs
- Headless browser in CI

The test uses a 5-minute overall timeout and a 15-second default timeout for Playwright actions.

## GitHub Actions

The event-monitor workflow runs hourly and can also be started manually. It:

1. Checks out the repository.
2. Installs Node.js and npm dependencies.
3. Installs Chromium and its system dependencies.
4. Runs the three-city ticketing health check.
5. Uploads the Playwright report and test artifacts.
6. Sends the run result to Slack when `SLACK_WEBHOOK_URL` is configured.

The test is intended to validate the live site, so CI runs it headlessly. No credentials are currently required by the campus ticketing test.

## Troubleshooting

- **A city check fails:** Review the city name in the Playwright error report to identify which city failed.
- **A locator does not match:** The live Tourstack page may have changed labels or structure. Inspect the HTML report and update the locator in `tests/campus takeover test.spec.ts`.
- **The browser closes after the test:** This is normal Playwright behavior. Use `--headed` or a temporary `await page.pause()` for interactive debugging.
- **The test uses the wrong event page:** Confirm that `eventUrl` in `tests/campus takeover test.spec.ts` still points to the intended Campus Takeover event.
