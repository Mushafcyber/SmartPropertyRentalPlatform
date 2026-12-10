# Project Audit and Repair Record

**Project:** Smart Property Rental and Community Platform
**Author:** Muhammad Abdullah
**Audit window:** 7–10 December 2026
**Scope:** every source file in `backend/`, `frontend/`, `database/`, configuration, CI and
documentation, plus a fresh-install verification of the final handoff folder.

---

## 1. Purpose and method

The audit asked four questions.

1. **Does the implementation match the specification?** Roles, routes, payload shapes,
   status codes, validation rules, ownership rules and the recommendation formula were
   compared against the contract and the course brief.
2. **Does it actually run?** Both packages were installed with `npm ci`, built, seeded against
   a fresh PostgreSQL database and exercised through the API and the browser.
3. **Is it safe to hand over?** Secrets, generated files, uploads and environment files were
   reviewed before packaging.
4. **Are the claims in the documentation true?** Every result quoted in the report, README and
   test documents was produced by a command that can be re-run.

Method: full source read-through, targeted code review of every service and guard, static
search for contract-sensitive behaviour, production builds, Jest, a 71-check API suite against
a disposable database, scripted browser visits to 13 screens, and a manual inspection of the
rendered PDF and handoff archive.

Nothing in this record is estimated. Where a test could not be executed, the row says so.

---

## 2. Stack and inventory

| Layer | Technology | Notes |
| --- | --- | --- |
| Client | React 18, Vite 5, React Router 6, Bootstrap 5, Axios, Context API | 24 route-level pages, shared layout and route guards |
| Server | NestJS 10, TypeORM 0.3, Passport JWT, class-validator, class-transformer | 13 domain modules plus `common`, `audit`, `health` |
| Database | PostgreSQL 13+ (tested on 18) | 13 tables, reference DDL in `database/schema.sql` |
| Auth | bcrypt (cost 10), JWT `{ sub, email, role }`, 1-day expiry | Roles: tenant, owner, admin |
| Uploads | Multer, local disk, magic-byte validation, 2 MB limit | Served from `/uploads/<filename>` |
| Tests | Jest + ts-jest for the scorer; custom Node HTTP suite for the API; Puppeteer-core for UI capture | 7 unit tests, 71 API checks, 15 screenshots |
| Tooling | ESLint/Prettier, Docker Compose, GitHub Actions | Compose and CI were not executed locally |

The repository that was audited is the working project; the deliverable folder
`SmartPropertyRentalPlatform/` is a clean copy produced after the repairs, with runtime
artifacts excluded.

---

## 3. What was verified

| Claim | How it was verified | Result |
| --- | --- | --- |
| Backend compiles for production | `npm run build` in `backend` | Passed |
| Client compiles for production | `npm run build` in `frontend` | Passed, bundle emitted to `dist/` |
| Recommendation logic is correct | `npm test` (7 deterministic cases) | 7/7 passed |
| API behaves as documented | 71-check suite against `smart_rental_apitest` | 71/71 passed (100%) |
| UI renders for each role | 13 Puppeteer captures with console/network collection | 13/13, zero console errors, zero failed requests |
| Live validation works | Script typed invalid values and read DOM messages | All expected messages observed |
| Seed is safe to repeat | Seeded a fresh database twice | First run created data; second exited without duplicates |
| No secrets or generated files in the handoff | Archive listing and `.gitignore` review | Clean |
| Report and viva PDFs open | `pypdf` page count and rendered page inspection | Both readable, page counts verified |

---

## 4. Findings and repairs

Serverity scale: **High** — could expose data or break a core flow; **Medium** — wrong
behaviour visible to users or reviewers; **Low** — robustness, portability or polish.

| # | Finding | Severity | Evidence | Repair | Status |
| ---: | --- | --- | --- | --- | --- |
| 1 | CORS origin hard-coded to `http://localhost:5173` | Medium | `main.ts` review; preflight could not be configured per environment | `CORS_ORIGIN` env var, comma-separated, defaults to the two local origins | Fixed, smoke SYS-03 |
| 2 | API could start in production with a missing or default `JWT_SECRET` | High | Startup review: only a warning in any environment | Startup guard rejects missing/default secret when `NODE_ENV=production`; development logs a warning | Fixed |
| 3 | Upload validation trusted extension and declared MIME type | High | A renamed text file passed the old filter in a manual probe | Magic-byte signature check for JPEG/PNG/WebP, extension and MIME cross-check, removal of the stored file when validation fails | Fixed, UPLOAD-02 |
| 4 | Oversized upload could leave a partial file | Medium | Code review of the Multer error path | Size limit enforced before persistence; failure path deletes the temporary file | Fixed, UPLOAD-03 |
| 5 | A tenant could submit unlimited pending enquiries for one property | Medium | Manual API probe returned `201` twice | Service check plus partial unique index `uq_pending_enquiry` on `(tenant_id, property_id) WHERE status = 'pending'` | Fixed, ENQ-02 |
| 6 | Invalid enquiry status values were accepted by the transition code | Medium | Code review of the status endpoint | Explicit allowed transitions (`accepted`, `rejected`, `closed`) and `400` otherwise | Fixed, ENQ-06 |
| 7 | Seed was not transactional; a mid-way failure left partial data | Medium | Code review | Single transaction, early exit when users already exist | Fixed, seed re-run |
| 8 | Placeholder or keyboard-mash names passed validation | Medium | API accepted `Anonymous`, `Test User`, `Aaa`, `dnb fdv` | Shared real-name rule (Unicode letters, spaces, apostrophes, hyphens, periods; placeholder list; repeated-letter and no-vowel checks) on the API and mirrored in the client | Fixed, AUTH-03 and manual probes |
| 9 | Client validation only appeared after submit | Low | UI review | Validate on blur, then on every change once the field is touched; untouched fields validate on submit | Fixed, shots 14–15 |
| 10 | Profile updates did not apply the name rule | Low | Code review of the users DTO | Same validator applied to profile updates | Fixed, USER-02 |
| 11 | TypeORM failed immediately if PostgreSQL was still starting | Low | Observed during an early start | Bounded connection retries with delay, then a clear error | Fixed |
| 12 | `engines.node` rejected the installed Node 24 | Low | `npm ci` engine warning | Relaxed to `>=20` in both packages | Fixed |
| 13 | Two owners could be confused in enquiries because only role was checked | High | Code review of the enquiry service | Ownership resolved from `property.ownerId`; mismatches return `403` | Fixed, ENQ-05 |
| 14 | A deactivated user kept access until the token expired | Medium | Code review: the strategy trusted the token payload | The guard reloads the user and rejects inactive accounts | Fixed |
| 15 | Documentation referenced the old `docs/` layout and stale test counts | Low | Path and count review | README, report appendices and test documents updated to the final structure and the 71-check evidence | Fixed |
| 16 | Report diagrams overlapped and clipped labels | Low | Visual inspection of the generated PNGs | Diagram generator rewritten with routed connectors; all ten images regenerated and inspected | Fixed |

No high-severity finding remains open.

---

## 5. Changes made, by area

### 5.1 Configuration and startup

- `backend/src/main.ts` — CORS origins from `CORS_ORIGIN`; global validation pipe unchanged in
  behaviour but documented.
- `backend/src/config/*` and `backend/src/app.module.ts` — JWT secret guard for production,
  TypeORM retry settings, explicit `synchronize` handling.
- `backend/.env.example`, `.env.example` — documented every variable with safe defaults and a
  generation command for `JWT_SECRET`.
- `backend/package.json`, `frontend/package.json` — `engines.node >= 20`.

### 5.2 Authentication, users and validation

- `backend/src/common/name.rule.ts` — one shared rule for real names, placeholders, repetition
  and no-vowel Latin strings.
- `backend/src/common/validators/real-name.validator.ts` — `class-validator` constraint that
  uses the shared rule.
- `backend/src/auth/dto/*`, `backend/src/users/dto/*` — name, email and password rules applied
  to registration and profile updates; email trimmed and lower-cased.
- `backend/src/auth/auth.service.ts` — bcrypt cost 10, generic login failure message, inactive
  account rejection.
- `backend/src/auth/jwt.strategy.ts` — reloads the user on every request.
- `frontend/src/utils/validation.js` — mirrored rules with friendly messages.
- `frontend/src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx` — touched-field
  validation, `aria-invalid`, `aria-describedby`, submit-time validation of untouched fields.

### 5.3 Properties, uploads and enquiries

- `backend/src/properties/properties.service.ts` — ownership checks on update, delete and image
  operations; transactional amenity replacement.
- `backend/src/common/uploads/*` — magic-byte verification, MIME/extension agreement, 2 MB
  limit, failure cleanup, UUID filenames.
- `backend/src/enquiries/enquiries.service.ts` — owner derived from the property, duplicate
  pending check, explicit status transitions, notification creation.
- `database/schema.sql` and the entity — partial unique index `uq_pending_enquiry`.

### 5.4 Seed, data and scripts

- `backend/src/database/seed.ts` — transactional and idempotent; deterministic IDs for the
  documented demo data.
- `documentation/scripts/api-smoke-test.js` — 71 checks with recorded JSON evidence.
- `documentation/scripts/generate_diagrams.py` — ten report diagrams without external tools.
- `documentation/scripts/render_report_docx.py`, `render_viva_docx.py` — reproducible document
  builds with real images.

### 5.5 Packaging

- `.gitignore` — excludes `node_modules`, `dist`, `uploads`, `.env`, logs and archives.
- `docker-compose.yml` — PostgreSQL with health check and named volume.
- `.github/workflows/ci.yml` — install, build and test both packages with a PostgreSQL service.
- Final folder `SmartPropertyRentalPlatform/` — docs renamed to `documentation/`, new folders
  for `reports/`, `viva-preparation/`, `screenshots/`, `diagrams/`, `postman/`; runtime
  artifacts excluded.

---

## 6. Verification evidence

| Item | Command / artifact | Observed result |
| --- | --- | --- |
| Backend build | `cd backend && npm run build` | Exit 0, `dist/` produced |
| Frontend build | `cd frontend && npm run build` | Exit 0, production bundle |
| Unit tests | `cd backend && npm test` | 7 passed, 0 failed |
| API suite | `node documentation/scripts/api-smoke-test.js` | 71 passed, 0 failed, 100% |
| API raw evidence | `documentation/test-artifacts/api-test-results.json` | Per-check status, time and response excerpt |
| Browser capture | Puppeteer script | 13 screens, 0 console errors, 0 failed requests |
| Validation capture | Puppeteer script | Expected messages for name, email, password and confirmation |
| Fresh database | `smart_rental_apitest`, then `smart_rental_final` | Seed created 5 users, 8 properties, 2 enquiries; second run skipped |
| Report | `reports/Smart_Property_Rental_Project_Report.pdf` | 44 pages, 40 body pages, TOC and lists generated by Word fields |
| Viva guide | `viva-preparation/Smart_Property_Rental_Viva_Guide.pdf` | 12 pages, 81 questions |

Full detail is in `documentation/TEST_RESULTS.md`.

---

## 7. Deliverable checklist

| Deliverable | Status | Location |
| --- | --- | --- |
| Source code, backend and frontend | Complete | `backend/`, `frontend/` |
| Reference database schema and seed | Complete | `database/schema.sql`, `backend/src/database/seed.ts` |
| Project audit | Complete | `PROJECT_AUDIT.md` |
| Manual testing plan | Complete, 96 cases | `documentation/MANUAL_TESTING_PLAN.md` |
| Test results with real evidence | Complete | `documentation/TEST_RESULTS.md` |
| Recommendation algorithm explanation | Complete | `documentation/RECOMMENDATION_ALGORITHM.md` |
| Database documentation | Complete | `documentation/DATABASE.md` |
| API reference | Complete | `documentation/API.md` |
| README with setup and troubleshooting | Complete | `README.md` |
| Postman collection and environment | Complete | `postman/` |
| Project report, DOCX and PDF | Complete, 29 chapters | `reports/` |
| Diagrams | Complete, 10 PNG | `diagrams/` |
| Screenshots | Complete, 15 PNG plus JSON evidence | `screenshots/` |
| Viva guide, DOCX and PDF | Complete, 81 Q&A | `viva-preparation/` |
| Docker Compose file | Provided, **not executed** | `docker-compose.yml` |
| CI workflow | Provided, **not executed** | `.github/workflows/ci.yml` |
| Git repository | Local history with the required identity | `.git/` |
| GitHub remote and push | **Not performed** — no credentials | Instructions in the handoff |

---

## 8. Remaining risks and limitations

| Risk | Impact | Mitigation or accepted limitation |
| --- | --- | --- |
| Docker path unverified | A reviewer using Compose may hit an environment-specific issue | Manual PostgreSQL path is fully documented and tested |
| CI workflow unverified | A YAML error would surface on first push | Workflow mirrors commands that were run locally |
| JWT in `localStorage` | Token theft if XSS occurs | Documented; production design uses httpOnly cookies |
| Local disk uploads | Not shared across instances | Single-instance academic deployment; object storage listed as future work |
| Rule-based recommendation | Cannot learn from behaviour | Weights are documented, explainable and unit tested |
| Small seed dataset | No ranking-quality measurement | Declared honestly in the report |
| No email or SMS | Users must open the app to see notifications | In-app notification centre implemented |

---

## 9. Conclusion

The audited system meets its stated functional contract on every path that could be exercised
on the available machine. Sixteen findings were recorded and all sixteen were repaired: the
code and configuration fixes were re-tested through the API suite, the builds and the browser
capture, the documentation drift was resolved by rebuilding the documents from verified facts,
and the diagram set was regenerated and visually inspected. The two environment-dependent
deliverables — Docker Compose and GitHub Actions — are provided and documented but explicitly
not claimed as tested.

The evidence base is deliberately conservative: a reviewer can re-run the API suite, the Jest
tests, both builds and the seed, and can inspect the raw JSON and screenshots that back every
number quoted in the report.

---

*Prepared by Muhammad Abdullah, 10 December 2026.*
