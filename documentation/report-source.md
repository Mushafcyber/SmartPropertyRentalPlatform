# Smart Property Rental and Community Platform

## Project Report

**A full-stack rental marketplace with an explainable property recommendation feature**

Mushaf Abbas Ali, Muhammad Abdullah and Noman Akhtar — CS-301L Full Stack Web Development Lab, Air University Islamabad

### 2. Abstract

Finding a suitable rental property usually means scanning dozens of unrelated listings
across social-media groups and classified sites, comparing rent, location, size and
amenities by hand. Owners face the opposite problem: their listings are buried in noisy
feeds and enquiries arrive through scattered channels. The Smart Property Rental and
Community Platform addresses both sides with a single responsive web application for
tenants, owners and administrators.

The system is implemented with React 18, Vite, React Router 6, Bootstrap 5 and the
Context API on the frontend, and NestJS 10, TypeORM 0.3 and PostgreSQL on the backend.
JWT authentication, bcrypt password hashing and role-based guards protect every
restricted operation. Tenants can search and filter listings, save favourites, submit
rental enquiries, receive notifications, discuss local topics in a community forum and
request personalised recommendations. Owners manage their own listings, upload validated
images and update enquiry statuses. Administrators manage users, review reported content,
inspect an audit trail and export a PDF activity summary.

The intelligent component is an explainable content-based recommender. It scores every
available listing against the tenant's saved budget, city, property type, bedroom count
and amenities, then returns a ranked list with a 0–100 match score and human-readable
reasons. The result is a complete, testable full-stack platform that demonstrates secure
role-based design, relational data modelling, REST API engineering and a meaningful
intelligent feature rather than an isolated AI demonstration.

---

---

### 3. Introduction

#### 3.1 Background

Rental discovery in Pakistani cities is fragmented. Listings appear in Facebook groups,
WhatsApp forwards, newspaper adverts and several property portals with inconsistent
details. Tenants repeatedly answer the same questions, visit properties that do not match
their budget, and have no easy way to compare options. Owners, especially individuals
with one or two properties, lack affordable tools for publishing structured listings,
tracking enquiries and building trust.

A rental platform is a natural full-stack problem: it combines authentication,
role-specific workflows, relational data, file uploads, search, notifications,
moderation and an intelligent ranking feature. It is also socially useful because better
matching reduces wasted visits and helps tenants make informed decisions.

#### 3.2 Problem Statement

The current manual approach is inefficient and unreliable:

- Listings are unstructured, duplicated and often outdated.
- Tenants cannot filter consistently by rent, city, type, bedrooms and amenities.
- There is no shared enquiry history between tenant and owner.
- Owners have no simple way to mark a property rented or inactive.
- Recommendations, when they exist, are opaque advertisements rather than explanations
  of why a listing fits the tenant's stated needs.
- Community knowledge about areas, utilities and landlords is scattered and unmoderated.

Existing portals address parts of this problem but usually optimise for agencies and paid
promotion. A lightweight, transparent, role-based academic implementation demonstrates
how the complete workflow can be built with an open-source stack.

#### 3.3 Proposed Solution

The proposed system is a three-role web platform:

- **Tenants** register, maintain a profile, search listings, save favourites, send
  enquiries, track their status, post in the community, receive notifications and get
  ranked recommendations.
- **Owners** publish and maintain listings, upload images, review received enquiries and
  update their status.
- **Administrators** manage accounts and roles, review reported listings/posts, inspect
  audit logs and export a platform report.

The backend exposes a versionless REST API under `/api`. React consumes it with Axios and
stores the JWT in the browser for the lab demonstration. PostgreSQL stores all persistent
state through TypeORM entities. Uploaded images are served statically from `/uploads`.

#### 3.4 Objectives

1. Develop a responsive web platform for rental discovery and community interaction.
2. Implement secure registration, login and JWT-based authentication.
3. Enforce tenant, owner and administrator permissions on both API and UI.
4. Provide complete property listing CRUD with validated image uploads.
5. Implement multi-criteria search, sorting and pagination.
6. Support favourites, rental enquiries, notifications and moderation.
7. Design a normalized PostgreSQL schema with integrity constraints.
8. Build an explainable preference-based recommendation module.
9. Test the system at unit, API, security and UI levels.
10. Prepare reproducible setup, API documentation, a Postman collection and CI.

#### 3.5 Scope

**Included:** account management, role-based dashboards, property CRUD, image upload,
search/filter/sort/pagination, property details, favourites, enquiries, community posts
and comments, notifications, reports and moderation, audit logs, statistics, PDF export,
recommendation scoring, responsive UI, API documentation, seed data and CI configuration.

**Excluded:** real payments, digital lease signing, identity verification, email/SMS
delivery, live chat, map integration, external property feeds, native mobile apps,
trained machine-learning models and production cloud infrastructure.

#### 3.6 Target Users

| User | Needs | Permissions |
| --- | --- | --- |
| Tenant | Find and compare rentals, contact owners, save options, get recommendations | Public browsing, own profile, favourites, own enquiries, preferences, recommendations, create posts/comments/reports |
| Owner | Advertise properties and manage enquiries | Owner dashboard, own listing CRUD, image management, received enquiries, posts/comments/reports |
| Administrator | Keep the platform safe and healthy | User list, role/status changes, reports, stats, audit logs, PDF export, post deletion |

---

---

### 4. Existing System and Related Solutions

#### 4.1 Existing solutions

**Zameen.com** is a large Pakistani property portal with extensive listings, agency
profiles, maps and paid promotion. It is comprehensive but agency-oriented: individual
owners compete with promoted listings, recommendation explanations are limited, and
there is no lightweight community discussion tied to rental questions.

**OLX Pakistan** is a general classifieds marketplace. It has strong reach and free
listings but weak rental-specific structure: categories are broad, enquiry handling is
chat-based, there is no structured preference matching, and moderation is largely
reactive.

**Facebook rental groups** are widely used because they are free and local. However,
posts are unstructured, search is poor, duplicates are common, there is no status
lifecycle, and personal contact details are exposed publicly. There is no audit trail or
role model.

#### 4.2 Comparison

| Feature | Zameen.com | OLX Pakistan | Facebook groups | Proposed system |
| --- | --- | --- | --- | --- |
| Structured rental listings | Yes | Partial | No | Yes |
| Role-based accounts | Agency/owner | General | No | Tenant / owner / admin |
| Rent, city, type, bedroom, amenity filters | Yes | Partial | No | Yes |
| Enquiry lifecycle | Partial | Chat | Comments | Pending / accepted / rejected / closed |
| Favourites | Yes | Yes | Saved posts | Yes |
| Explainable recommendations | Limited | No | No | Yes, with score and reasons |
| Community discussion | No | No | Yes, unstructured | Moderated posts and comments |
| Admin audit trail | Unknown | Unknown | No | Yes |
| PDF platform report | No | No | No | Yes |
| Open, inspectable implementation | No | No | No | Yes (academic) |

#### 4.3 Remaining problems and improvement

The proposed system improves on these solutions by combining rental-specific structure
with transparent recommendation logic and a lightweight community. It does not attempt to
replace commercial portals; it demonstrates a coherent, secure and explainable workflow
that is appropriate for individual owners and students. The main differentiators are the
enquiry state machine, the explicit preference model, reason strings attached to every
recommendation, and administrator accountability through audit logs.

---

---

### 5. Requirement Analysis

#### 5.1 Functional Requirements

| ID | Requirement | Description | Implementation |
| --- | --- | --- | --- |
| FR-01 | User registration | Register with name, email, password and an authorised role (tenant or owner) | `POST /api/auth/register`, `RegisterDto`, bcrypt hash, unique email |
| FR-02 | Login and logout | Authenticate and access role-appropriate features using JWT | `POST /api/auth/login`, `GET /api/auth/me`; client logout clears token |
| FR-03 | Profile management | Users view and update permitted profile information | `GET/PATCH /api/users/profile`; name, email, password change |
| FR-04 | Property listing management | Owners create, edit, publish, deactivate and delete their own listings | Owner endpoints under `/api/properties`; status `available/rented/inactive` |
| FR-05 | Property image upload | Owners upload validated images | `POST /api/properties/:id/images`; JPG/PNG/WEBP, 2 MB, 10 files |
| FR-06 | Search and filtering | Search by location, rent range, type, bedrooms and amenities | `GET /api/properties` with `q`, `city`, `minRent`, `maxRent`, `type`, `bedrooms`, `amenities` |
| FR-07 | Property details and favourites | View details and save/remove favourites | `GET /api/properties/:id`, `/api/favourites` |
| FR-08 | Rental enquiries | Tenants submit; owners view and update status | `/api/enquiries`, `/mine`, `/received`, `/:id/status` |
| FR-09 | Recommendation | Rank available listings by tenant preferences | `GET /api/recommendations`; weighted explainable scoring |
| FR-10 | Community posts | Authenticated users create, view and comment on posts | `/api/posts`, `/api/posts/:id/comments` |
| FR-11 | Moderation | Admins review reported listings/posts and act | `/api/reports`, admin status update; property/post deletion |
| FR-12 | Notifications | In-app alerts for relevant updates | `/api/notifications`; created on enquiry, comment, report, account changes |
| FR-13 | Search and pagination | Lists support sorting, filtering and pagination | Shared `{data, meta}` envelope, DTO-validated `page`/`limit` |
| FR-14 | Admin dashboard | Manage users and view activity summaries | `/api/admin/stats`, `/admin/audit-logs`, `/admin/report/pdf`; user management |

#### 5.2 Non-Functional Requirements

| ID | Quality | Requirement | How it is addressed |
| --- | --- | --- | --- |
| NFR-01 | Performance | Common API requests within an acceptable time | Indexed filters, paginated queries, eager relation loading, measured 8–80 ms locally |
| NFR-02 | Security | Passwords hashed; protected endpoints enforce auth, roles and validation | bcrypt, JWT guard, roles guard, ownership checks, DTO validation, upload filters |
| NFR-03 | Usability | Responsive and usable on desktop, tablet and mobile | Bootstrap grid, responsive navbar, mobile cards, clear empty/loading/error states |
| NFR-04 | Maintainability | Organised, reusable frontend and backend structure | Feature modules, shared components, serializers, common pagination utilities |
| NFR-05 | Reliability | Constraints and transactions maintain consistency | FKs, unique constraints, cascade rules, transactions for property + amenities |
| NFR-06 | Privacy | Users access only permitted profile, enquiry and listing data | Role guards, ownership checks, limited serializers, no password exposure |

---

---

### 6. Feasibility Analysis

#### 6.1 Technical feasibility

The chosen stack is mature and well documented. React handles component composition and
routing; NestJS provides modules, dependency injection, DTO validation and guards; TypeORM
maps entities to PostgreSQL. Image uploads use Multer, PDF export uses PDFKit and JWTs use
`@nestjs/jwt` with Passport. All libraries are open source and run on a standard laptop.
The feature set is well within the capabilities of these tools. **Feasible.**

#### 6.2 Economic feasibility

Development uses free tools: Node.js, PostgreSQL, VS Code, Git, GitHub, Postman and Jest.
There are no licence fees, paid APIs or cloud services required for the demonstration.
A local machine hosts the database and servers. **Feasible at near-zero cost.**

#### 6.3 Operational feasibility

The interface follows familiar marketplace patterns: browse, filter, view details, save,
contact. Role-specific navigation hides irrelevant actions. Owners use a small dashboard;
administrators use tables with status controls. The system requires only a browser and
does not demand technical training. **Operationally feasible.**

#### 6.4 Schedule feasibility

The project was delivered in four short iterations: requirements/design, backend/database,
frontend integration, and testing/documentation. Each iteration produced a demonstrable
increment. The scope was intentionally limited to contract features, with payments,
external feeds and real-time chat excluded. **Schedule-feasible for one semester.**

---

---

### 7. System Architecture

The application uses a three-tier architecture. React renders the client, Axios sends
JSON requests, NestJS validates and authorises them, and TypeORM persists data in
PostgreSQL. Local disk storage holds uploaded images and is exposed through a static
route. The recommendation module is a backend service inside the same deployable, not a
separate AI service.

[[FIGURE:01-system-architecture.png|Three-tier system architecture|6.3]]


#### 7.1 Component responsibilities

| Component | Responsibility |
| --- | --- |
| React SPA | Renders pages, forms and dashboards; manages auth state and client-side validation; calls the API |
| Axios client | Base URL, attaches `Authorization`, converts API errors to user messages, resolves image URLs |
| NestJS controllers | Map HTTP routes to service calls, apply `@Public`, `@Roles` and `CurrentUser` |
| NestJS services | Business rules: ownership, status transitions, scoring, notification creation, PDF generation |
| TypeORM entities | Relational mapping, column constraints, relations and indexes |
| PostgreSQL | Durable storage, referential integrity, filtering and aggregation |
| Local uploads | Stores validated images; served under `/uploads/<uuid>.<ext>` |
| Recommendation module | Loads preferences and available listings, scores and sorts them, returns reasons |
| Guards | Authenticate every request by default; enforce role metadata |
| ValidationPipe | Strips unknown properties, transforms query/body primitives, rejects invalid input |

#### 7.2 Request lifecycle

1. React sends an Axios request with `Bearer <JWT>`.
2. `JwtAuthGuard` verifies the token signature/expiry unless the route is `@Public()`.
3. `RolesGuard` compares `request.user.role` with `@Roles(...)` metadata.
4. `ValidationPipe` validates and transforms the DTO.
5. The controller calls the service; the service applies ownership and business rules.
6. TypeORM executes SQL; the service serializes the result.
7. NestJS returns JSON (or a stream for PDFs); Axios resolves it for the page.

---

---

### 8. Use Case Analysis

#### 8.1 Actors

- **Visitor** — unauthenticated browser user.
- **Tenant** — registered renter.
- **Owner** — registered landlord.
- **Administrator** — platform moderator.
- **System** — scheduler-free internal actor that creates notifications and computes scores.

#### 8.2 Use case diagram

[[FIGURE:02-use-case.png|Actor goals and primary use cases|6.3]]


#### 8.3 Major use case descriptions

**UC-01 — Register / login**

| Field | Detail |
| --- | --- |
| Actor | Visitor |
| Precondition | None |
| Main flow | Open register page → enter name/email/password/role → submit → API validates and hashes password → token returned → client stores token and loads `/auth/me` |
| Alternative | Duplicate email → 409; invalid field → 400 with messages; wrong password at login → 401; deactivated account → 403 |
| Postcondition | Authenticated session; role-specific navigation |

**UC-02 — Search properties**

| Field | Detail |
| --- | --- |
| Actor | Visitor / tenant |
| Precondition | Listings exist |
| Main flow | Enter text/city/rent/type/bedrooms/amenities → submit → API builds filtered query → paginated cards render |
| Alternative | No matches → empty state with reset link; invalid numeric filter → 400 |
| Postcondition | Filtered result set; filters retained in URL |

**UC-03 — Submit rental enquiry**

| Field | Detail |
| --- | --- |
| Actor | Tenant |
| Precondition | Logged in; property is `available` |
| Main flow | Open property → write message → submit → enquiry saved as `pending` → owner notification created |
| Alternative | Property rented/inactive → 400; property missing → 404; non-tenant → 403 |
| Postcondition | Enquiry visible in tenant's list and owner's received list |

**UC-04 — Manage listing**

| Field | Detail |
| --- | --- |
| Actor | Owner |
| Precondition | Logged in as owner; owns the listing for edit/delete |
| Main flow | Create form → validate → save property + amenity links in a transaction → optionally upload images → publish/deactivate → delete with confirmation |
| Alternative | Unknown amenity → 400; another owner's listing → 403; unknown ID → 404; bad file type/size → 400 |
| Postcondition | Listing and images persisted/removed; public search reflects status |

**UC-05 — Get recommendations**

| Field | Detail |
| --- | --- |
| Actor | Tenant |
| Precondition | Preferences saved; available listings exist |
| Main flow | Open recommendations → API loads preference + available listings → scorer computes 0–100 → results sorted → cards show score and reasons |
| Alternative | No preferences → 400 prompting the preferences form; no available listings → empty list |
| Postcondition | Ranked, explainable suggestions displayed |

**UC-06 — Moderate report**

| Field | Detail |
| --- | --- |
| Actor | Tenant/owner (report), administrator (resolve) |
| Precondition | Target property/post exists |
| Main flow | User submits reason → report saved `open` → admins notified → admin reviews → sets `resolved` or `dismissed` → reporter notified → audit entry written |
| Alternative | Target missing → 404; non-admin list/update → 403 |
| Postcondition | Moderation state recorded and communicated |

---

---

### 9. System Design

#### 9.1 Design goals

The design is driven by five goals: a clear separation between presentation, application
and data concerns; one obvious place for each business rule; consistent JSON contracts;
defensive validation at the boundary; and enough relational integrity that an invalid
state cannot be stored even if a future client bypasses the UI. The module boundaries
follow the domain rather than the screen layout, so the same enquiry service is used by
the tenant page, the owner dashboard and the admin tools.

#### 9.2 Module decomposition

| Layer | Module / folder | Responsibility |
| --- | --- | --- |
| Presentation | `frontend/src/pages`, `components` | Route-level screens, shared layout, cards, badges and form controls |
| Client state | `frontend/src/context/AuthContext.jsx` | Restores the JWT, loads the current user and exposes login/logout |
| Client transport | `frontend/src/api/client.js` | Axios base URL, bearer interceptor and error normalisation |
| Application | `backend/src/auth`, `users` | Registration, login, profile, role and account-status administration |
| Application | `backend/src/properties`, `amenities` | Listing CRUD, filters, ownership checks, image metadata and uploads |
| Application | `backend/src/enquiries`, `favourites` | Tenant workflow, owner routing, duplicate-pending protection |
| Application | `backend/src/recommendations` | Preference storage, candidate loading, scoring and reasons |
| Application | `backend/src/community`, `reports` | Posts, comments, content reports and moderation |
| Application | `backend/src/notifications`, `admin` | In-app alerts, dashboard statistics, audit log and PDF export |
| Data | `backend/src/entities`, `database/schema.sql` | 13 TypeORM entities and the reference PostgreSQL DDL |
| Cross-cutting | `backend/src/common` | Guards, decorators, pagination, name rules, filters and validators |

#### 9.3 Request and response contracts

Every successful list response uses `{ data, meta: { page, limit, total, totalPages } }`.
Single resources are returned directly, deletes return `{ message }`, and errors use the
standard NestJS shape `{ statusCode, message, error }` with a meaningful HTTP status.
Dates are serialized as ISO-8601 strings, database column names stay in snake_case and
API fields are camelCase. The Angular-style `_id` convention is deliberately avoided.

#### 9.4 Ownership and transaction boundaries

Role checks answer “may this type of user call this route?”; ownership checks answer
“may this specific user change this row?”. Both are required. Property updates, amenity
replacement, enquiry creation plus notification, and the seed operation use transactions
so a partial write cannot survive an error. Foreign keys use cascades where a dependent
row has no meaning without its parent, and restrictive behaviour where accidental data
loss would be dangerous.

#### 9.5 Design trade-offs

The recommendation model is intentionally explainable rather than a black-box model: it
can be demonstrated, audited and tested without training data. Uploaded images use local
disk for a zero-cost academic deployment; a production system would move them to object
storage. The community and notification features are in-app only, avoiding the operational
cost of email/SMS infrastructure while still demonstrating the workflow.


---

### 10. Data Flow Diagrams

This chapter presents the two levels of the data flow model. The context diagram
shows the platform as a single process and the external actors; the level-1 diagram opens
that process into the seven logical processes and eight data stores used by the
implementation. The notation follows Yourdon/DeMarco: a circle (or rounded process box in
the rendered figure) transforms data, an open rectangle is a data store, and an arrow is a
named data flow. External entities are shown outside the system boundary.

[[FIGURE:03-dfd-level-0.png|Context-level data flow diagram (level 0)|6.2]]

The context view makes the trust boundary explicit: tenants, owners and administrators are
all outside the application, and every arrow crossing the boundary is either a request or
a response. The administrator receives aggregate statistics, the audit trail and the PDF
summary; the owner receives only enquiries and notifications for their own listings.

[[FIGURE:04-dfd-level-1.png|Level-1 data flow diagram with processes and data stores|6.4]]

The level-1 model maps directly to NestJS modules. P1 corresponds to auth/users, P2 to
properties and amenities, P3 to search and favourites, P4 to enquiries and notifications,
P5 to community and reports, P6 to recommendations and P7 to admin reporting. D1–D8 are
the logical views of the 13 physical tables: `users`; `properties` plus images and
amenities; `favourites`; `rental_enquiries`; `tenant_preferences`; `community_posts` and
`comments`; `notifications`; and `reports` plus `audit_logs`. Separating logical stores
from physical tables keeps the model readable while the schema chapter explains the
actual keys and constraints.


---

### 11. Entity-Relationship Diagram

The relational model contains 13 tables. `users` owns properties and authors
community content; `properties` is the centre of the listing domain and links to images,
amenities and enquiries; `favourites` and `tenant_preferences` are tenant-specific;
`notifications`, `reports` and `audit_logs` support the operational and moderation
workflows. The diagram shows the principal one-to-many relationships and the two junction
or one-to-one tables.

[[FIGURE:05-erd.png|Entity-relationship diagram for the 13-table schema|6.4]]

Key cardinalities:

- One user owns zero or many properties; each property has exactly one owner.
- One property has zero or many images and zero or many amenity links.
- One tenant has zero or one preference record and zero or many favourites/enquiries.
- One post has zero or many comments; each comment has one post and one author.
- Reports and audit logs reference their target by `(target_type, target_id)`, allowing
  moderation of both properties and posts without nullable foreign keys.
- A tenant may have at most one **pending** enquiry per property. This is enforced in the
  service and by the partial unique index `uq_pending_enquiry`.

The physical schema refines the diagram with unique constraints on `users.email`,
`amenities.name`, `favourites(tenant_id, property_id)` and
`tenant_preferences.tenant_id`, plus indexes on the columns used by list filters.


---

### 12. Database Design

The database is PostgreSQL 13 or newer. TypeORM creates the schema in
development and the reference DDL in `database/schema.sql` documents the same structure
for manual setup. All primary keys are generated integers; timestamps use
`timestamptz`; money is stored as an integer rent amount to avoid floating-point rounding;
enumerated values are constrained strings rather than free text.

| Entity | Purpose | Primary key | Important attributes |
| --- | --- | --- | --- |
| `users` | Accounts and roles | `id` | `name`, `email` (unique), `password_hash`, `role`, `is_active`, `created_at` |
| `properties` | Rental listings | `id` | `owner_id` FK, `title`, `description`, `rent`, `address`, `city`, `type`, `bedrooms`, `bathrooms`, `status`, `created_at` |
| `property_images` | Listing photos | `id` | `property_id` FK, `path` |
| `amenities` | Amenity catalogue | `id` | `name` (unique) |
| `property_amenities` | Many-to-many junction | (`property_id`, `amenity_id`) | Both FKs, cascade delete |
| `favourites` | Saved listings | `id` | `tenant_id`, `property_id`, unique pair |
| `rental_enquiries` | Tenant enquiries | `id` | `tenant_id`, `property_id`, `message`, `status`, `created_at` |
| `tenant_preferences` | Recommendation inputs | `id` | `tenant_id` (unique), budget range, city, type, bedrooms, amenity IDs |
| `community_posts` | Forum threads | `id` | `author_id`, `title`, `content`, `created_at` |
| `comments` | Replies | `id` | `post_id`, `author_id`, `content`, `created_at` |
| `notifications` | In-app alerts | `id` | `user_id`, `type`, `message`, `is_read`, `created_at` |
| `reports` | Moderation queue | `id` | `reporter_id`, `target_type`, `target_id`, `reason`, `status` |
| `audit_logs` | Admin accountability | `id` | `admin_id`, `action`, `target_type`, `target_id`, `created_at` |

The executable DDLis in `database/schema.sql`; TypeORM entities generate the same 13
tables and 40 indexes/constraints. Foreign keys enforce referential integrity, unique
constraints prevent duplicate emails/amenities/favourites/preferences, and cascade rules
clean up dependent rows when a user, property or post is deleted. Property creation and
amenity replacement run inside a transaction.

Additional integrity rules:

- `properties.owner_id` references `users.id`; listing queries join the owner to return
  `owner: { id, name, email }` without exposing a password hash.
- `property_amenities` uses a composite primary key and cascades on both sides, so an
  amenity can be removed without leaving orphan links.
- `favourites` has a unique pair constraint; the API treats a repeated save as idempotent.
- `rental_enquiries` stores `tenant_id` and `property_id`; the owner is derived from
  `properties.owner_id` rather than duplicated on the enquiry row.
- The partial unique index `uq_pending_enquiry` applies only to rows with
  `status = 'pending'`, allowing a tenant to enquire again after an enquiry is closed.
- Deleting a user cascades to their dependent rows where appropriate; deleting a property
  cascades images, amenity links, favourites and enquiries.

The executable DDL also creates the indexes used by the common filters: property city,
type, status and rent; enquiry tenant/property/status; notification user/read state; and
audit-log creation time.


---

### 13. Normalization

Normalization was applied to remove update anomalies while keeping the model
practical for a small academic deployment. The starting point was one wide listing table
containing owner contact details, amenity names and image paths; that design would repeat
owner and amenity data for every listing and make renaming an amenity error-prone.

- **1NF:** each scalar column stores one value. One deliberate exception is
  `tenant_preferences.amenity_ids`, an integer array representing a small preference set.
  It avoids a join table that would only be read by the scorer; canonical amenity data
  remains normalized in `amenities` and `property_amenities`.
- **2NF:** every non-key attribute depends on the full primary key. `property_amenities`
  has only the two key columns; no partial dependency exists.
- **3NF:** no transitive dependencies. Owner details are stored once in `users`, amenity
  names once in `amenities`, and image files in `property_images`. Changing an owner's
  name does not require updating listings; changing an amenity name does not duplicate it.
- **BCNF:** all determinants (`id`, `email`, `name` for amenities, `tenant_id` for
  preferences, `tenant_id + property_id` for favourites) are candidate keys, so the main
  tables satisfy BCNF.
- **Redundancy control:** derived counts (comments, stats) are computed at read time
  rather than stored, preventing stale counters.

---

A deliberate, documented exception is `tenant_preferences.amenity_ids`, a PostgreSQL
integer array. It stores a small set of amenity identifiers for one tenant and is read only
by the recommendation scorer. The canonical amenity catalogue remains normalized in
`amenities` and `property_amenities`; the array avoids a fourth join table that would add
complexity without changing the scoring result. This is a controlled denormalization, not
an unnormalized core entity.

Functional dependencies in the main tables are straightforward: `users.id` determines the
profile fields; `properties.id` determines the listing fields and owner; the composite key
`(property_id, amenity_id)` determines the link row; and `tenant_preferences.tenant_id`
determines one preference record. No non-key attribute determines another non-key
attribute, so the tables satisfy 3NF and the principal tables satisfy BCNF. Derived counts
such as comment totals and dashboard statistics are computed at read time, which avoids
stale cached values.


---

### 14. User Interface Design

#### 14.1 Design approach

The interface uses a calm teal/ink palette, generous whitespace, card-based listing
presentation and a persistent top navigation. Bootstrap 5 supplies the responsive grid,
forms, modals, badges and utilities; a custom `styles.css` adds the brand system,
hero sections, sticky cards and mobile refinements. Pages are organised by task, not by
database table, so users see “Find a home”, “My enquiries” or “Moderation” rather than
entity names.

#### 14.2 Navigation structure

```mermaid
flowchart TD
  NAV["Top navigation"]
  NAV --> HOME["/ — Home"]
  NAV --> PROPS["/properties — Search"]
  NAV --> COMMUNITY["/community — Community"]
  NAV --> AUTH["Login / Register"]
  NAV --> AUTHD["Authenticated menu"]

  AUTHD --> PROFILE["/profile"]
  AUTHD --> FAVS["/favourites (tenant)"]
  AUTHD --> ENQMINE["/enquiries (tenant)"]
  AUTHD --> PREFS["/recommendations (tenant)"]
  AUTHD --> NOTIF["/notifications"]
  AUTHD --> OWNER["/owner (owner)"]
  AUTHD --> ADMIN["/admin (admin)"]

  PROPS --> DETAIL["/properties/:id"]
  DETAIL --> COMPARE["/compare"]
  COMMUNITY --> POST["/community/:id"]
  COMMUNITY --> NEWPOST["/community/new"]
  OWNER --> OPROPS["/owner/properties"]
  OWNER --> OFORM["/owner/properties/new · /:id/edit"]
  OWNER --> OENQ["/owner/enquiries"]
  ADMIN --> AUSERS["/admin/users"]
  ADMIN --> AREPORTS["/admin/reports"]
  ADMIN --> AAUDIT["/admin/audit"]
  ADMIN --> ASTATS["/admin — dashboard"]
```

#### 14.3 Major pages

| Page | Purpose | Key UI elements |
| --- | --- | --- |
| Home | Introduce the platform and showcase listings | Hero with search, city shortcuts, feature cards, latest properties |
| Properties | Search and filter | Text/city/rent/type/bedrooms/amenity controls, sort, cards, pagination, reset |
| Property details | Evaluate a listing | Image gallery, rent, badges, amenities, owner card, favourite/enquiry actions |
| Compare | Compare up to three listings | Side-by-side attribute table |
| Login / Register | Authentication | Validated forms, role selector, demo credentials hint |
| Recommendations | Personalised ranking | Preference form, score bars, reason chips |
| Favourites | Saved listings | Cards with remove action |
| Enquiries | Tenant tracking | Status badges, property summary, dates |
| Owner dashboard | Portfolio overview | Counts, recent listings, quick actions |
| Owner property form | Create/edit | All listing fields, amenity checkboxes, image uploader, previews |
| Owner enquiries | Respond to tenants | Received messages, status selector |
| Community | Discussion | Search, post cards, comment counts, new post action |
| Post detail | Read and reply | Post body, comments, add-comment form, delete for author/admin |
| Notifications | Stay informed | Unread styling, mark-one/mark-all |
| Admin dashboard | Platform health | Stat cards, quick links, PDF download |
| Admin users | Account management | Search, role/status filters, role/status controls |
| Admin reports | Moderation | Status/target filters, resolve/dismiss actions |
| Admin audit | Accountability | Paginated action log with administrator names |
| Profile | Account settings | Name/email, password change |
| Forbidden / Not found | Error recovery | Explanation and return links |

#### 14.4 Responsive design

- `navbar-expand-xl` collapses the full menu before items can overflow at medium widths.
- Listing grids use `row-cols-1 row-cols-md-2 row-cols-xl-3`.
- Forms stack on small screens; action buttons become full-width where appropriate.
- Tables use responsive wrappers and hide non-essential columns on small screens.
- Images use fixed aspect ratios and `object-fit: cover` to prevent layout shift.
- Tested in a desktop browser at approximately 1920×1080 and 1366×768 with no horizontal
  scrolling. Tablet/mobile rules are implemented through Bootstrap breakpoints and were
  reviewed in the stylesheet, but were not exercised in a device-emulation session.

#### 14.5 Accessibility

Semantic landmarks (`header`, `main`, `footer`), one `h1` per page, labelled inputs,
`aria-label` on icon-only buttons, visible focus rings, sufficient contrast, text labels
alongside status colours, and keyboard-operable controls. Error messages are associated
with forms and announced in alert regions.

---

The screenshots below are from the running application at `http://localhost:5173`,
captured with Puppeteer and Microsoft Edge against the final seeded database. They are
real captures, not mockups.

[[SCREEN:01-login.png|Login page with the shared validation feedback|6.0]]

[[SCREEN:02-properties.png|Property discovery page with filters and result cards|6.0]]

[[SCREEN:03-property-details.png|Property detail page with gallery, amenities and enquiry panel|6.0]]

[[SCREEN:13-mobile-properties.png|Responsive property list at a 390 px mobile viewport|2.5]]


---

### 15. Frontend Implementation

#### 15.1 Structure

```
src/
├── api/client.js          Axios instance, token injection, assetUrl, errorMessage
├── context/AuthContext.jsx authentication state, login/register/logout
├── components/            Layout, ProtectedRoute, PropertyCard, Pagination, StatusBadge…
├── pages/                 route-level screens
├── utils/                 currency/date formatting and enum option lists
├── App.jsx                route table
├── main.jsx               providers and Bootstrap imports
└── styles.css             theme, layout and responsive rules
```

#### 15.2 Components and props

Reusable components receive data and callbacks through props:

- `PropertyCard({ property })` renders a listing card with image fallback, rent, city,
  type/bedroom badges, status and a details link.
- `ProtectedRoute({ roles, children })` reads `AuthContext`, shows a loading state while
  the session is restored, redirects anonymous users to `/login` with `state.from`, and
  renders `/forbidden` for the wrong role.
- `Pagination({ meta, onPageChange })` renders page controls from the contract meta.
- `StatusBadge({ status })` maps status strings to Bootstrap colour classes and readable labels.
- `EmptyState({ title, message, action })` standardises no-data screens.
- `Layout` renders the navbar, notification shortcut, role menus, outlet and footer.

#### 15.3 State management

Authentication is global via Context API (`AuthProvider`): `user`, `token`, `loading`,
`login`, `register`, `logout`, `refreshUser`. The token is initialised from
`localStorage`, then `GET /auth/me` revalidates the session. Page-specific state
(collections, filters, form fields, errors, submitting flags) stays local with `useState`
and `useEffect`; there is no unnecessary global store.

#### 15.4 Hooks

`useEffect` loads data on mount and when filters/page change; `useState` manages forms and
UI state; `useContext` accesses auth; `useNavigate`, `useParams`, `useSearchParams` and
`useLocation` handle routing, detail IDs, filter persistence and post-login return paths.
Effects guard against setting state after unmount where requests can outlive the page.

#### 15.5 Routing

`App.jsx` defines public routes (`/`, `/properties`, `/properties/:id`, `/community`,
`/community/:id`, `/login`, `/register`) and guarded routes:

```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/profile" element={<ProfilePage />} />
  <Route path="/notifications" element={<NotificationsPage />} />
</Route>
<Route element={<ProtectedRoute roles={['tenant']} />}>
  <Route path="/favourites" element={<FavouritesPage />} />
  <Route path="/enquiries" element={<EnquiriesPage />} />
  <Route path="/recommendations" element={<RecommendationsPage />} />
</Route>
<Route element={<ProtectedRoute roles={['owner']} />}>
  <Route path="/owner/*" element={<OwnerRoutes />} />
</Route>
<Route element={<ProtectedRoute roles={['admin']} />}>
  <Route path="/admin/*" element={<AdminRoutes />} />
</Route>
```

The catch-all renders a 404 page, and `/forbidden` explains role restrictions.

#### 15.6 Forms and validation

Forms use controlled inputs with HTML5 hints (`required`, `min`, `maxLength`, `type`) and
client-side checks before submission; the API remains authoritative. Property forms
convert numeric fields, enforce `minRent <= maxRent` for preferences, require a current
password when changing a password and show field-level or alert-level messages from the
server. The image uploader previews selected files, checks count and size, and reports
server rejections.

#### 15.7 API integration

`src/api/client.js` creates an Axios instance with:

```js
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  },
);

export const assetUrl = (path) => path ? `http://localhost:3000${path}` : fallback;
```

The response interceptor dispatches an event so `AuthContext` can clear the user and the
UI can redirect to login. `errorMessage(error)` extracts the first validation message or
the server message for display.

#### 15.8 Selected implementation decision — auth restoration

On first load the app cannot know whether the stored token is still valid. Rendering
protected pages immediately would flash the login screen. `AuthProvider` therefore starts
with `loading=true`, validates the token with `/auth/me`, and only then renders routes.
`ProtectedRoute` shows a spinner while `loading` is true. This produces a stable
experience and avoids leaking protected page content before the session check completes.

---

[[SCREEN:07-owner-dashboard.png|Owner dashboard with listing and enquiry summaries|5.6]]


---

### 16. Backend Implementation

#### 16.1 Architecture

The NestJS application is organised by feature. Each module owns its controller, service
and DTOs; shared infrastructure lives in `common/`; entities live in `entities/`.
`AppModule` wires TypeORM, static uploads and two global guards. Dependency injection
supplies repositories and services through constructors, which keeps business logic
testable and avoids manual instantiation.

| Module | Responsibility |
| --- | --- |
| `AuthModule` | Register, login, JWT signing, Passport strategy, `me` |
| `UsersModule` | Profile, admin user listing, role/status changes |
| `PropertiesModule` | Listing CRUD, search, ownership, images, serialization |
| `AmenitiesModule` | Read-only amenity catalogue |
| `FavouritesModule` | Tenant saved listings, uniqueness |
| `EnquiriesModule` | Create/list/update enquiries, notifications |
| `RecommendationsModule` | Preferences upsert/read and weighted scoring |
| `CommunityModule` | Posts, comments, deletion rules, notifications |
| `NotificationsModule` | List, mark one/all read |
| `ReportsModule` | Report creation, admin queue, status updates |
| `AuditModule` | Append audit entries for sensitive admin actions |
| `AdminModule` | Stats, audit log listing, PDF generation |

#### 16.2 Controllers

Controllers are thin HTTP adapters. They declare routes, apply `@Public()` or `@Roles()`,
extract the current user with `@CurrentUser()`, validate parameters with `ParseIntPipe`,
and delegate to services. Example:

```ts
@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Post()
  @Roles('tenant')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateEnquiryDto) {
    return this.enquiriesService.create(user.id, user.name, dto);
  }

  @Patch(':id/status')
  @Roles('owner')
  updateStatus(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEnquiryStatusDto) {
    return this.enquiriesService.updateStatus(id, user.id, dto);
  }
}
```

#### 16.3 Services and business logic

Services enforce rules that HTTP alone cannot express:

- Property update/delete/image operations verify `property.ownerId === user.id` (admin may delete).
- Enquiry status updates verify the property belongs to the requesting owner.
- Enquiries are rejected for non-available properties.
- Preferences reject `minBudget > maxBudget` and unknown amenities.
- Reports verify that the target property/post exists before saving.
- Post deletion allows the author or an administrator.
- Admin self-role/self-status changes are rejected.
- Notifications are created for enquiry creation/status, comments, reports, report status, role/status changes.
- Property creation and amenity replacement run in a database transaction.
- Admin deletions and role/status/report actions append audit entries.

#### 16.4 DTOs and ValidationPipe

DTOs use `class-validator` decorators and `class-transformer` for numeric query strings.
`main.ts` configures:

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
```

`whitelist` strips unknown fields, reducing mass-assignment risk. `transform` converts
`page`, `limit`, `rent`, `bedrooms`, `propertyId` and similar values from strings to
numbers before validation. Validation failures return `400` with an array of messages.

Examples of rules: names 2–100 characters with at least one letter and only letters,
spaces, apostrophes, hyphens or periods; property title 3–150; description 10–5000;
rent 0–100,000,000; bedrooms/bathrooms 0–50; enum checks for type/status; passwords
6–72 on registration, login and password change; enquiry/report messages 5–1000 after
trimming; pagination limit 1–100. String inputs are trimmed before validation so
whitespace-only values are rejected.

#### 16.5 Guards, authentication and authorization

`JwtAuthGuard` extends Passport's guard and checks `IS_PUBLIC_KEY` metadata. Because it is
registered as `APP_GUARD`, **every endpoint is protected by default**; only routes marked
`@Public()` allow anonymous access. `RolesGuard` reads `ROLES_KEY` metadata and compares
it with `request.user.role`.

`JwtStrategy` extracts the Bearer token, verifies it with `JWT_SECRET`, and loads the user
from PostgreSQL. If the user is missing or inactive, the request is rejected. The signed
payload is exactly `{ sub, email, role }`.

`@CurrentUser()` returns the request user so services never trust a client-supplied user
ID. Ownership checks add a second layer beyond roles.

#### 16.6 Error handling

Services throw NestJS HTTP exceptions (`BadRequestException`, `UnauthorizedException`,
`ForbiddenException`, `NotFoundException`, `ConflictException`). NestJS converts them to
the standard `{ statusCode, message, error }` shape. Upload errors and validation errors
use the same contract. Unexpected exceptions return `500` without leaking stack traces.
The frontend maps these messages into alerts and field errors.

#### 16.7 Major endpoints

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/auth/register` | Create tenant/owner account | No |
| POST | `/auth/login` | Issue JWT | No |
| GET | `/auth/me` | Current user | Yes |
| GET/PATCH | `/users/profile` | View/update profile | Yes |
| GET | `/users` | List/filter users | Admin |
| PATCH | `/users/:id/role` | Change role | Admin |
| PATCH | `/users/:id/status` | Activate/deactivate | Admin |
| GET | `/properties` | Search/filter/sort/paginate | No |
| GET | `/properties/:id` | Details | No |
| GET | `/properties/mine` | Owner's listings | Owner |
| POST/PATCH/DELETE | `/properties[/:id]` | Listing CRUD | Owner (delete also admin) |
| POST/DELETE | `/properties/:id/images[/:imageId]` | Image management | Owner |
| GET | `/amenities` | Amenity catalogue | No |
| GET | `/favourites` | Saved listings | Tenant |
| POST/DELETE | `/favourites/:propertyId` | Save/remove | Tenant |
| POST | `/enquiries` | Submit enquiry | Tenant |
| GET | `/enquiries/mine` | Own enquiries | Tenant |
| GET | `/enquiries/received` | Owner enquiries | Owner |
| PATCH | `/enquiries/:id/status` | Accept/reject/close | Owner |
| GET/PUT | `/preferences` | Read/upsert preferences | Tenant |
| GET | `/recommendations` | Ranked matches | Tenant |
| GET | `/posts`, `/posts/:id` | Community read | No |
| POST | `/posts`, `/posts/:id/comments` | Create post/comment | Yes |
| DELETE | `/posts/:id` | Delete post | Author/admin |
| GET/PATCH | `/notifications…` | List/mark read | Yes |
| POST | `/reports` | Report content | Yes |
| GET/PATCH | `/reports[/:id]` | Moderation | Admin |
| GET | `/admin/stats` | Platform counts | Admin |
| GET | `/admin/audit-logs` | Audit trail | Admin |
| GET | `/admin/report/pdf` | PDF summary | Admin |

---

[[FIGURE:07-activity-listing.png|Activity diagram for creating and publishing a listing|6.2]]


---

### 17. API Design and Testing

#### 17.1 Design conventions

- Resource-oriented URLs under `/api`; HTTP verbs express intent.
- JSON request/response with camelCase keys and ISO dates.
- Single resources returned directly; collections returned as `{ data, meta }`.
- Pagination: `page` (default 1), `limit` (default 10, max 100).
- Filtering/sorting through query parameters; validation rejects invalid values.
- Authentication via `Authorization: Bearer <token>`.
- Errors use NestJS's standard shape with meaningful messages.
- Image upload uses `multipart/form-data` field `images`; PDF export streams bytes.

Full details are in `documentation/API.md`; an importable Postman collection is in
`postman/SmartRental.postman_collection.json`.

#### 17.2 Successful request evidence

**Valid login**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tenant@rental.test","password":"Tenant@123"}'
```

Result: `200 OK` with a token and public user.

**Property search**

```bash
curl "http://localhost:3000/api/properties?city=Islamabad&type=apartment&bedrooms=2&maxRent=100000"
```

Result: `200 OK` with a filtered `{data, meta}` envelope; the seeded F-11 apartment
matches.

**Create property (owner)**

`POST /api/properties` with a valid body returned `201 Created` and the serialized
property. A follow-up `GET` confirmed persistence. Uploading a PNG returned `201` and the
new `/uploads/<uuid>.png` URL; fetching that URL returned `200`.

**Recommendations**

`GET /api/recommendations` for the seeded tenant returned a ranked array whose first item
had score `100` and reasons: within budget, located in Islamabad, type matches, 2 bedrooms
as requested, 3 of 3 amenities available.

**PDF export**

`GET /api/admin/report/pdf` returned `Content-Type: application/pdf` and a body beginning
with `%PDF-1.3`.

#### 17.3 Failure request evidence

| Scenario | Request | Result |
| --- | --- | --- |
| Invalid login | Wrong password | `401` "Invalid email or password" |
| Missing field | Register without password | `400` with field messages |
| Unauthorized | `GET /users/profile` without token | `401` |
| Wrong role | Tenant `GET /admin/stats` | `403` |
| Ownership | Owner B edits owner A's property | `403` "You do not own this property" |
| Invalid ID | `GET /properties/99999` | `404` "Property not found" |
| Duplicate email | Register existing email | `409` |
| No preferences | `GET /recommendations` before saving | `400` prompt to set preferences |
| Bad upload | `.txt` file to image endpoint | `400` allowed-types message |
| Oversized upload | >2 MB image | `400` file-too-large |
| Invalid status | Enquiry `pending` in owner update | `400` enum message |
| Invalid numeric ID | `/properties/abc` | `400` ParseIntPipe |

Example validation response:

```json
{
  "message": [
    "rent must not be less than 0",
    "type must be one of the following values: house, apartment, room, shop"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

#### 17.4 Postman evidence

The collection contains 45+ requests across 12 folders, including success and failure
cases. Login requests automatically store `tenantToken`, `ownerToken` and `adminToken`;
create requests store new IDs for later update/delete calls. Tests assert status codes and
key response fields. Import the collection, run the three logins, then execute any folder.

#### 17.5 Frontend-backend integration

Axios centralises the base URL and token. Pages call typed endpoints and handle loading,
empty and error states. Image paths are relative in the API and converted with
`assetUrl()` in the client, so the API can move to another host without changing stored
data. A `401` response clears the local token and triggers a re-login flow; a `403` keeps
the session but shows a forbidden message.

---

The sequence below traces the most important cross-module flow: a tenant submits an
enquiry, the API validates the role and duplicate-pending rule, stores the enquiry and
notification in one logical operation, and the owner later changes its status.

[[FIGURE:06-sequence-enquiry.png|Sequence diagram for the enquiry workflow|6.3]]


---

### 18. Security Implementation

#### 18.1 Authentication

- Registration hashes passwords with bcrypt (cost 10); plaintext is never stored or logged.
- `password_hash` is declared `select: false`, so it is excluded unless explicitly requested
  for login/password-change verification.
- Login compares bcrypt hashes and issues a JWT signed with `JWT_SECRET`.
- The payload contains only `sub`, `email`, `role`; it expires after `1d`.
- Deactivated accounts cannot log in (`403`) and are rejected by the JWT strategy.
- Logout is client-side: the stored token is removed, and the auth context is cleared.

#### 18.2 Authorization

- `JwtAuthGuard` is global: protected by default, `@Public()` is explicit.
- `RolesGuard` enforces `@Roles('tenant'|'owner'|'admin')` at controller or method level.
- Service-level ownership checks protect property edits/images, enquiry decisions and
  post deletion even if a role check passes.
- Admin-only routes cover user management, reports, stats, audit and PDF export.
- Admin cannot change their own role or deactivate themselves, preventing lockout.

#### 18.3 Input validation and file security

- Global `ValidationPipe` with `whitelist` and `transform`.
- DTOs constrain lengths, ranges, enums and array uniqueness.
- Numeric route parameters use `ParseIntPipe`.
- Query pagination is clamped to safe bounds.
- Uploads check both MIME type and extension, limit to 2 MB per file and 10 files, and
  store UUID filenames to prevent path traversal and name collisions.
- Unknown JSON properties are stripped instead of being persisted.

#### 18.4 Privacy and data exposure

Serializers return only intended fields. User responses omit the password hash; owner
summaries expose only `id` and `name`; enquiry lists expose tenant contact details only to
the owning owner; notifications are queried by `userId`. Reports include reporter identity
only in admin responses. Public listing endpoints do not expose user emails.

#### 18.5 Frontend protection

`ProtectedRoute` checks authentication and role before rendering. Anonymous users are
redirected to `/login` with the intended path; wrong-role users see `/forbidden`.
Navigation items are hidden by role, but route guards are the actual control — hiding a
link is not treated as security.

#### 18.6 Error handling and audit

Error messages are user-friendly and avoid internal details. Sensitive admin actions
(role change, status change, report resolution, property/post deletion, report export)
are appended to `audit_logs` with administrator, action, target and timestamp. This
supports accountability and gives the viva a concrete demonstration of governance.

#### 18.7 Demonstrated restrictions

| Attempt | Result |
| --- | --- |
| No token → `/users/profile` | `401 Unauthorized` |
| Invalid signature/expired token | `401 Unauthorized` |
| Tenant → `/admin/stats` | `403 Forbidden` |
| Tenant → `POST /properties` | `403 Forbidden` |
| Owner B → edit Owner A's listing | `403 You do not own this property` |
| Owner B → update Owner A's enquiry | `403` |
| Tenant A → delete Tenant B's post | `403` |
| Deactivated account login | `403 Account is deactivated` |
| SQL-injection text in `q` | Parameterised query, no leakage |

---

---

### 19. Intelligent Recommendation Feature

#### 19.1 AI problem

Tenants may have to inspect many listings before finding a few that fit their budget,
location, property type, size and amenities. A ranked shortlist reduces search effort and
helps users understand *why* a listing is suggested. The problem is a content-based
recommendation/ranking problem, not a prediction that requires historical training data.
The implementation deliberately uses an explainable rule-based scorer rather than
claiming a trained model.

#### 19.2 Input

Tenant preferences (one record per tenant):

- `minBudget`, `maxBudget` (PKR per month)
- `city`
- `type` (`house`, `apartment`, `room`, `shop`)
- `bedrooms`
- `amenityIds` (array of amenity IDs)

Candidate listing attributes for every `available` property:

- `rent`, `city`, `type`, `bedrooms`
- linked amenity IDs from `property_amenities`
- images/owner for presentation (not used in scoring)

#### 19.3 Algorithm / model

A weighted content-based similarity scorer. Each dimension contributes a maximum:

| Dimension | Weight | Rule |
| --- | --- | --- |
| Budget | 30 | Full 30 if `rent <= maxBudget`; otherwise linear decay by excess relative to max budget, floored at 0 |
| City | 20 | Full 20 for case-insensitive exact match |
| Type | 15 | Full 15 for exact enum match |
| Bedrooms | 15 | Full 15 for exact match; 8 for a difference of one; 0 otherwise |
| Amenities | 20 | Proportional to matched preferred amenities; full 20 if the tenant selected none (neutral) |

The total is rounded and clamped to 0–100. Ties are broken by newest property ID.
Reason strings are generated by the same branches that award points, so the explanation
cannot drift from the score.

#### 19.4 Processing

1. Load the tenant's preference record. If absent, return `400` with a prompt.
2. Query all properties with `status = 'available'`, including owner, images and amenity links.
3. For each property, compare rent, city, type, bedrooms and amenity IDs.
4. Accumulate the weighted score and append matching reasons.
5. Sort descending by score, tie-break by newest ID.
6. Serialize each property and return `{ property, score, reasons }`.

The scorer is a pure function (`recommendation.scoring.ts`), which makes it deterministic
and unit-testable without a database.

#### 19.5 Output

A ranked JSON array. Example for the seeded tenant:

```json
[
  {
    "property": { "id": 1, "title": "Executive 2-Bed Apartment in F-11", "rent": 56000, "...": "..." },
    "score": 100,
    "reasons": [
      "Within your maximum budget",
      "Located in Islamabad",
      "Property type matches (apartment)",
      "2 bedroom(s) as requested",
      "3 of 3 preferred amenities available"
    ]
  }
]
```

The UI shows a progress bar, the numeric score, reason chips and a link to the listing.
If preferences are missing, the page links directly to the preference form.

#### 19.6 Integration

```mermaid
flowchart LR
  UI["React<br/>Recommendations page"] -->|"PUT /preferences"| PC["PreferencesController"]
  PC --> PS["PreferencesService"]
  PS --> DB[("PostgreSQL<br/>tenant_preferences")]

  UI -->|"GET /recommendations"| RC["RecommendationsController"]
  RC --> RS["RecommendationsService"]
  RS -->|"load preferences"| DB
  RS -->|"available properties<br/>+ amenities"| DB
  RS --> SC["scoreProperty()<br/>pure weighted scorer"]
  SC -->|"score + reasons"| RS
  RS -->|"ranked array"| UI

  UI -->|"Set preferences form"| PC
```

The feature is not a separate application: it uses the same JWT guard, tenant role,
DTO validation, TypeORM repositories, serializers and React client as every other module.

#### 19.7 Evaluation

Unit tests cover perfect matches, case-insensitive city, over-budget decay, one-bedroom
partial credit, complete mismatch, neutral amenities and score clamping (7/7 pass). The
seeded profile (Islamabad, apartment, 2 bedrooms, 30–60k, WiFi/Parking/Furnished) ranks
the F-11 apartment first with 100, which matches manual expectation. The API responds in
about 14 ms locally.

Because there is no labelled relevance dataset, evaluation is limited to unit tests and
small manual profiles. Future work could log impressions/clicks and compute precision@k,
NDCG or user satisfaction, and learn weights from feedback instead of fixing them.

---

The recommendation service is a pure function wrapped by a small NestJS service. The
scoring function has no database or HTTP dependency, which is why it can be unit tested
with seven deterministic Jest cases.

[[FIGURE:10-recommendation-flow.png|Recommendation scoring and ranking pipeline|6.2]]


---

### 20. Testing

Full test evidence is in `documentation/TEST_RESULTS.md`. The strategy combines automated unit tests,
build checks, API integration tests, security tests and browser-based functional testing.

#### 20.1 Functional testing

| Test ID | Function | Input | Expected | Actual | Status |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Login | Valid tenant credentials | Token + redirect | Redirect to recommendations | Pass |
| TC-02 | Login | Invalid password | Error message | "Invalid email or password" | Pass |
| TC-03 | Registration | Valid tenant data | Account + session | Created and logged in | Pass |
| TC-04 | Search | City/rent/type/amenities | Filtered cards | Correct results | Pass |
| TC-05 | Favourites | Add/remove listing | State + list update | Worked | Pass |
| TC-06 | Enquiry | Submit message | Pending enquiry | Created, owner notified | Pass |
| TC-07 | Enquiry status | Owner accepts | Status + tenant alert | Accepted | Pass |
| TC-08 | Preferences | Save profile | Persisted | Reload shows values | Pass |
| TC-09 | Recommendations | Seeded tenant | Ranked cards with reasons | Score 100 + reasons | Pass |
| TC-10 | Property create | Owner form | Listing visible | Created | Pass |
| TC-11 | Property edit | Change rent | Persisted | 55,000 → 56,000 | Pass |
| TC-12 | Image upload | PNG ≤2 MB | Image shown | 201 + static 200 | Pass |
| TC-13 | Bad upload | TXT file | 400 | 400 | Pass |
| TC-14 | Property delete | Owner confirm | Removed + 404 | Deleted | Pass |
| TC-15 | Community | Post + comment | Visible content | Created | Pass |
| TC-16 | Post delete | Author | Removed | Deleted | Pass |
| TC-17 | Notifications | Mark read/all | Unread count drops | Worked | Pass |
| TC-18 | Admin users | Filters/role/status | Correct table + audit | Worked | Pass |
| TC-19 | Reports | Create/resolve | Queue + status | Resolved | Pass |
| TC-20 | PDF | Admin download | Valid PDF | `%PDF-1.3` | Pass |
| TC-21 | Protected route | Tenant opens `/admin` | Forbidden page | Forbidden | Pass |
| TC-22 | Unknown route | `/does-not-exist` | 404 page | 404 | Pass |

Browser smoke tests produced zero console errors across the main routes. Desktop checks at
approximately 1920×1080 and 1366×768 found no horizontal overflow after the navbar was
switched to `navbar-expand-xl`. Tablet/mobile breakpoints are defined in CSS but were not
device-emulated; physical-device testing remains recommended.

#### 20.2 API testing

Seventy-one HTTP checks are executed by `documentation/scripts/api-smoke-test.js` against a freshly seeded disposable database, and an earlier 46-case PowerShell/Postman matrix covered the same contract during development. The automated suite records the request, expected status, actual status and elapsed time for every check. Successful
login/CRUD/search/upload/PDF calls returned the expected status and payload; invalid
login, missing fields, unauthorized, forbidden, invalid ID and duplicate email returned
the documented errors.

#### 20.3 Validation testing

18 validation cases covered empty bodies, malformed email, short passwords, forbidden
registration role, negative rent, text rent, invalid enums, unknown amenities,
`minBudget > maxBudget`, unknown fields, oversized/non-image uploads, short enquiry
messages, invalid statuses, pagination bounds and non-numeric IDs. All returned `400`
except role/ownership/duplicate cases, which returned the appropriate `403`/`409`.

#### 20.4 Security testing

Security cases covered missing token, malformed token, expired token, wrong role,
cross-owner property/enquiry access, cross-tenant post deletion, deactivated login,
password-hash exposure, protected frontend routes, admin self-demotion, SQL-injection
text and script content. All restrictions held; no password hash appeared in any
response.

#### 20.5 Usability testing

No formal usability study was conducted. During development the author reviewed each
workflow and added a visible filter-reset control after finding it missing. Accessibility
was checked with keyboard navigation, labelled controls and text-based status indicators.
A future evaluation should recruit representative tenants and owners and measure task
completion for search, enquiry and listing management.

---

#### 20.6 Automated test evidence

The API smoke suite in `documentation/scripts/api-smoke-test.js` was executed against a
freshly created disposable database (`smart_rental_apitest`) on 9 December 2026. The
script records the actual status code and response time for every request; the full
artifact is `documentation/test-artifacts/api-test-results.json`.

| Area | Checks | Result |
| --- | --- | --- |
| Health and system behaviour | SYS-01–SYS-04 | 4/4 passed |
| Authentication and JWT | AUTH-01–AUTH-12 | 12/12 passed |
| Users and profile | USER-01–USER-05 | 5/5 passed |
| Properties and search | PROP-01–PROP-11 | 11/11 passed |
| Image uploads | UPLOAD-01–UPLOAD-04 | 4/4 passed |
| Favourites | FAV-01–FAV-05 | 5/5 passed |
| Enquiries | ENQ-01–ENQ-08 | 8/8 passed |
| Preferences and recommendations | PREF-01–PREF-03, REC-01–REC-02 | 5/5 passed |
| Community | COMM-01–COMM-06 | 6/6 passed |
| Notifications | NOTIF-01–NOTIF-03 | 3/3 passed |
| Reports and admin | REPORT-01–REPORT-04, ADMIN-01–ADMIN-04 | 8/8 passed |
| **Total** | **71 checks** | **71/71 passed (100%)** |

The suite covers positive paths, role denials, ownership denials, missing resources,
invalid DTOs, expired and malformed JWTs, duplicate email, duplicate pending enquiry,
MIME/extension spoofing, the 2 MB upload limit, pagination envelopes, CORS preflight and
PDF content type. Jest recommendation tests passed 7/7, and both production builds
completed successfully.

[[FIGURE:08-state-enquiry.png|Enquiry state machine enforced by the owner-only status endpoint|6.1]]

[[SCREEN:14-register-name-validation.png|Live client validation rejecting a placeholder name|5.7]]


---

### 21. Performance and Evaluation

#### 21.1 Measured API performance

Local measurements, 8 sequential requests per endpoint, seeded data:

| Endpoint | Average | Min | Max |
| --- | --- | --- | --- |
| `GET /properties?limit=8` | 27.1 ms | 12.9 ms | 73.4 ms |
| `GET /properties/1` | 15.5 ms | 11.3 ms | 24.6 ms |
| `GET /posts` | 13.1 ms | 7.0 ms | 37.0 ms |
| `GET /recommendations` | 14.2 ms | 11.0 ms | 19.5 ms |
| `GET /notifications` | 8.2 ms | 6.2 ms | 13.4 ms |
| `GET /admin/stats` | 79.8 ms | 27.0 ms | 340.6 ms |

The admin stats endpoint runs 24 `COUNT` queries and pays a first-request warm-up cost;
it is still well under a second. Indexes on `city`, `rent`, `type`, `status`, `owner_id`
and `created_at` support search and dashboards. Search queries use `ILIKE` patterns;
trigram indexes would be the next optimisation for very large datasets.

#### 21.2 Frontend performance

The production build contains 122 modules: 405.9 kB JavaScript and 319.8 kB CSS
(including Bootstrap and Bootstrap Icons). Assets are hashed and cacheable. Pages fetch
only the data they need, lists are paginated, images use `object-fit` and loading
fallbacks, and there is no heavy charting library. Initial load on localhost is
effectively instant; a real deployment would add compression, CDN caching and route-level
code splitting.

#### 21.3 Recommendation quality

The scorer is deterministic and explainable. On the seeded scenario it ranks the intended
apartment first at 100 and correctly explains every awarded dimension. Unit tests cover
boundary behaviour. This is an evaluation of correctness, not of learned accuracy; no
labelled click data exists to compute precision@k. The design is appropriate for a
transparent academic recommender and can be extended with feedback learning.

#### 21.4 Reliability and error rate

During the final smoke pass, expected requests succeeded and intentionally invalid
requests returned the documented 4xx codes. No unhandled `500` occurred after the
property-update fix (an earlier bug loaded an entity with relations and mutated it
incorrectly; the fix loads a plain entity before applying updates). Transactions protect
property + amenity writes, and database constraints prevent duplicate favourites and
preferences.

---

---

### 22. Deployment and CI/CD

#### 22.1 Repository and branching

The project is structured as a monorepo with `backend/`, `frontend/`, `database/`, `documentation/`
and `.github/workflows/`. The intended workflow is:

- `main` — stable, demonstrable code.
- `develop` — integration branch.
- `feature/<name>` — short-lived work branches merged via pull request.
- Commit messages describe the feature or fix; CI must pass before merge.

#### 22.2 Environment configuration

Backend variables: `PORT`, `DATABASE_URL` or `DB_HOST/DB_PORT/DB_USER/DB_PASS/DB_NAME`,
`DB_SYNCHRONIZE`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `UPLOAD_DIR`.
Frontend: `VITE_API_URL`. Secrets are never committed; `.env.example` files document the
required values. `DB_SYNCHRONIZE` is true for first-run convenience and false when the
manual schema is used.

#### 22.3 Build process

- Backend: `npm ci` → `npm run build` (`nest build` → `dist/`) → `node dist/main.js`.
- Frontend: `npm ci` → `npm run build` (`vite build` → `dist/`) → serve `dist/` with any
  static host or `npm run preview`.
- Database: create database; either let TypeORM synchronize or apply `schema.sql`;
  optionally run `npm run seed`.

#### 22.4 Deployment architecture

```mermaid
flowchart LR
  DEV["Developer<br/>commit / pull request"] --> GH["GitHub repository"]
  GH --> CI["GitHub Actions"]
  CI --> BE["Backend job<br/>PostgreSQL 16 service<br/>npm ci → build → Jest"]
  CI --> FE["Frontend job<br/>npm ci → build"]
  BE -->|"pass"| REL["Release artifact"]
  FE -->|"pass"| REL
  REL --> HOST["Deployment target<br/>(VM / PaaS / lab machine)"]
  HOST --> API["NestJS API :3000<br/>/api + /uploads"]
  HOST --> WEB["Static React build<br/>:5173 or CDN"]
  API --> PG[("Managed PostgreSQL")]
  API --> DISK[("Upload volume")]
  USER["Browser"] --> WEB
  WEB -->|"REST + JWT"| API
```

For the lab demonstration, both servers run locally. For a small production deployment,
the frontend can be hosted on Netlify/Vercel/GitHub Pages, the API on Render/Railway/a VM,
and PostgreSQL on a managed service. Uploads would move to S3-compatible storage and
`VITE_API_URL`/CORS would be updated to the public API origin.

#### 22.5 CI workflow

`.github/workflows/ci.yml` runs on pushes and pull requests:

**Backend job**

1. Checkout.
2. Start a PostgreSQL 16 service container with a health check.
3. Set up Node 20 with npm cache.
4. `npm ci` in `backend/`.
5. `npm run build`.
6. `npm test` (7 recommendation tests).

**Frontend job**

1. Checkout.
2. Set up Node 20 with npm cache.
3. `npm ci` in `frontend/`.
4. `npm run build`.

The jobs run independently, so a frontend failure does not hide a backend failure.
A future improvement is to add ESLint/Prettier checks and a Playwright smoke job.

---

[[FIGURE:09-deployment.png|Deployment topology for local development and optional Docker PostgreSQL|6.2]]


---

### 23. Agile Development and Project Management

#### 23.1 Team responsibilities

This submission was completed by a three-member team. The table below records each
member's registration number, primary implementation area and the verification work
they owned.

| Registration | Member | Primary implementation | Verification |
| --- | --- | --- | --- |
| 242730 | Mushaf Abbas Ali | Frontend React UI, responsive views and API integration | Integration and user testing, browser capture |
| 242832 | Muhammad Abdullah | Backend NestJS architecture, REST APIs, security guards and recommendation scorer | API contract suite, security review |
| 242748 | Noman Akhtar | PostgreSQL schema, ERD, constraints and seed data | Database integrity checks, QA testing |

#### 23.2 Product backlog (selected user stories)

| ID | User story | Priority | Status |
| --- | --- | --- | --- |
| US-01 | As a visitor I can register as a tenant or owner so I can use role features | High | Done |
| US-02 | As a user I can log in and out securely | High | Done |
| US-03 | As a user I can view and update my profile | Medium | Done |
| US-04 | As an owner I can create/edit/deactivate/delete my listings | High | Done |
| US-05 | As an owner I can upload validated images | High | Done |
| US-06 | As a tenant I can search/filter/sort listings | High | Done |
| US-07 | As a tenant I can save favourites | Medium | Done |
| US-08 | As a tenant I can send enquiries and track status | High | Done |
| US-09 | As an owner I can accept/reject/close enquiries | High | Done |
| US-10 | As a tenant I can save preferences and see ranked recommendations with reasons | High | Done |
| US-11 | As a user I can create posts and comment | Medium | Done |
| US-12 | As a user I receive in-app notifications | Medium | Done |
| US-13 | As an admin I can manage users, reports and audit logs | High | Done |
| US-14 | As an admin I can export a PDF summary | Low | Done |
| US-15 | As a developer I can run automated tests and CI | Medium | Done |

#### 23.3 Sprint plan and progress

| Sprint | Tasks | Responsible | Status |
| --- | --- | --- | --- |
| Sprint 1 | Requirements, assumptions, ERD, API contract, repo structure, UI wireframes | All three | Completed |
| Sprint 2 | Entities, auth, roles, property CRUD, image upload, seed data | Muhammad Abdullah, Noman Akhtar | Completed |
| Sprint 3 | Search, favourites, enquiries, community, notifications, recommendation module, React pages | Mushaf Abbas Ali, Muhammad Abdullah | Completed |
| Sprint 4 | Admin dashboard, reports, audit, PDF, Postman, tests, CI, report, demo | All three | Completed |

#### 23.4 Milestones

1. Contract and schema agreed.
2. Authenticated API with seeded database.
3. End-to-end tenant and owner workflows.
4. Recommendation feature with reasons.
5. Admin moderation and reporting.
6. Test evidence, documentation and CI.

#### 23.5 Challenges and resolutions

| Challenge | Resolution |
| --- | --- |
| Contract lists `PropertyAmenity` as an entity | Implemented an explicit junction entity with a composite key instead of an implicit TypeORM many-to-many |
| Enum columns in PostgreSQL | Used validated `varchar` columns to keep migrations simple while enforcing values in DTOs |
| Property PATCH returned 500 | Loaded the plain entity before mutation instead of a relation-heavy instance, then verified via API/UI |
| Recommendation explanation drift | Generated reasons in the same branches that award points and covered them with tests |
| Navbar overflow at medium widths | Switched to `navbar-expand-xl` and rechecked multiple viewports |
| Local PostgreSQL password mismatch | Ran the final verification against a temporary PostgreSQL 18 cluster on port 55432 via `DATABASE_URL`; shipped defaults remain port 5432 |
| Image URL portability | Stored only filenames in the database and built `/uploads/...` URLs; the client prefixes the API origin |

---

---

### 24. Results and Discussion

#### 24.1 Achieved functionality

All contract requirements FR-01…FR-14 are implemented and demonstrable. The platform
supports three roles; complete listing CRUD with images; multi-criteria search; details
and favourites; enquiries with status transitions; explainable recommendations; community
posts/comments; notifications; reports and moderation; admin user management; audit logs;
statistics; and PDF export. Authentication, authorization and ownership rules are enforced
on the API and reflected in the UI.

#### 24.2 Performance and user experience

Measured API times were 8–80 ms for common endpoints, with search and recommendation
queries staying under 30 ms. The production bundle is modest for a Bootstrap application
and the UI is responsive at phone, tablet and desktop widths. The review flow is
straightforward: search → inspect → save/contact; owners see enquiries in one place; admins
see moderation and activity in one dashboard.

#### 24.3 AI feature results

The recommender produces sensible, explainable rankings. In the seeded scenario the
expected apartment ranks first with 100 and five reasons. Unit tests verify scoring
boundaries. The honest limitation is that quality is validated by rules and manual
profiles, not by a labelled dataset or online A/B test.

#### 24.4 Planned versus implemented

| Planned | Implemented | Notes |
| --- | --- | --- |
| Role-based marketplace | Yes | Tenant/owner/admin |
| Listing CRUD + images | Yes | Local disk storage |
| Search/filter/sort/pagination | Yes | Amenity names, rent range |
| Favourites/enquiries/notifications | Yes | In-app only |
| Community | Yes | Posts/comments, author/admin deletion |
| Recommendation | Yes | Weighted explainable scoring |
| Admin dashboard/audit/PDF | Yes | 24 aggregate counts, PDFKit |
| Payments/lease/identity | No | Explicitly out of scope |
| Email/SMS/realtime chat | No | Notifications are in-app |
| Maps/external feeds | No | Out of scope |

#### 24.5 Critical discussion

The largest technical risks were correctness of ownership checks and the recommendation
explanation. Both were addressed with service-level rules and deterministic tests. The
main product limitation is data quality: recommendations are only as good as owner-entered
rent, location and amenities, and listings can become stale if owners do not update status.
The admin audit trail and moderation queue partially mitigate abuse but do not replace
identity verification. These trade-offs are acceptable for a lab project and are stated
rather than hidden.

---

[[SCREEN:09-admin-dashboard.png|Administrator dashboard with live platform statistics|5.5]]

[[SCREEN:05-tenant-recommendations.png|Ranked recommendations with scores and reasons|5.4]]


---

### 25. Limitations

1. **Rule-based recommendation** — no learned model, no collaborative filtering and no
   online feedback loop; weights are fixed.
2. **Small evaluation dataset** — eight seeded listings and two profiles; no precision@k
   measurement or statistical significance.
3. **Local file storage** — images are on disk; multi-instance deployments need shared
   object storage.
4. **JWT in localStorage** — convenient for the demo but vulnerable to XSS compared with
   httpOnly cookies; mitigations would include CSP and refresh-token rotation.
5. **No real-time features** — notifications require a page refresh; no WebSocket chat.
6. **No email/SMS** — enquiry and status alerts exist only inside the application.
7. **No payments, leases or identity checks** — the platform supports discovery and
   communication, not a legally binding rental transaction.
8. **Single-language/currency** — English UI, PKR amounts, no localisation.
9. **Limited moderation tooling** — reports are reviewed, but there is no automated
   content classifier or user suspension workflow beyond account activation.
10. **No load testing** — concurrency limits are inferred, not measured.
11. **Manual UI testing** — no Playwright/Cypress suite; browser checks are documented
    smoke tests.
12. **Search scalability** — `ILIKE` queries are fine for the dataset but would need
    full-text/trigram indexes at scale.

---

---

### 26. Future Enhancements

1. **Richer recommendation engine** — learn weights from clicks/favourites, add
   collaborative filtering, diversity/novelty controls and A/B evaluation.
2. **Map integration** — geocode addresses and filter by commute distance.
3. **Real-time chat and push notifications** — WebSockets, service workers, email/SMS.
4. **Payment and lease workflow** — deposit handling, digital agreements, e-signatures.
5. **Identity verification** — owner/tenant verification badges and document checks.
6. **Cloud storage and CDN** — S3-compatible uploads, image resizing and optimisation.
7. **Search at scale** — PostgreSQL full-text/trigram indexes or OpenSearch.
8. **Observability** — structured logs, metrics, tracing and error reporting.
9. **Automated UI testing** — Playwright journeys for all roles in CI.
10. **Localisation** — Urdu/English UI, currency and date preferences.
11. **Mobile application** — React Native client reusing the API.
12. **Advanced moderation** — spam detection, duplicate-listing detection, appeal flow.

---

---

### 27. Conclusion

The project set out to make rental discovery more structured, transparent and trustworthy
for individual tenants and owners. The implemented platform delivers that workflow:
secure role-based accounts, complete listing management with validated images,
multi-criteria search, favourites, enquiries with a clear status lifecycle, community
discussion, notifications, moderation and an explainable recommendation feature. It uses
React, NestJS, TypeORM and PostgreSQL, with JWT/bcrypt security, DTO validation, global
guards and ownership checks.

The intelligent component is integrated into the main product rather than bolted on: it
consumes the same preferences, database and API conventions, and returns scores with
reasons that users can understand. Testing covered scoring rules, API success/failure
paths, security boundaries, build verification and browser workflows. The result meets
the original objectives and provides a solid foundation for the future enhancements in
Section 22. The main lessons were that authorization must be enforced in services as well
as guards, that explainability is a design constraint rather than a post-processing step,
and that clean data modelling makes both the API and the UI simpler.

---

---

### 28. References

1. React Team. *React Documentation*. https://react.dev/ (accessed December 2026).
2. NestJS. *NestJS Documentation*. https://docs.nestjs.com/ (accessed December 2026).
3. PostgreSQL Global Development Group. *PostgreSQL 18 Documentation*.
   https://www.postgresql.org/docs/ (accessed December 2026).
4. TypeORM. *TypeORM Documentation*. https://typeorm.io/ (accessed December 2026).
5. Bootstrap Team. *Bootstrap 5 Documentation*. https://getbootstrap.com/docs/5.3/
   (accessed December 2026).
6. Postman. *Learning Center*. https://learning.postman.com/ (accessed December 2026).
7. GitHub. *GitHub Actions Documentation*. https://docs.github.com/actions (accessed
   December 2026).
8. Jest. *Jest Documentation*. https://jestjs.io/docs/getting-started (accessed December
   2026).
9. OWASP Foundation. *OWASP Top Ten*. https://owasp.org/www-project-top-ten/ (accessed
   December 2026).
10. Zameen.com. *Property portal*. https://www.zameen.com/ (accessed December 2026).
11. OLX Pakistan. *Classifieds marketplace*. https://www.olx.com.pk/ (accessed December
    2026).
12. Air University. *Full Stack Web Development Lab (CS-301L) Project Guidelines*.
    Course handout, 2026.

---

---

### 29. Appendices

#### Appendix A — Complete API list

| # | Method | Endpoint | Access |
| --- | --- | --- | --- |
| 1 | GET | `/api/health` | Public |
| 2 | POST | `/api/auth/register` | Public |
| 3 | POST | `/api/auth/login` | Public |
| 4 | GET | `/api/auth/me` | Authenticated |
| 5 | GET | `/api/users/profile` | Authenticated |
| 6 | PATCH | `/api/users/profile` | Authenticated |
| 7 | GET | `/api/users` | Admin |
| 8 | PATCH | `/api/users/:id/role` | Admin |
| 9 | PATCH | `/api/users/:id/status` | Admin |
| 10 | GET | `/api/properties` | Public |
| 11 | GET | `/api/properties/mine` | Owner |
| 12 | GET | `/api/properties/:id` | Public |
| 13 | POST | `/api/properties` | Owner |
| 14 | PATCH | `/api/properties/:id` | Owner |
| 15 | DELETE | `/api/properties/:id` | Owner/Admin |
| 16 | POST | `/api/properties/:id/images` | Owner |
| 17 | DELETE | `/api/properties/:id/images/:imageId` | Owner |
| 18 | GET | `/api/amenities` | Public |
| 19 | GET | `/api/favourites` | Tenant |
| 20 | POST | `/api/favourites/:propertyId` | Tenant |
| 21 | DELETE | `/api/favourites/:propertyId` | Tenant |
| 22 | POST | `/api/enquiries` | Tenant |
| 23 | GET | `/api/enquiries/mine` | Tenant |
| 24 | GET | `/api/enquiries/received` | Owner |
| 25 | PATCH | `/api/enquiries/:id/status` | Owner |
| 26 | GET | `/api/preferences` | Tenant |
| 27 | PUT | `/api/preferences` | Tenant |
| 28 | GET | `/api/recommendations` | Tenant |
| 29 | GET | `/api/posts` | Public |
| 30 | POST | `/api/posts` | Authenticated |
| 31 | GET | `/api/posts/:id` | Public |
| 32 | POST | `/api/posts/:id/comments` | Authenticated |
| 33 | DELETE | `/api/posts/:id` | Author/Admin |
| 34 | GET | `/api/notifications` | Authenticated |
| 35 | PATCH | `/api/notifications/:id/read` | Authenticated |
| 36 | PATCH | `/api/notifications/read-all` | Authenticated |
| 37 | POST | `/api/reports` | Authenticated |
| 38 | GET | `/api/reports` | Admin |
| 39 | PATCH | `/api/reports/:id` | Admin |
| 40 | GET | `/api/admin/stats` | Admin |
| 41 | GET | `/api/admin/audit-logs` | Admin |
| 42 | GET | `/api/admin/report/pdf` | Admin |

#### Appendix B — Sample requests and responses

**Login**

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "tenant@rental.test", "password": "Tenant@123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": 4, "name": "Muhammad Abdullah", "email": "tenant@rental.test", "role": "tenant", "isActive": true, "createdAt": "2026-12-07T16:39:43.000Z" }
}
```

**Recommendation item**

```json
{
  "property": { "id": 1, "title": "Executive 2-Bed Apartment in F-11", "rent": 56000, "city": "Islamabad", "type": "apartment", "bedrooms": 2, "amenities": [{ "id": 1, "name": "WiFi" }], "images": [] },
  "score": 100,
  "reasons": ["Within your maximum budget", "Located in Islamabad", "Property type matches (apartment)", "2 bedroom(s) as requested", "3 of 3 preferred amenities available"]
}
```

**Error**

```json
{ "statusCode": 403, "message": "You do not own this property", "error": "Forbidden" }
```

#### Appendix C — Database schema

See `database/schema.sql` for the complete DDL and `database/README.md` for table
descriptions, constraints, indexes, ERD and normalization notes.

#### Appendix D — Test evidence

Test evidence is archived with the submission. `documentation/TEST_RESULTS.md` records
the executed commands and the observed outputs, and
`documentation/test-artifacts/api-test-results.json` stores the machine-written result of
every one of the 71 API checks (request, status code, elapsed time and assertion outcome).
The Jest recommendation suite (7/7) and both production builds are recorded there as well.
`documentation/MANUAL_TESTING_PLAN.md` lists the full manual matrix, including the
environment-recovery scenarios that were exercised by hand.

#### Appendix E — Postman collection

`postman/SmartRental.postman_collection.json` and
`postman/SmartRental.postman_environment.json` — import both, run the login requests, then
execute folders in order. Create requests save IDs automatically.

#### Appendix F — Repository and deployment information

- Source: `backend/`, `frontend/`, `database/`, `documentation/`, `diagrams/`, `screenshots/`, `reports/`, `postman/`
- CI: `.github/workflows/ci.yml`
- Demo accounts: `admin@rental.test / Admin@123`, `owner@rental.test / Owner@123`,
  `tenant@rental.test / Tenant@123`
- Local URLs: frontend `http://localhost:5173`, API `http://localhost:3000/api`
- Database schema: `database/schema.sql`; seed: `cd backend && npm run seed`
- Production build: `cd backend && npm run build`; `cd frontend && npm run build`

---
