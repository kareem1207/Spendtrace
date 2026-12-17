# Spendtrace

## Project description

Spendtrace helps teams answer three questions about a cloud bill. What changed, how close are we to our monthly limit, and which deployments happened around the change?

Import a FOCUS billing CSV or try the development preview. Select a day on the spending chart to see where the money went, then expand a service spike to compare it with successful GitHub deployments.

## Features and functionality

| Area | What you can do |
| --- | --- |
| Accounts | Register, sign in, restore a session, edit your display name and sign out from the profile menu. |
| Workspaces | Create a team, switch between teams and open a workspace tool directly from the directory. Admins can add registered users by email, change roles and remove members. |
| CSV import | Upload UTF-8 FOCUS billing data, including credits. Review file history and totals, download an [example CSV](client/public/focus-example.csv) or remove an import and its charges. Invalid files and exact duplicates are rejected. |
| Dashboard | See total spend, daily average, peak day and spike count. Select a bar to inspect a single day's costs or choose **Full period** to restore the full breakdown. |
| Filters and breakdowns | Filter by date, service, provider, region and billing account. Group the breakdown by any of the four billing dimensions. |
| Budgets | Set monthly limits for a workspace or a specific service. Edit the warning percentage, check how much remains or delete a budget. |
| Alerts | See warnings and reached limits on the dashboard and budget page. Alerts use the full UTC calendar month even when the dashboard is filtered. |
| Spike detection | Compare each service's daily cost with its recent average. Expand a spike to see the increase, baseline and number of days used. |
| GitHub deploy tracing | Link a repository, sync deployment history and check which deployments succeeded on the spike day or the previous UTC day. |
| Currencies | Choose from 31 display currencies or use automatic selection by device time zone and browser region. Changes apply to your account across workspaces. |
| Sample preview | Explore 14 days of charges, two budgets, sample members and simulated deployments. Try edits, uploads and filters without changing the live workspace. Available in development. |

### Role permissions

Roles apply separately in each workspace. The creator becomes its first admin.

| Action | Admin | Finance | Engineer |
| --- | :---: | :---: | :---: |
| View dashboard, breakdowns, spikes and alerts | Yes | Yes | Yes |
| View imports, budgets, deployments and members | Yes | Yes | Yes |
| Change personal display name and currency | Yes | Yes | Yes |
| Import or remove billing files | Yes | Yes | No |
| Create, edit or delete budgets | Yes | Yes | No |
| Add members, assign roles or remove members | Yes | No | No |
| Link, sync or unlink a GitHub repository | Yes | No | No |

The API checks membership on every workspace request. It returns 404 for a missing workspace or an outsider and 403 for a member without permission. A workspace must keep at least one admin.

## Technologies used

| Layer | Tools |
| --- | --- |
| Client | React, Vite, React Router, Axios, Lucide icons and plain CSS |
| API | Node.js, Express, Zod, Multer, bcryptjs and JSON Web Tokens |
| Storage and billing | MongoDB, Mongoose, csv-parse and decimal.js |
| Integrations | GitHub Deployments API and [Frankfurter](https://frankfurter.dev/) exchange rates |
| Verification | Node.js test runner, Supertest, mongodb-memory-server-core, Playwright and Oxlint |

## Application architecture

```text
React client (client/src)
  ├─ Auth, workspace and currency contexts
  ├─ Axios requests → Express API (server/src) → MongoDB
  │                     └─ GitHub deployments and exchange rates
  └─ Development preview → temporary data in the browser

Shared billing logic (server/shared) → used by both API and preview
```

- **Identity and access.** The server hashes passwords with bcryptjs and issues seven-day tokens. The client stores the token in local storage, restores the user through `GET /api/auth/me` and sends the token as a Bearer credential. A 401 clears the session.
- **Request handling.** Express routes apply validation and access checks. Controllers call services that handle workspace membership, imports, reporting and external requests. Mongoose models store users and workspace data.
- **Reports.** The API parses and validates each file before saving its charges. The report builder calculates daily totals, dimension breakdowns, monthly budget status and service spikes. The preview reuses the same parser, schemas and calculations with temporary data.
- **Preview isolation.** Sign-in and workspace membership still use the API. Sample billing changes, member edits, profile preferences and simulated GitHub activity stay in the tab. Exiting preview, refreshing, switching teams or returning to the directory discards those changes.

## Setup and installation

Use Node.js 24, npm and a MongoDB database. Run these commands from the repository root.

```powershell
npm --prefix server ci
npm --prefix client ci
```

Install both packages because the client imports shared billing code from the server directory.

Create a root `.env` using the names in [.env.example](.env.example). Keep it out of version control. Only the public API URL needs the `VITE_` prefix.

| Variable | What to supply |
| --- | --- |
| `MONGODB_CONNECTION_STRING` | Connection string for your MongoDB database |
| `JWT_SECRET` | Random signing key of at least 32 bytes |
| `CLIENT_URL` | Client origin, usually `http://localhost:5173` |
| `PORT` | Optional API port, defaults to `5000` |
| `VITE_API_URL` | Public API base including `/api`, usually `http://localhost:5000/api` |

## How to run the application

Start the API in one terminal. It connects to MongoDB before listening.

```powershell
npm --prefix server run dev
```

Start the client in a second terminal.

```powershell
npm --prefix client run dev
```

Open [Spendtrace](http://localhost:5173) and register. The [API health endpoint](http://localhost:5000/api/health) should return `{"status":"ok"}` on the default port. If you change either port, update the corresponding origin or API URL.

### Try the demo

1. Create a workspace and choose **Preview sample data** in the header. Open **Dashboard** if you started from Settings.
2. Select a day in **Daily spend**, change the breakdown to **Provider**, then choose **Full period**.
3. Expand the Compute spike to see the matching simulated deployment. Open **Budgets** to inspect the workspace and service alerts.
4. Choose **Exit preview** to return to live data. The Workspaces directory highlights the team used for navigation and preview.

### Try a real import with the example file

1. Use an empty workspace outside preview and select **USD**. Download the [example CSV](client/public/focus-example.csv) and upload it under **Billing imports**.
2. The dashboard should show $726.00 over seven billed days. December 4, 2026 accounts for $205.37. Filtering by Storage gives $154.15.
3. Create a December 2026 workspace budget of $850 with an 80% warning. The warning should appear. Lower the limit to $400 to see the reached-limit alert.
4. Remove the file from import history to reverse its charges. Delete the example budget separately.

### CSV format

Use a comma-separated UTF-8 file under 5 MB with up to 25,000 data rows. Quoted fields and a UTF-8 byte order mark are supported.

| Columns | Rules |
| --- | --- |
| `ChargePeriodStart` | Required ISO date or timestamp with a time zone. The entire charge is assigned to its UTC start day. |
| `ServiceName` | Required service label |
| `BilledCost` | Required numeric cost without a currency symbol. Negative credits reduce spending. |
| `BillingCurrency` | Required, currently USD |
| `ChargePeriodEnd` | Optional. If present, it must be later than the start. |
| `ServiceProviderName` or `ProviderName` | Optional provider dimension |
| `RegionName` or `RegionId` | Optional region dimension |
| `BillingAccountId` or `BillingAccountName` | Optional account dimension |

### Trace a deployment

An admin can enter an owner/repository pair or GitHub HTTPS URL in **Deployments**. For a private repository, supply a token with permission to read deployments for that repository. Spendtrace uses it for the request and discards it. All workspace members can see the synced history. Use **Sync deployments** after a release. Unlinking clears the saved history.

### Running tests

Run from the repository root. The browser suite uses Microsoft Edge on Windows and Playwright Chromium on other platforms. If Chromium is missing, install it with `npm --prefix client exec -- playwright install chromium`.

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run lint
npm --prefix client run build
```

The API and browser suites start disposable local MongoDB instances. The first run may download a MongoDB binary. Playwright starts the client on loopback port 5188 and the API on 5088 with simulated GitHub and currency responses. Keep both ports free. The production client build goes to `client/dist`.

## Screenshots and demonstration

### Demo video

Video:

https://github.com/user-attachments/assets/570e6ba6-6290-4680-adbc-b3bc57f49f56

### Screenshots

These views use a disposable local database and fictional team data. Select an image to view it at full size.

| Login | Dashboard |
| --- | --- |
| [![Sign in with a demo account](docs/screenshots/login.png)](docs/screenshots/login.png) | [![Fourteen days of spending with two budget alerts](docs/screenshots/dashboard.png)](docs/screenshots/dashboard.png) |
| **Cost breakdown** | **Spike and matched deployment** |
| [![Selected day's costs grouped by provider](docs/screenshots/cost-breakdown.png)](docs/screenshots/cost-breakdown.png) | [![Compute spike and a simulated production deployment](docs/screenshots/spike-deployment.png)](docs/screenshots/spike-deployment.png) |
| **Budgets** | **Workspace members** |
| [![Monthly limits for the workspace and Compute](docs/screenshots/budgets.png)](docs/screenshots/budgets.png) | [![Demo accounts with admin, finance and engineer roles](docs/screenshots/members.png)](docs/screenshots/members.png) |

## AI development experience (Code0)

I used Code0 for five read-only tasks covering spike detection, deployment matching, role checks, CSV validation and the login flow. Code0’s write mode failed on my Windows setup, so I used Codex for most of the implementation. I checked each finding against the code and tests. The [Code0 log](docs/CODE0_LOG.md) records the questions, findings and verification results.

## Code0 tasks

### Spike detection

- **How Code0 helped** — Explained the seven-day average and reproduced a false spike from a multi-day charge.
- **What I verified** — I confirmed the minimum of three prior billed days and both thresholds, 50% and $5.
- **Outcome** — The false $20 spike on Jan 4 is documented in a TODO test and under Known limitations.

### Deployment matching

- **How Code0 helped** — Traced how spikes match successful deployments on the same or previous UTC day.
- **What I verified** — My test returned both matches and excluded records outside the window or without `succeededAt`.
- **Outcome** — The timing suggests which deployments to investigate.

### Role checks

- **How Code0 helped** — Reviewed membership and role checks on all 11 workspace write routes.
- **What I verified** — All 55 cases passed, including 404 for outsiders and 403 for members with the wrong role.
- **Outcome** — I found no missing role checks. The regular suite covers only a subset of the 55 cases.

### CSV validation

- **How Code0 helped** — Traced CSV validation and suggested testing the 25,000-row limit.
- **What I verified** — The API accepted 25,000 data rows (201) and rejected 25,001 (413).
- **Outcome** — The server test suite now covers both sides of the 25,000-row limit.

### Login flow

- **How Code0 helped** — Traced password hashing, token creation, session restoration and expiry.
- **What I verified** — I confirmed bcrypt cost 12, a seven-day HS256 token and the redirect to login after a 401.
- **Outcome** — I can explain the login flow from the React form to a protected API request.

Read the [full Code0 log](docs/CODE0_LOG.md).

## Known limitations

- **Imports.** The importer supports the FOCUS subset listed above. The duplicate check compares raw file bytes, so changing line endings can let the same charges through twice. Overlapping exports can also double-count costs.
- **Multi-day charges.** Spendtrace counts the full cost on the UTC start date, which can create a false spike.
- **Currency.** Imports and saved budget limits use USD. A budget entered in another currency is converted to USD and rounded to cents. Displayed values use the latest available daily rate, including for older charges. If the rate is unavailable or too old, the app shows USD with a warning.
- **Alerts and spikes.** Alerts appear in the app when reports load. There are no email notifications. A spike needs at least three billed days in the previous seven UTC days and an increase of both 50% and $5 or more over the average. Missing days are excluded and negative baselines are skipped.
- **Deployment history.** Sync is manual. It checks the latest 20 deployments and up to 100 statuses per deployment, keeping up to 200 deployments. GitHub deployment records are required. Spike matching does not filter deployments by service or environment. Timing alone cannot establish the cause of a spike.
- **Sessions.** Spendtrace has no refresh token, so users must log in again after seven days.
- **Preview.** The production build excludes the sample data controls and fixtures.

## Future work

- Forecast month-end spending from the daily average and warn teams early if the forecast exceeds their budget.
- Filter by service and environment when matching deployments to cost spikes.
- Split multi-day charges across the days they cover.
