# RSR Technologies — API Testing Report

**Base URL:** `http://localhost:5000/api`  
**Method:** Live HTTP probe (`api_probe.mjs`) + Automated Suites (`enterprise.test.js`, `staff.test.js`)

| Endpoint | Method | Expected | Actual | Status Code | Result |
|---|---|---|---|---:|---|
| `/health` | GET | 200 OK, DB connected | `{"ok":true,"db":"connected"}` | 200 | PASS |
| `/crm` (unauth) | GET | 401 Unauthorized | `Authentication required` | 401 | PASS |
| `/auth/register` (dup) | POST | 409 Conflict | `An enterprise account... exists` | 409 | PASS |
| `/auth/login` (bad pass) | POST | 401 Unauthorized | `Invalid email or password` | 401 | PASS |
| `/auth/login` (SQLi) | POST | 401 Unauthorized | Rejected safely | 401 | PASS |
| `/dashboard` | GET | 200 OK | KPI JSON (3153ms) | 200 | PASS |
| `/crm` | GET | 200 OK | Paginated leads (832ms) | 200 | PASS |
| `/customers` | GET | 200 OK | Paginated customers (520ms) | 200 | PASS |
| `/quotations` | GET | 200 OK | Paginated quotes (593ms) | 200 | PASS |
| `/orders` | GET | 200 OK | Paginated orders (532ms) | 200 | PASS |
| `/inventory/products` | GET | 200 OK | Paginated products (500ms) | 200 | PASS |
| `/inventory/warehouses` | GET | 200 OK | 4 warehouses (260ms) | 200 | PASS |
| `/engineering/projects` | GET | 200 OK | Internal Server Error | 500 | **FAIL** |
| `/fulfilment/challans` | GET | 200 OK | 22 challans (225ms) | 200 | PASS |
| `/finance/invoices` | GET | 200 OK | Paginated invoices (462ms) | 200 | PASS |
| `/service/tickets` | GET | 200 OK | 18 tickets (254ms) | 200 | PASS |
| `/hr/employees` | GET | 200 OK | 20 employees (238ms) | 200 | PASS |
| `/notifications` | GET | 200 OK | Notifications list (476ms) | 200 | PASS |
| `/staff` | GET | 200 OK | Staff list (820ms) | 200 | PASS |
| `/departments` | GET | 200 OK | 13 departments (307ms) | 200 | PASS |
| `/designations` | GET | 200 OK | 96 designations (616ms) | 200 | PASS |
