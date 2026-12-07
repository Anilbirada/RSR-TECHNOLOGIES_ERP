# RSR Technologies — Security Audit

## 1. Implemented Controls
- **HTTP Headers:** `helmet` enabled on Express.
- **CORS:** Restricted to `CLIENT_URL` and `RENDER_EXTERNAL_URL` in production; disallowed origins are rejected.
- **Rate Limiting:** `express-rate-limit` active on `/api/auth` in production (100 requests per 15 minutes).
- **Authentication:** JWT bearer tokens (`authenticate` middleware) with mandatory `JWT_SECRET` validation on production boot.
- **Authorization:** Server-side RBAC (`authorize(...roles)` middleware) checking role permissions from PostgreSQL.
- **Error Handling:** Global error handler masks stack traces and `err.message` when `NODE_ENV=production`.
- **Demo Isolation:** Demo login cards and auto-demo-seeding disabled in production builds.

## 2. Remaining Security Recommendations
- Ensure `CLIENT_URL` is explicitly set to the production domain.
- Rotate `JWT_SECRET` and database passwords periodically.
- Review `customer@apexauto.local` / test fixtures in staging vs production databases.
