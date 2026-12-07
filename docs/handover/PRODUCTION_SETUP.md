# RSR Technologies — Production Setup

## 1. Production Separation
- Demo quick-login cards and prefilled demo credentials are disabled in production builds (`import.meta.env.PROD`).
- `bootstrapDatabase()` in `server/src/index.js` only runs migrations and base role/department seeding (`runEnterpriseSeed()`) in `NODE_ENV=production`. Demo seeding (`runDemoSeed()`) is disabled unless `ENABLE_DEMO_SEED=true`.
- Startup fails fast if `NODE_ENV=production` and `JWT_SECRET` is missing or left as a placeholder.

## 2. Production Startup Commands
- **Build:** `npm run build` (installs dependencies and builds `client/dist`)
- **Database Migrations:** `npm run migrate --prefix server`
- **Start:** `npm start` (`node server/src/index.js`)

## 3. Health Check
- `GET /api/health` verifies PostgreSQL connectivity (`SELECT 1`) and returns HTTP `200` when healthy or `503` if disconnected.
