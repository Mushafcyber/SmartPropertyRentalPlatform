# Manual Testing Plan

**Project:** Smart Property Rental and Community Platform
**Author:** Muhammad Abdullah
**Total cases:** 96
**Companion document:** `documentation/TEST_RESULTS.md` (what was actually executed)

This plan lists the checks a reviewer can run by hand against a fresh installation. Each
case has a unique ID, a precondition, the steps to perform, the expected result and the
evidence that covers it. The **Evidence** column uses these prefixes:

- **API-xx** — the same request and assertion is executed by
  `documentation/scripts/api-smoke-test.js`; the recorded response is in
  `documentation/test-artifacts/api-test-results.json`.
- **Shot xx** — the behaviour is visible in `screenshots/xx-*.png`.
- **Manual** — performed during the audit with the command or observation noted.
- **NOT EXECUTED** — the environment for the scenario was unavailable; the expected result
  is defined so a reviewer can run it.

Test data: seeded accounts `admin@rental.test / Admin@123`, `owner@rental.test / Owner@123`,
`owner2@rental.test / Owner@123`, `tenant@rental.test / Tenant@123`,
`tenant2@rental.test / Tenant@123`. Seeded listings 1–4 belong to the first owner, 5–8 to the
second.

---

## A. Authentication and session (AUTH-01 – AUTH-10)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| AUTH-01 | API running, database seeded | Open `/login`, submit empty form | Field-level messages appear; no request is sent | Shot 15 |
| AUTH-02 | Same | Type an invalid email and tab away | "Enter a valid email address." appears on blur | Shot 15 |
| AUTH-03 | Same | Type a 4-character password in login and register | "Password must be at least 6 characters long." | Shot 15 |
| AUTH-04 | Same | Log in with `tenant@rental.test` and a wrong password | `401` with "Invalid email or password"; form shows the message | API-AUTH-06 |
| AUTH-05 | Same | Log in with an unknown email | `401`, identical generic message (no account enumeration) | API-AUTH-07 |
| AUTH-06 | Same | Log in as tenant, owner and admin in turn | Three tokens issued with the correct `role` claim; navbar changes | API-AUTH-08, Shot 01 |
| AUTH-07 | Logged in | Refresh the page with F5 | Session is restored from `localStorage` and `/auth/me`; user stays logged in | Defined — restore path inspected |
| AUTH-08 | Logged in | Click "Log out", then press the browser back button | Token cleared; protected page redirects to `/login` | Defined |
| AUTH-09 | Logged in as tenant | Call `GET /auth/me` with an expired token | `401 Unauthorized` | API-AUTH-11 |
| AUTH-10 | Logged in as tenant | Call `GET /auth/me` with a malformed token | `401 Unauthorized` | API-AUTH-10 |

## B. Registration and validation (VAL-01 – VAL-08)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| VAL-01 | On `/register` | Enter name `Anonymous`, valid email and password | "Enter your real name. Placeholder names like "Anonymous" are not allowed." | Shot 14, API-AUTH-03 |
| VAL-02 | Same | Repeat with `Test User`, `Guest`, `Unknown` | Same rejection for each placeholder name | Executed — API probes, 9 Dec |
| VAL-03 | Same | Enter `Aaa` and then `dnb fdv` | Both rejected as not a real name | Executed — API probes, 9 Dec |
| VAL-04 | Same | Enter `Sara Khan` | Accepted; account created with `201` | API-AUTH-05 |
| VAL-05 | Same | Enter an email that already exists | `409 Conflict` with a duplicate-email message | API-AUTH-04 |
| VAL-06 | Same | Enter a 5-character password | `400` from the API; client blocks submission first | API-AUTH-01 |
| VAL-07 | Same | Enter a malformed email | `400` from the API | API-AUTH-02 |
| VAL-08 | Same | Submit a body with an unexpected field such as `"role": "admin"` | `400`; unknown field is rejected and the role cannot be chosen | Defined — whitelist configured |

## C. Authorisation and ownership (SEC-01 – SEC-11)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| SEC-01 | No token | Open `/dashboard` or `/admin` | Redirected to `/login`; no data is rendered | Shot 07 (route guard) |
| SEC-02 | Tenant token | Call `GET /users` | `403 Forbidden` | API-USER-05 |
| SEC-03 | Tenant token | Call `POST /properties` | `403 Forbidden` | API-PROP-07 |
| SEC-04 | Tenant token | Call `DELETE /properties/1` | `403 Forbidden` | API-PROP-10 |
| SEC-05 | Owner token (first owner) | Call `PATCH /enquiries/:id/status` for an enquiry on the second owner's property | `403 Forbidden` | API-ENQ-05 |
| SEC-06 | Tenant token | Call `PATCH /enquiries/:id/status` on their own enquiry | `403 Forbidden` | API-ENQ-08 |
| SEC-07 | Tenant token | Call `POST /properties/5/images` | `403 Forbidden` | API-UPLOAD-04 |
| SEC-08 | Owner token | Call `GET /recommendations` | `403 Forbidden` | API-REC-02 |
| SEC-09 | Tenant token | Delete another user's community post | `403 Forbidden` | API-COMM-05 |
| SEC-10 | Tenant token | Call `GET /reports` (moderation queue) | `403 Forbidden` | API-REPORT-04 |
| SEC-11 | Tenant token | Call `GET /admin/stats` | `403 Forbidden` | API-ADMIN-02 |

## D. Properties and search (PROP-01 – PROP-10)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| PROP-01 | Visitor | Open `/properties` | Nine listings per page with pagination envelope; no login required | API-PROP-01, Shot 02 |
| PROP-02 | Visitor | Filter by city Islamabad, type Apartment, bedrooms 2 | Only matching listings; result count updates | API-PROP-02, Shot 02 |
| PROP-03 | Visitor | Search the keyword `Gulberg` | Listings whose title, address or description contain it | API-PROP-03 |
| PROP-04 | Visitor | Open a listing detail page | Gallery, rent, facts, amenities, owner card and enquiry panel render | API-PROP-04, Shot 03 |
| PROP-05 | Visitor | Open `/properties/999999` | Friendly "not found" page; API returns `404` | API-PROP-05 |
| PROP-06 | Owner logged in | Open "My properties" | Only the logged-in owner's listings | API-PROP-06, Shot 07 |
| PROP-07 | Owner logged in | Create a listing via the form | `201`; card appears in "My properties" with the entered values | API-PROP-08 |
| PROP-08 | Owner logged in | Edit the rent of their own listing | Update persists after reload | API-PROP-09 |
| PROP-09 | Owner logged in | Submit the create form with a blank title | Field errors; `400` if the request bypasses the client | Defined |
| PROP-10 | Owner logged in | Delete their own listing and confirm | Listing disappears and the detail URL returns `404` | API-PROP-11 |

## E. Image uploads (UP-01 – UP-05)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| UP-01 | Owner logged in, on the listing form | Upload a valid PNG under 2 MB | `201`; image appears in the gallery immediately | API-UPLOAD-01 |
| UP-02 | Same | Rename a `.txt` file to `.png` and upload it | `400`; rejected by the magic-byte check, not just the extension | API-UPLOAD-02 |
| UP-03 | Same | Upload a 3 MB JPEG | Rejected with a clear size message (`400`/`413`) | API-UPLOAD-03 |
| UP-04 | Same | Upload an invalid file and check the uploads folder | The rejected temporary file is removed; no orphan remains | Defined — cleanup path inspected |
| UP-05 | Visitor | Open `/uploads/<filename>` directly | Image is served by the API; a missing name returns `404` | Executed — images render from `/uploads` |

## F. Favourites (FAV-01 – FAV-04)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| FAV-01 | Tenant logged in | Click "Save" on a listing | Button changes state; `201` returned | API-FAV-01 |
| FAV-02 | Same | Click "Save" again on the same listing | No duplicate row; response is idempotent | API-FAV-02 |
| FAV-03 | Same | Open `/favourites` | Saved listings only, with links back to detail | API-FAV-03, Shot 12 |
| FAV-04 | Same | Remove a favourite, then remove it again | `200` then `404`; UI removes the card | API-FAV-04, API-FAV-05 |

## G. Enquiries (ENQ-01 – ENQ-08)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| ENQ-01 | Tenant logged in, listing 5 | Submit an enquiry with a message | `201`; owner is derived from the property, not from the request | API-ENQ-01 |
| ENQ-02 | Same | Submit a second enquiry for the same property while the first is pending | `409 Conflict` with the duplicate-pending message | API-ENQ-02 |
| ENQ-03 | Tenant logged in | Open `/enquiries` | Own enquiries with status badges | API-ENQ-03, Shot 06 |
| ENQ-04 | Owner logged in | Open "Received enquiries" | Only enquiries for the owner's own listings | API-ENQ-04, Shot 08 |
| ENQ-05 | Owner logged in | Accept a pending enquiry | Status becomes accepted; tenant receives a notification | API-ENQ-07 |
| ENQ-06 | Owner logged in | Send status `banana` | `400`; only accepted, rejected and closed are allowed | API-ENQ-06 |
| ENQ-07 | Owner logged in | Reject, then close an enquiry | Terminal state is reached; no further transitions offered | Defined — state machine implemented |
| ENQ-08 | Tenant logged in | Submit a new enquiry after the previous one was rejected | Allowed, because only pending enquiries are unique | Defined — partial index semantics |

## H. Preferences and recommendations (REC-01 – REC-07)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| REC-01 | Tenant logged in, no preferences | Open `/recommendations` | Empty state explaining that preferences are required, with a link to the form | Shot 05 empty state |
| REC-02 | Same | Save budget 60000, city Islamabad, type Apartment, bedrooms 2, amenities | `200`; preferences persist after reload | API-PREF-02 |
| REC-03 | Same | Set `minBudget` above `maxBudget` | `400` validation error | API-PREF-03 |
| REC-04 | Preferences saved | Open `/recommendations` | Ranked cards, each with a 0–100 score and reasons | API-REC-01, Shot 05 |
| REC-05 | Same | Compare scores of a perfect match and an over-budget listing | Perfect match scores higher; over-budget listing loses budget points | Jest x7 |
| REC-06 | Same | Check case-insensitive city input (`islamabad` vs `Islamabad`) | Both match | Jest x7 |
| REC-07 | Owner logged in | Open `/recommendations` | `403` and no cards | API-REC-02 |

## I. Community and moderation (COM-01 – COM-06)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| COM-01 | Visitor | Open `/community` | Posts are public and paginated | API-COMM-01, Shot 10 |
| COM-02 | Logged-in user | Create a post | `201`; post appears at the top | API-COMM-02 |
| COM-03 | Logged-in user | Open a post and add a comment | Comment appears under the post | API-COMM-03, API-COMM-04 |
| COM-04 | Different user | Try to delete someone else's post | Delete control hidden; direct request returns `403` | API-COMM-05 |
| COM-05 | Author | Delete own post | `200`; post and comments removed | API-COMM-06 |
| COM-06 | Logged-in user | Report a post and then a property | `201` for each; report visible in the admin queue | API-REPORT-01 |

## J. Notifications (NOT-01 – NOT-03)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| NOT-01 | Tenant logged in | Open `/notifications` after an owner changed an enquiry | Notification present with unread styling | API-NOTIF-01, Shot 11 |
| NOT-02 | Same | Click "Mark all read" | Unread count resets to zero | API-NOTIF-02 |
| NOT-03 | Same | Request an unknown notification ID | `404` | API-NOTIF-03 |

## K. Admin and reporting (ADM-01 – ADM-06)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| ADM-01 | Admin logged in | Open the dashboard | Counts for users, properties, enquiries and posts match the database | API-ADMIN-01, Shot 09 |
| ADM-02 | Admin logged in | List users and change a user's role | Role updated and audit row written | API-USER-04; role change defined |
| ADM-03 | Admin logged in | Deactivate a user, then log in as that user | Login blocked; existing token rejected on the next request | Defined — guard reloads user |
| ADM-04 | Admin logged in | Open the audit log | Actions listed with actor, action, target and time | API-ADMIN-03 |
| ADM-05 | Admin logged in | Download the PDF report | Valid PDF opens with statistics | API-ADMIN-04 |
| ADM-06 | Admin logged in | Resolve a report | Report leaves the pending queue | API-REPORT-03 |

## L. Interface and responsiveness (UI-01 – UI-06)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| UI-01 | Browser at 1440 px | Visit login, properties, detail, recommendations | No console errors, no failed requests | Shot 01–05, console report |
| UI-02 | Same | Visit owner, admin, community, notifications, favourites | No console errors | Shot 07–12, console report |
| UI-03 | Browser at 390 px | Open `/properties` | Filters collapse to an offcanvas; cards are single column | Shot 13 |
| UI-04 | Keyboard only | Tab through the login form | Visible focus ring, labels announced, error linked via `aria-describedby` | Defined |
| UI-05 | Any page | Throttle to offline and retry a list request | Error state with a retry action, no blank screen | Defined — error path inspected |
| UI-06 | Any form | Submit, observe the button | Button disabled while the request is in flight; no double submit | Defined |

## M. Environment scenarios (ENV-01 – ENV-06)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| ENV-01 | Nothing installed | `cd backend && npm ci`, `cd frontend && npm ci`, build both | Both builds succeed on Node 20+ | Executed — Node 24.22.0 |
| ENV-02 | Empty database | Start the API and run `npm run seed` | 5 users, 8 properties, 2 enquiries, amenities and posts created in one transaction | Executed — fresh smart_rental_final |
| ENV-03 | Already seeded database | Run `npm run seed` again | Logs that data exists and exits; no duplicates | Executed |
| ENV-04 | PostgreSQL not running | Start the API | Retries the connection, then reports a clear failure; does not hang forever | NOT EXECUTED — would disturb the shared cluster; code path inspected |
| ENV-05 | `backend/.env` missing | Start the API | Fails fast with a configuration error naming the missing file | NOT EXECUTED |
| ENV-06 | Docker installed | `docker compose up -d`, then start the API | PostgreSQL container healthy and API connects | NOT EXECUTED — Docker not installed |

## N. Repository and CI (REP-01 – REP-06)

| ID | Precondition | Steps | Expected result | Evidence |
| --- | --- | --- | --- | --- |
| REP-01 | Git installed | `git log --format='%an <%ae>'` | Commit author is `MuhammadAbdullah32 <ma6836174@gmail.com>` | Executed — local history |
| REP-02 | Fresh clone | Run the quick-start commands from `README.md` | Project runs without undocumented steps | Executed — clean folder install and build |
| REP-03 | CI configured | Push to GitHub and open Actions | Workflow installs, builds and tests both packages | NOT EXECUTED — no remote credentials |
| REP-04 | Repository | Inspect `.gitignore` | `node_modules`, `dist`, `uploads`, `.env` are ignored; `.env.example` retained | Executed — inspected |
| REP-05 | Handoff zip | Extract and inspect | No `node_modules`, `dist`, `uploads` or secrets; documentation present | Executed — archive inspected |
| REP-06 | Repository | Check `LICENSE` and report/viva PDFs | Both PDFs present and readable | Executed — files present |

---

## Execution summary

| Evidence category | Cases |
| --- | ---: |
| Covered directly by an automated API check | 60 |
| Covered by browser capture only | 8 |
| Covered by Jest unit tests | 2 |
| Executed manually during the audit | 11 |
| Defined for the reviewer, not yet recorded | 11 |
| Not executed (Docker, CI, environment recovery) | 4 |

The plan deliberately separates "defined" from "executed". A reviewer can run any case in
this document against a fresh installation; the evidence column states what already exists.