# RSR Technologies — Database Setup

## 1. Engine & Connection
- **Database:** PostgreSQL
- **Pool:** `server/src/db.js` configures SSL automatically when `NODE_ENV=production`, `RENDER` is set, or `DATABASE_URL` includes `render.com` / `sslmode=require`.

## 2. Migrations
Migrations are located in `server/db/` and `server/db/migrations/`:
- Base enterprise schema (`server/db/schema.sql`)
- `001_enterprise_schema.sql`
- `002_staff_management.sql`
- `003_designer_worker_roles.sql`

Run migrations safely without demo data:
```bash
npm run migrate --prefix server
```

## 3. Base Roles & Departments
`server/src/seedEnterprise.js` initializes standard enterprise roles (`Super Admin`, `Admin`, `Sales Manager`, `Sales Executive`, `Customer`, `CAD Designer`, `Assembly Technician`, etc.) and departments idempotently.
