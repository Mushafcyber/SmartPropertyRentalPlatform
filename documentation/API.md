# API Reference — Smart Property Rental and Community Platform

- **Base URL:** `http://localhost:3000/api`
- **Static uploads:** `http://localhost:3000/uploads/<filename>`
- **Content type:** `application/json` (except image upload: `multipart/form-data`; PDF export: `application/pdf`)
- **Authentication:** `Authorization: Bearer <jwt>`
- **JWT payload:** `{ "sub": <userId>, "email": "<email>", "role": "tenant|owner|admin" }`
- **Dates:** ISO-8601 strings, e.g. `2026-12-07T16:47:39.164Z`
- **IDs:** integers
- **JSON keys:** camelCase

## Conventions

### List responses

All collections use the contract envelope:

```json
{
  "data": [],
  "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

`page` defaults to `1`, `limit` defaults to `10`, and `limit` is capped at `100`.
Single resources are returned as plain objects (no `data` wrapper). The one intentional
exception is `GET /recommendations`, which returns a plain ranked array because it is a
ranking result rather than a paginated collection.

### Error responses

NestJS default error shape:

```json
{
  "statusCode": 400,
  "message": ["rent must be an integer number"],
  "error": "Bad Request"
}
```

`message` is a string for business errors and an array for validation errors. Common
status codes:

| Code | Meaning |
| --- | --- |
| 200 | Successful GET/PATCH/PUT/DELETE |
| 201 | Successful POST that creates a resource |
| 400 | Validation failure, missing field, bad upload, invalid state |
| 401 | Missing, expired or invalid JWT |
| 403 | Authenticated but wrong role, inactive account, or not the owner |
| 404 | Resource not found (including invalid numeric IDs) |
| 409 | Duplicate email |
| 500 | Unexpected server error |

### Enumerations

| Enum | Values |
| --- | --- |
| Role | `tenant`, `owner`, `admin` |
| Property type | `house`, `apartment`, `room`, `shop` |
| Property status | `available`, `rented`, `inactive` |
| Enquiry status | `pending`, `accepted`, `rejected`, `closed` |
| Report target | `property`, `post` |
| Report status | `open`, `resolved`, `dismissed` |

---

## 1. Health

### GET /health — public

```bash
curl http://localhost:3000/api/health
```

```json
{ "status": "ok", "service": "smart-rental-api" }
```

---

## 2. Authentication

### POST /auth/register — public

Body:

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | 2-100 characters; must contain a letter; only letters, spaces, apostrophes, hyphens and periods |
| `email` | string | valid email, max 150, unique (case-insensitive); trimmed and lowercased |
| `password` | string | 6-72 characters |
| `role` | string | `tenant` or `owner` only |

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"New Tenant","email":"new.tenant@example.com","password":"Secret@123","role":"tenant"}'
```

**201 Created**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 6,
    "name": "New Tenant",
    "email": "new.tenant@example.com",
    "role": "tenant",
    "isActive": true,
    "createdAt": "2026-12-07T17:00:00.000Z"
  }
}
```

Errors: `400` invalid body/role; `409` email already registered.

### POST /auth/login — public

Returns `200 OK` (not 201) with a token and public user.

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tenant@rental.test","password":"Tenant@123"}'
```

**200 OK** — same `{ token, user }` shape as registration.

Email is trimmed and matched case-insensitively; the password must be 6-72 characters.
Errors: `400` missing/invalid email or password (including a password outside 6-72);
`401` wrong credentials; `403` deactivated account.

### GET /auth/me — authenticated

Returns the current public user. Requires `Authorization`.

---

## 3. Users

### GET /users/profile — authenticated

```json
{
  "id": 4,
  "name": "Muhammad Abdullah",
  "email": "tenant@rental.test",
  "role": "tenant",
  "isActive": true,
  "createdAt": "2026-12-07T16:39:43.000Z"
}
```

### PATCH /users/profile — authenticated

Body (all optional, at least one meaningful field):

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | 2-100; same name rule as registration |
| `email` | string | valid, unique; trimmed and lowercased |
| `currentPassword` | string | required when changing password |
| `newPassword` | string | 6–72 |

```bash
curl -X PATCH http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Muhammad A.","currentPassword":"Tenant@123","newPassword":"Tenant@456"}'
```

Returns the updated user. Errors: `400` missing current password/incorrect password; `409` email taken.

### GET /users — admin

Query: `page`, `limit`, `role`, `q` (name/email contains), `isActive=true|false`.

```bash
curl "http://localhost:3000/api/users?role=tenant&isActive=true&page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

Returns `{ data: PublicUser[], meta }`.

### PATCH /users/:id/role — admin

Body: `{ "role": "owner" }` (`tenant|owner|admin`). Cannot change own role.
Writes an audit log and notifies the user. Returns updated user.

### PATCH /users/:id/status — admin

Body: `{ "isActive": false }`. Cannot deactivate own account.
Writes an audit log and notifies the user. Returns updated user.

---

## 4. Properties

### GET /properties — public

Query parameters:

| Param | Type | Description |
| --- | --- | --- |
| `q` | string | case-insensitive match on title, description, address or city |
| `city` | string | case-insensitive contains |
| `minRent` / `maxRent` | integer | inclusive monthly rent bounds |
| `type` | enum | `house`, `apartment`, `room`, `shop` |
| `bedrooms` | integer | minimum bedrooms (`>=`) |
| `amenities` | string | comma-separated amenity **names**, e.g. `WiFi,Parking`; listings must contain all |
| `sortBy` | string | `createdAt` (default), `rent`, `bedrooms`, `title` |
| `order` | string | `asc` or `desc` (default `desc`) |
| `page` / `limit` | integer | pagination; limit capped at 100 |

```bash
curl "http://localhost:3000/api/properties?city=Islamabad&minRent=20000&maxRent=100000&type=apartment&bedrooms=2&amenities=WiFi,Parking&sortBy=rent&order=asc&page=1&limit=10"
```

**200 OK**

```json
{
  "data": [
    {
      "id": 1,
      "title": "Executive 2-Bed Apartment in F-11",
      "description": "Bright and fully furnished apartment ...",
      "rent": 56000,
      "address": "F-11 Markaz, Street 12",
      "city": "Islamabad",
      "type": "apartment",
      "bedrooms": 2,
      "bathrooms": 2,
      "status": "available",
      "ownerId": 2,
      "createdAt": "2026-12-07T16:39:43.608Z",
      "owner": { "id": 2, "name": "Ali Raza" },
      "images": [{ "id": 1, "url": "/uploads/2f5c...png" }],
      "amenities": [
        { "id": 6, "name": "Elevator" },
        { "id": 3, "name": "Furnished" },
        { "id": 2, "name": "Parking" }
      ]
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

Notes:
- Public list/detail return every status (`available`, `rented`, `inactive`) because no public status filter is part of the contract. The frontend renders a badge for each.
- `images[].url` is relative; the frontend prefixes `http://localhost:3000`.
- Errors: `400` invalid enum/number.

### GET /properties/:id — public

Returns one serialized property (shape above). `404` when the ID does not exist.

### GET /properties/mine — owner

Returns the authenticated owner's listings as `{ data, meta }` (newest first).
Optional `page`, `limit`. A non-owner receives `403`.

### POST /properties — owner

Body:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | 3–150 |
| `description` | string | 10–5000 |
| `rent` | integer | 0–100,000,000 |
| `address` | string | 3–200 |
| `city` | string | 2–100 |
| `type` | enum | required |
| `bedrooms` | integer | 0–50 |
| `bathrooms` | integer | 0–50 |
| `status` | enum | optional, default `available` |
| `amenityIds` | integer[] | optional, unique, must exist |

```bash
curl -X POST http://localhost:3000/api/properties \
  -H "Authorization: Bearer $OWNER_TOKEN" -H "Content-Type: application/json" \
  -d '{
    "title":"Studio near University","description":"Quiet studio with WiFi and parking.",
    "rent":30000,"address":"Sector H-13","city":"Islamabad","type":"apartment",
    "bedrooms":1,"bathrooms":1,"amenityIds":[1,2]
  }'
```

**201 Created** — serialized property. Errors: `400` validation/unknown amenity; `403` non-owner.

### PATCH /properties/:id — owner

Any subset of the create fields. Owner must match. `404` unknown property, `403` different owner, `400` invalid values.

```bash
curl -X PATCH http://localhost:3000/api/properties/1 \
  -H "Authorization: Bearer $OWNER_TOKEN" -H "Content-Type: application/json" \
  -d '{"rent":57000,"status":"available"}'
```

**200 OK** — updated property.

### DELETE /properties/:id — owner of the listing or admin

Deletes images from disk and removes the listing (related favourites/enquiries cascade).
Returns `{ "message": "Property deleted" }`. `404` unknown, `403` another owner.

### POST /properties/:id/images — owner

`multipart/form-data`, field name **`images`**, up to 10 files, each max **2 MB**.
Allowed: JPG, JPEG, PNG, WEBP (MIME and extension checked). Files are stored as UUID names.

```bash
curl -X POST http://localhost:3000/api/properties/1/images \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -F "images=@house1.jpg" -F "images=@house2.png"
```

**201 Created** — updated serialized property including new `images`.

Errors: `400` no files, wrong type, file too large; `403` not the owner; `404` unknown property.

### DELETE /properties/:id/images/:imageId — owner

Removes the image record and file. Returns `{ "message": "Image deleted" }`.
`404` when the image does not belong to that property.

---

## 5. Amenities

### GET /amenities — public

```json
{
  "data": [
    { "id": 4, "name": "Air Conditioning" },
    { "id": 6, "name": "Elevator" }
  ],
  "meta": { "page": 1, "limit": 8, "total": 8, "totalPages": 1 }
}
```

Names are sorted alphabetically. The list envelope is used so every collection follows
the same contract shape.

---

## 6. Favourites — tenant

### GET /favourites

Query: `page`, `limit`.

```json
{
  "data": [
    {
      "id": 1,
      "propertyId": 1,
      "property": { "id": 1, "title": "Executive 2-Bed Apartment in F-11", "...": "..." }
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

### POST /favourites/:propertyId

**201 Created**

```json
{ "id": 4, "tenantId": 4, "propertyId": 2 }
```

Idempotent: adding the same favourite again returns the existing row (`201`).
`404` unknown property.

### DELETE /favourites/:propertyId

**200 OK** — `{ "message": "Favourite removed" }`; `404` if not favourited.

---

## 7. Rental enquiries

### POST /enquiries — tenant

Body: `{ "propertyId": 1, "message": "I would like to visit this weekend." }`
(`message` 5-1000 characters after trimming). The property must exist and be `available`.

The enquiry is stored in `rental_enquiries` with the tenant ID and property ID. It is
routed to the **owner of that property** (`properties.ownerId`), who sees it at
`GET /enquiries/received` and receives an `enquiry` notification. For example, enquiries
on listings 5-8 go to Sara Khan (`owner2@rental.test`).

**201 Created**

```json
{
  "id": 3,
  "tenantId": 4,
  "propertyId": 1,
  "message": "I would like to visit this weekend.",
  "status": "pending",
  "createdAt": "2026-12-07T17:10:00.000Z",
  "tenant": { "id": 4, "name": "Muhammad Abdullah", "email": "tenant@rental.test" },
  "property": {
    "id": 1, "title": "Executive 2-Bed Apartment in F-11", "city": "Islamabad",
    "rent": 56000, "type": "apartment", "bedrooms": 2, "bathrooms": 2,
    "status": "available", "images": []
  }
}
```

Errors: `400` unavailable property; `404` property missing; `403` non-tenant.

### GET /enquiries/mine — tenant

Returns the tenant's enquiries with nested property summary, newest first.

### GET /enquiries/received — owner

Returns enquiries for the owner's properties, including tenant contact details.

### PATCH /enquiries/:id/status — owner

Body: `{ "status": "accepted" }` — allowed `accepted`, `rejected`, `closed`.
Only the owner of the property may update it. Notifies the tenant.

**200 OK** — updated enquiry. Errors: `400` invalid status; `403` not the property owner; `404` unknown enquiry.

---

## 8. Preferences — tenant

### GET /preferences

Returns the saved preference record:

```json
{
  "id": 1,
  "tenantId": 4,
  "minBudget": 25000,
  "maxBudget": 65000,
  "city": "Islamabad",
  "type": "apartment",
  "bedrooms": 2,
  "amenityIds": [1, 2, 3]
}
```

**404** `{ "statusCode": 404, "message": "Preferences not found. Set your preferences first." }`
until the tenant saves preferences.

### PUT /preferences

Body (all required except `amenityIds`):

```json
{
  "minBudget": 30000,
  "maxBudget": 60000,
  "city": "Islamabad",
  "type": "apartment",
  "bedrooms": 2,
  "amenityIds": [1, 2, 3]
}
```

Upsert semantics: creates or replaces the tenant's preferences. **200 OK**.
Errors: `400` `minBudget > maxBudget`, unknown amenity IDs, invalid enum.

---

## 9. Recommendations — tenant

### GET /recommendations

Requires saved preferences. Scores every **available** listing out of 100 and returns a
ranked array (descending score, then newest listing):

```json
[
  {
    "property": { "id": 1, "title": "Executive 2-Bed Apartment in F-11", "...": "..." },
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

Scoring weights: budget 30, city 20, type 15, bedrooms 15, amenities 20. A listing just
above budget still earns partial budget points; bedroom difference of one earns 8/15.
The reason strings are generated from the same rules and displayed in the UI.

Errors: `400` no preferences saved; `403` non-tenant.

---

## 10. Community

### GET /posts — public

Query: `page`, `limit`, `q` (title/content contains). Newest first.

```json
{
  "data": [
    {
      "id": 1,
      "authorId": 4,
      "title": "Best areas to live near NUST",
      "content": "I am moving to Islamabad ...",
      "createdAt": "2026-12-07T16:39:43.700Z",
      "author": { "id": 4, "name": "Muhammad Abdullah" },
      "commentCount": 2
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 3, "totalPages": 1 }
}
```

### GET /posts/:id — public

Post fields plus `comments`, oldest first:

```json
{
  "id": 1,
  "authorId": 4,
  "title": "Best areas to live near NUST",
  "content": "...",
  "createdAt": "...",
  "author": { "id": 4, "name": "Muhammad Abdullah" },
  "commentCount": 2,
  "comments": [
    {
      "id": 1,
      "postId": 1,
      "authorId": 5,
      "content": "G-11 is well connected ...",
      "createdAt": "...",
      "author": { "id": 5, "name": "Ayesha Malik" }
    }
  ]
}
```

`404` when the post does not exist.

### POST /posts — authenticated

Body: `{ "title": "3–150 chars", "content": "10–5000 chars" }` → **201 Created** post.
Notifies nobody; author is the token user.

### POST /posts/:id/comments — authenticated

Body: `{ "content": "1–1000 chars" }` → **201 Created** comment.
Notifies the post author when the commenter is someone else. `404` unknown post.

### DELETE /posts/:id — author or admin

Returns `{ "message": "Post deleted" }`. Comments cascade. Admin deletion is audited.
`403` another user's post; `404` unknown post.

---

## 11. Notifications — authenticated

### GET /notifications

Query: `page`, `limit`. Newest first.

```json
{
  "data": [
    {
      "id": 9,
      "userId": 4,
      "type": "enquiry_status",
      "message": "Your enquiry for \"Family House in Bahria Town Phase 4\" was marked as accepted.",
      "isRead": true,
      "createdAt": "2026-12-07T16:47:39.164Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 5, "totalPages": 1 }
}
```

### PATCH /notifications/:id/read

Marks one notification read. **200 OK** with the notification. `404` if it is not the
current user's notification.

### PATCH /notifications/read-all

**200 OK**

```json
{ "message": "All notifications marked as read", "updated": 4 }
```

---

## 12. Reports & moderation

### POST /reports — authenticated

Body:

```json
{ "targetType": "property", "targetId": 1, "reason": "The photos do not match the property." }
```

`reason` 5–1000 chars. Target must exist. Notifies all active admins. **201 Created**:

```json
{
  "id": 2,
  "reporterId": 4,
  "targetType": "property",
  "targetId": 1,
  "reason": "The photos do not match the property.",
  "status": "open",
  "createdAt": "2026-12-07T17:20:00.000Z",
  "reporter": { "id": 4, "name": "Muhammad Abdullah", "email": "tenant@rental.test" }
}
```

Errors: `404` property/post target missing; `400` invalid target type.

### GET /reports — admin

Query: `page`, `limit`, `status` (`open|resolved|dismissed`), `targetType` (`property|post`).
Returns reports with nested reporter.

### PATCH /reports/:id — admin

Body: `{ "status": "resolved" }`. Writes an audit log and notifies the reporter.
**200 OK** updated report. `404` unknown report.

---

## 13. Admin

### GET /admin/stats — admin

```json
{
  "users": { "total": 5, "tenants": 2, "owners": 2, "admins": 1, "active": 5 },
  "properties": {
    "total": 8, "available": 6, "rented": 1, "inactive": 1,
    "houses": 2, "apartments": 3, "rooms": 2, "shops": 1
  },
  "enquiries": { "total": 2, "pending": 1, "accepted": 1, "rejected": 0, "closed": 0 },
  "community": { "posts": 3, "comments": 3 },
  "reports": { "open": 1, "resolved": 0, "dismissed": 0 },
  "favourites": 2
}
```

### GET /admin/audit-logs — admin

Query: `page`, `limit`. Newest first. Each item includes nested `admin`:

```json
{
  "data": [
    {
      "id": 5,
      "adminId": 1,
      "action": "REPORT_EXPORTED",
      "targetType": "report",
      "targetId": null,
      "createdAt": "2026-12-07T17:30:00.000Z",
      "admin": { "id": 1, "name": "Platform Admin", "email": "admin@rental.test" }
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

### GET /admin/report/pdf — admin

Streams a PDF (`Content-Type: application/pdf`, attachment
`platform-report.pdf`) containing user, property, enquiry, community and moderation
summary plus the eight most recent reports. The export itself is recorded in
`audit_logs` as `REPORT_EXPORTED`. No JSON body.

---

## 14. Contract error examples

### 400 — missing required field

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"not-an-email"}'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "message": [
    "name must be longer than or equal to 2 characters",
    "email must be an email",
    "password must be shorter than or equal to 72 characters",
    "password must be longer than or equal to 6 characters",
    "password must be a string",
    "role must be one of the following values: tenant, owner"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 401 — missing or invalid token

```bash
curl -i http://localhost:3000/api/users/profile
```

```json
{ "message": "Unauthorized", "statusCode": 401 }
```

### 403 — wrong role

```bash
curl -i http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer $TENANT_TOKEN"
```

```json
{ "message": "Forbidden resource", "statusCode": 403, "error": "Forbidden" }
```

### 403 — ownership violation

Creating a property as a tenant reaches the role guard, while editing another owner's
property reaches the service:

```json
{ "message": "You do not own this property", "statusCode": 403, "error": "Forbidden" }
```

### 404 — unknown ID

```bash
curl -i http://localhost:3000/api/properties/99999
```

```json
{ "message": "Property not found", "statusCode": 404, "error": "Not Found" }
```

### 400 — no preferences for recommendations

```json
{
  "message": "Set your preferences before requesting recommendations",
  "statusCode": 400,
  "error": "Bad Request"
}
```

### 409 — duplicate email

```json
{
  "message": "Email is already registered",
  "statusCode": 409,
  "error": "Conflict"
}
```
