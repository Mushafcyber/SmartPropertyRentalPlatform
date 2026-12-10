# Handoff Folder Verification

**Folder:** `SmartPropertyRentalPlatform/`
**Date:** 10 December 2026
**Database:** fresh `smart_rental_handoff` on the local PostgreSQL 18 test cluster
**API:** compiled build served on port 3300 for this check only

This note records the last end-to-end check of the exact folder that is zipped for
submission. The working demo database and the port-3100 API suite were not touched.

| Step | Command | Observed |
| --- | --- | --- |
| Backend install | `npm ci` in `backend/` | exit 0, lockfile respected |
| Backend build | `npm run build` | exit 0, `dist/` produced |
| Unit tests | `npm test -- --runInBand` | exit 0, 7/7 passed |
| Frontend install | `npm ci` in `frontend/` | exit 0 |
| Frontend build | `npm run build` | exit 0, bundle produced |
| Create database | `CREATE DATABASE smart_rental_handoff` | created |
| Seed, first run | `npm run seed` | “Seed complete.” |
| Seed, second run | `npm run seed` | “Database already contains users. Seed skipped to avoid duplicates.” |
| API start | `node dist/main.js`, port 3300 | `GET /api/health` returned 200 |
| API suite | `API_BASE=http://localhost:3300/api node documentation/scripts/api-smoke-test.js` | **71/71 passed, 0 failed** |

Raw result of the final suite: `handoff-api-results.json` (same 71 checks as
`api-test-results.json`, executed against the compiled handoff build).

## Environment

- Node.js 24.22.0, npm 11
- PostgreSQL 18 on port 55432 (test cluster; the documented default is 5432)
- Windows 11, PowerShell
- `DB_SYNCHRONIZE=true`, a test-only JWT secret supplied through the environment

## Not covered by this check

- `docker compose up` — Docker is not installed on the machine.
- GitHub Actions — no authenticated remote existed; see
  `documentation/GIT_SETUP.md` for the push and first-run procedure.
- Multi-instance upload behaviour — a single API instance was used.

The full reasoning and evidence are in `documentation/TEST_RESULTS.md`.
