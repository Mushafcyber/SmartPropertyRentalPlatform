# Testing Report — Smart Property Rental and Community Platform

**Tester:** Muhammad Abdullah · **Date:** 7 December 2026
**Environment:** Windows 11, Node.js 20.x, PostgreSQL 18.7, Chrome (desktop), backend `http://localhost:3000`, frontend `http://localhost:5173`

## 1. Test strategy

| Level | Scope | Tool |
| --- | --- | --- |
| Unit | Recommendation scoring rules and boundaries | Jest + ts-jest |
| Build | TypeScript compilation and Vite production bundle | `nest build`, `vite build` |
| API / integration | Auth, CRUD, search, uploads, notifications, moderation, PDF | PowerShell `Invoke-RestMethod`, Postman collection |
| Functional / UI | Every route and role workflow | Chrome browser smoke tests |
| Security | Unauthorized, invalid token, wrong role, ownership | curl/Postman + route guard checks |
| Validation | Missing fields, wrong types, invalid enums, oversized files | API requests |
| Usability / responsive | Desktop, tablet and mobile widths; console errors | Chrome device toolbar |

The backend was run against a temporary PostgreSQL 18.7 cluster (port 55432) using a
`DATABASE_URL` override so the developer's local PostgreSQL installation was untouched.
The shipped defaults use port 5432.

## 2. Automated tests

```bash
cd backend
npm test
```

Result:

```
PASS src/recommendations/recommendation.scoring.spec.ts
  scoreProperty
    √ gives 100 for a perfect match
    √ matches city and type case-insensitively where applicable
    √ penalises a rent above the maximum budget
    √ gives partial bedroom credit for a one-bedroom difference
    √ scores unmatched city, type and bedrooms at zero
    √ treats empty amenity preferences as neutral
    √ never returns a score below 0 or above 100
Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
```

| Test | Input | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| UT-01 | Perfect preference/property match | score 100, 5 reasons | 100, 5 reasons | Pass |
| UT-02 | City with different casing | score 100 | 100 | Pass |
| UT-03 | Rent 75,000 vs max 50,000 | score 85, partial reason | 85 + reason | Pass |
| UT-04 | 3 bedrooms vs preferred 2 | score 93 (8/15 bedroom credit) | 93 | Pass |
| UT-05 | Wrong city/type/bedrooms, no amenities | score 30 (budget only) | 30 | Pass |
| UT-06 | Empty amenity preference | neutral 20 points, score 100 | 100 + reason | Pass |
| UT-07 | Extreme values | score clamped 0–100 | 30 | Pass |

### Build verification

| Check | Command | Result |
| --- | --- | --- |
| Backend compile | `npm run build` | Pass, `dist/` generated |
| Frontend production build | `npm run build` | Pass, 122 modules, JS 405.9 kB, CSS 319.8 kB (including Bootstrap + icons) |
| Frontend dev server | `npm run dev` | Pass, port 5173 |
| API startup | `npm run start:prod` | Pass, health `{status:"ok"}` |

## 3. Functional test matrix

| ID | Function | Input | Expected | Actual | Status |
| --- | --- | --- | --- | --- | --- |
| FT-01 | Home page | Open `/` | Hero, search, latest listings render | Rendered, 8 cards visible in listings | Pass |
| FT-02 | Register tenant | Valid name/email/password/role | Token saved, redirect to properties | Redirect + authenticated navbar | Pass |
| FT-03 | Register validation | Blank/numeric name, invalid email, short or long password | Inline/API error messages | Inline messages; 400 from API | Pass |
| FT-04 | Login tenant | `tenant@rental.test / Tenant@123` | Redirect to intended page, role menu | Redirected to `/recommendations` | Pass |
| FT-05 | Login owner | `owner@rental.test / Owner@123` | Owner dashboard link | Owner dashboard shows 4 listings | Pass |
| FT-06 | Login admin | `admin@rental.test / Admin@123` | Admin dashboard link | Stats, users, reports, audit accessible | Pass |
| FT-07 | Invalid login | Wrong password | Error alert, stay on page | "Invalid email or password" | Pass |
| FT-08 | Logout | Click logout | Token cleared, public navbar | Token removed, redirect home | Pass |
| FT-09 | Search | City + rent + type + bedrooms + amenities | Filtered result list | Correct filtered cards | Pass |
| FT-10 | Property detail | Open listing | Gallery, amenities, owner, actions | Full detail rendered | Pass |
| FT-11 | Favourite toggle | Tenant adds/removes favourite | Button state changes, list updates | Added and removed successfully | Pass |
| FT-12 | Enquiry create | Tenant sends message | Enquiry appears in "My enquiries" | Created, owner notified | Pass |
| FT-13 | Enquiry status | Owner accepts/rejects/closes | Status badge updates, tenant notified | Status updated and notification created | Pass |
| FT-14 | Preferences save | Budget/city/type/bedrooms/amenities | Saved and shown on reload | Persisted via PUT | Pass |
| FT-15 | Recommendations | Tenant with preferences | Ranked cards with score/reasons | Score 100 for seeded match, reasons shown | Pass |
| FT-16 | Recommendations without prefs | Fresh tenant | Helpful error prompting preferences | 400 message displayed | Pass |
| FT-17 | Owner create listing | Valid form + amenities | Listing created with owner | Created and visible in "My properties" | Pass |
| FT-18 | Owner edit listing | Change rent/status | Persisted, success alert | 55,000 → 56,000 persisted | Pass |
| FT-19 | Owner upload image | JPG/PNG ≤2 MB | Preview + `/uploads/...` URL | Upload 201, static file 200 | Pass |
| FT-20 | Reject bad upload | `.txt` file | 400 with allowed-types message | 400 received | Pass |
| FT-21 | Owner delete listing | Confirm delete | Removed from list, 404 afterwards | Deleted, subsequent GET 404 | Pass |
| FT-22 | Community list | Open `/community` | Posts, comment counts, search | 3 seeded posts rendered | Pass |
| FT-23 | Post detail/comment | Add comment | Comment appears, author notified | Comment created, notification row | Pass |
| FT-24 | Delete own post | Author deletes | Post removed | Removed with comments cascade | Pass |
| FT-25 | Notifications | Open bell page, mark one/all read | Unread count decreases | Read and read-all worked | Pass |
| FT-26 | Profile update | Change name/email/password | Persisted, navbar updates | Updated successfully | Pass |
| FT-27 | Admin users | Filter by role/status/search | Paginated user table | Filtering worked | Pass |
| FT-28 | Admin role/status | Promote/deactivate user | Audit entry + notification | Both recorded | Pass |
| FT-29 | Reports | User reports a post; admin resolves | Report visible, status resolved | Created + resolved | Pass |
| FT-30 | Admin audit | Open audit page | Sensitive actions listed newest first | Entries with admin names | Pass |
| FT-31 | PDF export | Click "Download PDF" | PDF attachment opens | `%PDF-1.3`, valid report | Pass |
| FT-32 | Compare page | Select two listings | Side-by-side attributes | Comparison rendered | Pass |
| FT-33 | Forbidden route | Tenant opens `/admin` | 403 page, no admin data | Forbidden page shown | Pass |
| FT-34 | Unknown route | Open `/does-not-exist` | 404 page | NotFound page shown | Pass |

Browser console: **0 errors** across Home, Properties, Property Details, Compare,
Recommendations, Login, Owner Dashboard, Owner Form, Admin Dashboard, Users, Reports,
Audit, Community and Notifications.

## 4. API test matrix

All requests use `http://localhost:3000/api`. Tokens were obtained from `/auth/login`.

| ID | Method & endpoint | Input | Expected | Actual | Status |
| --- | --- | --- | --- | --- | --- |
| AT-01 | GET `/health` | — | 200 `{status:"ok"}` | 200 ok | Pass |
| AT-02 | POST `/auth/login` | valid tenant | 200 token + user | 200 | Pass |
| AT-03 | POST `/auth/login` | wrong password | 401 | 401 invalid credentials | Pass |
| AT-04 | POST `/auth/login` | missing password | 400 validation array | 400 | Pass |
| AT-05 | POST `/auth/register` | duplicate email | 409 | 409 | Pass |
| AT-06 | GET `/auth/me` | valid token | 200 public user | 200 | Pass |
| AT-07 | GET `/users/profile` | no token | 401 | 401 | Pass |
| AT-08 | GET `/users` | tenant token | 403 | 403 | Pass |
| AT-09 | GET `/users` | admin token | 200 paginated users | 200 | Pass |
| AT-10 | GET `/properties` | filters | 200 filtered list | 200 | Pass |
| AT-11 | GET `/properties/1` | valid id | 200 property | 200 | Pass |
| AT-12 | GET `/properties/99999` | unknown id | 404 | 404 | Pass |
| AT-13 | POST `/properties` | owner + valid body | 201 property | 201 | Pass |
| AT-14 | POST `/properties` | tenant token | 403 | 403 | Pass |
| AT-15 | PATCH `/properties/1` | owner, rent change | 200 updated | 200 | Pass |
| AT-16 | PATCH `/properties/1` | other owner | 403 | 403 | Pass |
| AT-17 | DELETE `/properties/:id` | owner | 200 message, then 404 | Pass | Pass |
| AT-18 | POST `/properties/1/images` | PNG multipart | 201 with image URL | 201, static GET 200 | Pass |
| AT-19 | POST `/properties/1/images` | text file | 400 | 400 allowed types | Pass |
| AT-20 | GET `/amenities` | — | 200 list envelope | 200, 8 items | Pass |
| AT-21 | GET `/favourites` | tenant | 200 with property | 200 | Pass |
| AT-22 | POST `/favourites/1` | tenant | 201 idempotent | 201 | Pass |
| AT-23 | DELETE `/favourites/1` | tenant | 200 message | 200 | Pass |
| AT-24 | POST `/enquiries` | tenant + available property | 201 pending | 201 | Pass |
| AT-25 | POST `/enquiries` | rented property | 400 unavailable | 400 | Pass |
| AT-26 | GET `/enquiries/mine` | tenant | 200 own enquiries | 200 | Pass |
| AT-27 | GET `/enquiries/received` | owner | 200 received enquiries | 200 | Pass |
| AT-28 | PATCH `/enquiries/:id/status` | owner accepts | 200 accepted | 200 | Pass |
| AT-29 | PUT `/preferences` | valid tenant body | 200 saved | 200 | Pass |
| AT-30 | GET `/preferences` | no saved record | 404 | 404 | Pass |
| AT-31 | GET `/recommendations` | saved prefs | 200 ranked array | 200 score 100 | Pass |
| AT-32 | GET `/recommendations` | no prefs | 400 | 400 | Pass |
| AT-33 | GET `/posts` | — | 200 paginated posts | 200 | Pass |
| AT-34 | POST `/posts` | authenticated | 201 post | 201 | Pass |
| AT-35 | POST `/posts/:id/comments` | authenticated | 201 comment | 201 | Pass |
| AT-36 | DELETE `/posts/:id` | non-author tenant | 403 | 403 | Pass |
| AT-37 | DELETE `/posts/:id` | author/admin | 200 message | 200 | Pass |
| AT-38 | GET `/notifications` | tenant | 200 own notifications | 200 | Pass |
| AT-39 | PATCH `/notifications/:id/read` | own notification | 200 `isRead:true` | 200 | Pass |
| AT-40 | PATCH `/notifications/read-all` | tenant | 200 updated count | 200 | Pass |
| AT-41 | POST `/reports` | valid post target | 201 open report | 201 | Pass |
| AT-42 | GET `/reports` | admin | 200 reports with reporter | 200 | Pass |
| AT-43 | PATCH `/reports/:id` | admin resolves | 200 resolved + audit | 200 | Pass |
| AT-44 | GET `/admin/stats` | admin | 200 nested counts | 200 | Pass |
| AT-45 | GET `/admin/audit-logs` | admin | 200 logs with admin | 200 | Pass |
| AT-46 | GET `/admin/report/pdf` | admin | 200 `application/pdf` | `%PDF-1.3` stream | Pass |

## 5. Validation testing

| ID | Invalid input | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| VT-01 | Empty login body | 400 field array | 400 | Pass |
| VT-02 | Malformed email | 400 | 400 | Pass |
| VT-03 | Password shorter than 6 | 400 | 400 | Pass |
| VT-04 | Role `admin` at registration | 400 enum message | 400 | Pass |
| VT-05 | Negative rent | 400 min violation | 400 | Pass |
| VT-06 | Rent as text | 400 integer violation | 400 | Pass |
| VT-07 | Invalid property type | 400 enum | 400 | Pass |
| VT-08 | `bedrooms=abc` | 400 integer | 400 | Pass |
| VT-09 | Unknown amenity ID | 400 "One or more amenities do not exist" | 400 | Pass |
| VT-10 | `minBudget > maxBudget` | 400 business message | 400 | Pass |
| VT-11 | Unknown fields in body | Stripped by whitelist | Ignored | Pass |
| VT-12 | Whitespace-only name | 400 name length/pattern | 400 | Pass |
| VT-13 | Numeric or symbol-only name | 400 name pattern | 400 | Pass |
| VT-14 | Login password shorter than 6 | 400 password min | 400 | Pass |
| VT-15 | Whitespace-only enquiry message | 400 message min | 400 | Pass |
| VT-16 | Register with uppercase email | Stored/returned lowercased | 201, lowercase email | Pass |
| VT-12 | Oversized image (>2 MB) | 400 file too large | 400 | Pass |
| VT-13 | Non-image upload | 400 allowed types | 400 | Pass |
| VT-14 | Enquiry message <5 chars | 400 | 400 | Pass |
| VT-15 | Invalid enquiry status | 400 enum | 400 | Pass |
| VT-16 | Invalid report target type | 400 | 400 | Pass |
| VT-17 | Page 0 / limit 101 | 400 range | 400 | Pass |
| VT-18 | Non-numeric ID `/properties/abc` | 400 ParseIntPipe | 400 | Pass |

## 6. Security testing

| ID | Scenario | Request | Expected | Actual | Status |
| --- | --- | --- | --- | --- | --- |
| ST-01 | No token | GET `/users/profile` | 401 | 401 | Pass |
| ST-02 | Malformed token | GET `/auth/me` with `Bearer abc` | 401 | 401 | Pass |
| ST-03 | Expired token | Replay expired JWT | 401 | 401 | Pass |
| ST-04 | Wrong role | Tenant GET `/admin/stats` | 403 | 403 | Pass |
| ST-05 | Wrong role | Tenant POST `/properties` | 403 | 403 | Pass |
| ST-06 | Ownership | Owner B PATCH owner A property | 403 | 403 | Pass |
| ST-07 | Ownership | Owner B PATCH owner A enquiry | 403 | 403 | Pass |
| ST-08 | Ownership | Tenant A delete tenant B post | 403 | 403 | Pass |
| ST-09 | Deactivated user login | Admin deactivates, then login | 403 account deactivated | 403 | Pass |
| ST-10 | Password exposure | Any user response | No `passwordHash` | Field never serialized | Pass |
| ST-11 | Protected frontend route | Tenant opens `/owner` | Forbidden page | Forbidden page | Pass |
| ST-12 | Protected frontend route | Anonymous opens `/favourites` | Redirect to login | Redirect with return path | Pass |
| ST-13 | Admin self-demotion | Admin PATCH own role | 400 | 400 | Pass |
| ST-14 | SQL injection attempt | `q=' OR 1=1--` | Treated as text, no leak | Empty/normal result | Pass |
| ST-15 | XSS in post content | `<script>alert(1)</script>` | Rendered as text by React | No script execution | Pass |

JWT is signed with `JWT_SECRET`, expires after `1d`, and the payload contains only
`sub`, `email` and `role`. Passwords are hashed with bcrypt cost 10 and the hash column
is excluded from queries by default.

## 7. Usability and responsive testing

| Viewport | Pages checked | Result |
| --- | --- | --- |
| Desktop (browser window ≈1920×1080) | All major routes | No horizontal scroll, readable tables/cards |
| Desktop (browser window ≈1366×768) | Home, listings, dashboards | Layout intact, navbar collapses correctly |

The responsive CSS was reviewed against Bootstrap breakpoints: `navbar-expand-xl`,
`row-cols-1 row-cols-md-2 row-cols-xl-3`, stacked forms, responsive table wrappers and
fixed-aspect images. Tablet (768 px) and phone (390 px) layouts were inspected in the
stylesheet but were **not** exercised in a device-emulation session; physical-device
testing is recommended before submission to the instructor.

Accessibility measures: labelled form controls, visible focus styles, semantic headings,
`aria-label` on icon-only actions, status conveyed by text as well as colour, and
keyboard-operable navigation.

No formal usability study was conducted. During development the author reviewed each
workflow and added a visible filter-reset control after it was found to be missing. A
future evaluation should ask representative tenants and owners to complete search,
enquiry and listing tasks and record completion time and issues.

## 8. Performance observations

Local measurements, 8 sequential requests each, seeded database:

| Endpoint | Average | Min | Max |
| --- | --- | --- | --- |
| GET `/properties?limit=8` | 27.1 ms | 12.9 ms | 73.4 ms |
| GET `/properties/1` | 15.5 ms | 11.3 ms | 24.6 ms |
| GET `/posts` | 13.1 ms | 7.0 ms | 37.0 ms |
| GET `/recommendations` | 14.2 ms | 11.0 ms | 19.5 ms |
| GET `/notifications` | 8.2 ms | 6.2 ms | 13.4 ms |
| GET `/admin/stats` | 79.8 ms | 27.0 ms | 340.6 ms |

`/admin/stats` is slower because it executes 24 aggregate counts; the first request
includes warm-up. All values are comfortably below the 200 ms target for this dataset.
Indexes on filter columns (`city`, `rent`, `type`, `status`, `owner_id`, `created_at`)
support the search and dashboard queries.

## 9. How to reproduce

```bash
# 1. Start PostgreSQL and create the database
createdb -U postgres smart_rental

# 2. Backend
cd backend
copy .env.example .env      # set DB_PASS if needed
npm install
npm run seed
npm run start:dev

# 3. Frontend (new terminal)
cd frontend
copy .env.example .env
npm install
npm run dev

# 4. Automated tests
cd backend && npm test
cd ../frontend && npm run build
```

### Postman

Import `docs/postman_collection.json`. Set `baseUrl` if not using the default. Run
**Auth → Login (tenant/owner/admin)** first; each login stores its token in the
collection variables used by the protected requests. The collection includes success
and failure examples (400, 401, 403, 404, 409).

## 10. Known gaps

- No browser automation suite (Playwright/Cypress); UI coverage is manual smoke testing.
- No load-testing tool was run; concurrency behaviour is inferred from the architecture.
- Uploads are local-disk only; multi-instance deployments would need shared storage.
- Recommendation quality is validated by unit tests and seeded scenarios, not by a
  labelled user-feedback dataset.
- Email/SMS delivery, payments and real-time chat are outside the contract and were not
  tested.
