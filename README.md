# Spendtrace

Spendtrace helps a team inspect cloud charges, track monthly budgets and compare service cost spikes with GitHub deployments. It uses React, Vite, Express and MongoDB.

## Run locally

Use Node.js 24 and a MongoDB database. Install both packages from the repository root.

```powershell
npm --prefix server ci
npm --prefix client ci
```

Create a root `.env` if one does not exist. The variable names are in [.env.example](.env.example). Keep secrets out of Git.

| Variable | Purpose |
| --- | --- |
| MONGODB_CONNECTION_STRING | MongoDB connection string for the app |
| JWT_SECRET | Random signing key of at least 32 bytes |
| CLIENT_URL | Browser origin, usually `http://localhost:5173` |
| PORT | API port, defaults to 5000 |
| VITE_API_URL | Public API base including `/api`, usually `http://localhost:5000/api` |

Run each command in its own terminal. Open the Vite URL and register. The API health check is `GET /api/health`.

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

## Walkthrough

1. Create a workspace. The creator is the first admin. Add teammates by their registered email in **Settings**.
2. For a temporary demo, select **Preview sample data** in the header of any workspace page during development. See [Preview mode](#preview-mode) for details.
3. For a persistent trial, create a separate workspace and exit preview. Download [the example CSV](client/public/focus-example.csv) from **Billing imports** and upload it. Removing the file reverses its charges.
4. Choose **USD** in the header to follow the dollar amounts in this walkthrough. The dashboard should show $726.00 over seven billed days. Select December 4, 2026 to see $205.37. Expand the Compute spike to compare $182.87 against the preceding average of $66.67.
5. In **Budgets**, create a December 2026 workspace budget of $850 with an 80% warning. The example crosses the warning. Changing the limit to $400 triggers the limit alert. Filter the dashboard by Storage to see $154.15 without affecting the budget total.
6. In **Deployments**, enter an owner/repository pair or GitHub HTTPS URL. Use **Sync deployments** after a release. A match appears only if the synced success time falls on the spike day or the previous UTC day. The example dates do not guarantee a match with your repository.

## Workspaces and profile

The Workspaces directory keeps the current team's navigation available. If you arrive without a selection, it uses the first workspace you belong to. The highlighted card shows which team the sidebar and preview will open. Each card also links directly to that team's dashboard, imports, budgets, deployments and settings.

Select your initials in the header to see your role, edit your display name, navigate to workspace settings or log out. Your name is shared across workspaces. Profile edits made during preview are temporary.

## Preview mode

From the Workspaces directory, **Preview sample data** opens the current team's sample dashboard. Returning to the directory exits preview. Preview uses the same workspace screens and role permissions as live mode. It starts with 14 days of charges, two budgets, sample members and simulated deployments. Select a day in the chart to see the breakdown for that day, then choose **Full period** to restore the complete breakdown.

Try uploading a CSV, changing a budget or editing sample members. Preview changes stay in this browser tab and are discarded when you exit preview, refresh or leave the workspace. GitHub linking and sync are simulated without a token or any external requests. Existing members and permissions are still checked through the app's workspace API.

The browser preview and server use the same CSV parser, validation rules, budget math and spike detection in `server/shared`. Both packages must be installed for local development. New workspace pages should use `useWorkspaceApi` for billing and deployment operations so they work with either data source. The production build excludes the preview controls and fixtures.

## Display currency

Open any workspace and select the currency code in the header. **Automatic** checks the device time zone first, then the browser region, with USD as the fallback. You can also pick a currency such as INR, CNY or GBP. Your choice applies across your workspaces. Changes made in preview last only for that preview.

Spendtrace uses the latest daily [Frankfurter reference rates](https://frankfurter.dev/) to estimate all amounts, including older charges. The server requests public currency codes only and caches rates for an hour. The page shows the rate and date. If a quote is missing or more than a week old, the app shows USD with a warning and retries automatically.

CSV imports and shared budgets use USD. Enter a budget in your display currency to see the equivalent USD limit before saving. Spendtrace rounds it to the nearest US cent. Exchange rate changes can affect the displayed value while the saved limit, budget alerts and spike calculations stay fixed in USD.

## Permissions

| Action | Admin | Finance | Engineer |
| --- | --- | --- | --- |
| View reports, budgets, imports, deployments and members | Yes | Yes | Yes |
| Upload or remove a CSV | Yes | Yes | No |
| Create, edit and delete budgets | Yes | Yes | No |
| Manage members and GitHub connections | Yes | No | No |

The API checks current membership for every workspace request. An outsider receives 404. A member without permission receives 403. The last admin cannot be removed or demoted.

## Billing rules

- The importer reads a subset of [FOCUS cost and usage columns](https://focus.finops.org/docs/specification/v1-3/features/participating-entity-identification/). Supply a UTF-8 comma-separated CSV under 5 MB and at most 25,000 rows. Quoted values and a UTF-8 BOM are supported.
- Required headers are `ChargePeriodStart`, `ServiceName`, `BilledCost` and `BillingCurrency`. Use ISO dates or timestamps with a time zone. If supplied, `ChargePeriodEnd` must be later than the start. The entire charge goes to its UTC start day.
- Optional dimensions include `ServiceProviderName` or `ProviderName`, `RegionName` or `RegionId`, and `BillingAccountId` or `BillingAccountName`. Other columns are ignored. Missing optional dimensions appear as Unspecified.
- Use decimal costs without currency symbols. Negative credits reduce spending. All rows must match the workspace billing currency, currently USD.
- Each valid file is stored atomically as normalized charges in MongoDB. A byte-identical file is rejected within the same workspace. Different files are additive, so avoid overlapping exports or remove the old file before importing a revised one.
- Filters apply to daily totals, dimension breakdowns and spikes. The average uses only reported days. Budgets use the entire UTC calendar month and either the whole workspace or an exact service name. In-app alerts recalculate when the dashboard or budget page loads. No email is sent.
- A spike requires a rise of at least 50% and at least $5 over the service’s mean on reported days in the preceding seven UTC days. At least three prior reported days are required. A zero baseline uses the $5 minimum. Negative baselines are skipped. Missing dates are excluded.

## GitHub

Spendtrace reads [GitHub deployments](https://docs.github.com/en/rest/deployments/deployments) and their [statuses](https://docs.github.com/en/rest/deployments/statuses). A repository needs deployment records for history to appear. Commits alone do not create entries. Public repositories can be read without a token. For private repositories, supply a fine-grained token limited to the repository with read access to deployments. It is used only for that request. Use HTTPS outside local development. All workspace members can view synced data.

Each manual sync reads the latest 20 deployments and up to 100 statuses per deployment. It retains up to 200 deployments across syncs. A failed sync leaves the previous snapshot intact. A successful status is required for a match, even when the latest state is inactive. Daily timing suggests a lead to investigate and cannot establish causation. Unlinking clears the local history and leaves GitHub unchanged.

## Verification

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run lint
npm --prefix client run build
```

The API and browser suites start disposable MongoDB instances. The first run may download the MongoDB binary. Browser tests start Vite and Express on loopback ports 5188 and 5088 and simulate GitHub and exchange rate responses. They use Edge on Windows and Playwright Chromium elsewhere. On other platforms install the browser with `npm --prefix client exec -- playwright install chromium`. Production and development data are separate from these tests.
