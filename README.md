# Smart Property Rental and Community Platform

A full-stack rental marketplace with an explainable property-recommendation module,
role-based dashboards and a community forum. Built for the **Full Stack Web Development
Lab (CS-301L)** course project.

**Team:** Mushaf Abbas Ali (242730), Muhammad Abdullah (242832), Noman Akhtar (242748)
**Stack:** React 18 + Vite + React Router 6 + Bootstrap 5 + Axios · NestJS 10 + TypeORM 0.3 + PostgreSQL · JWT + Passport

> **New to the project?** Follow the quick start below, then read
> [`documentation/TEST_RESULTS.md`](documentation/TEST_RESULTS.md) to see what was verified.

| Layer | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| REST API | http://localhost:3000/api |
| Uploaded images | http://localhost:3000/uploads/<filename> |
| Health check | http://localhost:3000/api/health |

## Features

- **Authentication & roles** — register as tenant or owner, JWT login, profile updates, admin role/status management.
- **Listings** — owners create, edit, publish/deactivate and delete their own properties; image uploads validated by type and size; public search by text, city, rent range, type, bedrooms, amenities and sort order.
- **Tenant workflow** — favourites, rental enquiries, in-app notifications, preference-based recommendations with scores and human-readable reasons.
- **Recommendation engine** — weighted, explainable scoring over budget (30), city (20), type (15), bedrooms (15) and amenities (20).
- **Community** — public posts and comments; authors/admins can delete posts; users can report properties or posts.
- **Admin** — platform statistics, user management, reports queue, audit log and downloadable PDF summary report.
- **Responsive UI** — Bootstrap 5, mobile-first cards, accessible labels, loading/empty/error states.

## Project structure

```
.
├── README.md                full project documentation
├── PROJECT_AUDIT.md         audit findings, repairs and verification record
├── backend/                 NestJS REST API
│   ├── src/
│   │   ├── auth/            register, login, JWT strategy
│   │   ├── users/           profile + admin user management
│   │   ├── properties/      CRUD, search, images, serializers
│   │   ├── amenities/       amenity catalogue
│   │   ├── favourites/      tenant saved listings
│   │   ├── enquiries/       tenant → owner enquiries
│   │   ├── recommendations/ preferences + scoring engine (unit tested)
│   │   ├── community/       posts + comments
│   │   ├── notifications/   in-app notifications
│   │   ├── reports/         moderation reports
│   │   ├── admin/           stats, audit log, PDF export
│   │   ├── audit/           audit logger
│   │   ├── common/          guards, decorators, pagination, uploads
│   │   ├── database/        data source + seed script
│   │   └── entities/        13 TypeORM entities
│   └── .env.example
├── frontend/                React SPA
│   └── src/
│       ├── api/client.js    axios instance, token injection, asset URLs
│       ├── context/         AuthContext (Context API)
│       ├── components/      layout, route guard, cards, pagination…
│       └── pages/           24 route pages
├── database/
│   ├── schema.sql           reference PostgreSQL DDL
│   └── README.md            database setup and design notes
├── documentation/
│   ├── API.md               endpoint reference with examples
│   ├── DATABASE.md          schema, relationships, indexes, seed counts
│   ├── MANUAL_TESTING_PLAN.md   96 reviewer cases
│   ├── TEST_RESULTS.md      executed tests and real evidence
│   ├── RECOMMENDATION_ALGORITHM.md   weights, formulas, worked example
│   ├── GIT_SETUP.md         local commit and GitHub push instructions
│   ├── TESTING.md           earlier manual/API notes
│   ├── report-source.md     report source used to build the DOCX/PDF
│   ├── test-artifacts/      raw API results JSON
│   └── scripts/             smoke suite, diagram and document builders
├── diagrams/                10 report diagrams (PNG)
├── screenshots/             15 UI screenshots + console JSON
├── reports/                 project report DOCX and PDF (29 chapters)
├── viva-preparation/        viva guide DOCX and PDF (81 Q&A)
├── postman/                 collection and environment
├── docker-compose.yml       PostgreSQL service (not executed in this environment)
└── .github/workflows/ci.yml GitHub Actions CI
```

## Prerequisites

- Node.js 20 or newer (tested on Node 24.22.0; `engines` requires `>=20`)
- npm 10+
- PostgreSQL 14+ running locally (tested on PostgreSQL 18)
- Git (optional, for CI)

## Quick start

### 1. Database

Option A — plain PostgreSQL:

```bash
# create an empty database (password prompt)
createdb -U postgres smart_rental
# or: psql -U postgres -c "CREATE DATABASE smart_rental;"
```

Option B — Docker Compose (provided, **not executed in the build environment** because
Docker is not installed there):

```bash
docker compose up -d          # PostgreSQL 16 on port 5432 with a named volume
docker compose ps             # wait for "healthy"
```

Both options expect the credentials in `backend/.env` to match; edit `DB_PASS` if your local
PostgreSQL password differs. To apply the reference DDL instead of letting TypeORM create the
tables, run `psql -U postgres -d smart_rental -f database/schema.sql` and set
`DB_SYNCHRONIZE=false`.

### 2. Backend

```bash
cd backend
copy .env.example .env        # Windows; use cp on macOS/Linux
npm install
npm run seed                  # demo users, listings, posts, reports
npm run start:dev             # http://localhost:3000/api
```

Default `.env` (edit `DB_PASS` if your local postgres password differs):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=smart_rental
DB_SYNCHRONIZE=true
JWT_SECRET=smart-rental-lab-dev-secret-change-before-deployment
JWT_EXPIRES_IN=1d
UPLOAD_DIR=uploads
```

`DB_SYNCHRONIZE=true` lets TypeORM create the tables on first run. For a manual
schema, apply `database/schema.sql` and set `DB_SYNCHRONIZE=false` (see
`database/README.md`).

### 3. Frontend

```bash
cd frontend
copy .env.example .env        # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev                   # http://localhost:5173
```

Open http://localhost:5173 and sign in with a demo account.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@rental.test` | `Admin@123` |
| Owner | `owner@rental.test` | `Owner@123` |
| Owner 2 | `owner2@rental.test` | `Owner@123` |
| Tenant | `tenant@rental.test` | `Tenant@123` |
| Tenant 2 | `tenant2@rental.test` | `Tenant@123` |

## Build and test

```bash
# backend
cd backend
npm run build                 # nest build → dist/
npm test                      # Jest unit tests (recommendation scorer, 7 tests)
npm run start:prod            # run compiled API

# frontend
cd frontend
npm run build                 # vite build → dist/
npm run preview               # serve production build
```

## API at a glance

Full request/response documentation: [`documentation/API.md`](documentation/API.md).
Importable collection: [`postman/SmartRental.postman_collection.json`](postman/).

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Any authenticated user |
| GET/PATCH | `/api/users/profile` | Authenticated |
| GET | `/api/users` | Admin |
| PATCH | `/api/users/:id/role`, `/api/users/:id/status` | Admin |
| GET | `/api/properties` | Public |
| GET | `/api/properties/:id` | Public |
| GET | `/api/properties/mine` | Owner |
| POST/PATCH/DELETE | `/api/properties`, `/api/properties/:id` | Owner (admin may delete) |
| POST/DELETE | `/api/properties/:id/images[/:imageId]` | Owner |
| GET | `/api/amenities` | Public |
| GET | `/api/favourites`; POST/DELETE `/api/favourites/:propertyId` | Tenant |
| POST | `/api/enquiries` | Tenant |
| GET | `/api/enquiries/mine` | Tenant |
| GET | `/api/enquiries/received` | Owner |
| PATCH | `/api/enquiries/:id/status` | Owner |
| GET/PUT | `/api/preferences` | Tenant |
| GET | `/api/recommendations` | Tenant |
| GET | `/api/posts`, `/api/posts/:id` | Public |
| POST | `/api/posts`, `/api/posts/:id/comments` | Authenticated |
| DELETE | `/api/posts/:id` | Author or admin |
| GET/PATCH | `/api/notifications`, `/api/notifications/:id/read`, `/api/notifications/read-all` | Authenticated |
| POST | `/api/reports` | Authenticated |
| GET/PATCH | `/api/reports`, `/api/reports/:id` | Admin |
| GET | `/api/admin/stats`, `/api/admin/audit-logs`, `/api/admin/report/pdf` | Admin |

Successful list responses use:

```json
{ "data": [], "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
```

Single resources are returned as plain objects. Errors use NestJS's default shape:

```json
{ "statusCode": 400, "message": ["email must be an email"], "error": "Bad Request" }
```

## Security highlights

- Passwords hashed with bcrypt (10 rounds); `password_hash` is `select: false`.
- JWT payload `{ sub, email, role }`, Bearer token, 1-day expiry by default.
- Global `JwtAuthGuard` (all routes protected unless `@Public()`) and `RolesGuard` (`@Roles(...)`).
- DTO validation with `ValidationPipe({ whitelist: true, transform: true })` rejects unknown fields and wrong types.
- Ownership checks on property edits, images, enquiries and post deletion.
- Upload filter accepts only JPG/PNG/WEBP, max 2 MB per file, 10 files per request, UUID filenames.
- Admin actions written to `audit_logs`; users notified on role/status/enquiry/report changes.
- Protected React routes via `<ProtectedRoute roles={[...]}>`; 401 clears the stored token, 403 shows a dedicated page.

## Testing

See [`documentation/TEST_RESULTS.md`](documentation/TEST_RESULTS.md) for the executed tests
and [`documentation/MANUAL_TESTING_PLAN.md`](documentation/MANUAL_TESTING_PLAN.md) for the
96-case reviewer plan. Highlights from the recorded run:

- `npm test` — **7/7** recommendation-scoring unit tests pass.
- Backend and frontend production builds pass.
- API smoke suite — **71/71 checks pass (100%)** against a fresh disposable database;
  raw results in `documentation/test-artifacts/api-test-results.json`.
- Browser capture — 13 screens with **zero console errors, zero page errors and zero failed
  requests**; two additional screenshots show live validation.
- Fresh `npm ci` → build → seed → API smoke test reproduced in the handoff folder.

**Not executed in this environment:** `docker compose up` (Docker not installed) and the
GitHub Actions workflow (no authenticated remote). Both files are provided and marked as
untested in the results document.

## CI

`.github/workflows/ci.yml` runs on every push and pull request:

1. **Backend** — PostgreSQL 16 service, `npm ci`, `npm run build`, `npm test`.
2. **Frontend** — `npm ci`, `npm run build`.

## Git and GitHub

The handoff folder is already a Git repository with one commit authored as
`MuhammadAbdullah32 <ma6836174@gmail.com>`. No remote repository was created because the
build environment had no GitHub credentials; [`documentation/GIT_SETUP.md`](documentation/GIT_SETUP.md)
contains the exact commands to create a private repository and push, and to watch the first
CI run.

## Assumptions

1. Single-tenant deployment; one owner owns a listing and one preference record exists per tenant.
2. Rental prices are whole PKR amounts per month; no currency conversion is implemented.
3. Registration is limited to `tenant` and `owner`; admin accounts are seeded or promoted by an admin.
4. `GET /properties` returns all statuses because the contract does not define a public status filter; clients may filter visually.
5. The `bedrooms` filter means “at least this many bedrooms”.
6. Amenities are a fixed catalogue managed by the seed; no admin CRUD for amenities was requested.
7. Uploaded files live on local disk under `backend/uploads`; production object storage is out of scope.
8. `GET /preferences` returns 404 until the tenant saves preferences; `GET /recommendations` returns 400 in that state.
9. Recommendation scores are explainable rule-based weights, not a trained ML model.
10. No real payments, lease signing, identity verification, email or SMS delivery is included.
11. JWT is stored in `localStorage` for the lab demo; production would prefer httpOnly cookies.
12. The API is consumed by a single SPA origin (`http://localhost:5173`), configured in CORS.
13. Dates are ISO-8601 strings; IDs are integers; JSON keys are camelCase.
14. `DB_SYNCHRONIZE=true` is used for first-run convenience; `schema.sql` is the reviewable alternative.
15. The project is a three-member team submission; Section 23.1 of the report records each member's primary implementation and verification role.

## Documentation

- [`PROJECT_AUDIT.md`](PROJECT_AUDIT.md) — audit method, findings, repairs and verification
- [`documentation/API.md`](documentation/API.md) — complete API reference
- [`documentation/DATABASE.md`](documentation/DATABASE.md) — schema, relationships, indexes, seed counts
- [`documentation/MANUAL_TESTING_PLAN.md`](documentation/MANUAL_TESTING_PLAN.md) — 96 reviewer cases
- [`documentation/TEST_RESULTS.md`](documentation/TEST_RESULTS.md) — executed tests and evidence
- [`documentation/RECOMMENDATION_ALGORITHM.md`](documentation/RECOMMENDATION_ALGORITHM.md) — weights, formulas, worked example
- [`documentation/TESTING.md`](documentation/TESTING.md) — earlier manual/API notes
- [`reports/Smart_Property_Rental_Project_Report.pdf`](reports/) — 29-chapter project report (DOCX and PDF)
- [`viva-preparation/Smart_Property_Rental_Viva_Guide.pdf`](viva-preparation/) — 81-question viva guide
- [`diagrams/`](diagrams/) — architecture, use case, DFD, ERD, sequence, activity, state, deployment and recommendation figures
- [`screenshots/`](screenshots/) — real UI captures for every major screen
- [`postman/`](postman/) — importable collection and environment

## Contract notes

The implementation keeps every contract name, route, payload shape and status code.
Two small specification gaps were resolved as documented above: preference retrieval
before creation (404) and recommendation generation without preferences (400). The
amenities endpoint returns the contract’s list envelope so every collection has the
same `{data, meta}` shape.
