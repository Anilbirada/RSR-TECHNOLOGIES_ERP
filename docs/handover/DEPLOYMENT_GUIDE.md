# RSR Technologies — Deployment Guide (Render)

## 1. Blueprint / Web Service Configuration
Defined in `render.yaml`:
- **Service Name:** `rsr-technologies-erp`
- **Runtime:** Node
- **Build Command:** `npm run build`
- **Start Command:** `npm run migrate --prefix server && npm start`
- **Health Check Path:** `/api/health`

## 2. Environment Variables on Render
Set in Render Dashboard → Service → Environment:
- `NODE_ENV=production`
- `PORT=10000`
- `DATABASE_URL` (Internal Database URL from Render PostgreSQL)
- `JWT_SECRET` (Generated strong secret)
- `CLIENT_URL` (Your Render service URL)

## 3. Rollback Procedure
1. Open Render Dashboard → Service → **Events / Deploys**.
2. Select the last known-good deploy and click **Rollback to this deploy**.
3. If a database migration must be reverted, restore from the pre-deploy `pg_dump` backup.
