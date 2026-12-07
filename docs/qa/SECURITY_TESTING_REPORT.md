# RSR Technologies — Security Testing Report

## 1. Security Checks Executed
| Check | Target | Observed Result | Status |
|---|---|---|---|
| Unauthenticated API Access | `GET /api/crm` | HTTP `401` (`Authentication required`) | PASS |
| SQL Injection Probe | `POST /api/auth/login` (`' OR 1=1 --`) | HTTP `401`, parameterized query prevented bypass | PASS |
| Duplicate Registration | `POST /api/auth/register` | HTTP `409 Conflict` | PASS |
| Deactivated User Block | `staff.test.js` #13 | HTTP `403` strictly blocked | PASS |
| RBAC Middleware | `enterprise.test.js` #20 | Unauthorized role blocked | PASS |
| Customer Portal Isolation | `GET /api/portal/orders` | Unlinked customer blocked with `403` | PASS |
| Production Demo Guard | `vite build` (`import.meta.env.PROD`) | Demo cards & prefilled credentials disabled | PASS |
| Secret Management | GitHub repo (`RSR-TECHNOLOGIES_ERP`) | `.env` & `server/.env` excluded via `.gitignore` | PASS |

## 2. Security Findings & Recommendations
1. **Medium:** `qa_complete.test.js` RBAC boundary tests for Designer/Worker/AI Copilot could not execute because those role accounts were not seeded (`401`). Verify after seeding or creating test accounts.
2. **Low:** Ensure `CLIENT_URL` is explicitly set in Render production environment variables so CORS restricts cross-origin browser requests to the production domain only.
