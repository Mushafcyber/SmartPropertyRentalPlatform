# Smart Property Rental and Community Platform

**CS-301L Full Stack Web Development Lab, Air University Islamabad**

This guide prepares you for the final viva: a ten-minute demonstration script, 81 likely
questions with defensible answers, an honest limitations sheet, and the numbers you should
be able to quote without opening the code.

**Team roles.** Mushaf Abbas Ali (242730) owned the React UI, responsive views and
integration/user testing; Muhammad Abdullah (242832) owned the NestJS backend, REST APIs,
security guards and recommendation scorer; Noman Akhtar (242748) owned the PostgreSQL
schema, ERD, constraints, seeding and QA testing.

---

## 1. The project in sixty seconds

The platform is a rental marketplace for tenants, owners and administrators. Tenants search
and filter listings, save favourites, submit enquiries, follow a community forum and ask for
personalised recommendations. Owners publish listings with uploaded images, manage incoming
enquiries and track their portfolio. Administrators manage users, moderate reported content,
inspect an audit trail and export a PDF summary. The interesting part is not CRUD: it is the
combination of role and ownership enforcement, a rule-based explainable recommender, and a
relational model that makes invalid states hard to store.

**Stack.** React 18 + Vite + React Router 6 + Bootstrap 5 + Context API on the client;
NestJS 10 + TypeORM 0.3 + PostgreSQL on the server; JWT bearer authentication with bcrypt
password hashing; Jest for unit tests and a custom Node smoke suite for the API.

**Run it.** `cd backend && npm ci && npm run seed && npm run start:dev`, then
`cd frontend && npm ci && npm run dev`. The API listens on `http://localhost:3000/api` and
the UI on `http://localhost:5173`.

**Demo accounts.** `admin@rental.test / Admin@123`, `owner@rental.test / Owner@123`,
`tenant@rental.test / Tenant@123`. Two extra accounts (`owner2@rental.test`, `tenant2@rental.test`)
exist so that cross-account security can be demonstrated live.

---

## 2. Ten-minute demonstration script

1. **Open the property list as a visitor** (`/properties`). Point out that the list loads
   without logging in, that filters cover keyword, city, rent range, type, bedrooms and
   amenities, and that pagination is server-side. Apply the city filter and show the URL
   query changing.
2. **Open one property** and read the gallery, amenities, owner card and enquiry panel.
   Explain that an anonymous visitor sees "log in to enquire" instead of a broken form.
3. **Log in as the tenant.** Show the navbar changing and the dashboard link appearing.
   Then refresh the page: the session survives because `AuthContext` restores the token and
   re-fetches `/auth/me`.
4. **Save a favourite**, open `/favourites`, and remove it. Mention the unique
   `(tenant_id, property_id)` constraint that makes this idempotent.
5. **Set preferences** (budget, city, type, bedrooms, amenities) and open
   `/recommendations`. Read one card aloud: score out of 100 plus "within budget / same city
   / matches 2 of 3 amenities" reasons. This is the strongest thirty seconds of the demo.
6. **Submit an enquiry**, then submit it again to show the `409` duplicate-pending rule.
   Show the validation error from the API rendered in the form.
7. **Log out and log in as the owner.** Show the same enquiry under "received", accept it,
   and show the tenant notification appearing after switching back. Mention that a second
   owner (`owner2@rental.test`) cannot see or change this enquiry — that is the ownership
   check, not just a role check.
8. **Try to open an admin page as the owner.** The API returns `403`; the route guard
   redirects. Explain that the UI guard is convenience and the server guard is the control.
9. **Log in as the admin.** Show live statistics, the audit log, a report being resolved, and
   the PDF export. Finish with one sentence on limitations and future work.

If time is short, steps 1, 5, 6 and 7 carry the story: discovery, intelligence, integrity,
authorisation.

---

## 3. Question bank

### 3.1 Project overview and requirements

**Q1. What is your project in one sentence?**
A full-stack rental marketplace where tenants discover and shortlist homes, owners manage
listings and enquiries, and administrators moderate the platform, with an explainable
recommendation feature that ranks listings against a tenant's saved preferences.

**Q2. Why did you choose this problem?**
Rental discovery in Pakistani cities is fragmented across Facebook groups, WhatsApp forwards
and classified portals. Listings are unstructured, duplicate often, and enquiries are handled
in chat with no status. A rental platform is also a genuinely full-stack problem: it needs
authentication, roles, ownership, relational data, file upload, search, notifications and a
ranking feature.

**Q3. Who are the actors?**
Visitors browse listings and register. Tenants search, save favourites, enquire, post in the
community and receive recommendations. Owners create and manage their own listings and
respond to enquiries. Administrators manage users, resolve reports and read the audit log.
A scheduled internal actor creates notifications and computes scores — it is not a login role.

**Q4. What are the core functional requirements?**
Registration and login with three roles; listing CRUD with images and amenities; search,
filter, sort and pagination; favourites; enquiries with an owner-driven status workflow;
tenant preferences and recommendations; community posts and comments; in-app notifications;
content reports; and an admin dashboard with statistics, audit log and PDF export.

**Q5. Which part is "intelligent"?**
The recommendation engine scores every available listing against the tenant's saved budget,
city, property type, bedroom count and amenities, and returns a 0–100 score with
human-readable reasons. It is content-based, explainable and deterministic rather than a
trained model.

**Q6. What is explicitly out of scope?**
Online payments and lease signing, email or SMS delivery, real-time chat, map search,
multi-language support, mobile apps and machine-learned ranking. Each is listed in the
limitations chapter with the reason.

**Q7. Why is this not "just CRUD"?**
Three reasons. First, business rules span entities: an enquiry must derive its owner from the
property, block a second pending enquiry, and notify the right user. Second, authorisation is
two-dimensional — role and ownership — and is enforced in services, not only guards. Third,
the recommendation feature turns stored preferences into a ranked, explained result.

**Q8. How is it different from Zameen or OLX?**
Those are commercial portals optimised for volume and paid promotion. This system is a
coherent academic implementation: a structured listing model, an explicit enquiry state
machine, a transparent recommendation formula with reasons, moderated community content and
an administrator audit trail. It does not claim to replace them.

**Q9. What would you do differently with more time?**
Add email verification and password reset, move images to object storage, add integration
tests against a disposable database in CI, and replace the rule-based scorer with a learned
ranking model trained on enquiry outcomes.

### 3.2 Architecture and technology

**Q10. Describe the architecture.**
A three-tier architecture. The presentation tier is a React single-page application served by
Vite in development. The application tier is a NestJS REST API organised by domain module.
The data tier is PostgreSQL accessed through TypeORM. Uploaded images live on the API's local
disk and are served from `/uploads/<filename>`.

**Q11. Why separate the frontend and backend?**
It enforces a single source of truth for business rules. The same API serves the browser
today and could serve a mobile client tomorrow. It also means authorisation cannot be bypassed
by editing client code, because the server re-checks every request.

**Q12. Why NestJS rather than plain Express?**
NestJS provides structure that a student project benefits from: modules with explicit
boundaries, dependency injection, decorators for routing and validation, guards for
authorisation, and a consistent exception filter. Express would have required assembling the
same conventions by hand.

**Q13. Why TypeORM?**
It maps the thirteen entities to typed classes, manages relations and cascades, and produces
parameterised SQL. It also lets me keep a hand-written reference schema in
`database/schema.sql` for examiners who want to read the DDL without reading TypeScript.

**Q14. Why PostgreSQL?**
The model needs real foreign keys, composite keys, partial unique indexes, arrays for the
preference amenity list and transactional writes. PostgreSQL provides all of these and is the
database used in the course.

**Q15. Why React with Vite?**
React's component model fits a page made of reusable cards, tables and forms. Vite gives a
fast development server and a small production build. React Router 6 handles nested layouts
and protected routes.

**Q16. Why Context API instead of Redux?**
The only genuinely global client state is authentication: the current user, the token and the
loading flag. Everything else is local to a page. Redux would add ceremony without removing
complexity.

**Q17. Trace a request from click to database.**
The component calls a function in `frontend/src/api/client.js`, which prefixes the base URL
and attaches the bearer token. NestJS routes the request to a controller, the global
`ValidationPipe` checks the DTO, guards verify the JWT and role, the service applies ownership
and business rules, and TypeORM runs parameterised SQL. The service returns a plain object,
Nest serialises it to JSON, and axios resolves it for the component. Errors follow the same
path back with a meaningful status code.

**Q18. What are the main backend modules?**
`auth`, `users`, `properties`, `amenities`, `favourites`, `enquiries`, `preferences`,
`recommendations`, `community` (posts and comments), `notifications`, `reports`, `admin` and
`health`, plus `common` for guards, decorators, pagination and shared validators.

### 3.3 Database and data model

**Q19. How many tables are there?**
Thirteen: `users`, `properties`, `property_images`, `amenities`, `property_amenities`,
`favourites`, `rental_enquiries`, `tenant_preferences`, `community_posts`, `comments`,
`notifications`, `reports` and `audit_logs`.

**Q20. What are the key relationships?**
One user owns many properties; one property has many images, amenity links, favourites and
enquiries. A tenant has at most one preference row, many favourites and many enquiries. A post
has many comments. Reports and audit logs reference their target by `(target_type, target_id)`
so both properties and posts can be moderated without nullable foreign keys.

**Q21. Why store `tenant_id` and `property_id` on an enquiry instead of an owner ID?**
The owner is a property of the listing, not of the enquiry. Deriving it through
`properties.owner_id` removes a duplicated fact that could drift if a listing changed hands.
The query joins the property when the owner's received list is built.

**Q22. How do you stop a tenant spamming the same property?**
The service checks for an existing enquiry with the same tenant, property and status
`pending` and returns `409 Conflict`. The database backs this with the partial unique index
`uq_pending_enquiry` on `(tenant_id, property_id) WHERE status = 'pending'`, so a race
condition cannot create a duplicate either.

**Q23. Why a partial index rather than a plain unique constraint?**
A tenant should be allowed to enquire again after an earlier enquiry is rejected or closed.
A plain unique constraint would forbid that forever. The partial index enforces uniqueness
only among live (pending) enquiries.

**Q24. What normal form does the schema satisfy?**
The core tables are in third normal form and the principal tables satisfy BCNF: every
non-key attribute depends on the whole key and nothing but the key. Link tables use composite
keys, and derived counts such as comment totals are computed at read time.

**Q25. What is deliberately denormalised?**
`tenant_preferences.amenity_ids` is a PostgreSQL integer array. It stores a small set of
amenity identifiers for one tenant and is read only by the scorer. The canonical catalogue
stays normalised in `amenities` and `property_amenities`; the array avoids a fourth join
table without changing the result.

**Q26. Which indexes exist and why?**
Unique indexes on `users.email`, `amenities.name`, `favourites(tenant_id, property_id)` and
`tenant_preferences.tenant_id`; the partial enquiry index above; and ordinary indexes on the
columns used by list filters — property city, type, status and rent, enquiry
tenant/property/status, notification user/read state, and audit-log creation time.

**Q27. What happens when a property is deleted?**
Dependent rows that have no meaning without the property — images, amenity links, favourites
and enquiries — are removed by cascade. The audit log keeps a record of the administrative
action because it stores the target type and ID rather than a foreign key.

### 3.4 Backend and API design

**Q28. What is the difference between a controller and a service?**
The controller describes the HTTP contract: route, method, guards, DTO and status code. The
service owns the business rules and data access. Keeping them separate means the enquiry rules
can be tested or reused without HTTP.

**Q29. How does validation work?**
Every write endpoint takes a DTO class decorated with `class-validator` rules. A global
`ValidationPipe` with `whitelist`, `forbidNonWhitelisted` and `transform` strips unknown
fields, converts query strings to numbers and returns `400` with field-level messages. The
client mirrors the same rules for fast feedback but never replaces the server check.

**Q30. What is the response envelope?**
Lists return `{ data, meta: { page, limit, total, totalPages } }`. Single resources are
returned directly, deletes return `{ message }`, and errors use the standard NestJS shape
`{ statusCode, message, error }`.

**Q31. How does pagination work?**
`page` defaults to 1 and `limit` to 10 with a maximum of 100. The service runs a filtered count
and a `skip`/`take` query in the same call, so `meta.total` and `meta.totalPages` always match
the data. The UI renders numbered pages and keeps the filters in the URL.

**Q32. Which status codes do you use and why?**
`200` for reads and updates, `201` for creation, `204` where no body is needed, `400` for
validation, `401` for missing or invalid credentials, `403` for a role or ownership denial,
`404` for a missing resource, `409` for duplicates, `413` for oversized uploads and `415` for
an unsupported media type.

**Q33. Why does the error shape matter?**
A predictable shape lets the React client show messages without guessing. `client.js` reads
`message`, which may be a string or an array, and normalises it into one string that forms and
toasts can display.

**Q34. How are roles enforced?**
A `JwtAuthGuard` validates the token and loads the user, checking that the account is still
active. A `RolesGuard` reads the `@Roles()` metadata on the route and compares it with the
user's role. Both run before the controller method.

**Q35. What about ownership, which a role guard cannot express?**
The service loads the row and compares `property.ownerId` or `enquiry.ownerId` with the
authenticated user. A mismatch throws `403`. This matters because two owners share the same
role but must not see each other's data; the smoke suite proves it with `owner2@rental.test`.

**Q36. How is the seed safe to re-run?**
It runs inside a transaction. If users already exist it logs a message and exits without
inserting, so running `npm run seed` twice does not duplicate data. A failure rolls back the
whole operation, leaving the database unchanged.

### 3.5 Security

**Q37. How does authentication work?**
Registration hashes the password with bcrypt at cost 10 and stores the user. Login compares
the hash and, on success, signs a JWT with `{ sub, email, role }` that expires in one day by
default. The client sends it as `Authorization: Bearer <token>` and the guard verifies the
signature and expiry on every protected request.

**Q38. Why not put the whole user in the token?**
Tokens are readable by anyone holding them, and stale claims are dangerous. The token carries
only the identifier, email and role; the guard reloads the user so a deactivated account or a
changed role takes effect immediately.

**Q39. Where is the token stored, and what is the risk?**
In `localStorage`. It survives a refresh, which makes the demo reliable, but JavaScript can
read it, so a successful XSS could steal it. The production answer is an httpOnly, secure,
same-site cookie with CSRF protection and refresh-token rotation.

**Q40. How are passwords protected?**
Only bcrypt hashes are stored, never plaintext. Password fields are excluded from every
response; user lists and property owner cards expose only ID, name and email. Validation
allows 6–72 characters, matching the hashing limit.

**Q41. How do you prevent privilege escalation?**
Role changes are restricted to administrators through `PATCH /users/:id/role`, and the
registration DTO does not accept a role at all — a new account is always a tenant unless the
seed creates it. The guard also reloads the user, so editing a token payload cannot promote
anyone without a valid signature.

**Q42. How are uploads validated?**
The endpoint requires authentication and an owner role. The file must be JPEG, PNG or WebP by
extension, MIME type and magic bytes, and no larger than 2 MB. The magic-byte check catches a
script renamed to `.png`. If any step fails, the temporary file is deleted so no orphan
remains.

**Q43. What about SQL injection and XSS?**
TypeORM passes values as bound parameters, and DTOs whitelist field names, so injection has no
obvious route. React escapes text by default, so user content in posts and comments cannot
inject HTML. A production review would still add a content-security policy and sanitise any
future rich-text field.

**Q44. What is the CORS policy?**
The allowed origins come from `CORS_ORIGIN`, defaulting to the Vite dev server on
`localhost:5173` and `127.0.0.1:5173`. The smoke suite checks that a preflight from the allowed
origin succeeds and that the response carries the header.

**Q45. What would production security add?**
HTTPS only, httpOnly cookies, rate limiting on login and registration, account lockout,
email verification, password reset with single-use tokens, structured security logging,
dependency scanning and a CSP. Each is listed in the report's security chapter.

### 3.6 Frontend and user experience

**Q46. How is routing organised?**
React Router declares public routes (home, properties, details, login, register) and a
protected layout that checks authentication before rendering. Admin routes add a role check.
Unknown paths render a 404 page. Route changes do not reload the page.

**Q47. How does the session survive a refresh?**
`AuthContext` reads the token from `localStorage` on mount, sets the axios header and calls
`GET /auth/me`. If the call succeeds the user is restored; if it fails with `401` the token is
discarded. A loading state prevents protected pages flashing before the check finishes.

**Q48. Are protected routes secure?**
They are a convenience, not a control. Anyone can edit client state, so the server remains
authoritative: every protected endpoint verifies the JWT and role again. The route guard only
avoids showing a page that would fail anyway.

**Q49. Explain the live validation behaviour.**
A field validates when it loses focus, and from then on every keystroke. Submitting validates
untouched fields too. This avoids shouting at a user who has typed one character, while still
giving immediate feedback once an error has been shown. Errors are linked to inputs with
`aria-describedby` and `aria-invalid`.

**Q50. How are API errors shown?**
Axios errors are normalised in `client.js`. Forms show field-level messages when the server
returns them and a summary alert otherwise. A `401` triggers logout; a `403` shows a
permission message rather than pretending the page does not exist.

**Q51. How is the UI responsive?**
Bootstrap's grid, cards and offcanvas provide the base. Custom CSS adds breakpoints for the
navbar, property grid and dashboards. The property list collapses filters into an offcanvas on
mobile and switches cards to a single column, verified with a 390 px screenshot.

**Q52. What accessibility measures are included?**
Semantic landmarks, labelled form controls, visible focus states, `aria-invalid` and
`aria-describedby` on errors, keyboard-reachable buttons, alt text on images and colour
contrast checked against WCAG AA for body text. The report documents the remaining gaps.

**Q53. How do you keep the UI consistent after a mutation?**
After a create, update or delete, the page either updates local state from the response or
re-fetches the list. The auth context updates the user after a profile change. Because the
server returns the canonical object, the UI does not invent fields.

### 3.7 The recommendation feature

**Q54. Explain the algorithm.**
For a tenant with preferences, the service loads every available listing and scores it.
Budget contributes up to 30 points, city 20, property type 15, bedrooms 15 and amenities 20,
for a maximum of 100. Each contribution is added to a running total, clamped to 0–100 and
rounded. Listings are sorted by score and the top results are returned with reasons.

**Q55. Why those weights?**
Budget is the strongest constraint in rental search, so it carries 30. Location is the next
most common deal-breaker at 20. Type and size are strong preferences but often flexible, so
they share 15 each. Amenities matter but are usually negotiable, so 20 is split across the
requested set. The weights are constants in one file, which makes them easy to defend and
easy to change.

**Q56. Give the exact budget and bedroom formulas.**
If the rent is at or below the maximum budget, budget earns the full 30. Above it, the score
is `round(30 × (1 − (rent − budget) / budget))`, floored at zero, so a listing at twice the
budget earns nothing. Bedrooms earn 15 for an exact match and 8 for a difference of one,
because a spare room is a preference rather than a failure.

**Q57. What if the tenant has no preferences?**
The recommendations page shows an empty state with a link to the preference form. There is no
silent fallback to "all listings" because that would look like a recommendation when it is
not. The API returns an empty result with a clear message.

**Q58. How are ties broken?**
By listing ID descending, so the newest listing appears first when two scores are equal. The
comparator also uses score descending, which makes the order deterministic and keeps the Jest
tests stable.

**Q59. Why call this intelligent rather than filtering?**
Filtering answers "does it match?". Scoring answers "how well does it match, and why?", ranks
the whole candidate set, and explains each result. The weights encode domain judgement, and
the output is reproducible and auditable. It is not machine learning, and the report says so
plainly.

**Q60. How is it tested?**
Seven Jest unit tests cover a perfect match, case-insensitive city matching, an over-budget
penalty, a one-bedroom difference, partial amenity matches, the zero floor and the 100-point
cap. The API smoke suite additionally checks the endpoint returns ranked data for the seeded
tenant and an empty result without preferences.

**Q61. How would you improve it?**
Learn weights from enquiry and acceptance data, add distance to a preferred area, penalise
stale listings, support multiple preferred cities, and measure ranking quality with
precision@k once real usage exists.

### 3.8 Testing and quality

**Q62. What levels of testing did you use?**
Unit tests for the scoring function, an automated API suite of 71 checks, scripted browser
captures of 15 screens, and a manual test plan covering forms, permissions, uploads and
recovery scenarios.

**Q63. What did the API suite cover?**
Health, registration and login, JWT expiry and malformed tokens, profile and role changes,
property CRUD, filters and pagination, image upload including spoofing and oversize files,
favourites, the enquiry workflow and the duplicate rule, preferences, recommendations,
community and moderation, notifications, reports, admin statistics, audit log, PDF export,
404 handling and CORS.

**Q64. How did you test authorisation?**
Every protected route was called with no token, a tenant token, an owner token and an admin
token. Ownership was tested with a second owner and a second tenant. The suite asserts `401`,
`403` and successful cases explicitly rather than assuming a happy path proves security.

**Q65. How did you test validation?**
Boundary and hostile inputs: empty names, placeholder names such as "Anonymous" and
"Test User", repeated-letter and consonant mash names, short and long passwords, lower-case
and untrimmed emails, missing fields, wrong types and unexpected extra fields.

**Q66. How did you test the UI?**
A Puppeteer script logged in as each role, visited thirteen screens, captured full-page
screenshots and recorded console errors, page errors and failed requests. A separate run
typed invalid values into the register and login forms and captured the live error messages.

**Q67. What defects did testing find?**
Placeholder names were accepted; validation only ran on submit; CORS was hard-coded; a
missing JWT secret could start in production; uploads trusted the extension; duplicate
enquiries were possible under a race; the seed was not transactional; and the enquiry status
endpoint allowed an invalid transition. All were fixed and re-tested.

**Q68. What was not tested, and why?**
Docker Compose, because Docker is not installed on the machine, and the GitHub push, because
no authenticated remote was available. Both are marked "not executed" in the test results
rather than claimed as passing. A clean install, build and fresh database were tested
directly.

**Q69. How reproducible are the tests?**
The API suite creates its own users and listings with timestamped emails, and resets state
where needed, so it can run repeatedly against a disposable database. The commands, database
name and observed results are recorded in `documentation/TEST_RESULTS.md` with the raw JSON
artifact.

### 3.9 Environment, deployment and process

**Q70. How do you run the project from scratch?**
Install Node 20 or newer and PostgreSQL, create the database, copy `.env.example` to `.env`,
run `npm ci` in `backend` and `frontend`, run `npm run seed` once, then start the API and the
dev server. The README lists the exact commands and the expected output.

**Q71. What does `docker-compose.yml` provide, and did you run it?**
It defines a PostgreSQL service with a named volume and a health check so the API can wait for
the database. Docker was not installed on the development machine, so the file is provided
but marked as not executed. The manual PostgreSQL path was tested instead.

**Q72. What does the CI workflow do?**
It installs dependencies with `npm ci`, builds the backend and frontend, runs the Jest tests
and starts a PostgreSQL service for the API job. It is written for GitHub Actions but was not
executed because the repository was not pushed.

**Q73. Which environment variables are required?**
`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`,
`JWT_EXPIRES_IN`, `PORT` and `CORS_ORIGIN` for the API; `VITE_API_URL` for the client. The
`.env.example` files document each one with a safe default.

**Q74. What happens if the database is down when the API starts?**
TypeORM retries the connection a configurable number of times with a delay, then fails with a
clear message. This handles the common case of starting the API before PostgreSQL is ready.

**Q75. How would you deploy this to production?**
Build the client to static files and serve them from a CDN or Nginx, run the API behind a
reverse proxy with HTTPS, use a managed PostgreSQL with backups, move uploads to S3-compatible
storage, set a strong `JWT_SECRET`, restrict `CORS_ORIGIN`, and add logging and monitoring.

**Q76. What are the biggest limitations?**
Rule-based recommendations rather than learned ranking, a small seeded dataset, local disk
storage, token in `localStorage`, in-app notifications only, no payments or lease workflow, and
no map search.

**Q77. What did you learn?**
That authorisation must be enforced where the data is read, not only at the route; that
explainability is a design constraint rather than a post-processing step; that a clean data
model removes whole classes of bugs; and that tests are what turn "it works on my machine"
into a claim you can defend.

**Q78. If you had two more weeks, what comes first?**
Email verification and password reset, because they are the most obvious missing account
features, followed by object storage for images and a CI job that runs the API suite against
a disposable database.

**Q79. Why is the report 29 chapters?**
The course requires a full project report: introduction, requirements, feasibility,
architecture, design models, implementation, testing, results and appendices. Splitting the
design material into dedicated chapters for data flow, ERD, database and normalisation keeps
each model readable and gives each diagram a proper explanation.

**Q80. How did you use AI tools, and how did you verify their output?**
AI assistance was used for drafting documentation and for reviewing code, but every change
was checked against the running system: builds, the 71-check API suite, Jest, and browser
captures. Nothing in the report claims a feature or result that was not observed.

**Q81. What would break first at ten thousand users?**
The single API instance and local image disk. Database reads would survive longest because
the common filters are indexed; the first fixes would be horizontal API scaling, object
storage and a read replica, followed by caching the recommendation candidates.

---

## 4. Honest limitations sheet

Say these plainly if asked. Examiners reward candour more than inflated claims.

| Area | Limitation | Consequence |
| --- | --- | --- |
| Recommendation | Fixed rule-based weights, no learning | Cannot adapt to real behaviour |
| Data | Eight seeded listings | No statistical evaluation of ranking quality |
| Storage | Images on the API's local disk | Does not scale across instances |
| Auth | JWT in `localStorage` | Readable by JavaScript if XSS occurs |
| Notifications | In-app only | No email or SMS delivery |
| Payments | Not implemented | Platform supports discovery, not transactions |
| Docker | Compose file provided but not executed | Container path unverified locally |
| Repository | Local Git history only | No remote push without credentials |

---

## 5. Numbers to remember

| Fact | Value |
| --- | --- |
| Database tables | 13 |
| API endpoints | 45 (see Appendix A of the report) |
| Automated API checks | 71, all passing |
| Jest recommendation tests | 7, all passing |
| Seeded users / listings / enquiries | 5 / 8 / 2 |
| Recommendation weights | budget 30, city 20, type 15, bedrooms 15, amenities 20 |
| Bedroom one-step score | 8 of 15 |
| JWT lifetime | 1 day (configurable) |
| Password hashing | bcrypt, cost 10 |
| Upload limit | 2 MB, JPEG/PNG/WebP only |
| Default page size | 10, maximum 100 |
| Enquiry states | pending → accepted / rejected → closed |
| Recommendation score range | 0–100 |

---

## 6. If the demo goes wrong

- **Blank property list.** The database is probably empty; run `npm run seed` in `backend`
  and refresh. Seeding is safe to re-run because it skips when users exist.
- **`401` immediately after login.** Check that the API is on port 3000 and that
  `VITE_API_URL` points to `/api`. A stale token is cleared by logging out and back in.
- **Images not loading.** Confirm the API is running, because `/uploads` is served by the API,
  not by Vite.
- **`ECONNREFUSED` on startup.** PostgreSQL is not running or the `.env` credentials are
  wrong. The API retries and then reports the failure clearly.
- **Port already in use.** Stop the previous API or dev server, or change `PORT` and
  `VITE_API_URL` together.
- **Recommendations empty.** Log in as `tenant@rental.test` and save preferences first; the
  page explains this rather than showing unrelated listings.

---

*Prepared for the CS-301L final viva. All figures in this guide come from the submitted
source code and the recorded test artifacts.*
