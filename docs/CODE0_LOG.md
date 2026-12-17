# AI development experience (Code0)

I built Spendtrace mostly with Codex. Code0's file-writing runs failed on my Windows setup (it wrote a few server files, then stopped on a repository-name mismatch), so I moved implementation to Codex and used Code0 for what it did reliably: reading the finished codebase, explaining it, and reviewing it for bugs. Every task below was read-only. No code was changed by Code0.

## 1. Cost spike detection review

**What I asked:** How spike detection works, what counts as a spike, what the baseline is, what happens with little history, and which edge cases give wrong results.

**What Code0 found:**
- Detection lives in `server/shared/spikes.mjs`, `detectSpikes()`. A day is a spike only if it is at least 50% **and** at least $5 above the service's average over the previous 7 UTC days (missing days ignored, billed zero days counted).
- It needs at least 3 earlier billed days, so the earliest possible spike is on day 4.
- **Bug found:** `parseFocus.mjs` puts a multi-day charge entirely on its start date. Code0 reproduced it: $10/day for three days, then one $30 charge covering Jan 4 to 6, gets flagged as a $20 spike on Jan 4 even though the daily cost never changed.
- Other edge cases: credits can make the baseline negative and skip detection; a jump from $0 to $5 counts as a spike; ignoring unreported days can inflate the baseline.

**What I verified:** The threshold test (`server/test/calculations.test.js:40`) confirmed the minimum of three prior billed days and both thresholds, 50% and $5 (`server/shared/spikes.mjs:36–42`). The TODO at `server/test/calculations.test.js:50` reproduced a false $20 spike on Jan 4 because Spendtrace counted all $30 against a $10 daily average.

**Outcome:** Explained the detector well enough for me to walk through it. The multi-day charge issue is listed under Known limitations.

## 2. Spike to GitHub deployment matching

**What I asked:** How a spike is matched to a deployment, the time window, whether only successful deployments count, what happens with two in one window, and any bugs.

**What Code0 found:**
- `nearbyDeployments()` in `spikes.mjs` matches deployments that succeeded from 00:00 UTC the day before the spike up to (not including) 00:00 UTC the day after. Start inclusive, end exclusive.
- Only deployments with a recorded success count (`succeededAt`); ones that later became inactive still count.
- Two deployments in the window are both returned; there's no ranking.
- **Issues found:** no service or environment filter (a staging deploy can match a production database spike); `.find()` keeps only one success timestamp, so a redeploy can hide an earlier match; a deploy late in the day can match a cost rise earlier that day (daily billing granularity); sync limits (20 deployments per sync, 200 kept) can miss older deploys.

**What I verified:** For a Jan 4 spike, `server/test/calculations.test.js:64` returned both deployments with `succeededAt` from Jan 3 00:00 UTC inclusive to Jan 5 00:00 UTC exclusive. It excluded two outside the window and one missing `succeededAt` (`server/shared/spikes.mjs:5–14`).

**Outcome:** The timing suggests which deployments to investigate. The README lists service and environment filters under Future work.

## 3. Role-based authorization review

**What I asked:** List every route that changes data, which roles can use each, and whether any route lacks a role or workspace membership check.

**What Code0 found:**
- 15 data-changing routes, 11 of them on existing workspaces. All 11 go through `requireAuth()` and `requireRole()`, which checks membership (404 for outsiders) and role (403 for the wrong role).
- Members and GitHub routes: admin only. Billing imports and budgets: admin and finance. Engineers are read-only.
- Budget and import updates/deletes filter by both record ID and workspace ID, so one workspace can't touch another's records.
- It ran an isolated middleware check: 55/55 cases passed across admin, finance, engineer, non-member and unauthenticated callers. (The full MongoDB integration suite couldn't start in its environment.)
- Notes: billing and GitHub routers rely on the parent router for auth; tests don't cover every role against every route.

**What I verified:** The membership and upload tests (`server/test/access.test.js:100`, `server/test/billing.test.js:81`) confirmed 404 for outsiders and 403 for members with the wrong role (`server/src/middleware/requireRole.js:12–18`). A separate run with local MongoDB and simulated GitHub responses passed all 55 cases across 11 write routes and five caller types.

**Outcome:** I found no missing role checks. The regular suite still covers only a subset of the 55 cases.

## 4. FOCUS CSV upload validation

**What I asked:** How the upload is validated, and what happens with a missing column, a negative cost, a bad date and an exact duplicate file. Suggest one missing test.

**What Code0 found:**
- Three stages: `uploadCsv.js` (extension, size, file count), `parseFocus.mjs` (encoding, headers, dates, costs, rows), `imports.js` (SHA-256 duplicate check, unique index per workspace).
- Missing required column: 400. Negative cost: accepted as a credit. Bad or timezone-less date: 400 with the row number. Same file again: 409. One bad row rejects the whole upload.
- Limitation: the duplicate check is on raw bytes, so a re-ordered or reformatted copy of the same data is accepted.
- Suggested test: 25,000 rows accepted, 25,001 rejected (413). Code0 checked both sides against the real parser.

**What I verified:** My upload test (`server/test/billing.test.js:71`) accepted 25,000 data rows (201) and rejected 25,001 (413). In a separate check, the API rejected identical bytes (409) but accepted the same rows after I changed only the line endings (201).

**Outcome:** The server test suite now covers both sides of the 25,000-row limit.

## 5. Login flow walkthrough

**What I asked:** The full login flow from the React form to a protected API request: hashing, JWT creation and storage, session restore on refresh, token expiry.

**What Code0 found:**
- Passwords are hashed with bcrypt (cost 12) at registration; login uses `bcrypt.compare`, and wrong email or password both give the same 401.
- The server signs an HS256 JWT (`sub` = user id, 7 days). The client keeps it in `localStorage`; an Axios interceptor adds the Bearer header.
- On refresh, `AuthProvider` calls `GET /api/auth/me` to restore the user; 401 clears the session, other errors show a retry screen.
- On expiry, the 401 interceptor clears the token and fires `session-expired`, and protected routes redirect to login.
- Limitation: no refresh token, so users log in again after 7 days.

**What I verified:** I checked a stored bcrypt hash (cost 12) and verified a signed HS256 login token with a seven-day lifetime (`server/src/services/auth.js:22–27`, `server/src/middleware/requireAuth.js:16`). In Playwright, an expired token triggered a 401 from `/api/auth/me`. The client cleared the token, fired `session-expired` once and redirected to `/login` (`client/src/api/client.js:22–24`, `client/src/context/AuthContext.jsx:61`, `client/src/components/ProtectedRoute.jsx:6–7`).

**Outcome:** Gave me a clear end-to-end picture of auth for the interview.

## What I learned about using Code0

- It was most useful as a reviewer: every task found something real, from the multi-day billing bug to missing environment filtering in deploy matching.
- It reproduced issues instead of only guessing, which made the findings easier to trust.
- Its write mode didn't work on my Windows machine, so I'd use it for review and understanding, and another agent for implementation.
