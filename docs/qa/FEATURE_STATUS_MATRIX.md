# RSR Technologies — Feature Status Matrix

| Module | Feature | Expected Result | Actual Result | Status | Severity |
|---|---|---|---|---|---|
| Health | `GET /api/health` | 200 OK + DB connected | 200 OK, `db: "connected"` | PASS | - |
| Auth | Super Admin Login | JWT issued, Dashboard loads | 200 OK, JWT issued | PASS | - |
| Auth | Duplicate Registration | Reject with 409 Conflict | 409 Conflict returned | PASS | - |
| Auth | Bad Password Login | Reject with 401 | 401 Invalid email or password | PASS | - |
| Auth | Multi-Role Logins (17 roles) | All 17 seeded roles log in | 3/17 passed, 14 returned 401 | FAIL | P1 |
| Auth UI | Login Email Placeholder | RSR Technologies domain | `name@trivector.com` | FAIL | P3 |
| Dashboard | Live KPI Cards | DB-backed revenue & counts | `₹2,02,85,380`, 21 orders, 30 clients | PASS | - |
| CRM | Lead List & Auto-numbering | List & create leads | 42 leads loaded, create passed | PASS | - |
| CRM | Customer Tracking Column | Progress bar & Track modal | Renders & opens timeline modal | PASS | - |
| CRM | Log Activity & Update Stage | Persist stage & timeline | Verified in modal & API | PASS | - |
| CRM | Convert Lead to Client | Create Customer record | Passed in `enterprise.test.js` | PASS | - |
| Customers | Customer Directory | List customer records | 200 OK | PASS | - |
| Quotations | Create Quote + Line GST | Accurate GST calculation | Passed in `enterprise.test.js` | PASS | - |
| Sales Orders | Convert Quote to Order | Order created & status audit | Passed in `enterprise.test.js` | PASS | - |
| Inventory | Products & Warehouses | List products & warehouses | 200 OK (4 warehouses) | PASS | - |
| Procurement | Purchase Orders & GRN | Create PO & GRN stock entry | Passed in `enterprise.test.js` | PASS | - |
| Engineering | List Projects (`GET`) | Return engineering projects | HTTP 500 Internal Server Error | FAIL | P1 |
| Engineering | Project & BOM Init (`POST`) | Create project & BOM | Passed in `enterprise.test.js` | PASS | - |
| Designer | CAD Drawings & Upload | Designer role workflow | Blocked (designer user 401) | BLOCKED | P1 |
| Worker | Shopfloor Tasks & Requisition | Worker role workflow | Blocked (worker user 401) | BLOCKED | P1 |
| Fulfilment | Delivery Challan & POD | Generate challan & sign POD | 200 OK (22 challans) | PASS | - |
| Finance | Tax Invoices & Payments | GST invoice & partial pay | 200 OK, ledger updated | PASS | - |
| Service | Tickets & SLA Assignment | Create ticket with SLA | 200 OK (18 tickets) | PASS | - |
| HR | Employee List | List 20 employees | 200 OK (20 employees) | PASS | - |
| HR | Attendance Check-in | Record check-in | 500 for admin (no employee row) | FAIL | P2 |
| Portal | Customer Portal Orders | Return customer's orders | 403 (`customerId` unlinked) | PARTIAL | P2 |
| Staff | Full Staff CRUD & Invites | All 19 staff tests pass | 19/19 PASSED | PASS | - |
| AI Copilot | RAG Retrieval & BI Query | Grounded answer + citations | Passed for Admin; Worker blocked | PARTIAL | P2 |
| Notifications | List Notifications | Return user notifications | 200 OK | PASS | - |
| Responsive | Mobile Viewport (375x812) | Clean header & drawer | Topbar overflows, sidebar open | FAIL | P2 |
| Branding | Logo, Title & Tech SVGs | RSR logo & IT animations | Loaded cleanly, 0 console errs | PARTIAL | P3 |
