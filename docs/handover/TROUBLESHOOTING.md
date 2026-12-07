# RSR Technologies — Troubleshooting Guide

## 1. Login returns `500 Internal Server Error`
- **Cause:** Missing or invalid `DATABASE_URL` in `server/.env` or Render Environment Variables, or missing `?sslmode=require` on external Render Postgres URLs.
- **Fix:** Verify `DATABASE_URL` and check `GET /api/health` (`db: "connected"`).

## 2. `FATAL: A strong JWT_SECRET must be set in production`
- **Cause:** `NODE_ENV=production` without a valid `JWT_SECRET`.
- **Fix:** Set a strong random `JWT_SECRET` in Render Environment Variables.

## 3. CORS Errors in Browser
- **Cause:** Frontend origin not listed in `CLIENT_URL`.
- **Fix:** Add your frontend URL to `CLIENT_URL` (comma-separated if multiple).
