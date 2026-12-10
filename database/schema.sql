-- ============================================================================
-- Smart Property Rental and Community Platform
-- PostgreSQL schema (reference DDL)
-- ----------------------------------------------------------------------------
-- This file mirrors the TypeORM entities used by the NestJS backend.
-- The backend creates the same structure automatically when DB_SYNCHRONIZE=true.
-- Use this file when you prefer to create the database manually.
--
-- Create the database first (once):
--   createdb -U postgres smart_rental
-- Apply this schema:
--   psql -U postgres -d smart_rental -f database/schema.sql
-- Then seed demonstration data from the backend:
--   cd backend && npm run seed
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- users
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'tenant',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role   ON users (role);
CREATE INDEX idx_users_active ON users (is_active);

-- ----------------------------------------------------------------------------
-- amenities
-- ----------------------------------------------------------------------------
CREATE TABLE amenities (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE
);

-- ----------------------------------------------------------------------------
-- properties
-- ----------------------------------------------------------------------------
CREATE TABLE properties (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(150) NOT NULL,
    description TEXT         NOT NULL,
    rent        INTEGER      NOT NULL,
    address     VARCHAR(200) NOT NULL,
    city        VARCHAR(100) NOT NULL,
    type        VARCHAR(20)  NOT NULL,
    bedrooms    INTEGER      NOT NULL DEFAULT 0,
    bathrooms   INTEGER      NOT NULL DEFAULT 0,
    status      VARCHAR(20)  NOT NULL DEFAULT 'available',
    owner_id    INTEGER      NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_properties_city       ON properties (city);
CREATE INDEX idx_properties_rent       ON properties (rent);
CREATE INDEX idx_properties_type       ON properties (type);
CREATE INDEX idx_properties_status     ON properties (status);
CREATE INDEX idx_properties_owner      ON properties (owner_id);
CREATE INDEX idx_properties_created_at ON properties (created_at);

-- ----------------------------------------------------------------------------
-- property_images
-- ----------------------------------------------------------------------------
CREATE TABLE property_images (
    id          SERIAL PRIMARY KEY,
    property_id INTEGER      NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
    path        VARCHAR(255) NOT NULL
);

CREATE INDEX idx_images_property ON property_images (property_id);

-- ----------------------------------------------------------------------------
-- property_amenities (explicit many-to-many junction)
-- ----------------------------------------------------------------------------
CREATE TABLE property_amenities (
    property_id INTEGER NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
    amenity_id  INTEGER NOT NULL REFERENCES amenities (id) ON DELETE CASCADE,
    PRIMARY KEY (property_id, amenity_id)
);

CREATE INDEX idx_property_amenities_amenity ON property_amenities (amenity_id);

-- ----------------------------------------------------------------------------
-- favourites
-- ----------------------------------------------------------------------------
CREATE TABLE favourites (
    id          SERIAL PRIMARY KEY,
    tenant_id   INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    property_id INTEGER NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
    CONSTRAINT uq_favourites_tenant_property UNIQUE (tenant_id, property_id)
);

CREATE INDEX idx_favourites_property ON favourites (property_id);

-- ----------------------------------------------------------------------------
-- rental_enquiries
-- ----------------------------------------------------------------------------
CREATE TABLE rental_enquiries (
    id          SERIAL PRIMARY KEY,
    tenant_id   INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    property_id INTEGER     NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
    message     TEXT        NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_enquiries_tenant     ON rental_enquiries (tenant_id);
CREATE INDEX idx_enquiries_property   ON rental_enquiries (property_id);
CREATE INDEX idx_enquiries_status     ON rental_enquiries (status);
CREATE INDEX idx_enquiries_created_at ON rental_enquiries (created_at);

-- A tenant may have only one pending enquiry per property at a time.
-- Once an owner accepts/rejects/closes it, the tenant can enquire again.
CREATE UNIQUE INDEX uq_pending_enquiry ON rental_enquiries (tenant_id, property_id)
    WHERE status = 'pending';

-- ----------------------------------------------------------------------------
-- tenant_preferences
-- ----------------------------------------------------------------------------
CREATE TABLE tenant_preferences (
    id          SERIAL PRIMARY KEY,
    tenant_id   INTEGER      NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    min_budget  INTEGER      NOT NULL,
    max_budget  INTEGER      NOT NULL,
    city        VARCHAR(100) NOT NULL,
    type        VARCHAR(20)  NOT NULL,
    bedrooms    INTEGER      NOT NULL DEFAULT 0,
    amenity_ids INTEGER[]    NOT NULL DEFAULT '{}'
);

-- ----------------------------------------------------------------------------
-- community_posts
-- ----------------------------------------------------------------------------
CREATE TABLE community_posts (
    id         SERIAL PRIMARY KEY,
    author_id  INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title      VARCHAR(150) NOT NULL,
    content    TEXT         NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_posts_author     ON community_posts (author_id);
CREATE INDEX idx_posts_created_at ON community_posts (created_at);

-- ----------------------------------------------------------------------------
-- comments
-- ----------------------------------------------------------------------------
CREATE TABLE comments (
    id         SERIAL PRIMARY KEY,
    post_id    INTEGER     NOT NULL REFERENCES community_posts (id) ON DELETE CASCADE,
    author_id  INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    content    TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comments_post ON comments (post_id);

-- ----------------------------------------------------------------------------
-- notifications
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type       VARCHAR(50) NOT NULL,
    message    TEXT        NOT NULL,
    is_read    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user       ON notifications (user_id);
CREATE INDEX idx_notifications_created_at ON notifications (created_at);

-- ----------------------------------------------------------------------------
-- reports
-- ----------------------------------------------------------------------------
CREATE TABLE reports (
    id          SERIAL PRIMARY KEY,
    reporter_id INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    target_type VARCHAR(20) NOT NULL,
    target_id   INTEGER     NOT NULL,
    reason      TEXT        NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'open',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_status     ON reports (status);
CREATE INDEX idx_reports_created_at ON reports (created_at);

-- ----------------------------------------------------------------------------
-- audit_logs
-- ----------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id          SERIAL PRIMARY KEY,
    admin_id    INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    action      VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),
    target_id   INTEGER,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_created_at ON audit_logs (created_at);

COMMIT;
