# Database Design

**Smart Property Rental and Community Platform — PostgreSQL schema reference**

PostgreSQL database for the Smart Property Rental and Community Platform. The schema is
defined twice, intentionally:

| Source | Purpose |
| --- | --- |
| `backend/src/entities/*.entity.ts` | TypeORM entities used by the running NestJS API |
| `database/schema.sql` | Standalone reference DDL for manual database setup and review |

Both definitions describe the same 13 tables. When `DB_SYNCHRONIZE=true` the backend
creates the structure automatically. When `DB_SYNCHRONIZE=false` apply `schema.sql`
first, then start the API.

## 1. Requirements

- PostgreSQL 14 or newer (tested on PostgreSQL 18.7)
- `psql` / `createdb` available on the PATH (or use pgAdmin)

## 2. Create the database

```bash
createdb -U postgres smart_rental
```

Or interactively:

```bash
psql -U postgres -c "CREATE DATABASE smart_rental;"
```

## 3. Option A — let TypeORM create the schema (recommended for the demo)

`backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=smart_rental
DB_SYNCHRONIZE=true
```

```bash
cd backend
npm install
npm run seed
npm run start:dev
```

## 4. Option B — apply `schema.sql` manually

```bash
psql -U postgres -d smart_rental -v ON_ERROR_STOP=1 -f database/schema.sql
```

Set `DB_SYNCHRONIZE=false` in `backend/.env`, then seed and start:

```bash
cd backend
npm install
npm run seed
npm run start:dev
```

The schema file is wrapped in a transaction and is safe to inspect before running.
It has been verified against an empty PostgreSQL database: it creates 13 tables and
40 indexes/constraints without errors.

## 5. Reset the database (development only)

```bash
psql -U postgres -c "DROP DATABASE IF EXISTS smart_rental;"
psql -U postgres -c "CREATE DATABASE smart_rental;"
cd backend && npm run seed
```

With `DB_SYNCHRONIZE=true`, dropping and recreating the database is the cleanest reset
because the seed script intentionally refuses to run when users already exist.

## 6. Seed data

`npm run seed` (from `backend/`) inserts:

- 5 users: 1 admin, 2 owners, 2 tenants
- 8 amenities: WiFi, Parking, Furnished, Air Conditioning, Security, Elevator, Garden, Water Supply
- 8 properties across Islamabad, Rawalpindi, Lahore and Karachi (available, rented and inactive)
- 1 tenant preference (Islamabad, apartment, 30,000–60,000, 2 bedrooms, WiFi/Parking/Furnished)
- 2 favourites, 2 enquiries, 3 community posts, 3 comments
- 3 notifications and 1 open moderation report

Demo credentials:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@rental.test` | `Admin@123` |
| Owner | `owner@rental.test` | `Owner@123` |
| Owner 2 | `owner2@rental.test` | `Owner@123` |
| Tenant | `tenant@rental.test` | `Tenant@123` |
| Tenant 2 | `tenant2@rental.test` | `Tenant@123` |

## 7. Tables

| # | Table | Purpose | Primary key | Important columns |
| --- | --- | --- | --- | --- |
| 1 | `users` | Registered accounts and roles | `id` | `name`, `email` (unique), `password_hash`, `role`, `is_active`, `created_at` |
| 2 | `amenities` | Master list of property amenities | `id` | `name` (unique) |
| 3 | `properties` | Rental listings | `id` | `title`, `rent`, `city`, `type`, `bedrooms`, `bathrooms`, `status`, `owner_id` → users |
| 4 | `property_images` | Uploaded listing images | `id` | `property_id` → properties, `path` (stored filename) |
| 5 | `property_amenities` | Explicit many-to-many junction | (`property_id`, `amenity_id`) | both columns → parent tables, cascade delete |
| 6 | `favourites` | Tenant saved listings | `id` | `tenant_id` → users, `property_id` → properties, unique pair |
| 7 | `rental_enquiries` | Tenant enquiries to owners | `id` | `tenant_id`, `property_id`, `message`, `status`, `created_at` |
| 8 | `tenant_preferences` | Recommendation inputs | `id` | `tenant_id` (unique), `min_budget`, `max_budget`, `city`, `type`, `bedrooms`, `amenity_ids` |
| 9 | `community_posts` | Community discussions | `id` | `author_id` → users, `title`, `content`, `created_at` |
| 10 | `comments` | Replies to community posts | `id` | `post_id` → community_posts, `author_id` → users, `content` |
| 11 | `notifications` | In-app notifications | `id` | `user_id` → users, `type`, `message`, `is_read`, `created_at` |
| 12 | `reports` | Moderation reports for properties/posts | `id` | `reporter_id`, `target_type`, `target_id`, `reason`, `status` |
| 13 | `audit_logs` | Sensitive administrator actions | `id` | `admin_id`, `action`, `target_type`, `target_id`, `created_at` |

## 8. Relationships

- `users (1) ──< properties`: an owner can publish many listings.
- `users (1) ──< favourites`, `users (1) ──< rental_enquiries`, `users (1) ──< notifications`: user-owned records cascade on user deletion.
- `properties (1) ──< property_images`: images are removed with their listing.
- `properties (M) ──< property_amenities >── (N) amenities`: explicit junction table.
- `properties (1) ──< favourites`, `properties (1) ──< rental_enquiries`: listing-owned records cascade.
- `community_posts (1) ──< comments`: comments cascade with the post.
- `users (1) ── tenant_preferences (0..1)`: one preference record per tenant.
- `reports` and `audit_logs` reference a target by (`target_type`, `target_id`) because a report can point to either a property or a post.

## 9. Constraints and indexes

Integrity rules enforced by the schema:

- Unique email on `users`; unique amenity name; unique favourite pair; unique tenant preference.
- Partial unique index `uq_pending_enquiry` on `(tenant_id, property_id) WHERE status = 'pending'`.
  A tenant may enquire about the same property again after the earlier enquiry is accepted,
  rejected or closed, but never while one is still pending. The service returns `409` first;
  the index is the database-level backstop for a race condition.
- Foreign keys with `ON DELETE CASCADE` for dependent records and `ON DELETE RESTRICT` for `properties.owner_id`.
- Enum-like columns (`role`, `type`, `status`) are `VARCHAR` validated by the API's DTOs and `CHECK`-free for portability. The API only accepts the documented enum values.
- Indexes on frequent filters and joins: property city/rent/type/status/owner/created_at, enquiry tenant/property/status/created_at, favourites property, images property, notifications user/created_at, posts author/created_at, comments post, reports status/created_at, audit created_at, users role/active.

## 10. ER diagram

The full entity-relationship diagram is `diagrams/05-erd.png` (also Figure 5 in the project
report). The thirteen tables and their cardinalities are:

- `users (1) ──< properties`: one owner publishes many listings.
- `properties (1) ──< property_images`, `property_amenities`, `favourites`, `rental_enquiries`.
- `amenities (1) ──< property_amenities >── (M) properties`: explicit junction table.
- `users (1) ── tenant_preferences (0..1)`: one preference row per tenant.
- `users (1) ──< community_posts`, `comments`, `notifications`, `reports`, `audit_logs`.
- `community_posts (1) ──< comments`.
- `reports` and `audit_logs` reference a target by (`target_type`, `target_id`) because a
  report can point to either a property or a post without nullable foreign keys.
- A tenant may have at most one **pending** enquiry per property (partial unique index).

## 11. Normalization notes

- **1NF:** every column holds a single atomic value. The only array column, `tenant_preferences.amenity_ids`, is a deliberate denormalization of a small preference set used by the recommendation scorer; the canonical amenity catalogue and property links remain normalized.
- **2NF:** all non-key columns depend on the whole primary key. The junction table has no non-key attributes.
- **3NF:** no transitive dependencies. Owner details live in `users`, amenity names in `amenities`, and listing images in `property_images`.
- **Integrity:** uniqueness of favourite pairs and one preference record per tenant prevents duplicate business records.

## 12. Useful queries

```sql
-- Current listings per city
SELECT city, COUNT(*) AS listings, AVG(rent)::int AS avg_rent
FROM properties WHERE status = 'available'
GROUP BY city ORDER BY listings DESC;

-- Enquiry workload per owner
SELECT u.name, COUNT(e.id) AS enquiries
FROM users u
JOIN properties p ON p.owner_id = u.id
LEFT JOIN rental_enquiries e ON e.property_id = p.id
WHERE u.role = 'owner'
GROUP BY u.id, u.name;

-- Amenities of a listing
SELECT a.name
FROM amenities a
JOIN property_amenities pa ON pa.amenity_id = a.id
WHERE pa.property_id = 1
ORDER BY a.name;
```


## 13. Seed determinism and verified counts

`npm run seed` runs inside a single transaction and skips insertion when `users` already
contain rows, so it is safe to re-run. On an empty database the final verification produced:

| Object | Count | Notes |
| --- | ---: | --- |
| Users | 5 | admin 1, owners 2 and 3, tenants 4 and 5 |
| Amenities | 8 | WiFi, Parking, Furnished, Air Conditioning, Security, Elevator, Garden, Water Supply |
| Properties | 8 | listings 1–4 owned by user 2, listings 5–8 by user 3 |
| Property amenity links | 27 | explicit junction rows |
| Property images | 0 | images exist only after an owner uploads them |
| Tenant preferences | 1 | tenant 4: Islamabad, apartment, 30,000–60,000, 2 bedrooms |
| Favourites | 2 | one for each seeded tenant |
| Rental enquiries | 2 | one pending, one resolved |
| Community posts | 3 | with 3 comments |
| Notifications | 4 | welcome, enquiry, enquiry status and report alerts |
| Reports | 1 | open moderation report |
| Audit logs | 0 | written only by administrator actions |
| Tables | 13 | after `synchronize` or `schema.sql` |

These counts describe a **freshly seeded** database. A working demo database may contain
additional rows created while testing (extra accounts, enquiries or notifications); the seed
script never deletes or duplicates existing data.

The partial index was confirmed present after seeding:

```sql
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'rental_enquiries' AND indexname = 'uq_pending_enquiry';
```

## 14. Backup and restore (optional)

```bash
pg_dump -U postgres -d smart_rental -Fc -f smart_rental.dump
pg_restore -U postgres -d smart_rental_restored smart_rental.dump
```

For the academic submission the seed script is the canonical way to recreate the demo data;
a dump is only useful when the live database must be preserved exactly.
