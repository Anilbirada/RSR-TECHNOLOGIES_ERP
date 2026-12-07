# RSR Technologies — Bug Report

## BUG-001: `GET /api/engineering/projects` returns HTTP 500
- **Module:** Engineering Projects (`server/src/modules/engineering/`)
- **Steps to Reproduce:** Authenticate as Super Admin and send `GET /api/engineering/projects`.
- **Expected Result:** HTTP `200 OK` with array/list of engineering projects.
- **Actual Result:** HTTP `500 Internal Server Error` (293ms).
- **Severity:** **P1 – High**
- **Recommended Fix:** Inspect `engineering.service.js` SQL query/column mismatch against migrated `engineering_projects` schema and fix the query.

## BUG-002: 14 Role Accounts Unseeded / Role Mismatches (`qa_complete.test.js`)
- **Module:** Authentication & RBAC Seeding (`server/src/seedAllRoles.js`)
- **Steps to Reproduce:** Run `node server/tests/qa_complete.test.js` after `init:db`.
- **Expected Result:** All 17 role accounts authenticate (`200 OK`) with matching role names.
- **Actual Result:** 14 role accounts (`designer@trivector.demo`, `worker@trivector.demo`, `priya.sales@trivector.demo`, etc.) return `401`; `admin@trivector360.local` has role `Super Admin` instead of `Admin`; `siddharth.j@trivector.demo` has role `Engineering Employee` instead of `Engineering Manager`. Suites 2–5 fail due to missing tokens.
- **Severity:** **P1 – High**
- **Recommended Fix:** Ensure development/staging seeders align with all expected roles, and remove/hide unseeded role cards in demo mode if not present.

## BUG-003: Customer Portal Isolation Test Account Unlinked (`enterprise.test.js` #4)
- **Module:** Customer Portal (`server/src/modules/portal/portal.routes.js`)
- **Steps to Reproduce:** Log in as `customer@apexauto.local` and call `GET /api/portal/orders`.
- **Expected Result:** HTTP `200 OK` with customer's orders.
- **Actual Result:** HTTP `403` (`Customer user account is not linked to a customer profile`).
- **Severity:** **P2 – Medium**
- **Recommended Fix:** Link `customer@apexauto.local` to an Apex Auto customer record in `seedEnterprise.js` / `seedDemo.js`.

## BUG-004: Admin Attendance Check-in Fails Without Employee Profile (`enterprise.test.js` #18)
- **Module:** HR & Attendance (`server/src/modules/hr/hr.service.js`)
- **Steps to Reproduce:** Log in as `admin@trivector.com` and call `POST /api/hr/attendance/check-in`.
- **Expected Result:** HTTP `200 OK` with attendance check-in record.
- **Actual Result:** HTTP `500` (`Employee profile not configured for user`).
- **Severity:** **P2 – Medium**
- **Recommended Fix:** Return a clean `400`/`404` JSON error when a user has no `employees` row, or auto-provision/link an employee record for seeded staff.

## BUG-005: Mobile Header Horizontal Overflow & Sidebar Behavior (375x812)
- **Module:** Frontend Layout (`client/src/style.css`, `client/src/main.jsx`)
- **Steps to Reproduce:** Open `http://localhost:5173/` at `375x812` mobile viewport.
- **Expected Result:** Topbar fits within `375px` with no clipped buttons/badges; sidebar closes on mobile navigation/resize.
- **Actual Result:** Topbar overflows past `375px`, clipping `DEMO ENVIRONMENT` badge and pushing `Ask AI Copilot`, notification bell, and `Refresh Data` offscreen. Sidebar remains open (`268px`) after resize/navigation.
- **Severity:** **P2 – Medium**
- **Recommended Fix:** Add responsive flex-wrap / compact mobile topbar rules at `max-width: 768px` and auto-close `mobileMenuOpen` on route change/resize.

## BUG-006: Residual `trivector.com` Email Placeholder on Login Form
- **Module:** Login Page (`client/src/main.jsx`)
- **Steps to Reproduce:** Open `http://localhost:5173/` login form.
- **Expected Result:** Placeholder uses `@rsrtechnologies.com`.
- **Actual Result:** Work Email input still shows `placeholder="name@trivector.com"`.
- **Severity:** **P3 – Low**
- **Recommended Fix:** Update placeholder to `name@rsrtechnologies.com`.

## BUG-007: Unpopulated `<img>` Slots (`src=""`) on Login Carousel
- **Module:** Login Hero (`client/src/components/IndustrialHeroCarousel.jsx`)
- **Steps to Reproduce:** Inspect `<img>` elements on `http://localhost:5173/` login page.
- **Expected Result:** All rendered `<img>` tags have valid non-empty `src` attributes.
- **Actual Result:** 5 `<img>` elements had `src=""` and `null` bounding boxes in DOM inspection.
- **Severity:** **P3 – Low**
- **Recommended Fix:** Render `<img>` only when `slide.src` is defined or remove unused empty `<img>` slots.
