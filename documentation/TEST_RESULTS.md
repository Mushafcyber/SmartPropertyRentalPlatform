# Test Results

**Project:** Smart Property Rental and Community Platform  
**Author:** Muhammad Abdullah  
**Executed:** 9–10 December 2026  
**Artifacts:** `documentation/test-artifacts/api-test-results.json`, `screenshots/console-report.json`, `screenshots/live-validation-report.json`

---

## 1. Summary

| Suite | Scope | Result | Evidence |
| --- | --- | --- | --- |
| Jest unit tests | Recommendation scoring function, 7 cases | **7/7 passed** | Console output quoted below |
| API smoke suite | 71 HTTP checks across 12 areas | **71/71 passed (100%)** | `documentation/test-artifacts/api-test-results.json` |
| Backend build | `nest build` (TypeScript, production) | **Passed** | Console output quoted below |
| Frontend build | `vite build` (production bundle) | **Passed** | Console output quoted below |
| Browser capture | 13 authenticated/public screens | **13/13 captured, 0 console errors** | `screenshots/01-*.png` … `screenshots/13-*.png` |
| Live validation capture | Register and login forms | **2/2 captured, 0 console errors** | `screenshots/14-*.png`, `screenshots/15-*.png` |
| Fresh install and seed | `npm ci`, fresh database, seed, smoke pass | **Passed** | Reproduced in the final handoff folder |
| Docker Compose | Containerised PostgreSQL | **NOT EXECUTED** | Docker is not installed on the build machine |
| GitHub Actions | `ci.yml` workflow | **NOT EXECUTED** | No authenticated GitHub remote was available |

## 2. Environment

| Item | Value |
| --- | --- |
| Operating system | Windows 11, PowerShell 7 |
| Node.js | v24.22.0 |
| PostgreSQL | 18 (temporary cluster on port 55432, user `postgres`, database `smart_rental_apitest`) |
| API under test | `http://localhost:3100/api` (disposable instance, separate from the demo instance on port 3000) |
| API start | 2026-12-09T15:57:07.197Z |
| Browser | Microsoft Edge via `puppeteer-core` against `http://localhost:5173` |
| JWT secret | Test-only value supplied through the environment, never committed |

The suite ran against a **fresh disposable database** so that seeded IDs could be assumed and destructive checks (deletes, role changes) could not affect the demo database. The demo instance on port 3000 was left running against `smart_rental_final`.

## 3. Commands and observed output

### 3.1 Unit tests

```text
> cd backend
> npm test

PASS src/recommendations/recommendation.scoring.spec.ts
  scoreProperty
    √ gives 100 for a perfect match (3 ms)
    √ matches city and type case-insensitively where applicable
    √ penalises a rent above the maximum budget
    √ gives partial bedroom credit for a one-bedroom difference
    √ scores unmatched city, type and bedrooms at zero
    √ treats empty amenity preferences as neutral
    √ never returns a score below 0 or above 100

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
```

### 3.2 Builds

```text
> cd backend && npm run build
nest build                      -> exit code 0, dist/ produced

> cd frontend && npm run build
vite v5.x building for production...
dist/assets/index-*.js          -> bundle produced, exit code 0
```

### 3.3 API smoke suite

```text
> node documentation/scripts/api-smoke-test.js

71 checks, 71 passed, 0 failed, 100% pass rate
Total request time 2900 ms; slowest check ADMIN-01 (383 ms)
```

The script asserts both the status code and, where relevant, the response body (for example that a rejected enquiry returns `409`, that a spoofed upload returns `400`, and that the recommendations payload is ordered by descending score).

### 3.4 Verification of the handoff folder

The deliverable folder was installed from its own lockfiles, built, seeded into a second fresh database (`smart_rental_handoff`) and tested once more:

| Step | Command | Observed |
| --- | --- | --- |
| Backend install | `npm ci` | exit 0, lockfile respected |
| Backend build | `npm run build` | exit 0, `dist/` produced |
| Unit tests | `npm test -- --runInBand` | exit 0, 7/7 passed |
| Frontend install | `npm ci` | exit 0 |
| Frontend build | `npm run build` | exit 0 |
| Seed, first run | `npm run seed` against `smart_rental_handoff` | “Seed complete.” |
| Seed, second run | `npm run seed` again | “Database already contains users. Seed skipped to avoid duplicates.” |
| API start | compiled `dist/main.js` on port 3300 | `/api/health` returned 200 |
| API suite | same 71-check script with `API_BASE` override | 71/71 passed, 0 failed |

The handoff run is recorded separately in `documentation/test-artifacts/handoff-api-results.json`, so the main results file keeps the original port-3100 evidence untouched.

## 4. API results by area

Every row below is copied from the recorded artifact: the expected status, the actual status and the elapsed time are the values the script observed.

### Health — 1/1 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| SYS-01 | Public health endpoint | `GET /health` | 200 | 200 | 170 | Pass |

### Auth — 12/12 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| AUTH-01 | Password shorter than 6 characters | `POST /auth/register` | 400 | 400 | 79 | Pass |
| AUTH-02 | Malformed email | `POST /auth/register` | 400 | 400 | 20 | Pass |
| AUTH-03 | Placeholder name "Anonymous" | `POST /auth/register` | 400 | 400 | 16 | Pass |
| AUTH-04 | Existing email | `POST /auth/register` | 409 | 409 | 299 | Pass |
| AUTH-05 | Valid tenant registration | `POST /auth/register` | 201 | 201 | 311 | Pass |
| AUTH-06 | Wrong password | `POST /auth/login` | 401 | 401 | 168 | Pass |
| AUTH-07 | Unknown email | `POST /auth/login` | 401 | 401 | 6 | Pass |
| AUTH-08 | Valid tenant login; JWT carries sub, email and role | `POST /auth/login` | 200 | 200 | 199 | Pass |
| AUTH-09 | No bearer token | `GET /auth/me` | 401 | 401 | 4 | Pass |
| AUTH-10 | Malformed bearer token | `GET /auth/me` | 401 | 401 | 8 | Pass |
| AUTH-11 | Correctly signed but expired JWT | `GET /auth/me` | 401 | 401 | 5 | Pass |
| AUTH-12 | Valid token | `GET /auth/me` | 200 | 200 | 12 | Pass |

### Users — 5/5 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| USER-01 | Authenticated profile | `GET /users/profile` | 200 | 200 | 10 | Pass |
| USER-02 | Placeholder name rejected on profile update | `PATCH /users/profile` | 400 | 400 | 7 | Pass |
| USER-03 | Valid profile rename | `PATCH /users/profile` | 200 | 200 | 28 | Pass |
| USER-04 | Admin user list | `GET /users` | 200 | 200 | 18 | Pass |
| USER-05 | Tenant blocked from admin user list | `GET /users` | 403 | 403 | 6 | Pass |

### Properties — 11/11 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| PROP-01 | Public list with pagination envelope | `GET /properties` | 200 | 200 | 73 | Pass |
| PROP-02 | City/type/bedroom filter | `GET /properties?city=...` | 200 | 200 | 22 | Pass |
| PROP-03 | Keyword search | `GET /properties?q=Gulberg` | 200 | 200 | 20 | Pass |
| PROP-04 | Property detail with owner/images/amenities | `GET /properties/5` | 200 | 200 | 22 | Pass |
| PROP-05 | Unknown property | `GET /properties/999999` | 404 | 404 | 7 | Pass |
| PROP-06 | Owner listings | `GET /properties/mine` | 200 | 200 | 28 | Pass |
| PROP-07 | Tenant cannot create a listing | `POST /properties` | 403 | 403 | 6 | Pass |
| PROP-08 | Owner creates a listing | `POST /properties` | 201 | 201 | 40 | Pass |
| PROP-09 | Owner updates own listing | `PATCH /properties/9` | 200 | 200 | 37 | Pass |
| PROP-10 | Tenant cannot delete a listing | `DELETE /properties/9` | 403 | 403 | 19 | Pass |
| PROP-11 | Owner deletes own listing | `DELETE /properties/9` | 200 | 200 | 35 | Pass |

### Uploads — 4/4 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| UPLOAD-01 | Valid 1x1 PNG upload | `POST /properties/5/images` | 201 | 201 | 59 | Pass |
| UPLOAD-02 | File extension/MIME spoofing rejected by magic-byte check | `POST /properties/5/images` | 400 | 400 | 22 | Pass |
| UPLOAD-03 | File over the 2 MB limit rejected | `POST /properties/5/images` | 400 or 413 | 413 | 37 | Pass |
| UPLOAD-04 | Tenant cannot upload to an owner listing | `POST /properties/5/images` | 403 | 403 | 5 | Pass |

### Favourites — 5/5 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| FAV-01 | Tenant saves a property | `POST /favourites/5` | 201 | 201 | 17 | Pass |
| FAV-02 | Saving again is idempotent | `POST /favourites/5` | 201 | 201 | 11 | Pass |
| FAV-03 | Favourite list includes property 5 | `GET /favourites` | 200 | 200 | 26 | Pass |
| FAV-04 | Tenant removes a favourite | `DELETE /favourites/5` | 200 | 200 | 14 | Pass |
| FAV-05 | Removing a missing favourite | `DELETE /favourites/5` | 404 | 404 | 12 | Pass |

### Enquiries — 8/8 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| ENQ-01 | Tenant submits an enquiry; owner derived from property | `POST /enquiries` | 201 | 201 | 65 | Pass |
| ENQ-02 | Second pending enquiry blocked | `POST /enquiries` | 409 | 409 | 26 | Pass |
| ENQ-03 | Tenant enquiry list | `GET /enquiries/mine` | 200 | 200 | 31 | Pass |
| ENQ-04 | Owner receives enquiry for own property | `GET /enquiries/received` | 200 | 200 | 36 | Pass |
| ENQ-05 | Different owner cannot change the enquiry | `PATCH /enquiries/3/status` | 403 | 403 | 19 | Pass |
| ENQ-06 | Invalid status value | `PATCH /enquiries/3/status` | 400 | 400 | 10 | Pass |
| ENQ-07 | Property owner accepts the enquiry | `PATCH /enquiries/3/status` | 200 | 200 | 48 | Pass |
| ENQ-08 | Tenant cannot change enquiry status | `PATCH /enquiries/3/status` | 403 | 403 | 6 | Pass |

### Preferences — 3/3 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| PREF-01 | Seeded tenant preferences | `GET /preferences` | 200 | 200 | 23 | Pass |
| PREF-02 | Valid preference update | `PUT /preferences` | 200 | 200 | 31 | Pass |
| PREF-03 | minBudget greater than maxBudget | `PUT /preferences` | 400 | 400 | 8 | Pass |

### Recommendations — 2/2 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| REC-01 | Ranked recommendations | `GET /recommendations` | 200 | 200 | 22 | Pass |
| REC-02 | Owner cannot request tenant recommendations | `GET /recommendations` | 403 | 403 | 5 | Pass |

### Community — 6/6 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| COMM-01 | Public community posts | `GET /posts` | 200 | 200 | 26 | Pass |
| COMM-02 | Authenticated user creates a post | `POST /posts` | 201 | 201 | 16 | Pass |
| COMM-03 | Post detail with comments | `GET /posts/4` | 200 | 200 | 6 | Pass |
| COMM-04 | Authenticated user comments | `POST /posts/4/comments` | 201 | 201 | 26 | Pass |
| COMM-05 | Non-author cannot delete a post | `DELETE /posts/4` | 403 | 403 | 8 | Pass |
| COMM-06 | Author deletes own post | `DELETE /posts/4` | 200 | 200 | 8 | Pass |

### Notifications — 3/3 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| NOTIF-01 | Notification list | `GET /notifications` | 200 | 200 | 9 | Pass |
| NOTIF-02 | Mark all notifications read | `PATCH /notifications/read-all` | 200 | 200 | 5 | Pass |
| NOTIF-03 | Unknown notification | `PATCH /notifications/999999/read` | 404 | 404 | 4 | Pass |

### Reports — 4/4 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| REPORT-01 | Authenticated user files a report | `POST /reports` | 201 | 201 | 17 | Pass |
| REPORT-02 | Admin moderation queue | `GET /reports` | 200 | 200 | 12 | Pass |
| REPORT-03 | Admin resolves report | `PATCH /reports/2` | 200 | 200 | 24 | Pass |
| REPORT-04 | Tenant blocked from moderation queue | `GET /reports` | 403 | 403 | 4 | Pass |

### Admin — 4/4 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| ADMIN-01 | Dashboard statistics | `GET /admin/stats` | 200 | 200 | 383 | Pass |
| ADMIN-02 | Tenant blocked from admin stats | `GET /admin/stats` | 403 | 403 | 12 | Pass |
| ADMIN-03 | Audit log list | `GET /admin/audit-logs` | 200 | 200 | 16 | Pass |
| ADMIN-04 | Admin PDF report | `GET /admin/report/pdf` | 200 | 200 | 109 | Pass |

### System — 3/3 passed

| ID | Check | Request | Expected | Actual | ms | Result |
| --- | --- | --- | --- | --- | ---: | --- |
| SYS-02 | Unknown API route | `GET /does-not-exist` | 404 | 404 | 2 | Pass |
| SYS-03 | CORS preflight from the configured frontend origin | `OPTIONS /properties` | 200 or 204 | 204 | 2 | Pass |
| SYS-04 | Missing JSON body is rejected | `POST /auth/login` | 400 | 400 | 3 | Pass |

## 5. Browser and screenshot verification

`documentation/scripts/` contains the Puppeteer runner used to log in as each role, visit the page, wait for network idle and write a full-page screenshot. The runner records console errors, uncaught page errors, failed requests and the final URL.

| # | Page | URL | Console | Page errors | Failed requests |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | login | `/login` | 0 | 0 | 0 |
| 2 | properties | `/properties` | 0 | 0 | 0 |
| 3 | property details | `/properties/5` | 0 | 0 | 0 |
| 4 | register | `/register` | 0 | 0 | 0 |
| 5 | tenant recommendations | `/recommendations` | 0 | 0 | 0 |
| 6 | tenant enquiries | `/enquiries` | 0 | 0 | 0 |
| 7 | owner dashboard | `/owner` | 0 | 0 | 0 |
| 8 | owner enquiries | `/owner/enquiries` | 0 | 0 | 0 |
| 9 | admin dashboard | `/admin` | 0 | 0 | 0 |
| 10 | community | `/community` | 0 | 0 | 0 |
| 11 | notifications | `/notifications` | 0 | 0 | 0 |
| 12 | favourites | `/favourites` | 0 | 0 | 0 |
| 13 | mobile properties | `/properties` | 0 | 0 | 0 |

Total console errors across all thirteen pages: **0**. Total uncaught exceptions: **0**. Total failed requests: **0**.

### 5.1 Live validation evidence

The validation runner typed invalid values and read the rendered messages back from the DOM. The strings below are the actual messages shown in the browser.

| Field | Observed message |
| --- | --- |
| Register Anonymous | Enter your real name. Placeholder names like "Anonymous" are not allowed. |
| Register Email | Enter a valid email address. |
| Register Password | Password must be at least 6 characters long. |
| Register Confirm | Passwords do not match. |
| Login Email | Enter a valid email address. |
| Login Password | Password must be at least 6 characters long. |

After a valid value replaced the invalid one, the error text disappeared (`registerNameCleared = ""`, `registerConfirmCleared = ""`, `loginEmailCleared = ""`). Both runs recorded zero console messages.

## 6. Manual test plan status

`documentation/MANUAL_TESTING_PLAN.md` defines 96 cases with preconditions, steps, expected results and the evidence that covers each one. This table summarises how many cases are backed by which evidence type.

| Evidence type | Cases | Meaning |
| --- | ---: | --- |
| Automated API check | 60 | The same request and assertion is executed by the smoke suite |
| Browser capture only | 8 | The screenshot or DOM capture records the UI behaviour |
| Jest unit test | 2 | The scoring behaviour is asserted deterministically |
| Executed manually | 11 | Fresh install, builds, seed and seed re-run, git identity, archive inspection, name probes |
| Defined for the reviewer | 11 | Steps and expected results are written; the row is not recorded as executed |
| Not executed | 4 | Docker Compose, GitHub Actions, missing-env and database-down recovery |

Cases marked “not executed” or “defined” are labelled in the plan itself. They are never reported as passing.

## 7. Defects found during the audit and their fixes

| # | Defect | Severity | Fix | Re-test |
| ---: | --- | --- | --- | --- |
| 1 | CORS origin hard-coded to the Vite default | Medium | `CORS_ORIGIN` environment variable, comma-separated list | Preflight check in suite |
| 2 | Production could start with a missing or default `JWT_SECRET` | High | Startup guard rejects missing/default secret outside development | Startup probe |
| 3 | Upload trusted the file extension and MIME header | High | Magic-byte check for JPEG/PNG/WebP, failure cleanup | UPLOAD-01–04 |
| 4 | Second pending enquiry for the same property was accepted | Medium | Service `409` plus partial unique index `uq_pending_enquiry` | ENQ duplicate check |
| 5 | Seed was not transactional and could leave partial data | Medium | Single transaction, early exit when users exist | Seed re-run on fresh database |
| 6 | Placeholder names such as “Anonymous” passed validation | Medium | Shared real-name rule on API, mirrored client rule | AUTH-05, screenshot 14 |
| 7 | Validation only ran on submit | Low | Validate on blur, then on every change once touched | Live validation capture |
| 8 | TypeORM exited immediately when PostgreSQL was still starting | Low | Bounded connection retries with delay | Backend start before database |
| 9 | Node engine range blocked Node 24 | Low | `engines.node >= 20` | `npm ci` on Node 24.22.0 |

## 8. Tests not executed

| Scenario | Reason | What exists instead |
| --- | --- | --- |
| `docker compose up` | Docker Desktop is not installed on the machine; no container runtime was available | `docker-compose.yml` with a health-checked PostgreSQL service and a named volume |
| GitHub Actions workflow | No authenticated GitHub remote; the repository is handed over locally | `.github/workflows/ci.yml` written and path-checked against the project layout |
| GitHub push and repository creation | Credentials are not held by the build environment | Local Git history with the required author identity, plus exact push instructions in the handoff |
| Multi-instance upload behaviour | A single API instance was available | The single-instance path is tested; the limitation is documented |

## 9. Honest assessment

The automated evidence is strong for the API: 71 checks, all passing, against a fresh database, with the raw JSON retained. The browser evidence is real but narrower: it proves that thirteen screens render and behave without console errors, not that every interaction on them is correct. The manual plan exists to cover that gap for a human examiner, and its unexecuted rows are labelled rather than hidden.

No result in this document is estimated or simulated. Where a test could not be run, the row says so.

---

*Prepared by Muhammad Abdullah, 10 December 2026.*
